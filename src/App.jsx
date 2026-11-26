import { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Routes, Route, useLocation, Link } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Lenis from 'lenis'
import Loader from './components/Loader'
import Header from './components/Header'
import Footer from './components/Footer'
import Cursor from './components/Cursor'
import BagDrawer from './components/BagDrawer'
import ChristmasTree from './components/ChristmasTree'
import Toast from './components/Toast'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Story from './pages/Story'
import Contact from './pages/Contact'
import Policy from './pages/Policy'
import NotFound from './pages/NotFound'

// Heavier pages load on demand.
const Studio = lazy(() => import('./pages/Studio'))
const Checkout = lazy(() => import('./pages/Checkout'))

class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="inner error-page" role="alert">
        <p className="eyebrow">Something broke</p>
        <h1 className="display-lg">This page hit an error.</h1>
        <p className="lead">Your bag is safe. Try again, or go back to the shop.</p>
        <div className="row-gap">
          <button className="btn btn-solid" onClick={() => this.setState({ error: null })}><span className="btn-label">Try again</span></button>
          <Link className="btn btn-ghost" to="/shop"><span className="btn-label">Go to shop</span></Link>
        </div>
      </div>
    )
  }
}

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The intro plays once per browser session, only when the visit starts on the home page.
function shouldShowLoader(path) {
  if (path !== '/' || reduceMotion()) return false
  try {
    if (sessionStorage.getItem('cantica.intro')) return false
    sessionStorage.setItem('cantica.intro', '1')
  } catch {
    /* storage blocked: show it */
  }
  return true
}
// Decided once at startup (not inside render, which StrictMode runs twice).
const SHOW_INTRO = typeof window !== 'undefined' && shouldShowLoader(window.location.pathname)

export default function App() {
  const location = useLocation()
  const [loading, setLoading] = useState(SHOW_INTRO)
  const finishLoading = useCallback(() => setLoading(false), [])

  // Lenis smooth scrolling, off for reduced motion.
  useEffect(() => {
    if (reduceMotion()) return
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true })
    window.__lenis = lenis
    let id
    const raf = (t) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
      window.__lenis = null
    }
  }, [])

  useEffect(() => {
    if (!loading) return
    window.__lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      window.__lenis?.start()
    }
  }, [loading])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <AnimatePresence>{loading && <Loader key="loader" onDone={finishLoading} />}</AnimatePresence>
      <Cursor />
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<div className="inner page-loading" aria-busy="true">Loading…</div>}>
            <AnimatePresence mode="wait" onExitComplete={() => (window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0))}>
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<Home ready={!loading} />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/product/:slug" element={<Product />} />
                <Route path="/studio" element={<Studio />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/story" element={<Story />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/policies/:kind" element={<Policy />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AnimatePresence>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <BagDrawer />
      <ChristmasTree />
      <Toast />
    </>
  )
}
