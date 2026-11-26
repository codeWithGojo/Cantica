import { Link, useParams } from 'react-router-dom'
import { Page, Reveal } from '../components/motion'
import NotFound from './NotFound'

const POLICIES = {
  shipping: {
    title: 'Shipping policy',
    body: [
      'Cantica is a concept store. No orders ship today; this page shows how shipping would work at launch.',
      'Lagos: 1–2 working days. Rest of Nigeria: 3–5 working days. International: 7–12 working days.',
      'Delivery prices are shown at checkout in US dollars or naira before you place an order.',
    ],
  },
  refund: {
    title: 'Refund policy',
    body: [
      'Cantica is a concept store, so no payments are taken and there is nothing to refund.',
      'At launch, unworn pieces with tags could be returned within 14 days of delivery for a refund to the original payment method.',
      'Sale items and the mini bag would be final sale for hygiene and stock reasons.',
    ],
  },
  privacy: {
    title: 'Privacy',
    body: [
      'This site does not collect personal data. Forms validate in your browser and nothing you type is sent to a server.',
      'Your bag, theme and currency choice are saved in your own browser (localStorage) so they survive a refresh. Clear site data to remove them.',
      'The live exchange rate is fetched from open.er-api.com. Photos load from Unsplash. Fonts load from Google Fonts.',
    ],
  },
}

export default function Policy() {
  const { kind } = useParams()
  const p = POLICIES[kind]
  if (!p) return <NotFound />
  return (
    <Page title={`${p.title} | Cantica`} className="inner policy">
      <header className="page-head">
        <p className="eyebrow">Policies</p>
        <h1 className="display-lg">{p.title}</h1>
      </header>
      <div className="policy-body">
        {p.body.map((t, i) => <Reveal key={i} delay={i * 0.05}><p>{t}</p></Reveal>)}
        <nav className="policy-nav">
          {Object.entries(POLICIES).filter(([k]) => k !== kind).map(([k, v]) => <Link key={k} to={`/policies/${k}`} className="link-btn">{v.title} →</Link>)}
        </nav>
      </div>
    </Page>
  )
}
