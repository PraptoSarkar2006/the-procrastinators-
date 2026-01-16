
import React, { useState, useEffect } from 'react';
import { 
  Flame, Star, Droplets, Smile, Zap, Gift, Sparkles, Brain, 
  Trophy, ShieldCheck, Ticket, ArrowRight, MessageCircle, 
  MapPin, Activity, Mic2, ClipboardList, RefreshCw, CheckCircle2,
  AlertTriangle, Heart, X
} from 'lucide-react';
import { UserStats, AppTab } from '../types';
import HolographicCard from '../components/HolographicCard';

interface Props {
  stats: UserStats;
  setStats: React.Dispatch<React.SetStateAction<UserStats>>;
  navigateTo: (tab: AppTab) => void;
}

const GAD7_QUESTIONS = [
  "Feeling nervous, anxious, or on edge?",
  "Not being able to stop or control worrying?",
  "Worrying too much about different things?",
  "Trouble relaxing?",
  "Being so restless that it is hard to sit still?",
  "Becoming easily annoyed or irritable?",
  "Feeling afraid, as if something awful might happen?"
];

const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things?",
  "Feeling down, depressed, or hopeless?",
  "Trouble falling or staying asleep, or sleeping too much?",
  "Feeling tired or having little energy?",
  "Poor appetite or overeating?",
  "Feeling bad about yourself or that you are a failure?",
  "Trouble concentrating on things?",
  "Moving or speaking so slowly that other people could have noticed?",
  "Thoughts that you would be better off dead?"
];

