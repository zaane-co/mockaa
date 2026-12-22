import { affine, project3D, rotation, type Part, type Slab } from './gl3d'
import { modelOf, type Buttons, type Cutout } from './models'

export type Device = 'phone' | 'tablet' | 'laptop' | 'desktop' | 'watch' | 'browser'
export type FrameStyle = 'island' | 'notch' | 'punch' | 'minimal'
export type Orientation = 'portrait' | 'landscape'
export type Layout = 'single' | 'duo' | 'trio'
export type Fit = 'cover' | 'contain'
export type BgType = 'gradient' | 'solid' | 'image' | 'transparent'

export interface Shot {
  img: HTMLImageElement | null
  name: string
  fit: Fit
  zoom: number
  panX: number
  panY: number
  device: Device
  orientation: Orientation
  model: string // '' = generic shape for the device type
  url: string
}

export type DeviceSpec = Pick<Shot, 'device' | 'orientation'> & { model?: string }

export type Finish = 'metal' | 'matte'

export interface Settings {
  width: number
  height: number
  bgType: BgType
  bgColor: string
  bgColor2: string
  bgAngle: number
  frame: FrameStyle
  frameColor: string
  finish: Finish
  buttons: boolean
  statusBar: boolean
  statusLight: boolean
  glare: boolean
  layout: Layout
  scale: number
  offsetX: number
  offsetY: number
  rotate: number
  tilt: number
  turn: number
  depth: number
  thickness: number
  bezel: number
  spacing: number
  shadow: number
  trim: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  width: 1080,
  height: 1350,
  bgType: 'transparent',
  bgColor: '#0f172a',
  bgColor2: '#1e3a8a',
  bgAngle: 160,
  frame: 'island',
  frameColor: '#1c1c1e',
  finish: 'metal',
  buttons: true,
  statusBar: false,
  statusLight: true,
  glare: false,
  layout: 'single',
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  rotate: 0,
  tilt: 0,
  turn: 0,
  depth: 0.5,
  thickness: 1,
  bezel: 1,
  spacing: 1,
  shadow: 0.6,
  trim: true,
}

/* ---------- geometry ---------- */

const PHONE = 0.4615
const TABLET = 0.717
const WATCH_CASE = 1.22
const WATCH_TOTAL = 2.06
const BROWSER_BAR = 0.045

function laptopGeom(w: number, spec?: DeviceSpec) {
  const m = spec && modelOf(spec)
  const ratio = m?.device === 'laptop' ? m.screen : 1.6
  const lw = w * 0.82
  const side = lw * 0.022, top = lw * 0.03, bottom = lw * 0.04
  const sw = lw - side * 2
  const sh = sw / ratio
  const lh = sh + top + bottom
  const baseH = w * 0.032
  return { lw, side, top, sw, sh, lh, baseH, total: lh + baseH }
}

function desktopGeom(w: number, spec?: DeviceSpec) {
  const m = spec && modelOf(spec)
  const b = w * 0.022
  const sw = w - b * 2
  const sh = sw / (m?.device === 'desktop' ? m.screen : 1.778)
  const chin = m?.device === 'desktop' ? w * m.chin : 0
  const dh = sh + b * 2 + chin
  const neck = w * 0.17
  const baseH = w * 0.022
  return { b, sw, sh, dh, chin, neck, baseH, total: dh + neck + baseH }
}

/** Width / height of the device's bounding box. */
export function deviceAspect(s: DeviceSpec): number {
  const land = s.orientation === 'landscape'
  switch (s.device) {
    case 'phone': { const a = phoneGeo(s, 'island').a; return land ? 1 / a : a }
    case 'tablet': { const a = tabletGeo(s).a; return land ? 1 / a : a }
    case 'laptop': return 1 / laptopGeom(1, s).total
    case 'desktop': return 1 / desktopGeom(1, s).total
    case 'watch': return 1 / WATCH_TOTAL
    case 'browser': return 1 / (BROWSER_BAR + 1 / 1.6)
  }
}

export const isWide = (s: DeviceSpec) =>
  s.device === 'laptop' || s.device === 'desktop' || s.device === 'browser' ||
  ((s.device === 'phone' || s.device === 'tablet') && s.orientation === 'landscape')

const PHONE_FRAMES: Record<FrameStyle, { radius: number; inset: number; band: number }> = {
  island: { radius: 0.16, inset: 0.042, band: 0.016 },
  notch: { radius: 0.15, inset: 0.048, band: 0.016 },
  punch: { radius: 0.11, inset: 0.032, band: 0.012 },
  minimal: { radius: 0.13, inset: 0.028, band: 0.012 },
}

interface PhoneGeo { a: number; radius: number; inset: number; insetY: number; band: number; cutout: Cutout; buttons: Buttons; crease?: 'vertical' | 'horizontal' }

function phoneGeo(spec: DeviceSpec, frame: FrameStyle): PhoneGeo {
  const m = modelOf(spec)
  if (m?.device === 'phone') return { a: m.aspect, radius: m.radius, inset: m.inset, insetY: m.insetY ?? m.inset, band: m.band, cutout: m.cutout, buttons: m.buttons, crease: m.crease }
  const f = PHONE_FRAMES[frame]
  return { a: PHONE, ...f, insetY: f.inset, cutout: frame === 'minimal' ? 'none' : frame, buttons: 'iphone' }
}

function tabletGeo(spec: DeviceSpec) {
  const m = modelOf(spec)
  return m?.device === 'tablet' ? { a: m.aspect, radius: m.radius, inset: m.inset } : { a: TABLET, radius: 0.06, inset: 0.05 }
}

const isRoundWatch = (spec: DeviceSpec) => {
  const m = modelOf(spec)
  return m?.device === 'watch' && m.round
}

/** Width / height of the device's screen, so captured pages fill it exactly. */
export function screenAspect(spec: DeviceSpec, frame: FrameStyle, bezel = 1): number {
  const land = spec.orientation === 'landscape'
  switch (spec.device) {
    case 'phone': {
      const g = phoneGeo(spec, frame)
      const ins = g.a * g.inset * bezel, insY = g.a * g.insetY * bezel
      const a = (g.a - ins * 2) / (1 - insY * 2)
      return land ? 1 / a : a
    }
    case 'tablet': {
      const g = tabletGeo(spec)
      const ins = g.a * g.inset
      const a = (g.a - ins * 2) / (1 - ins * 2)
      return land ? 1 / a : a
    }
    case 'laptop': { const g = laptopGeom(1, spec); return g.sw / g.sh }
    case 'desktop': { const g = desktopGeom(1, spec); return g.sw / g.sh }
    case 'watch': return isRoundWatch(spec) ? 1 : 0.82 / (WATCH_CASE - 0.18)
    case 'browser': return 1.6
  }
}

