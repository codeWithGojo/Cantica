import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion'

const LABELS = { view: 'View', drag: 'Drag', zoom: 'Zoom', style: 'Style', shop: 'Shop', play: 'Tap' }

// Custom cursor: a precise dot plus a spring-lagged ring that morphs per element.
// Elements opt in with data-cursor="hover|view|drag|zoom|style|shop|play|text".
export default function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState('default')
  const [down, setDown] = useState(false)
  const [visible, setVisible] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 })
  const ry = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return
    setEnabled(true)
    document.documentElement.classList.add('has-cursor')
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const el = e.target.closest?.('[data-cursor], a, button, input, textarea, select, label')
      if (!el) return setMode('default')
      const m = el.dataset?.cursor
      if (m) return setMode(m)
      if (el.matches('input, textarea, select')) return setMode('text')
      setMode('hover')
    }
    const leave = () => setVisible(false)
    const d = () => setDown(true)
    const u = () => setDown(false)
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', d)
    window.addEventListener('pointerup', u)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', d)
      window.removeEventListener('pointerup', u)
    }
  }, [x, y])

  if (!enabled) return null
  const label = LABELS[mode]
  const size = label ? 84 : mode === 'hover' ? 54 : mode === 'text' ? 6 : 34

  return (
    <div className={`cursor ${visible ? 'is-visible' : ''}`} aria-hidden="true">
      <motion.div className="cursor-pos" style={{ x, y }} animate={{ scale: label || mode === 'text' ? 0 : down ? 0.6 : 1 }}>
        <div className="cursor-dot" />
      </motion.div>
      <motion.div className="cursor-pos" style={{ x: rx, y: ry }} animate={{ scale: down ? 0.85 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 40 }}>
        <motion.div
          className={`cursor-ring mode-${mode}`}
          animate={{ width: size, height: mode === 'text' ? 26 : size }}
          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
        >
          <AnimatePresence mode="wait">
            {label && (
              <motion.span key={label} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.18 }}>
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  )
}
