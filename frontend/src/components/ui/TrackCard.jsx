import { IconMusic, IconCheck } from './Icons';

// Music track selection card
export default function TrackCard({ track, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3.5 rounded-2xl border transition-all duration-200 flex items-center gap-3
        ${active
          ? 'bg-violet-500/15 border-violet-400/50 shadow-[0_0_12px_rgba(139,92,246,0.15)]'
          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
        }`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
        ${active ? 'bg-violet-500/30 text-violet-300' : 'bg-white/5 text-white/30'}`}>
        <IconMusic />
      </div>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${active ? 'text-white' : 'text-white/60'}`}>
          {track.title}
        </p>
        <p className="text-[11px] text-white/30 truncate">
          {track.artist} · {track.bpm} BPM
        </p>
      </div>

      {active && (
        <div className="w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center text-white flex-shrink-0">
          <IconCheck />
        </div>
      )}
    </button>
  );
}
