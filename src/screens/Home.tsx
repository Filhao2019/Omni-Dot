import { useState } from 'react'
import { ArrowUp, ShieldCheck, MessageCircleQuestion, Clock, FileText, Download, Gauge } from 'lucide-react'
import { GOALS, TASKS, PROJECTS, agent, when } from '../data'
import { useApp, go } from '../store'
import { AgentDot, AgentStack, Btn, Dot, Progress, Section, StateBadge } from '../ui'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Home() {
  const { approvals, assistantName, paused, setDraft, bots, usage, routines } = useApp()
  const [goal, setGoal] = useState('')
  const running = TASKS.filter(t => t.state === 'running')
  const needsInput = TASKS.filter(t => t.state === 'input')

  return (
    <div className="h-full overflow-y-auto scroll-thin">
      <div className="mx-auto max-w-5xl px-5 md:px-10 pt-10 pb-28 md:pb-12">
        <section className="flex flex-col md:flex-row md:items-center gap-6 mb-10">
          <div className="relative w-[88px] h-[88px] shrink-0">
            <span className="absolute inset-0 animate-float"><Dot shape={bots[0].shape} hue={bots[0].hue} size={88} label={assistantName} /></span>
            <span className="absolute -right-3 -bottom-1 animate-float [animation-delay:-2s]"><Dot shape="flower" hue="lemon" size={34} /></span>
            <span className="absolute -left-4 -top-1 animate-float [animation-delay:-4s]"><Dot shape="pebble" hue="tangerine" size={26} /></span>
          </div>
          <div className="flex-1">
            <h1 className="text-[34px] md:text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">{greeting()}.</h1>
            <p className="mt-1.5 text-[17px] text-muted">
              {paused ? `${assistantName} and the team are stopped.` : running.length ? `${assistantName} is working on ${running.length} tasks with ${new Set(running.map(t => t.owner)).size} Dots.` : 'Nothing is running. Give a goal to get started.'}
              {approvals.length > 0 && <> {approvals.length} things need your OK.</>}
            </p>
          </div>
        </section>

        <form onSubmit={e => { e.preventDefault(); if (goal.trim()) { setDraft(goal.trim()); go('chat/omni') } }}
          className="mb-12 flex items-center gap-2 rounded-[28px] border border-line bg-white p-2 pl-5 shadow-[0_6px_24px_rgb(0_0_0/.06)] focus-within:border-[#c9ccd3]">
          <input value={goal} onChange={e => setGoal(e.target.value)} aria-label="New goal" placeholder={`Give ${assistantName} a goal, like “plan my exam week”`} className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint h-10" />
          <Btn variant="primary" type="submit" className="size-10 !px-0" aria-label="Continue in chat"><ArrowUp size={18} /></Btn>
        </form>

        <div className="grid gap-x-10 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <Section title="Active goals">
              {!GOALS.length && <p className="text-sm text-muted">No goals yet.</p>}
              <ul className="space-y-3">
                {GOALS.map(g => (
                  <li key={g.id}>
                    <a href="#/projects" className="block rounded-3xl border border-line p-5 hover:border-[#cfd2d8] transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-[16px]">{g.title}</p>
                          <p className="text-sm text-muted mt-0.5">Next: {g.next}</p>
                        </div>
                        <AgentStack ids={g.agents} />
                      </div>
                      <div className="mt-4 flex items-center gap-3"><Progress value={g.progress} /><span className="text-[13px] text-muted whitespace-nowrap">{g.due.startsWith("Repeats") ? g.due : `Due ${g.due}`}</span></div>
                    </a>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Running now" action={<a href="#/activity" className="text-sm text-cobalt">All activity</a>}>
              {!TASKS.length && <p className="text-sm text-muted">No bots are working.</p>}
              <ul className="divide-y divide-line rounded-3xl border border-line empty:hidden">
                {TASKS.filter(t => ['running', 'queued', 'paused', 'failed'].includes(t.state)).map(t => (
                  <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                    <AgentDot id={t.owner} size={28} blink={false} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[15px]">{t.title}</p><p className="text-[12px] text-faint">{agent(t.owner).name} · {t.updated}</p></div>
                    <StateBadge state={paused && t.state === 'running' ? 'paused' : t.state} />
                  </li>
                ))}
              </ul>
            </Section>
          </div>

          <div>
            <Section title="Needs you">
              <ul className="space-y-2">
                {approvals.map(a => (
                  <li key={a.id}><a href="#/approvals" className="flex items-center gap-3 rounded-2xl bg-tangerine/8 px-4 py-3 hover:bg-tangerine/12">
                    <ShieldCheck size={18} className="text-tangerine shrink-0" /><span className="flex-1 text-[14px]"><b className="font-semibold">{a.kind}:</b> {a.title}</span><span className="text-[12px] text-muted">{a.expires}</span>
                  </a></li>
                ))}
                {needsInput.map(t => (
                  <li key={t.id}><a href={`#/chat/${t.owner}`} className="flex items-center gap-3 rounded-2xl bg-lemon/14 px-4 py-3 hover:bg-lemon/22">
                    <MessageCircleQuestion size={18} className="text-[#a07500] shrink-0" /><span className="flex-1 text-[14px]"><b className="font-semibold">Question:</b> {t.title}</span>
                  </a></li>
                ))}
                {!approvals.length && !needsInput.length && <li className="text-sm text-muted">Nothing waiting on you.</li>}
              </ul>
            </Section>

            <Section title="Scheduled">
              {!routines.some(r => r.active) && <p className="text-sm text-muted">Nothing scheduled.</p>}
              <ul className="space-y-3">
                {routines.filter(r => r.active).map(r => (
                  <li key={r.id} className="flex gap-3 text-sm"><Clock size={16} className="mt-0.5 text-mint" /><span><span className="block font-medium">{r.name}</span><span className="text-muted">{when(r)}</span></span></li>
                ))}
              </ul>
            </Section>

            <Section title="Recent results">
              {!PROJECTS.some(p => p.artifacts.length) && <p className="text-sm text-muted">No results yet.</p>}
              <ul className="space-y-1">
                {PROJECTS.flatMap(p => p.artifacts.slice(0, 1).map(f => (
                  <li key={f} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-side">
                    <FileText size={17} className="text-magenta" /><span className="flex-1 text-sm">{f}<span className="block text-[12px] text-faint">{p.name}</span></span>
                    <button aria-label={`Download ${f}`} className="text-muted hover:text-ink cursor-pointer"><Download size={16} /></button>
                  </li>
                )))}
              </ul>
            </Section>

            <Section title="Tokens today">
              <div className="rounded-3xl border border-line p-5">
                <div className="flex items-baseline gap-2"><Gauge size={16} className="text-muted self-center" /><span className="text-2xl font-bold tracking-tight">{(usage.input + usage.output).toLocaleString()}</span><span className="text-muted text-sm">tokens</span></div>
                <p className="mt-2 text-[12px] text-faint">{usage.input.toLocaleString()} sent · {usage.output.toLocaleString()} received, counted from provider replies on this device.</p>
              </div>
            </Section>
          </div>
        </div>
      </div>
    </div>
  )
}
