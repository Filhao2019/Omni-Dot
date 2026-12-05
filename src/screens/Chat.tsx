import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Plus, Mic, ArrowUp, ChevronsRight, ChevronsLeft, Check, Monitor, FileText, Download, Settings, ChevronDown, Brain, ArrowRightLeft, Clock, Paperclip, AudioLines } from 'lucide-react'
import { THREADS, agent, ROUTINES, AGENTS, MODELS } from '../data'
import { useApp, go } from '../store'
import { AgentDot, Btn, IconBtn, StateBadge, Chip, AgentStack } from '../ui'

type Msg = { id: number; from: 'me' | 'bot' | 'system'; body: ReactNode }

function seed(threadId: string, name: string): Msg[] {
  if (threadId !== 'omni') {
    const t = THREADS.find(x => x.id === threadId)!
    return [{ id: 1, from: 'system', body: 'Today 8:15 PM' }, { id: 2, from: 'bot', body: t.preview }]
  }
  return [
    { id: 1, from: 'system', body: 'Today 9:12 PM' },
    { id: 2, from: 'me', body: 'Research improvements for my Roblox Donut Clicker, look at the files I shared, and give me a Markdown plan.' },
    { id: 3, from: 'bot', body: <>On it. I’ll only read <code>/Roblox/DonutClicker</code>. Scout takes the research, Patch prototypes, Quill writes the plan.</> },
    { id: 4, from: 'bot', body: <Handoff from="omni" to="scout" what="Research top clicker mechanics" scope="Public web only. No project files." /> },
    { id: 5, from: 'bot', body: <Choice q="Which should the plan focus on first?" options={['Rebirth balance', 'New donut skins', 'Daily rewards']} /> },
    { id: 6, from: 'system', body: 'Today 9:40 PM' },
    { id: 7, from: 'bot', body: <TaskCard /> },
    { id: 8, from: 'bot', body: <Artifact /> },
    { id: 9, from: 'bot', body: <MemoryNote text="Plans for this project lead with the player-facing change, then the code change." /> },
    { id: 10, from: 'bot', body: <>I drafted a playtest invite for your 6 testers. It’s in <a href="#/approvals" className="underline underline-offset-2">Approvals</a>, and {name} won’t send it until you say so.</> },
  ]
}

export default function Chat({ route }: { route: string[] }) {
  const thread = THREADS.find(t => t.id === route[1]) ?? THREADS[0]
  const a = agent(thread.agentId)
  const { setVoice, assistantName, paused } = useApp()
  const title = thread.id === 'omni' ? assistantName : thread.title
  const [panel, setPanel] = useState(true)
  const [msgs, setMsgs] = useState<Msg[]>(() => seed(thread.id, assistantName))
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { setMsgs(seed(thread.id, assistantName)) }, [thread.id])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs, typing])

  const send = () => {
    const text = draft.trim()
    if (!text) return
    setMsgs(m => [...m, { id: Date.now(), from: 'me', body: text }])
    setDraft('')
    if (paused) return setMsgs(m => [...m, { id: Date.now() + 1, from: 'system', body: 'Work is stopped. Resume to get a reply.' }])
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMsgs(m => [...m, { id: Date.now() + 1, from: 'bot', body: 'Preview mode: no model is connected yet, so this is a placeholder reply. Add a key in Models to talk for real.' }])
    }, 1100)
  }

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line px-4 md:px-6 h-14 shrink-0">
          <AgentDot id={a.id} size={26} />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-semibold leading-tight">{title}</h1>
            <p className="text-[12px] text-faint leading-tight">{a.role} · {a.status === 'working' ? 'working on 2 tasks' : a.status}</p>
          </div>
          <ModelPicker />
          <IconBtn label="Start voice" onClick={() => setVoice(true)}><AudioLines size={18} /></IconBtn>
          <IconBtn label={panel ? 'Hide details' : 'Show details'} onClick={() => setPanel(p => !p)} className="hidden lg:grid">{panel ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}</IconBtn>
        </header>

        <div className="flex-1 overflow-y-auto scroll-thin" aria-live="polite">
          <div className="mx-auto max-w-[720px] px-4 md:px-6 py-6 space-y-2.5">
            {msgs.map(m => m.from === 'system'
              ? <p key={m.id} className="py-3 text-center text-[13px] text-faint">{m.body}</p>
              : m.from === 'me'
                ? <div key={m.id} className="flex justify-end"><div className="max-w-[85%] rounded-[22px] bg-black px-4 py-2.5 text-white text-[15px] leading-relaxed">{m.body}</div></div>
                : <div key={m.id} className="flex"><div className="max-w-[88%] rounded-[22px] bg-bubble px-4 py-2.5 text-[15px] leading-relaxed">{m.body}</div></div>)}
            {typing && <div className="flex"><div className="rounded-[22px] bg-bubble px-4 py-3.5 flex gap-1" aria-label={`${title} is typing`}>{[0, 1, 2].map(i => <span key={i} className="size-2 rounded-full bg-faint animate-bounce" style={{ animationDelay: `${i * .15}s` }} />)}</div></div>}
            <div ref={end} />
          </div>
        </div>

        <div className="px-4 md:px-6 pb-20 md:pb-5 pt-2">
          <form onSubmit={e => { e.preventDefault(); send() }} className="mx-auto max-w-[720px] flex items-end gap-2 rounded-[26px] border border-line bg-white p-1.5 shadow-[0_2px_12px_rgb(0_0_0/.05)] focus-within:border-[#c9ccd3]">
            <IconBtn label="Attach files" type="button" className="size-9 bg-bubble"><Plus size={18} /></IconBtn>
            <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={1} aria-label={`Message ${title}`} placeholder={`Message ${title}`}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              className="flex-1 resize-none bg-transparent py-2 text-[15px] outline-none placeholder:text-faint max-h-40" />
            {draft
              ? <IconBtn label="Send" type="submit" className="size-9 bg-black text-white hover:bg-black/85 hover:text-white"><ArrowUp size={18} /></IconBtn>
              : <IconBtn label="Dictate" type="button" onClick={() => setVoice(true)} className="size-9 bg-black text-white hover:bg-black/85 hover:text-white"><Mic size={17} /></IconBtn>}
          </form>
          <p className="mx-auto max-w-[720px] mt-2 text-center text-[12px] text-faint">Changing priorities mid-task is fine. Dots ask before sending, buying, posting or deleting.</p>
        </div>
      </div>

      {panel && <ContextPanel agentId={a.id} name={title} />}
    </div>
  )
}

