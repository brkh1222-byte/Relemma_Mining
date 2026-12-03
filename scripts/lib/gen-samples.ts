import { LAB, MSG_V2, batches, sampleId } from "./dataset.js";
import { csv, emit, writeAbs, ROOT } from "./files.js";
import { tree } from "./merkle.js";
import { makePdf } from "./pdf.js";
import { rng } from "./rng.js";
import { join } from "node:path";
import type { ManifestItem } from "./types.js";

/** Au g/t for a sample. v2 of B-03 changes RLM-000187 and RLM-000188. */
export function au(n: number, v: number) {
  const r = rng(900000 + n);
  const g = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
  let x = Math.exp(-1.6 + 0.9 * g);
  if (v === 2 && (n === 187 || n === 188)) x *= 1.35;
  return x.toFixed(3);
}

export async function certFiles(b: ReturnType<typeof batches>[number], v: 1 | 2, tamper = false) {
  const rows: string[][] = [];
  for (let n = b.sampleFrom; n <= b.sampleTo; n++) rows.push([sampleId(n), au(n, v)]);
  const root = tree(`results-${b.batchNo}-v${v}`, rows, ["string", "string"]);
  const certNo = `RL-2026-${b.batchNo.slice(2).padStart(4, "0")}`;
  const failed = b.batchNo === "B-03" && v === 1;
  const show = rows.slice(0, 8).concat(rows.filter((r) => ["RLM-000187", "RLM-000188"].includes(r[0])));
  const lines = [
    `Laboratory : ${LAB}`, `Certificate: ${certNo}  version ${v}`,
    `Batch      : ${b.batchNo} (${b.hole})  samples: ${rows.length}`,
    "Method     : Fire assay, Au g/t", "QC        : 4 standards, 2 blanks, 4 duplicates",
    `QC failures: ${failed ? 1 : 0}   QC result: ${failed ? "FAIL" : "PASS"}`,
    `Results root: ${root.slice(0, 34)}...`, "", "Sample ID     Au g/t",
    ...show.map(([id, x]) => `${id}    ${tamper && id === "RLM-000187" ? "9.999" : x}`),
    "", "Full results: see accompanying results CSV.",
  ];
  const pdf = await makePdf(`Assay Certificate ${certNo} v${v}`, lines);
  return { rows, root, certNo, failed, pdf };
}

export async function genSamples(): Promise<ManifestItem[]> {
  const items: ManifestItem[] = [];
  const bs = batches();
  const dispatch: ManifestItem[] = [];
  const receipt: ManifestItem[] = [];
  for (const b of bs) {
    const ids = Array.from({ length: b.sampleTo - b.sampleFrom + 1 }, (_, i) => sampleId(b.sampleFrom + i));
    const step = (b.toCm - b.fromCm) / ids.length;
    const d = emit(`docs/dispatch/${b.batchNo}.csv`, csv([
      ["sample_id", "hole", "from_m", "to_m"],
      ...ids.map((id, i) => [id, b.hole, ((b.fromCm + step * i) / 100).toFixed(2), ((b.fromCm + step * (i + 1)) / 100).toFixed(2)]),
    ]));
    const root = tree(`samples-${b.batchNo}`, ids.map((x) => [x]), ["string"]);
    dispatch.push({ id: `dispatch-${b.batchNo}`, role: "geologist", action: "dispatchBatch", phase: "seed",
      title: `${b.batchNo} · дээж илгээсэн жагсаалт`, ...d,
      args: { batchNo: b.batchNo, holeId: b.holeId, fromCm: b.fromCm, toCm: b.toCm, dispatched: ids.length, samplesRoot: root } });
    const rc = emit(`docs/receipts/${b.batchNo}.csv`, csv([
      ["batch", "received", "lab", "date"], [b.batchNo, ids.length, LAB, "2026-09-23"]]));
    receipt.push({ id: `receipt-${b.batchNo}`, role: "lab", action: "receiveBatch", phase: "seed",
      title: `${b.batchNo} · дээж хүлээн авсан`, ...rc, args: { batchId: b.holeId, received: ids.length } });
  }
  items.push(...dispatch, ...receipt);
  const versions: [number, 1 | 2][] = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [2, 2], [5, 1]];
  for (const [i, v] of versions) {
    const b = bs[i];
    const c = await certFiles(b, v);
    const name = `${b.batchNo}-v${v}`;
    const pdf = emit(`docs/certs/${name}.pdf`, c.pdf);
    emit(`docs/certs/${name}-results.csv`, csv([["sample_id", "au_g_t"], ...c.rows]));
    if (name === "B-03-v2") writeAbs(join(ROOT, "demo/tampered/B-03-v2-tampered.pdf"), (await certFiles(b, 2, true)).pdf);
    items.push({ id: `cert-${name}`, role: "lab", action: "issueCertificate", phase: i === 5 && v === 1 ? "live" : "seed",
      title: `${c.certNo} v${v} · шинжилгээний гэрчилгээ (${b.batchNo})`, ...pdf,
      args: { batchId: i, version: v, certNo: c.certNo, sampleCount: c.rows.length, resultsRoot: c.root,
        qcStandards: 4, qcBlanks: 2, qcDuplicates: 4, qcFailures: c.failed ? 1 : 0, qcPass: !c.failed,
        reason: v === 2 ? MSG_V2 : "" } });
  }
  return items;
}

