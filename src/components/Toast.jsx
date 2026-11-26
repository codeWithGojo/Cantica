import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../context/Store'
import { spring } from './motion'

export default function Toast() {
  const { toast } = useStore()
  return (
    <div className="toast-region" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} className="toast" initial={{ y: 30, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={spring}>
            <span className="toast-dot" aria-hidden="true" />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
