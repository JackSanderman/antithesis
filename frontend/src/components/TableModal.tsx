'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { PenLine, X } from 'lucide-react';
import { useState } from 'react';
import { LIMITS } from '@/lib/contract';

interface TableModalProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
}

const EXAMPLES = [
  'A four-day work week raises output for knowledge workers.',
  'Open source is more secure than closed source software.',
  'Cities should replace street parking with protected bike lanes.',
];

export default function TableModal({ open, busy, onClose, onSubmit }: TableModalProps) {
  const [text, setText] = useState('');
  const trimmed = text.trim();
  const len = trimmed.length;
  const tooShort = len > 0 && len < LIMITS.text.min;
  const tooLong = len > LIMITS.text.max;
  const valid = len >= LIMITS.text.min && len <= LIMITS.text.max;

  const submit = () => {
    if (!valid || busy) return;
    onSubmit(trimmed);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[65] flex items-end justify-center bg-ink/30 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Table a proposition"
            className="w-full max-w-xl border-2 border-ink bg-bone p-6 shadow-[8px_8px_0_0_var(--ink)] sm:p-8"
            initial={{ y: 30 }}
            animate={{ y: 0 }}
            exit={{ y: 30 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="flex items-center gap-2 text-crimson">
                <PenLine size={18} />
                <span className="label text-crimson">Enter a motion</span>
              </div>
              <button aria-label="Close" onClick={onClose} className="text-ink-faint hover:text-ink">
                <X size={18} />
              </button>
            </div>

            <h3 className="display text-3xl text-ink">Table a proposition</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Post a single, arguable claim. Do not argue it. The Dialectician supplies both
              steelmen and rules the contest under validator consensus.
            </p>

            <label htmlFor="proposition" className="label mt-6 block">
              The proposition
            </label>
            <textarea
              id="proposition"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              maxLength={LIMITS.text.max + 40}
              placeholder="State the claim in one sentence."
              className="mt-2 w-full resize-none border border-ink bg-bone px-3 py-2.5 text-[0.95rem] leading-relaxed text-ink placeholder:text-ink-faint focus:border-crimson"
            />
            <div className="mt-1.5 flex items-center justify-between">
              <span
                className={`text-xs ${
                  tooShort || tooLong ? 'text-crimson' : 'text-ink-faint'
                }`}
              >
                {tooShort
                  ? `At least ${LIMITS.text.min} characters`
                  : tooLong
                    ? `At most ${LIMITS.text.max} characters`
                    : 'A single arguable claim works best'}
              </span>
              <span className="font-mono text-xs text-ink-faint">
                {len}/{LIMITS.text.max}
              </span>
            </div>

            <div className="mt-4">
              <span className="label">Need a spark</span>
              <div className="mt-2 flex flex-col gap-1.5">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setText(ex)}
                    className="text-left text-sm text-ink-soft underline decoration-rule underline-offset-2 transition-colors hover:text-crimson hover:decoration-crimson"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                onClick={onClose}
                className="border border-ink px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-bone-deep"
              >
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={!valid || busy}
                className="bg-crimson px-5 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-crimson-deep disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? 'Submitting...' : 'Table it on chain'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
