import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../context/Store'
import { img, srcSet, SIZES } from '../data/products'
import { spring, ease } from './motion'

export default function ProductCard({ p, index = 0 }) {
  const { format, addToBag, isSaved, toggleSaved } = useStore()
  const [quick, setQuick] = useState(false)
  const [colour, setColour] = useState(0)
  const second = p.gallery?.[0]
  const saved = isSaved(p.slug)

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.4, ease, delay: (index % 3) * 0.05 }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setQuick(false)}
    >
      <Link to={`/product/${p.slug}`} className="product-media" data-cursor="view" aria-label={`${p.name}, ${format(p.price)}`}>
        <img src={img(p.photo, 600, '&h=750')} srcSet={srcSet(p.photo, 1.25, [320, 480, 640, 800])} sizes="(max-width: 340px) 100vw, (max-width: 800px) 50vw, 33vw" alt={p.alt} loading="lazy" className="pm-main" />
        <img
          src={second ? img(second, 600, '&h=750') : img(p.photo, 600, '&h=750&crop=focalpoint&fp-y=.4&fp-z=1.6')}
          alt=""
          loading="lazy"
          className="pm-alt"
          aria-hidden="true"
        />
        <span className="pm-index">0{index + 1}</span>
      </Link>
      <button className={`pm-save ${saved ? 'is-on' : ''}`} onClick={() => toggleSaved(p.slug)} aria-pressed={saved} aria-label={saved ? `Remove ${p.name} from saved` : `Save ${p.name}`}>
        <svg viewBox="0 0 24 24" width="16" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" /></svg>
      </button>

      <div className="product-info">
        <div>
          <small>{p.kind}</small>
          <h3><Link to={`/product/${p.slug}`} data-cursor="hover">{p.name}</Link></h3>
        </div>
        <span className="price">{format(p.price)}</span>
      </div>

      <div className="product-quick">
        <AnimatePresence mode="wait" initial={false}>
          {!quick ? (
            <motion.button key="q" className="quick-add" onClick={() => setQuick(true)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} whileTap={{ scale: 0.96 }} aria-expanded={false} data-cursor="hover">
              + Quick add
            </motion.button>
          ) : (
            <motion.div key="s" className="quick-panel" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
              <div className="quick-colours" role="radiogroup" aria-label="Colour">
                {p.colours.map((c, k) => (
                  <button key={c.name} role="radio" aria-checked={colour === k} className={`dot-btn ${colour === k ? 'is-active' : ''}`} onClick={() => setColour(k)} aria-label={c.name} title={c.name}>
                    <i style={{ background: c.hex }} />
                  </button>
                ))}
                <span>{p.colours[colour].name}</span>
                <button className="quick-close" onClick={() => setQuick(false)} aria-label="Close quick add">✕</button>
              </div>
              {p.oneSize ? (
                <button className="quick-add" onClick={() => { addToBag(p.slug, { colour: p.colours[colour].name }); setQuick(false) }}>Add · One size</button>
              ) : (
                <div className="quick-sizes" role="group" aria-label="Choose size to add">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      disabled={p.soldOut.includes(s)}
                      onClick={() => {
                        addToBag(p.slug, { size: s, colour: p.colours[colour].name })
                        setQuick(false)
                      }}
                      aria-label={p.soldOut.includes(s) ? `${s} sold out` : `Add ${p.name}, ${p.colours[colour].name}, size ${s}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  )
}
