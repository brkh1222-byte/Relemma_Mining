import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { pill } from "@/lib/derive";
import { tokens } from "@/lib/format";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";

export function DeskHeader({ s }: { s: LedgerState }) {
  const p = pill(s);
  return (
    <Card className="flex flex-wrap items-center gap-x-8 gap-y-2">
      <div>
        <div className="text-2xl font-bold text-[#0f2342]">{mnDesk.licence(s.summary.licenceNo)}</div>
        <div className="text-lg text-slate-600">{mnDesk.tranche}</div>
      </div>
      <div className="text-xl font-semibold">{mnDesk.amount(tokens(s.summary.amount))}</div>
      <div className="ml-auto"><Pill tone={p.tone}>{p.text}</Pill></div>
    </Card>
  );
}
