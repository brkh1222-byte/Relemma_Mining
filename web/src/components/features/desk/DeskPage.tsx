"use client";
import { useState } from "react";
import { useSummary } from "@/hooks/useSummary";
import { mn } from "@/lib/mn";
import { ImpactStrip } from "./ImpactStrip";
import { QrButton } from "./QrButton";
import { ChecklistPanel } from "./ChecklistPanel";
import { DecisionBlock } from "./DecisionBlock";
import { DeskHeader } from "./DeskHeader";
import { DiscrepancyPanel } from "./DiscrepancyPanel";
import { VersionHistory } from "./VersionHistory";

export function DeskPage() {
  const { data, error } = useSummary();
  const [versions, setVersions] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const jump = (row: number) => {
    setOpen(row);
    setTimeout(() => document.getElementById(`row-${row}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };
  if (error) return <p className="text-lg text-red-700">{mn.loadError}</p>;
  if (!data) return <p className="text-lg">{mn.loading}</p>;
  return (
    <div className="space-y-5">
      <DeskHeader s={data} />
      <ChecklistPanel s={data} onVersions={setVersions} open={open} setOpen={setOpen} />
      <DiscrepancyPanel s={data} onJump={jump} />
      <DecisionBlock s={data} />
      <ImpactStrip s={data} />
      <QrButton />
      {versions !== null && <VersionHistory s={data} batchId={versions} onClose={() => setVersions(null)} />}
    </div>
  );
}
