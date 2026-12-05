import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { MODELS } from '../data'
import { useApp } from '../store'
import { AgentDot, Page, Section } from '../ui'

export default function Models() {
  const { model, setModel, bots, setBotModel } = useApp()
  const [error, setError] = useState('')
  const selectModel = async (value: string, id?: string) => {
    try {
      if (id) await setBotModel(id, value)
      else setModel(value)
      setError('')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save your model preference.') }
  }
  return (
    <Page title="Models" sub="Choose model preferences for chat and each Dot. This preview saves your choices on this device. Provider connections are coming in Phase 1.">
      <Section title="Who uses what">
        {error && <p role="alert" className="mb-3 text-sm">{error}</p>}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li className="flex items-center gap-3 rounded-3xl bg-cobalt/6 px-4 py-3">
            <Sparkles size={20} className="text-cobalt" />
            <div className="flex-1"><p className="font-medium text-sm">Default for chat</p>
              <select value={model} onChange={e => selectModel(e.target.value)} aria-label="Default model" className="mt-0.5 w-full bg-transparent text-[13px] text-muted outline-none cursor-pointer">
                {MODELS.map(m => <option key={m.id}>{m.name}</option>)}
              </select>
            </div>
          </li>
          {bots.map(a => (
            <li key={a.id} className="flex items-center gap-3 rounded-3xl bg-side px-4 py-3">
              <AgentDot id={a.id} size={30} blink={false} />
              <div className="flex-1 min-w-0"><p className="font-medium text-sm">{a.name} <span className="text-faint font-normal">· {a.role}</span></p>
                <select value={a.model} onChange={e => selectModel(e.target.value, a.id)} aria-label={`${a.name} model`} className="mt-0.5 w-full bg-transparent text-[13px] text-muted outline-none cursor-pointer">
                  {!MODELS.some(m => m.name === a.model) && <option value={a.model} disabled>{a.model} (saved, outside catalog)</option>}
                  {MODELS.map(m => <option key={m.id}>{m.name}</option>)}
                </select>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Model catalog">
        <ul className="rounded-3xl border border-line divide-y divide-line">
          {MODELS.map(m => <li key={m.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
            <span className="font-medium">{m.name}</span><span className="text-sm text-muted">{m.provider}</span>
          </li>)}
        </ul>
      </Section>
    </Page>
  )
}
