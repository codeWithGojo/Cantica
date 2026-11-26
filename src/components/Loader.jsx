import { useEffect, useState } from 'react'
import { motion, animate } from 'framer-motion'
import { ease } from './motion'

const LETTERS = 'CANTICA'.split('')

export default function Loader({ onDone }) {
  const [count, setCount] = useState(0)
  const [phase, setPhase] = useState('in') // in -> tag -> out
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const total = reduce ? 0.6 : 2.1
    const controls = animate(0, 100, {
      duration: total,
      ease: [0.6, 0, 0.3, 1],
      onUpdate: (v) => setCount(Math.round(v)),
    })
    const t1 = setTimeout(() => setPhase('tag'), reduce ? 100 : 1100)
    const t2 = setTimeout(onDone, (total + (reduce ? 0.1 : 0.55)) * 1000)
    return () => {
      controls.stop()
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [onDone, reduce])

  return (
    <motion.div
      className="loader"
      role="status"
      aria-label="Loading Cantica"
      initial={{ clipPath: 'inset(0 0 0 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }}
      onClick={onDone}
    >
      <div className="loader-top">
        <span>Debut collection</span>
        <span>Lagos — 2026</span>
      </div>
      <h1 className="loader-word" aria-hidden="true">
        {LETTERS.map((l, i) => (
          <span className="loader-mask" key={i}>
            <motion.span
              className="loader-letter"
              initial={{ y: '110%', rotate: 8 }}
              animate={{ y: '0%', rotate: 0 }}
              exit={{ y: '-110%', transition: { duration: 0.5, ease, delay: i * 0.025 } }}
              transition={{ duration: 0.8, ease, delay: 0.1 + i * 0.07 }}
            >
              {l}
            </motion.span>
          </span>
        ))}
      </h1>
      <div className="loader-tag">
        <motion.span
          initial={{ opacity: 0, letterSpacing: '1.2em' }}
          animate={phase !== 'in' ? { opacity: 1, letterSpacing: '0.42em' } : {}}
          transition={{ duration: 0.8, ease }}
        >
          DARE TO DEFY
        </motion.span>
      </div>
      <div className="loader-bottom">
        <motion.div className="loader-bar" style={{ scaleX: count / 100 }} />
        <span className="loader-count">{String(count).padStart(3, '0')}</span>
        <span className="loader-skip">Click to skip</span>
      </div>
    </motion.div>
  )
}