function ModelPicker() {
  const { model, setModel } = useApp()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative hidden sm:block">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="listbox" className="flex items-center gap-1.5 h-8 rounded-full bg-bubble px-3 text-[13px] font-medium cursor-pointer hover:bg-[#e4e5e8]">
        {model} <ChevronDown size={14} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Model" className="absolute right-0 top-10 z-20 w-64 rounded-2xl border border-line bg-white p-1.5 shadow-[0_12px_40px_rgb(0_0_0/.14)]">
          <li className="px-2.5 py-1.5 text-[12px] text-faint">Auto picks the best connected model per task</li>
          {MODELS.map(m => (
            <li key={m.id} role="option" aria-selected={model === m.name}>
              <button disabled={m.status === 'key'} onClick={() => { setModel(m.name); setOpen(false) }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-black/5 disabled:text-faint disabled:hover:bg-transparent cursor-pointer disabled:cursor-default">
                <span><span className="font-medium">{m.name}</span> <span className="text-faint">· {m.provider}</span></span>
                {model === m.name ? <Check size={15} /> : m.status === 'key' && <span className="text-[11px]">Add key</span>}
              </button>
            </li>
          ))}
          <li><button onClick={() => go('models')} className="w-full rounded-lg px-2.5 py-2 text-left text-sm text-cobalt hover:bg-cobalt/5 cursor-pointer">Manage models…</button></li>
        </ul>
      )}
    </div>
  )
}

