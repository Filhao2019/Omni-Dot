import { useState } from 'react'
import { Plus, Clock, Check, X, Circle, ShieldAlert, Play, GripVertical } from 'lucide-react'
import { ROUTINES, agent } from '../data'
import { AgentDot, Btn, Chip, Page, Toggle, Empty } from '../ui'

export default function Routines() {
  const [routines, setRoutines] = useState(ROUTINES)
  const [id, setId] = useState(ROUTINES[0]?.id ?? '')
  const [testing, setTesting] = useState(false)
  const r = routines.find(x => x.id === id)
  const update = (patch: Partial<(typeof ROUTINES)[number]>) => setRoutines(rs => rs.map(x => x.id === id ? { ...x, ...patch } : x))
  const remove = () => { const rest = routines.filter(x => x.id !== id); setRoutines(rest); setId(rest[0]?.id ?? '') }
  const testRun = () => { setTesting(true); setTimeout(() => { setTesting(false); update({ runs: [{ at: 'Test run · just now', ok: true }, ...(r?.runs ?? [])] }) }, 1400) }

  return (
    <Page title="Routines" sub="Work that runs on a schedule or when something happens. Test with sample data before turning one on."
      actions={<><Btn variant="outline" onClick={() => location.hash = '/computer'}><Circle size={11} fill="currentColor" className="text-cherry" /> Teach by showing</Btn><Btn variant="primary"><Plus size={16} /> New routine</Btn></>}>
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <ul className="space-y-1.5">
          {routines.map(x => (
            <li key={x.id}>
              <button onClick={() => setId(x.id)} aria-current={x.id === id} className={`flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left cursor-pointer transition-colors ${x.id === id ? 'bg-bubble' : 'hover:bg-side'}`}>
                <AgentDot id={x.agentId} size={30} blink={false} />
                <span className="flex-1"><span className="block font-medium">{x.name}</span><span className="flex items-center gap-1 text-[13px] text-muted"><Clock size={12} className={x.active ? 'text-mint' : ''} /> {x.when}</span></span>
              </button>
            </li>
          ))}
        </ul>

        {r ? (
          <div className="rounded-[28px] border border-line p-5 md:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <Toggle on={r.active} onChange={v => update({ active: v })} label="Routine active" /><span className="text-sm font-medium">{r.active ? 'Active' : 'Off'}</span>
              <span className="flex-1" />
              <Btn variant="soft" size="sm" onClick={remove}>Delete</Btn>
              <Btn variant="primary" size="sm" onClick={testRun} disabled={testing}><Play size={13} /> {testing ? 'Testing…' : 'Test run'}</Btn>
            </div>

            <label className="block mt-6"><span className="text-[13px] text-muted">Name</span>
              <input value={r.name} onChange={e => update({ name: e.target.value })} className="mt-1 w-full h-10 rounded-xl border border-line px-3 outline-none focus:border-cobalt" /></label>
            <label className="block mt-4"><span className="text-[13px] text-muted">Instruction</span>
              <textarea value={r.instruction} onChange={e => update({ instruction: e.target.value })} rows={4} className="mt-1 w-full rounded-xl border border-line px-3 py-2 leading-relaxed outline-none focus:border-cobalt resize-y" /></label>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <p className="text-[13px] text-muted mb-1">When to run</p>
                <div className="rounded-xl border border-line divide-y divide-line">
                  <p className="flex items-center gap-2 px-3 py-2.5 text-sm"><Clock size={15} /> {r.when}</p>
                  <button className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-muted hover:text-ink cursor-pointer"><Plus size={15} /> Add another</button>
                </div>
                <p className="mt-2 text-[12px] text-faint">{Intl.DateTimeFormat().resolvedOptions().timeZone} · follows daylight saving · quiet 10 PM–7 AM</p>
              </div>
              <div>
                <p className="text-[13px] text-muted mb-1">Runs as</p>
                <div className="flex items-center gap-3 rounded-xl border border-line px-3 py-2"><AgentDot id={r.agentId} size={28} blink={false} /><span className="text-sm">{agent(r.agentId).name}<span className="block text-[12px] text-faint">{agent(r.agentId).model}</span></span></div>
              </div>
            </div>

            <p className="text-[13px] text-muted mt-6 mb-1">Steps</p>
            <ol className="space-y-1.5">
              {r.steps.map((s, i) => (
                <li key={i} className="flex items-center gap-2.5 rounded-xl bg-side px-3 py-2.5 text-sm">
                  <GripVertical size={14} className="text-faint" /><span className="grid size-5 place-items-center rounded-full bg-white text-[11px] font-semibold">{i + 1}</span>
                  <span className="flex-1">{s.text}</span>
                  {s.sensitive && <Chip tone="warn"><ShieldAlert size={12} /> Asks first</Chip>}
                </li>
              ))}
            </ol>

            <p className="text-[13px] text-muted mt-6 mb-1">Run history</p>
            {r.runs.length ? (
              <ul className="divide-y divide-line">{r.runs.map((x, i) => (
                <li key={i} className="flex items-center justify-between py-2 text-sm">{x.at}{x.ok ? <Check size={16} className="text-mint" aria-label="Succeeded" /> : <span className="flex items-center gap-1 text-cherry text-[13px]"><X size={15} /> Failed: calendar sign-in expired</span>}</li>
              ))}</ul>
            ) : <p className="text-sm text-muted">Hasn’t run yet. Try a test run first.</p>}
          </div>
        ) : <Empty title="No routines yet" hue="violet" shape="capsule">Create one, or teach a Dot by showing it once.</Empty>}
      </div>
    </Page>
  )
}
