import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../context/Store'
import { img, SIZES } from '../data/products'
import { spring, ease } from './motion'

export default function ProductCard({ p, index = 0 }) {
  const { format, addToBag } = useStore()
  const [quick, setQuick] = useState(false)
  const second = p.gallery?.[0]

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.4, ease, delay: (index % 3) * 0.06 }}
      onPointerLeave={() => setQuick(false)}
    >
      <Link to={`/product/${p.slug}`} className="product-media" data-cursor="view" aria-label={`${p.name}, ${format(p.price)}`}>
        <img src={img(p.photo, 700, '&h=900')} alt={p.alt} loading="lazy" className="pm-main" />
        <img
          src={second ? img(second, 700, '&h=900') : img(p.photo, 700, '&h=900&crop=focalpoint&fp-y=.4&fp-z=1.6')}
          alt=""
          loading="lazy"
          className="pm-alt"
          aria-hidden="true"
        />
        <span className="pm-index">0{index + 1}</span>
      </Link>

      <div className="product-quick">
        <AnimatePresence mode="wait" initial={false}>
          {!quick ? (
            <motion.button
              key="q"
              className="quick-add"
              onClick={() => (p.oneSize ? addToBag(p.slug, {}) : setQuick(true))}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              whileTap={{ scale: 0.95 }}
              data-cursor="hover"
            >
              + Quick add
            </motion.button>
          ) : (
            <motion.div key="s" className="quick-sizes" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
              {SIZES.map((s) => (
                <button
                  key={s}
                  disabled={p.soldOut.includes(s)}
                  onClick={() => {
                    addToBag(p.slug, { size: s })
                    setQuick(false)
                  }}
                  aria-label={`Add ${p.name} size ${s}`}
                  data-cursor="hover"
                >
                  {s}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="product-info">
        <div>
          <small>{p.kind}</small>
          <h3><Link to={`/product/${p.slug}`} data-cursor="hover">{p.name}</Link></h3>
        </div>
        <span className="price">{format(p.price)}</span>
      </div>
      <div className="product-colours" aria-label={`Colours: ${p.colours.map((c) => c.name).join(', ')}`}>
        {p.colours.map((c) => <span key={c.name} style={{ background: c.hex }} />)}
      </div>
    </motion.article>
  )
}
