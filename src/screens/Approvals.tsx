import { useState } from 'react'
import { Check, X, Pencil, Hourglass, Fingerprint, Plus } from 'lucide-react'
import { agent } from '../data'
import { useApp } from '../store'
import { AgentDot, Btn, Chip, Empty, Page, Section, Toggle } from '../ui'

const RULES = [
  { text: 'Always ask before sending email or messages', locked: true },
  { text: 'Always ask before buying anything', locked: true },
  { text: 'Always ask before deleting or publishing', locked: true },
  { text: 'Drafts and reads in connected apps are fine without asking', locked: false },
  { text: 'Spending under $0.50 per task is fine without asking', locked: false },
]

export default function Approvals() {
  const { approvals, decide } = useApp()
  const [history, setHistory] = useState<{ title: string; ok: boolean }[]>([{ title: 'Post release notes to #game-dev', ok: true }, { title: 'Buy domain donutclicker.gg ($12)', ok: false }])
  const [rules, setRules] = useState(RULES.map(() => true))
  const act = (id: string, title: string, ok: boolean) => { decide(id); setHistory(h => [{ title, ok }, ...h]) }

  return (
    <Page title="Approvals" sub="Dots stop and ask before anything you can’t easily undo. You see exactly what will happen first.">
      <Section title={`Waiting (${approvals.length})`}>
        {approvals.length ? (
          <ul className="space-y-4">
            {approvals.map(a => (
              <li key={a.id} className={`rounded-[28px] border p-5 md:p-6 ${a.risk === 'high' ? 'border-tangerine/50' : 'border-line'}`}>
                <div className="flex items-center gap-3">
                  <AgentDot id={a.agentId} size={36} />
                  <div className="flex-1"><p className="font-semibold">{agent(a.agentId).name} wants to {a.kind === 'Spend' ? `spend ${a.cost}` : a.kind.toLowerCase()}</p><p className="text-[13px] text-muted">{a.title}</p></div>
                  <Chip tone={a.risk === 'high' ? 'warn' : 'plain'}><Hourglass size={12} /> Expires in {a.expires}</Chip>
                </div>
                <dl className="mt-4 grid gap-3 sm:grid-cols-[110px_1fr] text-sm">
                  <dt className="text-muted">{a.kind === 'Spend' ? 'Where' : 'To'}</dt><dd className="font-medium">{a.to}</dd>
                  <dt className="text-muted">Content</dt><dd className="rounded-2xl bg-bubble px-4 py-3 leading-relaxed">{a.preview}</dd>
                  {a.cost && <><dt className="text-muted">Cost</dt><dd className="font-medium">{a.cost}</dd></>}
                  <dt className="text-muted">Heads up</dt><dd>{a.consequence}</dd>
                </dl>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Btn variant="primary" onClick={() => act(a.id, a.title, true)}><Check size={15} /> Approve</Btn>
                  <Btn variant="soft"><Pencil size={14} /> Edit</Btn>
                  <Btn variant="ghost" onClick={() => act(a.id, a.title, false)}><X size={15} /> Deny</Btn>
                  <span className="ml-auto flex items-center gap-1 text-[12px] text-faint" title="Approval is tied to this exact action"><Fingerprint size={13} /> {a.hash}</span>
                </div>
                <p className="mt-3 text-[12px] text-faint">If the recipient, content or cost changes, the Dot has to ask again.</p>
              </li>
            ))}
          </ul>
        ) : <Empty title="All caught up" hue="mint" shape="orb">Nothing is waiting for your OK.</Empty>}
      </Section>

      <div className="grid gap-x-10 lg:grid-cols-2">
        <Section title="Your rules" action={<Btn size="sm" variant="ghost"><Plus size={14} /> Add rule</Btn>}>
          <ul className="divide-y divide-line rounded-3xl border border-line">
            {RULES.map((r, i) => (
              <li key={r.text} className="flex items-center gap-3 px-4 py-3 text-sm">
                <span className="flex-1">{r.text}</span>
                {r.locked ? <Chip>Always on</Chip> : <Toggle on={rules[i]} onChange={v => setRules(rs => rs.map((x, j) => j === i ? v : x))} label={r.text} />}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Recent decisions">
          <ul className="space-y-2">
            {history.map((h, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span className={`grid size-6 place-items-center rounded-full ${h.ok ? 'bg-mint/15 text-[#08794f]' : 'bg-cherry/10 text-cherry'}`}>{h.ok ? <Check size={13} /> : <X size={13} />}</span>
                <span className="flex-1">{h.title}</span><span className="text-faint text-[12px]">{h.ok ? 'Approved' : 'Denied'}</span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </Page>
  )
}
