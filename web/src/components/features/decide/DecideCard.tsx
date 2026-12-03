"use client";
import { useSearchParams } from "next/navigation";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { ExtLink } from "@/components/ui/ExtLink";
import { useSummary } from "@/hooks/useSummary";
import { useTx } from "@/hooks/useTx";
import { tokens, txUrl } from "@/lib/format";
import { mn } from "@/lib/mn";
import { errorMn } from "@/lib/mn-errors";
import { mnDesk } from "@/lib/mn-desk";
import { mnDecide } from "@/lib/mn-pages";

/** The judge's phone page: one card, one big button. */
export function DecideCard() {
  const k = useSearchParams().get("k") ?? "";
  const { data: s } = useSummary();
  const tx = useTx("investor");
  if (!s) return <p className="p-6 text-lg">{mn.loading}</p>;
  const flags = Object.values(s.conditions);
  const ready = s.summary.status === 2;
  const funded = s.summary.status === 3;
  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <div className="rounded-2xl bg-white p-5 shadow">
        <div className="text-lg font-semibold text-[#0f2342]">{mnDecide.you}</div>
        <div className="text-base text-slate-600">{mnDesk.licence(s.summary.licenceNo)}</div>
        <div className="mb-4 text-2xl font-bold">₮{tokens(s.summary.amount)}</div>
        <ul className="mb-5 space-y-2">
          {mnDecide.conds.map((c, i) => (
            <li key={c} className="flex items-center gap-3 text-xl">
              <span className={flags[i] ? "text-teal-600" : "text-amber-600"}>{flags[i] ? "✓" : "✗"}</span>{c}
            </li>
          ))}
        </ul>
        {funded ? (
          <Banner tone="teal">
            {mnDecide.done(tokens(s.summary.amount))}
            {tx.result && <div><ExtLink href={txUrl(s.chain.explorer, tx.result.hash)}>{tx.result.hash.slice(0, 16)}…</ExtLink></div>}
          </Banner>
        ) : (
          <Button kind="teal" className="w-full py-5 text-xl" disabled={!ready || tx.pending}
            onClick={() => tx.send({ action: "approveFunding", k })}>
            {tx.pending ? mn.signing : ready ? mnDesk.approve : mnDecide.notReady}
          </Button>
        )}
        {tx.error && (
          <div className="mt-3">
            <Banner tone="red">{tx.error.code === "BadToken" ? mnDecide.badLink : errorMn(tx.error.code)}</Banner>
          </div>
        )}
      </div>
    </div>
  );
}
