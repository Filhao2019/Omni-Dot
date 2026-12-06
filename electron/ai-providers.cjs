// Provider catalog, encrypted local credential storage, live chat/verify requests, and browser sign-in
// sessions for AI providers (main process only).
//
// Supported providers:
//   - Anthropic (Claude)     : API key + Subscription web sign-in (claude.ai)
//   - OpenAI (ChatGPT / GPT) : API key + Subscription web sign-in (chatgpt.com)
//   - xAI (Grok)             : API key + Subscription web sign-in (grok.com)
//   - Google (Gemini)        : API key + Subscription web sign-in (gemini.google.com)
//   - DeepSeek               : API key + Subscription web sign-in (chat.deepseek.com)
//   - Ollama (Local)         : Local endpoint (default http://127.0.0.1:11434), no key needed
//
// Security notes:
//   - API keys are encrypted at rest with Electron's safeStorage (OS keychain / DPAPI / libsecret)
//     when available, and never returned in plaintext to the renderer (only masked last-4 previews).
//   - Subscription logins happen directly on the provider's official sign-in page inside an isolated
//     Electron session partition (`persist:ai-<provider>`). OmniDot never asks for or stores a user's
//     email/password.
//   - Claude and ChatGPT plans chat through the provider's own CLI (Claude Code, Codex), which keeps
//     its sign-in to itself: OmniDot never reads its credentials. The CLI runs with no tools.
//   - All IPC handlers verify `e.sender === win.webContents`.

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { URL } = require('node:url')

const PROVIDERS = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    label: 'Claude',
    methods: ['api_key', 'subscription'],
    apiKeyPlaceholder: 'sk-ant-...',
    apiKeyDocsUrl: 'https://console.anthropic.com/settings/keys',
    defaultModel: 'claude-sonnet-5-5',
    defaultBaseUrl: 'https://api.anthropic.com',
    webUrl: 'https://claude.ai',
    webHostMatches: ['claude.ai'],
    sessionCookieNames: ['sessionKey', '__Secure-next-auth.session-token'],
    cli: { bin: 'claude', name: 'Claude Code', installUrl: 'https://claude.com/claude-code', login: ['auth', 'login', '--claudeai'], status: ['auth', 'status'] },
    models: [
      // effort sets how much the model thinks (thinking is billed as output). Opus keeps its default
      // (medium) for heavy jobs; medium suits writing and research on Sonnet; light jobs need little.
      { id: 'opus', name: 'Claude Opus 5.5', apiModel: 'claude-opus-5-5', fallback: true },
      { id: 'sonnet', name: 'Claude Sonnet 5.5', apiModel: 'claude-sonnet-5-5', effort: 'medium', fallback: true },
      { id: 'haiku', name: 'Claude Haiku 5.5', apiModel: 'claude-haiku-5-5', effort: 'low' },
    ],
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
    webHostMatches: ['chatgpt.com', 'chat.openai.com'],
    sessionCookieNames: ['__Secure-next-auth.session-token', '__Secure-next-auth.session-token.0'],
    cli: { bin: 'codex', name: 'Codex', installUrl: 'https://developers.openai.com/codex/cli', login: ['login'], status: ['login', 'status'] },
    models: [
      { id: 'gpt', name: 'GPT (latest)', apiModel: 'gpt-4o' },
    ],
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
    webHostMatches: ['grok.com', 'x.com'],
    sessionCookieNames: ['sso', 'sso-rw', 'auth_token'],
    models: [
      { id: 'grok', name: 'Grok (latest)', apiModel: 'grok-3' },
    ],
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
    webHostMatches: ['gemini.google.com', 'google.com'],
    sessionCookieNames: ['__Secure-1PSID', '__Secure-3PSID', 'SID'],
    models: [
      { id: 'gemini', name: 'Gemini (latest)', apiModel: 'gemini-2.5-flash' },
    ],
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
    webHostMatches: ['chat.deepseek.com', 'deepseek.com'],
    sessionCookieNames: ['ds_session_id', 'HWSID', 'userToken'],
    models: [
      { id: 'deepseek', name: 'DeepSeek (latest)', apiModel: 'deepseek-chat' },
    ],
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
    webHostMatches: [],
    sessionCookieNames: [],
    models: [
      { id: 'llama', name: 'Llama via Ollama', apiModel: 'llama3.2' },
    ],
  },
]

const VERIFY_TIMEOUT_MS = 15_000
const CHAT_TIMEOUT_MS = 300_000
// History sent with each message: the newest turns up to these limits. Older turns cost tokens on
// every reply but rarely change the answer.
const HISTORY_MAX_MESSAGES = 24
const HISTORY_MAX_CHARS = 32_000

const PROVIDER_BY_ID = Object.fromEntries(PROVIDERS.map(p => [p.id, p]))

function findProviderForModel(modelName) {
  for (const p of PROVIDERS) {
    const match = p.models.find(m => m.name === modelName || m.id === modelName || m.apiModel === modelName)
    if (match) return { provider: p, model: match }
  }
  return null
}

