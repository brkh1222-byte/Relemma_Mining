"use client";
import { Card, H2 } from "@/components/ui/Card";
import type { RoleName } from "@/config/env";
import { rowValues } from "@/lib/derive";
import { mnDesk } from "@/lib/mn-desk";
import type { LedgerState } from "@/types/state";
import { ConditionRow } from "./ConditionRow";
import { EvidenceAct } from "./EvidenceAct";
import { EvidenceBatches } from "./EvidenceBatches";
import { EvidenceMetres } from "./EvidenceMetres";
import { EvidenceQc } from "./EvidenceQc";

interface Props {
  s: LedgerState; onVersions: (batchId: number) => void;
  open: number | null; setOpen: (i: number | null) => void;
}

export function ChecklistPanel({ s, onVersions, open, setOpen }: Props) {
  const rows = rowValues(s);
  const evidence = [
    <EvidenceMetres key={0} s={s} />,
    <EvidenceBatches key={1} s={s} mode="received" />,
    <EvidenceBatches key={2} s={s} mode="assayed" />,
    <EvidenceQc key={3} s={s} onVersions={onVersions} />,
    <EvidenceAct key={4} s={s} />,
  ];
  return (
    <Card>
      <H2>Нөхцөлийн жагсаалт</H2>
      <ul>
        {rows.map((r, i) => (
          <ConditionRow
            key={i} id={`row-${i}`} label={mnDesk.rows[i]} value={r.value} met={r.met} role={r.role as RoleName}
            open={open === i} onToggle={() => setOpen(open === i ? null : i)}
          >
            {evidence[i]}
          </ConditionRow>
        ))}
      </ul>
    </Card>
  );
}
