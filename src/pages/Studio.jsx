import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Page, Button, Arrow, spring } from '../components/motion'
import StudioFigure, { SKIN } from '../components/StudioFigure'
import { useStore } from '../context/Store'
import { products, bySlug, img } from '../data/products'
import { sizeFor, bodySize } from '../data/sizing'

const SLOTS = [
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'dress', label: 'Dress' },
  { id: 'outer', label: 'Outer' },
  { id: 'bag', label: 'Bag' },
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

const slotOf = (cat) => cat

function dress(o, s, piece) {
  const n = { ...o, [s]: piece }
  if (piece && s === 'dress') { n.top = null; n.bottom = null }
  if (piece && (s === 'top' || s === 'bottom')) n.dress = null
  return n
}

export default function Studio() {
  const { format, fmt, sum, addToBag, setBagOpen, notify } = useStore()
  const [params] = useSearchParams()
  const [body, setBody] = useState({ height: 166, bust: 90, waist: 72, hips: 98, tone: 2 })
  const [fit, setFit] = useState('regular')
  const [outfit, setOutfit] = useState(DEFAULT_OUTFIT)
  const [slot, setSlot] = useState('top')
  const [swap, setSwap] = useState({}) // slot -> size the visitor accepted instead of a sold-out one

  // Arriving from a product page: put that piece on, in the colour chosen there.
  useEffect(() => {
    const p = bySlug(params.get('piece') || '')
    if (!p) return
    const c = Math.max(0, Math.min(p.colours.length - 1, Number(params.get('colour')) || 0))
    const s = slotOf(p.category)
    setSlot(s)
    setOutfit((o) => dress(o, s, { slug: p.slug, colour: c }))
  }, [params])

  // Sizes change when the body or fit changes, so drop accepted swaps.
  useEffect(() => setSwap({}), [body.height, body.bust, body.waist, body.hips, fit])

  const wear = (p) => {
    const s = slotOf(p.category)
    setOutfit((o) => (o[s]?.slug === p.slug ? { ...o, [s]: null } : dress(o, s, { slug: p.slug, colour: 0 })))
  }
  const recolour = (s, colour) => setOutfit((o) => (o[s] ? { ...o, [s]: { ...o[s], colour } } : o))

  const worn = useMemo(
    () =>
      Object.entries(outfit)
        .filter(([, v]) => v)
        .map(([s, v]) => {
          const p = bySlug(v.slug)
          const rec = sizeFor(p, body, fit)
          const chosen = swap[s] || (rec.available ? rec.size : null)
          return { s, ...v, p, rec, chosen }
        }),
    [outfit, body, fit, swap]
  )
  const ready = worn.filter((w) => w.chosen)
  const blocked = worn.filter((w) => !w.chosen)
  const total = sum(ready.map((w) => [w.p.price]))
  const options = products.filter((p) => p.category === slot)

  const buyLook = () => {
    ready.forEach((w) => addToBag(w.slug, { size: w.chosen, colour: w.p.colours[w.colour].name }, true))
    setBagOpen(true)
    notify(blocked.length ? `Added ${ready.length} pieces. ${blocked.map((b) => b.p.name).join(', ')} not added: size sold out.` : `Added the whole look: ${ready.length} pieces`)
  }

  return (
    <Page title="Studio: try it on | Cantica" className="inner studio">
      <div className="studio-grid">
        <section className="studio-left">
          <p className="eyebrow">Cantica studio</p>
          <h1 className="display-lg">Try it on</h1>
          <p className="lead">Set the figure to your measurements and dress it in any piece. Each piece gets its own size, checked against what is in stock.</p>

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
                <button key={c} role="radio" aria-checked={body.tone === i} aria-label={`Skin tone ${i + 1}`} className={`dot-btn ${body.tone === i ? 'is-active' : ''}`} onClick={() => setBody((b) => ({ ...b, tone: i }))}>
                  <i style={{ background: c }} />
                </button>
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
            <p className="fine">Oversized sizes tops up one. Regular sizes the coat down one, because it is already cut big.</p>
          </div>
        </section>

        <section className="studio-stage" aria-label="Preview">
          <motion.div className="size-badge" key={bodySize(body)} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring}>
            <small>Body size</small>
            <strong>{bodySize(body)}</strong>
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
                            <button key={c.name} role="radio" aria-checked={outfit[slot].colour === k} aria-label={c.name} title={c.name} className={`dot-btn ${outfit[slot].colour === k ? 'is-active' : ''}`} onClick={() => recolour(slot, k)}>
                              <i style={{ background: c.hex }} />
                            </button>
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
                    <motion.li key={w.s} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={spring} className={w.chosen ? '' : 'is-blocked'}>
                      <div className="look-row">
                        <span>{w.p.name} · {w.p.colours[w.colour].name}</span>
                        <b>{w.chosen || w.rec.size}</b>
                      </div>
                      <small className="look-why">
                        {w.p.oneSize ? 'One size' : swap[w.s] ? `${w.rec.size} is sold out, using ${swap[w.s]}` : `Suggested ${w.rec.why}`}
                      </small>
                      {!w.chosen && (
                        <div className="look-alert" role="alert">
                          <span>{w.rec.size} is sold out.</span>
                          {w.rec.alt ? (
                            <button className="link-btn" onClick={() => setSwap((s) => ({ ...s, [w.s]: w.rec.alt }))}>Use {w.rec.alt} instead</button>
                          ) : (
                            <span>No close size in stock.</span>
                          )}
                        </div>
                      )}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
            <div className="row total"><span>Look total{blocked.length ? ` (${ready.length} of ${worn.length})` : ''}</span><strong>{fmt(total)}</strong></div>
            <Button className="w-full" onClick={buyLook} disabled={!ready.length} icon={<Arrow />}>
              {blocked.length && ready.length ? `Add ${ready.length} available piece${ready.length === 1 ? '' : 's'}` : 'Add look to bag'}
            </Button>
          </div>
        </section>
      </div>
    </Page>
  )
}
