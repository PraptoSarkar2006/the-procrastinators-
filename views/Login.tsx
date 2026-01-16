
import React from 'react';
import { ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import HolographicCard from '../components/HolographicCard';

interface Props {
  onStart: () => void;
}

const Login: React.FC<Props> = ({ onStart }) => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-1000">
      <div className="max-w-md space-y-8">
        <div className="flex justify-center mb-4">
          <div className="relative group">
            <div className="absolute -inset-8 bg-cyan-500/10 blur-3xl rounded-full group-hover:bg-cyan-500/20 transition-all duration-1000" />
            <div className="relative w-20 h-20 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center backdrop-blur-xl">
              <ShieldCheck className="text-cyan-400 w-10 h-10" strokeWidth={1.5} />
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-5xl font-light tracking-tight text-white/90">
            Softly, <span className="font-bold text-white">welcome home.</span>
          </h1>
          
          <p className="text-gray-400 text-lg font-light leading-relaxed max-w-sm mx-auto">
            A silent sanctuary designed for your peace. 
            No logins, no names—just a safe space for your mind to breathe.
          </p>
        </div>

        <div className="pt-8">
          <HolographicCard className="p-0 border-none bg-transparent">
            <button 
              onClick={onStart}
              className="group relative w-full py-6 bg-white text-black text-xl font-black rounded-3xl transition-all hover:scale-[1.02] active:scale-95 shadow-[0_30px_60px_rgba(255,255,255,0.1)] flex items-center justify-center gap-4 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-fuchsia-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              Begin Journey
              <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform duration-500" />
            </button>
          </HolographicCard>
        </div>

        <div className="pt-16 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.4em] font-black text-gray-500">
              <Heart size={10} className="text-fuchsia-400" /> Your Privacy is Our Priority
            </div>
            <div className="flex gap-4 opacity-20">
               <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
               <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse delay-75" />
               <div className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse delay-150" />
            </div>
          </div>
          <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
            Identity Encrypted • No Data Ever Leaves Your Device
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
