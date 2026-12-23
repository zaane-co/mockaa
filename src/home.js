const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

// reveal on scroll
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return
      const el = e.target
      const sibs = $$(':scope > .rv', el.parentElement)
      el.style.transitionDelay = `${Math.min(Math.max(0, sibs.indexOf(el)), 6) * 60}ms`
      el.classList.add('in')
      io.unobserve(el)
    }),
  { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
)
$$('.rv').forEach((el) => io.observe(el))

// dithered halftone canvases (ordered Bayer dither of a moving field)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
const fields = {
  hero: (x, y, t) => 0.5 + 0.5 * Math.sin(x * 3.1 + t * 0.6) * Math.cos(y * 2.3 - t * 0.4) - 0.35 * y + 0.25 * x,
  dots: (x, y, t) => 0.35 + 0.3 * Math.sin((x + y) * 4 + t * 0.7) + 0.2 * Math.cos(x * 7 - t * 0.5),
  cta: (x, y, t) => {
    const dx = x - 0.5, dy = y - 0.55
    return Math.sqrt(dx * dx * 1.2 + dy * dy * 2.4) * 1.5 - 0.3 + 0.12 * Math.sin(x * 9 + t)
  },
}
function dither(cv) {
  const ctx = cv.getContext('2d')
  const f = fields[cv.dataset.dither] || fields.hero
  const cell = cv.dataset.dither === 'dots' ? 7 : 6
  let w = 0, h = 0, visible = false, raf = 0, t0 = performance.now()
  const size = () => {
    const r = cv.getBoundingClientRect()
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height))
    cv.width = w * dpr; cv.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  const draw = (now) => {
    const t = (now - t0) / 1000
    ctx.fillStyle = '#111214'; ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = cv.dataset.dither === 'hero' ? '#f4f4f6' : '#5a5d63'
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell)
    const s = cell - 1.6
    for (let j = 0; j < rows; j++) {
      const y = j / rows
      for (let i = 0; i < cols; i++) {
        const v = f(i / cols, y, t)
        if (v > BAYER[(j & 3) * 4 + (i & 3)]) ctx.fillRect(i * cell, j * cell, s, s)
      }
    }
  }
  const loop = (now) => { draw(now); if (visible && !reduced) raf = setTimeout(() => requestAnimationFrame(loop), 70) }
  size(); draw(t0)
  new ResizeObserver(() => { size(); draw(performance.now()) }).observe(cv)
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    clearTimeout(raf)
    if (visible && !reduced) requestAnimationFrame(loop)
  }).observe(cv)
}
$$('canvas[data-dither]').forEach(dither)

// hero: cycle angle preset, flip a toggle, nudge sliders
const cyc = $('[data-cycle]')
if (cyc && !reduced) {
  const names = cyc.dataset.cycle.split('|')
  const chips = $$('.presets span')
  const sliders = $$('.sliders b')
  const vals = [[62, 40, 50], [48, 72, 56], [70, 24, 44], [55, 50, 62]]
  let n = 0
  setInterval(() => {
    n = (n + 1) % names.length
    cyc.style.opacity = 0
    setTimeout(() => { cyc.textContent = names[n]; cyc.style.opacity = 1 }, 220)
    chips.forEach((c) => c.classList.toggle('on', c.textContent === names[n]))
    sliders.forEach((s, i) => s.style.setProperty('--v', vals[n][i] + '%'))
    const t2 = $('.t2 small'); if (t2) t2.textContent = names[n]
  }, 2600)
  const flip = $('[data-flip]')
  if (flip) setInterval(() => flip.classList.toggle('on'), 3400)
}

// capture progress bars
const cap = $('[data-capture]')
if (cap) {
  const bars = $$('b[data-w]', cap)
  const run = () => {
    bars.forEach((b) => { b.style.transition = 'none'; b.style.width = '0' })
    requestAnimationFrame(() => requestAnimationFrame(() => bars.forEach((b, i) => {
      b.style.transition = ''
      setTimeout(() => (b.style.width = b.dataset.w + '%'), i * 250)
    })))
  }
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return
    run(); if (!reduced) setInterval(run, 5000); o.disconnect()
  }, { threshold: 0.4 }).observe(cap)
}

// dark board bars/progress fill when visible
$$('.dk-board, .bars').forEach((el) => io.observe(el))
$$('.dk-board, .bars').forEach((el) => el.classList.contains('rv') || new IntersectionObserver(([e], o) => { if (e.isIntersecting) { el.classList.add('in'); o.disconnect() } }, { threshold: 0.3 }).observe(el))

