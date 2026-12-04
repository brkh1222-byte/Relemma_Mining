import type { DrillPlan } from "@/hooks/useDrill";
import { metres, shortHash } from "@/lib/format";
import { mnInput } from "@/lib/mn-input";

/** File vs chain, per hole. New metres are highlighted. */
export function DrillPreview({ plan, signedCm, requiredCm }: { plan: DrillPlan; signedCm: number; requiredCm: number }) {
  const rows = plan.plan.filter((p) => p.fileCm > 0);
  const add = rows.reduce((a, p) => a + p.newCm, 0);
  const after = signedCm + add;
  return (
    <div className="space-y-4">
      <table className="w-full text-left text-lg">
        <thead className="border-b-2 border-slate-300 text-slate-600">
          <tr><th className="py-2">{mnInput.hole}</th><th>{mnInput.onChain}</th><th>{mnInput.inFile}</th><th>{mnInput.newM}</th></tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.holeId} className={`border-b border-slate-100 ${p.newCm > 0 ? "bg-amber-50 font-semibold" : ""}`}>
              <td className="py-2">{p.name}</td>
              <td>{metres(p.onChainCm)} м</td>
              <td>{metres(p.fileCm)} м</td>
              <td className={p.newCm > 0 ? "text-amber-700" : "text-slate-400"}>{p.newCm > 0 ? `+${metres(p.newCm)} м` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-wrap items-baseline gap-3 rounded-lg bg-slate-50 px-4 py-3 text-xl">
        <span>{mnInput.total}:</span>
        <b>{metres(signedCm)} м</b>
        {add > 0 && <><span>→</span><b className={after >= requiredCm ? "text-teal-700" : "text-amber-700"}>{metres(after)} м</b></>}
        <span className="text-slate-500">({mnInput.required} {metres(requiredCm)} м)</span>
      </div>
      <p className="font-mono text-sm text-slate-500">{mnInput.fingerprint}: {shortHash(plan.docHash)}</p>
    </div>
  );
}
