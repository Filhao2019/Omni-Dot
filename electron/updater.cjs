// In-app updates (main process only). electron-updater reads the feed baked into resources/app-update.yml
// (the GitHub releases in package.json "publish"), downloads the NSIS installer, checks its sha512, and only then
// runs it with --updated over the existing install: same folder, same Installed Apps entry, same shortcuts, user data untouched.
const { app, ipcMain } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const EVERY = Number(process.env.OMNIDOT_UPDATE_CHECK_MS) || 4 * 3600_000  // periodic check while "Update automatically" is on

const prefsFile = () => path.join(app.getPath('userData'), 'updates.json')
function readAuto() {
  try { return JSON.parse(fs.readFileSync(prefsFile(), 'utf8')).auto === true } catch { return false }  // missing or damaged: off
}

// Turn updater errors into something the user can act on.
function explain(e, what) {
  const m = String(e?.message ?? e)
  if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENETUNREACH|net::ERR_|socket hang up|aborted|premature close|timed? ?out/i.test(m))
    return 'Couldn’t reach the update server. Check your internet connection, then try again.'
  if (/sha512|checksum/i.test(m)) return 'The download failed verification, so OmniDot discarded it. Try again.'
  if (/ENOSPC/i.test(m)) return 'Not enough free disk space for the update. Free some space, then try again.'
  if (/\b404\b/.test(m)) return 'The update server has no Windows installer right now. Try again later.'
  return `Couldn’t ${what} (${m.split('\n')[0].slice(0, 160)}). Try again.`
}

function setupUpdates(win) {
  let state = { current: app.getVersion(), status: app.isPackaged ? 'idle' : 'unsupported', auto: readAuto(), version: null, percent: 0, error: null }
  const set = patch => {
    state = { ...state, ...patch }
    if (!win.isDestroyed()) win.webContents.send('updates:state', state)
    return state
  }
  // Only our own window drives updates.
  const handle = (name, fn) => ipcMain.handle(`updates:${name}`, (e, arg) => e.sender === win.webContents ? fn(arg) : null)
  handle('get', () => state)

  if (!app.isPackaged) {  // `npm run desktop` has no release feed
    for (const n of ['check', 'download', 'cancel', 'install', 'auto']) handle(n, () => state)
    return
  }

  const { autoUpdater, CancellationToken } = require('electron-updater')
  autoUpdater.autoDownload = false         // downloads start from "Update now", or from check() when auto is on
  autoUpdater.autoInstallOnAppQuit = true  // a verified download installs when the user quits normally
  autoUpdater.allowPrerelease = false
  autoUpdater.on('error', () => {})        // failures are reported through the promises below; an unhandled 'error' event would throw
  autoUpdater.on('download-progress', p => {
    const percent = Math.floor(p.percent)
    if (state.status === 'downloading' && percent !== state.percent) set({ percent })
  })

  let checking = null, token = null

  const check = () => {
    if (['downloading', 'ready'].includes(state.status)) return Promise.resolve(state)  // a ready update stays ready
    return checking ??= (async () => {  // repeated clicks share the running check
      set({ status: 'checking', error: null })
      try {
        const r = await autoUpdater.checkForUpdates()
        if (!r?.isUpdateAvailable) return set({ status: 'current', version: null })
        set({ status: 'available', version: r.updateInfo.version })
        if (state.auto) download()
        return state
      } catch (e) {
        return set({ status: 'check-failed', error: explain(e, 'check for updates') })
      } finally { checking = null }
    })()
  }

  const download = async () => {
    if (!['available', 'download-failed'].includes(state.status)) return state  // one download at a time
    token = new CancellationToken()
    set({ status: 'downloading', percent: 0, error: null })
    try {
      await autoUpdater.downloadUpdate(token)  // resolves only after the sha512 in latest.yml matches
      return set({ status: 'ready', percent: 100 })
    } catch (e) {
      if (token?.cancelled) return set({ status: 'available', percent: 0 })
      return set({ status: 'download-failed', error: explain(e, 'download the update') })
    } finally { token = null }
  }

  let timer = null
  const schedule = () => { clearInterval(timer); timer = state.auto ? setInterval(check, EVERY) : null }

  handle('check', check)
  handle('download', download)
  handle('cancel', () => { token?.cancel(); return state })
  // Only on the user's click: closes OmniDot, installs silently into the same folder, then reopens it.
  handle('install', () => { if (state.status === 'ready') setImmediate(() => autoUpdater.quitAndInstall(true, true)); return state })
  handle('auto', on => {
    on = on === true
    try {
      fs.mkdirSync(path.dirname(prefsFile()), { recursive: true })
      fs.writeFileSync(prefsFile(), JSON.stringify({ auto: on }))
    } catch (e) { return set({ error: `Couldn’t save this setting (${e.message}).` }) }  // the old value stays
    set({ auto: on })
    schedule()
    if (on && state.status === 'available') download()
    return state
  })

  check()  // every launch, in the background
  schedule()
}

module.exports = { setupUpdates }
