"use client";
import Link from "next/link";
import { useState } from "react";
import { ChecklistPanel } from "@/components/features/desk/ChecklistPanel";
import { AttemptsPanel } from "@/components/features/attempts/AttemptsPanel";
import { Card } from "@/components/ui/Card";
import { useManifest } from "@/hooks/useManifest";
import { useRole } from "@/hooks/useRole";
import { useSummary } from "@/hooks/useSummary";
import { canAccept, cards, isRecorded } from "@/lib/inbox";
import { ROLE_LABEL, mn } from "@/lib/mn";
import { mnInput } from "@/lib/mn-input";
import { ItemCard } from "./ItemCard";
import { RecordedList } from "./RecordedList";

export function WorkspacePage() {
  const [role] = useRole();
  const [open, setOpen] = useState<number | null>(null);
  const { data: s, error } = useSummary();
  const { data: m } = useManifest();
  if (error) return <p className="text-lg text-red-700">{mn.loadError}</p>;
  if (!s || !m) return <p className="text-lg">{mn.loading}</p>;
  const mine = m.items.filter((i) => i.role === role);
  const waiting = mine.filter((i) => i.phase === "live" && !isRecorded(i, s));
  const done = mine.filter((i) => isRecorded(i, s));
  const isAct = (id: string) => id === "acceptance";
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-[#0f2342]">{mn.workspaceOf(ROLE_LABEL[role])}</h1>
      {role === "contractor" && (
        <Link href="/input" className="block rounded-xl border-2 border-orange-500 bg-orange-50 px-5 py-4 text-xl font-semibold text-orange-900 hover:bg-orange-100">
          ⛏ {mnInput.title} →
        </Link>
      )}
      {role === "qp" && waiting.length > 0 && <ChecklistPanel s={s} onVersions={() => {}} open={open} setOpen={setOpen} />}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{mn.waiting}</h2>
        {waiting.length === 0 && <Card><p className="text-lg text-slate-600">{mn.nothingWaiting}</p></Card>}
        {cards(waiting).map((g) => (
          <ItemCard
            key={g[0].id} items={g} s={s} role={role}
            blocked={isAct(g[0].id) && !canAccept(s) ? mn.actBlocked : undefined}
          />
        ))}
      </section>
      {done.length > 0 && <RecordedList items={done} s={s} />}
      <AttemptsPanel role={role} />
    </div>
  );
}
