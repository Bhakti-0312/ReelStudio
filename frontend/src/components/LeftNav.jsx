import { IconGrid, IconMusic, IconText, IconReset, IconWand } from './ui/Icons';

const NAV_ITEMS = [
  { id: 'format', icon: <IconGrid />,  label: 'Format' },
  { id: 'audio',  icon: <IconMusic />, label: 'Audio'  },
  { id: 'text',   icon: <IconText />,  label: 'Text'   },
];

export default function LeftNav({ activePanel, setActivePanel, onReset }) {
  return (
    <aside className="hidden lg:flex flex-col w-[72px] border-r border-white/[0.06] items-center py-6 gap-5 flex-shrink-0 bg-[#07080a]">

      {/* Logo mark */}
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-sky-400 flex items-center justify-center shadow-[0_0_16px_rgba(139,92,246,0.4)] mb-4">
        <IconWand />
      </div>

      {/* Panel navigation */}
      {NAV_ITEMS.map(({ id, icon, label }) => (
        <button
          key={id}
          title={label}
          onClick={() => setActivePanel(id)}
          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200
            ${activePanel === id
              ? 'bg-violet-500/20 text-violet-300 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
              : 'text-white/30 hover:text-white/60 hover:bg-white/5'
            }`}
        >
          {icon}
        </button>
      ))}

      {/* Spacer + Reset */}
      <div className="flex-1" />
      <button title="New Reel" onClick={onReset} className="text-white/20 hover:text-white/50 transition-colors">
        <IconReset />
      </button>
    </aside>
  );
}
