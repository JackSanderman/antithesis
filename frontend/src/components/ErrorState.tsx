'use client';

import { ExternalLink, RotateCw, Unplug } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface ErrorStateProps {
  message: string;
  diagnostic: boolean;
  onRetry: () => void;
}

// Localized failure card for a data section. The page chrome stays intact; only
// this section swaps to the error. A diagnostic flag surfaces the precise
// "no contract at this address" cause.
export default function ErrorState({ message, diagnostic, onRetry }: ErrorStateProps) {
  return (
    <div className="border border-crimson bg-bone px-6 py-12 text-center">
      <Unplug size={28} className="mx-auto text-crimson" />
      <h3 className="display mt-4 text-2xl text-ink">The order paper is out of reach</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{message}</p>
      {diagnostic && (
        <p className="mx-auto mt-2 max-w-md text-xs text-ink-faint">
          No contract responds at the configured address on Bradbury. The deployment must be
          repaired before the registry can be read.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 bg-crimson px-4 py-2 text-sm font-semibold text-bone transition-colors hover:bg-crimson-deep"
        >
          <RotateCw size={14} />
          Retry
        </button>
        <a
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noreferrer"
          className="label inline-flex items-center gap-1 text-ink-soft underline underline-offset-2"
        >
          Inspect on explorer <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