function maskKey(key) {
  const s = String(key || '').trim()
  if (!s) return ''
  if (s.length <= 8) return '••••' + s.slice(-2)
  return s.slice(0, 4) + '••••' + s.slice(-4)
}

function normalizeBaseUrl(raw, fallback) {
  const value = String(raw || '').trim()
  if (!value) return fallback
  let parsed
  try { parsed = new URL(value) } catch { throw new Error('Base URL must be a valid http(s) URL.') }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Base URL must start with http:// or https://.')
  }
  return parsed.origin + parsed.pathname.replace(/\/+$/, '')
}

function sanitizeModelId(raw, fallback) {
  const value = String(raw || '').trim()
  if (!value) return fallback
  if (value.length > 120 || /[\r\n]/.test(value)) throw new Error('Model ID is invalid.')
  return value
}

/**
 * Create a credential store backed by a JSON file in userData.
 * API keys are encrypted with Electron's safeStorage; without it (e.g. Linux with no keyring)
 * saving a key fails and `encryptionAvailable: false` tells the UI why.
 */
function createCredentialStore(filePath, safeStorage) {
  const canEncrypt = () => {
    try { return Boolean(safeStorage && safeStorage.isEncryptionAvailable()) } catch { return false }
  }

  function readRaw() {
    let text
    try { text = fs.readFileSync(filePath, 'utf8') } catch { return { version: 1, providers: {} } }
    try {
      const data = JSON.parse(text)
      if (data && typeof data === 'object' && !Array.isArray(data)) return data
    } catch {}
    // Damaged file: keep a copy before the next save replaces it.
    try { fs.copyFileSync(filePath, `${filePath}.damaged`) } catch {}
    return { version: 1, providers: {} }
  }

  function writeRaw(data) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    const tmp = `${filePath}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 })
    fs.renameSync(tmp, filePath)
  }

  function encryptSecret(plain) {
    if (!plain) return null
    // Base64 is not encryption: refuse rather than leave a usable key on disk.
    if (!canEncrypt()) throw new Error('This computer has no secure key storage (OS keychain), so OmniDot will not save an API key.')
    return { enc: 'safeStorage', data: safeStorage.encryptString(plain).toString('base64') }
  }

  function decryptSecret(blob) {
    if (blob?.enc !== 'safeStorage' || !blob.data || !canEncrypt()) return ''
    try { return safeStorage.decryptString(Buffer.from(blob.data, 'base64')) } catch { return '' }
  }

  function getEntry(providerId) {
    const data = readRaw()
    return data.providers?.[providerId] || {}
  }

  function updateEntry(providerId, mutator) {
    const data = readRaw()
    if (!data.providers || typeof data.providers !== 'object') data.providers = {}
    const current = data.providers[providerId] || {}
    const next = mutator({ ...current })
    if (!next || Object.keys(next).length === 0) delete data.providers[providerId]
    else data.providers[providerId] = next
    writeRaw(data)
    return next
  }

  function getApiKey(providerId) {
    const entry = getEntry(providerId)
    return decryptSecret(entry.apiKey)
  }

  function saveApiKey(providerId, apiKey, options = {}) {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider) throw new Error(`Unknown provider: ${providerId}`)
    if (!provider.methods.includes('api_key') && !provider.methods.includes('local')) {
      throw new Error(`${provider.name} does not accept an API key.`)
    }
    const trimmed = String(apiKey || '').trim()
    if (provider.methods.includes('api_key') && !trimmed) {
      throw new Error('API key is required.')
    }
    const baseUrl = options.baseUrl ? normalizeBaseUrl(options.baseUrl, provider.defaultBaseUrl) : (getEntry(providerId).baseUrl || provider.defaultBaseUrl)
    const modelOverride = options.modelOverride !== undefined ? sanitizeModelId(options.modelOverride, '') : (getEntry(providerId).modelOverride || '')
    return updateEntry(providerId, entry => {
      if (provider.methods.includes('api_key')) {
        entry.apiKey = encryptSecret(trimmed)
        entry.keyPreview = maskKey(trimmed)
        entry.apiKeyUpdatedAt = new Date().toISOString()
      }
      entry.baseUrl = baseUrl
      if (modelOverride) entry.modelOverride = modelOverride
      else delete entry.modelOverride
      if (provider.methods.includes('local')) {
        entry.localEnabled = true
        entry.localUpdatedAt = new Date().toISOString()
      }
      return entry
    })
  }

  function removeApiKey(providerId) {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider) throw new Error(`Unknown provider: ${providerId}`)
    return updateEntry(providerId, entry => {
      delete entry.apiKey
      delete entry.keyPreview
      delete entry.apiKeyUpdatedAt
      delete entry.localEnabled
      delete entry.localUpdatedAt
      delete entry.lastTestedAt
      delete entry.lastError
      return entry
    })
  }

  function setSubscriptionState(providerId, signedIn, accountHint = '') {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider) throw new Error(`Unknown provider: ${providerId}`)
    return updateEntry(providerId, entry => {
      if (signedIn) {
        entry.subscription = {
          signedIn: true,
          accountHint: String(accountHint || '').trim().slice(0, 120),
          signedInAt: new Date().toISOString(),
        }
      } else {
        delete entry.subscription
      }
      return entry
    })
  }

  function recordTestResult(providerId, ok, errorMessage = '') {
    return updateEntry(providerId, entry => {
      entry.lastTestedAt = new Date().toISOString()
      if (ok) delete entry.lastError
      else entry.lastError = String(errorMessage || 'Connection failed').slice(0, 300)
      return entry
    })
  }

  function listPublicState() {
    const data = readRaw()
    const encryptionAvailable = canEncrypt()
    return {
      encryptionAvailable,
      providers: PROVIDERS.map(p => {
        const e = data.providers?.[p.id] || {}
        const hasApiKey = Boolean(e.apiKey && e.apiKey.data)
        const hasLocal = p.id === 'local' && Boolean(e.localEnabled)
        const hasSubscription = Boolean(e.subscription && e.subscription.signedIn)
        const status = (hasApiKey || hasLocal || hasSubscription)
          ? (e.lastError ? 'error' : 'connected')
          : 'off'
        return {
          id: p.id,
          name: p.name,
          label: p.label,
          methods: p.methods,
          apiKeyPlaceholder: p.apiKeyPlaceholder,
          apiKeyDocsUrl: p.apiKeyDocsUrl,
          defaultModel: p.defaultModel,
          defaultBaseUrl: p.defaultBaseUrl,
          webUrl: p.webUrl,
          models: p.models,
          status,
          hasApiKey,
          keyPreview: hasApiKey ? (e.keyPreview || '••••') : '',
          hasLocal,
          hasSubscription,
          // Plan sign-ins through a CLI chat in OmniDot; web-only ones open the provider's site.
          planChat: hasSubscription && Boolean(p.cli),
          cliName: p.cli?.name || '',
          subscriptionAccount: hasSubscription ? (e.subscription.accountHint || '') : '',
          subscriptionSignedInAt: hasSubscription ? e.subscription.signedInAt : null,
          baseUrl: e.baseUrl || p.defaultBaseUrl,
          modelOverride: e.modelOverride || '',
          lastTestedAt: e.lastTestedAt || null,
          lastError: e.lastError || '',
        }
      }),
    }
  }

  return {
    canEncrypt,
    getEntry,
    getApiKey,
    saveApiKey,
    removeApiKey,
    setSubscriptionState,
    recordTestResult,
    listPublicState,
  }
}

function trimMessages(messages) {
  if (!Array.isArray(messages)) return []
  const clean = []
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string' || !m.content.trim()) continue
    const last = clean[clean.length - 1]
    // A failed send leaves two user turns in a row; Gemini rejects that, so join them.
    if (last?.role === m.role) last.content += `\n\n${m.content.trim()}`
    else clean.push({ role: m.role, content: m.content.trim() })
  }
  // Newest first until a limit is reached; the latest message is always sent whole.
  let start = clean.length, chars = 0
  while (start > 0 && clean.length - start < HISTORY_MAX_MESSAGES
    && (start === clean.length || chars + clean[start - 1].content.length <= HISTORY_MAX_CHARS)) {
    chars += clean[--start].content.length
  }
  const kept = clean.slice(start)
  while (kept[0]?.role === 'assistant') kept.shift() // every API wants the user to speak first
  return kept
}

const tokens = (input, output) => ({ input: Number(input) || 0, output: Number(output) || 0 })

function extractApiError(status, bodyText) {
  let msg = ''
  try {
    const j = JSON.parse(bodyText)
    msg = j?.error?.message || j?.message || j?.detail || (typeof j?.error === 'string' ? j.error : '')
  } catch {}
  const clean = String(msg || bodyText || '').replace(/\s+/g, ' ').trim().slice(0, 220)
  if (status === 401 || status === 403) return `Authentication failed (${status}): check your API key.${clean ? ' ' + clean : ''}`
  if (status === 429) return `Rate limit or quota reached (429).${clean ? ' ' + clean : ''}`
  if (status === 404) return `Model or endpoint not found (404).${clean ? ' ' + clean : ''}`
  return `Provider returned HTTP ${status}.${clean ? ' ' + clean : ''}`
}

/**
 * Send a chat completion request directly to the provider's official API.
 * Accepts an optional `fetchImpl` for unit testing.
 */
async function callProviderApi({ providerId, apiKey, baseUrl, apiModel, effort, fallback, systemPrompt, messages, signal, fetchImpl = fetch }) {
  const provider = PROVIDER_BY_ID[providerId]
  if (!provider) throw new Error(`Unknown provider: ${providerId}`)
  const urlBase = normalizeBaseUrl(baseUrl, provider.defaultBaseUrl)
  const model = sanitizeModelId(apiModel, provider.defaultModel)
  const cleanMsgs = trimMessages(messages)
  if (!cleanMsgs.length) throw new Error('Message cannot be empty.')

  if (providerId === 'anthropic') {
    if (!apiKey) throw new Error('Anthropic API key is missing.')
    // Server-side refusal fallback is a first-party beta: skip it for custom base URLs (proxies).
    const useFallback = fallback && urlBase === provider.defaultBaseUrl
    const res = await fetchImpl(`${urlBase}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        ...(useFallback ? { 'anthropic-beta': 'server-side-fallback-2026-07-01' } : {}),
      },
      body: JSON.stringify({
        model,
        // Thinking counts toward max_tokens, so a small cap cuts replies off. Only generated tokens are billed.
        max_tokens: 16000,
        // Caches the conversation so far: the next message re-reads it at a tenth of the input price.
        cache_control: { type: 'ephemeral' },
        ...(effort ? { output_config: { effort } } : {}),
        ...(useFallback ? { fallbacks: 'default' } : {}),
        ...(systemPrompt ? { system: systemPrompt } : {}),
        messages: cleanMsgs,
      }),
      signal,
    })
    const text = await res.text()
    if (!res.ok) throw new Error(extractApiError(res.status, text))
    const data = JSON.parse(text)
    const u = data.usage || {}
    const usage = tokens((u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), u.output_tokens)
    if (data.stop_reason === 'refusal') throw new Error('Claude declined this request.')
    const reply = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim()
    if (!reply) throw new Error(data.stop_reason === 'max_tokens' ? 'Claude ran out of room before answering. Try a narrower question.' : 'Anthropic returned an empty response.')
    return { reply: data.stop_reason === 'max_tokens' ? `${reply}\n\n(Reply cut off at the length limit.)` : reply, model: data.model || model, usage }
  }

  if (providerId === 'openai' || providerId === 'xai' || providerId === 'deepseek') {
    if (!apiKey) throw new Error(`${provider.name} API key is missing.`)
    const endpoint = urlBase.endsWith('/v1') ? `${urlBase}/chat/completions` : `${urlBase}/v1/chat/completions`
    const payloadMessages = systemPrompt
      ? [{ role: 'system', content: systemPrompt }, ...cleanMsgs]
      : cleanMsgs
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: payloadMessages,
      }),
      signal,
    })
    const text = await res.text()
    if (!res.ok) throw new Error(extractApiError(res.status, text))
    const data = JSON.parse(text)
    const reply = data?.choices?.[0]?.message?.content?.trim()
    if (!reply) throw new Error(`${provider.name} returned an empty response.`)
    return { reply, model: data.model || model, usage: tokens(data.usage?.prompt_tokens, data.usage?.completion_tokens) }
  }

  if (providerId === 'google') {
    if (!apiKey) throw new Error('Google Gemini API key is missing.')
    const endpoint = `${urlBase}/v1beta/models/${encodeURIComponent(model)}:generateContent`
    const contents = cleanMsgs.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }))
    const body = {
      contents,
      ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
    }
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      // Header, not ?key=: keeps the key out of URLs that proxies and logs record.
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal,
    })
    const text = await res.text()
    if (!res.ok) throw new Error(extractApiError(res.status, text))
    const data = JSON.parse(text)
    const reply = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim()
    if (!reply) throw new Error('Google Gemini returned an empty response.')
    const m = data.usageMetadata || {}
    return { reply, model, usage: tokens(m.promptTokenCount, (m.candidatesTokenCount || 0) + (m.thoughtsTokenCount || 0)) }
  }

  if (providerId === 'local') {
    const payloadMessages = systemPrompt
      ? [{ role: 'system', content: systemPrompt }, ...cleanMsgs]
      : cleanMsgs
    const res = await fetchImpl(`${urlBase}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        messages: payloadMessages,
      }),
      signal,
    })
    const text = await res.text()
    if (!res.ok) throw new Error(extractApiError(res.status, text))
    const data = JSON.parse(text)
    const reply = data?.message?.content?.trim()
    if (!reply) throw new Error('Ollama returned an empty response.')
    return { reply, model: data.model || model, usage: tokens(data.prompt_eval_count, data.eval_count) }
  }

  throw new Error(`Unsupported provider: ${providerId}`)
}

// GUI launches on macOS and Linux miss the shell PATH, where these CLIs are usually installed.
const CLI_ENV = { ...process.env, PATH: [process.env.PATH, path.join(os.homedir(), '.local', 'bin'), '/opt/homebrew/bin', '/usr/local/bin'].filter(Boolean).join(path.delimiter) }

// shortcut: no shell, so npm's .cmd shims on Windows are not found (the official installers ship .exe files); resolve shims if users report it.
function runCli(bin, args, { input = '', signal, cwd } = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(bin, args, { cwd, signal, env: CLI_ENV, windowsHide: true })
    let out = '', err = ''
    proc.stdout.on('data', c => { out += c; if (out.length > 4_000_000) proc.kill() })
    proc.stderr.on('data', c => { err = (err + c).slice(-4000) })
    proc.on('error', reject)
    proc.on('close', code => resolve({ code, out, err }))
    proc.stdin.on('error', () => {})
    proc.stdin.end(input)
  })
}

// A command the user approved in chat (Run button). Home folder, PowerShell on Windows, sh elsewhere; long output keeps its start and end.
const RUN_TIMEOUT_MS = 120_000
const RUN_OUTPUT_MAX = 8000
function runShell(command, { signal, cwd = os.homedir() } = {}) {
  const [bin, args] = process.platform === 'win32'
    ? ['powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command]]
    : ['/bin/sh', ['-c', command]]
  return new Promise(resolve => {
    let out = '', done = false
    const finish = (code, extra = '') => {
      if (done) return
      done = true
      out += extra
      const output = out.length > RUN_OUTPUT_MAX ? `${out.slice(0, RUN_OUTPUT_MAX / 2)}\n… output cut …\n${out.slice(-RUN_OUTPUT_MAX / 2)}` : out
      resolve({ code, output: output.trim(), stopped: Boolean(signal?.aborted) })
    }
    let proc
    try { proc = spawn(bin, args, { cwd, signal, env: CLI_ENV, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }) }
    catch (e) { return finish(null, String(e?.message || e)) }
    const add = c => { out += c; if (out.length > 4_000_000) proc.kill() }
    proc.stdout.on('data', add)
    proc.stderr.on('data', add)
    proc.on('error', e => { if (e?.name !== 'AbortError') finish(null, `\n${e.message}`) })
    proc.on('close', code => finish(code))
  })
}

const cliMissing = provider => new Error(`${provider.cli.name} is not installed on this computer. Install it from ${provider.cli.installUrl}, sign in, then try again.`)

async function cliSignedIn(provider, run = runCli) {
  const { code, out, err } = await run(provider.cli.bin, provider.cli.status, { signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS) })
    .catch(e => { throw e?.code === 'ENOENT' ? cliMissing(provider) : e })
  if (provider.id === 'anthropic') {
    try { return JSON.parse(out).loggedIn === true } catch { return false }
  }
  return code === 0 && /chatgpt/i.test(out + err)
}

// Codex features that cost tokens or act on the computer; plain chat needs none of them.
const CODEX_OFF = ['approval_policy="never"', 'web_search="disabled"', 'features.shell_tool=false', 'features.apps=false',
  'features.plugins=false', 'features.multi_agent=false', 'features.hooks=false', 'features.memories=false',
  'features.view_image=false', 'features.image_generation=false', 'features.browser_use=false',
  'features.computer_use=false', 'features.code_mode=false', 'features.skill_search=false', 'features.tool_suggest=false']

// Plain text costs fewer tokens than the same turns escaped inside JSON.
const transcript = msgs => msgs.length === 1
  ? msgs[0].content
  : msgs.map(m => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${m.content}`).join('\n\n')

/**
 * Chat through the provider's own CLI on the user's plan. The CLI picks the newest model of the
 * family (Claude: opus/sonnet/haiku aliases; Codex: its default). Accepts `run` for unit testing.
 */
async function callProviderCli({ providerId, modelId, effort, systemPrompt, messages, signal, cwd, run = runCli }) {
  const provider = PROVIDER_BY_ID[providerId]
  if (!provider?.cli) throw new Error(`${provider?.name || providerId} has no plan sign-in.`)
  const cleanMsgs = trimMessages(messages)
  if (!cleanMsgs.length) throw new Error('Message cannot be empty.')
  const exec = (args, input) => run(provider.cli.bin, args, { input, signal, cwd })
    .catch(e => { throw e?.code === 'ENOENT' ? cliMissing(provider) : e })
  const stderrHint = err => String(err || '').trim().split('\n').pop()?.slice(0, 200) || 'Check that it is signed in.'

  if (providerId === 'anthropic') {
    // No tools, MCP servers, skills, settings or saved sessions: a plain chat. The prompt goes
    // through stdin because Windows caps a command line near 32,000 characters.
    const { out, err } = await exec(['-p', '--output-format', 'json', '--model', modelId, ...(effort ? ['--effort', effort] : []),
      '--system-prompt', systemPrompt || 'You are a helpful assistant.', '--tools', '', '--strict-mcp-config',
      '--disable-slash-commands', '--setting-sources', '', '--no-session-persistence'], transcript(cleanMsgs))
    let data
    try { data = JSON.parse(out) } catch { throw new Error(`Claude Code did not answer. ${stderrHint(err)}`) }
    const reply = String(data.result || '').trim()
    if (data.is_error || !reply) throw new Error(`Claude could not reply: ${(reply || data.subtype || 'check your sign-in and plan limits').slice(0, 220)}`)
    const u = data.usage || {}
    return {
      reply,
      model: Object.keys(data.modelUsage || {})[0] || modelId,
      usage: tokens((u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), u.output_tokens),
    }
  }

  const { out, err } = await exec(['exec', '--json', '--skip-git-repo-check', '--ephemeral', '--ignore-user-config', '--ignore-rules',
    '--sandbox', 'read-only', ...CODEX_OFF.flatMap(c => ['-c', c]), '-'], `${systemPrompt ? `${systemPrompt}\n\n` : ''}${transcript(cleanMsgs)}`)
  let reply = '', usage = tokens(0, 0), failure = ''
  for (const line of out.split('\n')) {
    let e
    try { e = JSON.parse(line) } catch { continue }
    if (e.type === 'item.completed' && e.item?.type === 'agent_message' && e.item.text) reply += `${reply ? '\n\n' : ''}${e.item.text}`
    if (e.type === 'turn.completed') usage = tokens(e.usage?.input_tokens, e.usage?.output_tokens)
    if (e.type === 'turn.failed' || e.type === 'error') failure = e.error?.message || e.message || failure
  }
  if (failure) throw new Error(`ChatGPT could not reply: ${failure.slice(0, 220)}`)
  if (!reply.trim()) throw new Error(`Codex did not answer. ${stderrHint(err)}`)
  return { reply: reply.trim(), model: 'ChatGPT plan (Codex)', usage }
}

/**
 * Lightweight credential / connectivity check. Gives up after 15 s so the Save dialog never hangs.
 */
async function verifyProviderApi({ providerId, apiKey, baseUrl, fetchImpl = fetch }) {
  const provider = PROVIDER_BY_ID[providerId]
  if (!provider) throw new Error(`Unknown provider: ${providerId}`)
  const urlBase = normalizeBaseUrl(baseUrl, provider.defaultBaseUrl)
  const isLocal = providerId === 'local'
  if (!isLocal && !apiKey) throw new Error('API key is required.')

  const v1 = urlBase.endsWith('/v1') ? urlBase : `${urlBase}/v1`
  const [url, headers] = {
    anthropic: [`${urlBase}/v1/models`, { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' }],
    openai: [`${v1}/models`, { Authorization: `Bearer ${apiKey}` }],
    xai: [`${v1}/models`, { Authorization: `Bearer ${apiKey}` }],
    deepseek: [`${v1}/models`, { Authorization: `Bearer ${apiKey}` }],
    google: [`${urlBase}/v1beta/models`, { 'x-goog-api-key': apiKey }],
    local: [`${urlBase}/api/tags`, {}],
  }[providerId] || []
  if (!url) throw new Error(`Unsupported provider: ${providerId}`)

  let res
  try {
    res = await fetchImpl(url, { method: 'GET', headers, signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS) })
  } catch (err) {
    if (err?.name === 'TimeoutError') throw new Error(`${provider.name} did not answer within ${VERIFY_TIMEOUT_MS / 1000} seconds.`)
    throw new Error(isLocal ? `Could not reach Ollama at ${urlBase}. Make sure Ollama is running.` : `Could not reach ${provider.name} at ${urlBase}.`)
  }
  const text = await res.text()
  if (!res.ok) throw new Error(extractApiError(res.status, text))
  if (!isLocal) return { ok: true, detail: `${provider.name} API key verified.` }

  let models = []
  try { models = (JSON.parse(text).models || []).map(m => m.name).filter(Boolean) } catch {}
  return {
    ok: true,
    models,
    detail: models.length ? `Connected to Ollama (${models.length} local model${models.length === 1 ? '' : 's'}).` : 'Connected to Ollama (no models pulled yet).',
  }
}

/**
 * Wire IPC handlers and subscription sign-in windows into the Electron main process.
 */
function setupAiProviders(win) {
  const { app, BrowserWindow, ipcMain, safeStorage, session } = require('electron')
  const storePath = path.join(app.getPath('userData'), 'ai-providers.json')
  const store = createCredentialStore(storePath, safeStorage)

  // Active subscription windows keyed by providerId so we reuse one window per provider.
  const authWindows = new Map()
  // Active in-flight chat abort controllers so Stop All can genuinely abort running requests.
  const inflight = new Set()

  const broadcast = () => {
    const state = store.listPublicState()
    if (!win.isDestroyed()) win.webContents.send('ai:state', state)
    return state
  }

  const handle = (channel, fn) => {
    ipcMain.handle(`ai:${channel}`, (e, ...args) => {
      if (e.sender !== win.webContents) return null
      return fn(...args)
    })
  }

  async function inspectSubscriptionCookies(provider) {
    if (!provider.webUrl) return false
    const partition = `persist:ai-${provider.id}`
    const ses = session.fromPartition(partition)
    const cookies = await ses.cookies.get({})
    const hostMatched = cookies.filter(c => {
      const domain = String(c.domain || '').replace(/^\./, '').toLowerCase()
      return provider.webHostMatches.some(h => domain === h || domain.endsWith(`.${h}`))
    })
    if (provider.sessionCookieNames.length) {
      if (hostMatched.some(c => provider.sessionCookieNames.includes(c.name) && c.value)) return true
    }
    // Fallback: some providers rotate cookie names; detect authenticated httpOnly/secure session cookies.
    return hostMatched.some(c => c.httpOnly && c.secure && String(c.value || '').length > 24 && /sess|auth|token|sid|sso/i.test(c.name))
  }

  function openSubscriptionWindow(providerId) {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider || !provider.webUrl) throw new Error(`${provider?.name || providerId} does not support web subscription sign-in.`)

    const existing = authWindows.get(providerId)
    if (existing && !existing.isDestroyed()) {
      existing.focus()
      return { opened: true }
    }

    const partition = `persist:ai-${provider.id}`
    const authWin = new BrowserWindow({
      width: 1120,
      height: 780,
      title: `${provider.label} — Sign in (${provider.name})`,
      parent: win,
      autoHideMenuBar: true,
      webPreferences: {
        partition,
        contextIsolation: true,
        sandbox: true,
        nodeIntegration: false,
      },
    })
    authWindows.set(providerId, authWin)

    const syncSession = async () => {
      try {
        const signedIn = await inspectSubscriptionCookies(provider)
        const current = store.getEntry(providerId)
        const wasSignedIn = Boolean(current.subscription?.signedIn)
        if (signedIn && !wasSignedIn) {
          store.setSubscriptionState(providerId, true, `${provider.label} web session`)
          broadcast()
        }
      } catch {}
    }

    authWin.webContents.on('did-navigate', () => { void syncSession() })
    authWin.webContents.on('did-navigate-in-page', () => { void syncSession() })
    authWin.on('closed', () => {
      authWindows.delete(providerId)
      void syncSession()
    })

    authWin.loadURL(provider.webUrl)
    return { opened: true }
  }

  // One CLI sign-in at a time per provider; it waits for the browser for up to 10 minutes.
  const cliLogins = new Map()
  const cliCwd = path.join(app.getPath('userData'), 'cli-workspace') // empty: no project files for the CLI to read

  async function cliSignIn(provider) {
    const markSignedIn = () => {
      store.setSubscriptionState(provider.id, true, `${provider.cli.name} sign-in`)
      broadcast()
    }
    if (await cliSignedIn(provider)) {
      markSignedIn()
      return true
    }
    cliLogins.get(provider.id)?.kill()
    // The CLI opens the provider's own sign-in page in the browser.
    const proc = spawn(provider.cli.bin, provider.cli.login, { env: CLI_ENV, stdio: 'ignore', windowsHide: true })
    await new Promise((resolve, reject) => {
      proc.once('spawn', resolve)
      proc.on('error', e => reject(e?.code === 'ENOENT' ? cliMissing(provider) : e)) // stays attached: a later error must not crash the app
    })
    cliLogins.set(provider.id, proc)
    const timer = setTimeout(() => proc.kill(), 600_000)
    proc.on('close', () => {
      clearTimeout(timer)
      if (cliLogins.get(provider.id) === proc) cliLogins.delete(provider.id)
      cliSignedIn(provider).then(ok => { if (ok) markSignedIn() }, () => {})
    })
    return false
  }

  async function disconnectSubscription(providerId) {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider) throw new Error(`Unknown provider: ${providerId}`)
    cliLogins.get(providerId)?.kill() // the CLI itself stays signed in, like Claude Code or Codex used on their own
    const existing = authWindows.get(providerId)
    if (existing && !existing.isDestroyed()) existing.close()
    const ses = session.fromPartition(`persist:ai-${provider.id}`)
    await ses.clearStorageData()
    store.setSubscriptionState(providerId, false)
    return broadcast()
  }

  handle('getState', () => store.listPublicState())

  handle('saveApiKey', async ({ providerId, apiKey, baseUrl, modelOverride, verify = true } = {}) => {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider) throw new Error(`Unknown provider: ${providerId}`)
    if (verify) {
      await verifyProviderApi({
        providerId,
        apiKey: provider.id === 'local' ? '' : String(apiKey || '').trim(),
        baseUrl: baseUrl || provider.defaultBaseUrl,
      })
    }
    store.saveApiKey(providerId, apiKey, { baseUrl, modelOverride })
    store.recordTestResult(providerId, true)
    return { state: broadcast(), ok: true }
  })

  handle('testConnection', async ({ providerId } = {}) => {
    const provider = PROVIDER_BY_ID[providerId]
    if (!provider) throw new Error(`Unknown provider: ${providerId}`)
    const entry = store.getEntry(providerId)
    const apiKey = store.getApiKey(providerId)
    try {
      const res = await verifyProviderApi({ providerId, apiKey, baseUrl: entry.baseUrl || provider.defaultBaseUrl })
      store.recordTestResult(providerId, true)
      return { ok: true, detail: res.detail, models: res.models || [], state: broadcast() }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      store.recordTestResult(providerId, false, msg)
      return { ok: false, error: msg, state: broadcast() }
    }
  })

  handle('removeApiKey', ({ providerId } = {}) => {
    store.removeApiKey(providerId)
    return broadcast()
  })

  handle('openSubscription', async ({ providerId } = {}) => {
    const provider = PROVIDER_BY_ID[providerId]
    if (provider?.cli) return { opened: true, signedIn: await cliSignIn(provider), state: store.listPublicState() }
    openSubscriptionWindow(providerId)
    return { opened: true, state: store.listPublicState() }
  })

  handle('disconnectSubscription', async ({ providerId } = {}) => {
    return disconnectSubscription(providerId)
  })

  handle('chat', async ({ modelName, systemPrompt, messages } = {}) => {
    const resolved = findProviderForModel(modelName)
    if (!resolved) throw new Error(`Unknown model "${modelName}". Pick a supported model from the catalog.`)
    const { provider, model } = resolved
    const entry = store.getEntry(provider.id)
    const apiKey = store.getApiKey(provider.id)
    const hasApi = provider.id === 'local' ? Boolean(entry.localEnabled) : Boolean(apiKey)
    // An API key wins when both are set: it is what the user added for chat here.
    const planChat = !hasApi && Boolean(provider.cli && entry.subscription?.signedIn)

    if (!hasApi && !planChat) {
      const hasSub = Boolean(entry.subscription?.signedIn)
      if (hasSub) {
        const err = new Error(`SUBSCRIPTION_WEB_ONLY:${provider.id}:${provider.label}`)
        throw err
      }
      const err = new Error(`PROVIDER_NOT_CONNECTED:${provider.id}:${provider.name}`)
      throw err
    }

    const controller = new AbortController()
    inflight.add(controller)
    try {
      // An override replaces a provider's only model. Anthropic has one per job size, so it never applies there.
      const apiModel = (provider.models.length === 1 && entry.modelOverride) || model.apiModel
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(CHAT_TIMEOUT_MS)])
      if (planChat) fs.mkdirSync(cliCwd, { recursive: true })
      const result = planChat ? await callProviderCli({
        providerId: provider.id,
        modelId: model.id,
        effort: model.effort,
        systemPrompt,
        messages,
        signal,
        cwd: cliCwd,
      }) : await callProviderApi({
        providerId: provider.id,
        apiKey,
        baseUrl: entry.baseUrl || provider.defaultBaseUrl,
        apiModel,
        effort: model.effort,
        fallback: model.fallback,
        systemPrompt,
        messages,
        signal,
      })
      // A good reply clears an old error; skip the disk write and broadcast when there is none.
      if (entry.lastError) {
        store.recordTestResult(provider.id, true)
        broadcast()
      }
      return { ok: true, reply: result.reply, model: result.model, usage: result.usage, providerId: provider.id, providerName: provider.name }
    } catch (err) {
      if (controller.signal.aborted) throw new Error('Request stopped.')
      // fetch reports a timeout as TimeoutError; a CLI killed by the same signal reports AbortError.
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') throw new Error(`${provider.name} did not reply within ${CHAT_TIMEOUT_MS / 60_000} minutes.`)
      if (err?.name === 'TypeError' && err.message === 'fetch failed') throw new Error(`Could not reach ${provider.name}. Check your internet connection${provider.id === 'local' ? ' and that Ollama is running' : ''}.`)
      throw err
    } finally {
      inflight.delete(controller)
    }
  })

  // Stop all kills a running command through the same inflight set as chats.
  handle('runCommand', async payload => {
    const command = typeof payload?.command === 'string' ? payload.command.trim() : ''
    if (!command || command.length > 4000) throw new Error('The command is empty or too long.')
    const controller = new AbortController()
    inflight.add(controller)
    try {
      const res = await runShell(command, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(RUN_TIMEOUT_MS)]) })
      return { ...res, stopped: controller.signal.aborted, timedOut: res.stopped && !controller.signal.aborted }
    } finally {
      inflight.delete(controller)
    }
  })

  handle('abortAll', () => {
    for (const c of inflight) {
      try { c.abort() } catch {}
    }
    inflight.clear()
    return { aborted: true }
  })

  win.on('closed', () => {
    for (const w of authWindows.values()) {
      if (!w.isDestroyed()) w.close()
    }
    authWindows.clear()
    for (const p of cliLogins.values()) p.kill()
    for (const c of inflight) {
      try { c.abort() } catch {}
    }
    inflight.clear()
  })
}

module.exports = {
  PROVIDERS,
  findProviderForModel,
  maskKey,
  normalizeBaseUrl,
  trimMessages,
  createCredentialStore,
  callProviderApi,
  callProviderCli,
  cliSignedIn,
  verifyProviderApi,
  runShell,
  setupAiProviders,
}
