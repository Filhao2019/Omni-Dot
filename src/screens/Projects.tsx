import { useState } from 'react'
import { Plus, FileText, Download, Lock, Pause, Play, X, FolderOpen, CornerDownRight } from 'lucide-react'
import { PROJECTS, TASKS, agent, HUES, type TaskState } from '../data'
import { AgentDot, Btn, Chip, Empty, IconBtn, Page, Progress, Section, StateBadge } from '../ui'

export default function Projects() {
  const [id, setId] = useState(PROJECTS[0]?.id)
  const p = PROJECTS.find(x => x.id === id)
  const [states, setStates] = useState<Record<string, TaskState>>(() => Object.fromEntries(TASKS.map(t => [t.id, t.state])))
  if (!p) return <Page title="Projects" sub="Projects keep related work together."><Empty title="No projects yet">Your project files, tasks and results will appear here.</Empty></Page>
  const tasks = p.id === 'donut' ? TASKS.filter(t => t.id === 't1' || t.parent === 't1') : p.id === 'bio' ? TASKS.filter(t => t.id === 't7') : TASKS.filter(t => ['t6', 't8'].includes(t.id))
  const set = (tid: string, s: TaskState) => setStates(m => ({ ...m, [tid]: s }))

  return (
    <Page title="Projects" sub="Each project keeps its goals, files, tasks, notes, permissions and results together." actions={<Btn variant="primary"><Plus size={16} /> New project</Btn>}>
      <div role="tablist" aria-label="Projects" className="flex gap-2 overflow-x-auto pb-1 mb-8">
        {PROJECTS.map(x => (
          <button key={x.id} role="tab" aria-selected={x.id === id} onClick={() => setId(x.id)}
            className={`flex items-center gap-2 rounded-full h-10 pl-2 pr-4 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${x.id === id ? 'bg-black text-white' : 'bg-bubble hover:bg-[#e4e5e8]'}`}>
            <span className="size-6 rounded-full" style={{ background: HUES[x.hue] }} /> {x.name}
          </button>
        ))}
      </div>

      <div className="grid gap-x-10 lg:grid-cols-[1.5fr_1fr]">
        <Section title="Task tree">
          <ul className="rounded-3xl border border-line divide-y divide-line">
            {tasks.map(t => {
              const s = states[t.id]
              const live = ['running', 'queued', 'input', 'approval'].includes(s)
              return (
                <li key={t.id} className={`flex items-center gap-3 px-4 py-3.5 ${t.parent ? 'pl-8' : ''}`}>
                  {t.parent && <CornerDownRight size={15} className="text-faint -ml-3" />}
                  <AgentDot id={t.owner} size={30} blink={s === 'running'} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{t.title}</p>
                    <div className="mt-1.5 flex items-center gap-3"><div className="w-28"><Progress value={t.progress} hue={agent(t.owner).hue} /></div><span className="text-[12px] text-faint truncate">{agent(t.owner).name} · {t.updated}{t.budget && ` · ${t.budget}`}</span></div>
                  </div>
                  <StateBadge state={s} />
                  <div className="flex">
                    {live && <IconBtn label={`Pause ${t.title}`} onClick={() => set(t.id, 'paused')}><Pause size={15} /></IconBtn>}
                    {s === 'paused' && <IconBtn label={`Resume ${t.title}`} onClick={() => set(t.id, 'running')}><Play size={15} /></IconBtn>}
                    {(live || s === 'paused') && <IconBtn label={`Cancel ${t.title}`} onClick={() => set(t.id, 'cancelled')}><X size={15} /></IconBtn>}
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-[12px] text-faint">Cancelling keeps work already finished. Sub-tasks stop with their parent.</p>
        </Section>

        <div>
          <Section title="Results">
            <ul className="space-y-1">
              {p.artifacts.map((f, i) => (
                <li key={f} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-side">
                  <FileText size={18} className="text-magenta" />
                  <span className="flex-1 text-sm"><span className="font-medium">{f}</span><span className="block text-[12px] text-faint">v{3 - i} · {['Quill', 'Scout', 'Patch'][i % 3]} · sources linked</span></span>
                  <IconBtn label={`Download ${f}`}><Download size={16} /></IconBtn>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Access granted">
            <ul className="space-y-2">
              {p.access.map(a => <li key={a} className="flex items-start gap-2.5 text-sm"><Lock size={15} className="mt-0.5 text-mint shrink-0" />{a}</li>)}
            </ul>
            <Btn variant="outline" size="sm" className="mt-4"><FolderOpen size={14} /> Add folder or app</Btn>
          </Section>

          <Section title="Files">
            <div className="flex items-center gap-3"><Chip>{p.files} files indexed</Chip><Chip tone="good">Read-only</Chip></div>
          </Section>
        </div>
      </div>
    </Page>
  )
}
