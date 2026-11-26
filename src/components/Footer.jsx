import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { RollText, spring } from './motion'

const PAY = ['Visa', 'Mastercard', 'Verve', 'Apple Pay', 'Google Pay', 'Paystack', 'Bank transfer']

export default function Footer() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle | error | done
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

  const submit = (e) => {
    e.preventDefault()
    if (!valid) return setState('error')
    setState('done')
    setEmail('')
  }

  return (
    <footer className="site-footer">
      <div className="footer-giant" aria-hidden="true">CANTICA</div>
      <div className="footer-top">
        <form className="newsletter" onSubmit={submit} noValidate>
          <h2>Newsletter</h2>
          <div className={`nl-field ${state === 'error' ? 'has-error' : ''}`}>
            <label htmlFor="nl-email" className="sr-only">Email address</label>
            <input
              id="nl-email"
              type="email"
              placeholder="EMAIL ADDRESS"
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (state !== 'idle') setState('idle') }}
              aria-invalid={state === 'error'}
              aria-describedby="nl-msg"
              autoComplete="email"
            />
            <motion.button type="submit" whileTap={{ scale: 0.94 }} data-cursor="hover"><RollText>Subscribe</RollText></motion.button>
            <motion.span className="nl-line" animate={{ scaleX: email ? 1 : 0.0001 }} transition={spring} />
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={state} id="nl-msg" className={`nl-msg ${state}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {state === 'error' && 'Enter a valid email, like you@example.com.'}
              {state === 'done' && 'Thanks! This is a concept store, so your email wasn’t saved anywhere.'}
              {state === 'idle' && 'Launch news only. Concept demo: emails are not stored.'}
            </motion.p>
          </AnimatePresence>
        </form>

        <nav className="footer-links" aria-label="Social and contact">
          <a href="https://wa.me/2348125089648" target="_blank" rel="noreferrer" data-cursor="hover"><RollText>WhatsApp</RollText></a>
          <span title="Coming soon">Instagram <em>soon</em></span>
          <span title="Coming soon">TikTok <em>soon</em></span>
          <a href="mailto:hello@cantica.ng" data-cursor="hover"><RollText>hello@cantica.ng</RollText></a>
        </nav>
      </div>

      <div className="footer-mid">
        <ul className="pay-list" aria-label="Payment methods shown at checkout (demo only)">
          {PAY.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <nav className="footer-nav" aria-label="Footer">
          <Link to="/shop" data-cursor="hover"><RollText>Shop</RollText></Link>
          <Link to="/studio" data-cursor="hover"><RollText>Studio</RollText></Link>
          <Link to="/story" data-cursor="hover"><RollText>Story</RollText></Link>
          <Link to="/contact" data-cursor="hover"><RollText>Contact</RollText></Link>
        </nav>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Cantica · Concept store · Website by Gojo</span>
        <nav aria-label="Policies">
          <Link to="/policies/refund" data-cursor="hover">Refund policy</Link>
          <Link to="/policies/shipping" data-cursor="hover">Shipping policy</Link>
          <Link to="/policies/privacy" data-cursor="hover">Privacy</Link>
        </nav>
      </div>
    </footer>
  )
}
