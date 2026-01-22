
import React, { useState } from 'react';
import { AppView } from './types';
import Sidebar from './components/Sidebar';
import ChatRoom from './components/ChatRoom';
import LiveTutor from './components/LiveTutor';
import DiagramMaker from './components/DiagramMaker';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.CHAT);

  const renderView = () => {
    switch (activeView) {
      case AppView.CHAT:
        return <ChatRoom />;
      case AppView.LIVE_TUTOR:
        return <LiveTutor />;
      case AppView.DIAGRAMS:
        return <DiagramMaker />;
      case AppView.PROGRESS:
        return <Dashboard />;
      default:
        return <ChatRoom />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-16 border-b border-slate-200 bg-white flex items-center px-6 justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              F
            </div>
            <h1 className="text-xl font-semibold text-slate-800">
              {activeView.charAt(0).toUpperCase() + activeView.slice(1).replace('-', ' ')}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-slate-500 hover:text-indigo-600 transition-colors">
              <i className="fa-solid fa-bell"></i>
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
              <img src="https://picsum.photos/32/32?random=1" alt="Avatar" />
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-4 md:p-6">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
