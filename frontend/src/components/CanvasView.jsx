import MoodChip from './ui/MoodChip';
import BeatVisualizer from './ui/BeatVisualizer';
import { IconDownload } from './ui/Icons';

const ACCENT_CYCLE = ['violet', 'sky', 'rose', 'amber'];

// ── Canvas Overlay effects (pure CSS) ─────────────────────────────────────────
function CanvasOverlay({ type }) {
  if (!type || type === 'none') return null;

  if (type === 'particles') {
    return (
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {Array.from({ length: 22 }).map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white"
            style={{
              width:  `${Math.random() * 3 + 1.5}px`,
              height: `${Math.random() * 3 + 1.5}px`,
              left:   `${Math.random() * 100}%`,
              top:    `${Math.random() * 100}%`,
              opacity: Math.random() * 0.4 + 0.1,
              animation: `particleFloat ${Math.random() * 8 + 8}s linear ${-Math.random() * 10}s infinite`,
            }}
          />
        ))}
      </div>
    );
  }

  if (type === 'spotlight') {
    return (
      <div className="absolute inset-0 pointer-events-none z-10"
        style={{ background: 'radial-gradient(circle at 50% 45%, transparent 20%, rgba(0,0,0,0.85) 75%)' }}
      />
    );
  }

  if (type === 'grain') {
    return (
      <div className="absolute inset-0 pointer-events-none z-10 opacity-[0.18]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '180px 180px',
        }}
      />
    );
  }

  return null;
}

// ── Image ordering arrow button ────────────────────────────────────────────────
function OrderBtn({ disabled, label, onClick }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      title={label}
      className="w-5 h-5 rounded-md flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
    >
      {label === 'up'
        ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="18 15 12 9 6 15"/></svg>
        : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="6 9 12 15 18 9"/></svg>
      }
    </button>
  );
}

export default function CanvasView({
  step, mediaPreviews, previewSrc, moodTags,
  aspectRatio, sticker, selectedTrack, loading,
  canvasOverlay, onRender, onReset,
  onMoveMedia,
  onEditFrame,   // (index) → open SceneEditor for that frame
}) {
  const currentSrc = step === 3 && previewSrc ? previewSrc : mediaPreviews[0]?.url;
  const isRendered = step === 3;
  const isVideoSrc = isRendered || mediaPreviews[0]?.type?.startsWith('video/');

  const canvasClass = {
    '9:16':  'w-52 aspect-[9/16]',
    '1:1':   'w-72 h-72',
    '16:9':  'w-full max-w-[540px] aspect-video',
  }[aspectRatio] ?? 'w-52 aspect-[9/16]';

  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-5 p-4 overflow-hidden">

      {/* Mood chips */}
      <div className="flex gap-2 flex-wrap justify-center">
        {moodTags.slice(0, 4).map((tag, i) => (
          <MoodChip key={tag} label={tag} accent={ACCENT_CYCLE[i % 4]} />
        ))}
      </div>

      {/* Canvas */}
      <div
        className={`relative rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.6)] bg-[#0f1014] flex-shrink-0 ${canvasClass}`}
        style={{ maxHeight: 'calc(100vh - 300px)' }}
      >
        {currentSrc ? (
          isVideoSrc
            ? <video src={currentSrc} autoPlay loop controls={isRendered} muted={!isRendered} className="w-full h-full object-cover" />
            : <img src={currentSrc} className="w-full h-full object-cover" alt="preview" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/10 text-sm">No preview</div>
        )}

        {/* Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 pointer-events-none z-0" />

        {/* Canvas Overlay (particles / spotlight / grain) */}
        <CanvasOverlay type={canvasOverlay} />

        {/* Sticker */}
        {sticker && sticker !== 'None' && (
          <div className="absolute top-4 right-4 text-4xl drop-shadow-lg pointer-events-none select-none z-20">{sticker}</div>
        )}

        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-30">
            <div className="flex flex-col items-center gap-4">
              {/* Animated ring */}
              <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-white/10" />
                <div className="absolute inset-0 rounded-full border-4 border-violet-500 border-t-transparent animate-spin" />
              </div>
              <p className="text-white/70 text-sm font-medium">Rendering reel…</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Reorderable + editable thumbnail strip ────────────────────── */}
      {mediaPreviews.length > 0 && step === 2 && (
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
          {mediaPreviews.map((p, i) => (
            <div key={i} className="flex-shrink-0 flex flex-col items-center gap-1 group">
              {/* Thumbnail with edit overlay */}
              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10 group-hover:border-violet-400/40 transition-colors">
                {p.type.startsWith('image/')
                  ? <img src={p.url} className="w-full h-full object-cover" alt="" />
                  : <video src={p.url} className="w-full h-full object-cover" />
                }
                {/* Edit button overlay */}
                {onEditFrame && (
                  <button
                    onClick={() => onEditFrame(i)}
                    title="Edit scene"
                    className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                )}
              </div>
              {/* Up / Down ordering */}
              <div className="flex gap-0.5">
                <OrderBtn disabled={i === 0} label="up" onClick={() => onMoveMedia(i, -1)} />
                <OrderBtn disabled={i === mediaPreviews.length - 1} label="down" onClick={() => onMoveMedia(i, 1)} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Beat strip + Render (step 2) */}
      {step === 2 && (
        <div className="flex items-center gap-3 w-full max-w-md">
          <div className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-2xl px-4 py-3">
            <div className="text-[10px] text-white/25 font-bold tracking-widest mb-2">
              BEAT SYNC · {selectedTrack?.bpm || 120} BPM
            </div>
            <BeatVisualizer bpm={selectedTrack?.bpm || 120} />
          </div>
          <button onClick={onRender} disabled={loading}
            className="h-[72px] px-6 rounded-2xl font-bold text-sm tracking-wide transition-all duration-200 flex-shrink-0
              bg-gradient-to-r from-violet-500 to-violet-600 hover:from-violet-400 hover:to-violet-500 text-white
              shadow-[0_0_24px_rgba(139,92,246,0.35)] hover:shadow-[0_0_36px_rgba(139,92,246,0.5)]
              disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Working…' : 'Render →'}
          </button>
        </div>
      )}

      {/* Download + New reel (step 3) */}
      {step === 3 && (
        <div className="flex gap-3">
          <a href={previewSrc} download="reelstudio-export.mp4"
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-sm shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all">
            <IconDownload /> Download Reel
          </a>
          <button onClick={onReset}
            className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white font-semibold text-sm transition-all">
            New Reel
          </button>
        </div>
      )}

      {/* Particle keyframe */}
      <style>{`
        @keyframes particleFloat {
          0%   { transform: translateY(0)    translateX(0)    scale(1);   opacity: 0;   }
          15%  { opacity: 1; }
          85%  { opacity: 0.6; }
          100% { transform: translateY(-120px) translateX(15px) scale(0.5); opacity: 0; }
        }
      `}</style>
    </main>
  );
}
