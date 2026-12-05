import { useState } from 'react'
import { Check, Ban, ShieldQuestion, ShieldCheck, CircleDot } from 'lucide-react'
import { EVENTS, TASKS, agent, type Event } from '../data'
import { AgentDot, Chip, Page, Section, StateBadge, Empty } from '../ui'

const DECISION: Record<Event['decision'], { label: string; tone: 'good' | 'bad' | 'warn' | 'info' | 'plain'; icon: typeof Check }> = {
  allowed: { label: 'Allowed', tone: 'plain', icon: CircleDot },
  done: { label: 'Done', tone: 'good', icon: Check },
  approved: { label: 'Approved', tone: 'info', icon: ShieldCheck },
  asked: { label: 'Waiting for you', tone: 'warn', icon: ShieldQuestion },
  blocked: { label: 'Blocked', tone: 'bad', icon: Ban },
}
const FILTERS = ['All', 'Needs you', 'Blocked', 'Done'] as const

export default function Activity() {
  const [f, setF] = useState<(typeof FILTERS)[number]>('All')
  const events = EVENTS.filter(e => f === 'All' || (f === 'Needs you' ? e.decision === 'asked' : f === 'Blocked' ? e.decision === 'blocked' : e.decision === 'done'))

  return (
    <Page title="Activity" sub="Everything your Dots did, asked for, or were stopped from doing, newest first.">
      <div className="grid gap-x-10 lg:grid-cols-[1.4fr_1fr]">
        <Section title="Timeline">
          <div role="group" aria-label="Filter" className="mb-4 flex gap-2">
            {FILTERS.map(x => <button key={x} aria-pressed={f === x} onClick={() => setF(x)} className={`h-8 rounded-full px-3 text-[13px] font-medium cursor-pointer ${f === x ? 'bg-black text-white' : 'bg-bubble hover:bg-[#e4e5e8]'}`}>{x}</button>)}
          </div>
          {events.length ? (
            <ol className="relative border-l border-line ml-4">
              {events.map(e => {
                const d = DECISION[e.decision]
                const task = TASKS.find(t => t.id === e.task)
                return (
                  <li key={e.id} className="relative pl-7 pb-6">
                    <span className="absolute -left-[15px] top-0 rounded-full ring-4 ring-white"><AgentDot id={e.agentId} size={30} blink={false} /></span>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium"><span className="text-muted font-normal">{agent(e.agentId).name}</span> {e.text}</p>
                      <Chip tone={d.tone}><d.icon size={12} /> {d.label}</Chip>
                    </div>
                    {e.target && <p className={`text-sm mt-0.5 ${e.decision === 'blocked' ? 'text-cherry' : 'text-muted'}`}>{e.target}</p>}
                    <p className="text-[12px] text-faint mt-1">{e.time}{task && ` · ${task.title}`}</p>
                    {e.id === 'e3' && <p className="mt-2 rounded-2xl bg-cherry/6 px-3 py-2 text-[13px]">A web page tried to give a Dot instructions. Page text is treated as data, so nothing was posted and no secrets were read.</p>}
                  </li>
                )
              })}
            </ol>
          ) : <Empty title="Nothing here" hue="mint">No events match this filter.</Empty>}
        </Section>

        <Section title="Tasks by state">
          <ul className="space-y-2">
            {TASKS.map(t => (
              <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-side px-3 py-2.5">
                <AgentDot id={t.owner} size={24} blink={false} />
                <span className="flex-1 min-w-0 truncate text-sm">{t.title}</span>
                <StateBadge state={t.state} />
              </li>
            ))}
          </ul>
          {TASKS.some(t => t.state === 'failed') && <p className="mt-3 text-[13px] text-muted">“Sync calendar brief” failed because the calendar sign-in expired. <a href="#/connections" className="text-cobalt">Reconnect Calendar</a> and it will retry from its last checkpoint.</p>}
        </Section>
      </div>
    </Page>
  )
}
