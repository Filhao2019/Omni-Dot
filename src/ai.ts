import { useEffect, useState } from 'react'
import { MODELS, type ProviderId } from './data'

export type ProviderMethod = 'api_key' | 'subscription' | 'local'

export type ProviderModelInfo = {
  id: string
  name: string
  apiModel: string
}

export type ProviderPublicState = {
  id: ProviderId
  name: string
  label: string
  methods: ProviderMethod[]
  apiKeyPlaceholder: string
  apiKeyDocsUrl: string
  defaultModel: string
  defaultBaseUrl: string
  webUrl: string | null
  models: ProviderModelInfo[]
  status: 'connected' | 'error' | 'off'
  hasApiKey: boolean
  keyPreview: string
  hasLocal: boolean
  hasSubscription: boolean
  planChat: boolean
  cliName: string
  subscriptionAccount: string
  subscriptionSignedInAt: string | null
  baseUrl: string
  modelOverride: string
  lastTestedAt: string | null
  lastError: string
}

export type AiProvidersState = {
  encryptionAvailable: boolean
  desktop: boolean
  providers: ProviderPublicState[]
}

export type ChatMessageParam = {
  role: 'user' | 'assistant'
  content: string
}

export type ChatReply = {
  ok: true
  reply: string
  model: string
  providerId: ProviderId
  providerName: string
  usage: { input: number; output: number } | null
}

type DesktopAiApi = {
  getState(): Promise<Omit<AiProvidersState, 'desktop'>>
  saveApiKey(payload: {
    providerId: ProviderId
    apiKey?: string
    baseUrl?: string
    modelOverride?: string
    verify?: boolean
  }): Promise<{ ok: boolean; state: Omit<AiProvidersState, 'desktop'> }>
  testConnection(payload: { providerId: ProviderId }): Promise<{
    ok: boolean
    detail?: string
    error?: string
    models?: string[]
    state: Omit<AiProvidersState, 'desktop'>
  }>
  removeApiKey(payload: { providerId: ProviderId }): Promise<Omit<AiProvidersState, 'desktop'>>
  openSubscription(payload: { providerId: ProviderId }): Promise<{
    opened: boolean
    signedIn?: boolean
    state: Omit<AiProvidersState, 'desktop'>
  }>
  disconnectSubscription(payload: { providerId: ProviderId }): Promise<Omit<AiProvidersState, 'desktop'>>
  chat(payload: {
    modelName: string
    systemPrompt?: string
    messages: ChatMessageParam[]
  }): Promise<ChatReply>
  runCommand(payload: { command: string }): Promise<{ code: number | null; output: string; stopped: boolean; timedOut: boolean }>
  abortAll(): Promise<{ aborted: boolean }>
  onChange(cb: (s: Omit<AiProvidersState, 'desktop'>) => void): () => void
}

const desktopAi = (window as { omnidotAI?: DesktopAiApi }).omnidotAI
export const isDesktopAiAvailable = Boolean(desktopAi)

// Browser-preview fallback only: the desktop app sends the full catalog from electron/ai-providers.cjs.
const fallbackProvider = (id: ProviderId, name: string, label: string, baseUrl: string, webUrl: string | null): ProviderPublicState => ({
  id, name, label, webUrl, baseUrl,
  methods: webUrl ? ['api_key', 'subscription'] : ['local'],
  apiKeyPlaceholder: '', apiKeyDocsUrl: '', defaultModel: '', defaultBaseUrl: baseUrl,
  models: MODELS.filter(m => m.providerId === id).map(({ id, name, apiModel }) => ({ id, name, apiModel })),
  status: 'off', hasApiKey: false, keyPreview: '', hasLocal: false, hasSubscription: false, planChat: false, cliName: '',
  subscriptionAccount: '', subscriptionSignedInAt: null, modelOverride: '', lastTestedAt: null, lastError: '',
})

const FALLBACK_STATE: AiProvidersState = {
  encryptionAvailable: false,
  desktop: false,
  providers: [
    fallbackProvider('anthropic', 'Anthropic', 'Claude', 'https://api.anthropic.com', 'https://claude.ai'),
    fallbackProvider('openai', 'OpenAI', 'ChatGPT / GPT', 'https://api.openai.com', 'https://chatgpt.com'),
    fallbackProvider('xai', 'xAI', 'Grok', 'https://api.x.ai', 'https://grok.com'),
    fallbackProvider('google', 'Google', 'Gemini', 'https://generativelanguage.googleapis.com', 'https://gemini.google.com'),
    fallbackProvider('deepseek', 'DeepSeek', 'DeepSeek', 'https://api.deepseek.com', 'https://chat.deepseek.com'),
    fallbackProvider('local', 'Local', 'Ollama (Local)', 'http://127.0.0.1:11434', null),
  ],
}

export function providerForModel(modelName: string, state: AiProvidersState): ProviderPublicState | undefined {
  const catalog = MODELS.find(m => m.name === modelName)
  if (!catalog) return undefined
  return state.providers.find(p => p.id === catalog.providerId)
}

export const canChat = (p?: ProviderPublicState) => Boolean(p && (p.hasApiKey || p.hasLocal || p.planChat))

export function isModelReadyForChat(modelName: string, state: AiProvidersState): boolean {
  return canChat(providerForModel(modelName, state))
}

export function formatIpcError(err: unknown, fallback = 'Something went wrong.'): string {
  const raw = err instanceof Error ? err.message : String(err || '')
  const cleaned = raw.replace(/^Error invoking remote method '[^']+':\s*(?:Error:\s*)?/i, '').trim()
  return cleaned || fallback
}

export function useAiProviders() {
  const [state, setState] = useState<AiProvidersState>(() => ({
    ...FALLBACK_STATE,
    desktop: isDesktopAiAvailable,
  }))

  useEffect(() => {
    if (!desktopAi) return
    let pushed = false
    const off = desktopAi.onChange(next => {
      pushed = true
      setState({ ...next, desktop: true })
    })
    desktopAi.getState().then(next => {
      if (!pushed && next) setState({ ...next, desktop: true })
    }).catch(() => {})
    return off
  }, [])

  type Desktop = Omit<AiProvidersState, 'desktop'>
  // Every call returns fresh state, either bare or as `.state`; apply it so the UI updates at once.
  const call = async <R,>(run: (api: DesktopAiApi) => Promise<R>): Promise<R> => {
    if (!desktopAi) throw new Error('Provider connections require the OmniDot desktop app.')
    const res = await run(desktopAi)
    const next = (res as { state?: Desktop })?.state ?? (res as Desktop)
    if (next?.providers) setState({ ...next, desktop: true })
    return res
  }

  return {
    state,
    saveApiKey: (payload: Parameters<DesktopAiApi['saveApiKey']>[0]) => call(api => api.saveApiKey(payload)),
    testConnection: (providerId: ProviderId) => call(api => api.testConnection({ providerId })),
    removeApiKey: (providerId: ProviderId) => call(api => api.removeApiKey({ providerId })),
    openSubscription: (providerId: ProviderId) => call(api => api.openSubscription({ providerId })),
    disconnectSubscription: (providerId: ProviderId) => call(api => api.disconnectSubscription({ providerId })),
    sendChat: (payload: Parameters<DesktopAiApi['chat']>[0]) => call(api => api.chat(payload)),
    runCommand: (command: string) => {
      if (!desktopAi) throw new Error('Terminal commands need the OmniDot desktop app.')
      return desktopAi.runCommand({ command })
    },
    abortAll: async () => { await desktopAi?.abortAll().catch(() => {}) },
  }
}
