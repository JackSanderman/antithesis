import { Leaning } from './contract';

export function shortAddr(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}...${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

export interface LeaningMeta {
  label: string;
  stamp: string;
  blurb: string;
}

export const LEANING_META: Record<Exclude<Leaning, ''>, LeaningMeta> = {
  AFFIRM: {
    label: 'Affirmed',
    stamp: 'AFFIRM',
    blurb: 'The case for carried the contest.',
  },
  NEGATE: {
    label: 'Negated',
    stamp: 'NEGATE',
    blurb: 'The case against carried the contest.',
  },
  HUNG: {
    label: 'Hung',
    stamp: 'HUNG',
    blurb: 'Neither steelman prevailed by a decisive margin.',
  },
};

export function leaningMeta(v: Leaning): LeaningMeta {
  if (v === 'AFFIRM' || v === 'NEGATE' || v === 'HUNG') return LEANING_META[v];
  return { label: 'Sealing', stamp: 'OPEN', blurb: 'Awaiting the dialectic.' };
}

// The meter reads from the center: AFFIRM tips the bar toward the affirmative
// (left) side, NEGATE toward the negative (right) side, HUNG holds the center.
// Returns a signed offset in the range -100 (full affirm) to +100 (full negate).
export function meterOffset(leaning: Leaning, margin: number): number {
  const m = Math.max(0, Math.min(100, margin));
  if (leaning === 'AFFIRM') return -m;
  if (leaning === 'NEGATE') return m;
  return 0;
}

// Map a draft/sealed leaning to the side label used in the split stage.
export function prevailingSide(leaning: Leaning): 'affirmative' | 'negative' | 'neither' {
  if (leaning === 'AFFIRM') return 'affirmative';
  if (leaning === 'NEGATE') return 'negative';
  return 'neither';
}
