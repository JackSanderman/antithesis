'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LogOut, Wallet } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { WalletState } from '@/hooks/useWallet';
import { EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddr } from '@/lib/format';
import Copyable from './Copyable';

// The wallet control sits to the RIGHT of the centered masthead title.
export default function WalletControl({ wallet }: { wallet: WalletState }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  if (!wallet.address) {
    return (
      <button
        onClick={wallet.connect}
        disabled={wallet.connecting}
        className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-sm font-semibold text-bone transition-colors hover:bg-crimson disabled:opacity-60"
      >
        <Wallet size={15} />
        {wallet.connecting ? 'Opening...' : 'Connect wallet'}
      </button>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 border border-ink px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-bone-deep"
      >
        <span
          className={`h-2 w-2 rounded-full ${wallet.onChain ? 'bg-crimson' : 'bg-ink-faint'}`}
          aria-hidden="true"
        />
        <span className="font-mono">{shortAddr(wallet.address)}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-72 border-2 border-ink bg-bone p-4 shadow-[6px_6px_0_0_var(--ink)]"
          >
            <p className="label mb-1">Seated as</p>
            <Copyable value={wallet.address} display={shortAddr(wallet.address, 6)} className="text-sm" />

            <div className="my-3 h-px bg-rule" />

            <div className="flex items-center justify-between text-sm">
              <span className="label">Balance</span>
              <span className="font-mono text-ink">{wallet.balance ?? '0'} GEN</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="label">Network</span>
              <span className={`font-mono ${wallet.onChain ? 'text-crimson' : 'text-ink-faint'}`}>
                {wallet.onChain ? 'Bradbury' : 'Wrong chain'}
              </span>
            </div>

            <div className="my-3 h-px bg-rule" />

            <a
              href={FAUCET}
              target="_blank"
              rel="noreferrer"
              className="label block text-crimson underline underline-offset-2"
            >
              Claim test GEN at the faucet
            </a>
            <a
              href={`${EXPLORER}/address/${wallet.address}`}
              target="_blank"
              rel="noreferrer"
              className="label mt-1 block text-ink-soft underline underline-offset-2"
            >
              View on explorer
            </a>

            <button
              onClick={() => {
                wallet.disconnect();
                setOpen(false);
              }}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-ink px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-crimson hover:text-bone hover:border-crimson"
            >
              <LogOut size={14} />
              Leave the chamber
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
