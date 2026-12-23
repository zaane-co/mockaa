const { app, BrowserWindow, ipcMain, webContents, shell } = require('electron')
const path = require('path')
const { fullPage } = require('./fullpage.cjs')

const PARTITION = 'persist:mockup'

// Look like a normal browser to sites (drop the Electron token).
app.userAgentFallback = app.userAgentFallback.replace(/\s(Electron|phone-mockup|mockup-studio)\/\S+/gi, '')

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1000,
    minHeight: 640,
    backgroundColor: '#0b0b0d',
    title: 'Mockaa',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      webviewTag: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  if (process.env.VITE_DEV_URL) win.loadURL(process.env.VITE_DEV_URL + '/app.html')
  else win.loadFile(path.join(__dirname, '..', 'dist', 'app.html'))
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

// Every webview: no node, no preload, shared persistent session (logins stick).
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-attach-webview', (_ev, prefs, params) => {
    delete prefs.preload
    prefs.nodeIntegration = false
    prefs.contextIsolation = true
    params.partition = PARTITION
  })
  if (contents.getType() === 'webview') {
    // Open popups / target=_blank in the same view instead of new windows.
    contents.setWindowOpenHandler(({ url }) => {
      contents.loadURL(url)
      return { action: 'deny' }
    })
  }
})

async function cdp(wc, method, params) {
  if (!wc.debugger.isAttached()) wc.debugger.attach('1.3')
  return wc.debugger.sendCommand(method, params)
}

// Real device emulation: viewport, pixel density, mobile layout + touch.
ipcMain.handle('mockup:emulate', async (_e, { id, width, height, mobile }) => {
  const wc = webContents.fromId(id)
  if (!wc) return false
  await cdp(wc, 'Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 0, mobile })
  await cdp(wc, 'Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false })
  return true
})

// Screenshot of what's visible, or the whole page (scrolled and stitched, from Veewpot).
ipcMain.handle('mockup:capture', async (_e, { id, full }) => {
  const wc = webContents.fromId(id)
  if (!wc) throw new Error('View is gone')
  if (full) return `data:image/png;base64,${(await fullPage(wc)).toString('base64')}`
  return (await wc.capturePage()).toDataURL()
})

ipcMain.handle('mockup:clear-session', async () => {
  const { session } = require('electron')
  await session.fromPartition(PARTITION).clearStorageData()
  return true
})

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())
