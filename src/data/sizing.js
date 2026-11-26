import { SIZES } from './products'

// Body measurements in cm, up to and including each number.
export const SIZE_CHART = [
  { size: 'XS', bust: 82, waist: 64, hips: 90 },
  { size: 'S', bust: 86, waist: 68, hips: 94 },
  { size: 'M', bust: 90, waist: 72, hips: 98 },
  { size: 'L', bust: 96, waist: 78, hips: 104 },
  { size: 'XL', bust: 102, waist: 84, hips: 110 },
]

const idx = (key, v) => {
  const i = SIZE_CHART.findIndex((r) => v <= r[key])
  return i === -1 ? SIZES.length - 1 : i
}
const clamp = (i) => Math.max(0, Math.min(SIZES.length - 1, i))

/**
 * Suggest a size for one piece.
 * Tops by bust, bottoms by waist and hips, dresses by all three.
 * Oversized fit sizes tops up one; the coat is already cut oversized, so a regular fit sizes it down one.
 * Dresses size up one for heights of 178 cm and over, because larger sizes are graded longer.
 */
export function sizeFor(p, body, fit = 'regular') {
  if (p.oneSize) return { size: 'One size', available: true, why: 'One size' }
  let i
  let why
  if (p.category === 'top') {
    i = idx('bust', body.bust)
    why = `by bust ${body.bust} cm`
    if (fit === 'oversized') {
      i += 1
      why += ', one up for an oversized fit'
    }
  } else if (p.category === 'outer') {
    i = idx('bust', body.bust)
    why = `by bust ${body.bust} cm`
    if (fit === 'regular') {
      i -= 1
      why += ', one down because it is cut oversized'
    }
  } else if (p.category === 'bottom') {
    i = Math.max(idx('waist', body.waist), idx('hips', body.hips))
    why = `by waist ${body.waist} and hips ${body.hips} cm`
  } else {
    i = Math.max(idx('bust', body.bust), idx('waist', body.waist), idx('hips', body.hips))
    why = 'by bust, waist and hips'
    if (body.height >= 178) {
      i += 1
      why += ', one up for length at your height'
    }
  }
  const size = SIZES[clamp(i)]
  const available = !p.soldOut.includes(size)
  let alt = null
  if (!available) {
    // Nearest in-stock size, preferring one size up.
    const order = [1, -1, 2, -2]
    for (const d of order) {
      const s = SIZES[clamp(SIZES.indexOf(size) + d)]
      if (s && !p.soldOut.includes(s) && s !== size) {
        alt = s
        break
      }
    }
  }
  return { size, available, alt, why }
}

// One overall label for the figure badge: the most common body size by bust/waist/hips.
export function bodySize({ bust, waist, hips }) {
  return SIZES[clamp(Math.max(idx('bust', bust), idx('waist', waist), idx('hips', hips)))]
}
