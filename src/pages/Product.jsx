import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Button, Arrow, spring, ease } from '../components/motion'
import { useStore } from '../context/Store'
import { bySlug, galleryFor, products, SIZES, img } from '../data/products'
import { SIZE_CHART } from '../components/StudioFigure'
import NotFound from './NotFound'

function Gallery({ p }) {
  const shots = galleryFor(p)
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(null)
  const frame = useRef(null)
  return (
    <div className="pdp-gallery">
      <div
        className="pdp-main"
        ref={frame}
        data-cursor="zoom"
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return
          const r = frame.current.getBoundingClientRect()
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
        }}
        onPointerLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={i}
            src={shots[i].src}
            alt={`${p.alt}${shots[i].label === 'Detail' ? ' — detail' : ''}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: zoom ? 1.8 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            style={{ transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : '50% 50%' }}
          />
        </AnimatePresence>
        <span className="pdp-count">{String(i + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}</span>
      </div>
      <div className="pdp-thumbs" role="tablist" aria-label="Product photos">
        {shots.map((s, k) => (
          <motion.button
            key={k}
            role="tab"
            aria-selected={i === k}
            aria-label={`Photo ${k + 1}${s.label === 'Detail' ? ' (detail)' : ''}`}
            className={i === k ? 'is-active' : ''}
            onClick={() => setI(k)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.94 }}
            transition={spring}
          >
            <img src={s.thumb} alt="" loading="lazy" />
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function SizeGuide({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="drawer-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div className="modal" role="dialog" aria-modal="true" aria-label="Size guide" initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={spring}>
            <div className="drawer-head"><h2>Size guide</h2><button className="icon-btn" onClick={onClose} aria-label="Close size guide">✕</button></div>
            <table className="size-table">
              <thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hips</th></tr></thead>
              <tbody>
                {SIZE_CHART.map((r) => <tr key={r.size}><td>{r.size}</td><td>{r.bust}</td><td>{r.waist}</td><td>{r.hips}</td></tr>)}
                <tr><td>2X</td><td>103+</td><td>85+</td><td>111+</td></tr>
              </tbody>
            </table>
            <p className="fine">Body measurements in cm, up to and including the number shown. Not sure? Enter your measurements in the <Link to="/studio" onClick={onClose}>studio</Link> and we’ll suggest a size.</p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default function Product() {
  const { slug } = useParams()
  const p = bySlug(slug)
  const { format, addToBag, setBagOpen, notify } = useStore()
  const navigate = useNavigate()
  const [colour, setColour] = useState(0)
  const [size, setSize] = useState(p?.oneSize ? 'One size' : null)
  const [error, setError] = useState(false)
  const [more, setMore] = useState(false)
  const [guide, setGuide] = useState(false)
  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState(false)

  if (!p) return <NotFound />
  const pair = products.filter((x) => x.slug !== p.slug).slice(0, 4)

  const add = (buyNow) => {
    if (!size) {
      setError(true)
      return
    }
    addToBag(p.slug, { size, colour: p.colours[colour].name }, buyNow)
    if (buyNow) navigate('/checkout')
    else {
      setAdded(true)
      setTimeout(() => setAdded(false), 1600)
    }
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
    <Page title={`${p.name} — Cantica`} className="inner pdp">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to={`/shop?c=${p.category}`}>{p.kind}</Link><span>/</span><span aria-current="page">{p.name}</span>
      </nav>

      <div className="pdp-grid">
        <Gallery p={p} />

        <div className="pdp-info">
          <div className="pdp-title">
            <h1>{p.name}</h1>
            <div className="pdp-actions">
              <motion.button className="icon-btn" onClick={share} whileTap={{ scale: 0.85 }} aria-label="Share" data-cursor="hover">
                <svg viewBox="0 0 24 24" width="18" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </motion.button>
              <motion.button className={`icon-btn ${saved ? 'is-on' : ''}`} onClick={() => setSaved((s) => !s)} whileTap={{ scale: 0.7 }} animate={saved ? { scale: [1, 1.3, 1] } : {}} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save piece'} data-cursor="hover">
                <svg viewBox="0 0 24 24" width="18" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" /></svg>
              </motion.button>
            </div>
          </div>
          <p className="pdp-sub">{p.kind} · Debut collection · <span className="tag">Concept price</span></p>
          <p className="pdp-price">{format(p.price)}</p>

          <div className={`pdp-desc ${more ? 'is-open' : ''}`}>
            <p>{p.note}</p>
            <AnimatePresence initial={false}>
              {more && (
                <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
                  {p.details.map((d) => <li key={d}>{d}</li>)}
                </motion.ul>
              )}
            </AnimatePresence>
            <button className="link-btn" onClick={() => setMore((m) => !m)} aria-expanded={more}>{more ? 'Show less' : 'Show more'}</button>
          </div>

          <fieldset className="pdp-field">
            <legend>Colour <span>{p.colours[colour].name}</span></legend>
            <div className="swatches">
              {p.colours.map((c, k) => (
                <motion.button key={c.name} className={`swatch ${colour === k ? 'is-active' : ''}`} style={{ '--sw': c.hex }} onClick={() => setColour(k)} aria-label={c.name} aria-pressed={colour === k} whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }} transition={spring} />
              ))}
            </div>
            {colour !== 0 && <p className="fine">Photo shows {p.colours[0].name}.</p>}
          </fieldset>

          {!p.oneSize && (
            <fieldset className={`pdp-field ${error ? 'has-error' : ''}`}>
              <legend>Size {size && <span>{size}</span>} <button type="button" className="link-btn" onClick={() => setGuide(true)}>View size guide</button></legend>
              <motion.div className="sizes" animate={error ? { x: [0, -8, 8, -5, 5, 0] } : {}} transition={{ duration: 0.4 }}>
                {SIZES.map((s) => {
                  const out = p.soldOut.includes(s)
                  return (
                    <motion.button
                      key={s}
                      className={`size ${size === s ? 'is-active' : ''} ${out ? 'is-out' : ''}`}
                      onClick={() => {
                        if (out) return notify(`We'll let you know when ${s} is back (demo)`)
                        setSize(s)
                        setError(false)
                      }}
                      aria-pressed={size === s}
                      aria-label={out ? `${s}, sold out — notify me` : s}
                      whileTap={{ scale: 0.92 }}
                      transition={spring}
                    >
                      {out && <span aria-hidden="true">🔔 </span>}{s}
                      {size === s && <motion.span layoutId="size-ring" className="size-ring" transition={spring} />}
                    </motion.button>
                  )
                })}
              </motion.div>
              {error && <p className="field-error" role="alert">Choose a size first.</p>}
            </fieldset>
          )}

          <div className="pdp-buy">
            <Button onClick={() => add(false)} className="grow" icon={added ? '✓' : <Arrow />}>{added ? 'Added to bag' : 'Add to bag'}</Button>
            <Button variant="ghost" onClick={() => add(true)}>Buy now</Button>
          </div>
          <div className="pdp-buy-alt">
            <Link to={`/studio?piece=${p.slug}`} className="link-arrow" data-cursor="style">Style it on your body in the studio <Arrow /></Link>
            <button className="link-btn" onClick={() => setBagOpen(true)}>View bag</button>
          </div>
        </div>
      </div>

      <section className="pair">
        <div className="section-head">
          <h2 className="display-md">Pair it with</h2>
        </div>
        <div className="pair-row">
          {pair.map((x) => (
            <motion.article key={x.slug} className="pair-card" whileHover={{ y: -6 }} transition={spring}>
              <Link to={`/product/${x.slug}`} data-cursor="view">
                <img src={img(x.photo, 500, '&h=560')} alt={x.alt} loading="lazy" />
              </Link>
              <div>
                <Link to={`/product/${x.slug}`}>{x.name}</Link>
                <span>{format(x.price)}</span>
              </div>
              <button className="link-btn" onClick={() => (x.oneSize ? addToBag(x.slug, {}) : navigate(`/product/${x.slug}`))}>
                {x.oneSize ? '+ Add to bag' : 'Choose size'}
              </button>
            </motion.article>
          ))}
        </div>
      </section>

      <SizeGuide open={guide} onClose={() => setGuide(false)} />
    </Page>
  )
}
