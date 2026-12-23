import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_SETTINGS,
  arrangementAspect,
  render,
  slotCount,
  trimCanvas,
  type BgType,
  type Device,
  type Finish,
  type DeviceSpec,
  type FrameStyle,
  type Layout,
  type Orientation,
  type Settings,
  type Shot,
} from './render'
import { ColorField, Range, Section, Seg, Toggle } from './ui'
import Capture from './Capture'
import { MODELS, modelOf } from './models'

const STORAGE_KEY = 'mockup-studio:settings:v2'
const STYLES_KEY = 'mockup-studio:styles:v1'

interface SavedStyle { id: string; name: string; s: Settings }

function loadStyles(): SavedStyle[] {
  try {
    return JSON.parse(localStorage.getItem(STYLES_KEY) || '[]')
  } catch {
    return []
  }
}

const SIZES = [
  { label: 'Square 1:1', w: 1080, h: 1080 },
  { label: 'Portrait 4:5', w: 1080, h: 1350 },
  { label: 'Tall 9:16', w: 1080, h: 1920 },
  { label: 'Landscape 1920 x 1080', w: 1920, h: 1080 },
]

type Swatch = { name: string; v: string }

const paletteFor = (sh: { device: Device; model?: string }): Swatch[] => modelOf(sh)?.colors ?? DEVICE_COLORS[sh.device]

// Colors modeled on the finishes real devices ship in, per device type.
const DEVICE_COLORS: Record<Device, Swatch[]> = {
  phone: [
    { name: 'Black Titanium', v: '#3a3a3c' },
    { name: 'Natural Titanium', v: '#a8a39a' },
    { name: 'White Titanium', v: '#e4e2dd' },
    { name: 'Desert Titanium', v: '#c2a68f' },
    { name: 'Space Black', v: '#1c1c1e' },
    { name: 'Silver', v: '#dfe0e2' },
    { name: 'Gold', v: '#e6d3b3' },
    { name: 'Graphite', v: '#4b4b4e' },
    { name: 'Deep Purple', v: '#4d4359' },
    { name: 'Deep Blue', v: '#2f3b4f' },
    { name: 'Sierra Blue', v: '#9db6cf' },
    { name: 'Alpine Green', v: '#4f5b4f' },
    { name: 'Pink', v: '#f0d5d1' },
    { name: 'Red', v: '#a8222a' },
  ],
  tablet: [
    { name: 'Space Gray', v: '#6c6d71' },
    { name: 'Silver', v: '#dfe0e2' },
    { name: 'Space Black', v: '#2c2c2e' },
    { name: 'Starlight', v: '#e6dfd0' },
    { name: 'Blue', v: '#9fb6cb' },
    { name: 'Purple', v: '#b9b1d2' },
    { name: 'Pink', v: '#ebc9c3' },
    { name: 'Yellow', v: '#ecd88f' },
  ],
  laptop: [
    { name: 'Space Gray', v: '#7d7e81' },
    { name: 'Silver', v: '#d4d5d8' },
    { name: 'Space Black', v: '#2b2b2d' },
    { name: 'Midnight', v: '#2e3643' },
    { name: 'Starlight', v: '#e2dbcb' },
    { name: 'Sky Blue', v: '#c3d3df' },
  ],
  desktop: [
    { name: 'Silver', v: '#d7d8db' },
    { name: 'Space Black', v: '#2b2b2d' },
    { name: 'Blue', v: '#9eb7d0' },
    { name: 'Green', v: '#b3c6a6' },
    { name: 'Pink', v: '#ebc5bf' },
    { name: 'Yellow', v: '#eed886' },
    { name: 'Orange', v: '#eea77b' },
    { name: 'Purple', v: '#b8acd5' },
  ],
  watch: [
    { name: 'Midnight', v: '#2b303a' },
    { name: 'Starlight', v: '#e2dbcb' },
    { name: 'Silver', v: '#dcdcde' },
    { name: 'Jet Black', v: '#141416' },
    { name: 'Rose Gold', v: '#e6c4b5' },
    { name: 'Gold Steel', v: '#d6bd95' },
    { name: 'Natural Titanium', v: '#a8a39a' },
    { name: 'Black Titanium', v: '#3a3a3c' },
  ],
  browser: [
    { name: 'Light', v: '#f5f5f7' },
    { name: 'Gray', v: '#e3e4e5' },
    { name: 'Dark', v: '#2a2a2e' },
    { name: 'Black', v: '#1c1c1e' },
  ],
}