const Dashboard: React.FC<Props> = ({ stats, setStats, navigateTo }) => {
  const [testPhase, setTestPhase] = useState<'idle' | 'testing' | 'result'>('idle');
  const [activeTest, setActiveTest] = useState<'PHQ9' | 'GAD7' | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [testScore, setTestScore] = useState(0);
  const [scratched, setScratched] = useState(false);
  const [showStreakAnim, setShowStreakAnim] = useState(false);

  const questions = activeTest === 'GAD7' ? GAD7_QUESTIONS : PHQ9_QUESTIONS;
  const progress = ((currentQuestionIdx + 1) / questions.length) * 100;

  const handleAnswer = (points: number) => {
    const newScore = testScore + points;
    if (currentQuestionIdx < questions.length - 1) {
      setTestScore(newScore);
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      // Calculate severity based on average/total
      let severity: 'low' | 'moderate' | 'high' = 'low';
      const maxPossible = questions.length * 3;
      if (newScore > maxPossible * 0.6) severity = 'high';
      else if (newScore > maxPossible * 0.3) severity = 'moderate';
      
      setStats(prev => ({ 
        ...prev, 
        isScreened: true, 
        points: prev.points + 1200, 
        lastTestResult: severity,
        streak: prev.streak + 1
      }));
      setTestPhase('result');
      setShowStreakAnim(true);
      setTimeout(() => setShowStreakAnim(false), 3000);
    }
  };

  const renderRecommendation = () => {
    const res = stats.lastTestResult || 'low';
    const config = {
      high: {
        icon: AlertTriangle,
        color: 'text-red-400',
        bg: 'bg-red-500/10',
        border: 'border-red-500/30',
        title: 'Immediate Protocol Advised',
        desc: 'Your screening indicates significant distress. We strongly recommend speaking with a certified expert today.',
        btn: 'Connect to Therapist',
        tab: AppTab.COUNSELORS
      },
      moderate: {
        icon: Heart,
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/30',
        title: 'Community Support Advised',
        desc: 'Sharing with others can lighten the load. Join our safe circles to talk anonymously.',
        btn: 'Join Safe Circle',
        tab: AppTab.COMMUNITY
      },
      low: {
        icon: CheckCircle2,
        color: 'text-lime-400',
        bg: 'bg-lime-500/10',
        border: 'border-lime-500/30',
        title: 'Maintenance Mode',
        desc: "You're doing great. Keep up the daily hygiene in the Habit Room to stay balanced.",
        btn: 'Open Habit Room',
        tab: AppTab.ACTIVITIES
      }
    }[res];

    return (
      <div className={`mt-4 p-5 ${config.bg} ${config.border} rounded-2xl space-y-4 animate-in slide-in-from-bottom-4 duration-500`}>
        <div className={`flex items-center gap-2 ${config.color} font-black uppercase text-[10px] tracking-widest`}>
          <config.icon size={16} /> {config.title}
        </div>
        <p className="text-sm text-gray-300 font-light leading-relaxed">{config.desc}</p>
        <button 
          onClick={() => navigateTo(config.tab)} 
          className={`w-full py-3 ${config.color.replace('text', 'bg')} text-black font-black rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-xl`}
        >
          {config.btn} <ArrowRight size={14} />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-1000 relative">
      {/* Streak Animation Overlay */}
      {showStreakAnim && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="bg-black/80 backdrop-blur-xl p-10 rounded-[3rem] border border-orange-500/30 flex flex-col items-center animate-in zoom-in-90 duration-500">
             <Flame size={80} className="text-orange-500 animate-bounce mb-4" />
             <h2 className="text-4xl font-black text-white tracking-tighter">STREAK UP!</h2>
             <p className="text-orange-400 font-bold text-xl">Day {stats.streak}</p>
          </div>
        </div>
      )}

      {/* Header with XP & Level Progress */}
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-start px-2">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-white via-white to-white/40 bg-clip-text text-transparent">Dost Hub</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-cyan-400/10 border border-cyan-400/20 rounded-full text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                LVL {stats.level} Voyager
              </div>
              <div className="flex items-center gap-1 text-orange-400 font-black text-xs">
                <Flame size={14} className="animate-pulse" /> {stats.streak} DAY STREAK
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl">
              <Star size={20} className="text-yellow-400 fill-yellow-400/20" />
              <span className="mono text-2xl font-black">{stats.points}</span>
            </div>
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">XP BALANCE</span>
          </div>
        </div>

        {/* Level Progress - Gamified */}
        <div className="px-2 space-y-2">
           <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-600">
              <span>Next Level: {stats.level + 1}</span>
              <span>{Math.round((stats.points / stats.xpToNextLevel) * 100)}%</span>
           </div>
           <div className="relative h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-lime-500 transition-all duration-1000 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
                style={{ width: `${(stats.points / stats.xpToNextLevel) * 100}%` }}
              />
           </div>
        </div>
      </div>

      {/* 1. High-Reward Clinical Screening Section */}
      <div className="relative group px-2">
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-lime-500 rounded-[3rem] blur-2xl opacity-10 group-hover:opacity-30 transition-all duration-1000 animate-pulse" />
        <HolographicCard className="relative overflow-visible border-none bg-black/60 rounded-[2.5rem] w-full min-h-fit">
          <div className="p-8 md:p-10 flex flex-col md:flex-row items-center gap-8">
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 bg-gradient-to-tr from-cyan-400/20 to-fuchsia-400/20 rounded-3xl flex items-center justify-center border border-white/10 shadow-inner">
                <Brain className="text-white animate-pulse" size={48} />
              </div>
              <div className="absolute -top-3 -right-3 bg-lime-400 text-black px-2 py-1 rounded-lg text-[9px] font-black uppercase shadow-lg">+1.2k XP</div>
            </div>
            
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                <span className="px-3 py-1 bg-white/10 border border-white/5 text-white text-[9px] font-black rounded-full uppercase tracking-widest">Clinical Protocol</span>
                <span className="text-lime-400 font-bold text-[10px] uppercase flex items-center gap-1">
                   <Ticket size={14} /> Earn Concert & Canteen Passes
                </span>
              </div>

              {testPhase === 'idle' ? (
                <div className="animate-in fade-in duration-500">
                  <h3 className="text-3xl font-black text-white tracking-tight">Advanced Wellness Screening</h3>
                  <p className="text-gray-400 font-light text-sm leading-relaxed max-w-lg mb-6">
                    Quantify your mental hygiene using verified GAD-7 (Anxiety) and PHQ-9 (Mood) tools. Get personalized protocols and high-tier rewards.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-3">
                    <button 
                      onClick={() => { setActiveTest('GAD7'); setTestPhase('testing'); setCurrentQuestionIdx(0); setTestScore(0); }}
                      className="px-6 py-3 bg-white text-black font-black rounded-2xl transition-all hover:scale-105 active:scale-95 text-xs uppercase tracking-widest shadow-xl"
                    >
                      GAD-7 Test
                    </button>
                    <button 
                      onClick={() => { setActiveTest('PHQ9'); setTestPhase('testing'); setCurrentQuestionIdx(0); setTestScore(0); }}
                      className="px-6 py-3 bg-white/10 text-white border border-white/10 font-black rounded-2xl transition-all hover:scale-105 active:scale-95 text-xs uppercase tracking-widest"
                    >
                      PHQ-9 Test
                    </button>
                  </div>
                </div>
              ) : testPhase === 'testing' ? (
                <div className="w-full space-y-6 animate-in slide-in-from-right-8 duration-500">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-cyan-400">
                       <span>{activeTest} Step {currentQuestionIdx + 1}/{questions.length}</span>
                       <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                       <div className="h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)] transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <h4 className="text-xl font-bold text-white leading-tight">{questions[currentQuestionIdx]}</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {['Not at all', 'Several days', 'More than half', 'Nearly every day'].map((opt, i) => (
                      <button 
                        key={i} 
                        onClick={() => handleAnswer(i)}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 hover:border-cyan-400/40 transition-all text-left group"
                      >
                        <span className="group-hover:text-cyan-400">{opt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="animate-in zoom-in-95 duration-500 space-y-2">
                   <div className="flex items-center gap-2 text-lime-400 font-black uppercase text-xs">
                     <CheckCircle2 size={16} /> Screening Complete
                   </div>
                   <h3 className="text-3xl font-black text-white">Your Wellness Protocol</h3>
                   {renderRecommendation()}
                   <button onClick={() => setTestPhase('idle')} className="mt-4 flex items-center gap-2 text-gray-500 hover:text-white text-[9px] font-black uppercase tracking-widest transition-colors">
                     <RefreshCw size={12} /> New Screening
                   </button>
                </div>
              )}
            </div>
          </div>
        </HolographicCard>
      </div>

      {/* 2. Hub Navigation Grid - Compact & Sized Appropriately */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2">
        <button onClick={() => navigateTo(AppTab.ACTIVITIES)} className="group text-left focus:outline-none transition-transform hover:-translate-y-2 duration-500">
          <HolographicCard className="min-h-[160px] border-white/5 bg-gradient-to-br from-lime-500/5 to-transparent">
            <div className="h-full flex flex-col justify-between p-1">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-lime-500/10 rounded-2xl flex items-center justify-center text-lime-400 border border-lime-500/20 group-hover:scale-110 group-hover:bg-lime-500/20 transition-all shadow-xl">
                  <Activity size={24} />
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black text-gray-500 uppercase tracking-widest">Wellness</div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white tracking-tighter">Habit Room</h3>
                <p className="text-xs text-gray-500 font-light leading-snug">Meditation & Journaling.</p>
              </div>
            </div>
          </HolographicCard>
        </button>

        <button onClick={() => navigateTo(AppTab.COMMUNITY)} className="group text-left focus:outline-none transition-transform hover:-translate-y-2 duration-500">
          <HolographicCard className="min-h-[160px] border-white/5 bg-gradient-to-br from-cyan-500/5 to-transparent">
            <div className="h-full flex flex-col justify-between p-1">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-cyan-400 border border-cyan-400/20 group-hover:scale-110 group-hover:bg-cyan-500/20 transition-all shadow-xl">
                  <MessageCircle size={24} />
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black text-gray-500 uppercase tracking-widest">Support</div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white tracking-tighter">Safe Circles</h3>
                <p className="text-xs text-gray-500 font-light leading-snug">Anonymous AI Moderated Chat.</p>
              </div>
            </div>
          </HolographicCard>
        </button>

        <button onClick={() => navigateTo(AppTab.COUNSELORS)} className="group text-left focus:outline-none transition-transform hover:-translate-y-2 duration-500">
          <HolographicCard className="min-h-[160px] border-white/5 bg-gradient-to-br from-fuchsia-500/5 to-transparent">
            <div className="h-full flex flex-col justify-between p-1">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-fuchsia-500/10 rounded-2xl flex items-center justify-center text-fuchsia-400 border border-fuchsia-500/20 group-hover:scale-110 group-hover:bg-fuchsia-500/20 transition-all shadow-xl">
                  <MapPin size={24} />
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black text-gray-500 uppercase tracking-widest">Expertise</div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white tracking-tighter">Connect Hub</h3>
                <p className="text-xs text-gray-500 font-light leading-snug">Therapist Matching Service.</p>
              </div>
            </div>
          </HolographicCard>
        </button>

        <button onClick={() => navigateTo(AppTab.LIVE)} className="group text-left focus:outline-none transition-transform hover:-translate-y-2 duration-500">
          <HolographicCard className="min-h-[160px] border-white/5 bg-gradient-to-br from-orange-500/5 to-transparent">
            <div className="h-full flex flex-col justify-between p-1">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-400 border border-orange-500/20 group-hover:scale-110 group-hover:bg-orange-500/20 transition-all shadow-xl">
                  <Mic2 size={24} />
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full text-[8px] font-black text-gray-500 uppercase tracking-widest">Voice AI</div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-white tracking-tighter">Dost Voice</h3>
                <p className="text-xs text-gray-300 font-light leading-snug">Spatial Voice Interaction.</p>
              </div>
            </div>
          </HolographicCard>
        </button>
      </div>

      {/* 3. Rewards Section - Scratch Card Style */}
      <div className="px-2 pb-20">
        <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] mb-6 px-4">Daily Rewards Vault</h4>
        <div className="relative">
           <HolographicCard className="p-0 border-none bg-[#0a0a0a] overflow-hidden rounded-[2.5rem]">
             <div className="flex flex-col md:flex-row min-h-[320px]">
                <div className="p-10 flex-1 space-y-4">
                  <div className="flex items-center gap-2 text-yellow-500 font-black uppercase text-[10px] tracking-widest">
                    <Trophy size={14} /> Vault Tier: Elite
                  </div>
                  <h3 className="text-4xl font-black text-white tracking-tighter">Daily Surprise</h3>
                  <p className="text-gray-400 text-sm font-light leading-relaxed max-w-sm">
                    Unlock exclusive canteen discounts, concert tickets, and event passes for maintaining your streaks.
                  </p>
                  <div className="pt-4 flex items-center gap-6">
                    <div className="flex flex-col">
                       <span className="text-white font-black text-xl">12 Days</span>
                       <span className="text-gray-600 text-[8px] font-black uppercase tracking-widest">Current Multiplier 1.5x</span>
                    </div>
                    <div className="w-px h-10 bg-white/10" />
                    <div className="flex flex-col">
                       <span className="text-white font-black text-xl">Silver Tier</span>
                       <span className="text-gray-600 text-[8px] font-black uppercase tracking-widest">Membership Status</span>
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-96 p-8 flex items-center justify-center bg-white/[0.03] border-l border-white/5">
                   {scratched ? (
                     <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-cyan-400 to-fuchsia-600 rounded-3xl flex flex-col items-center justify-center p-8 text-center animate-in zoom-in-90 duration-500 shadow-[0_0_80px_rgba(34,211,238,0.2)]">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-md">
                           <Ticket size={40} className="text-white" />
                        </div>
                        <span className="text-white font-black text-3xl tracking-tighter mb-2 italic">CANTEEN30</span>
                        <span className="text-white/80 text-[10px] font-black uppercase tracking-[0.2em]">30% OFF YOUR NEXT MEAL</span>
                        <div className="mt-8 px-5 py-2.5 bg-black/40 rounded-full text-white text-[9px] font-black uppercase tracking-widest border border-white/10">Redeem Code</div>
                     </div>
                   ) : (
                     <button 
                      onClick={() => setScratched(true)}
                      className="w-full h-full min-h-[220px] bg-zinc-900 rounded-3xl flex flex-col items-center justify-center p-10 text-center cursor-pointer hover:bg-zinc-800 transition-all shadow-inner border border-white/5 relative group overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 to-fuchsia-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Gift size={56} className="text-zinc-600 group-hover:text-cyan-400 group-hover:scale-110 transition-all duration-700" />
                        <span className="mt-6 text-zinc-500 font-black text-[10px] uppercase tracking-[0.3em] group-hover:text-white">Tap to Scratch</span>
                        <div className="mt-4 w-32 h-1 bg-zinc-800 rounded-full overflow-hidden">
                           <div className="w-full h-full bg-cyan-500/20 animate-shimmer" />
                        </div>
                     </button>
                   )}
                </div>
             </div>
           </HolographicCard>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
