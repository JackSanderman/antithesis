'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, Loader2, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LeaderDraft, EXPLORER, Leaning } from '@/lib/contract';
import { leaningMeta } from '@/lib/format';
import { TxState } from '@/hooks/useTransaction';
import MarginMeter from './MarginMeter';

interface ConsensusTheaterProps {
  open: boolean;
  tx: TxState;
  proposition: string;
  sealedLeaning: Leaning;
  sealedMargin: number;
  onClose: () => void;
  onRetry: () => void;
}

// Progressive text reveal so each steelman appears to be written live as the
// leader draft streams in from the receipt peek.
function useStream(target: string, go: boolean): string {
  const [shown, setShown] = useState('');
  const raf = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!go || !target) {
      setShown('');
      return;
    }
    let i = 0;
    if (raf.current) clearInterval(raf.current);
    raf.current = setInterval(() => {
      i += Math.max(2, Math.round(target.length / 90));
      setShown(target.slice(0, i));
      if (i >= target.length && raf.current) clearInterval(raf.current);
    }, 24);
    return () => {
      if (raf.current) clearInterval(raf.current);
    };
  }, [target, go]);
  return shown;
}

function storyline(status: string): string {
  switch (status) {
    case 'PENDING':
      return 'The motion is entering the chamber.';
    case 'PROPOSING':
      return 'A leader is drafting both steelmen.';
    case 'COMMITTING':
      return 'Validators are committing their independent readings.';
    case 'REVEALING':
      return 'Validators are revealing their rulings.';
    case 'LEADER_TIMEOUT':
    case 'VALIDATORS_TIMEOUT':
      return 'Rotating the leader and retrying. The contest is still live.';
    case 'ACCEPTED':
    case 'FINALIZED':
      return 'Consensus reached. Sealing the verdict.';
    default:
      return 'Deliberating under validator consensus.';
  }
}

export default function ConsensusTheater({
  open,
  tx,
  proposition,
  sealedLeaning,
  sealedMargin,
  onClose,
  onRetry,
}: ConsensusTheaterProps) {
  const draft: LeaderDraft | null = tx.draft;
  const confirmed = tx.phase === 'confirmed';
  const errored = tx.phase === 'error';

  // While consensus runs, lean on the draft; once confirmed, prefer the
  // authoritative sealed values read back from the contract.
  const leaning: Leaning = confirmed ? sealedLeaning : draft?.leaning ?? '';
  const margin = confirmed ? sealedMargin : draft?.margin ?? 0;
  const meta = leaningMeta(leaning);

  const forStream = useStream(draft?.for_case ?? '', !!draft?.for_case);
  const againstStream = useStream(draft?.against_case ?? '', !!draft?.against_case);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-bone/95 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative w-full max-w-4xl border-2 border-ink bg-bone p-6 shadow-[10px_10px_0_0_var(--ink)] sm:p-9"
            initial={{ y: 24, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
          >
            {/* heading row */}
            <div className="mb-5 flex items-center justify-between">
              <span className="label text-crimson">
                {confirmed ? 'Verdict sealed' : errored ? 'Contest halted' : 'Contest in session'}
              </span>
              {(confirmed || errored) && (
                <button
                  onClick={onClose}
                  className="border border-ink px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-bone-deep"
                >
                  Return to the floor
                </button>
              )}
            </div>

            <p className="display mb-6 text-xl leading-tight text-ink sm:text-2xl">
              {proposition}
            </p>

            {errored ? (
              <div className="border border-crimson bg-bone px-5 py-6 text-center">
                <TriangleAlert size={28} className="mx-auto text-crimson" />
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{tx.error}</p>
                {tx.hash && (
                  <a
                    href={`${EXPLORER}/tx/${tx.hash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="label mt-3 inline-flex items-center gap-1 text-crimson underline underline-offset-2"
                  >
                    Inspect on explorer <ExternalLink size={12} />
                  </a>
                )}
                <div className="mt-5">
                  <button
                    onClick={onRetry}
                    className="bg-crimson px-5 py-2.5 text-sm font-semibold text-bone transition-colors hover:bg-crimson-deep"
                  >
                    Contest again
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* the live split: both steelmen building, meter tipping */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_120px_1fr] md:gap-3">
                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className={`label ${leaning === 'AFFIRM' ? 'text-crimson' : 'text-ink-faint'}`}
                      >
                        The case for
                      </span>
                      <span className="h-px flex-1 bg-rule" />
                    </div>
                    <p className="min-h-[120px] text-sm leading-relaxed text-ink-soft">
                      {forStream || (
                        <span className="italic text-ink-faint">Composing the affirmative...</span>
                      )}
                    </p>
                  </div>

                  <MarginMeter
                    leaning={leaning}
                    margin={margin}
                    sealed={confirmed || !!draft}
                    orientation="vertical"
                  />

                  <div>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-px flex-1 bg-rule" />
                      <span
                        className={`label ${leaning === 'NEGATE' ? 'text-crimson' : 'text-ink-faint'}`}
                      >
                        The case against
                      </span>
                    </div>
                    <p className="min-h-[120px] text-right text-sm leading-relaxed text-ink-soft">
                      {againstStream || (
                        <span className="italic text-ink-faint">Composing the negative...</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* status / sealed stamp */}
                <div className="rule-top mt-6 flex flex-col items-center gap-3 border-ink pt-5 sm:flex-row sm:justify-between">
                  {confirmed ? (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                      className="flex items-center gap-3"
                    >
                      <span className="stamp stamp-crimson px-4 py-2 text-lg">{meta.stamp}</span>
                      <span className="text-sm text-ink-soft">{meta.blurb}</span>
                    </motion.div>
                  ) : (
                    <div className="flex items-center gap-2 text-ink-soft">
                      <Loader2 size={16} className="animate-spin text-crimson" />
                      <span className="text-sm">{storyline(tx.liveStatus)}</span>
                      {tx.liveStatus && (
                        <span className="label ml-1 text-[0.6rem]">[{tx.liveStatus}]</span>
                      )}
                    </div>
                  )}

                  {tx.hash && (
                    <a
                      href={`${EXPLORER}/tx/${tx.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="label inline-flex items-center gap-1 text-crimson underline underline-offset-2"
                    >
                      {confirmed ? <Check size={12} /> : null} Transaction <ExternalLink size={12} />
                    </a>
                  )}
                </div>

                {!confirmed && draft && (
                  <p className="label mt-3 text-center text-[0.58rem]">
                    Leader draft, sealing under consensus. The contract may correct it.
                  </p>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
