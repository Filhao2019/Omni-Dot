// Build first. Run with port 7457 free. Uses the project Electron binary and a temporary profile.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawn, execFileSync } = require('node:child_process')
const { _electron: electron } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const url = 'http://127.0.0.1:7457/mcp'

function call(name, args = {}, extra = []) {
  const child = spawn('curl.exe', ['--silent', '--show-error', '--noproxy', '*', '--max-time', '10', ...extra,
    '-H', 'Content-Type: application/json', '--data-binary', '@-', url], { windowsHide: true })
  child.stdin.end(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }))
  const result = new Promise((resolve, reject) => {
    let body = '', error = ''
    child.stdout.on('data', data => { body += data })
    child.stderr.on('data', data => { error += data })
    child.on('error', reject)
    child.on('close', code => {
      try {
        if (code !== 0) throw new Error(error || 'curl stopped')
        const reply = JSON.parse(body).result
        if (reply.isError) resolve({ error: reply.content[0].text })
        else resolve(JSON.parse(reply.content[0].text))
      } catch (e) { reject(e) }
    })
  })
  return { child, result }
}
async function run() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'omnidot-s7-'))
  let app
  try {
    app = await electron.launch({ executablePath: require('electron'), args: ['--user-data-dir=' + profile, '.'] })
    const p = await app.firstWindow()
    await p.waitForFunction(() => !!window.omnidot)
    const owner = execFileSync('netstat', ['-ano', '-p', 'tcp'], { encoding: 'utf8' })
    const pid = await app.evaluate(() => process.pid)
    assert.ok(new RegExp('127\\.0\\.0\\.1:7457\\s+0\\.0\\.0\\.0:0\\s+\\S+\\s+' + pid + '\\b').test(owner), 'Test app must own port 7457')
    assert.equal(await app.evaluate(({ app }) => app.getPath('userData')), profile)
    for (const header of ['Origin: https://example.invalid', 'Origin;', 'Host: example.invalid']) {
      assert.equal(execFileSync('curl.exe', ['--noproxy', '*', '-s', '-o', 'NUL', '-w', '%{http_code}', '-H', header, url], { encoding: 'utf8' }), '403')
    }
    await p.getByRole('button', { name: 'Skip for now' }).click()
    assert.equal((await call('get_status').result).bots.length, 1)
    const bot = await call('create_bot', { name: 'Proof', job: 'Check saved state', size: 'medium' }).result
    const args = { bot_id: bot.id }
    await call('set_bot_model', { ...args, model: 'GPT (latest)' }).result
    await p.evaluate(() => { location.hash = '/models' })
    assert.equal(await p.getByLabel('Proof model').inputValue(), 'GPT (latest)')
    await p.evaluate(() => { location.hash = '/team' })
    await p.getByRole('button', { name: 'Pause', exact: true }).click()
    await p.reload()
    await p.getByRole('heading', { name: 'Proof' }).waitFor()
    const initial = (await call('get_status').result).bots[1]
    assert.deepEqual(initial, { id: bot.id, name: 'Proof', job: 'Check saved state', model: 'GPT (latest)', status: 'paused' })
    const dialog = p.getByRole('dialog')
    const request = call('delete_bot', args).result
    await dialog.waitFor()
    assert.match((await call('delete_bot', args).result).error, /another deletion/i)
    await p.keyboard.press('Escape')
    assert.match((await request).error, /cancelled/i)
    assert.deepEqual((await call('get_status').result).bots[1], initial)
    console.log('Desktop state, overlap, Escape and three Host/Origin checks passed')
    const abandoned = call('delete_bot', args)
    const stopped = abandoned.result.catch(() => {})
    await dialog.waitFor()
    abandoned.child.kill()
    await stopped
    await dialog.waitFor({ state: 'hidden', timeout: 3500 })
    assert.deepEqual((await call('get_status').result).bots[1], initial)
    // Cancel while a confirmation is waiting for another tab's write lock.
    await p.evaluate(() => new Promise(ready => {
      navigator.locks.request('omnidot.bots', () => new Promise(release => {
        window.unlockProfiles = release
        ready()
      }))
    }))
    const waiting = call('delete_bot', args)
    const disconnected = waiting.result.catch(() => {})
    await dialog.getByRole('button', { name: 'Delete bot' }).click()
    waiting.child.kill()
    await disconnected
    await dialog.waitFor({ state: 'hidden', timeout: 3500 })
    await p.evaluate(async () => {
      window.unlockProfiles()
      await navigator.locks.request('omnidot.bots', () => {})
    })
    assert.deepEqual((await call('get_status').result).bots[1], initial)
    const confirmed = call('delete_bot', args).result
    await dialog.getByRole('button', { name: 'Delete bot' }).click()
    assert.equal((await confirmed).deleted, true)
    assert.equal((await call('get_status').result).bots.length, 1)
    console.log('Desktop transport cancellation and confirmed deletion passed')
  } finally {
    if (app) await app.close()
    assert.equal(path.dirname(path.resolve(profile)), path.resolve(os.tmpdir()))
    assert.ok(path.basename(profile).startsWith('omnidot-s7-'))
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 100 })
  }
}
run().catch(e => { console.error(e); process.exitCode = 1 })
