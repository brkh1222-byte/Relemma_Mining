"use client";
import { Card } from "@/components/ui/Card";
import { useJournal } from "@/hooks/useJournal";
import { useNow } from "@/hooks/useNow";
import { duration, impact } from "@/lib/impact";
import { mnImpact } from "@/lib/mn-impact";
import type { LedgerState } from "@/types/state";

export function ImpactStrip({ s }: { s: LedgerState }) {
  const { data: journal } = useJournal();
  const now = useNow();
  if (!journal) return null;
  const i = impact(s, journal, now);
  const cells = [
    [mnImpact.time, i.seconds ? duration(i.seconds) : "—", mnImpact.timeBase],
    [mnImpact.gaps, String(i.discrepancies), mnImpact.gapsBase],
    [mnImpact.docs, String(i.documents), mnImpact.docsBase],
  ];
  return (
    <Card>
      <div className="grid grid-cols-3 gap-4">
        {cells.map(([label, value, base]) => (
          <div key={label}>
            <div className="text-base text-slate-600">{label}</div>
            <div className="text-3xl font-bold text-teal-700">{value}</div>
            <div className="text-sm text-slate-500">{base}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
