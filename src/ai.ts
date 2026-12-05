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
    state: Omit<AiProvidersState, 'desktop'>
  }>
  checkSubscription(payload: { providerId: ProviderId }): Promise<{
    signedIn: boolean
    state: Omit<AiProvidersState, 'desktop'>
  }>
  disconnectSubscription(payload: { providerId: ProviderId }): Promise<Omit<AiProvidersState, 'desktop'>>
  chat(payload: {
    modelName: string
    systemPrompt?: string
    messages: ChatMessageParam[]
  }): Promise<ChatReply>
  abortAll(): Promise<{ aborted: boolean }>
  onChange(cb: (s: Omit<AiProvidersState, 'desktop'>) => void): () => void
}

const desktopAi = (window as { omnidotAI?: DesktopAiApi }).omnidotAI
export const isDesktopAiAvailable = Boolean(desktopAi)

export const DEFAULT_PROVIDERS: ProviderPublicState[] = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    label: 'Claude',
    methods: ['api_key', 'subscription'],
    apiKeyPlaceholder: 'sk-ant-...',
    apiKeyDocsUrl: 'https://console.anthropic.com/settings/keys',
    defaultModel: 'claude-sonnet-4-5',
    defaultBaseUrl: 'https://api.anthropic.com',
    webUrl: 'https://claude.ai',
    models: MODELS.filter(m => m.providerId === 'anthropic').map(({ id, name, apiModel }) => ({ id, name, apiModel })),
    status: 'off',
    hasApiKey: false,
    keyPreview: '',
    hasLocal: false,
    hasSubscription: false,
    subscriptionAccount: '',
    subscriptionSignedInAt: null,
    baseUrl: 'https://api.anthropic.com',
    modelOverride: '',
    lastTestedAt: null,
    lastError: '',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    label: 'ChatGPT / GPT',
    methods: ['api_key', 'subscription'],
    apiKeyPlaceholder: 'sk-...',
    apiKeyDocsUrl: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-4o',
    defaultBaseUrl: 'https://api.openai.com',
    webUrl: 'https://chatgpt.com',
    models: MODELS.filter(m => m.providerId === 'openai').map(({ id, name, apiModel }) => ({ id, name, apiModel })),
    status: 'off',
    hasApiKey: false,
    keyPreview: '',
    hasLocal: false,
    hasSubscription: false,
    subscriptionAccount: '',
    subscriptionSignedInAt: null,
    baseUrl: 'https://api.openai.com',
    modelOverride: '',
    lastTestedAt: null,
    lastError: '',
  },
  {
    id: 'xai',
    name: 'xAI',
    label: 'Grok',
    methods: ['api_key', 'subscription'],
    apiKeyPlaceholder: 'xai-...',
    apiKeyDocsUrl: 'https://console.x.ai',
    defaultModel: 'grok-3',
    defaultBaseUrl: 'https://api.x.ai',
    webUrl: 'https://grok.com',
    models: MODELS.filter(m => m.providerId === 'xai').map(({ id, name, apiModel }) => ({ id, name, apiModel })),
    status: 'off',
    hasApiKey: false,
    keyPreview: '',
    hasLocal: false,
    hasSubscription: false,
    subscriptionAccount: '',
    subscriptionSignedInAt: null,
    baseUrl: 'https://api.x.ai',
    modelOverride: '',
    lastTestedAt: null,
    lastError: '',
  },
  {
    id: 'google',
    name: 'Google',
    label: 'Gemini',
    methods: ['api_key', 'subscription'],
    apiKeyPlaceholder: 'AIza...',
    apiKeyDocsUrl: 'https://aistudio.google.com/apikey',
    defaultModel: 'gemini-2.5-flash',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com',
    webUrl: 'https://gemini.google.com',
    models: MODELS.filter(m => m.providerId === 'google').map(({ id, name, apiModel }) => ({ id, name, apiModel })),
    status: 'off',
    hasApiKey: false,
    keyPreview: '',
    hasLocal: false,
    hasSubscription: false,
    subscriptionAccount: '',
    subscriptionSignedInAt: null,
    baseUrl: 'https://generativelanguage.googleapis.com',
    modelOverride: '',
    lastTestedAt: null,
    lastError: '',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    label: 'DeepSeek',
    methods: ['api_key', 'subscription'],
    apiKeyPlaceholder: 'sk-...',
    apiKeyDocsUrl: 'https://platform.deepseek.com/api_keys',
    defaultModel: 'deepseek-chat',
    defaultBaseUrl: 'https://api.deepseek.com',
    webUrl: 'https://chat.deepseek.com',
    models: MODELS.filter(m => m.providerId === 'deepseek').map(({ id, name, apiModel }) => ({ id, name, apiModel })),
    status: 'off',
    hasApiKey: false,
    keyPreview: '',
    hasLocal: false,
    hasSubscription: false,
    subscriptionAccount: '',
    subscriptionSignedInAt: null,
    baseUrl: 'https://api.deepseek.com',
    modelOverride: '',
    lastTestedAt: null,
    lastError: '',
  },
  {
    id: 'local',
    name: 'Local',
    label: 'Ollama (Local)',
    methods: ['local'],
    apiKeyPlaceholder: '',
    apiKeyDocsUrl: 'https://ollama.com',
    defaultModel: 'llama3.2',
    defaultBaseUrl: 'http://127.0.0.1:11434',
    webUrl: null,
    models: MODELS.filter(m => m.providerId === 'local').map(({ id, name, apiModel }) => ({ id, name, apiModel })),
    status: 'off',
    hasApiKey: false,
    keyPreview: '',
    hasLocal: false,
    hasSubscription: false,
    subscriptionAccount: '',
    subscriptionSignedInAt: null,
    baseUrl: 'http://127.0.0.1:11434',
    modelOverride: '',
    lastTestedAt: null,
    lastError: '',
  },
]

