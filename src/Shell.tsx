import { useEffect, useRef, useState } from 'react'
import {
  House, Activity, ShieldCheck, FolderKanban, Users, Repeat, Brain, Monitor, Plug, Cpu, Settings,
  Search, Plus, CircleHelp, LogOut, Sparkles, X, Mic, MessageCircle, Square, Menu, Play,
} from 'lucide-react'
import { AGENTS, THREADS, TASKS, ROUTINES } from './data'
import { useApp, go } from './store'
import { AgentDot, Btn, Logo, IconBtn, Dot } from './ui'

const NAV = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'team', label: 'Agent team', icon: Users },
  { id: 'routines', label: 'Routines', icon: Repeat },
  { id: 'memory', label: 'Memory', icon: Brain },
  { id: 'computer', label: 'Cloud computer', icon: Monitor },
  { id: 'connections', label: 'Connections', icon: Plug },
  { id: 'models', label: 'Models', icon: Cpu },
]

export function Sidebar({ route, onNavigate }: { route: string[]; onNavigate?: () => void }) {
  const { approvals, paused, setStopAllOpen, setPaused } = useApp()
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState(false)
  const groups = [...new Set(THREADS.map(t => t.group))]
  const threads = THREADS.filter(t => (t.title + t.preview).toLowerCase().includes(q.toLowerCase()))
  const running = TASKS.filter(t => t.state === 'running').length
  const link = (path: string) => () => { go(path); onNavigate?.() }

  return (
    <nav aria-label="Main" className="flex h-full w-full flex-col bg-side">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <button onClick={link('home')} className="flex items-center gap-2 font-bold text-[17px] tracking-[-0.01em] cursor-pointer">
          <Logo /> OmniDot
        </button>
        <IconBtn label="New chat" onClick={link('chat/omni')}><Plus size={18} /></IconBtn>
      </div>

      <div className="px-3">
        <label className="flex items-center gap-2 h-9 rounded-xl bg-bubble px-3 text-muted focus-within:ring-2 focus-within:ring-cobalt/30">
          <Search size={15} aria-hidden />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" aria-label="Search chats" className="w-full bg-transparent text-sm text-ink placeholder:text-faint outline-none" />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto scroll-thin px-2 pt-3 pb-2">
        <ul className="space-y-px">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = route[0] === id
            const badge = id === 'approvals' ? approvals.length : id === 'activity' && running ? running : 0
            return (
              <li key={id}>
                <a href={`#/${id}`} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 h-9 text-[14px] transition-colors ${active ? 'bg-white shadow-[0_1px_2px_rgb(0_0_0/.06)] font-semibold' : 'text-muted hover:bg-black/4 hover:text-ink'}`}>
                  <Icon size={17} aria-hidden /> <span className="flex-1">{label}</span>
                  {badge > 0 && <span className={`min-w-5 h-5 grid place-items-center rounded-full px-1.5 text-[11px] font-semibold ${id === 'approvals' ? 'bg-tangerine text-white' : 'bg-cobalt/12 text-cobalt'}`}>{badge}</span>}
                </a>
              </li>
            )
          })}
        </ul>

        {groups.map(g => {
          const items = threads.filter(t => t.group === g)
          if (!items.length) return null
          return (
            <div key={g} className="mt-5">
              <p className="px-3 mb-1 text-[13px] text-faint">{g}</p>
              <ul>
                {items.map(t => {
                  const active = route[0] === 'chat' && route[1] === t.id
                  return (
                    <li key={t.id}>
                      <a href={`#/chat/${t.id}`} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                        className={`flex gap-3 rounded-2xl px-2.5 py-2 transition-colors ${active ? 'bg-[#e9eaed]' : 'hover:bg-black/4'}`}>
                        <AgentDot id={t.agentId} size={38} blink={active} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className={`truncate text-[14px] ${t.unread ? 'font-bold' : 'font-medium'}`}>{t.title}</span>
                            <span className="shrink-0 text-[12px] text-faint">{t.time}</span>
                          </span>
                          <span className="block truncate text-[13px] text-muted">{t.preview}</span>
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
        {!threads.length && <p className="px-3 mt-6 text-sm text-muted">No chats match “{q}”.</p>}
      </div>

      <div className="border-t border-line p-3 space-y-2 relative">
        {paused
          ? <Btn variant="primary" className="w-full" onClick={() => setPaused(false)}><Play size={15} /> Resume all work</Btn>
          : <Btn variant="outline" className="w-full text-cherry" onClick={() => setStopAllOpen(true)}><Square size={13} fill="currentColor" /> Stop all work</Btn>}
        <button onClick={() => setMenu(m => !m)} aria-expanded={menu} className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-black/4 cursor-pointer">
          <span className="grid size-8 place-items-center rounded-full bg-ink text-white text-sm font-semibold">Y</span>
          <span className="flex-1 text-left text-sm font-medium">You</span>
          <span className="text-[11px] rounded-full bg-lemon/25 text-[#7a5800] px-2 py-0.5 font-medium">Preview</span>
        </button>
        {menu && <UserMenu close={() => setMenu(false)} onNavigate={onNavigate} />}
      </div>
    </nav>
  )
}

function UserMenu({ close, onNavigate }: { close: () => void; onNavigate?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) close()
    }
    setTimeout(() => { addEventListener('mousedown', f); addEventListener('keydown', f) })
    return () => { removeEventListener('mousedown', f); removeEventListener('keydown', f) }
  }, [close])
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-black/5 cursor-pointer'
  return (
    <div ref={ref} role="menu" className="absolute bottom-[68px] left-3 right-3 rounded-2xl bg-white p-1.5 shadow-[0_12px_40px_rgb(0_0_0/.14)] border border-line">
      <a role="menuitem" href="#/settings" onClick={() => { close(); onNavigate?.() }} className={item}><Settings size={16} /> Settings</a>
      <a role="menuitem" href="#/welcome" onClick={close} className={item}><Sparkles size={16} /> Replay welcome</a>
      <button role="menuitem" onClick={close} className={item}><CircleHelp size={16} /> Help center</button>
      <hr className="my-1 border-line" />
      <button role="menuitem" onClick={close} className={item}><LogOut size={16} /> Log out</button>
    </div>
  )
}

