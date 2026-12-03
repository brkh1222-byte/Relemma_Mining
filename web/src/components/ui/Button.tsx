import type { ButtonHTMLAttributes } from "react";

const KIND = {
  primary: "bg-[#0f2342] text-white hover:bg-[#1b3a6b] disabled:bg-slate-300 disabled:text-slate-500",
  teal: "bg-teal-700 text-white hover:bg-teal-800 disabled:bg-slate-300 disabled:text-slate-500",
  ghost: "border border-slate-400 bg-white text-[#0f2342] hover:bg-slate-50 disabled:text-slate-400",
};

export function Button({ kind = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: keyof typeof KIND }) {
  return (
    <button
      {...p}
      className={`rounded-lg px-5 py-3 text-lg font-semibold transition-colors disabled:cursor-not-allowed ${KIND[kind]} ${className}`}
    />
  );
}
