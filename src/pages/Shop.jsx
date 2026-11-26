import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Page, SplitText, spring } from '../components/motion'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'

const FILTERS = [
  { id: 'all', label: 'All pieces' },
  { id: 'top', label: 'Tops' },
  { id: 'dress', label: 'Dresses' },
  { id: 'bottom', label: 'Trousers' },
  { id: 'outer', label: 'Outerwear' },
  { id: 'bag', label: 'Bags' },
]
const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'low', label: 'Price: low to high' },
  { id: 'high', label: 'Price: high to low' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const filter = params.get('c') || 'all'
  const sort = params.get('sort') || 'featured'
  const q = params.get('q') || ''

  const set = (key, value, def) => {
    const next = new URLSearchParams(params)
    if (!value || value === def) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    let l = products.filter((p) => (filter === 'all' || p.category === filter) && `${p.name} ${p.kind} ${p.colours.map((c) => c.name).join(' ')}`.toLowerCase().includes(q.toLowerCase()))
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    return l
  }, [filter, sort, q])

  return (
    <Page title="Shop — Cantica" className="inner shop-page">
      <header className="page-head">
        <p className="eyebrow">Shop / Debut collection</p>
        <h1 className="display-xl"><SplitText text="The first" animateNow /> <span className="accent-text"><SplitText text="six." animateNow delay={0.12} /></span></h1>
        <p className="lead">Made in small batches in Nigeria. Prices are concept prices for this demo store.</p>
      </header>

      <div className="shop-toolbar">
        <LayoutGroup>
          <div className="chips" role="tablist" aria-label="Filter by category">
            {FILTERS.map((f) => (
              <button key={f.id} role="tab" aria-selected={filter === f.id} className={`chip ${filter === f.id ? 'is-active' : ''}`} onClick={() => set('c', f.id, 'all')} data-cursor="hover">
                {filter === f.id && <motion.span layoutId="chip-bg" className="chip-bg" transition={spring} />}
                <span>{f.label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="shop-tools">
          <label className="search-field">
            <span className="sr-only">Search pieces</span>
            <svg viewBox="0 0 24 24" width="16" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <input value={q} onChange={(e) => set('q', e.target.value, '')} placeholder="Search pieces or colours" type="search" />
          </label>
          <label className="select-field">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value, 'featured')}>
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <p className="result-count" aria-live="polite">{list.length} piece{list.length === 1 ? '' : 's'}</p>

      <motion.div className="product-grid shop-grid" layout>
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring}>
              <ProductCard p={p} index={products.indexOf(p)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <div className="empty-state">
          <p className="display-sm">No pieces match “{q}”.</p>
          <button className="link-btn" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        </div>
      )}
    </Page>
  )
}
