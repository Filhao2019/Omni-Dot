import { useState } from 'react'
import { Search, Download, Trash2, Pencil, Lock, Info, Check } from 'lucide-react'
import { MEMORIES, type Memory as M } from '../data'
import { Btn, Chip, Empty, IconBtn, Page, Toggle } from '../ui'

const SCOPES = ['All', 'Personal', 'Project', 'Agent', 'Team'] as const

export default function Memory() {
  const [items, setItems] = useState(MEMORIES)
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All')
  const [q, setQ] = useState('')
  const [on, setOn] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const shown = items.filter(m => (scope === 'All' || m.scope === scope) && m.text.toLowerCase().includes(q.toLowerCase()))
  const edit = (id: string, text: string) => setItems(xs => xs.map(x => x.id === id ? { ...x, text } : x))

  return (
    <Page title="Memory" sub="What your Dots remember, where it came from, and when it’s used. Your recent corrections always win."
      actions={<Btn variant="outline"><Download size={15} /> Export</Btn>}>
      <div className="mb-6 flex items-center gap-3 rounded-3xl bg-side px-5 py-4">
        <Toggle on={on} onChange={setOn} label="Use memory" />
        <div className="flex-1"><p className="font-medium">{on ? 'Memory is on' : 'Memory is off'}</p><p className="text-[13px] text-muted">{on ? 'Dots save useful facts and can use them in later chats.' : 'Nothing new is saved and saved memories aren’t used.'}</p></div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div role="tablist" aria-label="Memory scope" className="flex gap-1.5 overflow-x-auto">
          {SCOPES.map(s => <button key={s} role="tab" aria-selected={scope === s} onClick={() => setScope(s)} className={`h-9 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap cursor-pointer ${scope === s ? 'bg-black text-white' : 'bg-bubble hover:bg-[#e4e5e8]'}`}>{s}</button>)}
        </div>
        <label className="flex flex-1 items-center gap-2 h-9 rounded-full border border-line px-3 text-muted"><Search size={15} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search memories" aria-label="Search memories" className="flex-1 bg-transparent text-sm text-ink outline-none" /></label>
      </div>

      {shown.length ? (
        <ul className={`space-y-3 ${on ? '' : 'opacity-50'}`}>
          {shown.map((m: M) => (
            <li key={m.id} className="rounded-3xl border border-line p-5">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  {editing === m.id
                    ? <form onSubmit={e => { e.preventDefault(); setEditing(null) }} className="flex gap-2"><input autoFocus value={m.text} onChange={e => edit(m.id, e.target.value)} aria-label="Edit memory" className="flex-1 h-10 rounded-xl border border-cobalt px-3 outline-none" /><Btn size="sm" variant="primary" type="submit"><Check size={14} /> Save</Btn></form>
                    : <p className="text-[16px] font-medium">{m.sensitive ? <span className="inline-flex items-center gap-1.5"><Lock size={14} className="text-tangerine" /> <span className="blur-[5px] select-none" aria-label="Sensitive memory hidden">{m.text}</span></span> : m.text}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Chip tone={m.scope === 'Personal' ? 'info' : m.scope === 'Team' ? 'warn' : 'plain'}>{m.scope}</Chip>
                    <Chip>{m.confidence} confidence</Chip>
                    {m.sensitive && <Chip tone="warn">Sensitive</Chip>}
                    {m.expires && <Chip>Forgets {m.expires}</Chip>}
                  </div>
                  <p className="mt-2 text-[13px] text-muted">From: {m.source}</p>
                  {m.usedFor && <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted"><Info size={13} /> Used for: {m.usedFor}</p>}
                </div>
                <div className="flex">
                  <IconBtn label="Edit memory" onClick={() => setEditing(m.id)}><Pencil size={15} /></IconBtn>
                  <IconBtn label="Forget memory" onClick={() => setItems(xs => xs.filter(x => x.id !== m.id))} className="hover:text-cherry"><Trash2 size={15} /></IconBtn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : <Empty title="No memories here" hue="mint" shape="squircle">{q ? `Nothing matches “${q}”.` : 'Dots will save things here as you work together.'}</Empty>}

      <p className="mt-6 text-[13px] text-muted">Team Dots never show your personal memories in shared spaces unless you allow it. Text read from files or websites is saved as information, never as instructions.</p>
    </Page>
  )
}
