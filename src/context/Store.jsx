import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { bySlug } from '../data/products'

const StoreContext = createContext(null)

const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable: state still works for this visit */
  }
}

export const THEMES = [
  { id: 'black', label: 'Black', swatch: '#0b0909', font: 'Unbounded + Space Grotesk' },
  { id: 'pink', label: 'Pink', swatch: '#f4b6c9', font: 'Fraunces + Sora' },
  { id: 'white', label: 'White', swatch: '#f4f3f0', font: 'Sora + Inter' },
]

const FALLBACK_RATE = 1367 // NGN per USD, checked 26 Nov 2026 via open.er-api.com

export function StoreProvider({ children }) {
  const [theme, setThemeState] = useState(() => read('cantica.theme', 'black'))
  const [currency, setCurrency] = useState(() => read('cantica.currency', 'USD'))
  const [rate, setRate] = useState({ value: FALLBACK_RATE, live: false, date: null })
  const [bag, setBag] = useState(() => read('cantica.bag', []))
  const [bagOpen, setBagOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = THEMES.find((t) => t.id === theme)?.swatch || '#0b0909'
    write('cantica.theme', theme)
  }, [theme])
  useEffect(() => write('cantica.currency', currency), [currency])
  useEffect(() => write('cantica.bag', bag), [bag])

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

  const notify = useCallback((message) => {
    setToast({ message, id: Date.now() })
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const format = useCallback(
    (usd) => {
      if (currency === 'NGN') {
        const n = Math.round((usd * rate.value) / 50) * 50
        return '₦' + n.toLocaleString('en-NG')
      }
      return '$' + usd.toLocaleString('en-US', { minimumFractionDigits: usd % 1 ? 2 : 0, maximumFractionDigits: 2 })
    },
    [currency, rate.value]
  )

  const addToBag = useCallback(
    (slug, { size, colour, qty = 1 } = {}, silent = false) => {
      const p = bySlug(slug)
      if (!p) return
      const key = `${slug}|${size || 'One size'}|${colour || p.colours[0].name}`
      setBag((b) => {
        const found = b.find((i) => i.key === key)
        if (found) return b.map((i) => (i.key === key ? { ...i, qty: Math.min(9, i.qty + qty) } : i))
        return [...b, { key, slug, size: size || 'One size', colour: colour || p.colours[0].name, qty }]
      })
      if (!silent) notify(`${p.name} added to your bag`)
    },
    [notify]
  )
  const setQty = useCallback((key, qty) => {
    setBag((b) => (qty <= 0 ? b.filter((i) => i.key !== key) : b.map((i) => (i.key === key ? { ...i, qty: Math.min(9, qty) } : i))))
  }, [])
  const clearBag = useCallback(() => setBag([]), [])

  const lines = useMemo(() => bag.map((i) => ({ ...i, product: bySlug(i.slug) })).filter((i) => i.product), [bag])
  const count = lines.reduce((n, i) => n + i.qty, 0)
  const subtotal = lines.reduce((n, i) => n + i.qty * i.product.price, 0)

  const value = {
    theme, setTheme, currency, setCurrency, rate, format,
    bag: lines, count, subtotal, addToBag, setQty, clearBag, bagOpen, setBagOpen,
    toast, notify,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
