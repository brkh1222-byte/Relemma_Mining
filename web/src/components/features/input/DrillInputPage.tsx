"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useDrill } from "@/hooks/useDrill";
import { useRole } from "@/hooks/useRole";
import { useSummary } from "@/hooks/useSummary";
import { errorMn } from "@/lib/mn-errors";
import { metres } from "@/lib/format";
import { mnInput } from "@/lib/mn-input";
import { DrillPreview } from "./DrillPreview";

export function DrillInputPage() {
  const d = useDrill();
  const { data: s } = useSummary();
  const [, setRole] = useRole();
  const router = useRouter();
  const [over, setOver] = useState(false);
  useEffect(() => setRole("contractor"), [setRole]); // the driller enters the data
  if (!s) return null;
  const t = metres(s.summary.totalSignedCm), r = metres(s.summary.requiredCm);
  const nothingNew = d.plan && d.plan.plan.every((p) => p.newCm === 0);
  const pick = (f?: File) => f && d.choose(f);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-[#0f2342]">{mnInput.title}</h1>
      <p className="text-lg text-slate-600">{mnInput.who}</p>
      {(d.phase === "idle" || d.phase === "reading") && (
        <label
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-4 border-dashed px-6 py-16 text-center ${over ? "border-teal-600 bg-teal-50" : "border-slate-300 bg-white"}`}
        >
          <span className="text-5xl">⛏</span>
          <span className="text-2xl font-semibold text-[#0f2342]">{d.phase === "reading" ? mnInput.reading : mnInput.drop}</span>
          <span className="text-slate-500">{mnInput.formats}</span>
          <input type="file" accept=".xlsx,.csv" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      )}
      {d.plan && d.file && (d.phase === "preview" || d.phase === "signing" || d.phase === "error") && (
        <Card>
          <p className="mb-3 text-lg">{mnInput.file}: <b>{d.file.name}</b> · {mnInput.holesInFile(d.plan.fileHoles)}</p>
          <DrillPreview plan={d.plan} signedCm={s.summary.totalSignedCm} requiredCm={s.summary.requiredCm} />
          {d.phase === "preview" && !nothingNew && (
            <Button kind="teal" className="mt-4 w-full py-4 text-xl" onClick={d.sign}>{mnInput.sign}</Button>
          )}
          {d.phase === "preview" && nothingNew && <div className="mt-4"><Banner tone="neutral">{mnInput.nothingNew}</Banner></div>}
          {d.phase === "signing" && <p className="mt-4 text-xl font-semibold text-teal-800">{mnInput.signing}</p>}
        </Card>
      )}
      {(d.phase === "act" || d.phase === "done") && (
        <div className="space-y-3">
          <p className="text-lg">{mnInput.file}: <b>{d.file?.name}</b></p>
          <Banner tone="teal">{mnInput.recorded(d.shifts)}</Banner>
          <Banner tone={s.conditions.metres ? "teal" : "neutral"}>
            {s.conditions.metres ? mnInput.metresMet(t, r) : mnInput.metresShort(t, r)}
          </Banner>
          {d.phase === "act" && <p className="text-xl font-semibold text-teal-800">{mnInput.actSigning}</p>}
          {d.actSigned && <Banner tone="teal">{mnInput.actSigned}</Banner>}
        </div>
      )}
      {d.phase === "done" && s.summary.status === 2 && (
        <Card className="border-4 border-teal-600 text-center">
          <p className="text-5xl font-black tracking-wide text-teal-700">✓ {mnInput.approved}</p>
          <p className="mt-2 text-xl text-slate-700">{mnInput.approvedSub}</p>
          <Button kind="primary" className="mt-5 w-full py-4 text-xl" onClick={() => { setRole("investor"); router.push("/"); }}>
            {mnInput.toInvestor}
          </Button>
        </Card>
      )}
      {d.phase === "error" && d.error && (
        <Banner tone="red"><b>{mnInput.refused}:</b> {errorMn(d.error.code)} <span className="text-sm opacity-70">({d.error.message})</span></Banner>
      )}
      {(d.phase === "done" || d.phase === "error" || nothingNew) && <Button kind="ghost" onClick={d.reset}>{mnInput.again}</Button>}
    </div>
  );
}
