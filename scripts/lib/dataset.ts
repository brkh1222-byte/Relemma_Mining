import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./files.js";

/** Real Sharyn Gol 2020 drilling data, extracted to private/ (git-ignored, never pushed). */
interface SgSample { id: string; fromCm: number; toCm: number; ashAd: number }
const SG = JSON.parse(readFileSync(join(ROOT, "private/sharin-gol.json"), "utf8")) as {
  holes: { name: string; depthCm: number; samples: SgSample[] }[];
};

export const LICENCE = "XV-999001";
export const REQUIRED_CM = 45000; // 450 m
export const AMOUNT = "1500000000000000000000000000"; // 1.5e9 mMNT, 18 decimals
export const COMPANY = "Exploration company (demo)";
export const CONTRACTOR = "Drilling contractor (demo)";
export const LAB = "Coal laboratory (demo)";
export const QP = "Independent Geologist (demo)";

/** The last hole's final 30 m (3 shifts x 10 m) is left unsigned for the live demo. */
export const LIVE_SHIFTS = [1000, 1000, 1000];
const LIVE_CM = LIVE_SHIFTS.reduce((a, b) => a + b, 0);

export const HOLES = SG.holes.map((h, i, all) => {
  const last = i === all.length - 1;
  const startCm = last ? h.depthCm - LIVE_CM : h.depthCm;
  const samples = h.samples.filter((s) => s.toCm <= startCm);
  return { name: h.name, claimedCm: h.depthCm, startCm, samples: samples.length, list: samples };
});

const ALL = HOLES.flatMap((h) => h.list);
/** Sample n (1-based, in hole order) -> real sample id and ash A(d) %. */
export const sampleId = (n: number) => ALL[n - 1].id;
export const sampleAsh = (n: number) => ALL[n - 1].ashAd;

export function batches() {
  let next = 1;
  return HOLES.map((h, i) => {
    const from = next;
    next += h.samples;
    return {
      batchNo: `B-0${i + 1}`,
      hole: h.name,
      holeId: i,
      sampleFrom: from,
      sampleTo: next - 1,
      fromCm: Math.min(...h.list.map((s) => s.fromCm)),
      toCm: Math.max(...h.list.map((s) => s.toCm)),
    };
  });
}

/** B-03 v2 corrects two sample results. */
const b3 = batches()[2];
export const CHANGED = [sampleId(b3.sampleFrom + 3), sampleId(b3.sampleFrom + 4)];
export const MSG_V2 =
  `CRM standard out of tolerance in v1; batch re-assayed; results for ${CHANGED[0]} and ${CHANGED[1]} changed`;
