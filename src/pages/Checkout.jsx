import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Button, Arrow, spring, ease } from '../components/motion'
import { CurrencySwitch } from '../components/Header'
import SwipeConfirm from '../components/SwipeConfirm'
import { useStore } from '../context/Store'
import { img, SHIPPING, NG_STATES, COUNTRIES, bySlug, RETURNS } from '../data/products'

const STEPS = ['Contact', 'Delivery', 'Payment']
const METHODS = [
  { id: 'card', label: 'Card', note: 'Visa, Mastercard, Verve' },
  { id: 'paystack', label: 'Paystack', note: 'Bank app, USSD or card' },
  { id: 'transfer', label: 'Bank transfer', note: 'Account details by email' },
]

export const phoneDigits = (v) => v.replace(/\D/g, '')
const rules = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email, like you@example.com.'),
  phone: (v) => {
    if (/[^\d\s()+-]/.test(v)) return 'Use digits, spaces, brackets, + or - only.'
    const n = phoneDigits(v).length
    return n >= 7 && n <= 15 ? '' : 'Enter a phone number with 7 to 15 digits.'
  },
  name: (v) => (v.trim().length >= 2 ? '' : 'Enter the name for delivery.'),
  address: (v) => (v.trim().length >= 6 ? '' : 'Enter a street address, like 12 Admiralty Way.'),
  city: (v) => (v.trim().length >= 2 ? '' : 'Enter a city or town.'),
  region: (v, f) => (v ? '' : f.zone === 'intl' ? 'Choose a country.' : 'Choose a state.'),
}
const STEP_FIELDS = [['email', 'phone'], ['name', 'address', 'city', 'region'], []]

function Field({ id, label, value, onChange, error, type = 'text', autoComplete, placeholder, inputMode, hint }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}</span>
      <input id={id} name={id} type={type} value={value} onChange={(e) => onChange(id, e.target.value)} autoComplete={autoComplete} placeholder={placeholder} inputMode={inputMode} enterKeyHint="next" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined} />
      {hint && !error && <small id={`${id}-hint`} className="fine">{hint}</small>}
      <AnimatePresence>
        {error && <motion.small id={`${id}-err`} className="field-error" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.small>}
      </AnimatePresence>
    </label>
  )
}

