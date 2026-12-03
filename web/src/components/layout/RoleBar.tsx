"use client";
import { useRouter } from "next/navigation";
import { useRole } from "@/hooks/useRole";
import { useSummary } from "@/hooks/useSummary";
import { addrUrl, shortAddr } from "@/lib/format";
import { ROLE_LABEL, mn } from "@/lib/mn";
import { ROLE_ORDER, ROLE_STYLE } from "@/lib/roles";
import { ExtLink } from "@/components/ui/ExtLink";
import type { RoleName } from "@/config/env";

export function RoleBar() {
  const [role, setRole] = useRole();
  const { data } = useSummary();
  const router = useRouter();
  const pick = (r: RoleName) => {
    setRole(r);
    router.push(r === "investor" ? "/" : "/workspace");
  };
  const addr = data?.addresses.roles[role];
  return (
    <header className={`${ROLE_STYLE[role].bg} text-white transition-colors duration-300`}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-6 py-3">
        <nav className="flex flex-wrap gap-2">
          {ROLE_ORDER.map((r) => (
            <button
              key={r}
              onClick={() => pick(r)}
              className={`rounded-full border-2 px-4 py-1 text-base font-medium ${
                r === role ? "border-white bg-white/25" : "border-white/40 hover:bg-white/10"
              }`}
            >
              {ROLE_LABEL[r]}
            </button>
          ))}
        </nav>
        <span className="ml-2 text-lg font-semibold">
          {mn.now}: {ROLE_LABEL[role]}{addr ? ` · ${shortAddr(addr)}` : ""}
        </span>
        <div className="ml-auto flex items-center gap-3 text-base">
          <span className="rounded bg-white/20 px-3 py-1">{data?.chain.label ?? "…"}</span>
          {data && (
            <span className="rounded bg-white/90 px-3 py-1">
              <ExtLink href={addrUrl(data.chain.explorer, data.addresses.ledger)}>
                {mn.contract} {shortAddr(data.addresses.ledger)}
              </ExtLink>
            </span>
          )}
          <span className="rounded bg-amber-400 px-3 py-1 font-bold text-[#0f2342]">{mn.fictional}</span>
        </div>
      </div>
    </header>
  );
}