function ContextPanel({ agentId, name }: { agentId: string; name: string }) {
  const routines = ROUTINES.filter(r => r.agentId === agentId || agentId === 'omni').slice(0, 2)
  return (
    <aside aria-label="Details" className="hidden lg:flex w-[300px] xl:w-[320px] shrink-0 flex-col border-l border-line bg-panel">
      <div className="flex items-center justify-between h-14 shrink-0 border-b border-line px-5"><h2 className="font-semibold text-[15px]">Details</h2><IconBtn label="Dot settings" onClick={() => go('settings')}><Settings size={17} /></IconBtn></div>
      <div className="flex flex-col gap-6 p-5 overflow-y-auto scroll-thin">
      <a href="#/computer" className="group block">
        <div className="aspect-[16/10] rounded-2xl border border-line bg-white overflow-hidden relative">
          <MiniBrowser />
          <span className="absolute bottom-2 right-2"><Chip tone="info"><span className="size-1.5 rounded-full bg-cobalt animate-pulse" />Live</Chip></span>
        </div>
        <p className="mt-2 text-center text-[13px] text-faint group-hover:text-ink">{name}’s screen</p>
      </a>

      <div>
        <div className="flex items-center justify-between mb-2"><h2 className="text-[13px] font-semibold text-muted">Routines</h2><IconBtn label="Add routine" onClick={() => go('routines')} className="size-7"><Plus size={16} /></IconBtn></div>
        <ul className="space-y-3">{routines.map(r => (
          <li key={r.id}><a href="#/routines" className="flex gap-2.5 text-sm"><Clock size={16} className={`mt-0.5 ${r.active ? 'text-mint' : 'text-faint'}`} /><span><span className="block font-medium">{r.name}</span><span className="text-muted text-[13px]">{r.when}</span></span></a></li>
        ))}</ul>
      </div>

      <div>
        <h2 className="text-[13px] font-semibold text-muted mb-2">Members</h2>
        <ul className="space-y-1">{AGENTS.slice(0, 4).map(m => (
          <li key={m.id} className="flex items-center gap-3 rounded-xl px-1 py-1.5"><AgentDot id={m.id} size={30} blink={false} /><span className="text-sm flex-1">{m.name}<span className="block text-[12px] text-faint">{m.role}</span></span>{m.status === 'working' && <span className="size-2 rounded-full bg-mint" aria-label="working" />}</li>
        ))}</ul>
        <a href="#/team" className="mt-1 flex items-center gap-3 px-1 py-1.5 text-sm text-muted hover:text-ink"><Plus size={18} className="mx-1.5" /> Add member</a>
      </div>

      <div>
        <h2 className="text-[13px] font-semibold text-muted mb-2">Files in scope</h2>
        <ul className="space-y-1.5 text-sm">
          <li className="flex items-center gap-2"><Paperclip size={14} className="text-faint" /> /Roblox/DonutClicker <Chip>read</Chip></li>
          <li className="flex items-center gap-2"><FileText size={14} className="text-faint" /> Improvement plan v3.md</li>
        </ul>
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

function Handoff({ from, to, what, scope }: { from: string; to: string; what: string; scope: string }) {
  return (
    <div className="text-[14px]">
      <div className="flex items-center gap-2 font-medium"><AgentDot id={from} size={20} blink={false} /><ArrowRightLeft size={14} className="text-faint" /><AgentDot id={to} size={20} blink={false} /> Handed to {agent(to).name}</div>
      <p className="mt-1">{what}</p>
      <p className="text-muted text-[13px]">Shared context: {scope}</p>
    </div>
  )
}

function Choice({ q, options }: { q: string; options: string[] }) {
  const [pick, setPick] = useState<string | null>(null)
  return (
    <div className="-mx-1">
      <p className="px-1 mb-2">{q}</p>
      <div className="space-y-1.5">
        {options.map((o, i) => (
          <button key={o} onClick={() => setPick(o)} aria-pressed={pick === o}
            className={`flex w-full items-center gap-3 rounded-xl border px-3 h-10 text-left text-[14px] cursor-pointer transition-colors ${pick === o ? 'border-black bg-white' : 'border-transparent bg-white/70 text-muted hover:bg-white'}`}>
            <span className="grid size-5 place-items-center rounded-md border border-line text-[11px] text-faint">{String.fromCharCode(65 + i)}</span>
            <span className="flex-1">{o}</span>{pick === o && <Check size={16} />}
          </button>
        ))}
      </div>
    </div>
  )
}

function TaskCard() {
  return (
    <div className="min-w-[260px]">
      <div className="flex items-start justify-between gap-3"><p className="font-medium">Prototype rebirth multiplier</p><StateBadge state="running" /></div>
      <div className="mt-1 flex items-center gap-2 text-[13px] text-muted"><AgentStack ids={['patch', 'lens']} size={18} /> Patch is running 24 tests · 40%</div>
      <div className="mt-3 flex gap-2"><Btn size="sm" variant="outline" onClick={() => go('computer')}><Monitor size={14} /> Watch</Btn><Btn size="sm" variant="outline" onClick={() => go('activity')}>Activity</Btn></div>
    </div>
  )
}

function Artifact() {
  return (
    <div className="flex items-center gap-3 min-w-[260px]">
      <span className="grid size-11 place-items-center rounded-xl bg-white"><FileText size={20} className="text-magenta" /></span>
      <div className="flex-1"><p className="font-medium">Improvement plan v3.md</p><p className="text-[13px] text-muted">By Quill · 14 sources cited · v3</p></div>
      <IconBtn label="Download plan" className="bg-white"><Download size={17} /></IconBtn>
    </div>
  )
}

function MemoryNote({ text }: { text: string }) {
  return (
    <div className="-mx-4 -my-2.5 rounded-[22px] bg-mint/12 px-4 py-2.5">
      <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#08794f]"><Brain size={14} /> Saved to project memory</p>
      <p className="mt-0.5">{text}</p>
      <a href="#/memory" className="text-[13px] text-[#08794f] underline underline-offset-2">Edit or forget</a>
    </div>
  )
}
