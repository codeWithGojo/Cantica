import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, SplitText, Button, Arrow, spring } from '../components/motion'

const TOPICS = ['A piece', 'Sizing', 'The launch', 'Press', 'Collaboration']

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'A piece', message: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle')

  const check = (f) => {
    const e = {}
    if (f.name.trim().length < 2) e.name = 'Tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = 'Enter a valid email, like you@example.com.'
    if (f.message.trim().length < 10) e.message = 'Write at least 10 characters.'
    return e
  }
  const set = (k, v) => {
    const next = { ...form, [k]: v }
    setForm(next)
    if (errors[k]) setErrors(check(next))
  }
  const submit = (e) => {
    e.preventDefault()
    const errs = check(form)
    setErrors(errs)
    if (Object.keys(errs).length) return document.getElementById(`c-${Object.keys(errs)[0]}`)?.focus()
    setState('sending')
    setTimeout(() => setState('done'), 900)
  }
  const waText = encodeURIComponent(`Hi Cantica! I'm ${form.name || '…'}. About ${form.topic.toLowerCase()}: ${form.message}`)

  return (
    <Page title="Contact | Cantica" className="inner contact">
      <header className="page-head">
        <p className="eyebrow">Contact / We read every note</p>
        <h1 className="display-xl"><SplitText text="Let’s" animateNow /> <span className="accent-text"><SplitText text="talk." animateNow delay={0.1} /></span></h1>
      </header>

      <div className="contact-grid">
        <div className="contact-details">
          <div><small>WhatsApp</small><a href="https://wa.me/2348125089648" target="_blank" rel="noreferrer" data-cursor="hover">+234 812 508 9648</a></div>
          <div><small>Email</small><a href="mailto:hello@cantica.ng" data-cursor="hover">hello@cantica.ng</a></div>
          <div><small>Based in</small><p>Nigeria · online store</p></div>
        </div>

        <AnimatePresence mode="wait">
          {state === 'done' ? (
            <motion.div key="done" className="contact-done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
              <p className="display-sm">Note written.</p>
              <p>This form is a concept demo, so the message wasn’t sent. To reach the team for real, send it on WhatsApp:</p>
              <div className="row-gap">
                <Button href={`https://wa.me/2348125089648?text=${waText}`} target="_blank" rel="noreferrer" icon={<Arrow />}>Send on WhatsApp</Button>
                <button className="link-btn" onClick={() => { setState('idle'); setForm({ name: '', email: '', topic: 'A piece', message: '' }) }}>Write another</button>
              </div>
            </motion.div>
          ) : (
            <motion.form key="form" className="contact-form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <fieldset className="topics">
                <legend>What’s it about?</legend>
                {TOPICS.map((t) => (
                  <motion.button type="button" key={t} className={`chip ${form.topic === t ? 'is-active' : ''}`} onClick={() => set('topic', t)} aria-pressed={form.topic === t} whileTap={{ scale: 0.94 }}>
                    {form.topic === t && <motion.span layoutId="topic-bg" className="chip-bg" transition={spring} />}
                    <span>{t}</span>
                  </motion.button>
                ))}
              </fieldset>
              {[
                { k: 'name', label: 'Name', type: 'text', ac: 'name' },
                { k: 'email', label: 'Email', type: 'email', ac: 'email' },
              ].map((f) => (
                <label key={f.k} className={`field ${errors[f.k] ? 'has-error' : ''}`}>
                  <span>{f.label}</span>
                  <input id={`c-${f.k}`} type={f.type} autoComplete={f.ac} value={form[f.k]} onChange={(e) => set(f.k, e.target.value)} aria-invalid={!!errors[f.k]} />
                  {errors[f.k] && <small className="field-error">{errors[f.k]}</small>}
                </label>
              ))}
              <label className={`field ${errors.message ? 'has-error' : ''}`}>
                <span>Message <em>{form.message.length}/600</em></span>
                <textarea id="c-message" rows="5" maxLength={600} value={form.message} onChange={(e) => set('message', e.target.value)} aria-invalid={!!errors.message} />
                {errors.message && <small className="field-error">{errors.message}</small>}
              </label>
              <p className="fine">Concept demo: this form doesn’t send email. You’ll get a WhatsApp link with your note after submitting.</p>
              <Button type="submit" disabled={state === 'sending'} icon={state === 'sending' ? <span className="spinner" /> : <Arrow />}>{state === 'sending' ? 'Writing…' : 'Send your note'}</Button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </Page>
  )
}
