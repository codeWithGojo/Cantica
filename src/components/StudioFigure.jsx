import { useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { bySlug } from '../data/products'

export const SKIN = ['#f0c8a4', '#d8a079', '#a96b46', '#7b4a2c', '#4d2e1c']

const CX = 150
const FLOOR = 584
const f = (n) => Math.round(n * 10) / 10

// All measurements in cm -> SVG units. The figure is drawn as a left half and mirrored.
export function geometry({ height, bust, waist, hips }) {
  const h = 400 + (height - 150) * 3.1
  const top = FLOOR - h
  const g = {
    h, top,
    headR: h * 0.06,
    neckTop: top + h * 0.115,
    shoulderY: top + h * 0.175,
    bustY: top + h * 0.27,
    waistY: top + h * 0.375,
    hipY: top + h * 0.47,
    crotchY: top + h * 0.515,
    kneeY: top + h * 0.735,
    ankleY: top + h * 0.965,
    shoulder: 31 + (bust - 80) * 0.28,
    bustW: bust * 0.315,
    waistW: waist * 0.29,
    hipW: hips * 0.32,
  }
  g.wristY = g.crotchY + h * 0.035
  g.wristX = CX - g.hipW - 9
  return g
}

const bodyHalf = (g) => `M${CX} ${f(g.neckTop - 4)} L${f(CX - 7)} ${f(g.neckTop - 4)} L${f(CX - 7)} ${f(g.shoulderY - 9)}
  Q${f(CX - g.shoulder + 5)} ${f(g.shoulderY - 9)} ${f(CX - g.shoulder)} ${f(g.shoulderY + 4)}
  C${f(CX - g.bustW - 3)} ${f(g.bustY - 14)} ${f(CX - g.bustW)} ${f(g.bustY - 2)} ${f(CX - g.bustW + 1)} ${f(g.bustY + 8)}
  C${f(CX - g.waistW - 1)} ${f(g.waistY - 18)} ${f(CX - g.waistW)} ${f(g.waistY - 4)} ${f(CX - g.waistW)} ${f(g.waistY + 2)}
  C${f(CX - g.waistW)} ${f(g.hipY - 18)} ${f(CX - g.hipW)} ${f(g.hipY - 12)} ${f(CX - g.hipW)} ${f(g.hipY)}
  C${f(CX - g.hipW + 1)} ${f(g.crotchY + 30)} ${f(CX - g.hipW * 0.6)} ${f(g.kneeY - 30)} ${f(CX - g.hipW * 0.58)} ${f(g.kneeY)}
  L${f(CX - g.hipW * 0.38)} ${f(g.ankleY)} L${f(CX - 7)} ${f(g.ankleY)} L${f(CX - 6)} ${f(g.kneeY)}
  L${f(CX - 3)} ${f(g.crotchY + 10)} L${CX} ${f(g.crotchY)} Z`

const armHalf = (g) => `M${f(CX - g.shoulder + 3)} ${f(g.shoulderY + 8)} Q${f(CX - g.shoulder - 9)} ${f(g.waistY)} ${f(g.wristX)} ${f(g.wristY)}`

function topHalf(g, slug, loose) {
  const knit = slug === 'soft-pink-knit'
  const e = loose ? 11 : 4
  const hemY = g.hipY + (knit ? -2 : 10) + (loose ? 10 : 0)
  const hemW = Math.max(g.hipW, g.bustW) + e + (knit ? 0 : 2)
  const neck = knit ? g.neckTop + 8 : g.neckTop + 24
  return `M${CX} ${f(neck)} L${f(CX - 12)} ${f(g.neckTop + 2)} L${f(CX - 12)} ${f(g.shoulderY - 10)}
    Q${f(CX - g.shoulder + 4 - e / 2)} ${f(g.shoulderY - 10)} ${f(CX - g.shoulder - 2 - e / 2)} ${f(g.shoulderY + 4)}
    C${f(CX - g.bustW - 5 - e)} ${f(g.bustY - 12)} ${f(CX - g.bustW - 3 - e)} ${f(g.bustY)} ${f(CX - g.bustW - 2 - e)} ${f(g.bustY + 10)}
    C${f(CX - (loose ? g.bustW + e : g.waistW + 6))} ${f(g.waistY - 10)} ${f(CX - (loose ? g.bustW + e : g.waistW + 6))} ${f(g.waistY + 6)} ${f(CX - (loose ? g.bustW + e : g.waistW + 7))} ${f(g.waistY + 10)}
    L${f(CX - hemW)} ${f(hemY)} L${CX} ${f(hemY + 3)} Z`
}

function sleeveHalf(g, loose, coat) {
  const end = coat ? 0.96 : 0.9
  const ex = g.wristX + (CX - g.shoulder + 3 - g.wristX) * (1 - end)
  const ey = g.shoulderY + 8 + (g.wristY - g.shoulderY - 8) * end
  return {
    d: `M${f(CX - g.shoulder + 3)} ${f(g.shoulderY + 6)} Q${f(CX - g.shoulder - 9 - (loose ? 4 : 0))} ${f(g.waistY)} ${f(ex)} ${f(ey)}`,
    w: coat ? 19 : loose ? 18 : 15,
  }
}

function bottomHalf(g, loose) {
  const wide = loose ? 20 : 12
  return `M${CX} ${f(g.waistY)} L${f(CX - g.waistW - 2)} ${f(g.waistY)}
    C${f(CX - g.waistW - 2)} ${f(g.hipY - 18)} ${f(CX - g.hipW - 3)} ${f(g.hipY - 12)} ${f(CX - g.hipW - 3)} ${f(g.hipY)}
    L${f(CX - g.hipW - wide)} ${f(g.ankleY + 8)} L${f(CX - 4)} ${f(g.ankleY + 8)} L${f(CX - 3)} ${f(g.crotchY + 12)} L${CX} ${f(g.crotchY + 2)} Z`
}

function dressHalf(g, loose) {
  const e = loose ? 8 : 2
  const hemY = g.kneeY + (g.ankleY - g.kneeY) * 0.5
  return `M${CX} ${f(g.bustY - 12)} L${f(CX - g.bustW + 8)} ${f(g.bustY - 16)}
    C${f(CX - g.bustW - 2 - e)} ${f(g.bustY - 8)} ${f(CX - g.bustW - 2 - e)} ${f(g.bustY + 4)} ${f(CX - g.bustW - 1 - e)} ${f(g.bustY + 10)}
    C${f(CX - g.waistW - 2 - e)} ${f(g.waistY - 16)} ${f(CX - g.waistW - 1 - e)} ${f(g.waistY)} ${f(CX - g.waistW - 1 - e)} ${f(g.waistY + 4)}
    C${f(CX - g.waistW - e)} ${f(g.hipY - 18)} ${f(CX - g.hipW - 2 - e)} ${f(g.hipY - 12)} ${f(CX - g.hipW - 2 - e)} ${f(g.hipY)}
    L${f(CX - g.hipW - 14 - e)} ${f(hemY)} Q${f(CX - g.hipW / 2)} ${f(hemY + 6)} ${CX} ${f(hemY + 4)} Z`
}

function coatHalf(g, loose) {
  const e = loose ? 12 : 7
  const hemY = g.kneeY + 22
  return `M${f(CX - 9)} ${f(g.neckTop - 2)} L${f(CX - 14)} ${f(g.shoulderY - 12)}
    Q${f(CX - g.shoulder + 2 - e / 2)} ${f(g.shoulderY - 12)} ${f(CX - g.shoulder - 5 - e / 2)} ${f(g.shoulderY + 4)}
    C${f(CX - g.bustW - 8 - e)} ${f(g.bustY - 10)} ${f(CX - Math.max(g.bustW, g.hipW) - e)} ${f(g.waistY)} ${f(CX - Math.max(g.bustW, g.hipW) - 2 - e)} ${f(g.hipY)}
    L${f(CX - g.hipW - 10 - e)} ${f(hemY)} L${f(CX - 7)} ${f(hemY)} L${f(CX - 7)} ${f(g.bustY + 6)} L${f(CX - 22)} ${f(g.shoulderY + 10)} Z`
}

const Mirror = ({ children }) => (
  <>
    <g>{children}</g>
    <g transform={`translate(${CX * 2} 0) scale(-1 1)`}>{children}</g>
  </>
)

const enter = { initial: { opacity: 0, y: -10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 }, transition: { duration: 0.35 } }
const morph = { type: 'spring', stiffness: 500, damping: 40 }

function Piece({ d, fill, shade }) {
  return (
    <motion.g {...enter}>
      <Mirror>
        <motion.path animate={{ d }} initial={false} transition={morph} fill={fill} />
        <motion.path animate={{ d }} initial={false} transition={morph} fill={shade} />
      </Mirror>
    </motion.g>
  )
}

export default function StudioFigure({ body, outfit, fit = 'regular', idle = false, view = 'front' }) {
  const id = useId().replace(/:/g, '')
  const g = geometry(body)
  const skin = SKIN[body.tone ?? 2]
  const loose = fit === 'oversized'
  const colourOf = (sel) => (sel ? bySlug(sel.slug).colours[sel.colour]?.hex : null)
  const shade = `url(#gshade-${id})`
  const top = outfit.dress ? null : outfit.top
  const bottom = outfit.dress ? null : outfit.bottom
  const sleeves = []
  if (top) sleeves.push({ key: 'top', ...sleeveHalf(g, loose, false), c: colourOf(top) })
  if (outfit.outer) sleeves.push({ key: 'outer', ...sleeveHalf(g, loose, true), c: colourOf(outfit.outer) })

  return (
    <motion.svg
      viewBox="0 0 300 600"
      className={`studio-figure view-${view}`}
      role="img"
      aria-label="Styling figure wearing the selected pieces"
      animate={idle ? { y: [0, -4, 0] } : {}}
      transition={idle ? { duration: 4, repeat: Infinity, ease: 'easeInOut' } : {}}
    >
      <defs>
        <linearGradient id={`gshade-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".26" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".1" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`floor-${id}`}>
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={CX} cy={FLOOR + 6} rx="90" ry="12" fill={`url(#floor-${id})`} />

      {/* hair bun behind the head */}
      <motion.circle animate={{ cx: CX, cy: g.top + g.headR * 0.5, r: g.headR * 0.78 }} initial={false} transition={morph} fill="#1a1214" />

      {/* arms (behind torso garments, above body) */}
      <Mirror>
        <motion.path animate={{ d: armHalf(g) }} initial={false} transition={morph} stroke={skin} strokeWidth="12" strokeLinecap="round" fill="none" />
        <motion.circle animate={{ cx: g.wristX, cy: g.wristY + 6, r: 7 }} initial={false} transition={morph} fill={skin} />
      </Mirror>

      {/* body */}
      <Mirror>
        <motion.path animate={{ d: bodyHalf(g) }} initial={false} transition={morph} fill={skin} />
        <motion.ellipse animate={{ cx: CX - g.hipW * 0.28 - 4, cy: g.ankleY + 6, rx: g.hipW * 0.22, ry: 6 }} initial={false} transition={morph} fill="#141012" />
      </Mirror>
      <motion.ellipse animate={{ cx: CX, cy: g.top + g.headR * 1.25, rx: g.headR * 0.86, ry: g.headR * 1.06 }} initial={false} transition={morph} fill={skin} />

      <AnimatePresence>
        {bottom && <Piece key={`b-${bottom.slug}-${bottom.colour}`} d={bottomHalf(g, loose)} fill={colourOf(bottom)} shade={shade} />}
        {outfit.dress && (
          <motion.g key={`d-${outfit.dress.colour}`} {...enter}>
            <Mirror>
              <motion.path animate={{ d: `M${f(CX - g.bustW + 9)} ${f(g.bustY - 14)} L${f(CX - g.shoulder + 9)} ${f(g.shoulderY - 6)}` }} initial={false} transition={morph} stroke={colourOf(outfit.dress)} strokeWidth="3" />
              <motion.path animate={{ d: dressHalf(g, loose) }} initial={false} transition={morph} fill={colourOf(outfit.dress)} />
              <motion.path animate={{ d: dressHalf(g, loose) }} initial={false} transition={morph} fill={shade} />
            </Mirror>
          </motion.g>
        )}
        {top && <Piece key={`t-${top.slug}-${top.colour}`} d={topHalf(g, top.slug, loose)} fill={colourOf(top)} shade={shade} />}
        {outfit.outer && <Piece key={`o-${outfit.outer.colour}`} d={coatHalf(g, loose)} fill={colourOf(outfit.outer)} shade={shade} />}
        {sleeves.map((s) => (
          <motion.g key={`s-${s.key}-${s.c}`} {...enter}>
            <Mirror>
              <motion.path animate={{ d: s.d }} initial={false} transition={morph} stroke={s.c} strokeWidth={s.w} strokeLinecap="round" fill="none" />
            </Mirror>
          </motion.g>
        ))}
        {outfit.bag && (
          <motion.g key={`bag-${outfit.bag.colour}`} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
            <motion.path
              animate={{ d: `M${f(CX + g.shoulder - 8)} ${f(g.shoulderY - 4)} L${f(CX - g.hipW - 2)} ${f(g.hipY - 4)}` }}
              initial={false}
              transition={morph}
              stroke={colourOf(outfit.bag)}
              strokeWidth="3.5"
              fill="none"
            />
            <motion.rect animate={{ x: CX - g.hipW - 26, y: g.hipY - 8, width: 40, height: 30 }} initial={false} transition={morph} rx="8" fill={colourOf(outfit.bag)} />
            <motion.rect animate={{ x: CX - g.hipW - 26, y: g.hipY - 8, width: 40, height: 14 }} initial={false} transition={morph} rx="6" fill="rgba(0,0,0,.14)" />
            <motion.circle animate={{ cx: CX - g.hipW - 6, cy: g.hipY + 7, r: 2.6 }} initial={false} transition={morph} fill="rgba(255,255,255,.8)" />
          </motion.g>
        )}
      </AnimatePresence>
    </motion.svg>
  )
}

const CHART = [
  { size: 'XS', bust: 82, waist: 64, hips: 90 },
  { size: 'S', bust: 86, waist: 68, hips: 94 },
  { size: 'M', bust: 90, waist: 72, hips: 98 },
  { size: 'L', bust: 96, waist: 78, hips: 104 },
  { size: 'XL', bust: 102, waist: 84, hips: 110 },
  { size: '2X', bust: 999, waist: 999, hips: 999 },
]
export const SIZE_CHART = CHART.slice(0, 5)

export function recommendSize({ bust, waist, hips }) {
  const idx = (key, v) => CHART.findIndex((r) => v <= r[key])
  return CHART[Math.max(idx('bust', bust), idx('waist', waist), idx('hips', hips))].size
}
