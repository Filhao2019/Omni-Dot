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
  trimMessages,
  createCredentialStore,
  callProviderApi,
  callProviderCli,
  cliSignedIn,
  verifyProviderApi,
  runShell,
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
  // AbortSignal.timeout's timer does not keep Node 22 alive, so the run would exit and cancel the rest.
  const keepAlive = setTimeout(() => {}, 5000)
  try {
    await assert.rejects(() => verifyProviderApi({ providerId: 'openai', apiKey: 'k', fetchImpl: hang }), /did not answer within/)
  } finally {
    AbortSignal.timeout = realTimeout
    clearTimeout(keepAlive)
  }
})

test('trimMessages starts with the user, joins repeated roles and keeps the newest turns in budget', () => {
  const out = trimMessages([
    { role: 'assistant', content: 'Hi, I am Omni.' },
    { role: 'user', content: 'first' },
    { role: 'user', content: 'again' },
    { role: 'assistant', content: 'ok' },
    { role: 'system', content: 'ignored' },
  ])
  assert.deepEqual(out, [{ role: 'user', content: 'first\n\nagain' }, { role: 'assistant', content: 'ok' }])

  const long = Array.from({ length: 60 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `${i} ${'x'.repeat(2000)}` }))
  const kept = trimMessages(long)
  assert.ok(kept.length <= 24 && kept.length > 0)
  assert.equal(kept[0].role, 'user')
  assert.equal(kept.at(-1).content, long.at(-1).content)
  assert.ok(kept.reduce((n, m) => n + m.content.length, 0) <= 32_000)

  const huge = 'y'.repeat(50_000)
  assert.deepEqual(trimMessages([{ role: 'user', content: huge }]), [{ role: 'user', content: huge }])
})

test('Anthropic requests cache the conversation, send effort and enough max_tokens, and report usage', async () => {
  let body, headers
  const fakeFetch = async (_url, init) => {
    body = JSON.parse(init.body); headers = init.headers
    return { ok: true, status: 200, text: async () => JSON.stringify({ model: 'claude-haiku-5-5', stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Hi' }], usage: { input_tokens: 10, cache_read_input_tokens: 90, output_tokens: 5 } }) }
  }
  const out = await callProviderApi({ providerId: 'anthropic', apiKey: 'k', apiModel: 'claude-haiku-5-5', effort: 'low', messages: [{ role: 'user', content: 'Hi' }], fetchImpl: fakeFetch })
  assert.deepEqual(body.cache_control, { type: 'ephemeral' })
  assert.deepEqual(body.output_config, { effort: 'low' })
  assert.ok(body.max_tokens >= 16000)
  assert.equal(body.fallbacks, undefined)
  assert.deepEqual(out.usage, { input: 100, output: 5 })

  await callProviderApi({ providerId: 'anthropic', apiKey: 'k', apiModel: 'claude-opus-5-5', fallback: true, messages: [{ role: 'user', content: 'Hi' }], fetchImpl: fakeFetch })
  assert.equal(body.fallbacks, 'default')
  assert.equal(headers['anthropic-beta'], 'server-side-fallback-2026-07-01')
  await callProviderApi({ providerId: 'anthropic', apiKey: 'k', baseUrl: 'https://proxy.example', apiModel: 'claude-opus-5-5', fallback: true, messages: [{ role: 'user', content: 'Hi' }], fetchImpl: fakeFetch })
  assert.equal(body.fallbacks, undefined)

  const refused = async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ stop_reason: 'refusal', content: [] }) })
  await assert.rejects(callProviderApi({ providerId: 'anthropic', apiKey: 'k', messages: [{ role: 'user', content: 'Hi' }], fetchImpl: refused }), /declined/)
})

