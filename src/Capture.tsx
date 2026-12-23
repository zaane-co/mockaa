import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { screenAspect, type DeviceSpec, type FrameStyle } from './render'

const LAST_URL_KEY = 'mockup-studio:last-url'

const IOS_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const IPAD_UA =
  'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'

const DEVICE_NAMES = { phone: 'Phone', tablet: 'Tablet', laptop: 'Laptop', desktop: 'Desktop', watch: 'Watch', browser: 'Browser' }

/** CSS viewport, pixel density and mobile mode for a device, sized to its mockup screen. */
export function viewportFor(spec: DeviceSpec, frame: FrameStyle, bezel = 1) {
  const a = screenAspect(spec, frame, bezel)
  const land = spec.orientation === 'landscape'
  const bySide = (short: number) => (land ? { w: Math.round(short * a), h: short } : { w: short, h: Math.round(short / a) })
  switch (spec.device) {
    case 'phone': return { ...bySide(393), dsf: 3, mobile: true, ua: IOS_UA }
    case 'tablet': return { ...bySide(820), dsf: 2, mobile: true, ua: IPAD_UA }
    case 'watch': return { w: 198, h: Math.round(198 / a), dsf: 2, mobile: true, ua: IOS_UA }
    case 'laptop': return { w: 1440, h: Math.round(1440 / a), dsf: 2, mobile: false, ua: undefined }
    case 'browser': return { w: 1440, h: 900, dsf: 2, mobile: false, ua: undefined }
    case 'desktop': return { w: 1920, h: Math.round(1920 / a), dsf: 2, mobile: false, ua: undefined }
  }
}

export function normalizeUrl(input: string) {
  const v = input.trim()
  if (!v) return ''
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v) || v.startsWith('about:')) return v
  if (/^(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.|\d+\.\d+\.\d+\.\d+)/i.test(v)) return `http://${v}`
  return `https://${v}`
}

type WebviewEl = HTMLElement & {
  getWebContentsId(): number
  loadURL(url: string): Promise<void>
  goBack(): void
  goForward(): void
  reload(): void
  canGoBack(): boolean
  canGoForward(): boolean
  getURL(): string
  insertCSS(css: string): Promise<string>
}

const HIDE_SCROLLBARS = '::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }'

