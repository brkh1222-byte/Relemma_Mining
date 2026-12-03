import { mnDesk } from "@/lib/mn-desk";
import { dateTime, metres, shortAddr } from "@/lib/format";
import type { LedgerState } from "@/types/state";

export const dataMet = (s: LedgerState) => {
  const c = s.conditions;
  return c.metres && c.received && c.assayed && c.qc;
};

export function pill(s: LedgerState): { text: string; tone: "amber" | "blue" | "teal" | "navy" } {
  const st = s.summary.status;
  if (st === 3) return { text: mnDesk.pill.funded, tone: "navy" };
  if (st === 2) return { text: mnDesk.pill.ready, tone: "teal" };
  return dataMet(s) ? { text: mnDesk.pill.waitAct, tone: "blue" } : { text: mnDesk.pill.mismatch, tone: "amber" };
}

export function rowValues(s: LedgerState) {
  const m = s.summary;
  const act = s.conditions.accepted;
  return [
    { met: s.conditions.metres, value: `${metres(m.totalSignedCm)} / ${metres(m.requiredCm)} м`, role: "contractor" },
    { met: s.conditions.received, value: `${m.samplesReceived} / ${m.samplesDispatched}`, role: "lab" },
    { met: s.conditions.assayed, value: `${m.samplesCertified} / ${m.samplesDispatched}`, role: "lab" },
    { met: s.conditions.qc, value: `${m.batchesPassing} / ${m.batchCount} ${mnDesk.batches}`, role: "lab" },
    { met: act, value: act ? `${shortAddr(m.parties.qp)} · ${dateTime(m.acceptedAt)}` : mnDesk.unsigned, role: "qp" },
  ];
}

export function discrepancies(s: LedgerState) {
  const out: { tone: "amber" | "teal"; text: string; who: string; row: number }[] = [];
  s.holes.forEach((h) => {
    if (h.claimedCm !== h.signedCm)
      out.push({ tone: "amber", row: 0, who: "contractor", text: mnDesk.holeGap(h.name, h.claimedCm / 100, h.signedCm / 100) });
  });
  s.batches.forEach((b, i) => {
    if (b.received > 0 && b.certVersions === 0)
      out.push({ tone: "amber", row: 2, who: "lab", text: mnDesk.missingCert(b.batchNo, b.received) });
    if (b.certVersions > 1)
      out.push({ tone: "teal", row: 3, who: "lab", text: mnDesk.correctedCert(b.batchNo, s.certs[i].length) });
  });
  return out;
}

export function approveBlock(s: LedgerState, role: string) {
  if (role !== "investor") return mnDesk.onlyInvestor;
  const c = s.conditions;
  const flags = [c.metres, c.received, c.assayed, c.qc, c.accepted];
  const missing = flags.map((f, i) => (f ? null : i)).filter((x): x is number => x !== null);
  if (s.summary.status === 3 || missing.length === 0) return null;
  if (missing.length === 1 && missing[0] === 4) return mnDesk.actUnsigned;
  return mnDesk.unmet(missing.length, missing.map((i) => mnDesk.short[i]).join(", "));
}
