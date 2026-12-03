import { Card, H2 } from "@/components/ui/Card";
import { RoleDot } from "@/components/ui/RoleDot";
import type { RoleName } from "@/config/env";
import { shortAddr } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/mn";
import { ROLE_ORDER } from "@/lib/roles";
import { mnRecord } from "@/lib/mn-pages";
import type { JournalEntry, LedgerState } from "@/types/state";

export function RecordSigners({ s, journal }: { s: LedgerState; journal: JournalEntry[] }) {
  const count = (a: string) => journal.filter((e) => e.actor.toLowerCase() === a.toLowerCase()).length;
  return (
    <Card>
      <H2>{mnRecord.signers}</H2>
      <ul className="space-y-1 text-lg">
        {ROLE_ORDER.map((r: RoleName) => (
          <li key={r} className="flex items-center gap-3">
            <RoleDot role={r} /> <span className="flex-1">{ROLE_LABEL[r]}</span>
            <span className="font-mono text-base">{shortAddr(s.addresses.roles[r])}</span>
            <span className="w-32 text-right">{count(s.addresses.roles[r])} {mnRecord.records}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
