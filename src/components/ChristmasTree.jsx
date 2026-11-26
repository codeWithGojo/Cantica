import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { read, write } from '../context/Store'

const LIGHTS = [
  [34, 54], [53, 59], [26, 75], [48, 79], [40, 40], [60, 72], [20, 86], [42, 66], [31, 30], [55, 88],
]
const BAUBLE_SPOTS = [
  [38, 47], [47, 36], [29, 64], [58, 66], [36, 82], [62, 84], [44, 58], [22, 80], [52, 50], [40, 72],
]
const COLOURS = ['#ff4d6d', '#ffd166', '#ff8fb3', '#7bdff2', '#f6f6f6', '#c77dff']
const LINES = ['Tap again to decorate', 'Dare to defy the cold', 'One more bauble?', 'Fully dressed. Like you.']

function Snow({ active }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active) return
    const c = ref.current
    const ctx = c.getContext('2d')
    let w = (c.width = innerWidth)
    let h = (c.height = innerHeight)
    const flakes = Array.from({ length: Math.min(140, Math.round(w / 9)) }, () => ({
      x: Math.random() * w, y: Math.random() * -h, r: 1 + Math.random() * 3, s: 0.6 + Math.random() * 1.6, d: Math.random() * Math.PI * 2,
    }))
    let id
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(255,255,255,.9)'
      for (const f of flakes) {
        f.y += f.s
        f.d += 0.02
        f.x += Math.sin(f.d) * 0.6
        if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w }
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      id = requestAnimationFrame(draw)
    }
    draw()
    const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight }
    addEventListener('resize', resize)
    return () => { cancelAnimationFrame(id); removeEventListener('resize', resize) }
  }, [active])
  return (
    <AnimatePresence>
      {active && <motion.canvas ref={ref} className="snow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 1.2 } }} aria-hidden="true" />}
    </AnimatePresence>
  )
}

// Only shows in the festive season (20 Nov to 6 Jan), and can be dismissed for good.
export function inSeason(d = new Date()) {
  const m = d.getMonth()
  const day = d.getDate()
  return (m === 10 && day >= 20) || m === 11 || (m === 0 && day <= 6)
}

export default function ChristmasTree() {
  const { pathname } = useLocation()
  const [dismissed, setDismissed] = useState(() => read('cantica.treeDismissed', false))
  if (dismissed || !inSeason()) return null
  // Pages with full-width buttons at the bottom of the screen hide it on phones.
  const busy = pathname === '/checkout' || pathname.startsWith('/product/') || pathname === '/studio'
  return (
    <Tree
      busy={busy}
      onDismiss={() => {
        setDismissed(true)
        write('cantica.treeDismissed', true)
      }}
    />
  )
}

function Tree({ busy, onDismiss }) {
  const [lit, setLit] = useState(false)
  const [baubles, setBaubles] = useState([])
  const [snow, setSnow] = useState(false)
  const [bubble, setBubble] = useState(null)
  const shake = useAnimationControls()
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!snow) return
    const t = setTimeout(() => setSnow(false), 7000)
    return () => clearTimeout(t)
  }, [snow])
  useEffect(() => {
    if (!bubble) return
    const t = setTimeout(() => setBubble(null), 2200)
    return () => clearTimeout(t)
  }, [bubble])

  const tap = () => {
    shake.start({ rotate: [0, -6, 5, -3, 2, 0], transition: { duration: 0.6 } })
    if (!lit) {
      setLit(true)
      if (!reduce) setSnow(true)
      setBubble(LINES[0])
      return
    }
    if (baubles.length < BAUBLE_SPOTS.length) {
      const next = [...baubles, { spot: BAUBLE_SPOTS[baubles.length], colour: COLOURS[baubles.length % COLOURS.length] }]
      setBaubles(next)
      setBubble(next.length === BAUBLE_SPOTS.length ? LINES[3] : LINES[1 + (next.length % 2)])
      if (next.length === BAUBLE_SPOTS.length && !reduce) setSnow(true)
    } else {
      setBaubles([])
      setLit(false)
      setBubble('Lights off. Tap to start again.')
    }
  }

  return (
    <>
      <Snow active={snow} />
      <div className={`xmas ${busy ? 'xmas--busy' : ''}`}>
        <button className="xmas-dismiss" onClick={onDismiss} aria-label="Hide the Christmas tree for good" title="Hide tree">✕</button>
        <AnimatePresence>
          {bubble && (
            <motion.div className="xmas-bubble" initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} role="status">
              {bubble}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          className={`xmas-tree ${lit ? 'is-lit' : ''}`}
          onClick={tap}
          animate={shake}
          whileHover={{ scale: 1.08, rotate: -3 }}
          whileTap={{ scale: 0.92 }}
          aria-label={lit ? `Add a bauble to the tree (${baubles.length} of ${BAUBLE_SPOTS.length})` : 'Light up the Christmas tree'}
          data-cursor="play"
          style={{ originY: 1 }}
        >
          <svg viewBox="0 0 80 100" aria-hidden="true">
            <path fill="#88543d" d="M35 81h10v17H35z" />
            <path fill="#214d3b" d="M40 27 8 87q32 10 64 0L40 27Z" />
            <path fill="#30674e" d="M40 18 14 68q26 9 52 0L40 18Z" />
            <path fill="#428167" d="M40 13 22 48q18 7 36 0L40 13Z" />
            <path fill="none" stroke="#f6d695" strokeWidth="2" strokeLinecap="round" d="M30 43q8 5 18 2M24 63q15 8 32 3M17 83q21 9 46 2" />
            {LIGHTS.map(([cx, cy], i) => (
              <motion.circle
                key={i}
                cx={cx}
                cy={cy}
                r="2.4"
                fill={lit ? COLOURS[i % COLOURS.length] : '#f4a7ae'}
                animate={lit && !reduce ? { opacity: [1, 0.35, 1] } : { opacity: 1 }}
                transition={lit ? { duration: 0.9 + (i % 4) * 0.3, repeat: Infinity, delay: i * 0.12 } : {}}
                style={lit ? { filter: `drop-shadow(0 0 3px ${COLOURS[i % COLOURS.length]})` } : undefined}
              />
            ))}
            <AnimatePresence>
              {baubles.map((b, i) => (
                <motion.circle key={i} cx={b.spot[0]} cy={b.spot[1]} fill={b.colour} stroke="rgba(0,0,0,.25)" strokeWidth=".6" initial={{ r: 0 }} animate={{ r: 3.6 }} exit={{ r: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }} />
              ))}
            </AnimatePresence>
            <motion.path
              fill="#f8d486"
              d="m40 1 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"
              animate={lit && !reduce ? { rotate: 360, scale: [1, 1.2, 1] } : { rotate: 0 }}
              transition={lit ? { rotate: { duration: 6, repeat: Infinity, ease: 'linear' }, scale: { duration: 1.4, repeat: Infinity } } : {}}
              style={{ originX: '40px', originY: '12px', filter: lit ? 'drop-shadow(0 0 6px #ffd166)' : 'none' }}
            />
          </svg>
          {!lit && <span className="xmas-hint" aria-hidden="true">tap</span>}
        </motion.button>
      </div>
    </>
  )
}
