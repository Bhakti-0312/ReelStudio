// Animated beat bar visualizer — bar heights driven by BPM
export default function BeatVisualizer({ bpm = 120 }) {
  const barCount = Math.round(bpm / 20);
  const beatDuration = (60 / bpm).toFixed(2);

  return (
    <div className="flex items-end gap-1.5 h-8">
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className="flex-1 rounded-full bg-violet-500/40"
          style={{
            height: `${20 + Math.sin(i * 1.3) * 12}px`,
            animation: `beatPulse ${beatDuration}s ease-in-out ${(i * 0.08).toFixed(2)}s infinite alternate`,
          }}
        />
      ))}

      <style>{`
        @keyframes beatPulse {
          from { opacity: 0.35; transform: scaleY(0.65); }
          to   { opacity: 1;    transform: scaleY(1);    }
        }
      `}</style>
    </div>
  );
}
