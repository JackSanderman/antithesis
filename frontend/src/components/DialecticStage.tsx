'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Gavel, PenLine, Scale } from 'lucide-react';
import { Thesis } from '@/lib/contract';
import { leaningMeta } from '@/lib/format';
import MarginMeter from './MarginMeter';

interface DialecticStageProps {
  thesis: Thesis | null;
  index: number;
  count: number;
  canAct: boolean;
  onPrev: () => void;
  onNext: () => void;
  onContest: (id: string) => void;
  onTable: () => void;
}

function CaseColumn({
  side,
  text,
  active,
  open,
}: {
  side: 'For' | 'Against';
  text: string;
  active: boolean;
  open: boolean;
}) {
  const alignRight = side === 'Against';
  return (
    <div className={alignRight ? 'text-right' : 'text-left'}>
      <div
        className={`mb-3 flex items-center gap-2 ${alignRight ? 'flex-row-reverse' : ''}`}
      >
        <span className={`label ${active ? 'text-crimson' : 'text-ink-faint'}`}>
          The case {side === 'For' ? 'for' : 'against'}
        </span>
        <span className="h-px flex-1 bg-rule" />
      </div>
      {open ? (
        <p className="font-display text-lg italic leading-snug text-ink-faint">
          Awaiting the dialectic. No steelman has been authored yet.
        </p>
      ) : (
        <p
          className={`text-[0.95rem] leading-relaxed ${active ? 'text-ink' : 'text-ink-soft'}`}
        >
          {text || 'No case recorded.'}
        </p>
      )}
    </div>
  );
}

export default function DialecticStage({
  thesis,
  index,
  count,
  canAct,
  onPrev,
  onNext,
  onContest,
  onTable,
}: DialecticStageProps) {
  const open = thesis?.status === 'OPEN';
  const sealed = thesis?.status === 'SETTLED';
  const meta = leaningMeta(thesis?.leaning ?? '');
  const affirmActive = sealed && thesis?.leaning === 'AFFIRM';
  const negateActive = sealed && thesis?.leaning === 'NEGATE';

  return (
    <section className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:px-6 sm:pt-14">
      {/* stage header row: section label and the navigator */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-2">
          <Scale size={16} className="text-crimson" />
          <span className="label">The dialectic stage</span>
        </div>
        <div className="flex items-center gap-3">
          {count > 0 && (
            <span className="label">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          )}
          <div className="flex">
            <button
              aria-label="Previous proposition"
              onClick={onPrev}
              disabled={count <= 1}
              className="border border-ink p-1.5 text-ink transition-colors hover:bg-ink hover:text-bone disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              aria-label="Next proposition"
              onClick={onNext}
              disabled={count <= 1}
              className="border border-l-0 border-ink p-1.5 text-ink transition-colors hover:bg-ink hover:text-bone disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <button
            onClick={onTable}
            className="inline-flex items-center gap-2 bg-crimson px-4 py-2 text-sm font-semibold text-bone transition-colors hover:bg-crimson-deep"
          >
            <PenLine size={15} />
            Table a proposition
          </button>
        </div>
      </div>

      {thesis ? (
        <motion.div
          key={thesis.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="border-2 border-ink bg-bone"
        >
          {/* the proposition itself */}
          <div className="rule-bottom border-ink px-5 py-6 sm:px-8 sm:py-8">
            <div className="mb-3 flex items-center justify-between">
              <span className="label">
                Proposition {thesis.id.replace('thesis-', 'No. ')}
              </span>
              <span
                className={`stamp px-2.5 py-1 text-xs ${
                  sealed ? 'stamp-crimson' : 'border-ink text-ink-faint'
                }`}
              >
                {sealed ? meta.stamp : 'OPEN'}
              </span>
            </div>
            <p className="display text-2xl leading-tight text-ink sm:text-4xl">
              {thesis.text}
            </p>
            {sealed && (
              <p className="mt-3 text-sm italic text-ink-soft">{meta.blurb}</p>
            )}
          </div>

          {/* the split: affirmative left, negative right, meter seam center */}
          <div className="grid grid-cols-1 gap-6 px-5 py-7 sm:px-8 md:grid-cols-[1fr_110px_1fr] md:gap-2">
            <CaseColumn side="For" text={thesis.for_case} active={affirmActive} open={open} />
            <div className="order-first md:order-none">
              <MarginMeter
                leaning={thesis.leaning}
                margin={thesis.margin}
                sealed={sealed}
                orientation="vertical"
              />
            </div>
            <CaseColumn
              side="Against"
              text={thesis.against_case}
              active={negateActive}
              open={open}
            />
          </div>

          {/* the act bar */}
          {open && (
            <div className="rule-top flex flex-col items-center gap-3 border-ink bg-bone-deep px-5 py-5 sm:flex-row sm:justify-between sm:px-8">
              <p className="text-sm text-ink-soft">
                No argument is attached. Let the Dialectician build both steelmen and rule the contest.
              </p>
              <button
                onClick={() => onContest(thesis.id)}
                disabled={!canAct}
                className="inline-flex shrink-0 items-center gap-2 bg-ink px-5 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-crimson disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Gavel size={15} />
                {canAct ? 'Open the contest' : 'Connect wallet to contest'}
              </button>
            </div>
          )}
        </motion.div>
      ) : (
        <StageEmpty canAct={canAct} onTable={onTable} />
      )}
    </section>
  );
}

function StageEmpty({ canAct, onTable }: { canAct: boolean; onTable: () => void }) {
  return (
    <div className="border-2 border-dashed border-ink bg-bone px-6 py-16 text-center">
      <Scale size={34} className="mx-auto text-crimson" />
      <h2 className="display mt-5 text-3xl text-ink">The order paper is blank</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        No proposition has been tabled yet. Post a single claim, no argument, and the Dialectician
        will compose the strongest case for and against, then rule which side prevails.
      </p>
      <button
        onClick={onTable}
        className="mt-6 inline-flex items-center gap-2 bg-crimson px-5 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-crimson-deep"
      >
        <PenLine size={15} />
        {canAct ? 'Table the first proposition' : 'Table the first proposition'}
      </button>
    </div>
  );
}
