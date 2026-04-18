import { IconSpark } from './Icons';

// Color accent styles per mood type
const ACCENT_STYLES = {
  violet: 'border-violet-400/50 text-violet-300 bg-violet-500/10 shadow-[0_0_12px_rgba(139,92,246,0.25)]',
  sky:    'border-sky-400/50    text-sky-300    bg-sky-500/10    shadow-[0_0_12px_rgba(56,189,248,0.25)]',
  rose:   'border-rose-400/50   text-rose-300   bg-rose-500/10   shadow-[0_0_12px_rgba(251,113,133,0.25)]',
  amber:  'border-amber-400/50  text-amber-300  bg-amber-500/10  shadow-[0_0_12px_rgba(252,211,77,0.2)]',
};

export default function MoodChip({ label, accent = 'violet' }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${ACCENT_STYLES[accent]}`}>
      <IconSpark />
      {label}
    </span>
  );
}
