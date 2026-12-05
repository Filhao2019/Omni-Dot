import { useEffect, useRef, useState } from 'react'
import { Plus, Users, Lock, Link2 } from 'lucide-react'
import { JOB_SIZES, MODELS, type Shape, type Hue, type JobSize } from '../data'
import { useApp, type NewBot } from '../store'
import { AgentDot, Btn, Chip, Dot, Empty, Page, Section } from '../ui'

const TEMPLATES: { name: string; role: string; shape: Shape; hue: Hue; desc: string; size: JobSize }[] = [
  { name: 'Planner', role: 'Projects manager', shape: 'capsule', hue: 'violet', desc: 'Breaks goals into milestones and chases deadlines.', size: 'heavy' },
  { name: 'Tutor', role: 'Study coach', shape: 'orb', hue: 'mint', desc: 'Quizzes you from your own notes, with page refs.', size: 'medium' },
  { name: 'Scribe', role: 'Meeting notes', shape: 'squircle', hue: 'cherry', desc: 'Captures decisions and follow-ups, with notice.', size: 'medium' },
  { name: 'Shopper', role: 'Price watcher', shape: 'flower', hue: 'tangerine', desc: 'Tracks prices. Never buys without your OK.', size: 'light' },
]

export default function Team() {
  const { bots, addBot } = useApp()
  const [statuses, setStatuses] = useState<Record<string, string>>({})
  const [draft, setDraft] = useState<NewBot | null>(null)
  const [lead, ...specialists] = bots
  const blank: NewBot = { name: '', job: '', size: 'light' }

  return (
    <Page title="Agent team" sub="One coordinator, specialists on demand. Each gets only the context and tools its task needs." actions={<Btn variant="primary" onClick={() => setDraft(blank)}><Plus size={16} /> Create bot</Btn>}>
      <section className="mb-10 rounded-[32px] bg-cobalt/6 p-6 md:p-8 flex flex-col md:flex-row gap-6 md:items-center">
        <AgentDot id={lead.id} size={84} />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl font-bold tracking-tight">{lead.name}</h2><Chip tone="info">{lead.role}</Chip></div>
          <p className="mt-1 text-muted max-w-lg">{lead.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <span><span className="text-faint">Model</span> {lead.model}</span>
            <span><span className="text-faint">Budget</span> {lead.budget}</span>
            <span><span className="text-faint">Max helpers</span> 3 at once</span>
            <span><span className="text-faint">Delegation depth</span> 2</span>
          </div>
        </div>
      </section>

      <Section title="Specialists">
        {!specialists.length && <Empty shape="flower" hue="lemon" title="No bots yet">Create one, or start from a template below. Nothing runs until you give it work.</Empty>}
        <div className="grid gap-4 sm:grid-cols-2">
          {specialists.map(a => {
            const s = statuses[a.id] ?? a.status
            return (
              <article key={a.id} className="rounded-3xl border border-line p-5 flex flex-col">
                <div className="flex items-start gap-4">
                  <AgentDot id={a.id} size={52} blink={s === 'working'} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2"><h3 className="text-lg font-bold">{a.name}</h3><Chip tone={s === 'working' ? 'info' : s === 'paused' ? 'warn' : 'plain'}>{s === 'working' ? 'Working' : s === 'paused' ? 'Paused' : 'Idle'}</Chip></div>
                    <p className="text-sm text-muted">{a.role}</p>
                  </div>
                </div>
                <p className="mt-3 text-[14px]">{a.blurb}</p>
                {a.tools.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{a.tools.map(t => <Chip key={t}>{t}</Chip>)}</div>}
                <div className="mt-4 pt-4 border-t border-line flex items-center justify-between text-[13px]">
                  <span className="text-muted">{a.model} · {a.budget}</span>
                  <Btn size="sm" variant="ghost" onClick={() => setStatuses(m => ({ ...m, [a.id]: s === 'paused' ? 'idle' : 'paused' }))}>{s === 'paused' ? 'Resume' : 'Pause'}</Btn>
                </div>
              </article>
            )
          })}
        </div>
      </Section>

      <Section title="Team Dots" action={<Btn size="sm" variant="outline"><Link2 size={14} /> Copy invite link</Btn>}>
        <div className="rounded-3xl border border-line p-5 flex flex-col md:flex-row gap-5 md:items-center">
          <div className="flex -space-x-3"><Dot shape="clover" hue="magenta" size={48} /><Dot shape="capsule" hue="violet" size={48} /></div>
          <div className="flex-1">
            <p className="font-semibold flex items-center gap-2"><Users size={16} /> Donut Studio workspace · 4 people</p>
            <p className="text-sm text-muted mt-0.5">Shared Dots use team knowledge and tools. Your personal memories stay private unless you share them.</p>
          </div>
          <Chip tone="good"><Lock size={12} /> Private boundary on</Chip>
        </div>
      </Section>

      <Section title="Start from a template">
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          {TEMPLATES.map(t => (
            <button key={t.name} onClick={() => setDraft({ name: t.name, job: t.desc, size: t.size })} className="text-left rounded-3xl bg-side p-4 hover:bg-bubble transition-colors cursor-pointer">
              <Dot shape={t.shape} hue={t.hue} size={40} blink={false} />
              <p className="mt-3 font-semibold">{t.name}</p>
              <p className="text-[13px] text-muted">{t.role}</p>
              <p className="mt-2 text-[13px]">{t.desc}</p>
            </button>
          ))}
        </div>
      </Section>
      {draft && <CreateBot draft={draft} onClose={() => setDraft(null)} onCreate={b => { addBot(b); setDraft(null) }} />}
    </Page>
  )
}

function CreateBot({ draft, onClose, onCreate }: { draft: NewBot; onClose: () => void; onCreate: (b: NewBot) => void }) {
  const [b, setB] = useState(draft)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  const model = b.model ?? JOB_SIZES[b.size].model
  const input = 'mt-1 w-full h-10 rounded-xl border border-line px-3 outline-none focus:border-cobalt'
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="create-title"
      className="m-auto w-[min(520px,calc(100%-32px))] rounded-3xl p-0 backdrop:bg-black/30 backdrop:backdrop-blur-[2px] shadow-2xl">
      <form className="p-6" onSubmit={e => { e.preventDefault(); if (b.name.trim() && b.job.trim()) onCreate({ ...b, name: b.name.trim(), job: b.job.trim(), model }) }}>
        <h2 id="create-title" className="text-lg font-bold">Create a bot</h2>
        <p className="text-sm text-muted">It starts idle. Nothing runs until you give it work.</p>
        <label className="block mt-5"><span className="text-[13px] text-muted">Name</span>
          <input required maxLength={40} value={b.name} onChange={e => setB({ ...b, name: e.target.value })} className={input} /></label>
        <label className="block mt-4"><span className="text-[13px] text-muted">What does it do?</span>
          <input required maxLength={200} value={b.job} onChange={e => setB({ ...b, job: e.target.value })} placeholder="Reminds me to drink water every 2 hours" className={input} /></label>
        <fieldset className="mt-4">
          <legend className="text-[13px] text-muted">How big is the job?</legend>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {(Object.keys(JOB_SIZES) as JobSize[]).map(k => (
              <label key={k} className={`cursor-pointer rounded-2xl border p-3 text-[13px] ${b.size === k ? 'border-black bg-side' : 'border-line hover:bg-side'}`}>
                <input type="radio" name="size" className="sr-only" checked={b.size === k} onChange={() => setB({ ...b, size: k, model: undefined })} />
                <span className="block font-semibold text-sm">{JOB_SIZES[k].label}</span>
                <span className="block text-muted">{JOB_SIZES[k].examples}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block mt-4"><span className="text-[13px] text-muted">Model</span>
          <select value={model} onChange={e => setB({ ...b, model: e.target.value })} className={`${input} bg-white cursor-pointer`}>
            {MODELS.map(m => <option key={m.id} value={m.name}>{m.name}{m.name === JOB_SIZES[b.size].model ? ' (suggested)' : m.status === 'key' ? ' (needs key)' : ''}</option>)}
          </select></label>
        <div className="mt-6 flex justify-end gap-2">
          <Btn type="button" variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn type="submit" variant="primary">Create bot</Btn>
        </div>
      </form>
    </dialog>
  )
}
