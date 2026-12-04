import "server-only";
import ExcelJS from "exceljs";

/** Deepest logged depth per hole, in cm, read from a drill log (.xlsx or .csv). */
export type DrillDepths = Map<string, number>;

const norm = (v: unknown) => String(v ?? "").trim().toLowerCase();
const num = (v: unknown) => {
  const x = typeof v === "object" && v !== null && "result" in v ? (v as { result: unknown }).result : v;
  const n = typeof x === "number" ? x : Number(String(x ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

/** Find the hole / from / to columns in a header row. "Depth" is accepted as the end of an interval. */
function columns(header: unknown[]) {
  const h = header.map(norm);
  const hole = h.indexOf("hole");
  const to = h.indexOf("to") >= 0 ? h.indexOf("to") : h.indexOf("depth");
  return hole >= 0 && to >= 0 ? { hole, to, explicitTo: h.includes("to") } : null;
}

function collect(rows: unknown[][]): DrillDepths | null {
  for (let i = 0; i < Math.min(rows.length, 6); i++) {
    const c = columns(rows[i] ?? []);
    if (!c) continue;
    const out: DrillDepths = new Map();
    for (const r of rows.slice(i + 1)) {
      const name = String(r?.[c.hole] ?? "").trim();
      const to = num(r?.[c.to]);
      if (!name || to === null) continue;
      out.set(name, Math.max(out.get(name) ?? 0, Math.round(to * 100)));
    }
    return out.size ? out : null;
  }
  return null;
}

export async function parseDrillLog(name: string, bytes: Uint8Array): Promise<DrillDepths> {
  if (name.toLowerCase().endsWith(".csv")) {
    const rows = new TextDecoder().decode(bytes).split(/\r?\n/).map((l) => l.split(/[,;\t]/));
    const d = collect(rows);
    if (d) return d;
    throw new Error("CSV файлд Hole, From, To багана олдсонгүй");
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes.buffer as ArrayBuffer);
  // Prefer a sheet with an explicit "to" column (a drilling log) over a lithology log with "Depth".
  const sheets = wb.worksheets.map((ws) => {
    const rows: unknown[][] = [];
    ws.eachRow({ includeEmpty: true }, (row) => rows.push((row.values as unknown[]).slice(1)));
    const header = rows.slice(0, 6).find((r) => columns(r));
    return { rows, explicit: header ? columns(header)!.explicitTo : false };
  });
  for (const s of [...sheets.filter((x) => x.explicit), ...sheets.filter((x) => !x.explicit)]) {
    const d = collect(s.rows);
    if (d) return d;
  }
  throw new Error("Excel файлд Hole, From, To багана олдсонгүй");
}
