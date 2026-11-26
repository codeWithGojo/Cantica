import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Button, Arrow, spring, ease } from '../components/motion'
import { CurrencySwitch } from '../components/Header'
import SwipeConfirm from '../components/SwipeConfirm'
import { useStore } from '../context/Store'
import { img, SHIPPING } from '../data/products'

const STEPS = ['Contact', 'Delivery', 'Payment']
const METHODS = [
  { id: 'card', label: 'Card', note: 'Visa, Mastercard, Verve' },
  { id: 'paystack', label: 'Paystack', note: 'Pay with bank app or USSD' },
  { id: 'transfer', label: 'Bank transfer', note: 'Account details by email' },
]

const rules = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email, like you@example.com.'),
  phone: (v) => (/^\+?[\d\s-]{7,16}$/.test(v) ? '' : 'Enter a phone number with 7–15 digits.'),
  name: (v) => (v.trim().length >= 2 ? '' : 'Enter the name for delivery.'),
  address: (v) => (v.trim().length >= 6 ? '' : 'Enter a street address.'),
  city: (v) => (v.trim().length >= 2 ? '' : 'Enter a city.'),
}
const STEP_FIELDS = [['email', 'phone'], ['name', 'address', 'city'], []]

function Field({ id, label, value, onChange, error, type = 'text', autoComplete, placeholder }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}</span>
      <input id={id} type={type} value={value} onChange={(e) => onChange(id, e.target.value)} autoComplete={autoComplete} placeholder={placeholder} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
      <AnimatePresence>
        {error && <motion.small id={`${id}-err`} className="field-error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.small>}
      </AnimatePresence>
    </label>
  )
}

