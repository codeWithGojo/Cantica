import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { Page, Reveal, SplitText, Button, Arrow, spring, ease } from '../components/motion'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/Store'
import StudioFigure from '../components/StudioFigure'
import { products, editorial, img } from '../data/products'

const WORDS = [
  { w: 'Explore', to: '/shop' },
  { w: 'Curate', to: '/studio' },
  { w: 'Discover', to: '#rail' },
  { w: 'Imagine', to: '/story' },
  { w: 'Style', to: '/studio' },
  { w: 'Express', to: '/contact' },
]

function Hero({ ready }) {
  const ref = useRef(null)
  const navigate = useNavigate()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 120, damping: 20 })
  const sy = useSpring(my, { stiffness: 120, damping: 20 })
  const shapeX = useTransform(sx, (v) => v * -26)
  const shapeY = useTransform(sy, (v) => v * -18)
  const photoX = useTransform(sx, (v) => v * 14)
  const photoY = useTransform(sy, (v) => v * 10)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.9])
  const stageY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const [active, setActive] = useState(0)
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    if (hovering) return
    const t = setInterval(() => setActive((a) => (a + 1) % WORDS.length), 2200)
    return () => clearInterval(t)
  }, [hovering])

  const go = (to) => {
    if (to.startsWith('#')) document.querySelector(to)?.scrollIntoView({ behavior: 'smooth' })
    else navigate(to)
  }

  return (
    <section
      className="hero"
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
    >
      <motion.h1 className="hero-word" style={{ y: wordY }} aria-label="Cantica">
        {'CANTICA'.split('').map((l, i) => (
          <span className="hero-mask" key={i} aria-hidden="true">
            <motion.span
              initial={{ y: '110%' }}
              animate={ready ? { y: '0%' } : {}}
              transition={{ duration: 0.9, ease, delay: 0.05 + i * 0.05 }}
            >
              {l}
            </motion.span>
          </span>
        ))}
      </motion.h1>

      <motion.p className="hero-kicker" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.6, duration: 0.6 }}>
        Your next statement starts here
      </motion.p>

      <motion.div className="hero-stage" style={{ scale: stageScale, y: stageY }}>
        <motion.div
          className="hero-shape"
          style={{ x: shapeX, y: shapeY }}
          initial={{ scaleY: 0 }}
          animate={ready ? { scaleY: 1 } : {}}
          transition={{ duration: 0.9, ease, delay: 0.25 }}
        />
        <motion.div
          className="hero-photo"
          style={{ x: photoX, y: photoY }}
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={ready ? { clipPath: 'inset(0% 0 0 0)' } : {}}
          transition={{ duration: 1.1, ease, delay: 0.4 }}
        >
          <motion.img
            src={img(editorial.hero, 1100, '&h=1400&crop=faces')}
            alt="Model in black against a red backdrop, wearing Cantica's dark edit"
            fetchpriority="high"
            initial={{ scale: 1.25 }}
            animate={ready ? { scale: 1 } : {}}
            transition={{ duration: 1.6, ease, delay: 0.4 }}
          />
        </motion.div>
      </motion.div>

      <ul className="hero-words" onPointerEnter={() => setHovering(true)} onPointerLeave={() => setHovering(false)}>
        {WORDS.map((item, i) => (
          <motion.li key={item.w} initial={{ opacity: 0, x: 30 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.7 + i * 0.06, duration: 0.4, ease }}>
            <button
              className={i === active ? 'is-active' : ''}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => go(item.to)}
              data-cursor="hover"
            >
              {item.w}
            </button>
          </motion.li>
        ))}
      </ul>

      <motion.div className="hero-social" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.9 }}>
        <a href="https://wa.me/2348125089648" target="_blank" rel="noreferrer" data-cursor="hover">wa</a>
        <span aria-label="Instagram coming soon" title="Instagram: coming soon">ig</span>
        <span aria-label="TikTok coming soon" title="TikTok: coming soon">tt</span>
      </motion.div>

      <motion.ul className="hero-trust" aria-label="Why shop Cantica" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 1, duration: 0.4 }}>
        <li><b>Made in Lagos</b> in runs of 60</li>
        <li><b>Satin, crepe and rib knit</b>, fabric weights listed</li>
        <li><b>Lagos delivery</b> in 1–2 working days</li>
        <li><b>Free returns</b> within 14 days</li>
      </motion.ul>

      <motion.div className="hero-badge" initial={{ opacity: 0, scale: 0.8 }} animate={ready ? { opacity: 1, scale: 1 } : {}} transition={{ delay: 1.1, ...spring }}>
        <strong>06</strong>
        <span>pieces in the<br />debut drop</span>
      </motion.div>

      <motion.div className="hero-cta" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 1.05, duration: 0.4 }}>
        <Button to="/shop" magnetic icon={<Arrow />}>Shop the debut collection</Button>
      </motion.div>
    </section>
  )
}

