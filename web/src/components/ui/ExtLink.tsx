export function ExtLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return <span className="text-slate-500">{children}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-teal-700 underline underline-offset-2">
      {children}
    </a>
  );
}
