'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ScrollText, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Confirmation gate shown before every write. Full-screen on mobile.
export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/30 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="w-full max-w-md border-2 border-ink bg-bone p-6 shadow-[8px_8px_0_0_var(--ink)] sm:p-7"
            initial={{ y: 20, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <span className="flex items-center gap-2 text-crimson">
                <ScrollText size={18} />
                <span className="label text-crimson">Standing order</span>
              </span>
              <button aria-label="Cancel" onClick={onCancel} className="text-ink-faint hover:text-ink">
                <X size={18} />
              </button>
            </div>
            <h3 className="display mb-2 text-2xl text-ink">{title}</h3>
            <p className="mb-6 text-sm leading-relaxed text-ink-soft">{body}</p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={onCancel}
                className="border border-ink px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-bone-deep"
              >
                Withdraw
              </button>
              <button
                onClick={onConfirm}
                className="bg-crimson px-5 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-crimson-deep"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
