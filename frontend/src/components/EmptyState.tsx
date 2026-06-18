'use client';

import { ScrollText } from 'lucide-react';

// Bespoke empty state in the order-paper voice, never a generic "No items yet".
export default function EmptyState({ onTable, canAct }: { onTable: () => void; canAct: boolean }) {
  return (
    <div className="border border-dashed border-ink bg-bone px-6 py-14 text-center">
      <ScrollText size={30} className="mx-auto text-crimson" />
      <h3 className="display mt-4 text-2xl text-ink">Nothing has been settled yet</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
        The archive fills as contests are sealed. Table a proposition, open a contest, and the first
        verdict slip will be pressed here.
      </p>
      <button
        onClick={onTable}
        className="mt-5 inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-crimson hover:border-crimson hover:text-bone"
      >
        {canAct ? 'Table a proposition' : 'Table a proposition'}
      </button>
    </div>
  );
}
