// After `vite build`: write one HTML file per route with the right title, description and
// share-preview tags, plus a no-JavaScript version of the page inside <noscript>.
// With "cleanUrls" on Vercel, dist/shop.html is served at /shop, dist/product/x.html at /product/x.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { products, SIZES, img } from '../src/data/products.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const SITE = 'https://cantica.vercel.app'
const template = readFileSync(join(root, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const usd = (n) => `$${n}`
const WA = 'https://wa.me/2348125089648'

const nav = `<nav aria-label="Main"><a href="/">Home</a><a href="/shop">Shop</a><a href="/studio">Studio</a><a href="/story">Story</a><a href="/contact">Contact</a></nav>`
const jsNote = `<p class="note">You're seeing the basic version of Cantica because JavaScript is off. You can browse every piece. The bag, studio and demo checkout need JavaScript; to ask about a piece, message us on <a href="${WA}">WhatsApp</a>.</p>`
const grid = `<ul class="grid">${products
  .map((p) => `<li><a href="/product/${p.slug}"><img src="${img(p.photo, 480, '&h=600')}" alt="${esc(p.alt)}" width="480" height="600" loading="lazy"><strong>${esc(p.name)}</strong></a><br>${esc(p.kind)} · ${usd(p.price)} · ${p.colours.map((c) => esc(c.name)).join(', ')}</li>`)
  .join('')}</ul>`

const page = (body) => `<noscript><div class="nojs"><p><strong>CANTICA</strong></p>${nav}${jsNote}${body}</div></noscript>`

const routes = [
  { path: '/', title: 'Cantica | Dare to Defy', desc: 'Six debut womenswear pieces made in Lagos. Demo store with a styling studio and a checkout in naira or dollars.', body: `<h1>Cantica. Dare to defy.</h1><p>Six debut pieces made in Lagos.</p>${grid}` },
  { path: '/shop', title: 'Shop the debut collection | Cantica', desc: 'Blouse, midi dress, oversized coat, knit, wide trousers and a mini bag. Made in Lagos.', body: `<h1>The first six</h1>${grid}` },
  { path: '/studio', title: 'Studio: try it on | Cantica', desc: 'Set your height, bust, waist and hips, dress the figure in any piece and get a size for each one.', body: `<h1>Studio</h1><p>The studio needs JavaScript. Use the size chart on any product page instead.</p>${grid}` },
  { path: '/checkout', title: 'Checkout | Cantica', desc: 'Demo checkout in naira or dollars.', body: `<h1>Checkout</h1><p>Checkout needs JavaScript. Nothing is charged in this demo store.</p>` },
  { path: '/story', title: 'Story | Cantica', desc: 'Why Cantica makes six pieces you can wear all day, not just for the photo.', body: `<h1>Good in photos. Better all day.</h1><p>Cantica started after one repeated problem: too many beautiful clothes only work for the photo. The first collection is six pieces you can wear again and again.</p>` },
  { path: '/contact', title: 'Contact | Cantica', desc: 'Ask about a piece, sizing, the launch, press or a collaboration.', body: `<h1>Contact</h1><p>WhatsApp: <a href="${WA}">+234 812 508 9648</a><br>Email: <a href="mailto:hello@cantica.ng">hello@cantica.ng</a></p>` },
  ...['shipping', 'refund', 'privacy'].map((k) => ({ path: `/policies/${k}`, title: `${k[0].toUpperCase() + k.slice(1)} policy | Cantica`, desc: `Cantica ${k} policy for the demo store.`, body: `<h1>${k[0].toUpperCase() + k.slice(1)} policy</h1><p>Cantica is a demo store: no orders ship and no payments are taken. Questions: <a href="${WA}">WhatsApp</a>.</p>` })),
  ...products.map((p) => ({
    path: `/product/${p.slug}`,
    title: `${p.name}, ${usd(p.price)} | Cantica`,
    desc: `${p.note.split('. ')[0]}.`,
    image: img(p.photo, 1200, '&h=630&crop=faces'),
    type: 'product',
    body: `<p><a href="/shop">← Shop</a></p><h1>${esc(p.name)}</h1><p>${usd(p.price)} · ${esc(p.kind)}</p><img src="${img(p.photo, 720, '&h=900')}" alt="${esc(p.alt)}" width="720" height="900" style="max-width:420px"><p>${esc(p.note)}</p><table>${Object.entries(p.specs).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table><p>Colours: ${p.colours.map((c) => esc(c.name)).join(', ')}</p>${p.oneSize ? '<p>One size</p>' : `<p>Sizes: ${SIZES.map((s) => (p.soldOut.includes(s) ? `${s} (sold out)` : s)).join(', ')}</p>`}`,
  })),
]

const setMeta = (html, r) => {
  const url = SITE + (r.path === '/' ? '/' : r.path)
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(r.desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(r.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(r.desc)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:type" content=")[^"]*/, `$1${r.type || 'website'}`)
    .replace(/(<meta property="og:image" content=")[^"]*/, (m, start) => (r.image ? start + esc(r.image) : m))
    .replace('<!--NOSCRIPT-->', () => page(r.body))
}

for (const r of routes) {
  const out = r.path === '/' ? join(root, 'index.html') : join(root, `${r.path.slice(1)}.html`)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, setMeta(template, r))
}
console.log(`prerendered ${routes.length} routes`)