export default function Checkout() {
  const { bag, fmt, conv, sum, currency, rate, setQty } = useStore()
  const location = useLocation()
  const buyNow = location.state?.buyNow
  const lines = useMemo(() => {
    if (buyNow && bySlug(buyNow.slug)) return [{ ...buyNow, key: 'buy-now', qty: 1, product: bySlug(buyNow.slug) }]
    return bag
  }, [buyNow, bag])

  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ email: '', phone: '', name: '', address: '', city: '', zone: 'lagos', region: 'Lagos', method: 'card' })
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)
  const [order, setOrder] = useState(null)
  const [summaryOpen, setSummaryOpen] = useState(false)

  const zone = SHIPPING.find((z) => z.id === form.zone)
  const subtotal = sum(lines.map((l) => [l.product.price, l.qty]))
  const shipping = lines.length ? conv(zone.usd) : 0
  const total = subtotal + shipping

  const update = (k, v) => {
    const next = { ...form, [k]: v }
    if (k === 'zone') next.region = v === 'lagos' ? 'Lagos' : ''
    setForm(next)
    if (k === 'zone') setErrors((e) => ({ ...e, region: '' }))
    else if (errors[k]) setErrors((e) => ({ ...e, [k]: rules[k]?.(v, next) || '' }))
  }
  const validate = (s) => {
    const next = {}
    STEP_FIELDS[s].forEach((k) => {
      const m = rules[k](form[k], form)
      if (m) next[k] = m
    })
    setErrors(next)
    if (Object.keys(next).length) {
      setTimeout(() => document.getElementById(Object.keys(next)[0])?.focus(), 30)
      return false
    }
    return true
  }

  const place = () => {
    if (placing) return
    if (!validate(0)) return setStep(0)
    if (!validate(1)) return setStep(1)
    setPlacing(true)
    setTimeout(() => {
      setOrder({
        id: 'CNT-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
        total: fmt(total),
        lines: lines.map((l) => `${l.qty} × ${l.product.name} (${l.colour}, ${l.size})`),
        zone: form.zone === 'intl' ? form.region : `${form.region}, Nigeria`,
        eta: zone.eta,
      })
      if (!buyNow) lines.forEach((l) => setQty(l.key, 0))
      setPlacing(false)
      window.scrollTo({ top: 0 })
    }, 1100)
  }

  const submit = (e) => {
    e.preventDefault()
    if (step < 2) {
      if (validate(step)) setStep((s) => s + 1)
    } else place()
  }

  if (order) {
    return (
      <Page title="Order placed | Cantica" className="inner checkout-done">
        <motion.div className="done-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
          <motion.svg viewBox="0 0 52 52" className="done-check" aria-hidden="true">
            <motion.circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} />
            <motion.path d="M15 27l7 7 15-16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.4 }} />
          </motion.svg>
          <p className="eyebrow">Demo order {order.id}</p>
          <h1 className="display-lg">Order placed. <span className="accent-text">Well, almost.</span></h1>
          <p className="lead">At launch this would reach {order.zone} in {order.eta}. This is a demo store, so nothing was charged, saved or sent.</p>
          <ul className="done-lines">{order.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          <p className="done-total">Total <strong>{order.total}</strong></p>
          <Button to="/shop" icon={<Arrow />}>Keep shopping</Button>
        </motion.div>
      </Page>
    )
  }

  if (!lines.length) {
    return (
      <Page title="Checkout | Cantica" className="inner">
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

  const summary = (
    <>
      <ul>
        {lines.map((l) => (
          <li key={l.key}>
            <span className="summary-img"><img src={img(l.product.photo, 120, '&h=150')} alt="" /><b>{l.qty}</b></span>
            <span><strong>{l.product.name}</strong><small>{l.colour} · {l.size}</small></span>
            <span>{fmt(conv(l.product.price) * l.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="row"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
      <div className="row"><span>Delivery · {form.zone === 'intl' ? 'International' : zone.label} · {zone.eta}</span><span>{fmt(shipping)}</span></div>
      <div className="row total"><span>Total</span><motion.strong key={`${currency}-${total}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{fmt(total)}</motion.strong></div>
      <p className="fine">
        {currency === 'NGN'
          ? `Each price is converted at ₦${Math.round(rate.value).toLocaleString()} per $1 and rounded to the nearest ₦50, then added up. ${rate.live ? `Rate updated ${new Date(rate.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}.` : 'Saved rate from 26 Nov 2026; the live rate could not load.'}`
          : 'Prices in US dollars. Switch to ₦ NGN to pay in naira.'}
      </p>
      <p className="fine">{RETURNS}.</p>
    </>
  )

  return (
    <Page title="Checkout | Cantica" className="inner checkout">
      <header className="checkout-head">
        <h1 className="display-md">Checkout</h1>
        <ol className="stepper" aria-label="Checkout steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? 'is-current' : i < step ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              <button type="button" onClick={() => i < step && setStep(i)} disabled={i > step}>
                <span>{i < step ? '✓' : i + 1}</span>{s}
              </button>
              {i === step && <motion.i layoutId="step-line" transition={spring} />}
            </li>
          ))}
        </ol>
      </header>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <div className="demo-note" role="note">
            <strong>Demo checkout.</strong> Every step works, but no card details are asked for and nothing is sent or charged.
            {buyNow && <> Buying just this piece; your bag stays as it is.</>}
          </div>
          <AnimatePresence mode="wait">
            <motion.section key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25, ease }} className="step-panel">
              {step === 0 && (
                <>
                  <h2>Contact</h2>
                  <Field id="email" label="Email" type="email" value={form.email} onChange={update} error={errors.email} autoComplete="email" inputMode="email" placeholder="you@example.com" />
                  <Field id="phone" label="Phone" type="tel" value={form.phone} onChange={update} error={errors.phone} autoComplete="tel" inputMode="tel" placeholder="+234 801 234 5678" hint="We'd text delivery updates to this number." />
                </>
              )}
              {step === 1 && (
                <>
                  <h2>Delivery</h2>
                  <fieldset className="options">
                    <legend>Where should it go?</legend>
                    {SHIPPING.map((z) => (
                      <label key={z.id} className={`option ${form.zone === z.id ? 'is-active' : ''}`}>
                        <input type="radio" name="zone" value={z.id} checked={form.zone === z.id} onChange={() => update('zone', z.id)} />
                        <span><strong>{z.label}</strong><small>{z.eta}</small></span>
                        <b>{fmt(conv(z.usd))}</b>
                        {form.zone === z.id && <motion.i layoutId="zone-bg" className="option-bg" transition={spring} />}
                      </label>
                    ))}
                  </fieldset>
                  <Field id="name" label="Full name" value={form.name} onChange={update} error={errors.name} autoComplete="name" />
                  <Field id="address" label="Street address" value={form.address} onChange={update} error={errors.address} autoComplete="street-address" placeholder="House number, street, estate or landmark" />
                  <div className="field-row">
                    <Field id="city" label={form.zone === 'intl' ? 'City' : 'City or area'} value={form.city} onChange={update} error={errors.city} autoComplete="address-level2" placeholder={form.zone === 'lagos' ? 'e.g. Lekki, Yaba, Ikeja' : ''} />
                    <label className={`field ${errors.region ? 'has-error' : ''}`}>
                      <span>{form.zone === 'intl' ? 'Country' : 'State'}</span>
                      <select id="region" name="region" value={form.region} onChange={(e) => update('region', e.target.value)} autoComplete={form.zone === 'intl' ? 'country-name' : 'address-level1'} disabled={form.zone === 'lagos'} aria-invalid={!!errors.region}>
                        <option value="">Choose…</option>
                        {(form.zone === 'intl' ? COUNTRIES : form.zone === 'lagos' ? ['Lagos'] : NG_STATES.filter((s) => s !== 'Lagos')).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      {errors.region && <small className="field-error" role="alert">{errors.region}</small>}
                    </label>
                  </div>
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
                  <p className="fine">Payment is switched off in this demo. Placing the order shows the confirmation screen only.</p>
                  <div className="review">
                    <p><span>Contact</span>{form.email} · {form.phone}</p>
                    <p><span>Ship to</span>{form.name}, {form.address}, {form.city}, {form.region} · {zone.eta}</p>
                  </div>
                </>
              )}
            </motion.section>
          </AnimatePresence>

          <div className="step-nav">
            {step > 0 ? <button type="button" className="link-btn" onClick={() => setStep((s) => s - 1)}>← Back</button> : <Link className="link-btn" to="/shop">← Continue shopping</Link>}
            {step < 2 ? (
              <Button type="submit" icon={<Arrow />}>Continue to {STEPS[step + 1].toLowerCase()}</Button>
            ) : (
              <div className="place-actions">
                <SwipeConfirm label={`Swipe to place order · ${fmt(total)}`} busy={placing} onConfirm={place} />
                <Button type="submit" variant="ghost" disabled={placing}>{placing ? 'Placing…' : 'Or tap to place order'}</Button>
              </div>
            )}
          </div>
        </form>

        <aside className={`summary ${summaryOpen ? 'is-open' : ''}`}>
          <div className="summary-head">
            <button type="button" className="summary-toggle" onClick={() => setSummaryOpen((o) => !o)} aria-expanded={summaryOpen} aria-controls="summary-body">
              <h2>Order summary</h2>
              <span className="summary-total-sm">{fmt(total)} <i aria-hidden="true">{summaryOpen ? '−' : '+'}</i></span>
            </button>
            <CurrencySwitch compact />
          </div>
          <div id="summary-body" className="summary-body">{summary}</div>
        </aside>
      </div>
    </Page>
  )
}
