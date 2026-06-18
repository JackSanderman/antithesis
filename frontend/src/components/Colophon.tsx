'use client';

import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET, IS_DEPLOYED } from '@/lib/contract';
import { shortAddr } from '@/lib/format';
import Copyable from './Copyable';

// An oversized wordmark colophon end-cap: a giant full-width mark with a single
// inline row of links beneath it, not a three-column footer.
export default function Colophon() {
  return (
    <footer className="rule-top border-ink bg-ink text-bone">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <p
          className="display select-none text-center leading-[0.82] text-bone"
          style={{ fontSize: 'clamp(3.5rem, 18vw, 13rem)' }}
        >
          ANTITHESIS
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center">
          <a
            href={EXPLORER}
            target="_blank"
            rel="noreferrer"
            className="label text-bone/70 underline underline-offset-4 transition-colors hover:text-bone"
          >
            Bradbury explorer
          </a>
          <a
            href={FAUCET}
            target="_blank"
            rel="noreferrer"
            className="label text-bone/70 underline underline-offset-4 transition-colors hover:text-bone"
          >
            Test GEN faucet
          </a>
          <a
            href="https://docs.genlayer.com"
            target="_blank"
            rel="noreferrer"
            className="label text-bone/70 underline underline-offset-4 transition-colors hover:text-bone"
          >
            GenLayer docs
          </a>
          {IS_DEPLOYED ? (
            <a
              href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="label text-bone/70 underline underline-offset-4 transition-colors hover:text-bone"
            >
              Contract {shortAddr(CONTRACT_ADDRESS)}
            </a>
          ) : (
            <span className="label text-bone/40">Contract pending deployment</span>
          )}
        </div>

        <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-1 border-t border-bone/20 pt-6">
          {IS_DEPLOYED && (
            <Copyable
              value={CONTRACT_ADDRESS}
              display={`contract ${shortAddr(CONTRACT_ADDRESS, 6)}`}
              className="text-xs text-bone/60"
            />
          )}
          {IS_DEPLOYED && DEPLOY_TX !== '0x0000000000000000000000000000000000000000000000000000000000000000' && (
            <Copyable
              value={DEPLOY_TX}
              display={`deploy ${shortAddr(DEPLOY_TX, 6)}`}
              className="text-xs text-bone/60"
            />
          )}
          <p className="label mt-2 text-[0.55rem] text-bone/40">
            Self-play dialectic settled under validator consensus. Network fees only.
          </p>
        </div>
      </div>
    </footer>
  );
}
