import { COMPANY, CONTRACTOR, HOLES, LAB, LICENCE, QP } from "./dataset.js";
import { csv, emit } from "./files.js";
import { makePdf } from "./pdf.js";
import type { ManifestItem } from "./types.js";

export function genClaims(): ManifestItem[] {
  return HOLES.map((h, holeId) => {
    const d = emit(`docs/claims/${h.name}.csv`, csv([
      ["company", "licence", "hole", "claimed_depth_m", "samples_collected"],
      [COMPANY, LICENCE, h.name, h.claimedCm / 100, h.samples],
    ]));
    return {
      id: `claim-${h.name}`, role: "geologist", action: "claimDepth", phase: "seed",
      title: `${h.name} · компанийн өрөмдлөгийн тайлан`, ...d,
      args: { holeId, claimedCm: h.claimedCm },
    } as ManifestItem;
  });
}

export async function genSubmission(): Promise<ManifestItem> {
  const pdf = await makePdf("Milestone 1 Submission Letter", [
    `From: ${COMPANY}`, `Licence: ${LICENCE}`, "To: Investor (fictional)", "Date: 2026-10-15", "",
    "We submit Milestone 1 (tranche 2) for review:",
    "- 6 holes drilled, 3,050 m reported", "- 450 core samples dispatched to the laboratory",
    "- assay certificates to be issued by the accredited lab", "",
    `Contractor: ${CONTRACTOR}`, `Laboratory: ${LAB}`,
  ]);
  return {
    id: "submission", role: "geologist", action: "submitForReview", phase: "seed",
    title: "Үе шат 1-ийг хянахаар илгээх захидал", ...emit("docs/submission/milestone-1-letter.pdf", pdf), args: {},
  };
}

export async function genAct(): Promise<ManifestItem> {
  const pdf = await makePdf("Acceptance Act - Milestone 1", [
    `Licence: ${LICENCE}`, `Signer: ${QP}`, "Date: 2026-10-16", "",
    "I confirm that, on the ledger revision signed with this act:",
    "- drilling metres signed by the contractor meet the 3,000 m requirement",
    "- all dispatched samples were received and assayed",
    "- every assay certificate version in force is valid and passed QA/QC", "",
    "This act applies only to the exact ledger revision I sign on-chain.",
  ]);
  return {
    id: "acceptance", role: "qp", action: "acceptMilestone", phase: "live",
    title: "Бие даасан геологичийн хүлээн авах акт", ...emit("docs/acts/acceptance-act.pdf", pdf), args: {},
  };
}
