import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Live ANTITHESIS contract on GenLayer Bradbury Testnet.
// PLACEHOLDER ONLY: the parent overwrites this with the real deployed address
// after the contract is deployed. Do not treat this as a live address.
export const CONTRACT_ADDRESS =
  '0xc74956f60E02B50467141080F56510969F6E79De' as const;
export const DEPLOY_TX: string =
  '0x66b982087bac055d554296c5c9ed5c45ad7b33009e753901eb34cb790e620b68';
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

// Typed as string so the literal equality check does not trip TS2367 once a
// real, non-zero address is wired into CONTRACT_ADDRESS above.
const ZERO: string = '0x0000000000000000000000000000000000000000';
export const IS_DEPLOYED = CONTRACT_ADDRESS !== ZERO;

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

// ---- shared constants mirrored from the contract -------------------------

export const LIMITS = {
  text: { min: 8, max: 280 },
} as const;

export const CLOSENESS_FLOOR = 12;
export const CASE_CAP = 400;

// ---- shapes returned by the contract views -------------------------------

export type Leaning = 'AFFIRM' | 'NEGATE' | 'HUNG' | '';
export type ThesisStatus = 'OPEN' | 'SETTLED' | '';

export interface Thesis {
  id: string;
  text: string;
  status: ThesisStatus;
  author: string;
  created: number;
  leaning: Leaning;
  margin: number;
  for_case: string;
  against_case: string;
  basis: string;
}

export interface Stats {
  theses: number;
  contests: number;
  affirm: number;
  negate: number;
  hung: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      // The regex also matches "not found" so a transient indexing miss backs
      // off and retries instead of throwing immediately.
      if (!/rate limit|429|timeout|network|fetch|too many|not found/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asLeaning(v: unknown): Leaning {
  const s = str(v).toUpperCase();
  return s === 'AFFIRM' || s === 'NEGATE' || s === 'HUNG' ? s : '';
}

function asStatus(v: unknown): ThesisStatus {
  const s = str(v).toUpperCase();
  return s === 'OPEN' || s === 'SETTLED' ? s : '';
}

function asThesis(raw: unknown): Thesis {
  const r = toRecord<Record<string, unknown>>(raw);
  return {
    id: str(r.id),
    text: str(r.text),
    status: asStatus(r.status),
    author: str(r.author),
    created: num(r.created),
    leaning: asLeaning(r.leaning),
    margin: num(r.margin),
    for_case: str(r.for_case),
    against_case: str(r.against_case),
    basis: str(r.basis),
  };
}

export async function fetchTheses(start = 0): Promise<Thesis[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_theses', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asThesis);
}

export async function fetchThesis(id: string): Promise<Thesis | null> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_thesis', args: [id] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  if (!r || !r.id) return null;
  return asThesis(r);
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    theses: num(r.theses),
    contests: num(r.contests),
    affirm: num(r.affirm),
    negate: num(r.negate),
    hung: num(r.hung),
  };
}

// ---- writes --------------------------------------------------------------

export function tableThesis(client: WalletClient, text: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'table_thesis',
    args: [text],
    value: 0n,
  });
}

export function contestThesis(client: WalletClient, thesisId: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'contest',
    args: [thesisId],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  leaning: Leaning;
  margin?: number;
  for_case?: string;
  against_case?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'leaning' in obj) {
          return {
            leaning: asLeaning(obj.leaning),
            margin: obj.margin !== undefined ? num(obj.margin) : undefined,
            for_case: obj.for_case !== undefined ? str(obj.for_case) : undefined,
            against_case: obj.against_case !== undefined ? str(obj.against_case) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
