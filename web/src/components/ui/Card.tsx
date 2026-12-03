export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </section>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-xl font-semibold text-[#0f2342]">{children}</h2>;
}
