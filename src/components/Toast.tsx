import { AnimatePresence, motion } from 'framer-motion';

export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 12, x: '-50%' }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="font-mono-tech pointer-events-none fixed bottom-7 left-1/2 z-[110] bg-[var(--fg)] px-4 py-2.5 text-[0.72rem] tracking-[0.1em] text-[var(--bg)] shadow-xl whitespace-nowrap"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 26px)' }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
