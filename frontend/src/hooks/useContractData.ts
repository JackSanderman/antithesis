'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchStats, fetchTheses, Stats, Thesis } from '@/lib/contract';

const POLL_MS = 90_000;

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|execution reverted|no contract|0x0000000000000000000000000000000000000000/i.test(msg)) {
    return {
      message: 'No order paper exists at the configured address on Bradbury yet.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The registry is rate limiting reads. Retrying shortly.', diagnostic: false };
  }
  return {
    message: 'The order paper is unreachable. Check your connection and retry.',
    diagnostic: false,
  };
}

// Stats derived client-side from the loaded ledger, used as a fallback before
// the on-chain get_stats call resolves and to keep the dashboard responsive.
function deriveStats(theses: Thesis[]): Stats {
  let affirm = 0;
  let negate = 0;
  let hung = 0;
  let contests = 0;
  for (const t of theses) {
    if (t.status === 'SETTLED') {
      contests += 1;
      if (t.leaning === 'AFFIRM') affirm += 1;
      else if (t.leaning === 'NEGATE') negate += 1;
      else if (t.leaning === 'HUNG') hung += 1;
    }
  }
  return { theses: theses.length, contests, affirm, negate, hung };
}

export interface OrderPaperData {
  theses: Thesis[];
  stats: Stats | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useOrderPaper(): OrderPaperData {
  const [theses, setTheses] = useState<Thesis[]>([]);
  const [chainStats, setChainStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    try {
      const [list, stat] = await Promise.all([fetchTheses(0), fetchStats()]);
      if (!alive.current) return;
      setTheses(list);
      setChainStats(stat);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  // Prefer the authoritative on-chain stats, but fall back to the client
  // derivation (and reconcile the total thesis count from the chain figure).
  const stats = useMemo<Stats | null>(() => {
    const derived = deriveStats(theses);
    if (chainStats) {
      return { ...derived, ...chainStats };
    }
    return theses.length ? derived : null;
  }, [theses, chainStats]);

  return { theses, stats, loading, error, diagnostic, refresh, setBusy };
}