function Ticker() {
  const items = ['Dare to defy', 'Made in Nigeria', 'Small batch', 'Style it on you', 'Pay in $ or ₦']
  const row = items.map((t, i) => (
    <span key={i}>
      {t}<i aria-hidden="true">✦</i>
    </span>
  ))
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">{row}{row}{row}</div>
    </div>
  )
}

// A product photo hanging from the rail on a clip hanger.
// Hover: it swings, lifts and tilts toward the pointer (3D tilt idea from beUI, rebuilt here).
function HangingCard({ p, index, hovered, setHovered, onOpen }) {
  const { format } = useStore()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, spring)
  const sry = useSpring(ry, spring)
  const active = hovered === index
  const dim = hovered !== null && !active
  const second = p.gallery?.[0]

  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 16)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12)
  }
  const reset = () => {
    rx.set(0)
    ry.set(0)
    setHovered(null)
  }

  return (
    <div className="rail-item">
      <motion.button
        className="rail-hanger"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(index)}
        onPointerMove={tilt}
        onPointerLeave={reset}
        onFocus={() => setHovered(index)}
        onBlur={reset}
        onClick={onOpen}
        aria-label={`View ${p.name}, ${format(p.price)}`}
        data-cursor="view"
        animate={{ opacity: dim ? 0.4 : 1, filter: dim ? 'saturate(.4)' : 'saturate(1)' }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          className="swing"
          animate={active ? { rotate: [0, 6, -4, 2.5, -1, 0], y: -12 } : { rotate: 0, y: 0 }}
          transition={active ? { rotate: { duration: 1.1, ease: 'easeOut' }, y: spring } : spring}
        >
          <svg className="hook" viewBox="0 0 200 56" aria-hidden="true">
            <path d="M100 52 L100 16 Q100 4 110 4 Q120 4 120 13" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M44 56 L156 56" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <rect x="58" y="50" width="16" height="14" rx="3" fill="currentColor" />
            <rect x="126" y="50" width="16" height="14" rx="3" fill="currentColor" />
          </svg>
          <motion.div className="hang-card" style={{ rotateX: srx, rotateY: sry }} animate={{ scale: active ? 1.04 : 1 }} transition={spring}>
            <img className="hang-main" src={img(p.photo, 520, '&h=700')} alt={p.alt} loading="lazy" />
            <img
              className="hang-alt"
              src={second ? img(second, 520, '&h=700') : img(p.photo, 520, '&h=700&crop=focalpoint&fp-y=.4&fp-z=1.7')}
              alt=""
              aria-hidden="true"
              loading="lazy"
            />
            <span className="hang-tag">{format(p.price)}</span>
            <span className="hang-glare" aria-hidden="true" />
          </motion.div>
        </motion.div>
        <motion.span className="rail-shadow" animate={{ scale: active ? 0.75 : 1, opacity: active ? 0.3 : 0.55 }} transition={spring} />
      </motion.button>
      <div className="rail-meta">
        <small>0{index + 1} · {p.kind}</small>
        <Link to={`/product/${p.slug}`} className="rail-name" data-cursor="hover">{p.name}</Link>
        <div className="rail-swatches" aria-label={`Comes in ${p.colours.map((c) => c.name).join(', ')}`}>
          {p.colours.map((col) => <span key={col.name} title={col.name} style={{ background: col.hex }} />)}
        </div>
      </div>
    </div>
  )
}