test('plan chat runs Claude Code and Codex with no tools, parses replies, and explains a missing CLI', async () => {
  const calls = []
  const fake = out => async (bin, args, opts) => { calls.push({ bin, args, input: opts.input }); return { code: 0, out, err: '' } }
  const msgs = [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello' }, { role: 'user', content: 'Plan my week' }]

  const claude = await callProviderCli({ providerId: 'anthropic', modelId: 'haiku', effort: 'low', systemPrompt: 'You are Omni.', messages: msgs,
    run: fake(JSON.stringify({ result: ' Done. ', usage: { input_tokens: 2, cache_read_input_tokens: 10, output_tokens: 5 }, modelUsage: { 'claude-haiku-5-5': {} } })) })
  assert.deepEqual(claude, { reply: 'Done.', model: 'claude-haiku-5-5', usage: { input: 12, output: 5 } })
  const c = calls.pop()
  assert.equal(c.bin, 'claude')
  for (const flag of ['-p', '--no-session-persistence', '--strict-mcp-config']) assert.ok(c.args.includes(flag))
  assert.equal(c.args[c.args.indexOf('--tools') + 1], '')
  assert.equal(c.args[c.args.indexOf('--model') + 1], 'haiku')
  assert.equal(c.args[c.args.indexOf('--effort') + 1], 'low')
  assert.equal(c.input, 'User: Hi\n\nAssistant: Hello\n\nUser: Plan my week')

  await assert.rejects(callProviderCli({ providerId: 'anthropic', modelId: 'opus', messages: msgs, run: fake(JSON.stringify({ is_error: true, result: 'Not logged in' })) }), /Not logged in/)

  const codexOut = [
    '{"type":"thread.started"}',
    '{"type":"item.completed","item":{"type":"agent_message","text":"Here is your week."}}',
    '{"type":"turn.completed","usage":{"input_tokens":100,"output_tokens":7}}',
  ].join('\n')
  const codex = await callProviderCli({ providerId: 'openai', modelId: 'gpt', systemPrompt: 'You are Omni.', messages: msgs.slice(2), run: fake(codexOut) })
  assert.equal(codex.reply, 'Here is your week.')
  assert.deepEqual(codex.usage, { input: 100, output: 7 })
  const x = calls.pop()
  assert.equal(x.bin, 'codex')
  assert.ok(x.args.includes('--ephemeral') && x.args.includes('features.shell_tool=false'))
  assert.equal(x.input, 'You are Omni.\n\nPlan my week')
  await assert.rejects(callProviderCli({ providerId: 'openai', modelId: 'gpt', messages: msgs, run: fake('{"type":"turn.failed","error":{"message":"usage limit reached"}}') }), /usage limit/)

  const enoent = async () => { throw Object.assign(new Error('spawn claude ENOENT'), { code: 'ENOENT' }) }
  await assert.rejects(callProviderCli({ providerId: 'anthropic', modelId: 'sonnet', messages: msgs, run: enoent }), /Claude Code is not installed/)
  await assert.rejects(callProviderCli({ providerId: 'xai', modelId: 'grok', messages: msgs, run: enoent }), /no plan sign-in/)

  const anthropic = PROVIDERS.find(p => p.id === 'anthropic'), openai = PROVIDERS.find(p => p.id === 'openai')
  assert.equal(await cliSignedIn(anthropic, fake('{"loggedIn":true}')), true)
  assert.equal(await cliSignedIn(anthropic, fake('{"loggedIn":false}')), false)
  assert.equal(await cliSignedIn(openai, async () => ({ code: 0, out: '', err: 'Logged in using ChatGPT' })), true)
  assert.equal(await cliSignedIn(openai, async () => ({ code: 1, out: '', err: 'Not logged in' })), false)
})

test('runShell returns output and exit code, and stops on abort', async () => {
  const ok = await runShell('echo hello')
  assert.equal(ok.code, 0)
  assert.match(ok.output, /hello/)
  assert.equal(ok.stopped, false)
  const fail = await runShell('exit 3')
  assert.equal(fail.code, 3)
  const c = new AbortController()
  const slow = runShell(process.platform === 'win32' ? 'Start-Sleep 30' : 'sleep 30', { signal: c.signal })
  setTimeout(() => c.abort(), 300)
  assert.equal((await slow).stopped, true)
})
