// Gives the page only the update controls it needs. Update work stays in the main process (electron/updater.cjs).
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('omnidotUpdates', {
  get: () => ipcRenderer.invoke('updates:get'),
  check: () => ipcRenderer.invoke('updates:check'),
  download: () => ipcRenderer.invoke('updates:download'),
  cancel: () => ipcRenderer.invoke('updates:cancel'),
  install: () => ipcRenderer.invoke('updates:install'),
  setAuto: on => ipcRenderer.invoke('updates:auto', on === true),
  onChange: cb => {
    const h = (_e, s) => cb(s)
    ipcRenderer.on('updates:state', h)
    return () => ipcRenderer.off('updates:state', h)
  },
})