function Rail() {
  const navigate = useNavigate()
  const scroller = useRef(null)
  const [hovered, setHovered] = useState(null)

  const nudge = (dir) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.6, behavior: 'smooth' })

  return (
    <section className="rail-section" id="rail">
      <div className="rail-head">
        <Reveal>
          <h2 className="display-xl">Made for<br />moving<span className="accent-dot">.</span></h2>
        </Reveal>
        <Reveal delay={0.1} className="rail-intro">
          <p className="eyebrow">Debut drop / 01–06</p>
          <p>
            Six pieces for full days in Lagos heat and office air-con.{' '}
            <span className="on-hover">Hover a piece to lift it off the rail.</span>
            <span className="on-touch">Swipe the rail, tap a piece to see it up close.</span>
          </p>
        </Reveal>
      </div>

      <div className="rail-wrap">
        <button className="rail-arrow left" onClick={() => nudge(-1)} aria-label="Scroll rail left" data-cursor="hover"><Arrow dir="left" /></button>
        <div className="rail-scroller" ref={scroller}>
          <div className="rail">
            <div className="rail-bar" aria-hidden="true"><span /><span /></div>
            {products.map((p, i) => (
              <HangingCard
                key={p.slug}
                p={p}
                index={i}
                hovered={hovered}
                setHovered={setHovered}
                onOpen={() => navigate(`/product/${p.slug}`)}
              />
            ))}
          </div>
        </div>
        <button className="rail-arrow right" onClick={() => nudge(1)} aria-label="Scroll rail right" data-cursor="hover"><Arrow /></button>
      </div>
    </section>
  )
}

function Editorial() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], ['10%', '-14%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['-6%', '16%'])
  return (
    <section className="editorial" ref={ref}>
      <div className="editorial-copy">
        <p className="eyebrow">02 / Why Cantica</p>
        <h2 className="display-lg"><SplitText text="Good in photos." /><br /><SplitText text="Better all day." className="accent-text" delay={0.15} /></h2>
        <Reveal delay={0.1}>
          <p className="lead">Too many beautiful clothes only work for the photo. They pull, pinch or need a team to style. Cantica starts with shapes you can wear three times in one week: a satin blouse at work, the same blouse with wide trousers at dinner, knotted over a dress on Sunday.</p>
        </Reveal>
        <Reveal delay={0.15}>
          <Button to="/story" variant="line" icon={<Arrow />}>Read the story</Button>
        </Reveal>
      </div>
      <div className="editorial-art">
        <motion.figure className="ed-1" style={{ y: y1 }} data-cursor="view">
          <img src={img(editorial.look2, 800, '&h=1000')} alt="Model with an afro posing in a black crop top" loading="lazy" />
        </motion.figure>
        <motion.figure className="ed-2" style={{ y: y2 }}>
          <img src={img(editorial.look3, 700, '&h=880')} alt="Model in an orange blazer" loading="lazy" />
        </motion.figure>
        <span className="ed-word" aria-hidden="true">DEFY</span>
      </div>
    </section>
  )
}

function StudioTeaser() {
  return (
    <section className="studio-teaser">
      <div className="studio-teaser-figure">
        <StudioFigure
          body={{ height: 168, bust: 92, waist: 74, hips: 102, tone: 2 }}
          outfit={{ top: { slug: 'plum-silk-blouse', colour: 0 }, bottom: { slug: 'berry-wide-trousers', colour: 0 }, outer: null, dress: null, bag: { slug: 'blush-mini-bag', colour: 0 } }}
          fit="regular"
          idle
        />
      </div>
      <div className="studio-teaser-copy">
        <p className="eyebrow">03 / The studio</p>
        <h2 className="display-lg">Try it on.<br /><span className="accent-text">Your body, your rules.</span></h2>
        <Reveal>
          <p className="lead">Set your height, bust, waist and hips. Dress the figure in any piece and colour, see the size we'd suggest, then buy the whole look in one tap.</p>
        </Reveal>
        <Reveal delay={0.1}>
          <Button to="/studio" magnetic icon={<Arrow />} cursor="style">Open the studio</Button>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home({ ready }) {
  return (
    <Page title="Cantica | Dare to Defy" className="home">
      <Hero ready={ready} />
      <Ticker />
      <Rail />
      <Editorial />
      <section className="section shop-preview">
        <div className="section-head">
          <h2 className="display-lg"><SplitText text="The first six." /></h2>
          <Button to="/shop" variant="line" icon={<Arrow />}>Shop all</Button>
        </div>
        <div className="product-grid">
          {products.slice(0, 3).map((p, i) => (
            <ProductCard key={p.slug} p={p} index={i} />
          ))}
        </div>
      </section>
      <StudioTeaser />
    </Page>
  )
}
