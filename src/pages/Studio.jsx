import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Page, Button, Arrow, spring } from '../components/motion'
import StudioFigure, { SKIN, recommendSize } from '../components/StudioFigure'
import { useStore } from '../context/Store'
import { products, bySlug, img } from '../data/products'

const SLOTS = [
  { id: 'top', label: 'Top', cats: ['top'] },
  { id: 'bottom', label: 'Bottom', cats: ['bottom'] },
  { id: 'dress', label: 'Dress', cats: ['dress'] },
  { id: 'outer', label: 'Outer', cats: ['outer'] },
  { id: 'bag', label: 'Bag', cats: ['bag'] },
]
const MEASURES = [
  { id: 'height', label: 'Height', min: 150, max: 190 },
  { id: 'bust', label: 'Bust', min: 76, max: 120 },
  { id: 'waist', label: 'Waist', min: 58, max: 104 },
  { id: 'hips', label: 'Hips', min: 84, max: 128 },
]
const PRESETS = [
  { label: 'Petite', body: { height: 156, bust: 82, waist: 64, hips: 90 } },
  { label: 'Average', body: { height: 166, bust: 90, waist: 72, hips: 98 } },
  { label: 'Curvy', body: { height: 168, bust: 104, waist: 80, hips: 118 } },
  { label: 'Tall', body: { height: 182, bust: 88, waist: 70, hips: 96 } },
]
const DEFAULT_OUTFIT = { top: { slug: 'plum-silk-blouse', colour: 0 }, bottom: { slug: 'berry-wide-trousers', colour: 0 }, dress: null, outer: null, bag: null }

const slotOf = (cat) => (cat === 'top' ? 'top' : cat === 'bottom' ? 'bottom' : cat)

