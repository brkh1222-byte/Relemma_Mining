"use client";
import { useState } from "react";
import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { RoleName } from "@/config/env";
import { useAttempt } from "@/hooks/useAttempt";
import { ATTEMPTS_BY_ROLE, ATTEMPT_UI, mnAttempts } from "@/lib/mn-attempts";
import { errorMn } from "@/lib/mn-errors";

export function AttemptsPanel({ role }: { role: RoleName }) {
  const [open, setOpen] = useState(false);
  const { run, running, result, failure } = useAttempt();
  const ids = ATTEMPTS_BY_ROLE[role] ?? [];
  return (
    <Card>
      <button onClick={() => setOpen(!open)} className="text-xl font-semibold text-[#0f2342]">
        {open ? "▾" : "▸"} {mnAttempts.title}
      </button>
      {open && (
        <div className="mt-3 space-y-3">
          {ids.length === 0 && <p className="text-slate-600">{mnAttempts.none}</p>}
          {ids.map((id) => (
            <Button key={id} kind="ghost" disabled={!!running} onClick={() => run(id)} className="mr-3">
              {running === id ? mnAttempts.running : ATTEMPT_UI[id].label}
            </Button>
          ))}
          {failure && <Banner tone="red">{failure}</Banner>}
          {result && ids.includes(result.id) && (
            result.refused ? (
              <Banner tone="red">
                <div className="font-semibold">
                  {mnAttempts.banner}:{" "}
                  {result.error === result.expected ? ATTEMPT_UI[result.id].message : errorMn(result.error ?? "")}
                </div>
                <div className="mt-1 text-sm">{mnAttempts.footer(result.contract)}</div>
              </Banner>
            ) : (
              <Banner tone="neutral">{mnAttempts.allowed}</Banner>
            )
          )}
        </div>
      )}
    </Card>
  );
}
