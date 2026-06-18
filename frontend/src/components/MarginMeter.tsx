'use client';

import { motion } from 'framer-motion';
import { Leaning } from '@/lib/contract';
import { meterOffset } from '@/lib/format';

interface MarginMeterProps {
  leaning: Leaning;
  margin: number;
  sealed: boolean;
  // 'vertical' for the hero seam, 'horizontal' for the compact verdict slip.
  orientation?: 'vertical' | 'horizontal';
}

// The central margin meter: a balance beam pivoted on the broadsheet seam. It
// tips toward the affirmative (FOR) or the negative (AGAINST) by the margin,
// holds level when the contest is HUNG, and rests neutral while still open.
export default function MarginMeter({
  leaning,
  margin,
  sealed,
  orientation = 'vertical',
}: MarginMeterProps) {
  const offset = sealed ? meterOffset(leaning, margin) : 0; // -100 (FOR) .. +100 (AGAINST)
  const tilt = (offset / 100) * 14; // degrees of beam tilt
  const fillPct = Math.min(100, Math.abs(offset));
  const affirmSide = offset < 0;
  const negateSide = offset > 0;

  if (orientation === 'horizontal') {
    return (
      <div className="flex w-full flex-col items-center gap-1" aria-hidden="true">
        <div className="relative h-[3px] w-full bg-rule">
          <div className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-ink" />
          <motion.div
            className="absolute top-0 h-full bg-crimson"
            initial={{ width: 0 }}
            animate={{ width: `${fillPct / 2}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            style={
              affirmSide
                ? { right: '50%' }
                : negateSide
                  ? { left: '50%' }
                  : { left: '50%', width: 0 }
            }
          />
        </div>
        <span className="label text-[0.6rem] text-ink">
          {sealed ? `margin ${margin}` : 'open'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex h-full min-h-[260px] w-full flex-col items-center justify-center">
      {/* the vertical broadsheet seam */}
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-rule" />
      <span className="label absolute top-0 text-[0.6rem]">For</span>
      <span className="label absolute bottom-0 text-[0.6rem]">Against</span>

      {/* the balance beam, tilting toward the prevailing side */}
      <motion.div
        className="relative flex w-full items-center justify-center"
        animate={{ rotate: tilt }}
        transition={{ type: 'spring', stiffness: 90, damping: 14 }}
      >
        <div className="relative h-[2px] w-[78%] bg-ink">
          {/* fill growing from the fulcrum toward the heavier pan */}
          <motion.div
            className="absolute top-0 h-full bg-crimson"
            animate={{ width: `${fillPct / 2}%` }}
            transition={{ type: 'spring', stiffness: 110, damping: 18 }}
            style={affirmSide ? { right: '50%' } : negateSide ? { left: '50%' } : { left: '50%' }}
          />
          {/* the two pans */}
          <span
            className={`absolute left-0 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border ${
              affirmSide ? 'border-crimson bg-crimson' : 'border-ink bg-bone'
            }`}
          />
          <span
            className={`absolute right-0 top-1/2 h-2.5 w-2.5 translate-x-1/2 -translate-y-1/2 rounded-full border ${
              negateSide ? 'border-crimson bg-crimson' : 'border-ink bg-bone'
            }`}
          />
        </div>
      </motion.div>

      {/* the fulcrum disc carrying the margin reading */}
      <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-ink bg-bone">
        <span className="font-mono text-lg font-semibold leading-none text-ink">
          {sealed ? margin : '--'}
        </span>
        <span className="label text-[0.5rem] tracking-[0.18em]">margin</span>
      </div>
    </div>
  );
}
