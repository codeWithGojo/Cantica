// Photos are free-licence Unsplash images (unsplash.com/license).
// They are stand-ins for a concept brand: models and garments are not Cantica's own.
const u = (id, w = 900, extra = '') =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=78${extra}`

export const img = u

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2X']

export const products = [
  {
    slug: 'plum-silk-blouse',
    name: 'Plum Silk Blouse',
    kind: 'Blouse',
    category: 'top',
    price: 68,
    colours: [
      { name: 'Plum', hex: '#4a2a4f' },
      { name: 'Pearl', hex: '#efe6df' },
      { name: 'Blush', hex: '#e9a9bd' },
    ],
    soldOut: ['2X'],
    photo: '1704775983658-2773a9c0cce2',
    alt: 'Model in a plum satin blouse and white trousers',
    note: 'A fluid satin blouse with a soft collar and dropped shoulders. Tuck it, knot it or wear it loose.',
    details: ['Satin-finish viscose', 'Relaxed fit, true to size', 'Hand wash cold'],
  },
  {
    slug: 'whisper-midi-dress',
    name: 'Whisper Midi Dress',
    kind: 'Dress',
    category: 'dress',
    price: 120,
    colours: [
      { name: 'Blush', hex: '#e7a3b6' },
      { name: 'Berry', hex: '#7a1f3d' },
      { name: 'Ink', hex: '#151214' },
    ],
    soldOut: ['XS'],
    photo: '1746564695083-f64f6994f8ce',
    gallery: ['1746564695133-bbc6a054c052', '1746564695656-8a33217a133a', '1746825305181-247f5730578a'],
    alt: 'Model in a fitted blush midi dress',
    note: 'A close, easy midi in stretch knit. Square neck, slim straps and a hem that moves when you walk.',
    details: ['Stretch rib knit', 'Fitted through the body', 'Machine wash gentle'],
  },
  {
    slug: 'pearl-oversized-coat',
    name: 'Pearl Oversized Coat',
    kind: 'Outerwear',
    category: 'outer',
    price: 185,
    colours: [
      { name: 'Pearl', hex: '#ece4d8' },
      { name: 'Stone', hex: '#9f958a' },
    ],
    soldOut: [],
    photo: '1746207067456-a6a2fcd22b18',
    alt: 'Model in an oversized cream coat',
    note: 'A roomy, light coat with dropped shoulders and hand-finished seams. Made for harmattan mornings.',
    details: ['Brushed cotton blend', 'Oversized — size down for a closer fit', 'Dry clean'],
  },
  {
    slug: 'soft-pink-knit',
    name: 'Soft Pink Knit',
    kind: 'Knitwear',
    category: 'top',
    price: 74,
    colours: [
      { name: 'Rose', hex: '#d9a3b3' },
      { name: 'Cream', hex: '#efe5da' },
      { name: 'Ink', hex: '#1b1719' },
    ],
    soldOut: ['2X'],
    photo: '1687275162537-b00d99c3ec46',
    gallery: ['1687275162373-1370839f8f63'],
    alt: 'Model in a soft pink crew-neck knit',
    note: 'An easy crew-neck knit with a relaxed body and ribbed cuffs. Light enough for air-conditioned rooms.',
    details: ['Cotton-acrylic knit', 'Relaxed fit', 'Hand wash, dry flat'],
  },
  {
    slug: 'berry-wide-trousers',
    name: 'Berry Wide Trousers',
    kind: 'Trousers',
    category: 'bottom',
    price: 88,
    colours: [
      { name: 'Berry', hex: '#6d1a32' },
      { name: 'Ink', hex: '#141113' },
      { name: 'Pearl', hex: '#e9e1d8' },
    ],
    soldOut: [],
    photo: '1790384074526-30550d190a7c',
    gallery: ['1790384071619-de00d80547ac'],
    alt: 'Model in burgundy wide-leg trousers and a black tee',
    note: 'High-waisted trousers with a wide, fluid leg and pressed front crease. Long enough for heels.',
    details: ['Crepe suiting', 'High rise, full length', 'Machine wash cold'],
  },
  {
    slug: 'blush-mini-bag',
    name: 'Blush Mini Bag',
    kind: 'Accessories',
    category: 'bag',
    price: 56,
    colours: [
      { name: 'Blush', hex: '#eab3c2' },
      { name: 'Berry', hex: '#7a1f3d' },
    ],
    soldOut: [],
    oneSize: true,
    photo: '1566150905458-1bf1fc113f0d',
    alt: 'Blush leather crossbody bag',
    note: 'A compact shoulder bag with a fold-over flap. Fits a phone, cards and a lip stain.',
    details: ['Vegan leather', '22 × 15 × 6 cm', 'Wipe clean'],
  },
]

export const bySlug = (slug) => products.find((p) => p.slug === slug)

export const galleryFor = (p) => {
  const main = [p.photo, ...(p.gallery || [])]
  // Single-photo products get two detail crops of the same photo, labelled as details.
  const shots = main.map((id) => ({ src: u(id, 1100), thumb: u(id, 220), label: 'View' }))
  if (shots.length < 3) {
    shots.push({ src: u(p.photo, 1100, '&crop=focalpoint&fp-y=.35&fp-z=1.8'), thumb: u(p.photo, 220, '&crop=focalpoint&fp-y=.35&fp-z=1.8'), label: 'Detail' })
  }
  if (shots.length < 4) {
    shots.push({ src: u(p.photo, 1100, '&crop=focalpoint&fp-y=.7&fp-z=1.6'), thumb: u(p.photo, 220, '&crop=focalpoint&fp-y=.7&fp-z=1.6'), label: 'Detail' })
  }
  return shots
}

export const editorial = {
  hero: '1709810529099-0ce6102692df',
  look1: '1632765866070-3fadf25d3d5b',
  look2: '1707162740897-cf2f057d2a41',
  look3: '1563132337-f159f484226c',
  look4: '1707914883484-03115dea98fb',
}

export const SHIPPING = [
  { id: 'lagos', label: 'Lagos', eta: '1–2 working days', usd: 6 },
  { id: 'nigeria', label: 'Rest of Nigeria', eta: '3–5 working days', usd: 10 },
  { id: 'intl', label: 'International', eta: '7–12 working days', usd: 35 },
]
