
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { sendMessageWithSearch } from '../services/geminiService';

const ChatRoom: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      text: "Hi there! I'm FundaBuddy. Need help explaining a complex topic or finding some academic sources? Ask away!",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const { text, urls } = await sendMessageWithSearch(input);
      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text,
        timestamp: new Date(),
        groundingUrls: urls,
      };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Sorry, I encountered an error processing that. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${
                msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
              }`}>
                {msg.role === 'user' ? 'ME' : 'FB'}
              </div>
              <div className={`p-4 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200'
              }`}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                {msg.groundingUrls && msg.groundingUrls.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-200/30">
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-2 opacity-60">Sources Found:</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.groundingUrls.map((link, idx) => (
                        <a 
                          key={idx} 
                          href={link.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs bg-white/20 hover:bg-white/40 px-2 py-1 rounded border border-white/20 transition-colors flex items-center gap-1"
                        >
                          <i className="fa-solid fa-link text-[10px]"></i>
                          <span className="truncate max-w-[150px]">{link.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <span className="text-[10px] opacity-40 mt-2 block">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                <i className="fa-solid fa-circle-notch fa-spin text-slate-400"></i>
              </div>
              <div className="p-4 bg-slate-100 rounded-2xl rounded-tl-none animate-pulse">
                <div className="h-2 w-12 bg-slate-300 rounded mb-2"></div>
                <div className="h-2 w-24 bg-slate-300 rounded"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-200">
        <div className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Explain the theory of relativity like I'm 10..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pr-16 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none h-24 transition-all"
          />
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button className="w-10 h-10 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-600 transition-colors flex items-center justify-center">
              <i className="fa-solid fa-paperclip"></i>
            </button>
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="w-10 h-10 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors flex items-center justify-center disabled:opacity-50"
            >
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
        </div>
        <p className="text-[10px] text-slate-400 mt-2 text-center">
          FundaBuddy can search the web to provide real-time academic info.
        </p>
      </div>
    </div>
  );
};

export default ChatRoom;
