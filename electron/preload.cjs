const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('mockup', {
  isDesktop: true,
  emulate: (opts) => ipcRenderer.invoke('mockup:emulate', opts),
  capture: (opts) => ipcRenderer.invoke('mockup:capture', opts),
  clearSession: () => ipcRenderer.invoke('mockup:clear-session'),
})
