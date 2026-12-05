import { useState } from 'react'
import { KeyRound, Check, Plus, HardDrive, Sparkles } from 'lucide-react'
import { MODELS } from '../data'
import { useApp } from '../store'
import { AgentDot, Btn, Chip, Page, Section } from '../ui'

export default function Models() {
  const { model, setModel, bots, setBotModel } = useApp()
  const [models, setModels] = useState(MODELS)
  const [keyFor, setKeyFor] = useState<string | null>(null)
  const [key, setKey] = useState('')
  const usable = models.filter(m => m.status !== 'key')

  const saveKey = (id: string) => {
    // shortcut: key is not stored anywhere in this UI preview; real version sends it to an encrypted server-side vault
    setModels(ms => ms.map(m => m.id === id ? { ...m, status: 'connected' } : m)); setKey(''); setKeyFor(null)
  }

  return (
    <Page title="Models" sub="OmniDot works with any model that can chat and use tools. Mix providers per Dot, or let Auto choose."
      actions={<Btn variant="primary"><Plus size={16} /> Add provider</Btn>}>
      <Section title="Who uses what">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li className="flex items-center gap-3 rounded-3xl bg-cobalt/6 px-4 py-3">
            <Sparkles size={20} className="text-cobalt" />
            <div className="flex-1"><p className="font-medium text-sm">Default for chat</p>
              <select value={model} onChange={e => setModel(e.target.value)} aria-label="Default model" className="mt-0.5 w-full bg-transparent text-[13px] text-muted outline-none cursor-pointer">
                {usable.map(m => <option key={m.id}>{m.name}</option>)}
              </select>
            </div>
          </li>
          {bots.map(a => (
            <li key={a.id} className="flex items-center gap-3 rounded-3xl bg-side px-4 py-3">
              <AgentDot id={a.id} size={30} blink={false} />
              <div className="flex-1 min-w-0"><p className="font-medium text-sm">{a.name} <span className="text-faint font-normal">· {a.role}</span></p>
                <select value={a.model} onChange={e => setBotModel(a.id, e.target.value)} aria-label={`${a.name} model`} className="mt-0.5 w-full bg-transparent text-[13px] text-muted outline-none cursor-pointer">
                  {[a.model, ...usable.map(m => m.name).filter(n => n !== a.model)].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-muted">If a model is down or out of budget, work falls back to the next connected model and the activity log says so.</p>
      </Section>

      <Section title="Providers">
        <ul className="divide-y divide-line rounded-3xl border border-line">
          {models.map(m => (
            <li key={m.id} className="px-4 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-bubble font-bold text-sm" aria-hidden>{m.status === 'local' ? <HardDrive size={17} /> : m.provider[0]}</span>
                <div className="flex-1 min-w-[180px]"><p className="font-semibold">{m.name}</p><p className="text-[13px] text-muted">{m.provider}{m.ctx !== '—' && ` · ${m.ctx} context`}</p></div>
                <div className="flex flex-wrap gap-1.5">{m.caps.map(c => <Chip key={c}>{c}</Chip>)}</div>
                {m.status === 'key'
                  ? <Btn size="sm" variant="outline" onClick={() => setKeyFor(keyFor === m.id ? null : m.id)}><KeyRound size={13} /> Add key</Btn>
                  : <Chip tone="good"><Check size={12} /> {m.status === 'local' ? 'On this device' : 'Ready'}</Chip>}
              </div>
              {keyFor === m.id && (
                <form onSubmit={e => { e.preventDefault(); if (key.trim()) saveKey(m.id) }} className="mt-3 flex flex-col sm:flex-row gap-2 sm:pl-[52px]">
                  <input type="password" autoComplete="off" value={key} onChange={e => setKey(e.target.value)} placeholder={`${m.provider} API key`} aria-label={`${m.provider} API key`} className="flex-1 h-10 rounded-xl border border-line px-3 outline-none focus:border-cobalt" />
                  <Btn variant="primary" type="submit" disabled={!key.trim()}>Save key</Btn>
                </form>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-muted max-w-2xl">Keys are stored encrypted and are never shown to Dots or other people. A chat subscription doesn’t include API access, and a model API isn’t the same as any company’s own assistant product.</p>
      </Section>
    </Page>
  )
}
