'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CopyableProps {
  value: string;
  display?: string;
  className?: string;
  label?: string;
}

// Inline copy-to-clipboard with a transient "Copied" confirmation.
export default function Copyable({ value, display, className, label }: CopyableProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be blocked; ignore */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label ?? `Copy ${value}`}
      className={`group inline-flex items-center gap-1.5 font-mono text-ink-soft transition-colors hover:text-crimson ${className ?? ''}`}
    >
      <span className="truncate">{display ?? value}</span>
      {copied ? (
        <Check size={13} className="shrink-0 text-crimson" />
      ) : (
        <Copy size={13} className="shrink-0 opacity-50 group-hover:opacity-100" />
      )}
    </button>
  );
}