/** Relative real-world size, so mixed devices sit at believable scales. */
function unitSize(spec: DeviceSpec): { w: number; h: number } {
  const z = modelOf(spec)?.size ?? 1
  const u = unitBase(spec)
  return { w: u.w * z, h: u.h * z }
}

function unitBase(spec: DeviceSpec): { w: number; h: number } {
  const a = deviceAspect(spec)
  const land = spec.orientation === 'landscape'
  switch (spec.device) {
    case 'phone': return land ? { w: 1, h: 1 / a } : { w: a, h: 1 }
    case 'tablet': return land ? { w: 1.45, h: 1.45 / a } : { w: 1.45 * a, h: 1.45 }
    case 'laptop': return { w: 2, h: 2 / a }
    case 'desktop': return { w: 2.1, h: 2.1 / a }
    case 'watch': return { w: 0.8 * a, h: 0.8 }
    case 'browser': return { w: 1.9, h: 1.9 / a }
  }
}

export const slotCount = (l: Layout) => (l === 'single' ? 1 : l === 'duo' ? 2 : 3)

/* ---------- helpers ---------- */

type Ctx = CanvasRenderingContext2D

function rr(ctx: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, typeof r === 'number' ? Math.max(0, Math.min(r, w / 2, h / 2)) : r)
}

