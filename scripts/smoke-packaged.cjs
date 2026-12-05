// Launches a packaged OmniDot with a throwaway profile and checks that it starts and its MCP server answers.
// Usage: node scripts/smoke-packaged.cjs <path to the OmniDot executable>. Port 7457 must be free. CI runs it on every OS.
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const exe = process.argv[2]
if (!exe || !fs.existsSync(exe)) { console.error(`No executable at ${exe}`); process.exit(2) }
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'omnidot-smoke-'))
const child = spawn(exe, ['--user-data-dir=' + profile], { stdio: ['ignore', 'inherit', 'inherit'] })
let exited = null
child.on('exit', code => { exited = code })

const post = body => fetch('http://127.0.0.1:7457/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json())
const wait = ms => new Promise(r => setTimeout(r, ms))

;(async () => {
  let info = null
  for (let i = 0; i < 120 && !info && exited === null; i++) {  // up to 60 s: first launch on a CI runner is slow
    info = await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }).then(r => r.result.serverInfo, () => null)
    if (!info) await wait(500)
  }
  if (!info) throw new Error(exited === null ? 'MCP server never answered' : `App exited with code ${exited}`)
  // The page side (window.omnidot) loads after the server: retry until the built UI answers.
  let status = null
  for (let i = 0; i < 40 && !status; i++) {
    const r = await post({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'get_status', arguments: {} } })
    if (!r.result.isError) status = JSON.parse(r.result.content[0].text)
    else await wait(500)
  }
  if (!status?.bots?.length) throw new Error('get_status never returned the bot list')
  console.log(`OK: ${info.name} ${info.version} started, ${status.bots.length} bot(s)`)
})().then(() => 0, e => { console.error('Smoke test failed:', e.message); return 1 }).then(code => {
  child.kill()
  try { fs.rmSync(profile, { recursive: true, force: true }) } catch {}  // the app may still hold files on Windows
  process.exit(code)
})
