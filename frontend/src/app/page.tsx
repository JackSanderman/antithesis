'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Masthead from '@/components/Masthead';
import DialecticStage from '@/components/DialecticStage';
import OrderOfBusiness from '@/components/OrderOfBusiness';
import StatsBand from '@/components/StatsBand';
import ArchiveBroadsheet from '@/components/ArchiveBroadsheet';
import Colophon from '@/components/Colophon';
import TableModal from '@/components/TableModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import ConsensusTheater from '@/components/ConsensusTheater';
import CursorRing from '@/components/CursorRing';
import DataErrorBoundary from '@/components/DataErrorBoundary';
import ErrorState from '@/components/ErrorState';
import { ToastProvider, useToast } from '@/components/Toast';
import { useWallet } from '@/hooks/useWallet';
import { useOrderPaper } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import { contestThesis, EXPLORER, Leaning, tableThesis } from '@/lib/contract';

type Mode = 'table' | 'contest' | null;

interface PendingAction {
  kind: 'table' | 'contest';
  text?: string;
  id?: string;
}

function Floor() {
  const wallet = useWallet();
  const data = useOrderPaper();
  const tx = useTransaction();
  const toast = useToast();

  const [focusIndex, setFocusIndex] = useState(0);
  const [tableOpen, setTableOpen] = useState(false);
  const [confirm, setConfirm] = useState<PendingAction | null>(null);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [contestingId, setContestingId] = useState<string | null>(null);

  const mode = useRef<Mode>(null);
  const toastId = useRef<number | null>(null);

  const canAct = !!wallet.address && wallet.onChain;

  // Keep the focus index in range as the ledger grows or shrinks.
  useEffect(() => {
    if (focusIndex >= data.theses.length) setFocusIndex(0);
  }, [data.theses.length, focusIndex]);

  const focused = data.theses[focusIndex] ?? data.theses[0] ?? null;

  // The sealed verdict for the contest currently in the theater, read back
  // from the refreshed chain data (falls back to the draft inside the theater).
  const sealed = useMemo(() => {
    const t = data.theses.find((x) => x.id === contestingId);
    return {
      leaning: (t?.leaning ?? '') as Leaning,
      margin: t?.margin ?? 0,
      text: t?.text ?? focused?.text ?? '',
    };
  }, [data.theses, contestingId, focused]);

  // Drive toasts and post-confirm refresh from the shared tx state machine.
  useEffect(() => {
    const phase = tx.state.phase;
    if (mode.current === 'table') {
      if (phase === 'wallet') {
        toastId.current = toast.push({ kind: 'loading', message: 'Confirm the motion in your wallet.' });
      } else if (phase === 'submitted' && toastId.current != null) {
        toast.update(toastId.current, {
          kind: 'loading',
          message: 'Motion submitted. Recording it on the order paper.',
          href: tx.state.hash ? `${EXPLORER}/tx/${tx.state.hash}` : undefined,
          hrefLabel: 'View transaction',
        });
      } else if (phase === 'confirmed' && toastId.current != null) {
        toast.update(toastId.current, {
          kind: 'success',
          message: 'Proposition tabled. It is now open for contest.',
          href: tx.state.hash ? `${EXPLORER}/tx/${tx.state.hash}` : undefined,
          hrefLabel: 'View transaction',
        });
        toastId.current = null;
        mode.current = null;
        data.refresh().then(() => setFocusIndex(0));
      } else if (phase === 'error' && toastId.current != null) {
        toast.update(toastId.current, { kind: 'error', message: tx.state.error ?? 'The motion failed.' });
        toastId.current = null;
        mode.current = null;
      }
    } else if (mode.current === 'contest') {
      if (phase === 'confirmed') {
        toast.push({
          kind: 'success',
          message: 'The contest is sealed on chain.',
          href: tx.state.hash ? `${EXPLORER}/tx/${tx.state.hash}` : undefined,
          hrefLabel: 'View transaction',
        });
        mode.current = null;
        data.refresh();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tx.state.phase]);

  // ---- table flow --------------------------------------------------------

  const beginTable = useCallback((text: string) => {
    setTableOpen(false);
    setConfirm({ kind: 'table', text });
  }, []);

  // ---- contest flow ------------------------------------------------------

  const beginContest = useCallback(
    (id: string) => {
      if (!canAct) {
        toast.push({ kind: 'info', message: 'Connect your wallet on Bradbury to open a contest.' });
        return;
      }
      setConfirm({ kind: 'contest', id });
    },
    [canAct, toast],
  );

  const runConfirmed = useCallback(async () => {
    if (!confirm || !wallet.address) return;
    const action = confirm;
    setConfirm(null);

    if (action.kind === 'table' && action.text) {
      mode.current = 'table';
      tx.reset();
      await tx.run({
        account: wallet.address,
        send: (client) => tableThesis(client, action.text as string),
        onBusy: data.setBusy,
      });
    } else if (action.kind === 'contest' && action.id) {
      mode.current = 'contest';
      setContestingId(action.id);
      setTheaterOpen(true);
      tx.reset();
      await tx.run({
        account: wallet.address,
        send: (client) => contestThesis(client, action.id as string),
        onBusy: data.setBusy,
      });
      // Bring the contested proposition to the front of the stage.
      const idx = data.theses.findIndex((t) => t.id === action.id);
      if (idx >= 0) setFocusIndex(idx);
    }
  }, [confirm, wallet.address, tx, data]);

  const closeTheater = useCallback(() => {
    setTheaterOpen(false);
    setContestingId(null);
    tx.reset();
    data.refresh();
  }, [tx, data]);

  const retryContest = useCallback(() => {
    if (contestingId) {
      tx.reset();
      mode.current = 'contest';
      if (wallet.address) {
        tx.run({
          account: wallet.address,
          send: (client) => contestThesis(client, contestingId),
          onBusy: data.setBusy,
        });
      }
    }
  }, [contestingId, tx, wallet.address, data]);

  const prev = useCallback(
    () => setFocusIndex((i) => (i - 1 + data.theses.length) % Math.max(1, data.theses.length)),
    [data.theses.length],
  );
  const next = useCallback(
    () => setFocusIndex((i) => (i + 1) % Math.max(1, data.theses.length)),
    [data.theses.length],
  );

  const pendingContestId = mode.current === 'contest' ? contestingId : null;

  return (
    <main className="min-h-screen">
      <CursorRing />
      <Masthead wallet={wallet} />

      {/* wrong-chain / no-wallet ribbon */}
      {wallet.address && !wallet.onChain && (
        <div className="rule-bottom border-crimson bg-crimson/5 px-4 py-2 text-center">
          <span className="label inline-flex items-center gap-2 text-crimson">
            <AlertCircle size={14} /> Switch your wallet to GenLayer Bradbury to table or contest.
          </span>
        </div>
      )}

      {/* hero: the live dialectic stage */}
      <DataErrorBoundary
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <ErrorState
              message="The dialectic stage could not load the order paper."
              diagnostic={data.diagnostic}
              onRetry={data.refresh}
            />
          </div>
        }
      >
        {data.error && data.theses.length === 0 ? (
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <ErrorState message={data.error} diagnostic={data.diagnostic} onRetry={data.refresh} />
          </div>
        ) : (
          <DialecticStage
            thesis={focused}
            index={data.theses.length ? focusIndex % data.theses.length : 0}
            count={data.theses.length}
            canAct={canAct}
            onPrev={prev}
            onNext={next}
            onContest={beginContest}
            onTable={() => setTableOpen(true)}
          />
        )}
      </DataErrorBoundary>

      <StatsBand stats={data.stats} />
      <OrderOfBusiness />

      <DataErrorBoundary
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <ErrorState
              message="The archive could not be read from the chain."
              diagnostic={data.diagnostic}
              onRetry={data.refresh}
            />
          </div>
        }
      >
        <ArchiveBroadsheet
          theses={data.theses}
          loading={data.loading}
          error={data.theses.length === 0 ? data.error : null}
          diagnostic={data.diagnostic}
          stale={false}
          canAct={canAct}
          pendingId={pendingContestId}
          onRetry={data.refresh}
          onContest={beginContest}
          onFocus={(id) => {
            const idx = data.theses.findIndex((t) => t.id === id);
            if (idx >= 0) {
              setFocusIndex(idx);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onTable={() => setTableOpen(true)}
        />
      </DataErrorBoundary>

      <Colophon />

      {/* overlays */}
      <TableModal
        open={tableOpen}
        busy={mode.current === 'table' && tx.state.phase !== 'idle' && tx.state.phase !== 'confirmed' && tx.state.phase !== 'error'}
        onClose={() => setTableOpen(false)}
        onSubmit={beginTable}
      />

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.kind === 'contest' ? 'Open this contest' : 'Table this proposition'}
        body="This submits a transaction on Bradbury Testnet. Network fees apply (mostly refunded for AI writes). Continue?"
        confirmLabel={confirm?.kind === 'contest' ? 'Open the contest' : 'Table it'}
        onConfirm={runConfirmed}
        onCancel={() => setConfirm(null)}
      />

      <ConsensusTheater
        open={theaterOpen}
        tx={tx.state}
        proposition={sealed.text}
        sealedLeaning={sealed.leaning}
        sealedMargin={sealed.margin}
        onClose={closeTheater}
        onRetry={retryContest}
      />
    </main>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <Floor />
    </ToastProvider>
  );
}
