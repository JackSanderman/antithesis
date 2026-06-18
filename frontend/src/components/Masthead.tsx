'use client';

import { WalletState } from '@/hooks/useWallet';
import WalletControl from './WalletControl';

// Centered masthead nameplate. The network badge flanks the LEFT of the title,
// the wallet control flanks the RIGHT. Not a brand-left / wallet-right bar.
export default function Masthead({ wallet }: { wallet: WalletState }) {
  return (
    <header className="rule-bottom border-ink">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-4 sm:px-6">
        {/* left flank: network badge */}
        <div className="flex justify-start">
          <span className="inline-flex items-center gap-2 border border-ink px-2.5 py-1.5">
            <span
              className={`h-2 w-2 rounded-full ${wallet.onChain ? 'animate-pulse bg-crimson' : 'bg-ink-faint'}`}
              aria-hidden="true"
            />
            <span className="label text-[0.6rem]">Bradbury Testnet</span>
          </span>
        </div>

        {/* center: the nameplate */}
        <div className="text-center">
          <h1 className="display text-3xl leading-none text-ink sm:text-4xl">ANTITHESIS</h1>
          <p className="label mt-1 hidden text-[0.58rem] sm:block">
            The order paper of self-play dialectic
          </p>
        </div>

        {/* right flank: wallet control */}
        <div className="flex justify-end">
          <WalletControl wallet={wallet} />
        </div>
      </div>
    </header>
  );
}
