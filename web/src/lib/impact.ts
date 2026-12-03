import type { JournalEntry, LedgerState } from "@/types/state";

const ZERO = "0x" + "00".repeat(32);

/** Impact counters derived from chain state and the journal (spec 10.6). */
export function impact(s: LedgerState, journal: JournalEntry[], nowSec: number) {
  const sub = Number(s.summary.submittedAt);
  const end = s.summary.status === 3 ? Number(s.summary.fundedAt) : nowSec;
  const flaggedHoles = new Set(journal.filter((e) => e.kind === 3 && e.refB === 1).map((e) => e.refA));
  const superseded = s.batches.reduce((n, b) => n + Math.max(0, b.certVersions - 1), 0);
  const snap = s.summary.snapshot;
  return {
    seconds: sub ? Math.max(0, end - sub) : 0,
    discrepancies: flaggedHoles.size + Math.max(0, snap.batches - snap.passing) + superseded,
    documents: journal.filter((e) => e.docHash !== ZERO).length,
  };
}

export function duration(sec: number) {
  if (sec < 90) return `${sec} сек`;
  if (sec < 5400) return `${Math.round(sec / 60)} мин`;
  return `${(sec / 3600).toFixed(1)} цаг`;
}
