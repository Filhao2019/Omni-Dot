// Desktop shell: loads the built web app (dist/) in a window. Same code as the browser version.
const { app, BrowserWindow, shell } = require('electron')
const path = require('node:path')
const http = require('node:http')
const { randomUUID } = require('node:crypto')
const { setupUpdates } = require('./updater.cjs')
const { setupAiProviders } = require('./ai-providers.cjs')

// Local MCP server so any AI (Claude Code, Claude Desktop, Cursor...) can connect to OmniDot. Only this computer can reach it.
const PORT = 7457
const TOOLS = [
  { name: 'get_status', description: 'See OmniDot: your bots (id, name, job, model, status), whether work is stopped, and the models and job sizes you can pick.', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_bot', description: 'Create a bot. size picks the model: light (reminders, simple checks) = Claude Haiku 5.5, medium (research, writing) = Claude Sonnet 5.5, heavy (coding, planning) = Claude Opus 5.5. Pass model only to override.',
    inputSchema: { type: 'object', required: ['name', 'job', 'size'], properties: {
      name: { type: 'string', maxLength: 40 }, job: { type: 'string', maxLength: 200, description: 'What the bot does, in one sentence' },
      size: { type: 'string', enum: ['light', 'medium', 'heavy'] }, model: { type: 'string', description: 'Optional. A model name from get_status' } } } },
  { name: 'set_bot_model', description: 'Change the model a bot uses.', inputSchema: { type: 'object', required: ['bot_id', 'model'], properties: { bot_id: { type: 'string' }, model: { type: 'string' } } } },
  { name: 'delete_bot', description: 'Request deletion of a specialist by ID. The user confirms in OmniDot. Omni is protected.',
    inputSchema: { type: 'object', required: ['bot_id'], properties: { bot_id: { type: 'string', minLength: 1, maxLength: 80 } } } },
  { name: 'stop_all', description: 'Stop all work in OmniDot. The user resumes it from the app.', inputSchema: { type: 'object', properties: {} } },
]
const GUIDE = `OmniDot: connect your AI
========================
OmniDot is a desktop app for a team of AI bots. While it is open, it runs an MCP server on this computer.

MCP server (Streamable HTTP, JSON responses): http://127.0.0.1:${PORT}/mcp

Add it:
- Claude Code:  claude mcp add --transport http omnidot http://127.0.0.1:${PORT}/mcp
- Any other MCP client: add a server named "omnidot", type "http", url http://127.0.0.1:${PORT}/mcp

Tools:
${TOOLS.map(t => `- ${t.name}: ${t.description}`).join('\n')}

Start with get_status. Nothing else to read: these tools are the whole interface.
`

function startMcpServer(win) {
  const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type }); res.end(typeof body === 'string' ? body : JSON.stringify(body)) }
  const server = http.createServer((req, res) => {
    // Block web pages from reaching the server (DNS rebinding, cross-site requests).
    if (![`127.0.0.1:${PORT}`, `localhost:${PORT}`].includes(req.headers.host) || req.headers.origin !== undefined) return send(res, 403, { error: 'forbidden' })
    if (req.method === 'GET' && (req.url === '/' || req.url === '/llms.txt')) return send(res, 200, GUIDE, 'text/plain; charset=utf-8')
    if (req.url !== '/mcp') return send(res, 404, { error: 'not found' })
    if (req.method !== 'POST') return send(res, 405, { error: 'POST only' })
    let raw = ''
    req.on('data', c => { raw += c; if (raw.length > 100_000) req.destroy() })
    req.on('end', async () => {
      let msg
      try { msg = JSON.parse(raw) } catch { return send(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) }
      if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return send(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } })
      if (msg.id === undefined) return send(res, 202, '')  // notification
      const reply = result => send(res, 200, { jsonrpc: '2.0', id: msg.id, result })
      // Tool descriptions already arrive with tools/list; repeating the guide here would cost the client tokens.
      if (msg.method === 'initialize') return reply({ protocolVersion: msg.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'omnidot', version: app.getVersion() }, instructions: 'Manage the OmniDot bot team. Start with get_status.' })
      if (msg.method === 'ping') return reply({})
      if (msg.method === 'tools/list') return reply({ tools: TOOLS })
      if (msg.method === 'tools/call') {
        const { name, arguments: args = {} } = msg.params ?? {}
        const token = name === 'delete_bot' ? randomUUID() : null
        const cancel = () => {
          if (!win.isDestroyed()) win.webContents.executeJavaScript(`window.omnidot?.cancelDeletion(${JSON.stringify(token)})`).catch(() => {})
        }
        if (token) res.once('close', cancel)
        try {
          // Errors are caught in the page: Electron hides the message of an error thrown from executeJavaScript.
          const out = await win.webContents.executeJavaScript(`(async () => { try { return { ok: await window.omnidot.call(${JSON.stringify(name)}, ${JSON.stringify(args)}, ${JSON.stringify(token)}) } } catch (e) { return { error: String(e.message ?? e) } } })()`)
          if (out.error) return reply({ content: [{ type: 'text', text: out.error }], isError: true })
          return reply({ content: [{ type: 'text', text: JSON.stringify(out.ok) }] })
        } catch (e) {
          return reply({ content: [{ type: 'text', text: String(e.message ?? e) }], isError: true })
        } finally {
          if (token) res.off('close', cancel)
        }
      }
      send(res, 200, { jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: `Unknown method ${msg.method}` } })
    })
  })
  server.on('error', e => console.error('OmniDot MCP server not started:', e.message))
  server.listen(PORT, '127.0.0.1')
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 380,
    minHeight: 600,
    title: 'OmniDot',
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#F3F4F6',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.cjs') },
  })
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  startMcpServer(win)
  setupUpdates(win)
  setupAiProviders(win)

  // External links open in the user's browser; the app window never leaves the app.
  const openOutside = url => { if (/^https?:/.test(url)) shell.openExternal(url) }
  win.webContents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: 'deny' } })
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); openOutside(url) } })
}

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus() } })
  app.whenReady().then(createWindow)
  // Quits on every OS, macOS included: the MCP server and updater belong to the one window, so a windowless app could not serve them.
  app.on('window-all-closed', () => app.quit())
}
