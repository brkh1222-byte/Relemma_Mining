import { dataMet } from "@/lib/derive";
import { metres } from "@/lib/format";
import type { ManifestItem } from "@/types/manifest";
import type { LedgerState } from "@/types/state";

/** Decide "already on-chain" from contract state (spec 10.4). */
export function isRecorded(i: ManifestItem, s: LedgerState): boolean {
  const a = i.args as Record<string, number>;
  if (i.phase === "seed") return true;
  if (i.action === "recordShifts") return s.holes[a.holeId].signedCm >= a.toCm;
  if (i.action === "issueCertificate") return s.batches[a.batchId].certVersions >= a.version;
  if (i.action === "acceptMilestone") return s.summary.status >= 2;
  return false;
}

export const canAccept = dataMet;

/** One card per group, or per single item. */
export function cards(items: ManifestItem[]): ManifestItem[][] {
  const out: ManifestItem[][] = [];
  const byGroup = new Map<string, ManifestItem[]>();
  for (const i of items) {
    if (!i.group) { out.push([i]); continue; }
    const g = byGroup.get(i.group) ?? [];
    if (!g.length) out.push(g);
    g.push(i);
    byGroup.set(i.group, g);
  }
  return out;
}

/** Fields that will be written, as label/value pairs. */
export function fields(i: ManifestItem, s: LedgerState): [string, string][] {
  const a = i.args as Record<string, number>;
  if (i.action === "recordShifts")
    return [["Цооног", s.holes[a.holeId].name], ["Интервал", `${metres(a.fromCm)}–${metres(a.toCm)} м`],
      ["Метр", `${metres(a.toCm - a.fromCm)} м`]];
  if (i.action === "issueCertificate")
    return [["Багц", s.batches[a.batchId].batchNo], ["Гэрчилгээ", `${a.certNo} v${a.version}`],
      ["Дээж", String(a.sampleCount)], ["QC", `${a.qcStandards}/${a.qcBlanks}/${a.qcDuplicates}, алдаа ${a.qcFailures}`],
      ["QA/QC", a.qcPass ? "тэнцсэн" : "тэнцээгүй"]];
  if (i.action === "acceptMilestone")
    return [["Ревизи", s.summary.revision]];
  return [];
}
