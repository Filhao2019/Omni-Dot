import { useState } from 'react'
import { CircleAlert, RefreshCw, Unplug, Plus, ShieldCheck, Copy, Check, Bot, KeyRound, Globe } from 'lucide-react'
import { CONNECTIONS, HUES, type Connection } from '../data'
import { useApp, go } from '../store'
import { Btn, Chip, Page, Section } from '../ui'

export default function Connections() {
  const [items, setItems] = useState(CONNECTIONS)
  const set = (id: string, status: Connection['status']) => setItems(xs => xs.map(x => x.id === id ? { ...x, status, note: status === 'connected' ? undefined : x.note } : x))
  const groups: [Connection['kind'], string][] = [['App', 'Apps'], ['Channel', 'Where you can reach your Dots'], ['Tool', 'Tools'], ['Device', 'Devices']]

  return (
    <Page title="Connections" sub="Apps, channels and tools your Dots can use. Each one shows exactly what it can see and do."
      actions={<Btn variant="primary" onClick={() => go('models')}><Plus size={16} /> Connect AI provider</Btn>}>
      <AiProvidersSummary />
      <ConnectYourAI />
      {groups.map(([kind, title]) => (
        <Section key={kind} title={title}>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.filter(c => c.kind === kind).map(c => (
              <article key={c.id} className={`rounded-3xl border p-5 ${c.status === 'error' ? 'border-cherry/40 bg-cherry/3' : 'border-line'}`}>
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl text-white text-lg font-bold" style={{ background: c.status === 'off' ? '#c9ccd3' : HUES[c.hue] }} aria-hidden>{c.letter}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{c.name}</h3>
                      {c.status === 'connected' ? <Chip tone="good">Connected</Chip> : c.status === 'error' ? <Chip tone="bad"><CircleAlert size={12} /> Needs attention</Chip> : <Chip>Off</Chip>}
                    </div>
                    {c.account && c.status !== 'off' && <p className="text-[13px] text-muted truncate">{c.account}</p>}
                  </div>
                </div>
                {c.status !== 'off' && c.scopes.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{c.scopes.map(s => <Chip key={s}>{s}</Chip>)}</div>}
                {c.note && <p className={`mt-3 text-[13px] ${c.status === 'error' ? 'text-cherry' : 'text-muted'}`}>{c.note}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.status === 'off' && <Btn size="sm" variant="primary" onClick={() => set(c.id, 'connected')}>Connect</Btn>}
                  {c.status === 'error' && <Btn size="sm" variant="primary" onClick={() => set(c.id, 'connected')}><RefreshCw size={13} /> Reconnect</Btn>}
                  {c.status === 'connected' && <>
                    <Btn size="sm" variant="outline">Permissions</Btn>
                    <Btn size="sm" variant="ghost" onClick={() => set(c.id, 'off')}><Unplug size={13} /> Disconnect</Btn>
                  </>}
                  {c.status !== 'off' && <Btn size="sm" variant="ghost" className="text-cherry">Remove saved data</Btn>}
                </div>
              </article>
            ))}
          </div>
        </Section>
      ))}
      <p className="flex items-start gap-2 text-[13px] text-muted max-w-2xl"><ShieldCheck size={16} className="text-mint shrink-0 mt-0.5" /> Sign-ins happen on the provider’s own page. Tokens and passwords are stored encrypted and never go into a model prompt, log or memory. Connecting one app never grants access to another.</p>
    </Page>
  )
}

// Must match PORT in electron/main.cjs.
const MCP_URL = 'http://127.0.0.1:7457/mcp'
const PROMPT = `Connect to OmniDot. It is an MCP server running on this computer: type "http", url ${MCP_URL}. Setup steps and the tool list are at http://127.0.0.1:7457/llms.txt. After connecting, call get_status.`
const CLAUDE_CODE = `claude mcp add --transport http omnidot ${MCP_URL}`

function AiProvidersSummary() {
  const { ai } = useApp()
  const connected = ai.state.providers.filter(p => p.hasApiKey || p.hasLocal || p.hasSubscription)
  return (
    <section className="mb-10 rounded-[32px] border border-line bg-side p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight"><KeyRound size={20} /> AI providers</h2>
          <p className="mt-1 text-muted max-w-xl">
            Bring your own AI via API keys (direct chat in OmniDot) or sign in to your provider subscriptions (Claude, ChatGPT, Grok, Gemini, DeepSeek) plus local Ollama.
          </p>
        </div>
        <Btn variant="primary" onClick={() => go('models')}>
          {connected.length ? 'Manage AI providers' : 'Connect an AI provider'}
        </Btn>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {ai.state.providers.map(p => {
          const live = p.hasApiKey || p.hasLocal
          return (
            <Chip key={p.id} tone={live ? 'good' : p.hasSubscription ? 'info' : 'plain'}>
              {p.hasSubscription && !live && <Globe size={11} />}
              {p.label}: {live ? (p.id === 'local' ? 'Ollama ready' : 'API key') : p.hasSubscription ? 'Web session' : 'Off'}
            </Chip>
          )
        })}
      </div>
    </section>
  )
}

function ConnectYourAI() {
  const [copied, setCopied] = useState('')
  const desktop = navigator.userAgent.includes('Electron')
  const copy = (text: string) => { navigator.clipboard.writeText(text); setCopied(text); setTimeout(() => setCopied(''), 1500) }
  const Row = ({ label, text }: { label: string; text: string }) => (
    <div className="mt-3">
      <p className="text-[13px] text-muted">{label}</p>
      <div className="mt-1 flex items-start gap-2 rounded-2xl bg-white border border-line p-3">
        <code className="flex-1 text-[13px] break-all">{text}</code>
        <Btn size="sm" variant="outline" onClick={() => copy(text)} aria-label={`Copy: ${label}`}>{copied === text ? <Check size={14} /> : <Copy size={14} />} {copied === text ? 'Copied' : 'Copy'}</Btn>
      </div>
    </div>
  )
  return (
    <section className="mb-10 rounded-[32px] bg-cobalt/6 p-6 md:p-8">
      <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight"><Bot size={20} /> Connect your AI</h2>
      <p className="mt-1 text-muted max-w-xl">Paste this into any AI that supports MCP (Claude, Cursor and others). It has everything the AI needs: it won’t have to search the app.</p>
      <Row label="Paste to your AI" text={PROMPT} />
      <Row label="Or, in Claude Code, run" text={CLAUDE_CODE} />
      <p className="mt-3 text-[13px] text-muted">{desktop ? 'Works while OmniDot is open. Only apps on this computer can connect.' : 'Needs the OmniDot desktop app open on this computer.'} Your AI can list and create bots, change their models, request specialist deletion and stop all work. You confirm deletions in OmniDot.</p>
    </section>
  )
}
