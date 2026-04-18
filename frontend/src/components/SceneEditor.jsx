import { useState, useRef } from 'react';

// ─── Config ────────────────────────────────────────────────────────────────────
const ANIMATIONS = [
  { id: 'none',     label: 'None',           icon: '○', desc: 'Text appears instantly'     },
  { id: 'fade',     label: 'Fade In',        icon: '◌', desc: 'Gentle opacity reveal'      },
  { id: 'slide-up', label: 'Slide Up',       icon: '↑', desc: 'Glides in from below'       },
  { id: 'stomp',    label: 'Stomp',          icon: '⊕', desc: 'Punchy scale-down impact'   },
  { id: 'pop',      label: 'Pop In',         icon: '◎', desc: 'Elastic bounce entrance'    },
  { id: 'blur',     label: 'Cinematic Blur', icon: '◈', desc: 'Film-style focus pull'      },
];

const PRESET_COLORS = [
  { hex: '#FFFFFF', name: 'White'    },
  { hex: '#000000', name: 'Black'    },
  { hex: '#8B5CF6', name: 'Violet'   },
  { hex: '#06B6D4', name: 'Cyan'     },
  { hex: '#F59E0B', name: 'Amber'    },
  { hex: '#EF4444', name: 'Red'      },
  { hex: '#22C55E', name: 'Green'    },
  { hex: '#EC4899', name: 'Pink'     },
  { hex: '#F97316', name: 'Orange'   },
  { hex: '#A78BFA', name: 'Lavender' },
];

const FONTS = [
  { name: 'Sans',    family: 'inherit',                       preview: 'Aa' },
  { name: 'Impact',  family: '"Impact", sans-serif',           preview: 'Aa' },
  { name: 'Serif',   family: '"Georgia", serif',               preview: 'Aa' },
  { name: 'Mono',    family: '"Courier New", monospace',       preview: 'Aa' },
  { name: 'Script',  family: '"Pacifico", cursive',            preview: 'Aa' },
  { name: 'Display', family: '"Playfair Display", serif',      preview: 'Aa' },
];

// Text background pill style
const TEXT_BG_STYLES = [
  { id: 'none',    label: 'None'   },
  { id: 'dark',    label: 'Dark'   },
  { id: 'frosted', label: 'Frosted'},
  { id: 'neon',    label: 'Neon'   },
];

