export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/50 p-8" onClick={onClose}>
      <div
        className="w-full max-w-3xl rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={title}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-[#0f2342]">{title}</h2>
          <button onClick={onClose} className="text-3xl leading-none text-slate-500" aria-label="close">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