const GRADIENTS: [string, string][] = [
  ['#0f172a', '#1e3a8a'],
  ['#ff7a59', '#ff3d77'],
  ['#7f5af0', '#2cb67d'],
  ['#06b6d4', '#3b82f6'],
  ['#ffd166', '#ef476f'],
  ['#111111', '#3a3a3a'],
  ['#f8fafc', '#dbe2ea'],
  ['#fde68a', '#fca5a5'],
]

const DEVICES: { v: Device; l: string }[] = [
  { v: 'phone', l: 'Phone' },
  { v: 'tablet', l: 'Tablet' },
  { v: 'laptop', l: 'Laptop' },
  { v: 'desktop', l: 'Desktop' },
  { v: 'watch', l: 'Watch' },
  { v: 'browser', l: 'Browser' },
]

interface AnglePreset { name: string; tilt: number; turn: number; spin: number; depth: number; iso?: boolean }

const ISO = 54.74 // lays a flat object back to the true isometric angle
const ANGLES: AnglePreset[] = [
  { name: 'Front', tilt: 0, turn: 0, spin: 0, depth: 0.5 },
  { name: 'Left', tilt: 0, turn: -32, spin: 0, depth: 0.5 },
  { name: 'Right', tilt: 0, turn: 32, spin: 0, depth: 0.5 },
  { name: 'Hero', tilt: 10, turn: -26, spin: 0, depth: 0.5 },
  { name: 'Hero right', tilt: 10, turn: 26, spin: 0, depth: 0.5 },
  { name: 'Lay back', tilt: 42, turn: 0, spin: 0, depth: 0.5 },
  { name: 'Tilt left', tilt: 20, turn: -38, spin: 0, depth: 0.5 },
  { name: 'Tilt right', tilt: 20, turn: 38, spin: 0, depth: 0.5 },
  { name: 'Low angle', tilt: -22, turn: -10, spin: 0, depth: 0.55 },
  { name: 'Side', tilt: 0, turn: -64, spin: 0, depth: 0.45 },
  { name: 'Lean', tilt: 8, turn: -18, spin: -10, depth: 0.5 },
  { name: 'Float', tilt: -12, turn: 22, spin: 6, depth: 0.5 },
  { name: 'Desk', tilt: 58, turn: 0, spin: 0, depth: 0.6 },
  { name: 'Desk left', tilt: 50, turn: 0, spin: 25, depth: 0.6 },
  { name: 'Dramatic', tilt: 28, turn: -48, spin: -8, depth: 0.85 },
  { name: 'Flat left', tilt: ISO, turn: 0, spin: 45, depth: 0, iso: true },
  { name: 'Flat right', tilt: ISO, turn: 0, spin: -45, depth: 0, iso: true },
  { name: 'Flat front', tilt: ISO, turn: 0, spin: 0, depth: 0, iso: true },
  { name: 'Stand left', tilt: -35.26, turn: -45, spin: 0, depth: 0, iso: true },
  { name: 'Stand right', tilt: -35.26, turn: 45, spin: 0, depth: 0, iso: true },
  { name: 'Stand front', tilt: -35.26, turn: 0, spin: 0, depth: 0, iso: true },
  { name: 'Axonometric', tilt: 60, turn: 0, spin: 30, depth: 0, iso: true },
  { name: 'Dimetric', tilt: 66, turn: 0, spin: 42, depth: 0, iso: true },
  { name: 'Overhead', tilt: 25, turn: 0, spin: -20, depth: 0, iso: true },
]

function AngleTile({ a, s, onPick }: { a: AnglePreset; s: Settings; onPick: () => void }) {
  const on = s.tilt === a.tilt && s.turn === a.turn && s.rotate === a.spin && s.depth === a.depth
  return (
    <button className={`angle-tile ${on ? 'on' : ''}`} onClick={onPick} title={a.name}>
      <span className="angle-scene" style={{ perspective: a.depth === 0 ? 'none' : '70px' }}>
        <span className="angle-phone" style={{ transform: `rotateX(${a.tilt}deg) rotateY(${a.turn}deg) rotateZ(${a.spin}deg)` }} />
      </span>
      {a.name}
    </button>
  )
}

const emptyShot = (spec: DeviceSpec = { device: 'phone', orientation: 'portrait' }): Shot => ({
  model: '',
  img: null,
  name: '',
  fit: 'cover',
  zoom: 1,
  panX: 0.5,
  panY: 0,
  url: 'yourwebsite.com',
  ...spec,
})

const clearedImage = { img: null, name: '', fit: 'cover' as const, zoom: 1, panX: 0.5, panY: 0 }