export default function Capture(props: {
  spec: DeviceSpec
  frame: FrameStyle
  bezel: number
  initialUrl: string
  onUse: (dataUrl: string, url: string) => void
  onClose: () => void
}) {
  const { spec, frame, onUse, onClose } = props
  const vp = viewportFor(spec, frame, props.bezel)
  const desktop = !!window.mockup
  const [draft, setDraft] = useState(props.initialUrl || localStorage.getItem(LAST_URL_KEY) || '')
  const [target, setTarget] = useState(normalizeUrl(draft))
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'' | 'view' | 'full'>('')
  const [nav, setNav] = useState({ back: false, fwd: false })
  const [zoom, setZoom] = useState(1)
  const stageRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<WebviewEl | null>(null)
  const idRef = useRef(0)

  // Fit the viewport into the stage.
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const fit = () => {
      const r = el.getBoundingClientRect()
      setZoom(Math.min((r.width - 48) / vp.w, (r.height - 48) / vp.h, 1))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [vp.w, vp.h])

  // Wire the webview: emulate the device on first ready, then load the page.
  useEffect(() => {
    const el = viewRef.current
    if (!el || !desktop) return
    let first = true
    const onReady = async () => {
      if (first) {
        first = false
        idRef.current = el.getWebContentsId()
        try {
          await window.mockup!.emulate({ id: idRef.current, width: vp.w, height: vp.h, mobile: vp.mobile })
        } catch (err) {
          setError(`Device emulation failed: ${(err as Error).message}`)
        }
        setReady(true)
      }
      el.insertCSS(HIDE_SCROLLBARS).catch(() => {})
    }
    const onNav = () => {
      const u = el.getURL()
      if (u && u !== 'about:blank') setDraft(u)
      setNav({ back: el.canGoBack(), fwd: el.canGoForward() })
    }
    const onStart = () => {
      setLoading(true)
      setError('')
    }
    const onStop = () => setLoading(false)
    const onFail = (e: Event) => {
      const ev = e as Event & { errorCode: number; errorDescription: string; isMainFrame: boolean }
      if (ev.errorCode !== -3 && ev.isMainFrame) setError(`Could not load the page (${ev.errorDescription || ev.errorCode}).`)
    }
    el.addEventListener('dom-ready', onReady)
    el.addEventListener('did-navigate', onNav)
    el.addEventListener('did-navigate-in-page', onNav)
    el.addEventListener('did-start-loading', onStart)
    el.addEventListener('did-stop-loading', onStop)
    el.addEventListener('did-fail-load', onFail)
    return () => {
      el.removeEventListener('dom-ready', onReady)
      el.removeEventListener('did-navigate', onNav)
      el.removeEventListener('did-navigate-in-page', onNav)
      el.removeEventListener('did-start-loading', onStart)
      el.removeEventListener('did-stop-loading', onStop)
      el.removeEventListener('did-fail-load', onFail)
    }
  }, [desktop, vp.w, vp.h, vp.dsf, vp.mobile])

  useEffect(() => {
    if (ready && target) viewRef.current?.loadURL(target).catch(() => {})
  }, [ready, target])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onClose])

  const go = (e: React.FormEvent) => {
    e.preventDefault()
    const u = normalizeUrl(draft)
    if (!u) return
    localStorage.setItem(LAST_URL_KEY, draft.trim())
    if (u === target) viewRef.current?.loadURL(u).catch(() => {})
    setTarget(u)
  }

  const use = async (full: boolean) => {
    if (!idRef.current || busy) return
    setBusy(full ? 'full' : 'view')
    try {
      const dataUrl = await window.mockup!.capture({ id: idRef.current, full })
      const current = viewRef.current?.getURL() || target
      localStorage.setItem(LAST_URL_KEY, current)
      onUse(dataUrl, current)
    } catch (err) {
      setError(`Capture failed: ${(err as Error).message}`)
      setBusy('')
    }
  }

  const hasPage = !!target

  return (
    <div className="capture">
      <div className="capture-bar">
        <div className="nav-btns">
          <button className="icon-btn" disabled={!nav.back} onClick={() => viewRef.current?.goBack()} title="Back">‹</button>
          <button className="icon-btn" disabled={!nav.fwd} onClick={() => viewRef.current?.goForward()} title="Forward">›</button>
          <button className="icon-btn" disabled={!hasPage} onClick={() => viewRef.current?.reload()} title="Reload">↻</button>
        </div>
        <form className="url-form" onSubmit={go}>
          <input autoFocus spellCheck={false} value={draft} placeholder="Paste a link: yoursite.com or localhost:3000" onChange={(e) => setDraft(e.target.value)} />
          {loading && <span className="spinner" />}
        </form>
        <span className="dim">
          {DEVICE_NAMES[spec.device]} {vp.w} x {vp.h}
        </span>
        <button className="btn" onClick={onClose} disabled={!!busy}>
          Cancel
        </button>
        <button className="btn" onClick={() => use(true)} disabled={!ready || !hasPage || !!busy} title="Capture the whole page, top to bottom">
          {busy === 'full' ? 'Capturing...' : 'Full page'}
        </button>
        <button className="btn primary" onClick={() => use(false)} disabled={!ready || !hasPage || !!busy}>
          {busy === 'view' ? 'Capturing...' : 'Use this view'}
        </button>
      </div>

      <div className="capture-stage" ref={stageRef}>
        {!desktop ? (
          <div className="capture-empty">
            <h2>Website capture is in the Mac app</h2>
            <p>
              Browsers don't let one site take screenshots of another, so live capture only works in Mockaa for Mac.
              In the browser, take a screenshot of the page and upload it instead.
            </p>
            <div className="capture-empty-actions">
              <a className="btn primary" href="/#mac" target="_blank" rel="noreferrer">Get the Mac app</a>
              <button className="btn" onClick={onClose}>Upload a screenshot</button>
            </div>
          </div>
        ) : (
          <>
            <div className="viewport" style={{ width: vp.w * zoom, height: vp.h * zoom }}>
              <webview
                ref={viewRef as React.Ref<HTMLElement>}
                src="about:blank"
                partition="persist:mockup"
                useragent={vp.ua}
                style={{ width: vp.w, height: vp.h, transform: `scale(${zoom})` }}
              />
              {!hasPage && (
                <div className="viewport-empty">
                  <p>Paste a link above and press Enter.</p>
                  <p className="dim">Scroll to the part you want, then click Use this view.</p>
                </div>
              )}
            </div>
            {error && <div className="capture-error">{error}</div>}
          </>
        )}
      </div>
    </div>
  )
}
