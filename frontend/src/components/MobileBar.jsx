import { IconGrid, IconMusic, IconText, IconDownload } from './ui/Icons';

const TOOLS = [
  { id: 'format', label: 'Format',    icon: <IconGrid />  },
  { id: 'audio',  label: 'Audio',     icon: <IconMusic /> },
  { id: 'text',   label: 'Voiceover', icon: <IconText />  },
];

export default function MobileBar({ step, selectedTrack, loading, activePanel, setActivePanel, onRender, onReset, previewSrc }) {
  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-50">
      <div className="mx-4 mb-4 rounded-3xl border border-white/[0.10] bg-[#0f1014]/80 backdrop-blur-2xl p-4 shadow-[0_-8px_40px_rgba(0,0,0,0.5)]">

        {/* Track info row */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-300 flex-shrink-0">
            <IconMusic />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{selectedTrack?.title || 'Select a track'}</p>
            <p className="text-[11px] text-white/35">{selectedTrack?.bpm || '--'} BPM</p>
          </div>

          {step === 2 && (
            <button
              onClick={onRender}
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-violet-500 text-white font-bold text-sm shadow-[0_0_16px_rgba(139,92,246,0.3)] disabled:opacity-50"
            >
              {loading ? '…' : 'Render'}
            </button>
          )}

          {step === 3 && previewSrc && (
            <a
              href={previewSrc}
              download="reel.mp4"
              className="px-5 py-2 rounded-xl bg-violet-500 text-white font-bold text-sm flex items-center gap-1.5"
            >
              <IconDownload /> Save
            </a>
          )}
        </div>

        {/* Tool grid */}
        <div className="grid grid-cols-4 gap-2">
          {TOOLS.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setActivePanel(id)}
              className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border text-xs font-semibold transition-all
                ${activePanel === id
                  ? 'border-violet-400/40 bg-violet-500/15 text-violet-300'
                  : 'border-white/[0.08] bg-white/[0.03] text-white/40 hover:bg-white/[0.06]'
                }`}
            >
              {icon}{label}
            </button>
          ))}

          {/* New reel button */}
          <button
            onClick={onReset}
            className="flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] text-white/40 text-xs font-semibold hover:bg-white/[0.06] transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 1 0 .49-3.33"/>
            </svg>
            New
          </button>
        </div>

      </div>
    </div>
  );
}