function loadSrc(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}
const loadImage = (file: File) => loadSrc(URL.createObjectURL(file))

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return DEFAULT_SETTINGS
}

function prettyUrl(u: string) {
  try {
    const x = new URL(u)
    return (x.host + (x.pathname === '/' ? '' : x.pathname)).replace(/^www\./, '')
  } catch {
    return u
  }
}

function SlotCard(props: {
  label: string
  shot: Shot
  onFile: (f: File) => void
  onWebsite: () => void
  onChange: (p: Partial<Shot>) => void
  onClear: () => void
}) {
  const { label, shot, onFile, onWebsite, onChange, onClear } = props
  const input = useRef<HTMLInputElement>(null)
  const rotatable = shot.device === 'phone' || shot.device === 'tablet'
  return (
    <div className="slot">
      <div className="slot-top">
        <div className="slot-title">{label}</div>
        <div className="slot-device">{modelOf(shot)?.name ?? DEVICES.find((d) => d.v === shot.device)?.l}</div>
      </div>
      <div className="device-label">Device type</div>
      <div className="device-grid">
        {DEVICES.map((d) => (
          <button key={d.v} className={shot.device === d.v ? 'on' : ''} onClick={() => onChange({ device: d.v, model: '' })}>
            <span className="device-icon-box">
              <span className={`dev-icon dev-${d.v}`} />
            </span>
            {d.l}
          </button>
        ))}
      </div>
      {MODELS.some((m) => m.device === shot.device) && (
        <label className="model-field">
          <span>Model</span>
          <select value={modelOf(shot)?.id ?? ''} onChange={(e) => onChange({ model: e.target.value })}>
            <option value="">Generic {DEVICES.find((d) => d.v === shot.device)?.l.toLowerCase()}</option>
            {[...new Set(MODELS.filter((m) => m.device === shot.device).map((m) => m.brand))].map((brand) => (
              <optgroup key={brand} label={brand}>
                {MODELS.filter((m) => m.device === shot.device && m.brand === brand).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      )}
      {rotatable && (
        <Seg<Orientation> value={shot.orientation} options={[{ v: 'portrait', l: 'Portrait' }, { v: 'landscape', l: 'Landscape' }]} onChange={(v) => onChange({ orientation: v })} />
      )}
      {shot.device === 'browser' && (
        <label className="text-field">
          <span>Address bar</span>
          <input className="text-input" value={shot.url} onChange={(e) => onChange({ url: e.target.value })} />
        </label>
      )}
      <div className="slot-head">
        <button className="thumb" onClick={() => input.current?.click()} title="Choose image">
          {shot.img ? <img src={shot.img.src} alt="" /> : <span>+</span>}
        </button>
        <div className="slot-meta">
          <div className="slot-name">{shot.img ? shot.name : 'No image yet'}</div>
          <div className="slot-actions">
            <button className="btn sm" onClick={() => input.current?.click()}>
              Upload
            </button>
            <button className="btn sm" onClick={onWebsite}>
              Load website
            </button>
            {shot.img && (
              <button className="btn sm ghost" onClick={onClear}>
                Remove
              </button>
            )}
          </div>
        </div>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onFile(f)
            e.target.value = ''
          }}
        />
      </div>
      {shot.img && (
        <div className="slot-controls">
          <Seg value={shot.fit} options={[{ v: 'cover', l: 'Fill screen' }, { v: 'contain', l: 'Fit inside' }]} onChange={(fit) => onChange({ fit })} />
          <Range label="Zoom" value={shot.zoom} min={1} max={3} step={0.01} onChange={(zoom) => onChange({ zoom })} fmt={(v) => `${Math.round(v * 100)}%`} />
          <Range label="Vertical position" value={Math.round(shot.panY * 100)} min={0} max={100} onChange={(v) => onChange({ panY: v / 100 })} fmt={(v) => `${v}%`} />
          <Range label="Horizontal position" value={Math.round(shot.panX * 100)} min={0} max={100} onChange={(v) => onChange({ panX: v / 100 })} fmt={(v) => `${v}%`} />
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [s, setS] = useState<Settings>(loadSettings)
  const [shots, setShots] = useState<Shot[]>([emptyShot(), emptyShot(), emptyShot()])
  const [bgImg, setBgImg] = useState<HTMLImageElement | null>(null)
  const [fontTick, setFontTick] = useState(0)
  const [format, setFormat] = useState<'png' | 'jpg'>('png')
  const [mult, setMult] = useState(2)
  const [dragging, setDragging] = useState(false)
  const [toast, setToast] = useState('')
  const [capturing, setCapturing] = useState<number | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbit = useRef<{ x: number; y: number; tilt: number; turn: number; rotate: number } | null>(null)
  const bgInput = useRef<HTMLInputElement>(null)

  // Undo / redo: settle rapid changes (sliders, orbit drag) into one step after a short pause.
  const hist = useRef<{ past: Settings[]; future: Settings[]; last: Settings; skip: boolean }>({ past: [], future: [], last: s, skip: false })
  const [, setHistTick] = useState(0)
  useEffect(() => {
    const h = hist.current
    if (h.skip) {
      h.skip = false
      h.last = s
      return
    }
    const t = window.setTimeout(() => {
      if (h.last === s) return
      h.past = [...h.past.slice(-79), h.last]
      h.future = []
      h.last = s
      setHistTick((x) => x + 1)
    }, 350)
    return () => window.clearTimeout(t)
  }, [s])
  const undo = useCallback(() => {
    const h = hist.current
    const prev = h.past.pop()
    if (!prev) return
    h.future.push(h.last)
    h.skip = true
    setS(prev)
    setHistTick((x) => x + 1)
  }, [])
  const redo = useCallback(() => {
    const h = hist.current
    const next = h.future.pop()
    if (!next) return
    h.past.push(h.last)
    h.skip = true
    setS(next)
    setHistTick((x) => x + 1)
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.tagName === 'INPUT' && (el as HTMLInputElement).type !== 'range') return
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return
      e.preventDefault()
      if (e.shiftKey) redo()
      else undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  const [styles, setStyles] = useState<SavedStyle[]>(loadStyles)
  useEffect(() => {
    localStorage.setItem(STYLES_KEY, JSON.stringify(styles))
  }, [styles])
  const [naming, setNaming] = useState<string | null>(null)
  const saveStyle = () => {
    const name = naming?.trim()
    setNaming(null)
    if (!name) return
    setStyles((p) => [...p, { id: String(Date.now()), name, s }])
    flash('Style saved')
  }
  // A style keeps the look but not the screen count, so it works on any layout.
  const applyStyle = (st: SavedStyle) => setS((p) => ({ ...DEFAULT_SETTINGS, ...st.s, layout: p.layout }))

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }))
  const n = slotCount(s.layout)
  const layoutRef = useRef(s.layout)
  layoutRef.current = s.layout
  const visible = shots.slice(0, n)
  const anyPhone = visible.some((sh) => sh.device === 'phone')
  const anyPortraitPhone = visible.some((sh) => sh.device === 'phone' && sh.orientation === 'portrait')
  const anyButtons = visible.some((sh) => sh.device === 'phone' || sh.device === 'tablet')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
  }, [s])

  // Switching device type: move the body color to the nearest finish that device really comes in.
  const lead = visible[0].device + '|' + (modelOf(visible[0])?.id ?? '')
  const leadRef = useRef(lead)
  useEffect(() => {
    if (leadRef.current === lead) return
    leadRef.current = lead
    setS((p) => {
      const pal = paletteFor(visible[0])
      if (pal.some((c) => c.v === p.frameColor)) return p
      const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) || 0)
      const [r, g, b] = rgb(p.frameColor)
      const near = pal.reduce((best, c) => {
        const [r2, g2, b2] = rgb(c.v)
        const d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2
        return d < best.d ? { v: c.v, d } : best
      }, { v: pal[0].v, d: Infinity })
      return { ...p, frameColor: near.v }
    })
  }, [lead])

  useEffect(() => {
    document.fonts.ready.then(() => setFontTick((t) => t + 1))
  }, [])

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    c.width = s.width
    c.height = s.height
    const ctx = c.getContext('2d')
    if (ctx) render(ctx, s, shots, bgImg, 1)
  }, [s, shots, bgImg, fontTick])

  // Match the canvas shape to the devices: wide setups get a landscape canvas, tall ones portrait.
  const shapeKey = visible.map((sh) => sh.device + sh.orientation + sh.model).join('|') + s.layout + s.spacing
  useEffect(() => {
    setS((p) => {
      const a = arrangementAspect(p, shots)
      const portrait = p.height >= p.width
      if (a > 1.15 && portrait) return { ...p, width: 1920, height: 1080 }
      if (a < 0.85 && !portrait) return { ...p, width: 1080, height: 1350 }
      return p
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapeKey])

  const flash = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2200)
  }

  const setShot = (i: number, patch: Partial<Shot>) => setShots((prev) => prev.map((sh, j) => (j === i ? { ...sh, ...patch } : sh)))

  const setLayout = (layout: Layout) => {
    const count = slotCount(layout)
    setShots((prev) =>
      prev.map((sh, j) => (j > 0 && j < count && !sh.img ? { ...sh, device: prev[0].device, orientation: prev[0].orientation, model: prev[0].model } : sh)),
    )
    set('layout', layout)
  }

  const addFiles = useCallback(async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, 3)
    if (!imgs.length) return
    const loaded = await Promise.all(imgs.map(async (f) => ({ img: await loadImage(f), name: f.name })))
    if (loaded.length === 1) {
      const count = slotCount(layoutRef.current)
      setShots((prev) => {
        let target = prev.slice(0, count).findIndex((sh) => !sh.img)
        if (target < 0) target = 0
        return prev.map((sh, j) => (j === target ? { ...sh, ...clearedImage, ...loaded[0] } : sh))
      })
    } else {
      setShots((prev) => prev.map((sh, j) => (loaded[j] ? { ...sh, ...clearedImage, ...loaded[j] } : sh)))
      setS((p) => ({ ...p, layout: loaded.length === 2 ? 'duo' : 'trio' }))
    }
  }, [])

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (capturing !== null) return
      const files = Array.from(e.clipboardData?.files ?? [])
      if (files.length) {
        e.preventDefault()
        addFiles(files)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [addFiles, capturing])

  const makeCanvas = (forJpg: boolean) => {
    const c = document.createElement('canvas')
    c.width = Math.round(s.width * mult)
    c.height = Math.round(s.height * mult)
    const ctx = c.getContext('2d')!
    const out = forJpg && s.bgType === 'transparent' ? { ...s, bgType: 'solid' as BgType, bgColor: '#ffffff' } : s
    render(ctx, out, shots, bgImg, mult)
    return out.bgType === 'transparent' && s.trim ? trimCanvas(c, Math.round(8 * mult)) : c
  }

  const download = async () => {
    const c = makeCanvas(format === 'jpg')
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, format === 'png' ? 'image/png' : 'image/jpeg', 0.95))
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `mockup-${Date.now()}.${format}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    flash('Downloaded')
  }

  const copy = async () => {
    try {
      const c = makeCanvas(false)
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'))
      if (!blob) throw new Error()
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      flash('Copied to clipboard')
    } catch {
      flash('Copy is not supported here')
    }
  }

  const applyCapture = async (i: number, dataUrl: string, url: string) => {
    const img = await loadSrc(dataUrl)
    const host = prettyUrl(url)
    setShot(i, { ...clearedImage, img, name: host, url: host.split('/')[0] })
    setCapturing(null)
    flash('Screen captured')
  }

  const sizeIdx = SIZES.findIndex((z) => z.w === s.width && z.h === s.height)
  const slotLabels = n === 3 ? ['Screen 1 (center)', 'Screen 2 (left)', 'Screen 3 (right)'] : n === 2 ? ['Screen 1 (left)', 'Screen 2 (right)'] : ['Screen']

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo"><i /><i /><i /><i /></span>
          Mockaa
        </div>
        <div className="top-actions">
          <ThemeButton />
          <button className="btn ghost sm" onClick={undo} disabled={!hist.current.past.length} title="Undo (Cmd+Z)">
            Undo
          </button>
          <button className="btn ghost sm" onClick={redo} disabled={!hist.current.future.length} title="Redo (Cmd+Shift+Z)">
            Redo
          </button>
          <span className="dim">{s.bgType === 'transparent' && s.trim ? 'Cropped to device' : `${s.width * mult} x ${s.height * mult}px`}</span>
          <Seg value={format} options={[{ v: 'png', l: 'PNG' }, { v: 'jpg', l: 'JPG' }]} onChange={setFormat} />
          <Seg value={String(mult)} options={[{ v: '1', l: '1x' }, { v: '2', l: '2x' }, { v: '3', l: '3x' }]} onChange={(v) => setMult(Number(v))} />
          <button className="btn" onClick={copy}>
            Copy
          </button>
          <button className="btn primary" onClick={download}>
            Download
          </button>
        </div>
      </header>

      <div className="main">
        <aside className="panel">
          <Section title="Screens">
            <Seg<Layout> value={s.layout} options={[{ v: 'single', l: '1 device' }, { v: 'duo', l: '2 devices' }, { v: 'trio', l: '3 devices' }]} onChange={setLayout} />
            {visible.map((sh, i) => (
              <SlotCard
                key={i}
                label={slotLabels[i]}
                shot={sh}
                onFile={async (f) => setShot(i, { ...clearedImage, img: await loadImage(f), name: f.name })}
                onWebsite={() => setCapturing(i)}
                onChange={(p) => setShot(i, p)}
                onClear={() => setShot(i, clearedImage)}
              />
            ))}
          </Section>

          <Section
            title="My styles"
            action={
              naming === null && (
                <button className="btn ghost sm" onClick={() => setNaming(`Style ${styles.length + 1}`)}>
                  Save current
                </button>
              )
            }
          >
            {naming !== null && (
              <form
                className="style-name"
                onSubmit={(e) => {
                  e.preventDefault()
                  saveStyle()
                }}
              >
                <input autoFocus value={naming} onChange={(e) => setNaming(e.target.value)} onFocus={(e) => e.target.select()} onKeyDown={(e) => e.key === 'Escape' && setNaming(null)} />
                <button className="btn primary sm" type="submit">
                  Save
                </button>
                <button className="btn ghost sm" type="button" onClick={() => setNaming(null)}>
                  Cancel
                </button>
              </form>
            )}
            {styles.length ? (
              <div className="styles">
                {styles.map((st) => (
                  <div key={st.id} className="style-chip">
                    <button className="style-apply" onClick={() => applyStyle(st)} title="Apply this style">
                      <span className="style-swatch" style={{ background: st.s.bgType === 'gradient' ? `linear-gradient(135deg, ${st.s.bgColor}, ${st.s.bgColor2})` : st.s.bgType === 'transparent' ? 'repeating-conic-gradient(#bbb 0 25%, #eee 0 50%) 0 0 / 8px 8px' : st.s.bgColor }}>
                        <span style={{ background: st.s.frameColor }} />
                      </span>
                      {st.name}
                    </button>
                    <button className="style-del" onClick={() => setStyles((p) => p.filter((x) => x.id !== st.id))} title="Delete style" aria-label={`Delete ${st.name}`}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              naming === null && <p className="note">Save the current frame, angle, layout and background as a reusable style.</p>
            )}
          </Section>

          <Section title="Frame">
            {visible.some((sh) => sh.device === 'phone' && !modelOf(sh)) && (
              <Seg<FrameStyle>
                value={s.frame}
                options={[{ v: 'island', l: 'Island' }, { v: 'notch', l: 'Notch' }, { v: 'punch', l: 'Punch hole' }, { v: 'minimal', l: 'Minimal' }]}
                onChange={(v) => set('frame', v)}
              />
            )}
            {visible[0].device !== 'browser' && (
              <Seg<Finish> value={s.finish} options={[{ v: 'metal', l: 'Metal' }, { v: 'matte', l: 'Matte' }]} onChange={(v) => set('finish', v)} />
            )}
            <div className="swatch-label">{modelOf(visible[0])?.name ?? DEVICES.find((d) => d.v === visible[0].device)?.l} colors: {paletteFor(visible[0]).find((c) => c.v === s.frameColor)?.name ?? 'Custom'}</div>
            <div className="swatches">
              {paletteFor(visible[0]).map((c) => (
                <button key={c.v} title={c.name} className={`swatch ${s.frameColor === c.v ? 'on' : ''}`} style={{ background: c.v }} onClick={() => set('frameColor', c.v)} />
              ))}
            </div>
            <ColorField label="Frame color" value={s.frameColor} onChange={(v) => set('frameColor', v)} />
            {anyPhone && <Range label="Bezel" value={s.bezel} min={0.3} max={1.6} step={0.01} onChange={(v) => set('bezel', v)} fmt={(v) => (v < 0.75 ? 'Slim' : v > 1.25 ? 'Thick' : 'Normal')} />}
            {anyButtons && <Toggle label="Side buttons" checked={s.buttons} onChange={(v) => set('buttons', v)} />}
            {anyPortraitPhone && (
              <>
                <Toggle label="Phone status bar" checked={s.statusBar} onChange={(v) => set('statusBar', v)} />
                {s.statusBar && <Seg value={s.statusLight ? 'light' : 'dark'} options={[{ v: 'light', l: 'White icons' }, { v: 'dark', l: 'Black icons' }]} onChange={(v) => set('statusLight', v === 'light')} />}
              </>
            )}
            <Toggle label="Glass glare" checked={s.glare} onChange={(v) => set('glare', v)} />
          </Section>

          <Section
            title="Angle"
            action={
              <button className="link" onClick={() => setS((p) => ({ ...p, tilt: 0, turn: 0, rotate: 0, depth: 0.5, thickness: 1 }))}>
                Reset
              </button>
            }
          >
            <div className="angle-label">Perspective</div>
            <div className="angle-grid">
              {ANGLES.filter((a) => !a.iso).map((a) => (
                <AngleTile key={a.name} a={a} s={s} onPick={() => setS((p) => ({ ...p, tilt: a.tilt, turn: a.turn, rotate: a.spin, depth: a.depth }))} />
              ))}
            </div>
            <div className="angle-label">Isometric</div>
            <div className="angle-grid">
              {ANGLES.filter((a) => a.iso).map((a) => (
                <AngleTile key={a.name} a={a} s={s} onPick={() => setS((p) => ({ ...p, tilt: a.tilt, turn: a.turn, rotate: a.spin, depth: a.depth }))} />
              ))}
            </div>
            <div className="angle-label angle-row">
              Fine-tune
              <button className="link" onClick={() => setS((p) => ({ ...p, tilt: 0, turn: 0, rotate: 0, depth: 0.5, thickness: 1 }))}>
                Reset
              </button>
            </div>
            <Range label="Turn left / right" value={s.turn} min={-80} max={80} onChange={(v) => set('turn', v)} fmt={(v) => `${v}°`} />
            <Range label="Tilt back / forward" value={s.tilt} min={-80} max={80} onChange={(v) => set('tilt', v)} fmt={(v) => `${v}°`} />
            <Range label="Rotate" value={s.rotate} min={-180} max={180} onChange={(v) => set('rotate', v)} fmt={(v) => `${v}°`} />
            {(s.tilt !== 0 || s.turn !== 0) && (
              <>
                <Range label="Perspective" value={s.depth} min={0} max={1} step={0.01} onChange={(v) => set('depth', v)} fmt={(v) => (v === 0 ? 'Isometric' : `${Math.round(v * 100)}%`)} />
                <Range label="Edge thickness" value={s.thickness} min={0} max={3} step={0.05} onChange={(v) => set('thickness', v)} fmt={(v) => `${Math.round(v * 100)}%`} />
              </>
            )}
          </Section>

          <Section
            title="Position"
            action={
              <button className="link" onClick={() => setS((p) => ({ ...p, scale: 1, offsetX: 0, offsetY: 0, spacing: 1, shadow: 0.6 }))}>
                Reset
              </button>
            }
          >
            <Range label="Size" value={s.scale} min={0.3} max={2} step={0.01} onChange={(v) => set('scale', v)} fmt={(v) => `${Math.round(v * 100)}%`} />
            {n > 1 && <Range label="Spacing" value={s.spacing} min={0.4} max={1.8} step={0.01} onChange={(v) => set('spacing', v)} fmt={(v) => `${Math.round(v * 100)}%`} />}
            <Range label="Move left / right" value={s.offsetX} min={-60} max={60} onChange={(v) => set('offsetX', v)} fmt={(v) => `${v}%`} />
            <Range label="Move up / down" value={s.offsetY} min={-60} max={60} onChange={(v) => set('offsetY', v)} fmt={(v) => `${v}%`} />
            <Range label="Shadow" value={s.shadow} min={0} max={1} step={0.01} onChange={(v) => set('shadow', v)} fmt={(v) => `${Math.round(v * 100)}%`} />
          </Section>

          <Section title="Background">
            <Seg<BgType> value={s.bgType} options={[{ v: 'transparent', l: 'None' }, { v: 'solid', l: 'Solid' }, { v: 'gradient', l: 'Gradient' }, { v: 'image', l: 'Image' }]} onChange={(v) => set('bgType', v)} />
            {s.bgType === 'gradient' && (
              <>
                <div className="swatches">
                  {GRADIENTS.map(([a, b]) => (
                    <button
                      key={a + b}
                      className={`swatch ${s.bgColor === a && s.bgColor2 === b ? 'on' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                      onClick={() => setS((p) => ({ ...p, bgColor: a, bgColor2: b }))}
                    />
                  ))}
                </div>
                <ColorField label="Start" value={s.bgColor} onChange={(v) => set('bgColor', v)} />
                <ColorField label="End" value={s.bgColor2} onChange={(v) => set('bgColor2', v)} />
                <Range label="Angle" value={s.bgAngle} min={0} max={360} onChange={(v) => set('bgAngle', v)} fmt={(v) => `${v}°`} />
              </>
            )}
            {s.bgType === 'solid' && <ColorField label="Color" value={s.bgColor} onChange={(v) => set('bgColor', v)} />}
            {s.bgType === 'image' && (
              <>
                <button className="btn block" onClick={() => bgInput.current?.click()}>
                  {bgImg ? 'Replace background image' : 'Upload background image'}
                </button>
                <input
                  ref={bgInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (f) setBgImg(await loadImage(f))
                    e.target.value = ''
                  }}
                />
              </>
            )}
            {s.bgType === 'transparent' && (
              <>
                <Toggle label="Crop to device" checked={s.trim} onChange={(v) => set('trim', v)} />
                <p className="note">Transparent PNG of just the device{n > 1 ? 's' : ''}, ready to drop into any design. JPG gets a white background.</p>
              </>
            )}
          </Section>

          <Section title="Canvas size">
            <select
              value={sizeIdx < 0 ? 'custom' : String(sizeIdx)}
              onChange={(e) => {
                if (e.target.value === 'custom') return
                const z = SIZES[Number(e.target.value)]
                setS((p) => ({ ...p, width: z.w, height: z.h }))
              }}
            >
              {SIZES.map((z, i) => (
                <option key={z.label} value={i}>
                  {z.label} ({z.w} x {z.h})
                </option>
              ))}
              <option value="custom">Custom</option>
            </select>
            <div className="row2">
              <label className="num">
                <span>W</span>
                <input type="number" min={200} max={4000} value={s.width} onChange={(e) => set('width', Math.max(200, Math.min(4000, Number(e.target.value) || 200)))} />
              </label>
              <label className="num">
                <span>H</span>
                <input type="number" min={200} max={4000} value={s.height} onChange={(e) => set('height', Math.max(200, Math.min(4000, Number(e.target.value) || 200)))} />
              </label>
            </div>
          </Section>
        </aside>

        <section
          className={`stage ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setDragging(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            addFiles(Array.from(e.dataTransfer.files))
          }}
        >
          <canvas
            ref={canvasRef}
            className="orbit"
            title="Drag to change the angle. Shift + drag to rotate. Double-click for front view."
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              orbit.current = { x: e.clientX, y: e.clientY, tilt: s.tilt, turn: s.turn, rotate: s.rotate }
            }}
            onPointerMove={(e) => {
              const o = orbit.current
              if (!o) return
              const dx = e.clientX - o.x, dy = e.clientY - o.y
              const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v))
              const snap = (v: number) => (Math.abs(v) < 1.5 ? 0 : Math.round(v * 2) / 2)
              if (e.shiftKey) {
                let r = o.rotate + dx * 0.5
                r = ((((r + 180) % 360) + 360) % 360) - 180
                setS((p) => ({ ...p, rotate: snap(r) }))
              } else {
                setS((p) => ({ ...p, turn: snap(clamp(o.turn + dx * 0.4, 85)), tilt: snap(clamp(o.tilt - dy * 0.4, 85)) }))
              }
            }}
            onPointerUp={() => (orbit.current = null)}
            onPointerCancel={() => (orbit.current = null)}
            onDoubleClick={() => setS((p) => ({ ...p, tilt: 0, turn: 0, rotate: 0 }))}
          />
          <div className="stage-hint">Drag the device to change its angle (Shift + drag rotates, double-click resets). Drop or paste screenshots anywhere.</div>
          {dragging && <div className="drop-hint">Drop images to add screens</div>}
        </section>
      </div>

      {capturing !== null && (
        <Capture
          spec={shots[capturing]}
          frame={s.frame}
          bezel={s.bezel}
          initialUrl=""
          onUse={(dataUrl, url) => applyCapture(capturing, dataUrl, url)}
          onClose={() => setCapturing(null)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

const THEME_KEY = 'mockaa-app-theme'
function ThemeButton() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#0b0b0d')
  }, [theme])
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // Expose the top bar height so the phone layout can pin the preview right under it.
    const bar = ref.current?.closest('.topbar') as HTMLElement | null
    if (!bar) return
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--topbar-h', `${bar.offsetHeight}px`))
    ro.observe(bar)
    return () => ro.disconnect()
  }, [])
  const next = theme === 'light' ? 'dark' : 'light'
  return (
    <button
      ref={ref}
      className="btn ghost sm theme-btn"
      title={`Switch to ${next} mode`}
      aria-label={`Switch to ${next} mode`}
      onClick={() => {
        localStorage.setItem(THEME_KEY, next)
        setTheme(next)
      }}
    >
      {theme === 'light' ? (
        <svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></svg>
      )}
    </button>
  )
}
