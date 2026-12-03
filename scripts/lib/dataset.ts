export const LICENCE = "XV-999001";
export const REQUIRED_CM = 300000;
export const AMOUNT = "1500000000000000000000000000"; // 1.5e9 mMNT, 18 decimals
export const COMPANY = "Northern Ridge Exploration LLC (fictional)";
export const CONTRACTOR = "Steppe Drilling Services LLC (fictional)";
export const LAB = "Central Assay Laboratory (fictional)";
export const QP = "Independent Geologist (fictional)";

export const HOLES = [
  { name: "DH-01", claimedCm: 52000, startCm: 52000, samples: 82 },
  { name: "DH-02", claimedCm: 48000, startCm: 48000, samples: 80 },
  { name: "DH-03", claimedCm: 55000, startCm: 55000, samples: 85 },
  { name: "DH-04", claimedCm: 50000, startCm: 50000, samples: 83 },
  { name: "DH-05", claimedCm: 49000, startCm: 49000, samples: 80 },
  { name: "DH-06", claimedCm: 51000, startCm: 33000, samples: 40 },
];

/** Sample ids run RLM-000001.. in hole order. DH-06 samples sit at 140-300 m. */
export const sampleId = (n: number) => `RLM-${String(n).padStart(6, "0")}`;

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
      fromCm: i === 5 ? 14000 : 0,
      toCm: i === 5 ? 30000 : h.startCm,
    };
  });
}

export const MSG_V2 =
  "CRM standard out of tolerance in v1; batch re-assayed; results for RLM-000187 and RLM-000188 changed";
