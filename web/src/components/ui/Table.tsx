export const Table = ({ children }: { children: React.ReactNode }) => (
  <table className="w-full border-collapse text-left text-base">{children}</table>
);

export const Th = ({ children }: { children?: React.ReactNode }) => (
  <th className="border-b border-slate-300 px-2 py-1 font-semibold text-slate-600">{children}</th>
);

export const Td = ({ children, className = "" }: { children?: React.ReactNode; className?: string }) => (
  <td className={`border-b border-slate-100 px-2 py-1 ${className}`}>{children}</td>
);
