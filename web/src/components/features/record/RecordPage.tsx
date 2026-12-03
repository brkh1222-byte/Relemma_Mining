"use client";
import { useJournal } from "@/hooks/useJournal";
import { useManifest } from "@/hooks/useManifest";
import { useSummary } from "@/hooks/useSummary";
import { metres } from "@/lib/format";
import { mn } from "@/lib/mn";
import { mnRecord } from "@/lib/mn-pages";
import { RecordFooter } from "./RecordFooter";
import { RecordHoles } from "./RecordHoles";
import { RecordSigners } from "./RecordSigners";

/** Public, read-only verified work record (spec 10.11). No role bar. */
export function RecordPage() {
  const { data: s } = useSummary();
  const { data: journal } = useJournal();
  const { data: manifest } = useManifest();
  if (!s || !journal || !manifest) return <p className="p-8 text-lg">{mn.loading}</p>;
  if (s.summary.status !== 3)
    return <p className="p-8 text-3xl font-bold text-amber-700">{mnRecord.notVerified}</p>;
  const versions = s.certs.reduce((n, c) => n + c.length, 0);
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-8">
      <div className="rounded-xl border-4 border-teal-700 bg-white p-6">
        <h1 className="text-3xl font-bold text-[#0f2342]">{mnRecord.title}</h1>
        <p className="text-xl text-slate-700">{mnRecord.sub(s.summary.licenceNo)}</p>
        <p className="mt-3 text-xl font-semibold text-teal-700">
          {mnRecord.totals(s.holes.length, metres(s.summary.totalSignedCm), s.summary.samplesDispatched,
            s.batches.length, versions, versions - s.batches.length)}
        </p>
        <p className="mt-2 text-slate-600">{mnRecord.note}</p>
      </div>
      <RecordSigners s={s} journal={journal} />
      <RecordHoles s={s} journal={journal} manifest={manifest} />
      <RecordFooter s={s} />
    </div>
  );
}
