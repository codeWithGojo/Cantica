import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../context/Store'
import { img } from '../data/products'
import { Button, Arrow, spring, ease } from './motion'
import { CurrencySwitch } from './Header'

export default function BagDrawer() {
  const { bagOpen, setBagOpen, bag, count, subtotal, format, setQty } = useStore()
  const navigate = useNavigate()
  const panel = useRef(null)

  useEffect(() => {
    if (!bagOpen) return
    window.__lenis?.stop()
    const onKey = (e) => e.key === 'Escape' && setBagOpen(false)
    window.addEventListener('keydown', onKey)
    setTimeout(() => panel.current?.querySelector('button')?.focus(), 50)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.__lenis?.start()
    }
  }, [bagOpen, setBagOpen])

  return (
    <AnimatePresence>
      {bagOpen && (
        <>
          <motion.div className="drawer-backdrop" onClick={() => setBagOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            ref={panel}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { duration: 0.5, ease } }}
            exit={{ x: '100%', transition: { duration: 0.35, ease } }}
            data-lenis-prevent
          >
            <div className="drawer-head">
              <h2>Bag <sup>{count}</sup></h2>
              <motion.button className="icon-btn" onClick={() => setBagOpen(false)} whileHover={{ rotate: 90 }} whileTap={{ scale: 0.85 }} transition={spring} aria-label="Close bag">✕</motion.button>
            </div>
            <CurrencySwitch compact />

            {bag.length === 0 ? (
              <div className="drawer-empty">
                <p className="display-sm">Nothing here yet.</p>
                <p>Pieces you add from the shop or the studio land here.</p>
                <Button onClick={() => { setBagOpen(false); navigate('/shop') }} icon={<Arrow />}>Explore the shop</Button>
              </div>
            ) : (
              <>
                <ul className="drawer-lines">
                  <AnimatePresence initial={false}>
                    {bag.map((l) => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0, marginBottom: 0 }} transition={spring}>
                        <img src={img(l.product.photo, 160, '&h=200')} alt="" />
                        <div>
                          <strong>{l.product.name}</strong>
                          <span>{l.colour} · {l.size}</span>
                          <div className="qty">
                            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Remove one ${l.product.name}`}>−</button>
                            <motion.b key={l.qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{l.qty}</motion.b>
                            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Add one ${l.product.name}`}>+</button>
                          </div>
                        </div>
                        <div className="line-end">
                          <span>{format(l.qty * l.product.price)}</span>
                          <button className="link-btn" onClick={() => setQty(l.key, 0)}>Remove</button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="drawer-foot">
                  <div className="row"><span>Subtotal</span><strong>{format(subtotal)}</strong></div>
                  <p className="fine">Delivery is calculated at checkout. Concept store: no payment is taken.</p>
                  <Button className="w-full" onClick={() => { setBagOpen(false); navigate('/checkout') }} icon={<Arrow />}>Checkout</Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
