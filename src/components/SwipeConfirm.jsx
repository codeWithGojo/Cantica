import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { Arrow } from './motion'

// Swipe-to-confirm (idea from Cue's "swipe to join", rebuilt).
// Works by dragging the knob, clicking or tapping the knob (screen readers, voice control),
// or pressing Enter / Space on it.
export default function SwipeConfirm({ label, busy, onConfirm }) {
  const track = useRef(null)
  const dragged = useRef(false)
  const x = useMotionValue(0)
  const [max, setMax] = useState(0)
  const fill = useTransform(x, (v) => v + 56)
  const textOpacity = useTransform(x, [0, Math.max(max * 0.6, 1)], [1, 0])

  const measure = () => {
    const w = track.current?.offsetWidth || 0
    const m = Math.max(0, w - 60)
    setMax(m)
    return m
  }

  useLayoutEffect(() => {
    measure()
    if (!('ResizeObserver' in window) || !track.current) return
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    return () => ro.disconnect()
  }, [])

  const finish = () => {
    if (busy) return
    animate(x, max || measure(), { type: 'spring', stiffness: 500, damping: 40 })
    onConfirm()
  }

  const release = () => {
    const m = max || measure()
    if (x.get() > m * 0.85) finish()
    else animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 })
    // Let the click that follows a drag know it was a drag.
    setTimeout(() => (dragged.current = false), 0)
  }

  return (
    <div className={`swipe ${busy ? 'is-busy' : ''}`} ref={track}>
      <motion.span className="swipe-fill" style={{ width: fill }} aria-hidden="true" />
      <motion.span className="swipe-text" style={{ opacity: textOpacity }} aria-hidden="true">
        {busy ? 'Placing order…' : label}
      </motion.span>
      <motion.button
        type="button"
        className="swipe-knob"
        drag={busy ? false : 'x'}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0.02}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true
          measure()
        }}
        onDragEnd={release}
        onClick={() => {
          if (!dragged.current) finish()
        }}
        style={{ x }}
        whileTap={{ scale: 0.94 }}
        aria-label={busy ? 'Placing order' : label.replace('Swipe to place', 'Place')}
        aria-busy={busy}
        data-cursor="drag"
      >
        {busy ? <span className="spinner" /> : <Arrow />}
      </motion.button>
    </div>
  )
}
