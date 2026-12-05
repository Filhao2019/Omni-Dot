import { useState } from 'react'
import { Plus, ArrowRight, Users, Lock, Link2 } from 'lucide-react'
import { AGENTS, type Shape, type Hue } from '../data'
import { AgentDot, Btn, Chip, Dot, Page, Section } from '../ui'

const TEMPLATES: { name: string; role: string; shape: Shape; hue: Hue; desc: string }[] = [
  { name: 'Planner', role: 'Projects manager', shape: 'capsule', hue: 'violet', desc: 'Breaks goals into milestones and chases deadlines.' },
  { name: 'Tutor', role: 'Study coach', shape: 'orb', hue: 'mint', desc: 'Quizzes you from your own notes, with page refs.' },
  { name: 'Scribe', role: 'Meeting notes', shape: 'squircle', hue: 'cherry', desc: 'Captures decisions and follow-ups, with notice.' },
  { name: 'Shopper', role: 'Price watcher', shape: 'flower', hue: 'tangerine', desc: 'Tracks prices. Never buys without your OK.' },
]

export default function Team() {
  const [statuses, setStatuses] = useState(() => Object.fromEntries(AGENTS.map(a => [a.id, a.status])))
  const [lead, ...specialists] = AGENTS

  return (
    <Page title="Agent team" sub="One coordinator, specialists on demand. Each gets only the context and tools its task needs." actions={<Btn variant="primary"><Plus size={16} /> Add member</Btn>}>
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

      <Section title="How work flows right now">
        <ol className="flex flex-wrap items-center gap-2 text-sm" aria-label="Handoff chain">
          {['omni', 'scout', 'patch', 'lens', 'quill'].map((id, i, all) => {
            const a = AGENTS.find(x => x.id === id)!
            return (
              <li key={id} className="flex items-center gap-2">
                <span className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3"><AgentDot id={id} size={26} blink={false} /><span><b className="font-semibold">{a.name}</b> <span className="text-muted">{['plans', 'researches', 'prototypes', 'reviews', 'writes'][i]}</span></span></span>
                {i < all.length - 1 && <ArrowRight size={15} className="text-faint" aria-hidden />}
              </li>
            )
          })}
        </ol>
        <p className="mt-3 text-[13px] text-muted">Every handoff carries a purpose, task ID, allowed context and expected output. Private chats are never passed along whole.</p>
      </Section>

      <Section title="Specialists">
        <div className="grid gap-4 sm:grid-cols-2">
          {specialists.map(a => {
            const s = statuses[a.id]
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
                <div className="mt-3 flex flex-wrap gap-1.5">{a.tools.map(t => <Chip key={t}>{t}</Chip>)}</div>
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
            <button key={t.name} className="text-left rounded-3xl bg-side p-4 hover:bg-bubble transition-colors cursor-pointer">
              <Dot shape={t.shape} hue={t.hue} size={40} blink={false} />
              <p className="mt-3 font-semibold">{t.name}</p>
              <p className="text-[13px] text-muted">{t.role}</p>
              <p className="mt-2 text-[13px]">{t.desc}</p>
            </button>
          ))}
        </div>
      </Section>
    </Page>
  )
}
