import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Plus, Mic, ArrowUp, ChevronsRight, ChevronsLeft, Check, Settings, ChevronDown, Clock, AudioLines, Eraser } from 'lucide-react'
import { MODELS, threadsFor, when, type ProviderId } from '../data'
import { canChat, formatIpcError, isModelReadyForChat } from '../ai'
import { useApp, go, chatKey, readChat, writeChat, systemPromptFor, toParams, type SavedMsg } from '../store'
import { AgentDot, Btn, IconBtn } from '../ui'

// `text` marks a message that is saved and sent back to the model; notices and buttons have none.
type Msg = { id: number; from: 'me' | 'bot' | 'system'; body?: ReactNode; text?: string; meta?: string }
const load = (threadId: string): Msg[] => readChat(threadId).map((m, i) => ({ id: i, ...m }))
const save = (threadId: string, msgs: Msg[]) =>
  writeChat(threadId, msgs.filter(m => m.text && m.from !== 'system').map(({ from, text, meta }) => ({ from: from as SavedMsg['from'], text: text!, meta })))

export default function Chat({ route }: { route: string[] }) {
  const { setVoice, assistantName, paused, draft, setDraft, bots, setBotModel, tone, language, addUsage, ai } = useApp()
  const thread = threadsFor(bots, assistantName).find(t => t.id === route[1]) ?? threadsFor(bots, assistantName)[0]
  const a = bots.find(b => b.id === thread.id) ?? bots[0]
  const title = thread.title
  const [panel, setPanel] = useState(true)
  const [msgs, setMsgs] = useState<Msg[]>(() => load(thread.id))
  const [typing, setTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const threadRef = useRef(thread.id)
  threadRef.current = thread.id

  useEffect(() => { setMsgs(load(thread.id)); setTyping(false); setRan({}) }, [thread.id])
  // A scheduled bot wrote to this chat.
  useEffect(() => {
    const f = (e: Event) => { if ((e as CustomEvent).detail === threadRef.current) setMsgs(load(threadRef.current)) }
    addEventListener('omnidot:chat', f)
    return () => removeEventListener('omnidot:chat', f)
  }, [])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs, typing])

  // Adds to the thread the message was sent in, even after the user switched away.
  const append = (threadId: string, msg: Omit<Msg, 'id'>) => {
    const add = (m: Msg[]) => { const next = [...m, { id: Date.now() + Math.random(), ...msg }]; save(threadId, next); return next }
    if (threadRef.current === threadId) setMsgs(add)
    else add(load(threadId))
  }

  // `input` is a command's output going back to the bot; otherwise the draft is sent.
  const send = async (input?: string) => {
    const text = (input ?? draft).trim()
    if (!text || typing) return
    const sentIn = thread.id
    const history = toParams([...msgs, { id: 0, from: 'me', text }]
      .filter((m): m is Msg & SavedMsg => m.from !== 'system' && Boolean(m.text)))
    append(sentIn, { from: 'me', text })
    if (input === undefined) setDraft('')
    if (paused) return append(sentIn, { from: 'system', body: 'Work is stopped. Resume to get a reply.' })

    if (!ai.state.desktop) {
      return append(sentIn, { from: 'bot', body: (
        <span>
          The browser preview can’t hold encrypted provider keys. Open the OmniDot desktop app and connect an AI provider in{' '}
          <button type="button" onClick={() => go('models')} className="underline underline-offset-2 font-medium cursor-pointer">Models</button> for live replies.
        </span>
      ) })
    }

    const systemPrompt = systemPromptFor(a, title, tone, language)

    setTyping(true)
    try {
      const res = await ai.sendChat({ modelName: a.model, systemPrompt, messages: history })
      if (res.usage) addUsage(res.usage)
      append(sentIn, { from: 'bot', text: res.reply, meta: `${res.providerName} · ${res.model}` })
    } catch (err) {
      const raw = formatIpcError(err, 'Request failed.')
      const web = raw.match(/SUBSCRIPTION_WEB_ONLY:([^:]+):(.+)/)
      const off = raw.match(/PROVIDER_NOT_CONNECTED:([^:]+):(.+)/)
      if (web) {
        const [, provId, label] = web
        append(sentIn, { from: 'bot', body: (
          <div className="space-y-2.5">
            <p>Your {label} subscription works in its own window. To chat with {label} here, add an API key.</p>
            <div className="flex flex-wrap gap-2">
              <Btn size="sm" variant="primary" onClick={() => go('models')}>Add API key</Btn>
              <Btn size="sm" variant="outline" onClick={() => { void ai.openSubscription(provId as ProviderId) }}>Open {label}</Btn>
            </div>
          </div>
        ) })
      } else if (off) {
        append(sentIn, { from: 'bot', body: (
          <div className="space-y-2.5">
            <p><b>{a.model}</b> needs {off[2]} connected (an API key, or your plan for Claude and ChatGPT) before it can reply.</p>
            <Btn size="sm" variant="primary" onClick={() => go('models')}>Connect {off[2]}</Btn>
          </div>
        ) })
      } else append(sentIn, { from: 'system', body: raw })
    } finally {
      if (threadRef.current === sentIn) setTyping(false)
    }
  }

  // Runs a command from a bot's ```run block after the user pressed Run, then hands the output back to the bot.
  const [ran, setRan] = useState<Partial<Record<string, 'running' | 'done'>>>({})
  const run = async (key: string, command: string) => {
    if (paused) return append(thread.id, { from: 'system', body: 'Work is stopped. Resume to run commands.' })
    setRan(r => ({ ...r, [key]: 'running' }))
    try {
      const res = await ai.runCommand(command)
      setRan(r => ({ ...r, [key]: 'done' }))
      if (res.stopped) return append(thread.id, { from: 'system', body: 'Command stopped.' })
      const status = res.timedOut ? 'Stopped after 2 minutes' : `Exit code ${res.code ?? 'none'}`
      await send(`Command output:\n\`\`\`\n$ ${command}\n${res.output || '(no output)'}\n\`\`\`\n${status}`)
    } catch (err) {
      setRan(r => ({ ...r, [key]: undefined }))
      append(thread.id, { from: 'system', body: formatIpcError(err, 'The command could not run.') })
    }
  }
  const botBody = (m: Msg) => {
    if (m.body || !m.text || !ai.state.desktop) return m.body ?? m.text
    const parts = m.text.split(/```run[^\S\n]*\n([\s\S]*?)\n?```/)
    if (parts.length === 1) return m.text
    return parts.map((p, i) => {
      if (i % 2 === 0) return p.trim() && <span key={i}>{p.trim()}</span>
      const key = `${m.id}:${i}`
      // Saved chats keep the output message, so a reload still shows the command as run.
      const state = ran[key] ?? (msgs.slice(msgs.indexOf(m) + 1).some(n => n.from === 'me' && n.text?.startsWith(`Command output:\n\`\`\`\n$ ${p}\n`)) ? 'done' : undefined)
      return (
        <div key={i} className="my-2 rounded-2xl border border-line bg-white p-3 space-y-2">
          <pre className="font-mono text-[13px] whitespace-pre-wrap break-all">{p}</pre>
          <Btn size="sm" variant={state ? 'outline' : 'primary'} disabled={Boolean(state) || typing} onClick={() => { void run(key, p) }}>
            {state === 'running' ? 'Running…' : state === 'done' ? 'Ran' : 'Run'}
          </Btn>
        </div>
      )
    })
  }

  const clear = () => { setMsgs([]); localStorage.removeItem(chatKey(thread.id)) }
  const intro = a.id === 'omni'
    ? `Hi, I’m ${title}. Tell me a goal, or create bots in Team and pick a model for each one.`
    : `Hi, I’m ${title}. My job: ${a.blurb}`

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line px-4 md:px-6 h-14 shrink-0">
          <AgentDot id={a.id} size={26} />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-semibold leading-tight">{title}</h1>
            <p className="text-[12px] text-faint leading-tight">{a.role} · {a.status}</p>
          </div>
          <ModelPicker model={a.model} pick={name => setBotModel(a.id, name)} />
          {msgs.length > 0 && <IconBtn label="Clear chat" onClick={clear}><Eraser size={17} /></IconBtn>}
          <IconBtn label="Start voice" onClick={() => setVoice(true)}><AudioLines size={18} /></IconBtn>
          <IconBtn label={panel ? 'Hide details' : 'Show details'} onClick={() => setPanel(p => !p)} className="hidden lg:grid">{panel ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}</IconBtn>
        </header>

        <div className="flex-1 overflow-y-auto scroll-thin" aria-live="polite">
          <div className="mx-auto max-w-[720px] px-4 md:px-6 py-6 space-y-2.5">
            {!msgs.length && <div className="flex"><div className="max-w-[88%] rounded-[22px] bg-bubble px-4 py-2.5 text-[15px] leading-relaxed">{intro}</div></div>}
            {msgs.map(m => m.from === 'system'
              ? <p key={m.id} className="py-3 text-center text-[13px] text-faint">{m.body}</p>
              : m.from === 'me'
                ? <div key={m.id} className="flex justify-end"><div className="max-w-[85%] rounded-[22px] bg-black px-4 py-2.5 text-white text-[15px] leading-relaxed whitespace-pre-wrap">{m.body ?? m.text}</div></div>
                : (
                  <div key={m.id} className="flex flex-col items-start">
                    <div className="max-w-[88%] rounded-[22px] bg-bubble px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap">{botBody(m)}</div>
                    {m.meta && <span className="mt-1 px-2 text-[11px] text-faint">{m.meta}</span>}
                  </div>
                ))}
            {typing && <div className="flex"><div className="rounded-[22px] bg-bubble px-4 py-3.5 flex gap-1" aria-label={`${title} is typing`}>{[0, 1, 2].map(i => <span key={i} className="size-2 rounded-full bg-faint animate-bounce" style={{ animationDelay: `${i * .15}s` }} />)}</div></div>}
            <div ref={end} />
          </div>
        </div>

        <div className="px-4 md:px-6 pb-20 md:pb-5 pt-2">
          <form onSubmit={e => { e.preventDefault(); void send() }} className="mx-auto max-w-[720px] flex items-end gap-2 rounded-[26px] border border-line bg-white p-1.5 shadow-[0_2px_12px_rgb(0_0_0/.05)] focus-within:border-[#c9ccd3]">
            <IconBtn label="Attach files" type="button" className="size-9 bg-bubble"><Plus size={18} /></IconBtn>
            <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={1} aria-label={`Message ${title}`} placeholder={`Message ${title}`}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }}
              className="flex-1 resize-none bg-transparent py-2 text-[15px] outline-none placeholder:text-faint max-h-40" />
            {draft
              ? <IconBtn label="Send" type="submit" disabled={typing} className="size-9 bg-black text-white hover:bg-black/85 hover:text-white"><ArrowUp size={18} /></IconBtn>
              : <IconBtn label="Dictate" type="button" onClick={() => setVoice(true)} className="size-9 bg-black text-white hover:bg-black/85 hover:text-white"><Mic size={17} /></IconBtn>}
          </form>
          <p className="mx-auto max-w-[720px] mt-2 text-center text-[12px] text-faint">Changing priorities mid-task is fine. Dots ask before sending, buying, posting or deleting.</p>
        </div>
      </div>

      {panel && <ContextPanel agentId={a.id} name={title} />}
    </div>
  )
}

