
import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, Shield, BrainCircuit } from 'lucide-react';
import { createAiClient, decodeAudioData, decodeAudio, encodeAudio } from '../services/geminiService';
import { LiveServerMessage, Modality, Blob } from '@google/genai';

const LiveCounselor: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [volume, setVolume] = useState(0);
  const sessionRef = useRef<any>(null);
  
  // Audio context and refs for session control
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const toggleSession = async () => {
    if (isActive) {
      stopSession();
      return;
    }
    startSession();
  };

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = createAiClient();
      
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            
            // Start streaming microphone
            const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              
              // Simple volume detection for UI
              let sum = 0;
              for(let i=0; i<inputData.length; i++) sum += inputData[i]*inputData[i];
              setVolume(Math.min(100, Math.sqrt(sum/inputData.length) * 500));

              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encodeAudio(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decodeAudio(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
          },
          onerror: (e) => console.error("Live AI error", e),
          onclose: () => stopSession(),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: 'You are Dost, a sympathetic and kind mental health companion. Your goal is to listen, validate feelings, and provide gentle mental hygiene advice. Keep responses human-like and conversational.',
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          }
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    setIsActive(false);
    setIsConnecting(false);
    if (sessionRef.current) sessionRef.current.close();
    inputAudioContextRef.current?.close();
    outputAudioContextRef.current?.close();
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    setVolume(0);
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center gap-12 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center space-y-4 max-w-md">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-xs font-bold uppercase tracking-widest">
          <BrainCircuit size={14} /> Spatial Voice AI
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Talk to Dost</h1>
        <p className="text-gray-400">A judgement-free space to vent, process, and heal. Your voice is only heard by your companion.</p>
      </div>

      <div className="relative group">
        {/* Glow rings */}
        <div className={`absolute inset-[-40px] rounded-full bg-cyan-500/5 blur-[50px] transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute inset-[-20px] rounded-full border-2 border-cyan-400/20 transition-all duration-700 ${isActive ? 'scale-110 opacity-100' : 'scale-90 opacity-0'}`} />
        
        {/* Main button */}
        <button 
          onClick={toggleSession}
          disabled={isConnecting}
          className={`relative z-10 w-48 h-48 rounded-full flex flex-col items-center justify-center gap-3 transition-all duration-500 shadow-2xl
            ${isActive ? 'bg-black border-4 border-cyan-400 shadow-cyan-400/40' : 'bg-white/5 hover:bg-white/10 border-2 border-white/10 hover:border-white/20'}`}
        >
          {isConnecting ? (
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          ) : isActive ? (
            <>
              <div className="flex items-end gap-1.5 h-12">
                {[...Array(6)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 bg-cyan-400 rounded-full transition-all duration-75"
                    style={{ height: `${20 + Math.random() * volume}%` }}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-cyan-400 tracking-widest uppercase">Listening</span>
              <MicOff size={24} className="text-gray-500 absolute bottom-6" />
            </>
          ) : (
            <>
              <Mic size={48} className="text-white group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">Start Conversation</span>
            </>
          )}
        </button>
      </div>

      <div className="flex gap-8 opacity-60">
        <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
          <Volume2 size={16} /> Real-time Response
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
          <Shield size={16} /> Fully Encrypted
        </div>
      </div>
    </div>
  );
};

export default LiveCounselor;