export default function Checkout() {
  const { bag, subtotal, format, currency, rate, clearBag } = useStore()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ email: '', phone: '', name: '', address: '', city: '', zone: 'lagos', method: 'card' })
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)
  const [order, setOrder] = useState(null)

  const zone = SHIPPING.find((z) => z.id === form.zone)
  const shipping = bag.length ? zone.usd : 0
  const total = subtotal + shipping

  const update = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: rules[k]?.(v) || '' }))
  }
  const validate = (s) => {
    const next = {}
    STEP_FIELDS[s].forEach((k) => { const m = rules[k](form[k]); if (m) next[k] = m })
    setErrors(next)
    if (Object.keys(next).length) {
      setTimeout(() => document.getElementById(Object.keys(next)[0])?.focus(), 30)
      return false
    }
    return true
  }
  const next = () => validate(step) && setStep((s) => s + 1)

  const place = () => {
    if (!validate(0) || !validate(1)) return
    setPlacing(true)
    setTimeout(() => {
      setOrder({
        id: 'CNT-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
        total: format(total),
        lines: bag.map((l) => `${l.qty} × ${l.product.name} (${l.colour}, ${l.size})`),
        zone: zone.label,
        eta: zone.eta,
        currency,
      })
      clearBag()
      setPlacing(false)
      window.scrollTo({ top: 0 })
    }, 1300)
  }

  if (order) {
    return (
      <Page title="Order placed — Cantica" className="inner checkout-done">
        <motion.div className="done-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <motion.svg viewBox="0 0 52 52" className="done-check" aria-hidden="true">
            <motion.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
            <motion.path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.4 }} />
          </motion.svg>
          <p className="eyebrow">Demo order {order.id}</p>
          <h1 className="display-lg">You dared. <span className="accent-text">It’s yours.</span></h1>
          <p className="lead">In a real launch this would ship to {order.zone} in {order.eta}. This is a concept store, so nothing was charged, saved or sent.</p>
          <ul className="done-lines">{order.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          <p className="done-total">Total <strong>{order.total}</strong></p>
          <Button to="/shop" icon={<Arrow />}>Keep exploring</Button>
        </motion.div>
      </Page>
    )
  }

  if (!bag.length) {
    return (
      <Page title="Checkout — Cantica" className="inner">
        <div className="empty-state big">
          <p className="eyebrow">Checkout</p>
          <h1 className="display-lg">Your bag is empty.</h1>
          <p className="lead">Add a piece from the shop, or build a whole look in the studio.</p>
          <div className="row-gap">
            <Button to="/shop" icon={<Arrow />}>Go to shop</Button>
            <Button to="/studio" variant="ghost">Open studio</Button>
          </div>
        </div>
      </Page>
    )
  }

  return (
    <Page title="Checkout — Cantica" className="inner checkout">
      <header className="checkout-head">
        <h1 className="display-md">Checkout</h1>
        <ol className="stepper" aria-label="Checkout steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              <button onClick={() => i < step && setStep(i)} disabled={i > step}>
                <span>{i < step ? '✓' : i + 1}</span>{s}
              </button>
              {i === step && <motion.i layoutId="step-line" transition={spring} />}
            </li>
          ))}
        </ol>
      </header>

      <div className="checkout-grid">
        <div className="checkout-form">
          <div className="demo-note" role="note">
            <strong>Concept checkout.</strong> Try every step. No card details are asked for, and no order is sent or charged.
          </div>
          <AnimatePresence mode="wait">
            <motion.section key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3, ease }} className="step-panel">
              {step === 0 && (
                <>
                  <h2>Contact</h2>
                  <Field id="email" label="Email" type="email" value={form.email} onChange={update} error={errors.email} autoComplete="email" placeholder="you@example.com" />
                  <Field id="phone" label="Phone" type="tel" value={form.phone} onChange={update} error={errors.phone} autoComplete="tel" placeholder="+234 801 234 5678" />
                </>
              )}
              {step === 1 && (
                <>
                  <h2>Delivery</h2>
                  <Field id="name" label="Full name" value={form.name} onChange={update} error={errors.name} autoComplete="name" />
                  <Field id="address" label="Street address" value={form.address} onChange={update} error={errors.address} autoComplete="street-address" />
                  <Field id="city" label="City" value={form.city} onChange={update} error={errors.city} autoComplete="address-level2" />
                  <fieldset className="options">
                    <legend>Delivery zone</legend>
                    {SHIPPING.map((z) => (
                      <label key={z.id} className={`option ${form.zone === z.id ? 'is-active' : ''}`}>
                        <input type="radio" name="zone" value={z.id} checked={form.zone === z.id} onChange={() => update('zone', z.id)} />
                        <span><strong>{z.label}</strong><small>{z.eta}</small></span>
                        <b>{format(z.usd)}</b>
                        {form.zone === z.id && <motion.i layoutId="zone-bg" className="option-bg" transition={spring} />}
                      </label>
                    ))}
                  </fieldset>
                </>
              )}
              {step === 2 && (
                <>
                  <h2>Payment</h2>
                  <fieldset className="options">
                    <legend>Method</legend>
                    {METHODS.map((m) => (
                      <label key={m.id} className={`option ${form.method === m.id ? 'is-active' : ''}`}>
                        <input type="radio" name="method" value={m.id} checked={form.method === m.id} onChange={() => update('method', m.id)} />
                        <span><strong>{m.label}</strong><small>{m.note}</small></span>
                        {form.method === m.id && <motion.i layoutId="method-bg" className="option-bg" transition={spring} />}
                      </label>
                    ))}
                  </fieldset>
                  <p className="fine">Payment is switched off in this concept. Placing the order shows the confirmation screen only.</p>
                  <div className="review">
                    <p><span>Contact</span>{form.email} · {form.phone}</p>
                    <p><span>Ship to</span>{form.name}, {form.address}, {form.city} ({zone.label})</p>
                  </div>
                </>
              )}
            </motion.section>
          </AnimatePresence>

          <div className="step-nav">
            {step > 0 ? <button className="link-btn" onClick={() => setStep((s) => s - 1)}>← Back</button> : <Link className="link-btn" to="/shop">← Continue shopping</Link>}
            {step < 2 ? (
              <Button onClick={next} icon={<Arrow />}>Continue to {STEPS[step + 1].toLowerCase()}</Button>
            ) : (
              <SwipeConfirm label={`Swipe to place demo order · ${format(total)}`} busy={placing} onConfirm={place} />
            )}
          </div>
        </div>

        <aside className="summary">
          <div className="summary-head">
            <h2>Order summary</h2>
            <CurrencySwitch compact />
          </div>
          <ul>
            {bag.map((l) => (
              <li key={l.key}>
                <span className="summary-img"><img src={img(l.product.photo, 120, '&h=150')} alt="" /><b>{l.qty}</b></span>
                <span><strong>{l.product.name}</strong><small>{l.colour} · {l.size}</small></span>
                <span>{format(l.qty * l.product.price)}</span>
              </li>
            ))}
          </ul>
          <div className="row"><span>Subtotal</span><span>{format(subtotal)}</span></div>
          <div className="row"><span>Delivery · {zone.label}</span><span>{format(shipping)}</span></div>
          <div className="row total"><span>Total</span><motion.strong key={`${currency}-${total}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{format(total)}</motion.strong></div>
          <p className="fine">
            {currency === 'NGN'
              ? `Converted at ₦${Math.round(rate.value).toLocaleString()} per $1${rate.live ? ' (live rate)' : ' (saved rate, live rate unavailable)'}, rounded to the nearest ₦50.`
              : 'Prices in US dollars. Switch to ₦ NGN to see naira.'}
          </p>
        </aside>
      </div>
    </Page>
  )
}
