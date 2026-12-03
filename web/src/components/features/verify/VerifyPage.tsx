"use client";
import { useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Card } from "@/components/ui/Card";
import { useJournal } from "@/hooks/useJournal";
import { useSummary } from "@/hooks/useSummary";
import { dateTime, shortAddr } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/mn";
import { KIND_MN, mnVerify } from "@/lib/mn-verify";
import { hashBytes, sameHash } from "@/lib/verify";
import type { JournalEntry } from "@/types/state";

export function VerifyPage() {
  const { data: journal } = useJournal();
  const { data: s } = useSummary();
  const [hash, setHash] = useState<string | null>(null);
  const [match, setMatch] = useState<JournalEntry | null>(null);

  async function onFile(f: File | undefined) {
    if (!f || !journal) return;
    const h = hashBytes(await f.arrayBuffer());
    setHash(h);
    setMatch(journal.find((e) => sameHash(e.docHash, h)) ?? null);
  }
  const role = match && s ? Object.entries(s.addresses.roles).find(([, a]) => a.toLowerCase() === match.actor.toLowerCase())?.[0] : null;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-[#0f2342]">{mnVerify.title}</h1>
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}
        className="flex h-56 cursor-pointer items-center justify-center rounded-xl border-4 border-dashed border-slate-400 bg-white text-xl text-slate-600"
      >
        {mnVerify.drop}
        <input type="file" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {hash && !match && <Banner tone="red">{mnVerify.noMatch}</Banner>}
      {match && (
        <Card className="space-y-1 border-teal-600">
          <div className="text-xl font-semibold text-teal-700">{mnVerify.match}</div>
          <div>{KIND_MN[match.kind]} · #{match.refA}</div>
          <div>{mnVerify.signer}: {role ? ROLE_LABEL[role as keyof typeof ROLE_LABEL] : ""} · {shortAddr(match.actor)}</div>
          <div>{mnVerify.time}: {dateTime(match.time)}</div>
        </Card>
      )}
      {hash && <p className="font-mono text-sm text-slate-500">{mnVerify.hash}: {hash}</p>}
    </div>
  );
}
