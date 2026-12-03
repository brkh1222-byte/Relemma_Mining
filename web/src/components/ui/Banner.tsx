const TONES = {
  red: "border-red-600 bg-red-50 text-red-900",
  neutral: "border-slate-400 bg-slate-50 text-slate-800",
  teal: "border-teal-600 bg-teal-50 text-teal-900",
};

export function Banner({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  return <div role="alert" className={`rounded-lg border-l-8 px-4 py-3 text-lg ${TONES[tone]}`}>{children}</div>;
}
