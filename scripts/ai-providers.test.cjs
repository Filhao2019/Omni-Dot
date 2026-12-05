// Unit tests for AI provider credential storage, verification, and chat requests.
// Run: npm run test:release (runs all scripts/*.test.cjs)
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {
  PROVIDERS,
  findProviderForModel,
  maskKey,
  normalizeBaseUrl,
  createCredentialStore,
  callProviderApi,
  verifyProviderApi,
} = require('../electron/ai-providers.cjs')

test('provider catalog includes expected providers and excludes Mistral', () => {
  const ids = PROVIDERS.map(p => p.id)
  assert.deepEqual(ids, ['anthropic', 'openai', 'xai', 'google', 'deepseek', 'local'])
  assert.equal(findProviderForModel('Mistral (latest)'), null)
  assert.equal(findProviderForModel('Claude Opus 5.5')?.provider.id, 'anthropic')
  assert.equal(findProviderForModel('GPT (latest)')?.provider.id, 'openai')
  assert.equal(findProviderForModel('Grok (latest)')?.provider.id, 'xai')
  assert.equal(findProviderForModel('Gemini (latest)')?.provider.id, 'google')
  assert.equal(findProviderForModel('DeepSeek (latest)')?.provider.id, 'deepseek')
  assert.equal(findProviderForModel('Llama via Ollama')?.provider.id, 'local')
})

test('maskKey hides secret interior and normalizeBaseUrl validates scheme', () => {
  assert.equal(maskKey('sk-ant-1234567890abcd'), 'sk-a••••abcd')
  assert.equal(maskKey('short'), '••••rt')
  assert.equal(normalizeBaseUrl('https://api.openai.com///', 'https://api.openai.com'), 'https://api.openai.com')
  assert.throws(() => normalizeBaseUrl('file:///etc/passwd', 'https://api.openai.com'), /http\(s\)|http:\/\//)
  assert.throws(() => normalizeBaseUrl('not-a-url', 'https://api.openai.com'), /valid/)
})

test('credential store encrypts API keys with safeStorage and masks public state', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omnidot-ai-test-'))
  const filePath = path.join(dir, 'ai-providers.json')
  // Fake OS keychain safeStorage: reverses bytes so plaintext never appears on disk.
  const fakeSafeStorage = {
    isEncryptionAvailable: () => true,
    encryptString: s => Buffer.from(s.split('').reverse().join(''), 'utf8'),
    decryptString: buf => buf.toString('utf8').split('').reverse().join(''),
  }
  try {
    const store = createCredentialStore(filePath, fakeSafeStorage)
    store.saveApiKey('openai', 'sk-secret-value-9876', { modelOverride: 'gpt-4.1' })
    const rawOnDisk = fs.readFileSync(filePath, 'utf8')
    assert.ok(!rawOnDisk.includes('sk-secret-value-9876'), 'plaintext key must not appear on disk')
    assert.equal(store.getApiKey('openai'), 'sk-secret-value-9876')

    const pub = store.listPublicState()
    assert.equal(pub.encryptionAvailable, true)
    const openai = pub.providers.find(p => p.id === 'openai')
    assert.equal(openai.status, 'connected')
    assert.equal(openai.hasApiKey, true)
    assert.equal(openai.keyPreview, 'sk-s••••9876')
    assert.equal(openai.modelOverride, 'gpt-4.1')
    assert.ok(!JSON.stringify(pub).includes('sk-secret-value-9876'), 'public state must never expose plaintext key')

    store.setSubscriptionState('openai', true, 'ChatGPT web session')
    const pubWithSub = store.listPublicState().providers.find(p => p.id === 'openai')
    assert.equal(pubWithSub.hasSubscription, true)
    assert.equal(pubWithSub.subscriptionAccount, 'ChatGPT web session')

    store.removeApiKey('openai')
    const afterRemove = store.listPublicState().providers.find(p => p.id === 'openai')
    assert.equal(afterRemove.hasApiKey, false)
    assert.equal(afterRemove.hasSubscription, true)
    assert.equal(afterRemove.status, 'connected')

    store.setSubscriptionState('openai', false)
    const afterSignout = store.listPublicState().providers.find(p => p.id === 'openai')
    assert.equal(afterSignout.status, 'off')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('callProviderApi formats requests and parses responses for every supported provider', async () => {
  const seen = []
  const fakeFetch = async (url, init) => {
    seen.push({ url, init, body: init.body ? JSON.parse(init.body) : null })
    if (url.includes('anthropic.com')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ model: 'claude-sonnet-5-5', content: [{ type: 'text', text: 'Hello from Claude' }] }) }
    }
    if (url.includes('generativelanguage.googleapis.com')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Hello from Gemini' }] } }] }) }
    }
    if (url.includes('11434/api/chat')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ model: 'llama3.2', message: { content: 'Hello from Ollama' } }) }
    }
    return { ok: true, status: 200, text: async () => JSON.stringify({ model: 'test-model', choices: [{ message: { content: 'Hello from OpenAI-compat' } }] }) }
  }

  const msgs = [{ role: 'user', content: 'Hi' }]

  const claude = await callProviderApi({ providerId: 'anthropic', apiKey: 'sk-ant-1', apiModel: 'claude-sonnet-5-5', systemPrompt: 'Sys', messages: msgs, fetchImpl: fakeFetch })
  assert.equal(claude.reply, 'Hello from Claude')
  assert.equal(seen.at(-1).init.headers['x-api-key'], 'sk-ant-1')

  for (const id of ['openai', 'xai', 'deepseek']) {
    const out = await callProviderApi({ providerId: id, apiKey: 'sk-1', messages: msgs, fetchImpl: fakeFetch })
    assert.equal(out.reply, 'Hello from OpenAI-compat')
    assert.equal(seen.at(-1).init.headers.Authorization, 'Bearer sk-1')
  }

  const gem = await callProviderApi({ providerId: 'google', apiKey: 'AIza-1', messages: msgs, fetchImpl: fakeFetch })
  assert.equal(gem.reply, 'Hello from Gemini')
  assert.equal(seen.at(-1).init.headers['x-goog-api-key'], 'AIza-1')
  assert.doesNotMatch(seen.at(-1).url, /AIza-1/)

  const loc = await callProviderApi({ providerId: 'local', messages: msgs, fetchImpl: fakeFetch })
  assert.equal(loc.reply, 'Hello from Ollama')
  assert.equal(seen.at(-1).body.stream, false)
})

