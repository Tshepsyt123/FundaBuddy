
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area 
} from 'recharts';

const data = [
  { name: 'Mon', hours: 2.5, concepts: 3 },
  { name: 'Tue', hours: 4.2, concepts: 7 },
  { name: 'Wed', hours: 1.5, concepts: 2 },
  { name: 'Thu', hours: 3.8, concepts: 5 },
  { name: 'Fri', hours: 5.1, concepts: 8 },
  { name: 'Sat', hours: 2.0, concepts: 4 },
  { name: 'Sun', hours: 3.5, concepts: 6 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Weekly Study Time</p>
          <h4 className="text-3xl font-bold text-slate-800">22.6 hrs</h4>
          <p className="text-xs text-emerald-600 mt-2 font-medium">
            <i className="fa-solid fa-arrow-trend-up"></i> +12% from last week
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Concepts Mastered</p>
          <h4 className="text-3xl font-bold text-slate-800">35</h4>
          <p className="text-xs text-indigo-600 mt-2 font-medium">
            <i className="fa-solid fa-award"></i> Silver Badge Tier
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Average Focus</p>
          <h4 className="text-3xl font-bold text-slate-800">88%</h4>
          <p className="text-xs text-slate-400 mt-2">Deep study mode active</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <i className="fa-solid fa-clock text-indigo-500"></i>
            Study Activity (Daily)
          </h4>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                />
                <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <i className="fa-solid fa-brain text-purple-500"></i>
            Concepts Explored
          </h4>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                />
                <Bar dataKey="concepts" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h4 className="font-bold text-slate-800 mb-4">Recommended Next Steps</h4>
        <div className="space-y-3">
          {[
            { title: 'Quantum Mechanics Basics', progress: 40, color: 'bg-indigo-500' },
            { title: 'Calculus III Integrals', progress: 75, color: 'bg-emerald-500' },
            { title: 'Global Macroeconomics', progress: 15, color: 'bg-amber-500' },
          ].map((topic, i) => (
            <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-100">
              <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                <i className="fa-solid fa-book-open"></i>
              </div>
              <div className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-semibold text-slate-700">{topic.title}</span>
                  <span className="text-xs text-slate-400">{topic.progress}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full ${topic.color}`} style={{ width: `${topic.progress}%` }}></div>
                </div>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
