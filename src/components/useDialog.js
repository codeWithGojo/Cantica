import { useEffect, useRef } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

let locks = 0
function lockScroll() {
  locks += 1
  if (locks > 1) return
  const sbw = window.innerWidth - document.documentElement.clientWidth
  document.documentElement.style.overflow = 'hidden'
  document.body.style.paddingRight = sbw ? `${sbw}px` : ''
  window.__lenis?.stop()
}
function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks) return
  document.documentElement.style.overflow = ''
  document.body.style.paddingRight = ''
  window.__lenis?.start()
}

/**
 * Accessible dialog behaviour: Escape closes, Tab stays inside,
 * focus moves in on open and back to the opener on close,
 * and the page behind cannot scroll (with or without Lenis).
 */
export default function useDialog(open, onClose, ref) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    lockScroll()
    const t = setTimeout(() => {
      const el = ref.current
      if (!el) return
      const first = el.querySelector('[data-autofocus]') || el.querySelector(FOCUSABLE)
      ;(first || el).focus({ preventScroll: true })
    }, 40)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !ref.current) return
      const items = [...ref.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      } else if (!ref.current.contains(document.activeElement)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey, true)
      unlockScroll()
      if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true })
    }
  }, [open, ref])
}