function ModelPicker({ model, pick }: { model: string; pick: (name: string) => Promise<void> }) {
  const { ai } = useApp()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const ready = isModelReadyForChat(model, ai.state)
  return (
    <div className="relative hidden sm:block">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="listbox" className="flex items-center gap-1.5 h-8 rounded-full bg-bubble px-3 text-[13px] font-medium cursor-pointer hover:bg-[#e4e5e8]">
        {ai.state.desktop && <span className={`size-1.5 rounded-full ${ready ? 'bg-mint' : 'bg-faint/50'}`} aria-hidden />}
        {model} <ChevronDown size={14} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Model" className="absolute right-0 top-10 z-20 w-72 rounded-2xl border border-line bg-white p-1.5 shadow-[0_12px_40px_rgb(0_0_0/.14)]">
          <li className="px-2.5 py-1.5 text-[12px] text-muted">
            {ai.state.desktop ? 'Model for this Dot · green ones can reply' : 'Model for this Dot · browser preview'}
            {error && <span role="alert" className="block text-cherry">{error}</span>}
          </li>
          {MODELS.map(m => {
            const p = ai.state.providers.find(x => x.id === m.providerId)
            const live = canChat(p)
            return (
              <li key={m.id} role="option" aria-selected={model === m.name}>
                <button onClick={() => pick(m.name).then(() => { setError(''); setOpen(false) }, e => setError(formatIpcError(e, 'Could not save the model.')))}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-black/5 disabled:text-faint disabled:hover:bg-transparent cursor-pointer disabled:cursor-default">
                  <span className="flex items-center gap-2 min-w-0">
                    {ai.state.desktop && <span className={`size-1.5 shrink-0 rounded-full ${live ? 'bg-mint' : 'bg-line'}`} aria-hidden />}
                    <span className="truncate"><span className="font-medium">{m.name}</span> <span className="text-faint">· {m.provider}</span></span>
                  </span>
                  {model === m.name && <Check size={15} className="shrink-0" />}
                </button>
              </li>
            )
          })}
          <li><button onClick={() => { setOpen(false); go('models') }} className="w-full rounded-lg px-2.5 py-2 text-left text-sm text-cobalt hover:bg-cobalt/5 cursor-pointer">Manage models…</button></li>
        </ul>
      )}
    </div>
  )
}

