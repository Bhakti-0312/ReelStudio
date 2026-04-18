// Text animation presets that the backend text-overlay will mimic in timing
export const TEXT_ANIMATIONS = [
  { id: 'fade',     label: 'Fade In',       icon: '🌫️' },
  { id: 'slide-up', label: 'Slide Up',      icon: '⬆️' },
  { id: 'stomp',    label: 'Stomp',         icon: '💥' },
  { id: 'pop',      label: 'Pop In',        icon: '🎈' },
  { id: 'blur',     label: 'Cinematic Blur',icon: '🎬' },
];

export default function TextPanel({ voiceoverText, setVoiceoverText, textAnimation, setTextAnimation }) {
  return (
    <div className="flex flex-col gap-5">

      {/* Voiceover script */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-1">AI Voiceover Script</h3>
        <p className="text-xs text-white/30 mb-3">Converted to speech and mixed over your music.</p>
        <textarea
          value={voiceoverText}
          onChange={e => setVoiceoverText(e.target.value)}
          placeholder="e.g. This is our summer trip to the coast…"
          className="w-full h-32 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white/80 p-4 resize-none
            focus:outline-none focus:border-violet-400/40 placeholder:text-white/20 transition-colors"
        />
        <p className="text-[11px] text-white/20 text-right mt-1">{voiceoverText.length} chars</p>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Text entrance animation */}
      <div>
        <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase mb-3">Text Entrance</h3>
        <div className="grid grid-cols-1 gap-2">
          {TEXT_ANIMATIONS.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setTextAnimation(id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl border text-sm font-semibold transition-all duration-200 text-left
                ${textAnimation === id
                  ? 'bg-violet-500/15 border-violet-400/50 text-violet-200 shadow-[0_0_12px_rgba(139,92,246,0.15)]'
                  : 'bg-white/[0.03] border-white/[0.08] text-white/40 hover:bg-white/[0.06] hover:text-white/60'
                }`}
            >
              <span className="text-base leading-none">{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