const FALLBACK_STATE: AiProvidersState = {
  encryptionAvailable: false,
  desktop: false,
  providers: DEFAULT_PROVIDERS,
}

export function providerForModel(modelName: string, state: AiProvidersState): ProviderPublicState | undefined {
  const catalog = MODELS.find(m => m.name === modelName)
  if (!catalog) return undefined
  return state.providers.find(p => p.id === catalog.providerId)
}

export function isModelReadyForChat(modelName: string, state: AiProvidersState): boolean {
  const p = providerForModel(modelName, state)
  if (!p) return false
  return p.hasApiKey || p.hasLocal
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

  const saveApiKey = async (payload: {
    providerId: ProviderId
    apiKey?: string
    baseUrl?: string
    modelOverride?: string
    verify?: boolean
  }) => {
    if (!desktopAi) throw new Error('Provider connections require the OmniDot desktop app.')
    const res = await desktopAi.saveApiKey(payload)
    if (res?.state) setState({ ...res.state, desktop: true })
    return res
  }

  const testConnection = async (providerId: ProviderId) => {
    if (!desktopAi) throw new Error('Provider connections require the OmniDot desktop app.')
    const res = await desktopAi.testConnection({ providerId })
    if (res?.state) setState({ ...res.state, desktop: true })
    return res
  }

  const removeApiKey = async (providerId: ProviderId) => {
    if (!desktopAi) throw new Error('Provider connections require the OmniDot desktop app.')
    const next = await desktopAi.removeApiKey({ providerId })
    if (next) setState({ ...next, desktop: true })
    return next
  }

  const openSubscription = async (providerId: ProviderId) => {
    if (!desktopAi) throw new Error('Subscription sign-in requires the OmniDot desktop app.')
    const res = await desktopAi.openSubscription({ providerId })
    if (res?.state) setState({ ...res.state, desktop: true })
    return res
  }

  const checkSubscription = async (providerId: ProviderId) => {
    if (!desktopAi) throw new Error('Subscription sign-in requires the OmniDot desktop app.')
    const res = await desktopAi.checkSubscription({ providerId })
    if (res?.state) setState({ ...res.state, desktop: true })
    return res
  }

  const disconnectSubscription = async (providerId: ProviderId) => {
    if (!desktopAi) throw new Error('Subscription sign-in requires the OmniDot desktop app.')
    const next = await desktopAi.disconnectSubscription({ providerId })
    if (next) setState({ ...next, desktop: true })
    return next
  }

  const sendChat = async (payload: {
    modelName: string
    systemPrompt?: string
    messages: ChatMessageParam[]
  }) => {
    if (!desktopAi) throw new Error('DESKTOP_REQUIRED')
    return desktopAi.chat(payload)
  }

  const abortAll = async () => {
    if (!desktopAi) return
    await desktopAi.abortAll().catch(() => {})
  }

  return {
    state,
    saveApiKey,
    testConnection,
    removeApiKey,
    openSubscription,
    checkSubscription,
    disconnectSubscription,
    sendChat,
    abortAll,
  }
}
