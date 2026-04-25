import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scissors, 
  Wind, 
  PenTool, 
  Sparkles, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft, 
  Info, 
  Heart,
  ArrowRight,
  RefreshCw,
  LogOut,
  Droplets
} from 'lucide-react';
import { RitualStep, RitualState } from './types';
import { CORD_CUTTING_CONTENT } from './constants';
import { generateRitualBlessing } from './services/geminiService';

// --- Components ---

const Atmosphere = () => (
  <div className="fixed inset-0 -z-10 bg-[#050508] overflow-hidden">
    <motion.div 
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.3, 0.5, 0.3],
        x: [-20, 20, -20],
        y: [-10, 30, -10],
      }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px]"
    />
    <motion.div 
      animate={{
        scale: [1, 1.3, 1],
        opacity: [0.1, 0.2, 0.1],
        x: [20, -20, 20],
        y: [30, -10, 30],
      }}
      transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
      className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-teal-900/10 rounded-full blur-[150px]"
    />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)]" />
  </div>
);

const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm shadow-xl ${className}`}>
    {children}
  </div>
);

const PlayerCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-[#11111a] border border-white/5 rounded-[40px] p-8 shadow-2xl relative ${className}`}>
    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-600 rounded-full text-[9px] uppercase tracking-wider font-black shadow-[0_0_15px_rgba(79,70,229,0.5)] z-20">
      Guided Experience
    </div>
    {children}
  </div>
);

// --- Ritual Steps ---

