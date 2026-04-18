// Aspect ratio selector button
export default function RatioBtn({ label, sub, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center justify-center py-3 rounded-2xl border text-xs font-bold transition-all duration-200
        ${active
          ? 'bg-violet-500/20 border-violet-400/60 text-violet-200 shadow-[0_0_16px_rgba(139,92,246,0.2)]'
          : 'bg-white/[0.03] border-white/10 text-white/40 hover:bg-white/[0.07] hover:text-white/60'
        }`}
    >
      <span className="text-sm">{label}</span>
      <span className="text-[10px] font-normal mt-0.5 opacity-70">{sub}</span>
    </button>
  );
}
