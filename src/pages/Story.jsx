import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Page, Reveal, SplitText, Button, Arrow } from '../components/motion'
import { editorial, img } from '../data/products'

const VALUES = [
  { n: '01', t: 'Comfort you can test', d: 'Fit and fabric come before campaign language. If it pinches by lunch, it doesn’t ship.' },
  { n: '02', t: 'A small first run', d: 'Six pieces instead of a crowded catalogue, so every seam gets attention.' },
  { n: '03', t: 'Colours that talk', d: 'Plum, blush, berry, pearl and ink. Any top goes with any bottom in the collection.' },
]

export default function Story() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.8, 1])
  const radius = useTransform(scrollYProgress, [0, 0.5], [60, 8])
  return (
    <Page title="Story | Cantica" className="inner story">
      <header className="page-head">
        <p className="eyebrow">Story / Started in Nigeria</p>
        <h1 className="display-xl"><SplitText text="Good in photos." animateNow /><br /><span className="accent-text"><SplitText text="Better all day." animateNow delay={0.15} /></span></h1>
      </header>

      <div className="story-body">
        <aside><span className="display-md">01</span><p>First collection<br />2026</p></aside>
        <article>
          <Reveal><p className="lead">Cantica started after one repeated problem: too many beautiful clothes only work for the photo.</p></Reveal>
          <Reveal delay={0.05}><p>They pull, pinch, or are hard to style a second time. So the first collection begins with clothes you can actually repeat: a fluid blouse, a close midi, an oversized coat, an easy knit and wide trousers, plus one small bag.</p></Reveal>
          <Reveal delay={0.1}><p>“Dare to defy” is the whole brief. Defy the outfit you only wear once. Defy the idea that comfortable means quiet.</p></Reveal>
          <Reveal delay={0.15}><p className="signature">Cantica, Lagos</p></Reveal>
        </article>
      </div>

      <section className="story-figure" ref={ref}>
        <motion.figure style={{ scale, borderRadius: radius }}>
          <img src={img(editorial.look4, 1600, '&h=900')} alt="Model in a fur coat in a moody studio" loading="lazy" />
          <figcaption>Photo: Unsplash (free licence), used as a stand-in for the concept brand.</figcaption>
        </motion.figure>
      </section>

      <section className="values">
        {VALUES.map((v, i) => (
          <Reveal key={v.n} delay={i * 0.08} className="value">
            <span>{v.n}</span>
            <h3>{v.t}</h3>
            <p>{v.d}</p>
          </Reveal>
        ))}
      </section>

      <div className="center-cta">
        <Button to="/shop" magnetic icon={<Arrow />}>Shop the six</Button>
      </div>
    </Page>
  )
}