function shade(hex: string, amt: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return hex
  const n = parseInt(m[1], 16)
  const c = (v: number) => Math.max(0, Math.min(255, v + amt))
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`
}

function isLight(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return false
  const n = parseInt(m[1], 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150
}

/** Runs `fill` with the drop shadow on. Shadow values are device pixels, hence `k`. */
function withShadow(ctx: Ctx, s: Settings, k: number, size: number, fill: () => void) {
  ctx.save()
  if (s.shadow > 0) {
    ctx.shadowColor = `rgba(0,0,0,${0.18 + 0.32 * s.shadow})`
    ctx.shadowBlur = size * 0.08 * s.shadow * k
    ctx.shadowOffsetY = size * 0.035 * s.shadow * k
  }
  fill()
  ctx.restore()
}

/**
 * Paint for a device body. Metal is a diagonal sweep of light and dark bands, the way a
 * polished or anodized shell picks up a studio's softboxes. `soft` tones it down for big
 * flat aluminium panels (laptop deck, monitor back) where strong bands look fake.
 */
function body(ctx: Ctx, s: Settings, x: number, y: number, w: number, h: number, soft = 1): string | CanvasGradient {
  const c = s.frameColor
  if (s.finish === 'matte') return c
  const g = ctx.createLinearGradient(x, y, x + w, y + h * 0.55)
  const a = (v: number) => shade(c, v * soft)
  g.addColorStop(0, a(42))
  g.addColorStop(0.1, a(6))
  g.addColorStop(0.28, a(-26))
  g.addColorStop(0.44, a(52))
  g.addColorStop(0.52, a(14))
  g.addColorStop(0.72, a(-22))
  g.addColorStop(0.9, a(4))
  g.addColorStop(1, a(30))
  return g
}

/** Vertical sheen for surfaces seen edge-on (laptop base, monitor stand). */
function sheen(ctx: Ctx, s: Settings, y: number, h: number, soft = 1): string | CanvasGradient {
  const c = s.frameColor
  if (s.finish === 'matte') return c
  const g = ctx.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, shade(c, 48 * soft))
  g.addColorStop(0.35, shade(c, 8 * soft))
  g.addColorStop(0.7, shade(c, -18 * soft))
  g.addColorStop(1, shade(c, -38 * soft))
  return g
}

/** The polished rim: bright where the key light hits (top left), falling to dark at bottom right. */
function edge(ctx: Ctx, s: Settings, x: number, y: number, w: number, h: number, r: number, lw: number) {
  const c = s.frameColor
  ctx.lineWidth = lw
  if (s.finish === 'matte') {
    ctx.strokeStyle = shade(c, 45)
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h)
    g.addColorStop(0, shade(c, 110))
    g.addColorStop(0.3, shade(c, 40))
    g.addColorStop(0.55, shade(c, -10))
    g.addColorStop(0.8, shade(c, 30))
    g.addColorStop(1, shade(c, -30))
    ctx.strokeStyle = g
  }
  rr(ctx, x + lw / 2, y + lw / 2, w - lw, h - lw, r - lw / 2)
  ctx.stroke()
  if (s.finish === 'metal') {
    // inner chamfer: a thin dark line where the metal meets the glass
    const i = lw * 2.2
    ctx.lineWidth = lw * 0.5
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'
    rr(ctx, x + i, y + i, w - i * 2, h - i * 2, r - i)
    ctx.stroke()
  }
}

/**
 * Clips to the screen and paints the screenshot (or a placeholder).
 * `rotate` turns the content 90 degrees, for a portrait frame drawn sideways.
 * `extra` runs inside the clip afterwards, in frame coordinates.
 */
function drawScreen(
  ctx: Ctx, s: Settings, shot: Shot, idx: number,
  x: number, y: number, w: number, h: number, r: number | number[],
  opts: { rotate?: boolean; extra?: () => void } = {},
) {
  ctx.save()
  rr(ctx, x, y, w, h, r)
  ctx.clip()
  ctx.fillStyle = '#0d0d0f'
  ctx.fillRect(x, y, w, h)

  ctx.save()
  const cx = x + w / 2, cy = y + h / 2
  let cw = w, ch = h
  if (opts.rotate) {
    ctx.translate(cx, cy)
    ctx.rotate(Math.PI / 2)
    ctx.translate(-cx, -cy)
    cw = h
    ch = w
  }
  const rx = cx - cw / 2, ry = cy - ch / 2
  if (shot.img) {
    const iw = shot.img.naturalWidth, ih = shot.img.naturalHeight
    const base = shot.fit === 'cover' ? Math.max(cw / iw, ch / ih) : Math.min(cw / iw, ch / ih)
    const sc = base * shot.zoom
    const dw = iw * sc, dh = ih * sc
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(shot.img, rx + (cw - dw) * shot.panX, ry + (ch - dh) * shot.panY, dw, dh)
  } else {
    const m = Math.min(cw, ch)
    ctx.fillStyle = '#1f1f24'
    ctx.fillRect(rx, ry, cw, ch)
    ctx.fillStyle = '#6b6b75'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `600 ${m * 0.075}px Inter, sans-serif`
    ctx.fillText(`Screen ${idx + 1}`, cx, cy - m * 0.04)
    ctx.font = `500 ${m * 0.045}px Inter, sans-serif`
    ctx.fillText('Add an image', cx, cy + m * 0.05)
  }
  ctx.restore()

  opts.extra?.()

  if (s.glare) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h)
    g.addColorStop(0, 'rgba(255,255,255,0.16)')
    g.addColorStop(0.42, 'rgba(255,255,255,0.04)')
    g.addColorStop(0.4201, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(x, y, w, h)
  }
  ctx.restore()
}

/* ---------- background ---------- */

function drawBg(ctx: Ctx, s: Settings, bgImg: HTMLImageElement | null, W: number, H: number) {
  if (s.bgType === 'transparent') return
  if (s.bgType === 'gradient') {
    const a = (s.bgAngle * Math.PI) / 180
    const dx = Math.sin(a), dy = -Math.cos(a)
    const L = (Math.abs(W * dx) + Math.abs(H * dy)) / 2
    const g = ctx.createLinearGradient(W / 2 - dx * L, H / 2 - dy * L, W / 2 + dx * L, H / 2 + dy * L)
    g.addColorStop(0, s.bgColor)
    g.addColorStop(1, s.bgColor2)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    return
  }
  ctx.fillStyle = s.bgColor
  ctx.fillRect(0, 0, W, H)
  if (s.bgType === 'image' && bgImg) {
    const sc = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight)
    const dw = bgImg.naturalWidth * sc, dh = bgImg.naturalHeight * sc
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh)
  }
}

/* ---------- phone ---------- */

function drawStatus(ctx: Ctx, s: Settings, sx: number, sw: number, by: number) {
  const c = s.statusLight ? '#ffffff' : '#000000'
  const fs = sw * 0.042
  ctx.fillStyle = c
  ctx.strokeStyle = c
  ctx.font = `600 ${fs}px Inter, -apple-system, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('9:41', sx + sw * 0.19, by)

  const barW = fs * 0.17, gap = fs * 0.1
  const x0 = sx + sw * 0.71
  for (let j = 0; j < 4; j++) {
    const bh = fs * (0.25 + j * 0.15)
    rr(ctx, x0 + j * (barW + gap), by + fs * 0.3 - bh, barW, bh, barW * 0.3)
    ctx.fill()
  }
  const wx = sx + sw * 0.8, wy = by + fs * 0.3
  ctx.lineWidth = fs * 0.12
  ctx.lineCap = 'round'
  for (const r of [fs * 0.45, fs * 0.72]) {
    ctx.beginPath()
    ctx.arc(wx, wy, r, -Math.PI * 0.75, -Math.PI * 0.25)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(wx, wy - fs * 0.12, fs * 0.1, 0, Math.PI * 2)
  ctx.fill()
  const bw = fs * 1.25, bh = fs * 0.6
  const bx = sx + sw * 0.875 - bw / 2, bty = by - bh / 2
  ctx.lineWidth = fs * 0.08
  ctx.globalAlpha = 0.5
  rr(ctx, bx, bty, bw, bh, bh * 0.3)
  ctx.stroke()
  rr(ctx, bx + bw + fs * 0.06, by - bh * 0.18, fs * 0.08, bh * 0.36, fs * 0.04)
  ctx.fill()
  ctx.globalAlpha = 1
  rr(ctx, bx + fs * 0.12, bty + fs * 0.12, (bw - fs * 0.24) * 0.8, bh - fs * 0.24, bh * 0.15)
  ctx.fill()
}

/** Draws a portrait phone of size w x h. `landscape` means the caller rotated the context. */
function drawPhone(ctx: Ctx, s: Settings, shot: Shot, idx: number, w: number, h: number, k: number, landscape: boolean) {
  const f = phoneGeo(shot, s.frame)
  const x = -w / 2, y = -h / 2
  const R = w * f.radius

  if (s.buttons) {
    ctx.fillStyle = s.finish === 'metal' ? sheen(ctx, s, y + h * 0.17, h * 0.2, 0.8) : shade(s.frameColor, -22)
    const bw = w * 0.016, br = bw * 0.6
    // side: 'L' | 'R', top and length as fractions of the height; `out` = how far it sticks out
    const btn = (side: 'L' | 'R', top: number, len: number, out = 0.7) => {
      rr(ctx, side === 'L' ? x - bw * out : x + w - bw * (1 - out), y + h * top, bw, h * len, br)
      ctx.fill()
    }
    switch (f.buttons) {
      case 'iphone':
      case 'iphone-action':
      case 'iphone-control':
        btn('L', 0.17, 0.035); btn('L', 0.235, 0.065); btn('L', 0.315, 0.065); btn('R', 0.26, 0.1)
        if (f.buttons === 'iphone-control') btn('R', 0.6, 0.075, 0.35)
        break
      case 'samsung': btn('R', 0.2, 0.11); btn('R', 0.35, 0.055); break
      case 'pixel': btn('R', 0.19, 0.06); btn('R', 0.28, 0.11); break
      case 'oneplus': btn('L', 0.2, 0.05); btn('R', 0.22, 0.1); btn('R', 0.36, 0.06); break
    }
  }

  withShadow(ctx, s, k, h, () => {
    ctx.fillStyle = body(ctx, s, x, y, w, h)
    rr(ctx, x, y, w, h, R)
    ctx.fill()
  })
  edge(ctx, s, x, y, w, h, R, w * 0.006)

  const band = w * f.band * (s.finish === 'metal' ? 1.4 : 1)
  ctx.fillStyle = '#000'
  rr(ctx, x + band, y + band, w - band * 2, h - band * 2, R - band)
  ctx.fill()

  const ins = w * f.inset * s.bezel, insY = w * f.insetY * s.bezel
  const sx = x + ins, sy = y + insY, sw = w - ins * 2, sh = h - insY * 2
  const home = f.cutout === 'home'
  const barY = f.cutout === 'island' ? sy + sw * 0.075 : f.cutout === 'notch' ? sy + sw * 0.055 : sy + sw * 0.058

  if (home) {
    // front glass bezels: earpiece + camera above, round home button below
    const glass = isLight(s.frameColor) ? '#f4f4f2' : '#0d0d0f'
    ctx.fillStyle = glass
    rr(ctx, x + band, y + band, w - band * 2, h - band * 2, R - band)
    ctx.fill()
    const ink = isLight(s.frameColor) ? '#c9c9cc' : '#26262b'
    ctx.fillStyle = ink
    rr(ctx, -w * 0.09, y + insY * 0.48, w * 0.18, w * 0.022, w * 0.011); ctx.fill()
    ctx.beginPath(); ctx.arc(0, y + insY * 0.28, w * 0.016, 0, Math.PI * 2); ctx.fill()
    ctx.lineWidth = w * 0.008
    ctx.strokeStyle = isLight(s.frameColor) ? '#bdbdc2' : shade(s.frameColor, 30)
    ctx.beginPath(); ctx.arc(0, y + h - insY / 2, w * 0.072, 0, Math.PI * 2); ctx.stroke()
  }

  drawScreen(ctx, s, shot, idx, sx, sy, sw, sh, home ? w * 0.004 : Math.max(R - ins * 0.95, 2), {
    rotate: landscape,
    extra: () => {
      if (s.statusBar && !landscape) drawStatus(ctx, s, sx, sw, barY)
      ctx.fillStyle = '#000'
      if (f.cutout === 'island') {
        const pw = sw * 0.3, ph = sw * 0.088
        rr(ctx, sx + (sw - pw) / 2, sy + sw * 0.031, pw, ph, ph / 2)
        ctx.fill()
        ctx.fillStyle = '#16161c'
        ctx.beginPath()
        ctx.arc(sx + sw / 2 + pw * 0.33, sy + sw * 0.031 + ph / 2, ph * 0.22, 0, Math.PI * 2)
        ctx.fill()
      } else if (f.cutout === 'notch') {
        const nw = sw * 0.38, nh = sw * 0.082
        rr(ctx, sx + (sw - nw) / 2, sy - nh, nw, nh * 2, nh * 0.7)
        ctx.fill()
      } else if (f.cutout === 'punch' || f.cutout === 'punch-left' || f.cutout === 'punch-right') {
        const big = Math.min(sw, sh) // foldables open wide: size the hole by the short side
        const px = f.cutout === 'punch' ? sx + sw / 2 : f.cutout === 'punch-left' ? sx + sw * 0.1 : sx + sw * 0.78
        ctx.beginPath()
        ctx.arc(px, sy + big * 0.058, big * 0.028 * (sw > sh * 0.7 ? 0.55 : 1), 0, Math.PI * 2)
        ctx.fill()
      }
      if (f.crease) {
        // the fold: a soft shadow band with a faint highlight beside it
        const v = f.crease === 'vertical'
        const c = v ? sx + sw / 2 : sy + sh / 2
        const span = (v ? sw : sh) * 0.012
        const g = v ? ctx.createLinearGradient(c - span, 0, c + span, 0) : ctx.createLinearGradient(0, c - span, 0, c + span)
        g.addColorStop(0, 'rgba(0,0,0,0)')
        g.addColorStop(0.42, 'rgba(0,0,0,0.16)')
        g.addColorStop(0.55, 'rgba(255,255,255,0.08)')
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        if (v) ctx.fillRect(c - span, sy, span * 2, sh)
        else ctx.fillRect(sx, c - span, sw, span * 2)
      }
    },
  })
}

/* ---------- tablet ---------- */

function drawTablet(ctx: Ctx, s: Settings, shot: Shot, idx: number, w: number, h: number, k: number) {
  const m = Math.min(w, h)
  const x = -w / 2, y = -h / 2
  const tg = tabletGeo(shot)
  const R = m * tg.radius

  if (s.buttons) {
    ctx.fillStyle = s.finish === 'metal' ? body(ctx, s, x, y, w, h, 0.8) : shade(s.frameColor, -22)
    const t = m * 0.012
    if (h >= w) {
      rr(ctx, x + w * 0.72, y - t * 0.6, m * 0.09, t, t / 2); ctx.fill()
      rr(ctx, x + w - t * 0.4, y + h * 0.1, t, m * 0.08, t / 2); ctx.fill()
      rr(ctx, x + w - t * 0.4, y + h * 0.1 + m * 0.1, t, m * 0.08, t / 2); ctx.fill()
    } else {
      rr(ctx, x + w - t * 0.4, y + h * 0.12, t, m * 0.09, t / 2); ctx.fill()
      rr(ctx, x + w * 0.1, y - t * 0.6, m * 0.08, t, t / 2); ctx.fill()
      rr(ctx, x + w * 0.1 + m * 0.1, y - t * 0.6, m * 0.08, t, t / 2); ctx.fill()
    }
  }

  withShadow(ctx, s, k, Math.max(w, h), () => {
    ctx.fillStyle = body(ctx, s, x, y, w, h)
    rr(ctx, x, y, w, h, R)
    ctx.fill()
  })
  edge(ctx, s, x, y, w, h, R, m * 0.004)

  const band = m * 0.01
  ctx.fillStyle = '#000'
  rr(ctx, x + band, y + band, w - band * 2, h - band * 2, R - band)
  ctx.fill()

  const ins = m * tg.inset
  ctx.fillStyle = '#1a1a20'
  ctx.beginPath()
  ctx.arc(0, y + ins / 2, m * 0.008, 0, Math.PI * 2)
  ctx.fill()

  drawScreen(ctx, s, shot, idx, x + ins, y + ins, w - ins * 2, h - ins * 2, R * 0.45)
}

/* ---------- laptop ---------- */

function drawLaptop(ctx: Ctx, s: Settings, shot: Shot, idx: number, w: number, h: number, k: number) {
  const g = laptopGeom(w, shot)
  const notch = modelOf(shot)?.device === 'laptop' && (modelOf(shot) as { notch: boolean }).notch
  const top = -h / 2
  const lx = -g.lw / 2
  const baseY = top + g.lh
  const lidR = g.lw * 0.03

  withShadow(ctx, s, k, w * 0.6, () => {
    ctx.fillStyle = body(ctx, s, lx, top, g.lw, g.lh, 0.7)
    ctx.beginPath()
    ctx.roundRect(lx, top, g.lw, g.lh, [lidR, lidR, 0, 0])
    ctx.fill()
    ctx.fillStyle = sheen(ctx, s, baseY, g.baseH)
    ctx.beginPath()
    ctx.roundRect(-w / 2, baseY, w, g.baseH, [g.baseH * 0.15, g.baseH * 0.15, g.baseH * 0.9, g.baseH * 0.9])
    ctx.fill()
  })

  const e = g.lw * 0.007
  ctx.fillStyle = '#0a0a0c'
  ctx.beginPath()
  ctx.roundRect(lx + e, top + e, g.lw - e * 2, g.lh - e, [lidR - e, lidR - e, 0, 0])
  ctx.fill()

  ctx.fillStyle = '#1a1a20'
  ctx.beginPath()
  ctx.arc(0, top + g.top / 2, g.lw * 0.004, 0, Math.PI * 2)
  ctx.fill()

  drawScreen(ctx, s, shot, idx, lx + g.side, top + g.top, g.sw, g.sh, g.lw * 0.006, {
    extra: () => {
      if (!notch) return
      // camera housing notch in the top of the display
      const nw = g.sw * 0.105, nh = g.sw * 0.021
      ctx.fillStyle = '#0a0a0c'
      rr(ctx, -nw / 2, top + g.top - nh, nw, nh * 2, [0, 0, nh * 0.6, nh * 0.6])
      ctx.fill()
    },
  })

  // hinge
  ctx.fillStyle = shade(s.frameColor, -40)
  ctx.fillRect(lx + g.lw * 0.05, baseY - g.lw * 0.006, g.lw * 0.9, g.lw * 0.006)
  // base top highlight + thumb notch
  ctx.fillStyle = s.finish === 'metal' ? sheen(ctx, s, baseY, g.baseH * 0.32, 0.5) : shade(s.frameColor, 28)
  ctx.beginPath()
  ctx.roundRect(-w / 2, baseY, w, g.baseH * 0.32, [g.baseH * 0.15, g.baseH * 0.15, 0, 0])
  ctx.fill()
  ctx.fillStyle = shade(s.frameColor, -25)
  ctx.beginPath()
  ctx.roundRect(-w * 0.07, baseY, w * 0.14, g.baseH * 0.32, [0, 0, g.baseH * 0.3, g.baseH * 0.3])
  ctx.fill()
}

/* ---------- desktop monitor ---------- */

function drawDesktop(ctx: Ctx, s: Settings, shot: Shot, idx: number, w: number, h: number, k: number) {
  const g = desktopGeom(w, shot)
  const dm = modelOf(shot)
  const bezelColor = dm?.device === 'desktop' ? dm.bezel : '#0a0a0c'
  const top = -h / 2
  const standTop = top + g.dh
  const R = w * 0.012

  withShadow(ctx, s, k, w * 0.7, () => {
    ctx.fillStyle = s.finish === 'metal' ? body(ctx, s, -w * 0.075, standTop, w * 0.15, g.neck, 0.9) : shade(s.frameColor, -8)
    ctx.beginPath()
    ctx.moveTo(-w * 0.055, standTop - 2)
    ctx.lineTo(w * 0.055, standTop - 2)
    ctx.lineTo(w * 0.075, standTop + g.neck)
    ctx.lineTo(-w * 0.075, standTop + g.neck)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = s.finish === 'metal' ? sheen(ctx, s, standTop + g.neck, g.baseH) : shade(s.frameColor, 8)
    rr(ctx, -w * 0.16, standTop + g.neck, w * 0.32, g.baseH, g.baseH * 0.5)
    ctx.fill()
    ctx.fillStyle = body(ctx, s, -w / 2, top, w, g.dh, 0.6)
    rr(ctx, -w / 2, top, w, g.dh, R)
    ctx.fill()
  })
  edge(ctx, s, -w / 2, top, w, g.dh, R, w * 0.003)

  const e = w * 0.004
  ctx.fillStyle = bezelColor
  rr(ctx, -w / 2 + e, top + e, w - e * 2, g.dh - g.chin - e * (g.chin ? 1 : 2), g.chin ? [R - e, R - e, 0, 0] : R - e)
  ctx.fill()

  drawScreen(ctx, s, shot, idx, -w / 2 + g.b, top + g.b, g.sw, g.sh, w * 0.004)
}

/* ---------- watch ---------- */

function drawWatch(ctx: Ctx, s: Settings, shot: Shot, idx: number, w: number, h: number, k: number) {
  const round = isRoundWatch(shot)
  const cw = w, ch = round ? w : w * WATCH_CASE
  const bw = w * (round ? 0.6 : 0.74)
  const cR = round ? cw / 2 : cw * 0.3

  // sport band: rounded across its width, so shade it like a soft cylinder
  const bandBase = isLight(s.frameColor) ? shade(s.frameColor, -28) : shade(s.frameColor, -8)
  withShadow(ctx, s, k, ch, () => {
    const g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0)
    g.addColorStop(0, shade(bandBase, -38))
    g.addColorStop(0.18, shade(bandBase, 6))
    g.addColorStop(0.45, shade(bandBase, 16))
    g.addColorStop(0.8, shade(bandBase, -6))
    g.addColorStop(1, shade(bandBase, -40))
    ctx.fillStyle = g
    rr(ctx, -bw / 2, -h / 2, bw, h, bw * 0.3)
    ctx.fill()
  })
  // pin holes on the lower strap
  ctx.fillStyle = shade(bandBase, -45)
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.ellipse(0, ch / 2 + h * 0.07 + i * h * 0.03, bw * 0.035, bw * 0.03, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  // band joints
  ctx.fillStyle = shade(bandBase, -50)
  ctx.fillRect(-bw / 2, -ch / 2 - h * 0.012, bw, h * 0.006)
  ctx.fillRect(-bw / 2, ch / 2 + h * 0.006, bw, h * 0.006)

  // crown + side button
  ctx.fillStyle = s.finish === 'metal' ? sheen(ctx, s, -ch * 0.22, ch * 0.46) : shade(s.frameColor, -15)
  rr(ctx, cw / 2 - cw * 0.03, -ch * 0.22, cw * 0.08, ch * 0.16, cw * 0.025); ctx.fill()
  rr(ctx, cw / 2 - cw * 0.02, ch * 0.04, cw * 0.045, ch * 0.2, cw * 0.02); ctx.fill()

  withShadow(ctx, s, k, ch * 0.5, () => {
    ctx.fillStyle = body(ctx, s, -cw / 2, -ch / 2, cw, ch)
    rr(ctx, -cw / 2, -ch / 2, cw, ch, cR)
    ctx.fill()
  })
  edge(ctx, s, -cw / 2, -ch / 2, cw, ch, cR, cw * 0.01)

  const b = cw * 0.035
  ctx.fillStyle = '#000'
  rr(ctx, -cw / 2 + b, -ch / 2 + b, cw - b * 2, ch - b * 2, cR - b)
  ctx.fill()

  const ins = cw * (round ? 0.1 : 0.09)
  drawScreen(ctx, s, shot, idx, -cw / 2 + ins, -ch / 2 + ins, cw - ins * 2, ch - ins * 2, round ? cw : cw * 0.2)
}

/* ---------- browser window ---------- */

function drawBrowser(ctx: Ctx, s: Settings, shot: Shot, idx: number, w: number, h: number, k: number) {
  const bar = w * BROWSER_BAR
  const R = w * 0.012
  const x = -w / 2, y = -h / 2
  const light = isLight(s.frameColor)

  withShadow(ctx, s, k, w * 0.6, () => {
    ctx.fillStyle = s.frameColor
    rr(ctx, x, y, w, h, R)
    ctx.fill()
  })

  const dots = ['#ff5f57', '#febc2e', '#28c840']
  dots.forEach((c, i) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(x + bar * 0.6 + i * bar * 0.42, y + bar / 2, bar * 0.13, 0, Math.PI * 2)
    ctx.fill()
  })

  const aw = w * 0.42, ah = bar * 0.58
  ctx.fillStyle = light ? shade(s.frameColor, -16) : shade(s.frameColor, 22)
  rr(ctx, -aw / 2, y + (bar - ah) / 2, aw, ah, ah / 2)
  ctx.fill()
  ctx.fillStyle = light ? '#55555c' : '#b4b4bc'
  ctx.font = `500 ${bar * 0.3}px Inter, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(shot.url || '', 0, y + bar / 2 + bar * 0.01, aw * 0.9)

  drawScreen(ctx, s, shot, idx, x, y + bar, w, h - bar, [0, 0, R, R])
}

/* ---------- layout ---------- */

function drawDevice(ctx: Ctx, s: Settings, shot: Shot, idx: number, cx: number, cy: number, h: number, rot: number, k: number) {
  const w = h * deviceAspect(shot)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((rot * Math.PI) / 180)
  switch (shot.device) {
    case 'phone':
      if (shot.orientation === 'landscape') {
        ctx.rotate(-Math.PI / 2)
        drawPhone(ctx, s, shot, idx, h, w, k, true)
      } else drawPhone(ctx, s, shot, idx, w, h, k, false)
      break
    case 'tablet': drawTablet(ctx, s, shot, idx, w, h, k); break
    case 'laptop': drawLaptop(ctx, s, shot, idx, w, h, k); break
    case 'desktop': drawDesktop(ctx, s, shot, idx, w, h, k); break
    case 'watch': drawWatch(ctx, s, shot, idx, w, h, k); break
    case 'browser': drawBrowser(ctx, s, shot, idx, w, h, k); break
  }
  ctx.restore()
}

/** The solid part of each device (centre-relative, y down) that gets side walls in 3D. */
function slabFor(s: Settings, shot: Shot, w: number, h: number): Slab {
  const m = Math.min(w, h)
  switch (shot.device) {
    case 'phone': return { x: -w / 2, y: -h / 2, w, h, r: m * phoneGeo(shot, s.frame).radius, t: m * 0.058 }
    case 'tablet': return { x: -w / 2, y: -h / 2, w, h, r: m * tabletGeo(shot).radius, t: m * 0.028 }
    case 'laptop': {
      const g = laptopGeom(w, shot)
      return { x: -g.lw / 2, y: -h / 2, w: g.lw, h: g.lh, r: g.lw * 0.03, t: g.lw * 0.012 }
    }
    case 'desktop': {
      const g = desktopGeom(w, shot)
      return { x: -w / 2, y: -h / 2, w, h: g.dh, r: w * 0.012, t: w * 0.025 }
    }
    case 'watch': {
      const round = isRoundWatch(shot)
      const ch = round ? w : w * WATCH_CASE
      return { x: -w / 2, y: -ch / 2, w, h: ch, r: round ? w / 2 : w * 0.3, t: w * (round ? 0.22 : 0.28) }
    }
    case 'browser': return { x: -w / 2, y: -h / 2, w, h, r: w * 0.012, t: 0 }
  }
}

/**
 * Phones and tablets turn freely. A laptop always sits upright on its base, so tilting raises
 * the camera to look down at the keyboard, and spinning turns it around on the table.
 */
function poseFor(shot: DeviceSpec, tilt: number, turn: number, spin: number) {
  if (shot.device === 'laptop') return { tilt: -Math.abs(tilt), turn: turn - spin, spin: 0 }
  return { tilt, turn, spin }
}

const LID_LEAN = 12 // degrees the open lid leans back from upright
const baseDepth = (lh: number) => lh * 0.92

/** Keyboard deck seen from above (top edge = hinge side), drawn like a real aluminium laptop. */
function drawLaptopDeck(ctx: Ctx, s: Settings, w: number, d: number) {
  const c = s.frameColor
  const light = isLight(c)
  const metal = s.finish === 'metal'
  // aluminium top case: an even, slightly cooler sheen front to back, no diagonal bands
  if (metal) {
    const g = ctx.createLinearGradient(0, 0, 0, d)
    g.addColorStop(0, shade(c, 10))
    g.addColorStop(0.5, shade(c, 18))
    g.addColorStop(1, shade(c, -6))
    ctx.fillStyle = g
  } else ctx.fillStyle = c
  rr(ctx, 0, 0, w, d, w * 0.025)
  ctx.fill()

  // hinge recess where the lid sits
  ctx.fillStyle = shade(c, light ? -55 : -25)
  ctx.fillRect(w * 0.05, 0, w * 0.9, d * 0.03)

  // keyboard well
  const kx = w * 0.12, kw = w * 0.76, ky = d * 0.085, kh = d * 0.47
  ctx.fillStyle = shade(c, light ? -26 : -12)
  rr(ctx, kx, ky, kw, kh, w * 0.01)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'
  ctx.lineWidth = w * 0.0015
  ctx.stroke()

  // keys: a short function row, then five full rows
  const cols = 14, gap = kw * 0.0065
  const keyW = (kw - gap * (cols + 1)) / cols
  const fnH = kh * 0.1
  const rowH = (kh - fnH - gap * 7) / 5
  const keyFill = light || c === '#2b2b2d' ? '#1c1c1f' : '#0c0c0e'
  const key = (x: number, y: number, kw2: number, kh2: number) => {
    ctx.fillStyle = keyFill
    rr(ctx, x, y, kw2, kh2, Math.min(kw2, kh2) * 0.16)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    rr(ctx, x, y, kw2, kh2 * 0.18, [Math.min(kw2, kh2) * 0.16, Math.min(kw2, kh2) * 0.16, 0, 0])
    ctx.fill()
  }
  let y = ky + gap
  for (let i = 0; i < cols; i++) key(kx + gap + i * (keyW + gap), y, keyW, fnH)
  y += fnH + gap
  // rows with the usual wide keys at the ends
  const rows: number[][] = [
    Array(13).fill(1).concat([1.55]),
    [1.55].concat(Array(13).fill(1)),
    [1.85].concat(Array(11).fill(1), [1.85 + 0.4]),
    [2.35].concat(Array(10).fill(1), [2.35 + 0.4]),
  ]
  for (const r of rows) {
    const unit = (kw - gap * (r.length + 1)) / r.reduce((a, b) => a + b, 0)
    let x = kx + gap
    for (const u of r) {
      key(x, y, unit * u - 0.0001, rowH)
      x += unit * u + gap
    }
    y += rowH + gap
  }
  // bottom row: modifiers, space bar, arrow cluster
  const bottom = [1, 1, 1, 1.25, 5.2, 1.25, 1]
  const arrowsW = keyW * 3 + gap * 2
  const unit = (kw - arrowsW - gap * (bottom.length + 2)) / bottom.reduce((a, b) => a + b, 0)
  let x = kx + gap
  for (const u of bottom) {
    key(x, y, unit * u, rowH)
    x += unit * u + gap
  }
  const ax = kx + kw - gap - arrowsW
  key(ax, y + rowH / 2, keyW, rowH / 2 - gap / 2)
  key(ax + keyW + gap, y, keyW, rowH / 2 - gap / 2)
  key(ax + keyW + gap, y + rowH / 2, keyW, rowH / 2 - gap / 2)
  key(ax + (keyW + gap) * 2, y + rowH / 2, keyW, rowH / 2 - gap / 2)

  // speaker grilles either side of the keyboard
  ctx.fillStyle = shade(c, light ? -60 : -30)
  const gx0 = w * 0.03, gx1 = kx - w * 0.025
  const dot = w * 0.0022, step = w * 0.0085
  for (const side of [0, 1]) {
    for (let gy = ky + step; gy < ky + kh - step / 2; gy += step) {
      for (let gx = gx0; gx <= gx1; gx += step) {
        ctx.beginPath()
        ctx.arc(side ? w - gx : gx, gy, dot, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // trackpad
  const pw = w * 0.42, ph = d * 0.33, px = (w - pw) / 2, py = ky + kh + d * 0.055
  ctx.fillStyle = shade(c, light ? -6 : 10)
  rr(ctx, px, py, pw, ph, w * 0.012)
  ctx.fill()
  ctx.strokeStyle = shade(c, light ? -30 : -18)
  ctx.lineWidth = w * 0.0016
  ctx.stroke()

  // front thumb notch
  ctx.fillStyle = shade(c, light ? -22 : -14)
  ctx.beginPath()
  ctx.ellipse(w / 2, d, w * 0.06, d * 0.02, 0, Math.PI, 0)
  ctx.fill()
}

/** A laptop in 3D: the lid hinged back a little, the base lying flat toward the viewer. */
function laptopParts(s: Settings, shot: Shot, flat: HTMLCanvasElement, tw: number, th: number, pad: number, w: number, h: number, lid: Slab, k: number): Part[] {
  const g = laptopGeom(w, shot)
  const hingeY = h / 2 - g.lh // y up, relative to the device centre
  const lidQuad = { x: -g.lw / 2, y: -h / 2, w: g.lw, h: g.lh }
  const uv: [number, number, number, number] = [
    (pad + (w - g.lw) / 2) / tw, pad / th,
    (pad + (w + g.lw) / 2) / tw, (pad + g.lh) / th,
  ]
  const bd = baseDepth(g.lh)
  const bw = g.lw // a real laptop's base is exactly as wide as its lid
  const bt = w * 0.022 * Math.max(s.thickness, 0.2)
  const deck = document.createElement('canvas')
  deck.width = Math.ceil(bw * k)
  deck.height = Math.ceil(bd * k)
  const dc = deck.getContext('2d')!
  dc.setTransform(k, 0, 0, k, 0, 0)
  drawLaptopDeck(dc, s, bw, bd)
  // base: rotate its face to point up, then put its back edge at the hinge and its top surface at hinge height
  const baseM = affine.then(affine.translate(0, hingeY - bt / 2, bd / 2 - lid.t / 2), affine.rotX(-90))
  return [
    { tex: deck, uv: [0, 0, 1, 1], quad: { x: -bw / 2, y: -bd / 2, w: bw, h: bd }, slab: { x: -bw / 2, y: -bd / 2, w: bw, h: bd, r: bw * 0.025, t: bt }, edge: s.frameColor, m: baseM },
    { tex: flat, uv, quad: lidQuad, slab: lid, edge: s.frameColor, m: affine.rotX(-LID_LEAN, hingeY, 0) },
  ]
}

/** Draws the device flat, then turns it in 3D and drops the shadow from the projected shape. */
function drawDevice3D(ctx: Ctx, s: Settings, shot: Shot, idx: number, cx: number, cy: number, h: number, rot: number, k: number) {
  const w = h * deviceAspect(shot)
  const pad = Math.max(w, h) * 0.06
  const tw = w + pad * 2, th = h + pad * 2
  const flat = document.createElement('canvas')
  flat.width = Math.ceil(tw * k)
  flat.height = Math.ceil(th * k)
  const fc = flat.getContext('2d')!
  fc.setTransform(k, 0, 0, k, 0, 0)
  drawDevice(fc, { ...s, shadow: 0 }, shot, idx, tw / 2, th / 2, h, 0, k)

  const slab = slabFor(s, shot, w, h)
  const thick = { ...slab, t: slab.t * s.thickness }
  const parts: Part[] =
    shot.device === 'laptop'
      ? laptopParts(s, shot, flat, tw, th, pad, w, h, thick, k)
      : [{ tex: flat, uv: [0, 0, 1, 1], quad: { x: -tw / 2, y: -th / 2, w: tw, h: th }, slab: thick, edge: s.frameColor }]
  const a = poseFor(shot, s.tilt, s.turn, rot)
  const out = project3D({ parts, ...a, depth: s.depth, k, metal: s.finish === 'metal' ? 1 : 0 })
  if (!out) {
    drawDevice(ctx, s, shot, idx, cx, cy, h, rot, k)
    return
  }
  ctx.save()
  if (s.shadow > 0) {
    const size = Math.max(w, h) * 0.6
    ctx.shadowColor = `rgba(0,0,0,${0.18 + 0.32 * s.shadow})`
    ctx.shadowBlur = size * 0.08 * s.shadow * k
    ctx.shadowOffsetY = size * 0.035 * s.shadow * k
  }
  ctx.drawImage(out.canvas, cx - out.size / 2, cy - out.size / 2, out.size, out.size)
  ctx.restore()
}

interface Placed { i: number; x: number; y: number; w: number; h: number; rot: number }

/** Lays the screens out in relative units. Bigger devices are drawn first so smaller ones sit in front. */
function arrange(s: Settings, shots: Shot[]): Placed[] {
  const n = slotCount(s.layout)
  const size = (i: number, f = 1) => {
    const u = unitSize(shots[i])
    return { w: u.w * f, h: u.h * f }
  }
  const items: Placed[] = []
  if (n === 1) {
    items.push({ i: 0, x: 0, y: 0, ...size(0), rot: s.rotate })
  } else if (n === 2) {
    const a = size(0), b = size(1)
    const sep = ((a.w + b.w) / 2) * 1.12 * s.spacing
    const same = a.h === b.h
    const maxH = Math.max(a.h, b.h)
    items.push({ i: 0, x: -sep / 2, y: same ? a.h * 0.04 : (maxH - a.h) / 2, ...a, rot: s.rotate })
    items.push({ i: 1, x: sep / 2, y: same ? -b.h * 0.04 : (maxH - b.h) / 2, ...b, rot: s.rotate })
  } else {
    const c = size(0), l = size(1, 0.88), r = size(2, 0.88)
    const same = shots[0].device === shots[1].device && shots[0].device === shots[2].device &&
      shots[0].orientation === shots[1].orientation && shots[0].orientation === shots[2].orientation
    const maxH = Math.max(c.h, l.h, r.h)
    const dl = ((c.w + l.w) / 2) * 0.85 * s.spacing
    const dr = ((c.w + r.w) / 2) * 0.85 * s.spacing
    const yOf = (h: number) => (same ? c.h * 0.03 : (maxH - h) / 2)
    items.push({ i: 1, x: -dl, y: yOf(l.h), ...l, rot: -s.rotate })
    items.push({ i: 2, x: dr, y: yOf(r.h), ...r, rot: s.rotate })
    items.push({ i: 0, x: 0, y: same ? 0 : (maxH - c.h) / 2, ...c, rot: 0 })
  }
  return items
    .map((it, order) => ({ it, order }))
    .sort((p, q) => q.it.w * q.it.h - p.it.w * p.it.h || p.order - q.order)
    .map((p) => p.it)
}

function bounds(items: Placed[]) {
  const x0 = Math.min(...items.map((it) => it.x - it.w / 2))
  const x1 = Math.max(...items.map((it) => it.x + it.w / 2))
  const y0 = Math.min(...items.map((it) => it.y - it.h / 2))
  const y1 = Math.max(...items.map((it) => it.y + it.h / 2))
  return { x0, y0, w: x1 - x0, h: y1 - y0 }
}

/** Width / height of the whole arrangement. */
export function arrangementAspect(s: Settings, shots: Shot[]) {
  const b = bounds(arrange(s, shots))
  return b.w / b.h
}

/** 3D: the devices lie side by side in their own plane and the whole group turns together. */
function drawDevices3D(ctx: Ctx, s: Settings, shots: Shot[], k: number) {
  const W = s.width, H = s.height
  const items = arrange(s, shots).map((it) => ({ ...it, rot: s.rotate }))
  const R = rotation(s.tilt, s.turn, s.rotate)
  // group plane is unrotated by spin: spin is applied per device around its own face, so undo it for positions
  const G = rotation(s.tilt, s.turn, 0)
  const proj = (M: number[], x: number, y: number, z = 0) => ({
    x: M[0] * x - M[1] * y + M[2] * z,
    y: -(M[3] * x - M[4] * y + M[5] * z),
    z: M[6] * x - M[7] * y + M[8] * z,
  })
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  const placed = items.map((it) => {
    const c = proj(G, it.x, it.y)
    const pts: [number, number, number][] = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]].map(([dx, dy]) => [(dx * it.w) / 2, (dy * it.h) / 2, 0])
    if (shots[it.i].device === 'laptop') {
      const g = laptopGeom(it.w, shots[it.i])
      const yb = -it.h / 2 + g.lh, bd = baseDepth(g.lh)
      pts.push([-it.w / 2, yb, bd], [it.w / 2, yb, bd])
    }
    const pose = poseFor(shots[it.i], s.tilt, s.turn, s.rotate)
    const Ri = shots[it.i].device === 'laptop' ? rotation(pose.tilt, pose.turn, pose.spin) : R
    for (const [px, py, pz] of pts) {
      const q = proj(Ri, px, py, pz)
      x0 = Math.min(x0, c.x + q.x); x1 = Math.max(x1, c.x + q.x)
      y0 = Math.min(y0, c.y + q.y); y1 = Math.max(y1, c.y + q.y)
    }
    return { it, c }
  })
  const f = Math.min((W * 0.86) / (x1 - x0), (H * 0.84) / (y1 - y0)) * s.scale
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2
  const cx = W / 2 + (s.offsetX / 100) * W
  const cy = H / 2 + (s.offsetY / 100) * H
  placed.sort((a, b) => a.c.z - b.c.z)
  for (const { it, c } of placed) {
    drawDevice3D(ctx, s, shots[it.i], it.i, cx + (c.x - mx) * f, cy + (c.y - my) * f, it.h * f, s.rotate, k)
  }
}

function drawDevices(ctx: Ctx, s: Settings, shots: Shot[], k: number) {
  if (s.tilt !== 0 || s.turn !== 0) return drawDevices3D(ctx, s, shots, k)
  const W = s.width, H = s.height
  const items = arrange(s, shots)
  const b = bounds(items)
  const f = Math.min((W * 0.86) / b.w, (H * 0.84) / b.h) * s.scale
  const mx = b.x0 + b.w / 2, my = b.y0 + b.h / 2
  const cx = W / 2 + (s.offsetX / 100) * W
  const cy = H / 2 + (s.offsetY / 100) * H
  for (const it of items) {
    drawDevice(ctx, s, shots[it.i], it.i, cx + (it.x - mx) * f, cy + (it.y - my) * f, it.h * f, it.rot, k)
  }
}

/** Draws the full mockup. `k` is the output multiplier (1 = preview size). */
export function render(ctx: Ctx, s: Settings, shots: Shot[], bgImg: HTMLImageElement | null, k = 1) {
  ctx.save()
  ctx.setTransform(k, 0, 0, k, 0, 0)
  ctx.clearRect(0, 0, s.width, s.height)
  drawBg(ctx, s, bgImg, s.width, s.height)
  drawDevices(ctx, s, shots, k)
  ctx.restore()
}

/** Crops a canvas to its non-transparent pixels, keeping `pad` px around them. */
export function trimCanvas(src: HTMLCanvasElement, pad: number): HTMLCanvasElement {
  const ctx = src.getContext('2d')!
  const { width: w, height: h } = src
  const data = ctx.getImageData(0, 0, w, h).data
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  if (x1 < 0) return src
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad)
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad)
  const out = document.createElement('canvas')
  out.width = x1 - x0 + 1
  out.height = y1 - y0 + 1
  out.getContext('2d')!.drawImage(src, x0, y0, out.width, out.height, 0, 0, out.width, out.height)
  return out
}
