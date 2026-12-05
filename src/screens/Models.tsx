import { useEffect, useRef, useState } from 'react'
import {
  Check, CircleAlert, ExternalLink, Globe, KeyRound, RefreshCw, ShieldCheck, Sparkles, Trash2, Unplug,
} from 'lucide-react'
import { MODELS, type ProviderId } from '../data'
import { formatIpcError, type ProviderPublicState } from '../ai'
import { useApp } from '../store'
import { AgentDot, Btn, Chip, Page, Section } from '../ui'

const PROVIDER_LETTER: Record<ProviderId, string> = {
  anthropic: 'A',
  openai: 'O',
  xai: 'X',
  google: 'G',
  deepseek: 'D',
  local: 'L',
}

const PROVIDER_COLOR: Record<ProviderId, string> = {
  anthropic: '#FF8A1F',
  openai: '#17181C',
  xai: '#2A2C33',
  google: '#2F6BFF',
  deepseek: '#8B5CF6',
  local: '#10C483',
}

export default function Models() {
  const { model, setModel, bots, setBotModel, ai } = useApp()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [configuring, setConfiguring] = useState<{ provider: ProviderPublicState; mode: 'api_key' | 'local' } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const selectModel = async (value: string, id?: string) => {
    try {
      if (id) await setBotModel(id, value)
      else setModel(value)
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your model preference.')
    }
  }

  const runAction = async (id: string, fn: () => Promise<void>) => {
    setBusyId(id)
    setError('')
    setNotice('')
    try {
      await fn()
    } catch (err) {
      setError(formatIpcError(err, 'Could not complete action.'))
    } finally {
      setBusyId(null)
    }
  }

  const connectedCount = ai.state.providers.filter(p => p.hasApiKey || p.hasLocal || p.hasSubscription).length

  return (
    <Page
      title="Models"
      sub="Connect AI providers with an API key or your subscription account, and choose which model chat and each Dot uses."
    >
      {!ai.state.desktop && (
        <div role="status" className="mb-8 rounded-3xl border border-line bg-cobalt/6 p-5 text-sm text-muted">
          <p className="font-semibold text-ink">Desktop app required to connect providers</p>
          <p className="mt-1">
            API keys are encrypted in your operating system keychain and subscription sign-ins run in isolated desktop windows.
            Open the OmniDot desktop app to connect Anthropic, OpenAI, xAI, Google, DeepSeek, or local Ollama.
          </p>
        </div>
      )}

      {error && <p role="alert" className="mb-4 rounded-2xl bg-cherry/10 px-4 py-3 text-sm text-cherry">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-2xl bg-mint/12 px-4 py-3 text-sm text-[#08794f]">{notice}</p>}

      <Section
        title={`AI providers${connectedCount ? ` · ${connectedCount} connected` : ''}`}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {ai.state.providers.map(p => {
            const isLocal = p.id === 'local'
            const isBusy = busyId === p.id
            const apiConnected = isLocal ? p.hasLocal : p.hasApiKey
            const anyConnected = apiConnected || p.hasSubscription
            return (
              <article
                key={p.id}
                className={`rounded-3xl border p-5 flex flex-col ${p.status === 'error' ? 'border-cherry/40 bg-cherry/3' : 'border-line'}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-2xl text-white text-lg font-bold"
                    style={{ background: anyConnected ? PROVIDER_COLOR[p.id] : '#c9ccd3' }}
                    aria-hidden
                  >
                    {PROVIDER_LETTER[p.id]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{p.label} <span className="font-normal text-muted text-sm">· {p.name}</span></h3>
                      {p.status === 'error'
                        ? <Chip tone="bad"><CircleAlert size={12} /> Needs attention</Chip>
                        : anyConnected
                          ? <Chip tone="good"><Check size={12} /> Connected</Chip>
                          : <Chip>Not connected</Chip>}
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {p.models.map(m => m.name).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {apiConnected && (
                    <Chip tone="info">
                      <KeyRound size={11} />
                      {isLocal ? `Endpoint ${p.baseUrl}` : `API key ${p.keyPreview}`}
                    </Chip>
                  )}
                  {p.hasSubscription && (
                    <Chip tone="good">
                      <Globe size={11} />
                      {p.subscriptionAccount || 'Subscription signed in'}
                    </Chip>
                  )}
                  {p.modelOverride && <Chip>Model: {p.modelOverride}</Chip>}
                </div>

                {p.lastError && <p className="mt-3 text-[13px] text-cherry">{p.lastError}</p>}

                <div className="mt-4 pt-3 border-t border-line flex flex-wrap gap-2">
                  {isLocal ? (
                    <>
                      <Btn
                        size="sm"
                        variant={p.hasLocal ? 'outline' : 'primary'}
                        disabled={!ai.state.desktop || isBusy}
                        onClick={() => setConfiguring({ provider: p, mode: 'local' })}
                      >
                        <KeyRound size={13} /> {p.hasLocal ? 'Configure Ollama' : 'Connect Ollama'}
                      </Btn>
                      {p.hasLocal && (
                        <>
                          <Btn
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => runAction(p.id, async () => {
                              const r = await ai.testConnection(p.id)
                              if (r.ok) setNotice(r.detail || 'Ollama connection verified.')
                              else setError(r.error || 'Ollama connection failed.')
                            })}
                          >
                            <RefreshCw size={13} /> Test
                          </Btn>
                          <Btn
                            size="sm"
                            variant="ghost"
                            disabled={isBusy}
                            className="text-cherry"
                            onClick={() => runAction(p.id, async () => {
                              await ai.removeApiKey(p.id)
                              setNotice('Disconnected Ollama.')
                            })}
                          >
                            <Unplug size={13} /> Disconnect
                          </Btn>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <Btn
                        size="sm"
                        variant={p.hasApiKey ? 'outline' : 'primary'}
                        disabled={!ai.state.desktop || isBusy}
                        onClick={() => setConfiguring({ provider: p, mode: 'api_key' })}
                      >
                        <KeyRound size={13} /> {p.hasApiKey ? 'Update API key' : 'Add API key'}
                      </Btn>

                      {p.webUrl && (
                        <Btn
                          size="sm"
                          variant={p.hasSubscription ? 'outline' : 'soft'}
                          disabled={!ai.state.desktop || isBusy}
                          onClick={() => runAction(p.id, async () => {
                            await ai.openSubscription(p.id)
                            setNotice(`Opened ${p.label} sign-in window. Sign in there, then close it or click Check session.`)
                          })}
                        >
                          <Globe size={13} /> {p.hasSubscription ? `Open ${p.label}` : 'Sign in (subscription)'}
                        </Btn>
                      )}

                      {p.hasApiKey && (
                        <Btn
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => runAction(p.id, async () => {
                            const r = await ai.testConnection(p.id)
                            if (r.ok) setNotice(r.detail || `${p.name} verified.`)
                            else setError(r.error || `${p.name} verification failed.`)
                          })}
                        >
                          <RefreshCw size={13} /> Test
                        </Btn>
                      )}

                      {p.webUrl && !p.hasSubscription && (
                        <Btn
                          size="sm"
                          variant="ghost"
                          disabled={!ai.state.desktop || isBusy}
                          onClick={() => runAction(p.id, async () => {
                            const r = await ai.checkSubscription(p.id)
                            if (r.signedIn) setNotice(`${p.label} subscription session detected.`)
                            else setNotice(`No active ${p.label} sign-in detected yet.`)
                          })}
                        >
                          Check session
                        </Btn>
                      )}

                      {p.hasApiKey && (
                        <Btn
                          size="sm"
                          variant="ghost"
                          disabled={isBusy}
                          className="text-cherry"
                          onClick={() => runAction(p.id, async () => {
                            await ai.removeApiKey(p.id)
                            setNotice(`Removed ${p.name} API key.`)
                          })}
                        >
                          <Trash2 size={13} /> Remove key
                        </Btn>
                      )}

                      {p.hasSubscription && (
                        <Btn
                          size="sm"
                          variant="ghost"
                          disabled={isBusy}
                          className="text-cherry"
                          onClick={() => runAction(p.id, async () => {
                            await ai.disconnectSubscription(p.id)
                            setNotice(`Signed out of ${p.label} subscription session.`)
                          })}
                        >
                          <Unplug size={13} /> Sign out
                        </Btn>
                      )}
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        <p className="mt-4 flex items-start gap-2 text-[13px] text-muted max-w-2xl">
          <ShieldCheck size={16} className="text-mint shrink-0 mt-0.5" />
          <span>
            API keys power direct chat inside OmniDot and are stored locally{ai.state.desktop ? (ai.state.encryptionAvailable ? ' encrypted with your OS keychain' : ' on this device') : ''}.
            Subscription sign-ins open the provider’s official website in an isolated window — OmniDot never asks for or stores your password.
          </span>
        </p>
      </Section>

      <Section title="Who uses what">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li className="flex items-center gap-3 rounded-3xl bg-cobalt/6 px-4 py-3">
            <Sparkles size={20} className="text-cobalt" />
            <div className="flex-1">
              <p className="font-medium text-sm">Default for chat</p>
              <select
                value={model}
                onChange={e => selectModel(e.target.value)}
                aria-label="Default model"
                className="mt-0.5 w-full bg-transparent text-[13px] text-muted outline-none cursor-pointer"
              >
                {MODELS.map(m => <option key={m.id}>{m.name}</option>)}
              </select>
            </div>
          </li>
          {bots.map(a => (
            <li key={a.id} className="flex items-center gap-3 rounded-3xl bg-side px-4 py-3">
              <AgentDot id={a.id} size={30} blink={false} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{a.name} <span className="text-faint font-normal">· {a.role}</span></p>
                <select
                  value={a.model}
                  onChange={e => selectModel(e.target.value, a.id)}
                  aria-label={`${a.name} model`}
                  className="mt-0.5 w-full bg-transparent text-[13px] text-muted outline-none cursor-pointer"
                >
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
          {MODELS.map(m => {
            const p = ai.state.providers.find(x => x.id === m.providerId)
            const live = Boolean(p?.hasApiKey || p?.hasLocal)
            return (
              <li key={m.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <div>
                  <span className="font-medium">{m.name}</span>
                  <span className="ml-2 text-xs text-faint font-mono">{p?.modelOverride || m.apiModel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted">{m.provider}</span>
                  {live ? <Chip tone="good">Ready</Chip> : p?.hasSubscription ? <Chip tone="info">Web session</Chip> : <Chip>Not connected</Chip>}
                </div>
              </li>
            )
          })}
        </ul>
      </Section>

      {configuring && (
        <ProviderKeyDialog
          provider={configuring.provider}
          isLocal={configuring.mode === 'local'}
          onClose={() => setConfiguring(null)}
          onSaved={msg => {
            setConfiguring(null)
            setError('')
            setNotice(msg)
          }}
        />
      )}
    </Page>
  )
}

function ProviderKeyDialog({
  provider,
  isLocal,
  onClose,
  onSaved,
}: {
  provider: ProviderPublicState
  isLocal: boolean
  onClose: () => void
  onSaved: (msg: string) => void
}) {
  const { ai } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState(provider.baseUrl || provider.defaultBaseUrl)
  const [modelOverride, setModelOverride] = useState(provider.modelOverride || '')
  const [verify, setVerify] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { ref.current?.showModal() }, [])

  const input = 'mt-1 w-full h-10 rounded-xl border border-line px-3 text-sm outline-none focus:border-cobalt'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    if (!isLocal && !apiKey.trim()) {
      setError('Enter your API key.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await ai.saveApiKey({
        providerId: provider.id,
        apiKey: isLocal ? '' : apiKey.trim(),
        baseUrl: baseUrl.trim() || provider.defaultBaseUrl,
        modelOverride: modelOverride.trim(),
        verify,
      })
      ref.current?.close()
      onSaved(isLocal ? 'Connected to Ollama.' : `${provider.name} API key saved${verify ? ' and verified' : ''}.`)
    } catch (err) {
      setError(formatIpcError(err, 'Could not save provider settings.'))
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={e => { if (saving) e.preventDefault() }}
      aria-labelledby="provider-dialog-title"
      className="m-auto w-[min(520px,calc(100%-32px))] rounded-3xl p-0 backdrop:bg-black/30 backdrop:backdrop-blur-[2px] shadow-2xl"
    >
      <form className="p-6" onSubmit={submit}>
        <h2 id="provider-dialog-title" className="text-lg font-bold">
          {isLocal ? 'Connect Ollama (Local)' : `${provider.hasApiKey ? 'Update' : 'Connect'} ${provider.label} (${provider.name})`}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {isLocal
            ? 'Point OmniDot at your local Ollama server. No API key or cloud account is required.'
            : `Paste an API key from ${provider.name}. It is encrypted on this computer and never sent to any other provider.`}
        </p>

        {!isLocal && (
          <label className="block mt-5">
            <span className="flex items-center justify-between text-[13px] text-muted">
              <span>API key</span>
              <a
                href={provider.apiKeyDocsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-cobalt hover:underline"
              >
                Get a key <ExternalLink size={12} />
              </a>
            </span>
            <input
              type="password"
              required
              autoComplete="off"
              spellCheck={false}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder={provider.apiKeyPlaceholder}
              className={`${input} font-mono`}
            />
          </label>
        )}

        <label className="block mt-4">
          <span className="text-[13px] text-muted">{isLocal ? 'Ollama URL' : 'API base URL (optional)'}</span>
          <input
            type="url"
            value={baseUrl}
            onChange={e => setBaseUrl(e.target.value)}
            placeholder={provider.defaultBaseUrl}
            className={`${input} font-mono`}
          />
        </label>

        <label className="block mt-4">
          <span className="text-[13px] text-muted">Model ID override (optional)</span>
          <input
            type="text"
            value={modelOverride}
            onChange={e => setModelOverride(e.target.value)}
            placeholder={provider.defaultModel}
            className={`${input} font-mono`}
          />
        </label>

        <label className="mt-4 flex items-center gap-2 text-sm text-muted cursor-pointer">
          <input
            type="checkbox"
            checked={verify}
            onChange={e => setVerify(e.target.checked)}
            className="size-4 accent-black"
          />
          Verify connection before saving
        </label>

        {error && <p role="alert" className="mt-3 text-sm text-cherry">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <Btn type="button" variant="ghost" disabled={saving} onClick={() => ref.current?.close()}>Cancel</Btn>
          <Btn type="submit" variant="primary" disabled={saving || (!isLocal && !apiKey.trim())}>
            {saving ? (verify ? 'Verifying…' : 'Saving…') : 'Save connection'}
          </Btn>
        </div>
      </form>
    </dialog>
  )
}
