"use client";
import { RoleDot } from "@/components/ui/RoleDot";
import { useChangeKey } from "@/hooks/useChangeKey";
import type { RoleName } from "@/config/env";

interface Props {
  id: string; label: string; value: string; met: boolean; role: RoleName;
  open: boolean; onToggle: () => void; children: React.ReactNode;
}

export function ConditionRow({ id, label, value, met, role, open, onToggle, children }: Props) {
  const key = useChangeKey(met);
  return (
    <li id={id} className="border-b border-slate-200 last:border-0">
      <button
        key={key}
        onClick={onToggle}
        className={`${key ? "flash" : ""} flex w-full items-center gap-4 px-2 py-3 text-left`}
        aria-expanded={open}
      >
        <span className={`text-2xl font-bold ${met ? "text-teal-600" : "text-amber-600"}`}>
          {met ? "✓" : "✗"}
        </span>
        <span className="flex-1 text-lg">{label}</span>
        <span className={`text-lg font-semibold ${met ? "text-teal-700" : "text-amber-700"}`}>{value}</span>
        <RoleDot role={role} />
        <span className="w-4 text-slate-500">{open ? "▾" : "▸"}</span>
      </button>
      {open && <div className="pb-4 pl-10 pr-2">{children}</div>}
    </li>
  );
}