const TABS = [
  { id: 'content', label: 'Text',   svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg> },
  { id: 'style',   label: 'Style',  svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg> },
  { id: 'motion',  label: 'Motion', svg: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg> },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getBgStyle(bgStyle, color) {
  switch (bgStyle) {
    case 'dark':    return { background: 'rgba(0,0,0,0.65)', borderRadius: '12px', padding: '6px 16px' };
    case 'frosted': return { background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)', borderRadius: '12px', padding: '6px 16px', border: '1px solid rgba(255,255,255,0.15)' };
    case 'neon':    return { background: `${color}22`, border: `1px solid ${color}88`, borderRadius: '12px', padding: '6px 16px', boxShadow: `0 0 20px ${color}44` };
    default:        return {};
  }
}

// ─── Live text overlay on the canvas ──────────────────────────────────────────
function TextOverlay({ frame, isPlaying }) {
  if (!frame.text?.trim()) return null;
  const animClass = isPlaying ? (ANIMATIONS.find(a => a.id === frame.textAnimation)?.id !== 'none' ? `seAnim-${frame.textAnimation}` : '') : '';
  const bgStyle   = getBgStyle(frame.textBg, frame.textColor || '#ffffff');

  return (
    <div
      key={isPlaying ? 'p' : 'i'}
      className={`absolute inset-x-0 flex pointer-events-none z-20 px-4 ${animClass}`}
      style={{
        bottom:     frame.textY > 0 ? 'auto' : `${40 - (frame.textY || 0)}px`,
        top:        frame.textY > 0 ? `${frame.textY}px` : 'auto',
        justifyContent: frame.textAlign === 'left' ? 'flex-start' : frame.textAlign === 'right' ? 'flex-end' : 'center',
        transform:  `translateX(${frame.textX || 0}px)`,
      }}
    >
      <span style={{
        fontFamily:  frame.fontFamily || 'inherit',
        fontSize:    `${frame.fontSize || 48}px`,
        color:       frame.textColor  || '#ffffff',
        textShadow:  frame.textBg === 'none' ? '0 2px 16px rgba(0,0,0,0.9)' : 'none',
        fontWeight:  900,
        lineHeight:  1.2,
        textAlign:   frame.textAlign || 'center',
        letterSpacing: '-0.02em',
        ...bgStyle,
      }}>
        {frame.text}
      </span>
    </div>
  );
}

// ─── Slider row ────────────────────────────────────────────────────────────────
function SliderRow({ label, value, min, max, step, onChange, unit = '', color = 'violet' }) {
  return (
    <div className="space-y-2.5">
      <div className="flex justify-between items-center">
        <span className="text-[10px] text-white/30 font-bold tracking-widest uppercase">{label}</span>
        <span className="text-xs font-bold text-violet-300 tabular-nums">{value}{unit}</span>
      </div>
      <div className="relative h-5 flex items-center">
        <div className="absolute inset-x-0 h-1 rounded-full bg-white/10" />
        <div
          className="absolute h-1 rounded-full bg-gradient-to-r from-violet-500 to-sky-400"
          style={{ width: `${((value - min) / (max - min)) * 100}%` }}
        />
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(+e.target.value)}
          className="absolute inset-x-0 opacity-0 h-5 cursor-pointer w-full"
        />
      </div>
    </div>
  );
}

// ─── Section header ────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-[10px] text-white/25 font-bold tracking-widest uppercase">{children}</span>
      <div className="flex-1 h-px bg-white/[0.05]" />
    </div>
  );
}

