import { useState } from 'react';
import TrackCard from '../ui/TrackCard';
import { IconMusic } from '../ui/Icons';

// ─── fallback if backend hasn't returned any tracks yet ──────────────────────
const FALLBACK_TRACKS = [
  { id: 'track_01', title: 'Sunny Beach Vibes',  artist: 'DJ Flow',    bpm: 128 },
  { id: 'track_02', title: 'Birthday Anthem',     artist: 'PartyMix',   bpm: 115 },
  { id: 'track_03', title: 'Quiet Neutral Tone',  artist: 'Zen Master', bpm: 90  },
];

export default function AudioPanel({ tracks, selectedTrack, setSelectedTrack, onCustomTrackUpload }) {
  const [dragging, setDragging] = useState(false);
  const displayTracks = tracks.length ? tracks : FALLBACK_TRACKS;

  // ── Handle local file drop / browse ────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url    = URL.createObjectURL(file);
    const audio  = new Audio(url);
    audio.addEventListener('loadedmetadata', () => {
      const customTrack = {
        id:       `custom_${Date.now()}`,
        title:    file.name.replace(/\.[^/.]+$/, ''),
        artist:   'My Music',
        bpm:      120,              // BPM unknown until Librosa analyses it on backend
        url,
        file,                       // raw File — MagicFlow passes this to FormData
        isCustom: true,
      };
      onCustomTrackUpload(customTrack);
      setSelectedTrack(customTrack);
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      handleFileChange({ target: { files: [file] } });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-[11px] font-bold tracking-widest text-white/30 uppercase">Music Track</h3>

      {/* ── Upload from device ──────────────────────────────────────────── */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border border-dashed cursor-pointer transition-all duration-200
          ${dragging
            ? 'bg-violet-500/15 border-violet-400/60'
            : 'bg-white/[0.03] border-white/15 hover:bg-white/[0.06] hover:border-white/25'
          }`}
      >
        <div className="w-8 h-8 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-300">
          <IconMusic />
        </div>
        <p className="text-xs font-semibold text-white/60">Upload your own track</p>
        <p className="text-[10px] text-white/25">MP3, WAV, M4A · drag & drop or click</p>
        <input type="file" accept="audio/*" className="hidden" onChange={handleFileChange} />
      </label>

      {/* ── Track list ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-2">
        <p className="text-[10px] text-white/25 uppercase tracking-widest font-bold">AI Curated</p>
        {displayTracks.map(track => (
          <TrackCard
            key={track.id}
            track={track}
            active={selectedTrack?.id === track.id}
            onClick={() => setSelectedTrack(track)}
          />
        ))}
      </div>
    </div>
  );
}