export default function Studio() {
  const { format, addToBag, setBagOpen } = useStore()
  const [params] = useSearchParams()
  const [body, setBody] = useState({ height: 166, bust: 90, waist: 72, hips: 98, tone: 2 })
  const [fit, setFit] = useState('regular')
  const [outfit, setOutfit] = useState(DEFAULT_OUTFIT)
  const [slot, setSlot] = useState('top')

  // Arriving from a product page: put that piece on.
  useEffect(() => {
    const p = bySlug(params.get('piece') || '')
    if (!p) return
    const s = slotOf(p.category)
    setSlot(s)
    setOutfit((o) => {
      const n = { ...o, [s]: { slug: p.slug, colour: 0 } }
      if (s === 'dress') { n.top = null; n.bottom = null }
      if (s === 'top' || s === 'bottom') n.dress = null
      return n
    })
  }, [params])

  const wear = (p) => {
    const s = slotOf(p.category)
    setOutfit((o) => {
      if (o[s]?.slug === p.slug) return { ...o, [s]: null }
      const n = { ...o, [s]: { slug: p.slug, colour: 0 } }
      if (s === 'dress') { n.top = null; n.bottom = null }
      if (s === 'top' || s === 'bottom') n.dress = null
      return n
    })
  }
  const recolour = (s, colour) => setOutfit((o) => (o[s] ? { ...o, [s]: { ...o[s], colour } } : o))

  const size = recommendSize(body)
  const worn = Object.entries(outfit).filter(([, v]) => v).map(([s, v]) => ({ s, ...v, p: bySlug(v.slug) }))
  const total = worn.reduce((n, w) => n + w.p.price, 0)
  const options = products.filter((p) => SLOTS.find((x) => x.id === slot).cats.includes(p.category))

  const buyLook = () => {
    worn.forEach((w) => addToBag(w.slug, { size: w.p.oneSize ? 'One size' : size, colour: w.p.colours[w.colour].name }, true))
    setBagOpen(true)
  }

  return (
    <Page title="Studio — Style it on you — Cantica" className="inner studio">
      <div className="studio-grid">
        <section className="studio-left">
          <p className="eyebrow">Cantica studio</p>
          <h1 className="display-lg">Try it on</h1>
          <p className="lead">Set the figure to your measurements, dress it in any piece and colour, then buy the look in the size we suggest.</p>

          <div className="studio-block">
            <h2><span>01</span> Body</h2>
            <div className="presets">
              {PRESETS.map((pr) => (
                <motion.button key={pr.label} className="chip" whileTap={{ scale: 0.94 }} onClick={() => setBody((b) => ({ ...b, ...pr.body }))}>{pr.label}</motion.button>
              ))}
            </div>
            {MEASURES.map((m) => (
              <label key={m.id} className="slider">
                <span>{m.label}<b>{body[m.id]} cm</b></span>
                <input
                  type="range"
                  min={m.min}
                  max={m.max}
                  value={body[m.id]}
                  onChange={(e) => setBody((b) => ({ ...b, [m.id]: Number(e.target.value) }))}
                  style={{ '--pct': `${((body[m.id] - m.min) / (m.max - m.min)) * 100}%` }}
                />
              </label>
            ))}
            <div className="tones" role="radiogroup" aria-label="Skin tone">
              {SKIN.map((c, i) => (
                <motion.button key={c} role="radio" aria-checked={body.tone === i} aria-label={`Skin tone ${i + 1}`} className={body.tone === i ? 'is-active' : ''} style={{ background: c }} onClick={() => setBody((b) => ({ ...b, tone: i }))} whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }} transition={spring} />
              ))}
            </div>
          </div>

          <div className="studio-block">
            <h2><span>02</span> Fit</h2>
            <LayoutGroup id="fit">
              <div className="segmented">
                {['regular', 'oversized'].map((f) => (
                  <button key={f} className={fit === f ? 'is-active' : ''} onClick={() => setFit(f)} aria-pressed={fit === f}>
                    {fit === f && <motion.span layoutId="fit-pill" className="seg-pill" transition={spring} />}
                    <span>{f === 'regular' ? 'Regular' : 'Oversized'}</span>
                  </button>
                ))}
              </div>
            </LayoutGroup>
          </div>
        </section>

        <section className="studio-stage" aria-label="Preview">
          <motion.div className="size-badge" key={size} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <small>Suggested size</small>
            <strong>{size}</strong>
          </motion.div>
          <StudioFigure body={body} outfit={outfit} fit={fit} idle />
          <p className="stage-note">{body.height} cm · {body.bust}/{body.waist}/{body.hips}</p>
        </section>

        <section className="studio-right">
          <div className="studio-block">
            <h2><span>03</span> Pieces</h2>
            <LayoutGroup id="slots">
              <div className="slot-tabs" role="tablist">
                {SLOTS.map((s) => (
                  <button key={s.id} role="tab" aria-selected={slot === s.id} className={slot === s.id ? 'is-active' : ''} onClick={() => setSlot(s.id)}>
                    {slot === s.id && <motion.span layoutId="slot-pill" className="seg-pill" transition={spring} />}
                    <span>{s.label}{outfit[s.id] && <i aria-label="(wearing)"> ●</i>}</span>
                  </button>
                ))}
              </div>
            </LayoutGroup>
            <AnimatePresence mode="wait">
              <motion.div key={slot} className="piece-list" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                {options.map((p) => {
                  const on = outfit[slot]?.slug === p.slug
                  return (
                    <div key={p.slug} className={`piece ${on ? 'is-on' : ''}`}>
                      <motion.button className="piece-toggle" onClick={() => wear(p)} whileTap={{ scale: 0.97 }} aria-pressed={on} data-cursor="style">
                        <span className="piece-thumb">
                          <img src={img(p.photo, 120, '&h=150')} alt="" loading="lazy" />
                          <i style={{ background: p.colours[on ? outfit[slot].colour : 0].hex }} aria-hidden="true" />
                        </span>
                        <span><strong>{p.name}</strong><small>{format(p.price)}</small></span>
                        <em>{on ? 'Wearing' : 'Put on'}</em>
                      </motion.button>
                      {on && (
                        <div className="piece-colours" role="radiogroup" aria-label={`${p.name} colour`}>
                          {p.colours.map((c, k) => (
                            <motion.button key={c.name} role="radio" aria-checked={outfit[slot].colour === k} aria-label={c.name} title={c.name} className={outfit[slot].colour === k ? 'is-active' : ''} style={{ background: c.hex }} onClick={() => recolour(slot, k)} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.85 }} transition={spring} />
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
                {slot === 'dress' && <p className="fine">A dress replaces the top and bottom.</p>}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="studio-block look">
            <h2><span>04</span> Your look</h2>
            {worn.length === 0 ? (
              <p className="fine">Nothing on yet. Pick a piece above.</p>
            ) : (
              <ul>
                <AnimatePresence initial={false}>
                  {worn.map((w) => (
                    <motion.li key={w.s} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={spring}>
                      <span>{w.p.name} · {w.p.colours[w.colour].name}</span>
                      <span>{w.p.oneSize ? 'One size' : size}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
            <div className="row total"><span>Look total</span><strong>{format(total)}</strong></div>
            <Button className="w-full" onClick={buyLook} disabled={!worn.length} icon={<Arrow />}>Add look to bag</Button>
          </div>
        </section>
      </div>
    </Page>
  )
}