// use case tabs
const UC = [
  { k: 'App launch', t: 'Show your app on the phones people own.', p: 'Put the same screen on an iPhone, a Galaxy and a Pixel, at one angle, and export them together for your launch page.', l: ['Three devices in one shot', 'One angle for all of them', 'Transparent PNG for your site'], h: 'Launch set', c: '3 devices', tiles: [['Device 1', 'iPhone 17 Pro'], ['Device 2', 'Galaxy S25'], ['Device 3', 'Pixel 10 Pro']], rows: [['launch-hero.png', 'Ready'], ['launch-hero@3x.png', 'Exporting'], ['press-kit.jpg', 'Queued']], bars: [40, 52, 46, 64, 58, 72, 66, 92] },
  { k: 'Client work', t: 'Present a site the way clients will see it.', p: 'Drop in desktop, tablet and phone screenshots, or capture the live site in the Mac app, and show all three in one frame.', l: ['Phone, tablet and laptop together', 'Live capture in the Mac app', 'Saved style per client'], h: 'Client site', c: '3 devices', tiles: [['Laptop', 'MacBook Air 15"'], ['Tablet', 'iPad Pro 13"'], ['Phone', 'iPhone 17 Pro']], rows: [['homepage-desk.png', 'Ready'], ['pricing-tablet.png', 'Ready'], ['checkout-phone.png', 'Exporting']], bars: [60, 44, 70, 52, 80, 62, 74, 88] },
  { k: 'Store listings', t: 'Store screenshots without a design tool.', p: 'Pick the device the store asks for, keep it straight on with the Front preset and export at 3x for sharp listings.', l: ['Front preset for clean frames', 'Up to 3x export', 'Android and iPhone devices'], h: 'Store set', c: '1 device', tiles: [['Device', 'iPhone 17 Pro Max'], ['Angle', 'Front'], ['Scale', '3x PNG']], rows: [['store-1.png', 'Ready'], ['store-2.png', 'Ready'], ['store-3.png', 'Exporting']], bars: [30, 38, 46, 54, 62, 70, 78, 96] },
  { k: 'Social posts', t: 'Launch posts that stop the scroll.', p: 'Tilt the device with Hero or Float, drop a JPG for social or copy it straight to your clipboard.', l: ['Hero, Float and Dramatic presets', 'Copy to clipboard', 'JPG or transparent PNG'], h: 'Post set', c: '2 devices', tiles: [['Device 1', 'Galaxy S25 Ultra'], ['Device 2', 'Galaxy Watch8 Classic'], ['Angle', 'Float']], rows: [['launch-post.jpg', 'Copied'], ['story.png', 'Ready'], ['thread-cover.png', 'Queued']], bars: [70, 50, 64, 44, 76, 58, 82, 90] },
]
const ucL = $('.uc-l')
$$('[data-uc]').forEach((b) => b.addEventListener('click', () => {
  const d = UC[+b.dataset.uc]
  $$('[data-uc]').forEach((x) => x.classList.toggle('on', x === b))
  $('[data-uc-k]').textContent = d.k
  $('[data-uc-t]').textContent = d.t
  $('[data-uc-p]').textContent = d.p
  $$('[data-uc-l] span').forEach((s, i) => (s.textContent = d.l[i]))
  $('[data-uc-h]').textContent = d.h
  $('[data-uc-c]').textContent = d.c
  $$('[data-uc-tiles] div').forEach((t, i) => { t.querySelector('small').textContent = d.tiles[i][0]; t.querySelector('b').textContent = d.tiles[i][1] })
  $$('[data-uc-rows] p').forEach((r, i) => (r.innerHTML = `${d.rows[i][0]}<span>${d.rows[i][1]}</span>`))
  $$('.pc-bars i').forEach((bar, i) => bar.style.setProperty('--h', d.bars[i] + '%'))
  ucL.classList.remove('swap'); void ucL.offsetWidth; ucL.classList.add('swap')
}))

// count up
const cio = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return
  const el = e.target, to = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || ''
  cio.unobserve(el)
  if (reduced || to === 0) { el.textContent = pre + to + suf; return }
  const t0 = performance.now(), dur = 1600
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)))
    el.textContent = pre + v + suf
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}), { threshold: 0.5 })
$$('[data-count]').forEach((el) => cio.observe(el))

// faq: one open at a time
const ds = $$('.faq-r details')
ds.forEach((d) => d.addEventListener('toggle', () => d.open && ds.forEach((o) => o !== d && (o.open = false))))

// hero word swap
const sw = $('.swap-word')
if (sw && !reduced) {
  const words = sw.dataset.words.split('|'), span = sw.firstElementChild
  let k = 0
  setInterval(() => {
    k = (k + 1) % words.length
    sw.classList.add('out'); sw.style.setProperty('--u', 0)
    setTimeout(() => {
      span.textContent = words[k]
      sw.classList.remove('out'); sw.classList.add('pre')
      void sw.offsetWidth
      sw.classList.remove('pre'); sw.style.setProperty('--u', 1)
    }, 450)
  }, 2200)
}
