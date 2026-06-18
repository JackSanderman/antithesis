'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, CircleAlert, Info, Loader2, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  href?: string;
  hrefLabel?: string;
}

interface ToastApi {
  push: (t: Omit<ToastItem, 'id'>) => number;
  dismiss: (id: number) => void;
  update: (id: number, patch: Partial<Omit<ToastItem, 'id'>>) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const ICON: Record<ToastKind, React.ReactNode> = {
  loading: <Loader2 size={16} className="animate-spin" />,
  success: <Check size={16} />,
  error: <CircleAlert size={16} />,
  info: <Info size={16} />,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(1);
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    const t = timers.current[id];
    if (t) {
      clearTimeout(t);
      delete timers.current[id];
    }
  }, []);

  const schedule = useCallback(
    (id: number, kind: ToastKind) => {
      if (timers.current[id]) clearTimeout(timers.current[id]);
      if (kind === 'success' || kind === 'info') {
        timers.current[id] = setTimeout(() => dismiss(id), 8000);
      }
    },
    [dismiss],
  );

  const push = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = seq.current++;
      setItems((xs) => [...xs, { ...t, id }]);
      schedule(id, t.kind);
      return id;
    },
    [schedule],
  );

  const update = useCallback(
    (id: number, patch: Partial<Omit<ToastItem, 'id'>>) => {
      setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
      if (patch.kind) schedule(id, patch.kind);
    },
    [schedule],
  );

  const api = useMemo(() => ({ push, dismiss, update }), [push, dismiss, update]);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="fixed bottom-5 right-5 z-[80] flex w-[min(92vw,380px)] flex-col gap-2">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 30, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 30, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="flex items-start gap-3 border border-ink bg-bone px-4 py-3 shadow-[4px_4px_0_0_var(--ink)]"
            >
              <span
                className={
                  t.kind === 'error'
                    ? 'mt-0.5 text-crimson'
                    : t.kind === 'success'
                      ? 'mt-0.5 text-ink'
                      : 'mt-0.5 text-ink-faint'
                }
              >
                {ICON[t.kind]}
              </span>
              <div className="flex-1">
                <p className="text-sm leading-snug text-ink">{t.message}</p>
                {t.href && (
                  <a
                    href={t.href}
                    target="_blank"
                    rel="noreferrer"
                    className="label mt-1 inline-block text-crimson underline underline-offset-2"
                  >
                    {t.hrefLabel ?? 'View'}
                  </a>
                )}
              </div>
              <button
                aria-label="Dismiss notice"
                onClick={() => dismiss(t.id)}
                className="text-ink-faint transition-colors hover:text-ink"
              >
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
