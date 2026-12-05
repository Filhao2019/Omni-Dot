// Gives the page only the desktop controls it needs. Updates and AI provider credentials stay in the main process.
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

contextBridge.exposeInMainWorld('omnidotAI', {
  getState: () => ipcRenderer.invoke('ai:getState'),
  saveApiKey: payload => ipcRenderer.invoke('ai:saveApiKey', payload),
  testConnection: payload => ipcRenderer.invoke('ai:testConnection', payload),
  removeApiKey: payload => ipcRenderer.invoke('ai:removeApiKey', payload),
  openSubscription: payload => ipcRenderer.invoke('ai:openSubscription', payload),
  checkSubscription: payload => ipcRenderer.invoke('ai:checkSubscription', payload),
  disconnectSubscription: payload => ipcRenderer.invoke('ai:disconnectSubscription', payload),
  chat: payload => ipcRenderer.invoke('ai:chat', payload),
  abortAll: () => ipcRenderer.invoke('ai:abortAll'),
  onChange: cb => {
    const h = (_e, s) => cb(s)
    ipcRenderer.on('ai:state', h)
    return () => ipcRenderer.off('ai:state', h)
  },
})
