
import React from 'react';
import { AppView } from '../types';

interface SidebarProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const navItems = [
    { id: AppView.CHAT, label: 'Study Chat', icon: 'fa-message' },
    { id: AppView.LIVE_TUTOR, label: 'Voice Tutor', icon: 'fa-microphone' },
    { id: AppView.DIAGRAMS, label: 'Diagrams', icon: 'fa-wand-magic-sparkles' },
    { id: AppView.PROGRESS, label: 'Dashboard', icon: 'fa-chart-line' },
  ];

  return (
    <aside className="w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col h-full transition-all">
      <div className="p-6 hidden md:block">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          FundaBuddy
        </h2>
        <p className="text-xs text-slate-500 font-medium">AI Student Assistant</p>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
              activeView === item.id
                ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <div className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
              activeView === item.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
            }`}>
              <i className={`fa-solid ${item.icon}`}></i>
            </div>
            <span className="hidden md:block font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="hidden md:block bg-slate-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">Storage Used</p>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 w-[65%]"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">6.5GB of 10GB used</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