/** Bottom tab bar on phones: chat, progress, results and approvals stay one tap away. */
export function MobileBar({ route, openMenu }: { route: string[]; openMenu: () => void }) {
  const { approvals } = useApp()
  const tabs = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'chat/omni', label: 'Chat', icon: MessageCircle },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
  ]
  return (
    <nav aria-label="Tabs" className="md:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 border-t border-line bg-white/90 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = route.join('/').startsWith(id.split('/')[0])
        return (
          <a key={id} href={`#/${id}`} className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] ${active ? 'text-ink font-semibold' : 'text-faint'}`}>
            <Icon size={21} aria-hidden />{label}
            {id === 'approvals' && approvals.length > 0 && <span className="absolute top-1 right-[calc(50%-18px)] size-4 grid place-items-center rounded-full bg-tangerine text-white text-[10px]">{approvals.length}</span>}
          </a>
        )
      })}
      <button onClick={openMenu} className="flex flex-col items-center gap-0.5 py-2 text-[11px] text-faint"><Menu size={21} aria-hidden />More</button>
    </nav>
  )
}

export function DeleteBotDialog({ id }: { id: string }) {
  const { bots, finishDeletion } = useApp()
  const bot = bots.find(a => a.id === id)!
  const ref = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')
  useEffect(() => { ref.current?.showModal() }, [])
  const confirm = async () => {
    try {
      await finishDeletion(true)
      ref.current?.close()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete this bot.')
    }
  }
  return (
    <dialog ref={ref} onClose={() => finishDeletion(false)} aria-labelledby="delete-title" aria-describedby="delete-detail"
      className="m-auto w-[min(420px,calc(100%-32px))] rounded-3xl p-6 backdrop:bg-black/30 shadow-2xl">
      <AgentDot id={id} size={44} blink={false} />
      <h2 id="delete-title" className="mt-3 text-xl font-bold break-words">Delete {bot.name}?</h2>
      <p id="delete-detail" className="mt-1 text-sm text-muted">This removes the specialist and its saved settings. This can’t be undone.</p>
      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Btn autoFocus onClick={() => ref.current?.close()}>Cancel</Btn>
        <Btn variant="primary" onClick={confirm}>Delete bot</Btn>
      </div>
    </dialog>
  )
}

export function StopAllDialog() {
  const { stopAllOpen, setStopAllOpen, setPaused } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { stopAllOpen ? ref.current?.showModal() : ref.current?.close() }, [stopAllOpen])
  const running = TASKS.filter(t => ['running', 'queued', 'input', 'approval'].includes(t.state))
  const done = TASKS.filter(t => t.state === 'completed')
  const routines = ROUTINES.filter(r => r.active).length
  return (
    <dialog ref={ref} onClose={() => setStopAllOpen(false)} aria-labelledby="stop-title"
      className="m-auto w-[min(480px,calc(100%-32px))] rounded-3xl p-0 backdrop:bg-black/30 backdrop:backdrop-blur-[2px] shadow-2xl">
      <div className="p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-cherry/10 text-cherry"><Square size={18} fill="currentColor" /></span>
          <div>
            <h2 id="stop-title" className="text-lg font-bold">Stop all work?</h2>
            <p className="text-sm text-muted">Stops every Dot, delegated task, scheduled routine and cloud browser session.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 text-sm">
          <div className="rounded-2xl bg-cherry/6 p-4">
            <p className="font-semibold mb-2">Will stop ({running.length + routines})</p>
            <ul className="space-y-1 text-muted">
              {running.map(t => <li key={t.id} className="flex items-center gap-2"><AgentDot id={t.owner} size={18} blink={false} /> {t.title}</li>)}
              {routines > 0 && <li className="flex items-center gap-2"><Repeat size={16} /> {routines} active routine schedules</li>}
              {!running.length && !routines && <li>Nothing is running.</li>}
            </ul>
          </div>
          <div className="rounded-2xl bg-mint/8 p-4">
            <p className="font-semibold mb-2">Already done, not undone</p>
            <ul className="space-y-1 text-muted">{done.map(t => <li key={t.id}>✓ {t.title}</li>)}<li>✓ 0 messages sent, 0 purchases</li></ul>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Btn variant="ghost" onClick={() => setStopAllOpen(false)}>Keep working</Btn>
          <Btn variant="danger" onClick={() => { setPaused(true); setStopAllOpen(false) }}>Stop everything</Btn>
        </div>
      </div>
    </dialog>
  )
}

export function PausedBanner() {
  const { paused, setPaused } = useApp()
  if (!paused) return null
  return (
    <div role="status" className="flex items-center justify-center gap-3 bg-ink text-white text-sm py-2 px-4">
      <Square size={12} fill="currentColor" /> All work is stopped. Nothing runs until you resume.
      <button onClick={() => setPaused(false)} className="underline underline-offset-2 font-semibold cursor-pointer">Resume</button>
    </div>
  )
}

export function VoiceBar() {
  const { voice, setVoice, assistantName } = useApp()
  const [muted, setMuted] = useState(false)
  if (!voice) return null
  return (
    <div role="dialog" aria-label="Voice conversation" className="fixed z-40 bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 w-[min(520px,calc(100%-24px))] rounded-[28px] bg-white shadow-[0_20px_60px_rgb(0_0_0/.18)] border border-line">
      <div className="flex items-center gap-3 p-3 pl-4">
        <Dot shape="orb" hue={AGENTS[0].hue} size={40} />
        <div className="flex items-center gap-[3px] h-8 flex-1" aria-hidden>
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} className={`w-[4px] rounded-full bg-cobalt ${muted ? 'h-1.5 opacity-40' : 'h-full animate-wave'}`} style={{ animationDelay: `${(i % 7) * 0.12}s` }} />
          ))}
        </div>
        <IconBtn label="Show transcript" className="bg-bubble size-11"><MessageCircle size={18} /></IconBtn>
        <IconBtn label={muted ? 'Unmute' : 'Mute'} onClick={() => setMuted(m => !m)} className={`size-11 ${muted ? 'bg-ink text-white hover:bg-ink hover:text-white' : 'bg-bubble'}`}><Mic size={18} /></IconBtn>
        <IconBtn label="End voice" onClick={() => setVoice(false)} className="size-11 bg-cherry text-white hover:bg-cherry/90 hover:text-white"><X size={20} /></IconBtn>
      </div>
      <p className="border-t border-line px-4 py-2 text-xs text-muted">
        {muted ? 'Muted.' : `Listening.`} {assistantName} transcribes this call into the chat. Preview mode: no audio leaves your device yet.
      </p>
    </div>
  )
}
