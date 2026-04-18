import RatioBtn from '../ui/RatioBtn';
import Toggle from '../ui/Toggle';
import { IconRotate, IconFlip } from '../ui/Icons';

const STICKERS = [
  { value: 'None', emoji: '—'  },
  { value: '⭐',  emoji: '⭐' },
  { value: '❤️', emoji: '❤️' },
  { value: '🔥',  emoji: '🔥' },
  { value: '✨',  emoji: '✨' },
];

const RATIOS = [
  { label: '9:16', sub: 'Reel' },
  { label: '1:1',  sub: 'Post' },
  { label: '16:9', sub: 'Wide' },
];

// Decorative canvas overlays (pure CSS — no backend dependency)
const OVERLAYS = [
  { id: 'none',      label: 'None',     emoji: '—'  },
  { id: 'particles', label: 'Particles', emoji: '✦'  },
  { id: 'spotlight', label: 'Spotlight', emoji: '💡' },
  { id: 'grain',     label: 'Film Grain', emoji: '📽️' },
];

export default function FormatPanel({
  aspectRatio, setAspectRatio,
  rotate90, setRotate90,
  flipHorizontal, setFlipHorizontal,
  sticker, setSticker,
  canvasOverlay, setCanvasOverlay,
  transition, setTransition,
  transitionDur, setTransitionDur,
}) {
  return (
    <div className="flex flex-col gap-5">

      {/* Aspect Ratio */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-3">Aspect Ratio</h3>
        <div className="flex gap-2">
          {RATIOS.map(({ label, sub }) => (
            <RatioBtn key={label} label={label} sub={sub} active={aspectRatio === label} onClick={() => setAspectRatio(label)} />
          ))}
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Transforms */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-3">Transforms</h3>
        <div className="flex flex-col gap-2">
          {[
            { label: 'Rotate 90°',      icon: <IconRotate />, on: rotate90,       toggle: () => setRotate90(!rotate90) },
            { label: 'Flip Horizontal', icon: <IconFlip />,   on: flipHorizontal, toggle: () => setFlipHorizontal(!flipHorizontal) },
          ].map(({ label, icon, on, toggle }) => (
            <div key={label} onClick={toggle}
              className={`flex items-center justify-between px-4 py-3.5 rounded-2xl border cursor-pointer transition-all duration-200
                ${on ? 'border-violet-400/40 bg-violet-500/10' : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]'}`}>
              <div className="flex items-center gap-2.5 text-sm font-semibold text-white/70">
                <span className={on ? 'text-violet-300' : 'text-white/30'}>{icon}</span>
                {label}
              </div>
              <Toggle on={on} onToggle={toggle} />
            </div>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Canvas Overlays */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-3">Canvas Overlay</h3>
        <div className="grid grid-cols-2 gap-2">
          {OVERLAYS.map(({ id, label, emoji }) => (
            <button key={id} onClick={() => setCanvasOverlay(id)}
              className={`flex items-center gap-2.5 px-3 py-3 rounded-2xl border text-xs font-semibold transition-all duration-200
                ${canvasOverlay === id
                  ? 'bg-violet-500/15 border-violet-400/50 text-violet-200 shadow-[0_0_10px_rgba(139,92,246,0.12)]'
                  : 'bg-white/[0.03] border-white/[0.08] text-white/40 hover:bg-white/[0.06]'
                }`}
            >
              <span className="text-base">{emoji}</span>{label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Scene Transitions */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-3">Transitions</h3>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { id: 'none',       label: 'Hard Cut',    icon: '✂️' },
            { id: 'crossfade',  label: 'Dissolve',    icon: '◌' },
            { id: 'fade_black', label: 'Fade Black',  icon: '⬛' },
            { id: 'slide_left', label: 'Slide Left',  icon: '←'  },
          ].map(({ id, label, icon }) => (
            <button key={id} onClick={() => setTransition(id)}
              className={`flex items-center gap-2.5 px-3 py-3 rounded-2xl border text-xs font-semibold transition-all duration-200
                ${transition === id
                  ? 'bg-violet-500/15 border-violet-400/50 text-violet-200 shadow-[0_0_10px_rgba(139,92,246,0.12)]'
                  : 'bg-white/[0.03] border-white/[0.08] text-white/40 hover:bg-white/[0.06]'
                }`}
            >
              <span className="text-base leading-none">{icon}</span>{label}
            </button>
          ))}
        </div>
        {transition !== 'none' && (
          <div>
            <div className="flex justify-between text-[10px] text-white/25 font-bold tracking-widest uppercase mb-2">
              <span>Duration</span>
              <span className="text-violet-400">{transitionDur}s</span>
            </div>
            <input type="range" min="0.2" max="1.5" step="0.1"
              value={transitionDur}
              onChange={e => setTransitionDur(parseFloat(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-violet-500"
            />
          </div>
        )}
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Stickers */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-3">Sticker</h3>
        <div className="grid grid-cols-5 gap-2">
          {STICKERS.map(({ value, emoji }) => (
            <button key={value} onClick={() => setSticker(value)}
              className={`aspect-square rounded-2xl border text-xl flex items-center justify-center transition-all duration-200
                ${sticker === value
                  ? 'border-violet-400/50 bg-violet-500/15 shadow-[0_0_10px_rgba(139,92,246,0.15)]'
                  : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
