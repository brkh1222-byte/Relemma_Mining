const TONES = {
  amber: "bg-amber-100 text-amber-900 border-amber-500",
  blue: "bg-blue-100 text-blue-900 border-blue-500",
  teal: "bg-teal-100 text-teal-900 border-teal-600",
  navy: "bg-[#0f2342] text-white border-[#0f2342]",
  red: "bg-red-100 text-red-900 border-red-600",
};

export type Tone = keyof typeof TONES;

export function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-block rounded-full border px-4 py-1 text-base font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  );
}
