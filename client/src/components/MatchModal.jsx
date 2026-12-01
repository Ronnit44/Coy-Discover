import { AnimatePresence, motion } from "framer-motion";
import { Heart, X } from "lucide-react";

export default function MatchModal({ match, onClose }) {
  return (
    <AnimatePresence>
      {match && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-title"
        >
          <motion.div
            className="relative w-full max-w-md overflow-hidden rounded-[32px] bg-white px-7 pb-8 pt-10 text-center shadow-2xl sm:px-10"
            initial={{ scale: 0.85, y: 28 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close match dialog"
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
            >
              <X size={20} />
            </button>
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-coral">
              <Heart size={26} fill="currentColor" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-coral">It goes both ways</p>
            <h2 id="match-title" className="mt-2 text-4xl font-black tracking-tight text-ink">
              It&apos;s a match!
            </h2>
            <p className="mt-2 text-sm text-slate-500">You and {match.profile.name} liked each other.</p>
            <div className="mx-auto my-7 h-52 w-44 overflow-hidden rounded-[28px] shadow-lg ring-4 ring-white">
              <img src={match.profile.photo} alt={match.profile.name} className="h-full w-full object-cover" />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl bg-coral px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-500 focus:outline-none focus:ring-4 focus:ring-rose-200"
            >
              Keep discovering
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
