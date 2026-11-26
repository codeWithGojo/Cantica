import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'

// Gojo motion defaults
export const spring = { type: 'spring', stiffness: 500, damping: 40 }
export const ease = [0.22, 1, 0.36, 1]

export function Page({ children, className = '', title }) {
  useEffect(() => {
    if (title) document.title = title
  }, [title])
  return (
    <>
      {/* Curved wipe between pages (idea from EasyUI "Wave Transition", rebuilt) */}
      <motion.div
        className="page-wipe"
        aria-hidden="true"
        initial={{ scaleY: 1, originY: 0 }}
        animate={{ scaleY: 0, originY: 0, transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1], delay: 0.05 } }}
        exit={{ scaleY: 1, originY: 1, transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }}
      />
      <motion.div
        className={`page ${className}`}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease, delay: 0.15 } }}
        exit={{ opacity: 0, y: -10, transition: { duration: 0.25, ease } }}
      >
        {children}
      </motion.div>
    </>
  )
}

export function Reveal({ children, delay = 0, y = 26, className = '', as = 'div' }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.4, ease, delay }}
    >
      {children}
    </M>
  )
}

// Splits a line into words that rise out of a mask.
export function SplitText({ text, className = '', delay = 0, stagger = 0.05, as = 'span', animateNow }) {
  const M = motion[as]
  const words = text.split(' ')
  const variants = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
  const word = { hidden: { y: '105%' }, show: { y: '0%', transition: { duration: 0.6, ease } } }
  const trigger = animateNow === undefined ? { whileInView: 'show', viewport: { once: true } } : { animate: animateNow ? 'show' : 'hidden' }
  return (
    <M className={`split ${className}`} initial="hidden" {...trigger} variants={variants} aria-label={text}>
      {words.map((w, i) => (
        <span className="split-mask" key={i} aria-hidden="true">
          <motion.span className="split-word" variants={word}>{w}</motion.span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </M>
  )
}

// Magnetic wrapper: the child drifts toward the pointer.
export function Magnetic({ children, strength = 0.3, className = '' }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.span ref={ref} className={`magnetic ${className}`} style={{ x: sx, y: sy }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.span>
  )
}

// Text that rolls up to a copy of itself on hover.
export function RollText({ children }) {
  return (
    <span className="roll" data-text={typeof children === 'string' ? children : undefined}>
      <span className="roll-inner">{children}</span>
    </span>
  )
}

const MotionLink = motion(Link)

// The one button used across the store. Variants: solid, ghost, line.
export function Button({ to, href, children, variant = 'solid', magnetic = false, icon, className = '', cursor, ...rest }) {
  const content = (
    <>
      <span className="btn-fill" aria-hidden="true" />
      <span className="btn-label"><RollText>{children}</RollText></span>
      {icon && <span className="btn-icon" aria-hidden="true">{icon}</span>}
    </>
  )
  const props = {
    className: `btn btn-${variant} ${className}`,
    whileTap: { scale: 0.96 },
    transition: spring,
    'data-cursor': cursor || 'hover',
    ...rest,
  }
  let el
  if (to) el = <MotionLink to={to} {...props}>{content}</MotionLink>
  else if (href) el = <motion.a href={href} {...props}>{content}</motion.a>
  else el = <motion.button type={rest.type || 'button'} {...props}>{content}</motion.button>
  return magnetic ? <Magnetic>{el}</Magnetic> : el
}

export const Arrow = ({ dir = 'right' }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" className={`arrow arrow-${dir}`} aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
