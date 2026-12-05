import { useState } from 'react'
import { Plus, Check, X, Circle } from 'lucide-react'
import { nextRun, when, type Routine } from '../data'
import { useApp } from '../store'
import { AgentDot, Btn, Page, Toggle, Empty } from '../ui'

const pad = (n: number) => String(n).padStart(2, '0')
const dateOf = (at: number) => { const d = new Date(at); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
const timeOf = (at: number) => { const d = new Date(at); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }
const field = 'mt-1 w-full h-10 rounded-xl border border-line px-3 outline-none focus:border-cobalt'

export default function Routines() {
  const { routines, changeRoutines, bots, assistantName, storageError } = useApp()
  const [id, setId] = useState(routines[0]?.id ?? '')
  const r = routines.find(x => x.id === id)
  const update = (patch: Partial<Routine>) => changeRoutines(rs => rs.map(x => x.id === id ? { ...x, ...patch } : x))
  const add = () => {
    const at = new Date()
    at.setHours(at.getHours() + 1, 0, 0, 0)
    const n: Routine = { id: `routine-${crypto.getRandomValues(new Uint32Array(3)).join('-')}`, name: 'New routine', agentId: 'omni', instruction: '', at: at.getTime(), weekly: false, active: false, runs: [] }
    if (changeRoutines(rs => [...rs, n])) setId(n.id)
  }
  const remove = () => { const rest = routines.filter(x => x.id !== id); if (changeRoutines(() => rest)) setId(rest[0]?.id ?? '') }
  // `new Date('YYYY-MM-DDTHH:MM')` reads local time.
  const setAt = (date: string, time: string) => { const at = new Date(`${date}T${time}`).getTime(); if (r && Number.isFinite(at)) update({ at: nextRun(at, r.weekly) }) }
  const blocked = r && (!r.instruction.trim() ? 'Write what the bot should do to turn this on.' : !r.weekly && r.at <= Date.now() ? 'That time has passed. Pick a later date or time.' : '')
  const botName = (botId: string) => botId === 'omni' ? assistantName : bots.find(b => b.id === botId)?.name ?? 'Deleted bot'

  return (
    <Page title="Routines" sub="Schedule a bot: pick a day and time, once or every week, and it sends its reply to that bot’s chat."
      actions={<><Btn variant="outline" onClick={() => location.hash = '/computer'}><Circle size={11} fill="currentColor" className="text-cherry" /> Teach by showing</Btn><Btn variant="primary" onClick={add}><Plus size={16} /> New routine</Btn></>}>
      {storageError && <p role="alert" className="mb-4 text-sm text-cherry">{storageError}</p>}
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <ul className="space-y-1.5">
          {routines.map(x => (
            <li key={x.id}>
              <button onClick={() => setId(x.id)} aria-current={x.id === id} className={`flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left cursor-pointer transition-colors ${x.id === id ? 'bg-bubble' : 'hover:bg-side'}`}>
                <AgentDot id={x.agentId} size={30} blink={false} />
                <span className="flex-1"><span className="block font-medium">{x.name}</span><span className={`block text-[13px] ${x.active ? 'text-ink' : 'text-muted'}`}>{x.active ? when(x) : 'Off'}</span></span>
              </button>
            </li>
          ))}
        </ul>

        {r ? (
          <div className="rounded-[28px] border border-line p-5 md:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <Toggle on={r.active} onChange={v => { if (!v || !blocked) update({ active: v, at: nextRun(r.at, r.weekly) }) }} label="Routine active" /><span className="text-sm font-medium">{r.active ? 'On' : 'Off'}</span>
              <span className="flex-1" />
              <Btn variant="soft" size="sm" onClick={remove}>Delete</Btn>
            </div>
            {!r.active && blocked && <p className="mt-2 text-[13px] text-muted">{blocked}</p>}

            <label className="block mt-6"><span className="text-[13px] text-muted">Name</span>
              <input value={r.name} onChange={e => update({ name: e.target.value.slice(0, 60) })} className={field} /></label>
            <label className="block mt-4"><span className="text-[13px] text-muted">Bot</span>
              <select value={r.agentId} onChange={e => update({ agentId: e.target.value })} className={`${field} cursor-pointer bg-white`}>
                {!bots.some(b => b.id === r.agentId) && <option value={r.agentId}>Deleted bot</option>}
                {bots.map(b => <option key={b.id} value={b.id}>{botName(b.id)} · {b.model}</option>)}
              </select></label>
            <label className="block mt-4"><span className="text-[13px] text-muted">What it should do</span>
              <textarea value={r.instruction} onChange={e => update({ instruction: e.target.value })} rows={4} placeholder="Summarize the news on AI chips in five bullets." className="mt-1 w-full rounded-xl border border-line px-3 py-2 leading-relaxed outline-none focus:border-cobalt resize-y" /></label>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="text-[13px] text-muted">{r.weekly ? 'First day' : 'Day'}</span>
                <input type="date" value={dateOf(r.at)} onChange={e => setAt(e.target.value, timeOf(r.at))} className={field} /></label>
              <label className="block"><span className="text-[13px] text-muted">Time (hour and minute)</span>
                <input type="time" value={timeOf(r.at)} onChange={e => setAt(dateOf(r.at), e.target.value)} className={field} /></label>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-line px-3 py-2.5">
              <span className="text-sm"><span className="block font-medium">Repeat every week</span><span className="text-[13px] text-muted">{when(r)}</span></span>
              <Toggle on={r.weekly} onChange={v => update({ weekly: v, at: nextRun(r.at, v) })} label="Repeat every week" />
            </div>
            <p className="mt-2 text-[12px] text-faint">{Intl.DateTimeFormat().resolvedOptions().timeZone} · runs while OmniDot is open. If it was closed at that time, it runs when you open it. Stop all holds it.</p>

            <p className="text-[13px] text-muted mt-6 mb-1">Run history</p>
            {r.runs.length ? (
              <ul className="divide-y divide-line">{r.runs.map((x, i) => (
                <li key={i} className="flex items-center justify-between gap-4 py-2 text-sm">{x.at}{x.ok
                  ? <a href={`#/chat/${r.agentId}`} className="flex items-center gap-1 text-[13px] text-mint"><Check size={16} /> Reply in chat</a>
                  : <span className="flex items-center gap-1 text-cherry text-[13px]"><X size={15} className="shrink-0" /> {x.note}</span>}</li>
              ))}</ul>
            ) : <p className="text-sm text-muted">Hasn’t run yet.</p>}
          </div>
        ) : <Empty title="No routines yet" hue="violet" shape="capsule">Press New routine to schedule a bot.</Empty>}
      </div>
    </Page>
  )
}
