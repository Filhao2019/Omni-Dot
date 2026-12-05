import { useState } from 'react'
import { Hand, ArrowLeft, ArrowRight, RotateCw, Lock, Circle, Square, Laptop, Server, Trash2, EyeOff, Check } from 'lucide-react'
import { AgentDot, Btn, Chip, Page, Section, Toggle } from '../ui'

const STEPS = ['Open roblox.com/create', 'Search “clicker rebirth”', 'Open top 5 results', 'Read rebirth descriptions', 'Save notes to project']

export default function Computer() {
  const [takeover, setTakeover] = useState(false)
  const [recording, setRecording] = useState(false)
  const [rec, setRec] = useState<string[]>([])
  const [local, setLocal] = useState(false)

  const toggleRec = () => {
    if (recording) return setRecording(false)
    setRec([]); setRecording(true)
    STEPS.forEach((s, i) => setTimeout(() => setRec(r => r.length === i ? [...r, s] : r), 700 * (i + 1)))
  }

  return (
    <Page title="Cloud computer" sub="An isolated browser and workspace your Dots use while you’re away. Watch it live or take the wheel anytime."
      actions={<>
        <Btn variant={recording ? 'danger' : 'outline'} onClick={toggleRec}>{recording ? <><Square size={12} fill="currentColor" /> Stop recording</> : <><Circle size={12} fill="currentColor" className="text-cherry" /> Teach a task</>}</Btn>
        <Btn variant={takeover ? 'primary' : 'soft'} onClick={() => setTakeover(t => !t)}><Hand size={15} /> {takeover ? 'Give control back' : 'Take over'}</Btn>
      </>}>

      <div className={`rounded-[28px] border-2 overflow-hidden transition-colors ${takeover ? 'border-tangerine' : recording ? 'border-cherry' : 'border-line'}`}>
        <div role="status" className={`flex items-center gap-2 px-4 py-2.5 text-sm ${takeover ? 'bg-tangerine text-white' : recording ? 'bg-cherry text-white' : 'bg-side'}`}>
          {takeover ? <><Hand size={15} /> You’re in control. Scout is paused. Passwords and codes you type never reach the model or logs.</>
            : recording ? <><span className="size-2 rounded-full bg-white animate-pulse-ring" /> Recording your steps in this browser only. Sign-ins are skipped.</>
              : <><AgentDot id="scout" size={20} /> <b className="font-semibold">Scout</b> <span className="text-muted">is reading clicker game pages · step 4 of 7</span><span className="ml-auto"><Chip tone="info"><span className="size-1.5 rounded-full bg-cobalt animate-pulse" />Live</Chip></span></>}
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-[#eef0f4] border-b border-line">
          <ArrowLeft size={15} className="text-faint" /><ArrowRight size={15} className="text-faint" /><RotateCw size={14} className="text-faint" />
          <div className="flex-1 flex items-center gap-2 h-8 rounded-full bg-white px-3 text-[13px] text-muted"><Lock size={12} /> create.roblox.com/discover?q=clicker+rebirth</div>
        </div>
        <div className="relative aspect-[16/9] bg-white p-5 md:p-8 grid grid-cols-[1fr_2.2fr] gap-6" aria-label="Live view of the cloud browser (preview)">
          <div className="space-y-3">{[80, 60, 72, 50, 66].map((w, i) => <div key={i} className="h-3 rounded-full bg-bubble" style={{ width: `${w}%` }} />)}
            <div className="mt-6 rounded-xl bg-side p-3 space-y-2"><div className="flex items-center gap-1.5 text-[11px] text-muted"><EyeOff size={12} /> Redacted</div><div className="h-3 rounded bg-ink/80 w-full" /><div className="h-3 rounded bg-ink/80 w-2/3" /></div>
          </div>
          <div>
            <div className="h-5 w-1/2 rounded-full bg-[#dfe3ea] mb-4" />
            <div className="grid grid-cols-3 gap-3">
              {['#ffe2c4', '#ffd6e4', '#d8e6ff', '#d9f5e9', '#fff1c2', '#e9e1ff'].map((c, i) => (
                <div key={i} className={`rounded-2xl p-2 ${i === 1 && !takeover ? 'ring-2 ring-lemon' : ''}`}><div className="aspect-[4/3] rounded-xl" style={{ background: c }} /><div className="mt-2 h-2 w-3/4 rounded bg-bubble" /></div>
              ))}
            </div>
          </div>
          {!takeover && <span className="absolute left-[54%] top-[46%] rounded-full bg-lemon px-2.5 py-1 text-[12px] font-semibold shadow">Scout · reading</span>}
        </div>
      </div>

      <div className="mt-10 grid gap-x-10 lg:grid-cols-2">
        <Section title={recording || rec.length ? 'Recorded steps' : 'Teach by showing'}>
          {rec.length ? (
            <>
              <ol className="space-y-2">{rec.map((s, i) => <li key={s} className="flex items-center gap-3 rounded-2xl bg-side px-3 py-2.5 text-sm"><span className="grid size-6 place-items-center rounded-full bg-white text-[12px] font-semibold">{i + 1}</span>{s}</li>)}</ol>
              {!recording && <div className="mt-4 flex gap-2"><Btn variant="primary" size="sm"><Check size={14} /> Save as routine</Btn><Btn size="sm">Edit steps</Btn></div>}
              <p className="mt-3 text-[12px] text-faint">Steps are saved as actions, not screen positions. Recording a step doesn’t pre-approve sensitive actions.</p>
            </>
          ) : <p className="text-sm text-muted max-w-md">Show a Dot how you do something once, like filing a weekly report. It turns your clicks into editable steps you can test before scheduling.</p>}
        </Section>

        <Section title="This session">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[['Environment', 'Isolated container'], ['Network', 'Allow-listed sites'], ['Files kept', 'Project notes only'], ['Ends after', '30 min idle']].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-side px-4 py-3"><dt className="text-[12px] text-faint">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <Btn variant="ghost" size="sm" className="mt-3 text-cherry"><Trash2 size={14} /> End session and wipe</Btn>
        </Section>
      </div>

      <Section title="Your own computer">
        <div className="rounded-3xl border border-line p-5 flex flex-col md:flex-row gap-5 md:items-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-side">{local ? <Laptop size={22} /> : <Server size={22} className="text-faint" />}</span>
          <div className="flex-1">
            <p className="font-semibold">Local companion {local ? <Chip tone="good">Connected</Chip> : <Chip>Off</Chip>}</p>
            <p className="text-sm text-muted mt-0.5">Let Dots use folders and apps you pick on this device. Work never moves from the cloud to your computer without asking.</p>
          </div>
          <Toggle on={local} onChange={setLocal} label="Local companion" />
        </div>
      </Section>
    </Page>
  )
}