const GroundingStep = ({ next }: { next: () => void }) => {
  const [inhale, setInhale] = useState(true);
  
  useEffect(() => {
    const interval = setInterval(() => setInhale(prev => !prev), 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="text-center space-y-8 py-10">
      <div className="space-y-4">
        <h2 className="text-3xl font-light text-white/90 serif italic">Establishing Foundations</h2>
        <p className="text-white/60 max-w-md mx-auto">
          Before we begin, we must ground ourselves. Listen to your breath. Feel the earth supporting you.
        </p>
      </div>

      <div className="relative flex items-center justify-center h-64">
        <motion.div
          animate={{ scale: inhale ? 1.5 : 1, opacity: inhale ? 0.8 : 0.4 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="w-32 h-32 bg-indigo-500/30 rounded-full blur-xl absolute"
        />
        <motion.div
          animate={{ scale: inhale ? 1.2 : 0.8 }}
          transition={{ duration: 4, ease: "easeInOut" }}
          className="w-32 h-32 border-2 border-indigo-400/50 rounded-full flex items-center justify-center text-white font-medium"
        >
          {inhale ? 'Inhale' : 'Exhale'}
        </motion.div>
      </div>

      <button 
        onClick={next}
        className="px-10 py-5 bg-white text-[#0a0502] rounded-full transition-all flex items-center gap-2 mx-auto font-bold tracking-widest uppercase hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] active:scale-95"
      >
        I am grounded <ArrowRight size={18} />
      </button>
    </div>
  );
};

const JournalingStep = ({ value, onChange, next }: { value: string, onChange: (v: string) => void, next: () => void }) => (
  <div className="space-y-6 py-6">
    <div className="space-y-2">
      <h2 className="text-3xl font-light text-white/90 serif italic flex items-center gap-2">
        <PenTool size={24} className="text-indigo-400" /> Expression
      </h2>
      <p className="text-white/60">
        Write everything you want to say to this person or situation. Don't hold back frustrations, desires, or regrets.
      </p>
    </div>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-64 bg-white/5 border border-white/10 rounded-2xl p-6 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none transition-all placeholder:text-white/20"
      placeholder="Start writing here..."
    />
    <button 
      onClick={next}
      disabled={!value.trim()}
      className="w-full py-4 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl transition-all font-medium flex items-center justify-center gap-2"
    >
      Ready to Release <ArrowRight size={18} />
    </button>
  </div>
);

const IntentionStep = ({ state, setState, next }: { state: RitualState, setState: React.Dispatch<React.SetStateAction<RitualState>>, next: () => void }) => {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!state.intention.trim()) return;
    setLoading(true);
    const blessing = await generateRitualBlessing(state.intention, state.journalEntry);
    setState(prev => ({ ...prev, blessing }));
    setLoading(false);
  };

  return (
    <div className="space-y-8 py-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-light text-white/90 serif italic flex items-center gap-2">
          <Sparkles size={24} className="text-indigo-400" /> Personal Intention
        </h2>
        <p className="text-white/60">
          Who or what are you releasing today? Our AI guide will help you craft a unique blessing for your journey.
        </p>
      </div>

      <div className="space-y-4">
        <label className="text-xs uppercase tracking-widest text-indigo-400 font-bold">The Connection</label>
        <input 
          type="text"
          value={state.intention}
          onChange={(e) => setState(prev => ({ ...prev, intention: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
          placeholder="e.g. A past relationship, a toxic habit, professional resentment..."
        />
      </div>

      {state.blessing ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 italic text-indigo-100 font-light leading-loose text-lg"
        >
          "{state.blessing}"
          <button onClick={handleGenerate} className="block mt-4 text-sm text-indigo-400 border-b border-indigo-400/30 hover:text-white hover:border-white transition-all">
            Refine Blessing
          </button>
        </motion.div>
      ) : (
        <button 
          onClick={handleGenerate}
          disabled={!state.intention.trim() || loading}
          className="w-full py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all font-medium flex items-center justify-center gap-2 border border-white/10"
        >
          {loading ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />}
          Generate Your Blessing
        </button>
      )}

      {state.blessing && (
        <button 
          onClick={next}
          className="w-full py-4 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl transition-all font-medium flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
        >
          Onto the Severing <Scissors size={18} />
        </button>
      )}
    </div>
  );
};

const SeveringStep = ({ next }: { next: () => void }) => {
  const [cut, setCut] = useState(false);

  const handleCut = () => {
    setCut(true);
    setTimeout(next, 3000);
  };

  return (
    <div className="text-center space-y-12 py-10 overflow-hidden relative">
      <div className="space-y-4">
        <h2 className="text-3xl font-light text-white/90 serif italic">The Severance</h2>
        <p className="text-white/60">
          Visualize the golden cord between you and the other. With an act of will, sever the bond.
        </p>
      </div>

      <div className="relative h-64 flex items-center justify-center">
        {/* The Cord */}
        {!cut && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute h-1 w-full bg-gradient-to-r from-transparent via-indigo-400 to-transparent blur-[1px]"
          />
        )}
        
        {/* Recoiling Cord */}
        {cut && (
          <>
            <motion.div 
              initial={{ x: 0 }}
              animate={{ x: -400, opacity: 0 }}
              transition={{ duration: 1, ease: "easeIn" }}
              className="absolute left-0 h-1 w-1/2 bg-indigo-400/50"
            />
            <motion.div 
              initial={{ x: 0 }}
              animate={{ x: 400, opacity: 0 }}
              transition={{ duration: 1, ease: "easeIn" }}
              className="absolute right-0 h-1 w-1/2 bg-indigo-400/50"
            />
            <motion.div 
               initial={{ scale: 0, opacity: 0 }}
               animate={{ scale: 4, opacity: 1 }}
               className="absolute w-32 h-32 rounded-full bg-white/20 blur-3xl"
            />
          </>
        )}

        <button 
          onClick={handleCut}
          disabled={cut}
          className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all ${cut ? 'bg-white text-indigo-900 scale-0' : 'bg-white/10 hover:bg-white/20 text-white scale-100 hover:scale-110 shadow-glow cursor-pointer border border-white/30'}`}
        >
          <Scissors size={32} />
        </button>
      </div>

      <p className={`transition-opacity duration-1000 ${cut ? 'opacity-100' : 'opacity-0 text-white/30 italic text-sm'}`}>
        The bond is severed. Your energy returns to you.
      </p>
    </div>
  );
};

const CleansingStep = ({ next }: { next: () => void }) => (
  <div className="text-center space-y-10 py-10">
    <div className="space-y-4">
      <h2 className="text-3xl font-light text-white/90 serif italic">Final Cleansing</h2>
      <p className="text-white/60">
        Imagine a luminescent blanket of protection cloaking you. Feel your reclaimed vitality.
      </p>
    </div>

    <div className="relative flex justify-center">
      <motion.div 
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className="w-48 h-48 rounded-full bg-gradient-to-t from-indigo-500/20 to-teal-500/20 blur-2xl"
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <ShieldCheck size={64} className="text-indigo-300" />
      </div>
    </div>

    <button 
      onClick={next}
      className="px-10 py-4 bg-teal-600 hover:bg-teal-500 text-white rounded-full transition-all font-medium flex items-center gap-2 mx-auto"
    >
      I am restored <Heart size={18} />
    </button>
  </div>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'home' | 'ritual' | 'learn'>('home');
  const [ritualState, setRitualState] = useState<RitualState>({
    step: RitualStep.GROUNDING,
    journalEntry: '',
    intention: '',
    blessing: '',
  });

  const nextStep = () => {
    const steps = Object.values(RitualStep);
    const currentIndex = steps.indexOf(ritualState.step);
    if (currentIndex < steps.length - 1) {
      setRitualState(prev => ({ ...prev, step: steps[currentIndex + 1] }));
    } else {
      setView('home');
      setRitualState({
        step: RitualStep.GROUNDING,
        journalEntry: '',
        intention: '',
        blessing: '',
      });
    }
  };

  const renderRitual = () => {
    switch (ritualState.step) {
      case RitualStep.GROUNDING: return <GroundingStep next={nextStep} />;
      case RitualStep.JOURNALING: return <JournalingStep value={ritualState.journalEntry} onChange={(v) => setRitualState(prev => ({ ...prev, journalEntry: v }))} next={nextStep} />;
      case RitualStep.INTENTION: return <IntentionStep state={ritualState} setState={setRitualState} next={nextStep} />;
      case RitualStep.SEVERING: return <SeveringStep next={nextStep} />;
      case RitualStep.CLEANSING: return <CleansingStep next={nextStep} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen text-white/90 selection:bg-indigo-500/30">
      <Atmosphere />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 px-12 pt-10 flex justify-between items-center z-50">
        <div 
          onClick={() => setView('home')} 
          className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <div className="leading-none">
            <p className="text-[10px] uppercase tracking-[0.3em] text-indigo-300 opacity-80 mb-1">Ritual Sanctuary</p>
            <h2 className="text-xl font-medium tracking-tight serif italic">Caroline Stewart</h2>
          </div>
        </div>
        <div className="flex gap-8 text-[11px] uppercase tracking-widest text-white/50 font-semibold">
          <button 
            onClick={() => setView('home')} 
            className={`hover:text-white transition-colors ${view === 'home' ? 'text-white border-b border-indigo-500 pb-1' : ''}`}
          >
            Spirituality
          </button>
          <button 
            onClick={() => setView('learn')} 
            className={`hover:text-white transition-colors ${view === 'learn' ? 'text-white border-b border-indigo-500 pb-1' : ''}`}
          >
            Insight
          </button>
        </div>
      </nav>

      <main className="relative z-10 w-full min-h-screen">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col md:flex-row items-center min-h-screen px-12 pt-24 pb-12 gap-12"
            >
              {/* Left Column: Editorial */}
              <div className="w-full md:w-[55%] flex flex-col gap-8">
                <div className="space-y-6">
                   <motion.h1 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-6xl md:text-8xl font-serif italic leading-[1.1] text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-slate-400"
                   >
                    The Ritual <br/> of Release
                  </motion.h1>
                  <p className="text-lg md:text-xl text-slate-400 leading-relaxed font-light md:pr-12">
                    {CORD_CUTTING_CONTENT.hero.quote}
                  </p>
                </div>

                {/* Key Takeaways Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <GlassCard className="p-6">
                    <span className="text-[10px] uppercase text-teal-400 tracking-widest font-bold block mb-2">Benefit 01</span>
                    <h3 className="text-sm font-semibold mb-1 uppercase tracking-wider">Emotional Liberation</h3>
                    <p className="text-xs text-slate-400 leading-snug">Sever unhelpful ties that drain your vitality and stunt growth.</p>
                  </GlassCard>
                  <GlassCard className="p-6">
                    <span className="text-[10px] uppercase text-indigo-400 tracking-widest font-bold block mb-2">Benefit 02</span>
                    <h3 className="text-sm font-semibold mb-1 uppercase tracking-wider">Neuro-Reset</h3>
                    <p className="text-xs text-slate-400 leading-snug">Calm stress responses triggered by lingering social rejection.</p>
                  </GlassCard>
                </div>

                <div className="flex flex-wrap gap-6 pt-4">
                  <button 
                    onClick={() => setView('ritual')}
                    className="group px-10 py-4 bg-white text-[#0a0502] rounded-full font-bold text-sm tracking-widest uppercase hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all flex items-center gap-3 active:scale-95"
                  >
                    Start Experience <Scissors className="group-hover:rotate-12 transition-transform" size={16} />
                  </button>
                </div>
              </div>

              {/* Right Column: Visual */}
              <div className="w-full md:w-[45%] flex items-center justify-center">
                <div className="relative group">
                  <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-[80px]" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    className="relative w-64 h-64 md:w-80 md:h-80 rounded-full border border-white/5 flex items-center justify-center backdrop-blur-3xl"
                  >
                    <div className="w-48 h-48 rounded-full border-2 border-dashed border-indigo-500/20 flex items-center justify-center animate-pulse">
                      <div className="w-32 h-32 rounded-full border border-teal-500/30 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500/40 to-teal-400/40 blur-2xl" />
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'ritual' && (
            <motion.div 
              key="ritual"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex items-center justify-center min-h-screen px-6 pt-24"
            >
              <div className="w-full max-w-xl">
                <PlayerCard>
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/5">
                    <div className="flex items-center gap-3 text-indigo-400">
                      <div className="text-[10px] uppercase tracking-widest font-black">
                        Phase 0{Object.values(RitualStep).indexOf(ritualState.step) + 1}
                      </div>
                    </div>
                    <button onClick={() => setView('home')} className="text-white/20 hover:text-white transition-colors">
                      <LogOut size={18} />
                    </button>
                  </div>
                  <div className="min-h-[400px] flex flex-col justify-center">
                    {renderRitual()}
                  </div>
                </PlayerCard>
                
                {/* Progress Bar */}
                <div className="mt-8 flex gap-2">
                  {Object.values(RitualStep).slice(0, -1).map((s, idx) => (
                    <div 
                      key={s} 
                      className={`h-1 flex-1 rounded-full transition-all duration-700 ${Object.values(RitualStep).indexOf(ritualState.step) >= idx ? 'bg-gradient-to-r from-indigo-500 to-teal-400' : 'bg-slate-800'}`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {view === 'learn' && (
            <motion.div 
              key="learn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-32 py-10"
            >
              {/* What is Section */}
              <section className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h2 className="text-4xl serif italic">{CORD_CUTTING_CONTENT.definitions.title}</h2>
                  <p className="text-lg text-white/70 leading-relaxed font-light">
                    {CORD_CUTTING_CONTENT.definitions.description}
                  </p>
                </div>
                <div className="aspect-square rounded-3xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center">
                   <div className="relative">
                      <motion.div 
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="w-48 h-48 rounded-full border border-white/20 flex items-center justify-center"
                      >
                         <Droplets size={48} className="text-indigo-400 animate-pulse" />
                      </motion.div>
                   </div>
                </div>
              </section>

              {/* Signs & Benefits */}
              <section className="grid md:grid-cols-2 gap-8">
                <GlassCard className="space-y-6">
                  <h3 className="text-2xl serif italic text-indigo-300">Signs of Unhealthy Cording</h3>
                  <ul className="space-y-4">
                    {CORD_CUTTING_CONTENT.signs.map((sign, i) => (
                      <li key={i} className="flex gap-3 text-white/70 text-sm">
                        <span className="text-indigo-500">•</span> {sign}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
                <GlassCard className="space-y-6">
                  <h3 className="text-2xl serif italic text-teal-300">Benefits of the Ritual</h3>
                  <ul className="space-y-4">
                    {CORD_CUTTING_CONTENT.benefits.map((benefit, i) => (
                      <li key={i} className="flex gap-3 text-white/70 text-sm">
                        <span className="text-teal-500">•</span> {benefit}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </section>

              {/* FAQs */}
              <section className="space-y-12">
                 <h2 className="text-center text-4xl serif italic">Common Questions</h2>
                 <div className="space-y-4">
                    {CORD_CUTTING_CONTENT.faqs.map((faq, i) => (
                      <GlassCard key={i} className="!p-6">
                         <h4 className="text-lg font-bold mb-2">{faq.question}</h4>
                         <p className="text-white/60 font-light">{faq.answer}</p>
                      </GlassCard>
                    ))}
                 </div>
              </section>

              <div className="text-center py-20 border-t border-white/10">
                <button 
                   onClick={() => setView('ritual')}
                   className="px-12 py-5 bg-indigo-500 text-white rounded-full font-bold text-lg hover:bg-indigo-400 transition-all flex items-center gap-3 mx-auto"
                >
                  Ready to begin? <ArrowRight />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 px-12 py-6 border-t border-white/5 bg-black/40 backdrop-blur-md flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 gap-4">
        <div className="flex gap-6 uppercase tracking-[0.2em] font-bold">
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></span> Intention Setting</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(45,212,191,0.8)]"></span> Symbolic Severing</span>
          <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Energy Cleansing</span>
        </div>
        <p className="italic opacity-60">"Changing your individual energy—not the other person's."</p>
      </footer>
    </div>
  );
}
