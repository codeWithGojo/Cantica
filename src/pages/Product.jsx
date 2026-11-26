import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Button, Arrow, spring, ease } from '../components/motion'
import { useStore } from '../context/Store'
import { bySlug, galleryFor, pairsFor, SIZES, img, srcSet, SHIPPING, RETURNS } from '../data/products'
import { SIZE_CHART } from '../data/sizing'
import useDialog from '../components/useDialog'
import NotFound from './NotFound'

// Swipeable on touch (native scroll-snap), thumbnails + hover zoom on desktop.
function Gallery({ p, colourName }) {
  const shots = galleryFor(p)
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(null)
  const track = useRef(null)

  const goTo = (k) => {
    const el = track.current
    if (!el) return
    el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' })
    setI(k)
  }
  const onScroll = () => {
    const el = track.current
    if (el) setI(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="pdp-gallery">
      <div className="pdp-main">
        <div className="pdp-track" ref={track} onScroll={onScroll} data-lenis-prevent tabIndex={0} aria-label={`${p.name} photos, swipe for more`}>
          {shots.map((s, k) => (
            <figure
              key={k}
              className="pdp-slide"
              data-cursor="zoom"
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return
                const r = e.currentTarget.getBoundingClientRect()
                setZoom({ k, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
              }}
              onPointerLeave={() => setZoom(null)}
            >
              <img
                src={img(s.id, 900, `&h=1125${s.extra}`)}
                srcSet={srcSet(s.id, 1.25, [480, 720, 960, 1200], s.extra)}
                sizes="(max-width: 980px) 100vw, 52vw"
                alt={`${p.alt}${s.label === 'Detail' ? ', close-up detail' : ''}`}
                loading={k === 0 ? 'eager' : 'lazy'}
                style={zoom?.k === k ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            </figure>
          ))}
        </div>
        <span className="pdp-count" aria-live="polite">{i + 1} / {shots.length}</span>
        {colourName !== p.colours[0].name && <span className="pdp-colour-note">Photo shows {p.colours[0].name}. {colourName} photos coming soon.</span>}
      </div>
      <div className="pdp-thumbs" role="tablist" aria-label="Choose photo">
        {shots.map((s, k) => (
          <motion.button key={k} role="tab" aria-selected={i === k} aria-label={`Photo ${k + 1}${s.label === 'Detail' ? ' (detail)' : ''}`} className={i === k ? 'is-active' : ''} onClick={() => goTo(k)} whileHover={{ y: -4 }} whileTap={{ scale: 0.94 }} transition={spring}>
            <img src={img(s.id, 220, `&h=220${s.extra}`)} alt="" loading="lazy" />
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function SizeGuide({ open, onClose, p }) {
  const ref = useRef(null)
  useDialog(open, onClose, ref)
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="drawer-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div ref={ref} className="modal" role="dialog" aria-modal="true" aria-labelledby="sg-title" data-lenis-prevent tabIndex={-1} initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={spring}>
            <div className="drawer-head"><h2 id="sg-title">Size guide</h2><button className="icon-btn" onClick={onClose} aria-label="Close size guide">✕</button></div>
            <p className="fine">Find the column that matches your body, not the garment. All numbers are body measurements in cm, up to and including the number shown.</p>
            <table className="size-table">
              <thead><tr><th scope="col">Size</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hips</th><th scope="col">UK / NG</th></tr></thead>
              <tbody>
                {SIZE_CHART.map((r, k) => <tr key={r.size}><th scope="row">{r.size}</th><td>{r.bust}</td><td>{r.waist}</td><td>{r.hips}</td><td>{6 + k * 2}</td></tr>)}
                <tr><th scope="row">2X</th><td>103+</td><td>85+</td><td>111+</td><td>16</td></tr>
              </tbody>
            </table>
            <dl className="fit-rules">
              <div><dt>Tops and blouses</dt><dd>Go by bust.</dd></div>
              <div><dt>Trousers</dt><dd>Go by the larger of waist and hips.</dd></div>
              <div><dt>Dresses</dt><dd>Go by the largest of bust, waist and hips.</dd></div>
              <div><dt>Coat</dt><dd>Cut oversized. Take one size down for a closer fit.</dd></div>
            </dl>
            {p && <p className="fine"><strong>{p.name}:</strong> {p.specs.Fit}</p>}
            <p className="fine">Not sure? Enter your measurements in the <Link to={p ? `/studio?piece=${p.slug}` : '/studio'} onClick={onClose}>studio</Link> and each piece gets its own suggestion.</p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default function Product() {
  const { slug } = useParams()
  const p = bySlug(slug)
  const { format, fmt, sum, addToBag, setBagOpen, notify, isSaved, toggleSaved } = useStore()
  const navigate = useNavigate()
  const [colour, setColour] = useState(0)
  const [size, setSize] = useState(p?.oneSize ? 'One size' : null)
  const [error, setError] = useState(false)
  const [guide, setGuide] = useState(false)
  const [added, setAdded] = useState(false)
  const [sticky, setSticky] = useState(false)
  const buyRef = useRef(null)

  // Sticky add bar once the main buttons scroll out of view.
  useEffect(() => {
    const el = buyRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [p])

  if (!p) return <NotFound />
  const pair = pairsFor(p, 3)
  const saved = isSaved(p.slug)
  const colourName = p.colours[colour].name

  const needSize = () => {
    if (size) return false
    setError(true)
    document.getElementById('size-field')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return true
  }
  const add = () => {
    if (needSize()) return
    if (addToBag(p.slug, { size, colour: colourName })) {
      setAdded(true)
      setTimeout(() => setAdded(false), 1600)
    }
  }
  const buyNow = () => {
    if (needSize()) return
    navigate('/checkout', { state: { buyNow: { slug: p.slug, size, colour: colourName } } })
  }

  // Add this piece plus the pairings, in the chosen size where it's in stock.
  const lookParts = pair.filter((x) => x.oneSize || (size && !x.soldOut.includes(size)))
  const addLook = () => {
    if (needSize()) return
    addToBag(p.slug, { size, colour: colourName }, true)
    lookParts.forEach((x) => addToBag(x.slug, { size: x.oneSize ? 'One size' : size }, true))
    const skipped = pair.filter((x) => !lookParts.includes(x))
    notify(`Added ${lookParts.length + 1} pieces in ${size}${skipped.length ? `. ${skipped.map((s) => s.name).join(', ')} not added: sold out in ${size}` : ''}`)
    setBagOpen(true)
  }

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: p.name, url })
      else {
        await navigator.clipboard.writeText(url)
        notify('Link copied')
      }
    } catch {
      /* share cancelled */
    }
  }

  return (
    <Page title={`${p.name} | Cantica`} className="inner pdp">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to={`/shop?c=${p.category}`}>{p.kind}</Link><span>/</span><span aria-current="page">{p.name}</span>
      </nav>

      <div className="pdp-grid">
        <Gallery p={p} colourName={colourName} />

        <div className="pdp-info">
          <div className="pdp-title">
            <h1>{p.name}</h1>
            <div className="pdp-actions">
              <motion.button className="icon-btn" onClick={share} whileTap={{ scale: 0.85 }} aria-label="Share" data-cursor="hover">
                <svg viewBox="0 0 24 24" width="18" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </motion.button>
              <motion.button className={`icon-btn ${saved ? 'is-on' : ''}`} onClick={() => toggleSaved(p.slug)} whileTap={{ scale: 0.7 }} animate={saved ? { scale: [1, 1.25, 1] } : {}} aria-pressed={saved} aria-label={saved ? 'Saved. Remove from saved' : 'Save for later'} data-cursor="hover">
                <svg viewBox="0 0 24 24" width="18" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" /></svg>
              </motion.button>
            </div>
          </div>
          <p className="pdp-sub">{p.kind} · Debut collection · <span className="tag">Demo price</span></p>
          <p className="pdp-price">{format(p.price)}</p>
          <ul className="pdp-trust">
            <li>Lagos delivery {SHIPPING[0].eta}, from {format(SHIPPING[0].usd)}</li>
            <li>{RETURNS}</li>
          </ul>

          <p className="pdp-note">{p.note}</p>

          <fieldset className="pdp-field">
            <legend>Colour <span>{colourName}</span></legend>
            <div className="swatches">
              {p.colours.map((c, k) => (
                <button key={c.name} className={`swatch ${colour === k ? 'is-active' : ''}`} onClick={() => setColour(k)} aria-label={c.name} aria-pressed={colour === k} title={c.name}>
                  <i style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          {!p.oneSize && (
            <fieldset className={`pdp-field ${error ? 'has-error' : ''}`} id="size-field">
              <legend>Size {size && <span>{size}</span>} <button type="button" className="link-btn" onClick={() => setGuide(true)}>Size guide</button></legend>
              <motion.div className="sizes" animate={error ? { x: [0, -8, 8, -5, 5, 0] } : {}} transition={{ duration: 0.4 }}>
                {SIZES.map((s) => {
                  const out = p.soldOut.includes(s)
                  return (
                    <button
                      key={s}
                      className={`size ${size === s ? 'is-active' : ''} ${out ? 'is-out' : ''}`}
                      onClick={() => {
                        if (out) return notify(`${s} is sold out. In the real store you'd get an email when it's back.`)
                        setSize(s)
                        setError(false)
                      }}
                      aria-pressed={size === s}
                      aria-label={out ? `${s}, sold out` : s}
                    >
                      {s}
                      {out && <small aria-hidden="true">Sold out</small>}
                      {size === s && <motion.span layoutId="size-ring" className="size-ring" transition={spring} />}
                    </button>
                  )
                })}
              </motion.div>
              {error && <p className="field-error" role="alert">Choose a size first.</p>}
            </fieldset>
          )}

          <dl className="pdp-specs">
            {Object.entries(p.specs).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>

          <div className="pdp-buy" ref={buyRef}>
            <Button onClick={add} className="grow" icon={added ? '✓' : <Arrow />}>{added ? 'Added to bag' : 'Add to bag'}</Button>
            <Button variant="ghost" onClick={buyNow}>Buy now</Button>
          </div>
          <div className="pdp-buy-alt">
            <Link to={`/studio?piece=${p.slug}&colour=${colour}`} className="link-arrow" data-cursor="style">Try it on your measurements <Arrow /></Link>
            <button className="link-btn" onClick={() => setBagOpen(true)}>View bag</button>
          </div>
        </div>
      </div>

      <section className="pair">
        <div className="section-head">
          <div>
            <h2 className="display-md">Pair it with</h2>
            <p className="fine">Chosen to go with a {p.kind.toLowerCase()}.</p>
          </div>
          <div className="pair-look">
            <span>Whole look <strong>{fmt(sum([[p.price], ...lookParts.map((x) => [x.price])]))}</strong></span>
            <Button variant="ghost" onClick={addLook}>{size ? `Add the look in ${size}` : 'Add the look'}</Button>
          </div>
        </div>
        <div className="pair-row">
          {pair.map((x) => (
            <motion.article key={x.slug} className="pair-card" whileHover={{ y: -6 }} transition={spring}>
              <Link to={`/product/${x.slug}`} data-cursor="view">
                <img src={img(x.photo, 500, '&h=560')} srcSet={srcSet(x.photo, 1.12, [300, 500, 700])} sizes="(max-width: 520px) 50vw, 25vw" alt={x.alt} loading="lazy" />
              </Link>
              <div>
                <Link to={`/product/${x.slug}`}>{x.name}</Link>
                <span>{format(x.price)}</span>
              </div>
              {size && !x.oneSize && x.soldOut.includes(size) && <small className="fine">Sold out in {size}</small>}
            </motion.article>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {sticky && (
          <motion.div className="sticky-buy" initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ duration: 0.3, ease }}>
            <img src={img(p.photo, 80, '&h=100')} alt="" />
            <div>
              <strong>{p.name}</strong>
              <span>{format(p.price)} · {colourName}{size ? ` · ${size}` : ''}</span>
            </div>
            <Button onClick={add} icon={added ? '✓' : null}>{added ? 'Added' : size ? 'Add to bag' : 'Choose size'}</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <SizeGuide open={guide} onClose={() => setGuide(false)} p={p} />
    </Page>
  )
}
