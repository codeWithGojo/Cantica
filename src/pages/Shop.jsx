import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Page, spring } from '../components/motion'
import ProductCard from '../components/ProductCard'
import { products, SIZES } from '../data/products'
import { read, write } from '../context/Store'

const FILTERS = [
  { id: 'all', label: 'All' },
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
const COLOURS = [...new Set(products.flatMap((p) => p.colours.map((c) => c.name)))]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const filter = params.get('c') || 'all'
  const sort = params.get('sort') || 'featured'
  const q = params.get('q') || ''
  const size = params.get('size') || ''
  const colour = params.get('colour') || ''
  const [more, setMore] = useState(Boolean(size || colour))
  const [dense, setDense] = useState(() => read('cantica.dense', false))

  const set = (key, value, def = '') => {
    const next = new URLSearchParams(params)
    if (!value || value === def) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    let l = products.filter(
      (p) =>
        (filter === 'all' || p.category === filter) &&
        (!size || p.oneSize || !p.soldOut.includes(size)) &&
        (!colour || p.colours.some((c) => c.name === colour)) &&
        `${p.name} ${p.kind} ${p.colours.map((c) => c.name).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase())
    )
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    return l
  }, [filter, sort, q, size, colour])

  const activeExtra = [size && `Size ${size} in stock`, colour && colour].filter(Boolean)

  return (
    <Page title="Shop | Cantica" className="inner shop-page">
      <header className="page-head compact">
        <p className="eyebrow">Shop · Debut collection</p>
        <h1 className="display-lg">The first <span className="accent-text">six</span></h1>
        <p className="lead">Six pieces made in small batches in Lagos. Demo store: prices are for the demo, nothing is charged.</p>
      </header>

      <div className="shop-toolbar">
        <LayoutGroup id="chips">
          <div className="chips" role="tablist" aria-label="Category" data-lenis-prevent>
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
            <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search pieces or colours" type="search" enterKeyHint="search" />
          </label>
          <label className="select-field">
            <span>Sort</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value, 'featured')}>
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <button className={`chip ${more ? 'is-active-line' : ''}`} onClick={() => setMore((m) => !m)} aria-expanded={more} aria-controls="more-filters">
            Filters{activeExtra.length ? ` (${activeExtra.length})` : ''}
          </button>
          <div className="density hide-sm" role="group" aria-label="Grid density">
            {[false, true].map((d) => (
              <button key={String(d)} aria-pressed={dense === d} className={dense === d ? 'is-active' : ''} onClick={() => { setDense(d); write('cantica.dense', d) }} title={d ? '4 per row' : '3 per row'} aria-label={d ? 'Show 4 per row' : 'Show 3 per row'}>
                <svg viewBox="0 0 24 24" width="16" aria-hidden="true">{(d ? [2, 8, 14, 20] : [3, 10.5, 18]).map((x) => <rect key={x} x={x - (d ? 2 : 2.5)} y="5" width={d ? 4 : 5} height="14" rx="1" fill="currentColor" />)}</svg>
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence initial={false}>
          {more && (
            <motion.div id="more-filters" className="more-filters" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
              <label className="select-field">
                <span>Size in stock</span>
                <select value={size} onChange={(e) => set('size', e.target.value)}>
                  <option value="">Any</option>
                  {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="select-field">
                <span>Colour</span>
                <select value={colour} onChange={(e) => set('colour', e.target.value)}>
                  <option value="">Any</option>
                  {COLOURS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              {activeExtra.length > 0 && <button className="link-btn" onClick={() => { const n = new URLSearchParams(params); n.delete('size'); n.delete('colour'); setParams(n, { replace: true }) }}>Clear</button>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="result-count" aria-live="polite">{list.length} piece{list.length === 1 ? '' : 's'}{activeExtra.length ? ` · ${activeExtra.join(' · ')}` : ''}</p>

      <motion.div className={`product-grid shop-grid ${dense ? 'is-dense' : ''}`} layout>
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring}>
              <ProductCard p={p} index={products.indexOf(p)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && (
        <div className="empty-state">
          <p className="display-sm">Nothing matches those filters.</p>
          <button className="link-btn" onClick={() => setParams({}, { replace: true })}>Clear all filters</button>
        </div>
      )}
    </Page>
  )
}