function ContextPanel({ agentId, name }: { agentId: string; name: string }) {
  const { bots, routines: all } = useApp()
  const routines = all.filter(r => r.agentId === agentId || agentId === 'omni').slice(0, 2)
  return (
    <aside aria-label="Details" className="hidden lg:flex w-[300px] xl:w-[320px] shrink-0 flex-col border-l border-line bg-panel">
      <div className="flex items-center justify-between h-14 shrink-0 border-b border-line px-5"><h2 className="font-semibold text-[15px]">Details</h2><IconBtn label="Dot settings" onClick={() => go(agentId === 'omni' ? 'settings' : `team/${agentId}`)}><Settings size={17} /></IconBtn></div>
      <div className="flex flex-col gap-6 p-5 overflow-y-auto scroll-thin">
      <a href="#/computer" className="group block">
        <div className="aspect-[16/10] rounded-2xl border border-line bg-white overflow-hidden relative">
          <MiniBrowser />
        </div>
        <p className="mt-2 text-center text-[13px] text-faint group-hover:text-ink">{name}’s screen</p>
      </a>

      <div>
        <div className="flex items-center justify-between mb-2"><h2 className="text-[13px] font-semibold text-muted">Routines</h2><IconBtn label="Add routine" onClick={() => go('routines')} className="size-7"><Plus size={16} /></IconBtn></div>
        <ul className="space-y-3">{routines.map(r => (
          <li key={r.id}><a href="#/routines" className="flex gap-2.5 text-sm"><Clock size={16} className={`mt-0.5 ${r.active ? 'text-mint' : 'text-faint'}`} /><span><span className="block font-medium">{r.name}</span><span className="text-muted text-[13px]">{when(r)}</span></span></a></li>
        ))}</ul>
      </div>

      <div>
        <h2 className="text-[13px] font-semibold text-muted mb-2">Members</h2>
        <ul className="space-y-1">{bots.slice(0, 4).map(m => (
          <li key={m.id} className="flex items-center gap-3 rounded-xl px-1 py-1.5"><AgentDot id={m.id} size={30} blink={false} /><span className="text-sm flex-1">{m.name}<span className="block text-[12px] text-faint">{m.role}</span></span>{m.status === 'working' && <span className="size-2 rounded-full bg-mint" aria-label="working" />}</li>
        ))}</ul>
        <a href="#/team" className="mt-1 flex items-center gap-3 px-1 py-1.5 text-sm text-muted hover:text-ink"><Plus size={18} className="mx-1.5" /> Add member</a>
      </div>

    </div>
    </aside>
  )
}

export function MiniBrowser() {
  return (
    <div className="absolute inset-0 flex flex-col bg-white text-[0px]" aria-hidden>
      <div className="h-[14%] flex items-center gap-1 px-2 bg-[#eef0f4]"><span className="size-1.5 rounded-full bg-[#ccc]" /><span className="size-1.5 rounded-full bg-[#ccc]" /><span className="ml-2 h-2/5 flex-1 rounded-full bg-white" /></div>
      <div className="flex-1 flex gap-2 p-2">
        <div className="w-1/4 space-y-1.5">{[70, 55, 80, 50].map((w, i) => <div key={i} className="h-1.5 rounded bg-bubble" style={{ width: `${w}%` }} />)}</div>
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-2/3 rounded bg-[#dfe3ea]" />
          <div className="grid grid-cols-3 gap-1.5">{[0, 1, 2].map(i => <div key={i} className="aspect-square rounded-md" style={{ background: ['#ffe2c4', '#ffd6e4', '#d8e6ff'][i] }} />)}</div>
          {[90, 75, 85].map((w, i) => <div key={i} className="h-1.5 rounded bg-bubble" style={{ width: `${w}%` }} />)}
        </div>
      </div>
    </div>
  )
}
