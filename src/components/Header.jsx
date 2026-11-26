import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion'
import { useStore, THEMES } from '../context/Store'
import { RollText, spring, ease } from './motion'
import useDialog from './useDialog'

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/studio', label: 'Studio' },
  { to: '/story', label: 'Story' },
  { to: '/contact', label: 'Contact' },
]

export function ThemeSwitch() {
  const { theme, setTheme } = useStore()
  return (
    <div className="theme-switch" role="radiogroup" aria-label="Colour theme">
      {THEMES.map((t) => (
        <motion.button
          key={t.id}
          role="radio"
          aria-checked={theme === t.id}
          aria-label={`${t.label} theme (${t.font})`}
          title={`${t.label} · ${t.font}`}
          className={`theme-dot ${theme === t.id ? 'is-active' : ''}`}
          style={{ '--dot': t.swatch }}
          data-label={t.label}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          transition={spring}
          data-cursor="hover"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            setTheme(t.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
          }}
        >
          {theme === t.id && <motion.span layoutId="theme-ring" className="theme-ring" transition={spring} />}
        </motion.button>
      ))}
    </div>
  )
}

export function CurrencySwitch({ compact }) {
  const { currency, setCurrency } = useStore()
  return (
    <div className={`currency-switch ${compact ? 'is-compact' : ''}`} role="radiogroup" aria-label="Currency">
      {['USD', 'NGN'].map((c) => (
        <button key={c} role="radio" aria-checked={currency === c} className={currency === c ? 'is-active' : ''} onClick={() => setCurrency(c)} data-cursor="hover">
          {currency === c && <motion.span layoutId={compact ? 'cur-pill-c' : 'cur-pill'} className="currency-pill" transition={spring} />}
          <span>{c === 'USD' ? '$ USD' : '₦ NGN'}</span>
        </button>
      ))}
    </div>
  )
}

export default function Header() {
  const { count, setBagOpen, bagOpen } = useStore()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const [hoverNav, setHoverNav] = useState(null)
  const [focusInside, setFocusInside] = useState(false)
  const location = useLocation()

  // Hide on scroll down; show again once the visitor has scrolled up ~24px in total.
  // Smooth scrolling sends many tiny deltas, so we measure from the lowest point reached.
  const lowest = useRef(0)
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 24)
    if (menu || bagOpen || focusInside || y < 140) {
      lowest.current = y
      return setHidden(false)
    }
    if (y > prev) {
      lowest.current = y
      setHidden(true)
    } else if (lowest.current - y > 24) {
      setHidden(false)
    }
  })

  useEffect(() => {
    setMenu(false)
    setHidden(false)
  }, [location.pathname])

  const menuRef = useRef(null)
  useDialog(menu, () => setMenu(false), menuRef)

  return (
    <>
      <motion.header
        className={`site-header ${scrolled ? 'is-scrolled' : ''} ${location.pathname === '/' ? 'on-home' : ''}`}
        initial={false}
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.35, ease }}
        onFocusCapture={() => { setFocusInside(true); setHidden(false) }}
        onBlurCapture={() => setFocusInside(false)}
      >
        <Link to="/" className="logo" aria-label="Cantica home" data-cursor="hover">
          <motion.span whileHover={{ letterSpacing: '0.08em' }} transition={spring}>CANTICA</motion.span>
          <i aria-hidden="true">●</i>
        </Link>

        <nav className="nav-desktop" aria-label="Main" onPointerLeave={() => setHoverNav(null)}>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className="nav-link"
              data-cursor="hover"
              onPointerEnter={() => setHoverNav(n.to)}
              onFocus={() => setHoverNav(n.to)}
              onBlur={() => setHoverNav(null)}
            >
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-active" className="nav-active" transition={spring} />}
                  {hoverNav === n.to && !isActive && <motion.span layoutId="nav-hover" className="nav-hover" transition={spring} />}
                  <span className="nav-label"><RollText>{n.label}</RollText></span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <div className="hide-sm"><CurrencySwitch /></div>
          <div className="hide-sm"><ThemeSwitch /></div>
          <motion.button
            className="bag-button"
            onClick={() => setBagOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={spring}
            aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
            data-cursor="hover"
          >
            <span>Bag</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.b key={count} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={spring}>
                {count}
              </motion.b>
            </AnimatePresence>
          </motion.button>
          <button className={`menu-button ${menu ? 'is-open' : ''}`} onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? 'Close menu' : 'Open menu'}>
            <span /><span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
            initial={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 36px) 36px)', transition: { duration: 0.6, ease } }}
            exit={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)', transition: { duration: 0.45, ease } }}
          >
            <nav aria-label="Mobile">
              {NAV.map((n, i) => (
                <motion.div key={n.to} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { delay: 0.15 + i * 0.05, duration: 0.4, ease } }}>
                  <NavLink to={n.to} end={n.to === '/'} className="mobile-link">
                    <small>0{i + 1}</small>{n.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            <motion.div className="mobile-menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.4 } }}>
              <div><small>Currency</small><CurrencySwitch compact /></div>
              <div><small>Theme</small><ThemeSwitch /></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
