import { useState } from 'react';

import UploadScreen from './UploadScreen';
import LeftNav      from './LeftNav';
import CanvasView   from './CanvasView';
import MobileBar    from './MobileBar';
import SceneEditor  from './SceneEditor';
import ExportOverlay from './ExportOverlay';

import FormatPanel from './panels/FormatPanel';
import AudioPanel  from './panels/AudioPanel';
import TextPanel   from './panels/TextPanel';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// ── Default per-frame settings ────────────────────────────────────────────────
const makeFrame = (file, preview) => ({
  id:            Date.now() + Math.random(),
  file,
  preview,            // { url, type }
  text:          '',
  textColor:     '#ffffff',
  fontFamily:    'inherit',
  fontSize:      48,
  textAlign:     'center',
  textBg:        'none',   // none | dark | frosted | neon
  textAnimation: 'fade',
  textX:         0,
  textY:         0,
  duration:      2.5,
});

export default function MagicFlow() {
  // ── Per-frame data ────────────────────────────────────────────────────────
  const [frames,        setFrames]        = useState([]);
  const [editingId,     setEditingId]     = useState(null); // which frame is open in SceneEditor
  const [previewSrc,    setPreviewSrc]    = useState(null);

  // ── AI / vibe ─────────────────────────────────────────────────────────────
  const [moodTags,      setMoodTags]      = useState([]);
  const [tracks,        setTracks]        = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [customTrack,   setCustomTrack]   = useState(null);

  // ── Global editor settings ────────────────────────────────────────────────
  const [voiceoverText,  setVoiceoverText]  = useState('');
  const [textAnimation,  setTextAnimation]  = useState('fade');
  const [aspectRatio,    setAspectRatio]    = useState('9:16');
  const [rotate90,       setRotate90]       = useState(false);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [sticker,        setSticker]        = useState('None');
  const [canvasOverlay,  setCanvasOverlay]  = useState('none');
  const [transition,     setTransition]     = useState('none');   // none | crossfade | fade_black | slide_left
  const [transitionDur,  setTransitionDur]  = useState(0.5);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [step,        setStep]        = useState(1);
  const [loading,     setLoading]     = useState(false);
  const [exporting,   setExporting]   = useState(false);
  const [activePanel, setActivePanel] = useState('format');

  // ── Derived ───────────────────────────────────────────────────────────────
  const mediaFiles    = frames.map(f => f.file);
  const mediaPreviews = frames.map(f => f.preview);
  const editingFrame  = frames.find(f => f.id === editingId) || null;

  // ── Upload + Vibe ─────────────────────────────────────────────────────────
  const handleUpload = async (e) => {
    const files = Array.from(e.target.files).slice(0, 10);
    if (!files.length) return;

    const newFrames = files.map(file =>
      makeFrame(file, { url: URL.createObjectURL(file), type: file.type })
    );
    setFrames(newFrames);
    setLoading(true);

    const fd = new FormData();
    fd.append('keyframe', files[0]);

    try {
      const res  = await fetch(`${API_BASE}/api/magic/analyze-vibe`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.status === 'success') {
        setMoodTags(data.mood_tags);
        setTracks(data.recommended_tracks);
        setSelectedTrack(data.recommended_tracks[0]);
      }
    } catch {
      setMoodTags(['Sunset', 'Happy', 'Energetic']);
      const fallback = [
        { id: 'track_01', title: 'Sunny Beach Vibes',  artist: 'DJ Flow',    bpm: 128 },
        { id: 'track_02', title: 'Birthday Anthem',     artist: 'PartyMix',   bpm: 115 },
        { id: 'track_03', title: 'Quiet Neutral Tone',  artist: 'Zen Master', bpm: 90  },
      ];
      setTracks(fallback);
      setSelectedTrack(fallback[0]);
    }

    setLoading(false);
    setStep(2);
  };

  // ── Reorder frames ────────────────────────────────────────────────────────
  const handleMoveMedia = (index, direction) => {
    const next = [...frames];
    const to   = index + direction;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    setFrames(next);
  };

  // ── Update a single frame's settings (from SceneEditor) ──────────────────
  const handleFrameUpdate = (id, patch) => {
    setFrames(prev => prev.map(f => f.id === id ? { ...f, ...patch } : f));
  };

  // ── Custom music ──────────────────────────────────────────────────────────
  const handleCustomTrackUpload = (track) => {
    setCustomTrack(track);
    setTracks(prev => [track, ...prev.filter(t => !t.isCustom)]);
    setSelectedTrack(track);
  };

  // ── Render Reel ───────────────────────────────────────────────────────────
  const handleRender = async () => {
    if (!frames.length) return;
    setExporting(true);

    const fd = new FormData();
    frames.forEach(f => fd.append('media_files', f.file));

    if (customTrack?.file) {
      fd.append('audio_file', customTrack.file);
    } else if (selectedTrack) {
      fd.append('track_id', selectedTrack.id);
    }

    // Per-frame metadata from SceneEditor
    const framesData = frames.map(f => ({
      text: f.text || '',
      textColor: f.textColor || '#ffffff',
      fontSize: f.fontSize || 48,
      fontFamily: f.fontFamily || 'inherit',
      textAlign: f.textAlign || 'center',
      textAnimation: f.textAnimation || 'none',
      textBg: f.textBg || 'none',
      textX: f.textX || 0,
      textY: f.textY || 0,
      duration: f.duration || 2.5
    }));
    fd.append('frames_data', JSON.stringify(framesData));

    fd.append('aspect_ratio',    aspectRatio);
    fd.append('rotate_90',       rotate90.toString());
    fd.append('horizontal_flip', flipHorizontal.toString());
    fd.append('sticker',         sticker);
    fd.append('text_animation',  textAnimation);
    fd.append('transition_type', transition);
    fd.append('transition_dur',  transitionDur.toString());
    if (voiceoverText.trim()) fd.append('voiceover_text', voiceoverText);

    try {
      const res = await fetch(`${API_BASE}/api/magic/render`, { method: 'POST', body: fd });
      if (res.ok) {
        setPreviewSrc(URL.createObjectURL(await res.blob()));
        setStep(3);
      } else {
        const err = await res.json();
        alert('Render error:\n' + (err.detail || 'Unknown'));
      }
    } catch {
      alert('Cannot reach the ReelStudio backend.');
    }

    setExporting(false);
  };

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setStep(1); setFrames([]); setPreviewSrc(null); setEditingId(null);
    setMoodTags([]); setTracks([]); setSelectedTrack(null); setCustomTrack(null);
    setVoiceoverText(''); setTextAnimation('fade');
    setAspectRatio('9:16'); setRotate90(false); setFlipHorizontal(false);
    setSticker('None'); setCanvasOverlay('none');
    setTransition('none'); setTransitionDur(0.5);
  };

  // ── Step 1 ────────────────────────────────────────────────────────────────
  if (step === 1) return <UploadScreen onUpload={handleUpload} loading={loading} />;

  // ── Steps 2-3 ─────────────────────────────────────────────────────────────
  const rightPanelProps = {
    format: (
      <FormatPanel
        aspectRatio={aspectRatio}       setAspectRatio={setAspectRatio}
        rotate90={rotate90}             setRotate90={setRotate90}
        flipHorizontal={flipHorizontal} setFlipHorizontal={setFlipHorizontal}
        sticker={sticker}               setSticker={setSticker}
        canvasOverlay={canvasOverlay}   setCanvasOverlay={setCanvasOverlay}
        transition={transition}         setTransition={setTransition}
        transitionDur={transitionDur}   setTransitionDur={setTransitionDur}
      />
    ),
    audio: (
      <AudioPanel
        tracks={tracks}
        selectedTrack={selectedTrack}
        setSelectedTrack={setSelectedTrack}
        onCustomTrackUpload={handleCustomTrackUpload}
      />
    ),
    text: (
      <TextPanel
        voiceoverText={voiceoverText}   setVoiceoverText={setVoiceoverText}
        textAnimation={textAnimation}   setTextAnimation={setTextAnimation}
      />
    ),
  };

  return (
    <div className="min-h-screen bg-[#07080a] text-white font-sans">
      <div className="fixed w-[400px] h-[400px] top-0 left-1/2 -translate-x-1/2 bg-violet-600/8 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Scene editor overlay (per-image) */}
      {editingFrame && (
        <SceneEditor
          frame={editingFrame}
          totalFrames={frames.length}
          aspectRatio={aspectRatio}
          onUpdate={(patch) => handleFrameUpdate(editingFrame.id, patch)}
          onClose={() => setEditingId(null)}
        />
      )}

      {/* Export progress overlay */}
      {exporting && <ExportOverlay />}

      <div className="relative z-10 flex h-screen overflow-hidden">
        <LeftNav activePanel={activePanel} setActivePanel={setActivePanel} onReset={handleReset} />

        <CanvasView
          step={step}
          mediaPreviews={mediaPreviews}
          previewSrc={previewSrc}
          moodTags={moodTags}
          aspectRatio={aspectRatio}
          sticker={sticker}
          canvasOverlay={canvasOverlay}
          selectedTrack={selectedTrack}
          loading={exporting}
          onRender={handleRender}
          onReset={handleReset}
          onMoveMedia={handleMoveMedia}
          onEditFrame={(index) => setEditingId(frames[index]?.id)}
        />

        <aside className="hidden lg:flex flex-col w-[300px] border-l border-white/[0.06] p-5 gap-4 overflow-y-auto flex-shrink-0 bg-[#07080a]">
          {rightPanelProps[activePanel]}
        </aside>
      </div>

      <MobileBar
        step={step}
        selectedTrack={selectedTrack}
        loading={exporting}
        activePanel={activePanel}
        setActivePanel={setActivePanel}
        onRender={handleRender}
        onReset={handleReset}
        previewSrc={previewSrc}
      />
    </div>
  );
}
