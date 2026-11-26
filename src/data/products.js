// Photos are free-licence Unsplash images (unsplash.com/license), used as stand-ins.
// Models and garments in the photos are not Cantica's own; colours other than the first
// are shown as swatches only until real colourway photos exist.
const u = (id, w = 900, extra = '') =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75${extra}`

export const img = u

// Responsive srcset for a photo at a fixed aspect ratio (height = width * ratio).
export const srcSet = (id, ratio = 4 / 3, widths = [360, 540, 720, 960, 1200], extra = '') =>
  widths.map((w) => `${u(id, w, `&h=${Math.round(w * ratio)}${extra}`)} ${w}w`).join(', ')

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
    note: 'A satin blouse with a soft point collar, dropped shoulders and a curved hem that sits at the hip. Tuck it into the Berry trousers or wear it loose over jeans.',
    specs: {
      Fabric: '100% viscose satin, 95 gsm',
      Fit: 'Relaxed through the body. Take your usual size.',
      Length: '66 cm from shoulder (size M)',
      Care: 'Hand wash cold, hang to dry, cool iron inside out',
    },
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
    note: 'A close-fitting midi in rib knit with a square neck and 1 cm straps. The hem stops mid-calf and has a 20 cm back slit so you can walk at full stride.',
    specs: {
      Fabric: '92% viscose, 8% elastane rib, 240 gsm',
      Fit: 'Fitted and stretchy. Between sizes, take the smaller one.',
      Length: '118 cm from top of strap (size M)',
      Care: 'Machine wash 30°C on gentle, dry flat',
    },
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
    note: 'A light, unlined coat with dropped shoulders, two deep patch pockets and hand-finished seams. Warm enough for harmattan mornings in Abuja, light enough for Lagos air-con.',
    specs: {
      Fabric: '70% cotton, 30% polyester brushed twill, 320 gsm',
      Fit: 'Cut oversized. Size down for a closer fit.',
      Length: '104 cm, sits below the knee (size M)',
      Care: 'Dry clean only',
    },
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
    note: 'A crew-neck jumper in a fine 12-gauge knit, with a relaxed body and long ribbed cuffs. Made for offices that run the air-con at 18°C.',
    specs: {
      Fabric: '60% cotton, 40% acrylic, 12-gauge knit',
      Fit: 'Relaxed with dropped shoulders. Take your usual size.',
      Length: '62 cm from shoulder (size M)',
      Care: 'Hand wash cold, dry flat, do not tumble dry',
    },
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
    note: 'High-waisted trousers with a wide leg, pressed front crease and side pockets. The 84 cm inside leg is long enough for a 7 cm heel; we can hem them shorter for free at launch.',
    specs: {
      Fabric: '100% polyester crepe, 210 gsm',
      Fit: 'High rise, relaxed through hip and leg. Sized by waist and hips.',
      Length: '84 cm inside leg (all sizes)',
      Care: 'Machine wash 30°C, cool iron',
    },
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
    note: 'A small shoulder bag with a fold-over flap and magnetic clasp. Holds a phone up to 6.7 inches, a card holder and a lip stain.',
    specs: {
      Fabric: 'Polyurethane vegan leather, cotton lining',
      Size: '22 × 15 × 6 cm, strap drop 52–60 cm',
      Care: 'Wipe with a damp cloth',
    },
  },
]

export const bySlug = (slug) => products.find((p) => p.slug === slug)

// What each category pairs with, in order of preference.
const PAIRS = {
  top: ['bottom', 'outer', 'bag'],
  bottom: ['top', 'outer', 'bag'],
  dress: ['outer', 'bag'],
  outer: ['dress', 'bottom', 'top', 'bag'],
  bag: ['dress', 'top', 'bottom'],
}
export const pairsFor = (p, max = 3) => {
  const out = []
  for (const cat of PAIRS[p.category] || []) {
    for (const x of products) if (x.category === cat && x.slug !== p.slug && !out.includes(x)) out.push(x)
  }
  return out.slice(0, max)
}

export const galleryFor = (p) => {
  const main = [p.photo, ...(p.gallery || [])]
  const shots = main.map((id) => ({ id, extra: '', label: 'View' }))
  // Single-photo products get detail crops of the same photo, labelled as details.
  if (shots.length < 3) shots.push({ id: p.photo, extra: '&crop=focalpoint&fp-y=.35&fp-z=1.8', label: 'Detail' })
  if (shots.length < 4) shots.push({ id: p.photo, extra: '&crop=focalpoint&fp-y=.7&fp-z=1.6', label: 'Detail' })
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

export const NG_STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara']

export const COUNTRIES = ['Ghana', 'United Kingdom', 'United States', 'Canada', 'South Africa', 'Kenya', 'Ireland', 'Germany', 'France', 'Netherlands', 'United Arab Emirates', 'Other']

export const RETURNS = 'Free returns within 14 days in Nigeria'
