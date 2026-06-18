'use client';

import { useState } from 'react';
import { Thesis } from '@/lib/contract';
import SlipSkeleton from './Skeleton';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import VerdictSlip from './VerdictSlip';

interface ArchiveBroadsheetProps {
  theses: Thesis[];
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  stale: boolean;
  canAct: boolean;
  pendingId: string | null;
  onRetry: () => void;
  onContest: (id: string) => void;
  onFocus: (id: string) => void;
  onTable: () => void;
}

const STEP = 9;

// The settled-verdicts broadsheet archive: a masonry-leaning broadsheet of
// verdict slips with a "Load more" past the first batch.
export default function ArchiveBroadsheet({
  theses,
  loading,
  error,
  diagnostic,
  stale,
  canAct,
  pendingId,
  onRetry,
  onContest,
  onFocus,
  onTable,
}: ArchiveBroadsheetProps) {
  const [limit, setLimit] = useState(STEP);
  const shown = theses.slice(0, limit);

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="label text-crimson">The record</span>
          <h2 className="display mt-1 text-3xl text-ink sm:text-5xl">Broadsheet archive</h2>
        </div>
        {stale && (
          <span className="label text-[0.58rem] text-ink-faint">
            Last read may be a moment old, refreshing on the next cycle
          </span>
        )}
      </div>

      {loading && theses.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SlipSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} diagnostic={diagnostic} onRetry={onRetry} />
      ) : theses.length === 0 ? (
        <EmptyState onTable={onTable} canAct={canAct} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((t) => (
              <VerdictSlip
                key={t.id}
                thesis={t}
                canAct={canAct}
                pending={pendingId === t.id}
                onContest={onContest}
                onFocus={onFocus}
              />
            ))}
          </div>
          {limit < theses.length && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setLimit((l) => l + STEP)}
                className="border border-ink px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-bone"
              >
                Load more slips ({theses.length - limit} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
