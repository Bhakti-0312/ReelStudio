import { IconUpload, IconWand } from './ui/Icons';

export default function UploadScreen({ onUpload, loading }) {
  return (
    <div className="min-h-screen bg-[#07080a] flex flex-col items-center justify-center p-6 relative overflow-hidden selection:bg-violet-500/25">

      {/* Background glow orbs */}
      <div className="absolute w-[600px] h-[600px] -top-32 -left-40 bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute w-[500px] h-[500px] -bottom-32 -right-32 bg-sky-500/8 rounded-full blur-[100px] pointer-events-none" />

      {/* Brand header */}
      <div className="flex items-center gap-3 mb-3 z-10">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-sky-400 flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.5)]">
          <IconWand />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-white">ReelStudio</h1>
      </div>
      <p className="text-white/40 text-sm font-medium mb-14 z-10">AI-powered video editor · Zero cloud storage</p>

      {/* Drop zone */}
      <label className="relative z-10 w-full max-w-lg cursor-pointer group">
        <div className="absolute -inset-px rounded-[2rem] bg-gradient-to-r from-violet-500/40 via-sky-500/20 to-violet-500/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm" />
        <div className="relative rounded-[2rem] border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-14 flex flex-col items-center gap-5 hover:bg-white/[0.05] transition-all duration-500">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-sky-500/20 border border-white/10 flex items-center justify-center text-white/70 group-hover:text-violet-300 group-hover:border-violet-400/30 transition-all duration-300">
            <IconUpload />
          </div>
          <div className="text-center">
            <p className="text-white font-bold text-lg mb-1">Drop your media here</p>
            <p className="text-white/35 text-sm">Up to 10 images or 1 video · JPG, PNG, WEBP, MP4</p>
          </div>
          <div className="mt-2 px-8 py-2.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-sm font-semibold group-hover:bg-violet-500/25 transition-all">
            Browse files
          </div>
        </div>
        <input
          type="file"
          className="hidden"
          accept="image/jpeg,image/png,image/webp,video/mp4"
          multiple
          onChange={onUpload}
          disabled={loading}
        />
      </label>

      {/* Loading state */}
      {loading && (
        <div className="mt-10 z-10 flex items-center gap-3 text-white/50 text-sm font-medium">
          <div className="w-4 h-4 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
          Analyzing with AI…
        </div>
      )}

      {/* Feature tags footer */}
      <div className="absolute bottom-8 flex gap-2 z-10 flex-wrap justify-center">
        {['🛡️ Privacy-first', '⚡ In-memory', '🎵 Beat sync', '🤖 YOLO + DeepFace'].map(tag => (
          <span key={tag} className="text-[11px] text-white/25 px-3 py-1 rounded-full border border-white/[0.06]">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
