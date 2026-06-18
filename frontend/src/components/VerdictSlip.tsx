'use client';

import { motion } from 'framer-motion';
import { Gavel } from 'lucide-react';
import { Thesis } from '@/lib/contract';
import { leaningMeta, shortAddr } from '@/lib/format';
import MarginMeter from './MarginMeter';

interface VerdictSlipProps {
  thesis: Thesis;
  canAct: boolean;
  pending?: boolean;
  onContest: (id: string) => void;
  onFocus: (id: string) => void;
}

// A two-column order-paper verdict slip: affirmative and negative side by side
// with the margin bar between, not a uniform grid card.
export default function VerdictSlip({
  thesis,
  canAct,
  pending,
  onContest,
  onFocus,
}: VerdictSlipProps) {
  const sealed = thesis.status === 'SETTLED';
  const meta = leaningMeta(thesis.leaning);
  const affirm = sealed && thesis.leaning === 'AFFIRM';
  const negate = sealed && thesis.leaning === 'NEGATE';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`border bg-bone ${pending ? 'border-dashed border-crimson opacity-80' : 'border-ink'}`}
    >
      {/* slip head: id, proposition, stamp */}
      <button
        onClick={() => onFocus(thesis.id)}
        className="block w-full rule-bottom border-ink px-5 py-4 text-left transition-colors hover:bg-bone-deep"
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="label">{thesis.id.replace('thesis-', 'No. ')}</span>
          <span
            className={`stamp px-2 py-0.5 text-[0.7rem] ${
              sealed ? 'stamp-crimson' : 'border-ink text-ink-faint'
            }`}
          >
            {sealed ? meta.stamp : pending ? 'CONTESTING' : 'OPEN'}
          </span>
        </div>
        <p className="display text-lg leading-snug text-ink">{thesis.text}</p>
      </button>

      {/* two-column body */}
      <div className="grid grid-cols-[1fr_auto_1fr] gap-3 px-5 py-4">
        <div>
          <p className={`label mb-1 text-[0.58rem] ${affirm ? 'text-crimson' : ''}`}>For</p>
          <p className={`text-xs leading-relaxed ${affirm ? 'text-ink' : 'text-ink-soft'}`}>
            {sealed ? thesis.for_case : 'Awaiting the dialectic.'}
          </p>
        </div>
        <div className="flex w-12 items-center justify-center">
          <div className="h-full w-px bg-rule" />
        </div>
        <div className="text-right">
          <p className={`label mb-1 text-[0.58rem] ${negate ? 'text-crimson' : ''}`}>Against</p>
          <p className={`text-xs leading-relaxed ${negate ? 'text-ink' : 'text-ink-soft'}`}>
            {sealed ? thesis.against_case : 'Awaiting the dialectic.'}
          </p>
        </div>
      </div>

      {/* margin bar + footer action */}
      <div className="rule-top border-ink px-5 py-3">
        {sealed ? (
          <MarginMeter
            leaning={thesis.leaning}
            margin={thesis.margin}
            sealed
            orientation="horizontal"
          />
        ) : (
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[0.7rem] text-ink-faint">
              {shortAddr(thesis.author)}
            </span>
            <button
              onClick={() => onContest(thesis.id)}
              disabled={!canAct || pending}
              className="inline-flex items-center gap-1.5 bg-ink px-3 py-1.5 text-xs font-semibold text-bone transition-colors hover:bg-crimson disabled:opacity-50"
            >
              <Gavel size={12} />
              {pending ? 'Contesting' : 'Contest'}
            </button>
          </div>
        )}
      </div>
    </motion.article>
  );
}
