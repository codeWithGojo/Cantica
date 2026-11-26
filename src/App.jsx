import { useCallback, useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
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
import Studio from './pages/Studio'
import Checkout from './pages/Checkout'
import Story from './pages/Story'
import Contact from './pages/Contact'
import Policy from './pages/Policy'
import NotFound from './pages/NotFound'

export default function App() {
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const finishLoading = useCallback(() => setLoading(false), [])

  // Lenis smooth scrolling, off for reduced motion and touch-first devices.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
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
    if (loading) window.__lenis?.stop()
    else window.__lenis?.start()
    document.body.style.overflow = loading ? 'hidden' : ''
  }, [loading])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <AnimatePresence>{loading && <Loader key="loader" onDone={finishLoading} />}</AnimatePresence>
      <Cursor />
      <Header />
      <main id="main">
        <AnimatePresence mode="wait" onExitComplete={() => window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)}>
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
      </main>
      <Footer />
      <BagDrawer />
      <ChristmasTree />
      <Toast />
    </>
  )
}