// ─── SceneEditor ──────────────────────────────────────────────────────────────
export default function SceneEditor({ frame, aspectRatio = '9:16', onUpdate, onClose }) {
  const [tab,        setTab]        = useState('content');
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart,  setDragStart]  = useState({ x: 0, y: 0 });
  const [isPlaying,  setIsPlaying]  = useState(false);
  const [hoveredAnim,setHoveredAnim]= useState(null);
  const timerRef = useRef(null);

  if (!frame) return null;

  // ── drag-to-position ───────────────────────────────────────────────────────
  const onPD = e => { setIsDragging(true); setDragStart({ x: e.clientX-(frame.textX||0), y: e.clientY-(frame.textY||0)}); e.currentTarget.setPointerCapture(e.pointerId); };
  const onPM = e => { if(!isDragging) return; onUpdate({ textX: e.clientX-dragStart.x, textY: e.clientY-dragStart.y }); };
  const onPU = e => { setIsDragging(false); e.currentTarget.releasePointerCapture(e.pointerId); };

  // ── preview ────────────────────────────────────────────────────────────────
  const triggerPreview = () => {
    clearTimeout(timerRef.current);
    setIsPlaying(true);
    timerRef.current = setTimeout(() => setIsPlaying(false), (frame.duration||2.5)*1000 + 600);
  };
  const stopPreview = () => { clearTimeout(timerRef.current); setIsPlaying(false); };

  const isImage = frame.preview.type.startsWith('image/');
  const charCount = (frame.text || '').length;

  return (
    <div className="fixed inset-0 z-[200] text-white flex flex-col lg:flex-row overflow-hidden">

      {/* Keyframes + Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Playfair+Display:wght@900&display=swap');

        .seAnim-fade      { animation: _seF 0.75s ease forwards; }
        .seAnim-slide-up  { animation: _seS 0.6s cubic-bezier(0.16,1,0.3,1) forwards; }
        .seAnim-stomp     { animation: _seT 0.45s cubic-bezier(0.1,0.9,0.2,1) forwards; }
        .seAnim-pop       { animation: _seP 0.55s cubic-bezier(0.34,1.56,0.64,1) forwards; }
        .seAnim-blur      { animation: _seB 0.8s ease forwards; }

        @keyframes _seF { from{opacity:0}              to{opacity:1} }
        @keyframes _seS { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes _seT { from{opacity:0;transform:scale(2.2)} to{opacity:1;transform:scale(1)} }
        @keyframes _seP { from{opacity:0;transform:scale(0.25)} to{opacity:1;transform:scale(1)} }
        @keyframes _seB { from{opacity:0;filter:blur(22px);transform:scale(1.12)} to{opacity:1;filter:blur(0);transform:scale(1)} }

        input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; border-radius:50%; background:linear-gradient(135deg,#8b5cf6,#06b6d4); cursor:pointer; border:2px solid rgba(255,255,255,0.3); }
        input[type=range]::-moz-range-thumb     { width:14px; height:14px; border-radius:50%; background:linear-gradient(135deg,#8b5cf6,#06b6d4); cursor:pointer; border:2px solid rgba(255,255,255,0.3); }
      `}</style>

      {/* ══ CANVAS SIDE ════════════════════════════════════════════════════════ */}
      <div
        className="flex-1 relative flex items-center justify-center bg-[#060708] overflow-hidden"
        onPointerDown={onPD} onPointerMove={onPM} onPointerUp={onPU}
        style={{ cursor: isDragging ? 'grabbing' : (frame.text?.trim() ? 'grab' : 'default') }}
      >
        {/* Ambient glow */}
        <div className="absolute w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none" />

        {/* ── Device frame — shape changes with aspectRatio ─────────────────── */}
        {(() => {
          // Per-ratio frame config
          const cfg = {
            '9:16':  {
              wStyle:    { width: 'min(240px, 38vw)', aspectRatio: '9/16' },
              outerR:   'rounded-[2.8rem]',
              innerR:   'rounded-[2.5rem]',
              notch:     true,
              sideBtn:   true,
              label:     '9:16  Portrait',
            },
            '1:1':   {
              wStyle:    { width: 'min(320px, 50vw)', aspectRatio: '1/1' },
              outerR:   'rounded-[2rem]',
              innerR:   'rounded-[1.7rem]',
              notch:     false,
              sideBtn:   false,
              label:     '1:1  Square',
            },
            '16:9':  {
              wStyle:    { width: 'min(520px, 72vw)', aspectRatio: '16/9' },
              outerR:   'rounded-2xl',
              innerR:   'rounded-xl',
              notch:     false,
              sideBtn:   false,
              label:     '16:9  Landscape',
            },
          }[aspectRatio] ?? {
            wStyle:    { width: 'min(240px, 38vw)', aspectRatio: '9/16' },
            outerR:   'rounded-[2.8rem]',
            innerR:   'rounded-[2.5rem]',
            notch:     true,
            sideBtn:   true,
            label:     '9:16  Portrait',
          };

          return (
            <div className="relative touch-none select-none flex-shrink-0" style={cfg.wStyle}>

              {/* Ratio badge */}
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/[0.06] border border-white/[0.1] rounded-full px-3 py-1 pointer-events-none">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                <span className="text-[9px] font-bold tracking-widest text-white/40 uppercase">{cfg.label}</span>
              </div>

              {/* Outer shell */}
              <div className={`absolute inset-0 ${cfg.outerR} bg-gradient-to-b from-white/[0.09] to-white/[0.03] border border-white/[0.14] shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_32px_80px_rgba(0,0,0,0.8)] pointer-events-none z-30`} />

              {/* Notch (phone only) */}
              {cfg.notch && (
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#060708] rounded-full z-40 pointer-events-none" />
              )}

              {/* Side buttons (phone only) */}
              {cfg.sideBtn && (
                <>
                  <div className="absolute -left-[3px] top-24 w-[3px] h-8 rounded-l-full bg-white/[0.12] z-40 pointer-events-none" />
                  <div className="absolute -left-[3px] top-36 w-[3px] h-8 rounded-l-full bg-white/[0.12] z-40 pointer-events-none" />
                  <div className="absolute -right-[3px] top-28 w-[3px] h-12 rounded-r-full bg-white/[0.12] z-40 pointer-events-none" />
                </>
              )}

              {/* Screen */}
              <div className={`absolute inset-[3px] ${cfg.innerR} overflow-hidden bg-black`}>
                {isImage
                  ? <img src={frame.preview.url} className="w-full h-full object-cover" alt="" draggable={false} />
                  : <video src={frame.preview.url} className="w-full h-full object-cover" muted loop />
                }
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
                <TextOverlay frame={frame} isPlaying={isPlaying} />
              </div>
            </div>
          );
        })()}

        {/* XY coordinates badge */}
        {frame.text?.trim() && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 pointer-events-none">
            <span className="text-[9px] font-mono text-white/30">X <span className="text-violet-300">{Math.round(frame.textX||0)}</span></span>
            <div className="w-px h-3 bg-white/10" />
            <span className="text-[9px] font-mono text-white/30">Y <span className="text-violet-300">{Math.round(frame.textY||0)}</span></span>
            <div className="w-px h-3 bg-white/10" />
            <span className="text-[9px] text-white/20">drag to move</span>
          </div>
        )}

        {/* Top controls — stopPropagation prevents canvas drag-capture from eating these clicks */}
        <div
          className="absolute top-4 inset-x-4 flex justify-between items-center z-50"
          onPointerDown={e => e.stopPropagation()}
        >
          <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5">
            <div className={`w-1.5 h-1.5 rounded-full transition-colors ${isPlaying ? 'bg-rose-400 animate-pulse' : 'bg-white/30'}`} />
            <span className="text-[10px] font-bold text-white/60 tabular-nums">{frame.duration||2.5}s</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={isPlaying ? stopPreview : triggerPreview}
              onPointerDown={e => e.stopPropagation()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border bg-black/60 backdrop-blur-md border-white/10 hover:border-violet-400/40 text-white/70 hover:text-white"
            >
              {isPlaying ? '⏹ Stop' : '▶ Play'}
            </button>
            <button
              onClick={onClose}
              onPointerDown={e => e.stopPropagation()}
              className="w-8 h-8 rounded-full bg-violet-500 hover:bg-violet-400 flex items-center justify-center shadow-[0_0_12px_rgba(139,92,246,0.5)] transition-all"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* ══ CONTROLS SIDE ══════════════════════════════════════════════════════ */}
      <div className="lg:w-[360px] bg-[#08090b] border-t lg:border-t-0 lg:border-l border-white/[0.07] flex flex-col h-1/2 lg:h-full">

        {/* Tab bar */}
        <div className="flex p-2 gap-1 border-b border-white/[0.06] flex-shrink-0">
          {TABS.map(({ id, label, svg }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[11px] font-bold transition-all
                ${tab === id
                  ? 'bg-violet-500/15 text-violet-300 shadow-[inset_0_0_0_1px_rgba(139,92,246,0.3)]'
                  : 'text-white/25 hover:text-white/50 hover:bg-white/[0.04]'
                }`}>
              {svg}
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>

          {/* ── TEXT TAB ─────────────────────────────────────────────────── */}
          {tab === 'content' && (
            <>
              <div>
                <SectionLabel>Overlay Text</SectionLabel>
                <div className="relative">
                  <textarea
                    value={frame.text || ''}
                    onChange={e => onUpdate({ text: e.target.value })}
                    placeholder="Type your overlay text…"
                    rows={4}
                    maxLength={120}
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-2xl p-4 pr-14 text-sm text-white/80 resize-none focus:outline-none focus:border-violet-400/40 placeholder:text-white/15 transition-colors leading-relaxed"
                    style={{ fontFamily: frame.fontFamily || 'inherit' }}
                  />
                  <span className={`absolute bottom-3 right-3 text-[10px] font-mono ${charCount > 100 ? 'text-rose-400' : 'text-white/20'}`}>
                    {charCount}
                  </span>
                </div>
              </div>

              <SliderRow label="Slide Duration" value={frame.duration||2.5} min={0.5} max={10} step={0.5}
                onChange={v => onUpdate({ duration: v })} unit="s" />

              <div>
                <SectionLabel>Alignment</SectionLabel>
                <div className="flex gap-2">
                  {[
                    { a: 'left',   icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg> },
                    { a: 'center', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg> },
                    { a: 'right',  icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="6" y1="18" x2="21" y2="18"/></svg> },
                  ].map(({ a, icon }) => (
                    <button key={a} onClick={() => onUpdate({ textAlign: a })}
                      className={`flex-1 py-3 rounded-xl border flex items-center justify-center transition-all
                        ${frame.textAlign === a
                          ? 'bg-violet-500/15 border-violet-400/40 text-violet-300'
                          : 'bg-white/[0.03] border-white/[0.07] text-white/25 hover:bg-white/[0.06] hover:text-white/50'
                        }`}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <SectionLabel>Text Background</SectionLabel>
                <div className="grid grid-cols-4 gap-2">
                  {TEXT_BG_STYLES.map(({ id, label }) => (
                    <button key={id} onClick={() => onUpdate({ textBg: id })}
                      className={`py-2.5 rounded-xl border text-[10px] font-bold tracking-wide transition-all
                        ${(frame.textBg||'none') === id
                          ? 'bg-violet-500/15 border-violet-400/40 text-violet-300'
                          : 'bg-white/[0.03] border-white/[0.07] text-white/25 hover:bg-white/[0.06]'
                        }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => onUpdate({ textX: 0, textY: 0 })}
                className="w-full py-2.5 rounded-xl border border-white/[0.07] bg-white/[0.03] text-white/25 text-xs font-bold hover:bg-white/[0.06] hover:text-white/50 transition-all">
                ⊕ Reset Position
              </button>
            </>
          )}

          {/* ── STYLE TAB ────────────────────────────────────────────────── */}
          {tab === 'style' && (
            <>
              <SliderRow label="Font Size" value={frame.fontSize||48} min={16} max={140} step={2}
                onChange={v => onUpdate({ fontSize: v })} unit="px" />

              <div>
                <SectionLabel>Color</SectionLabel>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {PRESET_COLORS.map(({ hex, name }) => (
                    <button key={hex} onClick={() => onUpdate({ textColor: hex })}
                      title={name}
                      className={`aspect-square rounded-xl border-2 transition-all relative group ${(frame.textColor||'#ffffff').toLowerCase() === hex.toLowerCase() ? 'border-white scale-105 shadow-[0_0_12px_rgba(255,255,255,0.2)]' : 'border-transparent opacity-70 hover:opacity-100 hover:scale-105'}`}
                      style={{ backgroundColor: hex }}
                    >
                      {(frame.textColor||'#ffffff').toLowerCase() === hex.toLowerCase() && (
                        <span className="absolute inset-0 flex items-center justify-center text-xs" style={{ color: hex === '#FFFFFF' || hex === '#F59E0B' ? '#000' : '#fff' }}>✓</span>
                      )}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] cursor-pointer hover:bg-white/[0.06] transition-all">
                  <div className="w-7 h-7 rounded-lg border border-white/20 flex-shrink-0" style={{ backgroundColor: frame.textColor||'#ffffff' }} />
                  <span className="text-xs text-white/40 font-bold">Custom color</span>
                  <input type="color" value={frame.textColor||'#ffffff'}
                    onChange={e => onUpdate({ textColor: e.target.value })}
                    className="ml-auto opacity-0 absolute pointer-events-none" />
                  <span className="text-[10px] font-mono text-white/25 ml-auto">{frame.textColor||'#ffffff'}</span>
                  <input type="color" value={frame.textColor||'#ffffff'}
                    onChange={e => onUpdate({ textColor: e.target.value })}
                    className="opacity-0 w-0 h-0" />
                </label>
              </div>

              <div>
                <SectionLabel>Font</SectionLabel>
                <div className="grid grid-cols-3 gap-2">
                  {FONTS.map(({ name, family }) => (
                    <button key={name} onClick={() => onUpdate({ fontFamily: family })}
                      className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border transition-all
                        ${(frame.fontFamily||'inherit') === family
                          ? 'bg-violet-500/15 border-violet-400/40'
                          : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06]'
                        }`}>
                      <span className="text-xl font-black leading-none" style={{ fontFamily: family, color: (frame.fontFamily||'inherit') === family ? '#a78bfa' : 'rgba(255,255,255,0.5)' }}>
                        Aa
                      </span>
                      <span className={`text-[9px] font-bold tracking-wide ${(frame.fontFamily||'inherit') === family ? 'text-violet-300' : 'text-white/25'}`}>
                        {name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onUpdate({ textColor: '#ffffff', fontSize: 48, fontFamily: 'inherit', textBg: 'none' })}
                className="w-full py-2.5 rounded-xl border border-rose-500/20 bg-rose-500/[0.07] text-rose-400/80 text-xs font-bold hover:bg-rose-500/15 hover:text-rose-300 transition-all">
                Reset Style Defaults
              </button>
            </>
          )}

          {/* ── MOTION TAB ───────────────────────────────────────────────── */}
          {tab === 'motion' && (
            <>
              {/* Visual play button */}
              <button onClick={isPlaying ? stopPreview : triggerPreview}
                className={`w-full py-4 rounded-2xl border font-bold text-sm flex items-center justify-center gap-3 transition-all
                  ${isPlaying
                    ? 'bg-rose-500/10 border-rose-400/30 text-rose-300'
                    : 'border-violet-400/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20'
                  }`}>
                <span className={`w-8 h-8 rounded-full flex items-center justify-center ${isPlaying ? 'bg-rose-500/20' : 'bg-violet-500/20'}`}>
                  {isPlaying
                    ? <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                    : <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  }
                </span>
                {isPlaying ? 'Stop Preview' : 'Preview Animation'}
              </button>

              <div>
                <SectionLabel>Entrance Style</SectionLabel>
                <div className="flex flex-col gap-2">
                  {ANIMATIONS.map(({ id, label, icon, desc }) => {
                    const active = frame.textAnimation === id;
                    return (
                      <button key={id}
                        onClick={() => { onUpdate({ textAnimation: id }); triggerPreview(); }}
                        onMouseEnter={() => setHoveredAnim(id)}
                        onMouseLeave={() => setHoveredAnim(null)}
                        className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl border text-left transition-all duration-200
                          ${active
                            ? 'bg-violet-500/12 border-violet-400/40 shadow-[0_0_20px_rgba(139,92,246,0.08)]'
                            : 'bg-white/[0.025] border-white/[0.06] hover:bg-white/[0.05] hover:border-white/[0.12]'
                          }`}>
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 font-bold transition-all
                          ${active ? 'bg-violet-500/20 text-violet-300' : 'bg-white/[0.05] text-white/30'}`}>
                          {icon}
                        </div>
                        <div className="min-w-0">
                          <div className={`text-sm font-bold leading-tight ${active ? 'text-violet-200' : 'text-white/60'}`}>{label}</div>
                          <div className="text-[10px] text-white/20 mt-0.5">{desc}</div>
                        </div>
                        {active && (
                          <div className="ml-auto w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.8)] flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <SliderRow label="Duration" value={frame.duration||2.5} min={0.5} max={10} step={0.5}
                onChange={v => onUpdate({ duration: v })} unit="s" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
