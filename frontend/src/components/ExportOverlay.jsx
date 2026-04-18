import { useEffect, useState } from 'react';

// Animated render progress overlay — shown while backend is processing the reel
export default function ExportOverlay() {
  const [progress, setProgress] = useState(0);
  const [stage, setStage]       = useState(0);

  const stages = [
    'Analysing media…',
    'Syncing to beat…',
    'Applying transforms…',
    'Mixing audio…',
    'Encoding video…',
  ];

  // Simulate progress — shows realistic-feeling stages
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) { clearInterval(interval); return 95; } // hold near 100 until response
        return prev + Math.random() * 4 + 1;
      });
    }, 600);

    const stageInterval = setInterval(() => {
      setStage(prev => Math.min(prev + 1, stages.length - 1));
    }, 2800);

    return () => { clearInterval(interval); clearInterval(stageInterval); };
  }, []);

  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#07080a]/95 backdrop-blur-xl">
      {/* Background glow */}
      <div className="absolute w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative flex flex-col items-center gap-8 max-w-xs w-full px-6">
        {/* Animated ring */}
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-white/[0.06]" />
          <svg className="absolute inset-0 w-20 h-20 -rotate-90" viewBox="0 0 80 80">
            <circle
              cx="40" cy="40" r="34"
              fill="none"
              stroke="url(#progressGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
            <defs>
              <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
            {Math.min(Math.round(progress), 95)}%
          </div>
        </div>

        {/* Stage label */}
        <div className="text-center">
          <p className="text-white font-bold text-lg mb-1">Rendering your Reel</p>
          <p className="text-white/40 text-sm transition-all duration-500">{stages[stage]}</p>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-700 ease-out shadow-[0_0_8px_rgba(139,92,246,0.6)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-white/20 text-xs text-center">Processing entirely in memory · no files stored</p>
      </div>
    </div>
  );
}
