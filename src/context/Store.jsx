import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { bySlug } from '../data/products'

const StoreContext = createContext(null)

export const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}
export const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable: state still works for this visit */
  }
}

export const THEMES = [
  { id: 'black', label: 'Black', swatch: '#0b0909', font: 'Unbounded + Space Grotesk', fonts: 'family=Unbounded:wght@500;700;800;900&family=Space+Grotesk:wght@400;500;600;700' },
  { id: 'pink', label: 'Pink', swatch: '#f4b6c9', font: 'Fraunces + Sora', fonts: 'family=Fraunces:ital,opsz,wght@0,9..144,400..800;1,9..144,400..700&family=Sora:wght@300..800' },
  { id: 'white', label: 'White', swatch: '#f4f3f0', font: 'Sora + Inter', fonts: 'family=Sora:wght@300..800&family=Inter:wght@400;500;600;700' },
]

// Load only the active theme's fonts (index.html does the same before first paint).
export function loadThemeFonts(id) {
  const t = THEMES.find((x) => x.id === id)
  if (!t || document.getElementById(`fonts-${id}`)) return
  const link = document.createElement('link')
  link.id = `fonts-${id}`
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?${t.fonts}&display=swap`
  document.head.appendChild(link)
}

export const FALLBACK_RATE = { value: 1367, live: false, date: '2026-11-26' } // NGN per USD, checked via open.er-api.com

// Nigerian visitors (by time zone or locale) start in naira.
function defaultCurrency() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    const langs = navigator.languages || [navigator.language]
    if (tz === 'Africa/Lagos' || langs.some((l) => /-NG$/i.test(l))) return 'NGN'
  } catch {
    /* ignore */
  }
  return 'USD'
}

export function StoreProvider({ children }) {
  const [theme, setThemeState] = useState(() => read('cantica.theme', 'black'))
  const [currency, setCurrency] = useState(() => read('cantica.currency', null) || defaultCurrency())
  const [rate, setRate] = useState(FALLBACK_RATE)
  const [bag, setBag] = useState(() => read('cantica.bag', []))
  const [saved, setSaved] = useState(() => read('cantica.saved', []))
  const [bagOpen, setBagOpen] = useState(false)
  const [drawerTab, setDrawerTab] = useState('bag')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    loadThemeFonts(theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = THEMES.find((t) => t.id === theme)?.swatch || '#0b0909'
    write('cantica.theme', theme)
  }, [theme])
  useEffect(() => write('cantica.bag', bag), [bag])
  useEffect(() => write('cantica.saved', saved), [saved])

  const chooseCurrency = useCallback((c) => {
    setCurrency(c)
    write('cantica.currency', c)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetch('https://open.er-api.com/v6/latest/USD')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (!cancelled && d?.rates?.NGN) setRate({ value: d.rates.NGN, live: true, date: d.time_last_update_utc })
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Theme change with a circular reveal where the View Transitions API exists.
  const setTheme = useCallback((next, origin) => {
    if (next === theme) return
    loadThemeFonts(next)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) return setThemeState(next)
    if (origin) {
      document.documentElement.style.setProperty('--vt-x', `${origin.x}px`)
      document.documentElement.style.setProperty('--vt-y', `${origin.y}px`)
    }
    document.startViewTransition(() => {
      document.documentElement.dataset.theme = next
      setThemeState(next)
    })
  }, [theme])

  const notify = useCallback((message) => setToast({ message, id: Date.now() }), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3400)
    return () => clearTimeout(t)
  }, [toast])

  // Money: convert each unit price first, then add the converted parts,
  // so naira totals always equal the sum of the lines shown.
  const conv = useCallback(
    (usd) => (currency === 'NGN' ? Math.round((usd * rate.value) / 50) * 50 : usd),
    [currency, rate.value]
  )
  const fmt = useCallback(
    (n) =>
      currency === 'NGN'
        ? '₦' + Math.round(n).toLocaleString('en-NG')
        : '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }),
    [currency]
  )
  const format = useCallback((usd) => fmt(conv(usd)), [fmt, conv])
  const sum = useCallback((parts) => parts.reduce((n, [usd, qty = 1]) => n + conv(usd) * qty, 0), [conv])

  const addToBag = useCallback(
    (slug, { size, colour, qty = 1 } = {}, silent = false) => {
      const p = bySlug(slug)
      if (!p) return false
      const s = size || 'One size'
      const c = colour || p.colours[0].name
      if (p.soldOut.includes(s)) {
        notify(`${p.name} in ${s} is sold out`)
        return false
      }
      const key = `${slug}|${s}|${c}`
      let capped = false
      setBag((b) => {
        const found = b.find((i) => i.key === key)
        if (found) {
          if (found.qty >= 9) capped = true
          return b.map((i) => (i.key === key ? { ...i, qty: Math.min(9, i.qty + qty) } : i))
        }
        return [...b, { key, slug, size: s, colour: c, qty }]
      })
      if (!silent) notify(capped ? `You already have the maximum of 9 of ${p.name}` : `Added ${p.name} · ${c} · ${s}`)
      return true
    },
    [notify]
  )
  const setQty = useCallback(
    (key, qty) => {
      if (qty > 9) return notify('Maximum 9 of each piece per order')
      setBag((b) => (qty <= 0 ? b.filter((i) => i.key !== key) : b.map((i) => (i.key === key ? { ...i, qty } : i))))
    },
    [notify]
  )
  const clearBag = useCallback(() => setBag([]), [])

  const isSaved = useCallback((slug) => saved.includes(slug), [saved])
  const toggleSaved = useCallback(
    (slug) => {
      const p = bySlug(slug)
      setSaved((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]))
      notify(saved.includes(slug) ? `Removed ${p?.name} from saved` : `Saved ${p?.name}. Find it in your bag under Saved.`)
    },
    [saved, notify]
  )

  const lines = useMemo(() => bag.map((i) => ({ ...i, product: bySlug(i.slug) })).filter((i) => i.product), [bag])
  const count = lines.reduce((n, i) => n + i.qty, 0)
  const subtotal = sum(lines.map((l) => [l.product.price, l.qty]))

  const value = {
    theme, setTheme, currency, setCurrency: chooseCurrency, rate,
    conv, fmt, format, sum,
    bag: lines, count, subtotal, addToBag, setQty, clearBag,
    saved, isSaved, toggleSaved,
    bagOpen, setBagOpen, drawerTab, setDrawerTab,
    toast, notify,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
