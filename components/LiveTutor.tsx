
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createAiClient, decodeBase64, encodeBase64, decodeAudioData } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';

const LiveTutor: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{ role: string; text: string }[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const currentOutputTransRef = useRef('');
  const currentInputTransRef = useRef('');

  const stopSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) audioContextRef.current.close();
    if (outAudioContextRef.current) outAudioContextRef.current.close();
    setIsActive(false);
    setIsConnecting(false);
  }, []);

  const startSession = async () => {
    try {
      setIsConnecting(true);
      const ai = createAiClient();
      
      const inCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inCtx;
      outAudioContextRef.current = outCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
          },
          systemInstruction: "You are FundaBuddy, a friendly student voice tutor. Explain concepts clearly and concisely. Encourage the student.",
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            console.log('Live connected');
            setIsActive(true);
            setIsConnecting(false);
            
            const source = inCtx.createMediaStreamSource(stream);
            const scriptProcessor = inCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encodeBase64(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Audio
            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outAudioContextRef.current) {
              const ctx = outAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              activeSourcesRef.current.add(source);
              source.onended = () => activeSourcesRef.current.delete(source);
            }

            // Handle Interruptions
            if (message.serverContent?.interrupted) {
              activeSourcesRef.current.forEach(s => s.stop());
              activeSourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            // Handle Transcriptions
            if (message.serverContent?.outputTranscription) {
              currentOutputTransRef.current += message.serverContent.outputTranscription.text;
            }
            if (message.serverContent?.inputTranscription) {
              currentInputTransRef.current += message.serverContent.inputTranscription.text;
            }
            if (message.serverContent?.turnComplete) {
              if (currentInputTransRef.current) {
                setTranscriptions(prev => [...prev, { role: 'You', text: currentInputTransRef.current }]);
              }
              if (currentOutputTransRef.current) {
                setTranscriptions(prev => [...prev, { role: 'FundaBuddy', text: currentOutputTransRef.current }]);
              }
              currentInputTransRef.current = '';
              currentOutputTransRef.current = '';
            }
          },
          onerror: (e) => console.error('Live error:', e),
          onclose: () => stopSession(),
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start Live session:', err);
      setIsConnecting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col items-center">
      <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col items-center flex-1 overflow-hidden">
        <div className="flex-1 w-full overflow-y-auto mb-6 px-4 space-y-4">
          {transcriptions.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center">
              <i className="fa-solid fa-headset text-6xl mb-4 opacity-20"></i>
              <p className="text-lg font-medium">Ready for your voice lesson?</p>
              <p className="text-sm max-w-xs">Start the tutor to discuss concepts naturally through voice conversation.</p>
            </div>
          ) : (
            transcriptions.map((t, i) => (
              <div key={i} className={`flex flex-col ${t.role === 'You' ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.role}</span>
                <div className={`px-4 py-2 rounded-xl text-sm ${t.role === 'You' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                  {t.text}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="relative flex flex-col items-center gap-6 py-4">
          <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
            isActive ? 'bg-indigo-100 scale-110' : 'bg-slate-100'
          }`}>
            <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-xl ${
              isActive ? 'bg-indigo-600 animate-pulse ring-8 ring-indigo-50' : 'bg-slate-300'
            }`}>
              {isConnecting ? (
                <i className="fa-solid fa-spinner fa-spin text-white text-3xl"></i>
              ) : (
                <i className={`fa-solid ${isActive ? 'fa-microphone' : 'fa-microphone-slash'} text-white text-3xl`}></i>
              )}
            </div>
          </div>

          <div className="text-center">
            <h3 className="text-xl font-bold text-slate-800">
              {isActive ? 'Tutor is Listening...' : isConnecting ? 'Connecting...' : 'Voice Tutor Offline'}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {isActive ? 'Talk freely, FundaBuddy will respond in real-time.' : 'Tap start to begin your audio study session.'}
            </p>
          </div>

          <button
            onClick={isActive ? stopSession : startSession}
            disabled={isConnecting}
            className={`px-10 py-4 rounded-full font-bold text-lg transition-all shadow-lg active:scale-95 disabled:opacity-50 ${
              isActive ? 'bg-rose-500 hover:bg-rose-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {isActive ? 'Stop Session' : 'Start Tutor Session'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LiveTutor;
