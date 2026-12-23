const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

// theme
const KEY = 'mockaa-theme'
const sysDark = matchMedia('(prefers-color-scheme: dark)')
function applyTheme(choice) {
  const dark = choice === 'dark' || (choice === 'system' && sysDark.matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  $$('[data-theme-set]').forEach((b) => b.classList.toggle('on', b.dataset.themeSet === choice))
}
let themeChoice = localStorage.getItem(KEY) || 'system'
applyTheme(themeChoice)
sysDark.addEventListener('change', () => themeChoice === 'system' && applyTheme('system'))
$$('[data-theme-set]').forEach((b) =>
  b.addEventListener('click', () => {
    themeChoice = b.dataset.themeSet
    localStorage.setItem(KEY, themeChoice)
    applyTheme(themeChoice)
  }),
)

// scroll reveal with stagger among siblings
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return
      const el = e.target
      const sibs = el.parentElement ? $$(':scope > .reveal', el.parentElement) : []
      const i = Math.max(0, sibs.indexOf(el))
      el.style.transitionDelay = `${Math.min(i, 5) * 70}ms`
      el.classList.add('in')
      io.unobserve(el)
    })
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
)
$$('.reveal').forEach((el) => io.observe(el))

// hero status card: step through rows
const seq = $('[data-seq]')
if (seq) {
  const rows = $$('[data-step]', seq)
  let i = 0
  const tick = () => {
    if (i === rows.length) {
      rows.forEach((r) => r.classList.remove('active', 'done'))
      i = 0
      setTimeout(tick, 900)
      return
    }
    rows.forEach((r, n) => {
      r.classList.toggle('active', n === i)
      r.classList.toggle('done', n < i)
    })
    setTimeout(() => {
      rows[i].classList.remove('active')
      rows[i].classList.add('done')
      i++
      setTimeout(tick, i === rows.length ? 2600 : 350)
    }, 1100)
  }
  if (reduced) rows.forEach((r) => r.classList.add('done'))
  else setTimeout(tick, 700)
}

// bento check marks, one after another when in view
const checks = $('[data-checks]')
if (checks) {
  const oks = $$('.ok', checks)
  const run = () => {
    oks.forEach((o) => o.classList.remove('on'))
    oks.forEach((o, n) => setTimeout(() => o.classList.add('on'), 400 + n * 450))
  }
  new IntersectionObserver(
    (entries, obs) => {
      if (entries[0].isIntersecting) {
        run()
        if (!reduced) setInterval(run, 6000)
        obs.disconnect()
      }
    },
    { threshold: 0.4 },
  ).observe(checks)
}

// styles / exports toggle
const frame = $('.ws-frame[data-mode]')
$$('.toggle [data-mode]').forEach((b) =>
  b.addEventListener('click', () => {
    if (frame) frame.dataset.mode = b.dataset.mode
    $$('.toggle [data-mode]').forEach((x) => x.classList.toggle('on', x === b))
  }),
)

// install tabs
const DL = 'https://github.com/zaane-co/mockaa-releases/releases/latest/download/'
const actions = [
  { href: '/app', label: 'Open' },
  { href: DL + 'Mockaa-0.1.0-arm64.dmg', label: 'Download' },
  { href: DL + 'Mockaa-0.1.0-x64.dmg', label: 'Download' },
  { href: '/app', label: 'Open' },
]
const action = $('.copy[data-action]')
$$('.term-tabs [data-tab]').forEach((b) =>
  b.addEventListener('click', () => {
    const t = b.dataset.tab
    $$('.term-tabs [data-tab]').forEach((x) => {
      x.classList.toggle('on', x === b)
      x.setAttribute('aria-selected', String(x === b))
    })
    $$('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== t))
    if (action) {
      action.href = actions[t].href
      action.textContent = actions[t].label
    }
  }),
)

// faq: one open per group
$$('.fg').forEach((g) => {
  const ds = $$('details', g)
  ds.forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open) ds.forEach((o) => o !== d && (o.open = false))
    }),
  )
})
