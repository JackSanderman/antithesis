'use client';

import { Stats } from '@/lib/contract';
import { formatFigure } from '@/lib/format';

const ITEMS: { key: keyof Stats; label: string }[] = [
  { key: 'theses', label: 'Propositions tabled' },
  { key: 'contests', label: 'Contests sealed' },
  { key: 'affirm', label: 'Affirmed' },
  { key: 'negate', label: 'Negated' },
  { key: 'hung', label: 'Hung' },
];

// A slim tabular register strip of the live tallies, derived from the chain.
export default function StatsBand({ stats }: { stats: Stats | null }) {
  return (
    <section className="rule-top rule-bottom border-ink">
      <div className="mx-auto grid max-w-6xl grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {ITEMS.map((it, i) => (
          <div
            key={it.key}
            className={`border-rule px-4 py-5 ${i !== 0 ? 'border-l' : ''} ${
              i < 4 ? 'border-b sm:border-b-0' : ''
            }`}
          >
            <p className="font-mono text-3xl font-semibold tabular-nums text-ink">
              {stats ? formatFigure(stats[it.key]) : '--'}
            </p>
            <p className="label mt-1 text-[0.58rem]">{it.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