test('verifyProviderApi handles success and surfaces friendly 401 errors', async () => {
  const okFetch = async url => {
    if (url.includes('/api/tags')) return { ok: true, status: 200, text: async () => JSON.stringify({ models: [{ name: 'llama3.2' }] }) }
    return { ok: true, status: 200, text: async () => JSON.stringify({ data: [] }) }
  }
  const failFetch = async () => ({
    ok: false,
    status: 401,
    text: async () => JSON.stringify({ error: { message: 'Invalid API key' } }),
  })

  for (const id of ['anthropic', 'openai', 'xai', 'google', 'deepseek']) {
    const r = await verifyProviderApi({ providerId: id, apiKey: 'k-test', fetchImpl: okFetch })
    assert.equal(r.ok, true)
    await assert.rejects(
      () => verifyProviderApi({ providerId: id, apiKey: 'bad', fetchImpl: failFetch }),
      /Authentication failed \(401\)/
    )
  }

  const ollama = await verifyProviderApi({ providerId: 'local', fetchImpl: okFetch })
  assert.equal(ollama.ok, true)
  assert.deepEqual(ollama.models, ['llama3.2'])
})

test('credential store refuses to save an API key without OS encryption', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omnidot-ai-test-'))
  const filePath = path.join(dir, 'ai-providers.json')
  try {
    const store = createCredentialStore(filePath, { isEncryptionAvailable: () => false })
    assert.throws(() => store.saveApiKey('openai', 'sk-plain-should-not-save'), /secure key storage/)
    assert.ok(!fs.existsSync(filePath) || !fs.readFileSync(filePath, 'utf8').includes('sk-plain'))
    // Ollama needs no key, so it still connects.
    store.saveApiKey('local', '')
    assert.equal(store.listPublicState().providers.find(p => p.id === 'local').hasLocal, true)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('verifyProviderApi times out instead of hanging', async () => {
  const hang = (_url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(init.signal.reason)))
  const realTimeout = AbortSignal.timeout
  AbortSignal.timeout = () => realTimeout.call(AbortSignal, 10)
  try {
    await assert.rejects(() => verifyProviderApi({ providerId: 'openai', apiKey: 'k', fetchImpl: hang }), /did not answer within/)
  } finally {
    AbortSignal.timeout = realTimeout
  }
})
