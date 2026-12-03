import { Card, H2 } from "@/components/ui/Card";
import { RoleDot } from "@/components/ui/RoleDot";
import type { RoleName } from "@/config/env";
import { discrepancies } from "@/lib/derive";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export function DiscrepancyPanel({ s, onJump }: { s: LedgerState; onJump: (row: number) => void }) {
  const items = discrepancies(s);
  return (
    <Card>
      <H2>{mnDesk.discrepancies}</H2>
      {items.length === 0 && <p className="text-lg text-teal-700">{mnDesk.noDiscrepancy}</p>}
      <ul className="space-y-2">
        {items.map((d, i) => (
          <li
            key={i}
            className={`flex items-center gap-3 rounded-lg border-l-8 px-3 py-2 text-lg ${
              d.tone === "amber" ? "border-amber-500 bg-amber-50" : "border-teal-600 bg-teal-50"
            }`}
          >
            <button className="flex-1 text-left underline-offset-2 hover:underline" onClick={() => onJump(d.row)}>
              {d.text}
            </button>
            <span className="text-base text-slate-600">{mnDesk.responsible}: <RoleDot role={d.who as RoleName} /></span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
