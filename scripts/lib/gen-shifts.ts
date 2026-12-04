import { HOLES, LIVE_SHIFTS } from "./dataset.js";
import { csv, emit } from "./files.js";
import { int, rng } from "./rng.js";
import type { ManifestItem } from "./types.js";

const DRILLERS = ["B. Munkh", "T. Enkh", "G. Bat", "S. Dorj"];
const START = Date.UTC(2020, 5, 1);
const HOLE_START_DAY = [0, 8, 16, 24, 32, 40];

function ymd(day: number) {
  const d = new Date(START + day * 86400000);
  return { iso: d.toISOString().slice(0, 10), num: Number(d.toISOString().slice(0, 10).replaceAll("-", "")) };
}

/** Shift lengths in cm for one hole: 8-14 m each, last one takes the remainder. */
function lengths(r: () => number, total: number) {
  const out: number[] = [];
  let left = total;
  while (left > 0) {
    const len = Math.min(left, int(r, 8, 14) * 100);
    out.push(len);
    left -= len;
  }
  return out;
}

export function genShifts(): ManifestItem[] {
  const r = rng(20260603);
  const items: ManifestItem[] = [];
  HOLES.forEach((h, holeId) => {
    const seeded = lengths(r, h.startCm);
    const all = holeId === HOLES.length - 1 ? [...seeded, ...LIVE_SHIFTS] : seeded;
    let from = 0;
    all.forEach((len, i) => {
      const to = from + len;
      const live = holeId === HOLES.length - 1 && i >= seeded.length;
      const { iso, num } = ymd(HOLE_START_DAY[holeId] + Math.floor(i / 2));
      const shiftNo = (i % 2) + 1;
      const no = String(i + 1).padStart(4, "0");
      const rig = `RIG-${holeId + 1}`;
      const driller = DRILLERS[int(r, 0, DRILLERS.length - 1)];
      const doc = emit(
        `docs/shifts/${h.name}-${no}.csv`,
        csv([
          ["hole", "date", "shift", "from_m", "to_m", "rig", "driller"],
          [h.name, iso, shiftNo, from / 100, to / 100, rig, driller],
        ]),
      );
      items.push({
        id: `shift-${h.name}-${no}`,
        role: "contractor",
        action: "recordShifts",
        phase: live ? "live" : "seed",
        ...(live ? { group: "dh06-final-shifts" } : {}),
        title: `${h.name} · ээлжийн тайлан · ${iso} ${shiftNo === 1 ? "өдөр" : "шөнө"}`,
        ...doc,
        args: { holeId, date: num, shiftNo, fromCm: from, toCm: to },
      });
      from = to;
    });
  });
  return items;
}
