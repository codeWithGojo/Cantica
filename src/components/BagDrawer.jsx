import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { useStore } from '../context/Store'
import { img, bySlug } from '../data/products'
import { Button, Arrow, spring, ease } from './motion'
import { CurrencySwitch } from './Header'
import useDialog from './useDialog'

export default function BagDrawer() {
  const { bagOpen, setBagOpen, drawerTab, setDrawerTab, bag, count, subtotal, conv, fmt, format, setQty, saved, toggleSaved } = useStore()
  const navigate = useNavigate()
  const panel = useRef(null)
  const close = () => setBagOpen(false)
  useDialog(bagOpen, close, panel)

  const go = (to) => {
    close()
    navigate(to)
  }

  return (
    <AnimatePresence>
      {bagOpen && (
        <>
          <motion.div className="drawer-backdrop" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            ref={panel}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={drawerTab === 'bag' ? 'Your bag' : 'Saved pieces'}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { duration: 0.45, ease } }}
            exit={{ x: '100%', transition: { duration: 0.3, ease } }}
          >
            <div className="drawer-head">
              <LayoutGroup id="drawer-tabs">
                <div className="drawer-tabs" role="tablist">
                  {[
                    ['bag', `Bag`, count],
                    ['saved', 'Saved', saved.length],
                  ].map(([id, label, n]) => (
                    <button key={id} role="tab" aria-selected={drawerTab === id} className={drawerTab === id ? 'is-active' : ''} onClick={() => setDrawerTab(id)}>
                      {drawerTab === id && <motion.span layoutId="drawer-tab" className="seg-pill" transition={spring} />}
                      <span>{label} <sup>{n}</sup></span>
                    </button>
                  ))}
                </div>
              </LayoutGroup>
              <motion.button className="icon-btn" onClick={close} whileHover={{ rotate: 90 }} whileTap={{ scale: 0.85 }} transition={spring} aria-label="Close">✕</motion.button>
            </div>

            {drawerTab === 'saved' ? (
              <div className="drawer-body" data-lenis-prevent>
                {saved.length === 0 ? (
                  <div className="drawer-empty">
                    <p className="display-sm">No saved pieces.</p>
                    <p>Tap the heart on any product to keep it here, even after you close the browser.</p>
                  </div>
                ) : (
                  <ul className="drawer-lines">
                    {saved.map((slug) => {
                      const p = bySlug(slug)
                      if (!p) return null
                      return (
                        <li key={slug}>
                          <img src={img(p.photo, 160, '&h=200')} alt="" />
                          <div>
                            <strong>{p.name}</strong>
                            <span>{p.kind} · {format(p.price)}</span>
                            <button className="link-btn" onClick={() => go(`/product/${slug}`)}>Choose size</button>
                          </div>
                          <div className="line-end">
                            <button className="link-btn" onClick={() => toggleSaved(slug)}>Remove</button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            ) : bag.length === 0 ? (
              <div className="drawer-body">
                <div className="drawer-empty">
                  <p className="display-sm">Your bag is empty.</p>
                  <p>Pieces you add from the shop or the studio land here.</p>
                  <Button onClick={() => go('/shop')} icon={<Arrow />}>Shop the collection</Button>
                </div>
              </div>
            ) : (
              <>
                <div className="drawer-body" data-lenis-prevent>
                  <ul className="drawer-lines">
                    <AnimatePresence initial={false}>
                      {bag.map((l) => (
                        <motion.li key={l.key} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0 }} transition={spring}>
                          <Link to={`/product/${l.slug}`} onClick={close}><img src={img(l.product.photo, 160, '&h=200')} alt="" /></Link>
                          <div>
                            <strong>{l.product.name}</strong>
                            <span>{l.colour} · {l.size}</span>
                            <div className="qty">
                              <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${l.product.name}` : `One fewer ${l.product.name}`}>−</button>
                              <b aria-live="polite">{l.qty}</b>
                              <button onClick={() => setQty(l.key, l.qty + 1)} aria-disabled={l.qty >= 9} className={l.qty >= 9 ? 'is-max' : ''} title={l.qty >= 9 ? 'Maximum 9 per piece' : undefined} aria-label={l.qty >= 9 ? 'Maximum of 9 reached' : `One more ${l.product.name}`}>+</button>
                            </div>
                            {l.qty >= 9 && <small className="qty-note">Maximum 9 per piece</small>}
                          </div>
                          <div className="line-end">
                            <span>{fmt(conv(l.product.price) * l.qty)}</span>
                            <button className="link-btn" onClick={() => setQty(l.key, 0)}>Remove</button>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </div>
                <div className="drawer-foot">
                  <div className="row"><span>Subtotal · {count} item{count === 1 ? '' : 's'}</span><strong>{fmt(subtotal)}</strong></div>
                  <div className="drawer-foot-meta">
                    <CurrencySwitch compact />
                    <p className="fine">Delivery from {format(6)} in Lagos. Demo store: nothing is charged.</p>
                  </div>
                  <Button className="w-full" onClick={() => go('/checkout')} icon={<Arrow />}>Checkout</Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
