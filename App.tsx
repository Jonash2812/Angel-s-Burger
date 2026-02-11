
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AppView, GameState, Plushie, Rarity, Memory } from './types';
import { MASTER_PLUSHIES, RANKS, INTRO_TEXTS, SHOP_MOVES, ICONS } from './constants';
import { getSoulResonance, getMemoryMapInsights, manifestMemoryImage } from './services/geminiService';
import { sound } from './services/audioService';

// --- STYLES & UI CONSTANTS ---
const UI = {
  glass: "bg-white/40 backdrop-blur-3xl border border-white/80 shadow-[0_32px_120px_-20px_rgba(244,63,94,0.2)] rounded-[50px]",
  button: "active:scale-95 transition-all duration-300 disabled:opacity-40",
  textPink: "bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 bg-clip-text text-transparent font-black",
  card: "bg-white/70 backdrop-blur-md rounded-[32px] border border-white/50 shadow-sm p-6 hover:bg-white/90 transition-colors duration-500",
};

// --- CORE UTILS ---
const Wrap = ({ children, title, subtitle }: { children?: React.ReactNode; title?: string; subtitle?: string }) => (
  <div className="h-full flex flex-col view-transition">
    <div className="mb-8 px-2">
      {title && <h2 className="text-4xl font-black text-gray-800 leading-none tracking-tighter">{title}</h2>}
      {subtitle && <p className="text-[11px] font-black text-rose-500/60 uppercase tracking-[0.4em] mt-3">{subtitle}</p>}
    </div>
    <div className="flex-1 overflow-y-auto custom-scroll px-2 pb-16">
      {children}
    </div>
  </div>
);

// --- VIEW COMPONENTS ---

const Dashboard = ({ state, dispatch }: { state: GameState; dispatch: any }) => {
  const activePet = useMemo(() => state.inv.find(p => p.id === state.activePetId) || state.inv[0], [state.inv, state.activePetId]);
  const isNight = new Date().getHours() > 18 || new Date().getHours() < 6;

  return (
    <div className="space-y-10 pb-12">
      <header className="flex justify-between items-end">
        <div className="relative group">
          <h2 className="text-5xl font-black text-gray-800 leading-[0.85] tracking-tighter">
            {isNight ? 'Starbound,' : 'Awakened,'} <br/>
            <span className={UI.textPink}>Angel.</span>
          </h2>
          <div className="absolute -top-6 -right-12 text-rose-500/10 w-20 h-20 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
             {isNight ? ICONS.DREAM : ICONS.LINK}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Harmony</div>
          <div className="text-3xl font-black text-rose-500 tabular-nums tracking-tighter">{state.resonanceScore}%</div>
        </div>
      </header>

      {/* Hero: Active Spirit Partner */}
      <div 
        onClick={() => { sound.playSfx('click'); dispatch.setView(AppView.PET_ROOM); }}
        className="relative h-72 rounded-[60px] overflow-hidden group cursor-pointer shadow-2xl transition-all hover:scale-[1.02] active:scale-95 border border-white/60"
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${isNight ? 'from-indigo-950 via-purple-900 to-black' : 'from-rose-100 via-white to-pink-50'} opacity-95 transition-colors duration-1000`}></div>
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
           <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-rose-400/20 blur-[100px] animate-pulse"></div>
           <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-purple-400/20 blur-[80px] animate-pulse [animation-delay:2s]"></div>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-[150px] drop-shadow-[0_25px_60px_rgba(244,63,94,0.5)] animate-float animate-glow`}>
            {activePet?.icon || '💠'}
          </div>
          <div className="absolute bottom-10 px-8 py-3 bg-white/10 backdrop-blur-2xl rounded-full border border-white/20 shadow-xl">
            <p className={`text-[11px] font-black uppercase tracking-[0.3em] ${isNight ? 'text-white' : 'text-rose-600'}`}>
              {activePet?.name || "Initializing..."}
            </p>
          </div>
        </div>
      </div>

      {/* Feature Grids */}
      <div className="grid grid-cols-4 gap-5">
        {[
          { id: AppView.GACHA, icon: ICONS.CLAW, label: 'CLAW' },
          { id: AppView.SHOP, icon: ICONS.ARMORY, label: 'STORE' },
          { id: AppView.BATTLE, icon: ICONS.BATTLE, label: 'GUARD' },
          { id: AppView.SOUL_LINK, icon: ICONS.LINK, label: 'LINK' },
          { id: AppView.SHRINE, icon: ICONS.SHRINE, label: 'SHRINE' },
          { id: AppView.CATALOG, icon: ICONS.INDEX, label: 'INDEX' },
          { id: AppView.DREAM_TAP, icon: ICONS.DREAM, label: 'DREAM' },
          { id: AppView.MEMORY_MAP, icon: ICONS.MAP, label: 'MAP' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => { sound.playSfx('click'); dispatch.setView(item.id); }}
            className="aspect-square bg-white/60 rounded-[35px] flex flex-col items-center justify-center transition-all hover:scale-110 shadow-sm border border-white/80 active:scale-90 group"
          >
            <div className="w-7 h-7 text-rose-500/70 group-hover:text-rose-500 transition-colors mb-2">{item.icon}</div>
            <span className="text-[8px] font-black text-rose-400 tracking-tighter uppercase">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Manifestation Card */}
      <div className={`${UI.card} relative group overflow-hidden`}>
        <div className="absolute top-0 right-0 p-10 text-rose-500/5 group-hover:scale-[4] transition-transform duration-[2000ms] ease-out">{ICONS.SHRINE}</div>
        <div className="relative z-10">
          <h3 className="text-[11px] font-black text-rose-500 uppercase tracking-[0.4em] mb-3">Void Manifestation</h3>
          <p className="text-base font-bold text-gray-800 leading-tight mb-8">Draw a high-fidelity vision from your saturated memories.</p>
          <button
            onClick={() => { sound.playSfx('powerup'); dispatch.manifest(); }}
            className="w-full bg-gray-900 text-white py-5 rounded-[28px] font-black text-[11px] tracking-[0.3em] hover:bg-rose-600 transition-all shadow-2xl shadow-rose-200/50 uppercase active:scale-[0.98]"
          >
            Initiate Synthesis (200 ⭐)
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APPLICATION ---

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [isMuted, setIsMuted] = useState(false);
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('angels_world_vercel_v1');
    if (saved) return JSON.parse(saved);
    return {
      stars: 1500, lvl: 1, xp: 0, milk: 100, inv: [MASTER_PLUSHIES[0]], ownedMoves: [0], ehp: 100,
      discoveredIds: [1], logs: ["Resonance protocol active on Vercel Edge."], lastSaved: Date.now(),
      dailyStreak: 1, memories: [], achievements: [], resonanceScore: 100, activePetId: 1
    };
  });
  const [toastMsg, setToastMsg] = useState('');

  const save = useCallback((newState: GameState) => {
    localStorage.setItem('angels_world_vercel_v1', JSON.stringify(newState));
  }, []);

  const addLog = (msg: string) => {
    const log = `[${new Date().toLocaleTimeString()}] ${msg}`;
    setState(prev => {
      const newState = { ...prev, logs: [log, ...prev.logs].slice(0, 100) };
      save(newState);
      return newState;
    });
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const dispatch = {
    setView,
    toast: showToast,
    addStars: (val: number) => {
      setState(prev => {
        const newState = { ...prev, stars: prev.stars + val };
        save(newState);
        return newState;
      });
    },
    dealDmg: (val: number, isCrit: boolean) => {
      sound.playSfx('hit');
      setState(prev => {
        let ehp = prev.ehp - (isCrit ? val * 2 : val);
        let stars = prev.stars;
        let xp = prev.xp;
        if (ehp <= 0) {
          ehp = 100;
          stars += 400;
          xp += 75;
          sound.playSfx('win');
          addLog("Corruption Bales Reclaimed. High-resonance stars synthesized.");
        }
        const newState = { ...prev, ehp, stars, xp, milk: Math.max(0, prev.milk - 10) };
        save(newState);
        return newState;
      });
    },
    addToInv: (item: Plushie) => {
      setState(prev => {
        const discovered = prev.discoveredIds.includes(item.id) ? prev.discoveredIds : [...prev.discoveredIds, item.id];
        const newState = { ...prev, inv: [...prev.inv, item], discoveredIds: discovered };
        addLog(`Fragment bonded: ${item.name}`);
        save(newState);
        return newState;
      });
    },
    manifest: async () => {
      if (state.stars < 200) return showToast("Stars required: 200");
      const concept = prompt("Input memory fragment for synthesis:");
      if (!concept) return;

      showToast("Channeling Saturated Void...");
      const url = await manifestMemoryImage(concept);
      
      if (url) {
        const newMem: Memory = {
          id: Date.now().toString(),
          title: concept,
          description: "Synthesized via Vercel Edge Intelligence.",
          imageUrl: url,
          date: Date.now()
        };
        setState(prev => {
          const newState = { ...prev, stars: prev.stars - 200, memories: [...prev.memories, newMem] };
          save(newState);
          return newState;
        });
        setView(AppView.SHRINE);
        sound.playSfx('win');
      } else {
        showToast("Synthesis disrupted.");
      }
    }
  };

  useEffect(() => {
    const regenLoop = setInterval(() => {
      setState(prev => {
        if (prev.milk < 100) {
          const newState = { ...prev, milk: Math.min(100, prev.milk + 4) };
          save(newState);
          return newState;
        }
        return prev;
      });
    }, 15000);
    return () => clearInterval(regenLoop);
  }, [save]);

  if (showIntro) return (
    <div className="bg-[#fff9fa] h-screen w-screen fixed inset-0 z-[99999] flex flex-col items-center justify-center p-16 text-center animate-in fade-in duration-1000">
       <div className="text-rose-500 w-40 h-40 mb-12 animate-float animate-glow">
          {ICONS.LINK}
       </div>
       <h1 className="playfair text-7xl text-rose-600 font-black mb-6 tracking-tighter">Angel's World</h1>
       <p className="jetbrains text-[11px] tracking-[0.8em] text-rose-300 uppercase mb-20 ml-[0.8em]">Transcendence Genesis</p>
       
       <div className="max-w-sm mb-20">
          <p className="text-base text-gray-500 font-bold italic leading-relaxed animate-pulse">
            "{INTRO_TEXTS[Math.floor(Date.now()/5000) % INTRO_TEXTS.length].text}"
          </p>
       </div>

       <button 
         onClick={() => { setShowIntro(false); sound.playBgm(); }}
         className="group relative bg-gray-900 text-white px-24 py-8 rounded-full font-black text-xs tracking-[0.4em] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] hover:scale-110 active:scale-95 transition-all overflow-hidden"
       >
         <span className="relative z-10">ENTER WORLD</span>
         <div className="absolute inset-0 bg-rose-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
       </button>
    </div>
  );

  return (
    <div className="h-screen w-screen flex flex-col relative overflow-hidden bg-[#fff9fb]">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
        {Array.from({length: 12}).map((_, i) => (
          <div 
            key={i} 
            className="absolute animate-float text-rose-200 w-10 h-10" 
            style={{
              top: `${Math.random()*100}%`,
              left: `${Math.random()*100}%`,
              animationDuration: `${8+Math.random()*15}s`,
              animationDelay: `${Math.random()*8}s`,
            }}
          >
            {ICONS.LINK}
          </div>
        ))}
      </div>

      {toastMsg && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-[3000] bg-gray-900 text-white px-12 py-6 rounded-full text-[10px] font-black tracking-[0.5em] shadow-2xl animate-in fade-in slide-in-from-top-12 border border-white/10 uppercase">
          {toastMsg}
        </div>
      )}

      {/* GLOBAL HUD */}
      <div className="h-36 px-12 pt-16 flex justify-between items-center relative z-50">
        <div className="flex flex-col">
           <div className="flex items-center gap-6 mb-3">
              <div className="bg-gray-900 text-white px-6 py-2.5 rounded-full text-[10px] font-black tracking-[0.2em] uppercase shadow-2xl border border-white/10">
                {RANKS[state.lvl-1]}
              </div>
              <button onClick={() => setIsMuted(sound.toggleMute())} className="text-rose-500 w-7 h-7 hover:scale-125 transition-transform active:rotate-12">
                {isMuted ? ICONS.MUTE : ICONS.UNMUTE}
              </button>
           </div>
           <div className="jetbrains text-sm font-black text-gray-800 flex items-center gap-5">
              <span className="text-rose-500 tracking-tighter opacity-80 uppercase text-[10px]">Stars</span> {state.stars.toLocaleString()}
              <div className="w-1.5 h-1.5 rounded-full bg-rose-200"></div>
              <span className="text-rose-400 uppercase tracking-tighter text-[10px]">Level {state.lvl}</span>
           </div>
        </div>
        <div className="text-right flex flex-col items-end">
           <div className="text-[10px] font-black text-rose-400/50 uppercase tracking-[0.4em] mb-2">Sync Saturation</div>
           <div className="w-44 h-2.5 bg-white rounded-full overflow-hidden border border-rose-100/50 shadow-inner">
              <div className="h-full bg-gradient-to-r from-rose-500 via-pink-400 to-rose-400 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(244,63,94,0.3)]" style={{ width: `${state.milk}%` }}></div>
           </div>
        </div>
      </div>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 px-10 pt-4 pb-40 relative z-10 overflow-hidden">
        <div className={UI.glass + " h-full overflow-hidden p-12"}>
           {view === AppView.HOME && <Dashboard state={state} dispatch={dispatch} />}
           {view === AppView.BATTLE && <BattleView state={state} dispatch={dispatch} />}
           {view === AppView.SHRINE && <ShrineView state={state} />}
           {view === AppView.SOUL_LINK && <SoulLinkView />}
           {view === AppView.GACHA && <ClawMachineView state={state} dispatch={dispatch} />}
           {view === AppView.SHOP && <ShopView state={state} dispatch={dispatch} />}
           {view === AppView.INVENTORY && <InventoryView state={state} dispatch={dispatch} />}
           {view === AppView.CATALOG && <CatalogView state={state} />}
           {view === AppView.DREAM_TAP && <DreamTapView dispatch={dispatch} />}
           {view === AppView.MEMORY_MAP && <MemoryMapView />}
           {view === AppView.PET_ROOM && <PetRoomView state={state} dispatch={dispatch} />}
           {view === AppView.DIARY && <DiaryView state={state} />}
        </div>
      </main>

      {/* DOCK BAR */}
      <nav className="fixed bottom-16 left-1/2 -translate-x-1/2 bg-white/60 backdrop-blur-3xl border border-white/80 px-12 py-8 rounded-full shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] flex gap-14 z-[2000] animate-in slide-in-from-bottom-24 duration-[1000ms] ease-out">
        {[
          { id: AppView.HOME, icon: ICONS.HOME },
          { id: AppView.BATTLE, icon: ICONS.BATTLE },
          { id: AppView.SHRINE, icon: ICONS.SHRINE },
          { id: AppView.SOUL_LINK, icon: ICONS.LINK },
          { id: AppView.GACHA, icon: ICONS.CLAW },
        ].map(item => (
          <button 
            key={item.id} 
            onClick={() => { sound.playSfx('click'); setView(item.id); }}
            className={`w-8 h-8 transition-all duration-700 ${view === item.id ? 'scale-[1.7] -translate-y-5 text-rose-500 drop-shadow-[0_15px_30px_rgba(244,63,94,0.4)]' : 'opacity-20 grayscale hover:opacity-50 hover:scale-110'}`}
          >
            {item.icon}
          </button>
        ))}
      </nav>
    </div>
  );
}

// --- SUB-VIEW COMPONENTS (REFACTORED) ---

const BattleView = ({ state, dispatch }: { state: GameState; dispatch: any }) => {
  const [shaking, setShaking] = useState(false);
  const handleAttack = (m: any) => {
    setShaking(true);
    dispatch.dealDmg(m.dmg, Math.random() < 0.25);
    setTimeout(() => setShaking(false), 400);
  };

  return (
    <Wrap title="Heart Guard" subtitle="Dissolve the void entities that linger">
      <div className={`relative mb-12 transition-transform duration-75 ${shaking ? 'animate-shake' : ''}`}>
        <div className="bg-slate-900 rounded-[60px] p-16 text-center border-8 border-white shadow-2xl overflow-hidden relative group">
           <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(244,63,94,0.15),transparent_80%)] animate-pulse"></div>
           <div className="text-[140px] drop-shadow-[0_0_60px_rgba(244,63,94,0.5)] mb-10 animate-float opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000">👺</div>
           <div className="relative z-10">
              <p className="text-[10px] font-black text-rose-500 tracking-[0.6em] uppercase mb-6">Entity Core v.Void</p>
              <div className="h-5 w-full bg-slate-800 rounded-full overflow-hidden border border-white/5 shadow-inner">
                 <div className="h-full bg-gradient-to-r from-rose-700 via-rose-500 to-rose-400 transition-all duration-700" style={{ width: `${state.ehp}%` }}></div>
              </div>
              <p className="jetbrains text-xs font-bold mt-6 text-rose-500/60 tabular-nums uppercase tracking-widest">Resonance: {state.ehp}%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {state.ownedMoves.map(mid => {
          const m = SHOP_MOVES.find(x => x.id === mid)!;
          return (
            <button
              key={mid}
              onClick={() => handleAttack(m)}
              className="bg-white p-10 rounded-[45px] shadow-sm border border-white/50 hover:border-rose-300 group flex flex-col items-center text-center transition-all active:scale-95"
            >
              <div className="text-4xl mb-4 group-hover:scale-125 group-hover:rotate-6 transition-transform duration-500">{m.icon}</div>
              <div className="font-black text-[10px] text-gray-800 uppercase tracking-tighter mb-3">{m.name}</div>
              <div className="text-rose-500 font-black text-[13px] bg-rose-50 px-5 py-2 rounded-full shadow-sm">-{m.dmg} ATK</div>
            </button>
          );
        })}
      </div>
    </Wrap>
  );
};

const SoulLinkView = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  
  useEffect(() => { scroll.current?.scrollTo({top: scroll.current.scrollHeight, behavior: 'smooth'}); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    setMessages(prev => [...prev, { role: 'user', text: input }]);
    const currentInput = input;
    setInput('');
    setLoading(true);
    const res = await getSoulResonance(currentInput, messages.map(m => ({ role: m.role, parts: [{text: m.text}] })));
    setMessages(prev => [...prev, { role: 'model', text: res || "Soul frequency lost..." }]);
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col">
       <div ref={scroll} className="flex-1 space-y-10 overflow-y-auto mb-8 pr-4 custom-scroll scroll-smooth">
         {messages.length === 0 && (
           <div className="h-full flex flex-col items-center justify-center opacity-20 space-y-6">
              <div className="w-20 h-20 text-rose-500 animate-pulse">{ICONS.LINK}</div>
              <p className="text-[11px] font-black uppercase tracking-[0.5em]">Establishing Connection...</p>
           </div>
         )}
         {messages.map((m, i) => (
           <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} view-transition`}>
             <div className={`p-8 rounded-[40px] text-sm font-bold leading-relaxed max-w-[85%] shadow-xl ${m.role === 'user' ? 'bg-gray-900 text-white border border-white/10' : 'bg-white text-gray-800 border border-rose-100'}`}>
               {m.text}
             </div>
           </div>
         ))}
         {loading && (
           <div className="flex justify-start animate-in fade-in">
             <div className="bg-rose-50/50 p-8 rounded-[40px] flex gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-300 animate-bounce"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-bounce [animation-delay:0.4s]"></div>
             </div>
           </div>
         )}
       </div>
       <div className="flex gap-5">
         <input 
           value={input} 
           onChange={e => setInput(e.target.value)} 
           onKeyDown={e => e.key === 'Enter' && send()} 
           placeholder="Speak into the void..." 
           className="flex-1 bg-white border-2 border-rose-50 rounded-[35px] px-10 py-6 text-sm font-bold outline-none focus:ring-8 focus:ring-rose-100/30 transition-all shadow-inner" 
         />
         <button onClick={send} className="bg-gray-900 text-white w-20 h-20 rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform">
            <div className="w-8 h-8">{ICONS.LINK}</div>
         </button>
       </div>
    </div>
  );
};

// --- STABILIZED COMPONENT STUBS ---

const ShrineView = ({ state }: { state: GameState }) => (
  <Wrap title="Sacred Shrine" subtitle="High-fidelity vision manifests">
    <div className="grid grid-cols-1 gap-10">
      {state.memories.length === 0 ? (
        <div className="py-32 text-center opacity-10 space-y-6">
           <div className="w-24 h-24 mx-auto">{ICONS.SHRINE}</div>
           <p className="text-[11px] font-black uppercase tracking-[0.5em]">The shrine is silent.</p>
        </div>
      ) : (
        state.memories.slice().reverse().map(mem => (
          <div key={mem.id} className="bg-white rounded-[60px] overflow-hidden shadow-2xl border-4 border-white group view-transition">
            <div className="relative overflow-hidden aspect-square">
               <img src={mem.imageUrl} alt={mem.title} className="w-full h-full object-cover transition-transform duration-[3000ms] group-hover:scale-110" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            </div>
            <div className="p-10">
              <h4 className="font-black text-2xl text-gray-800 mb-3 tracking-tight">{mem.title}</h4>
              <p className="text-[10px] text-rose-500 font-black uppercase tracking-[0.4em] mb-6 opacity-60">{new Date(mem.date).toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'})}</p>
              <p className="text-sm text-gray-500 leading-relaxed italic font-medium">"{mem.description}"</p>
            </div>
          </div>
        ))
      )}
    </div>
  </Wrap>
);

const ClawMachineView = ({state, dispatch}: any) => {
  const [playing, setPlaying] = useState(false);
  const handlePlay = () => {
    if (state.stars < 100) return dispatch.toast("Stars required: 100");
    setPlaying(true); dispatch.addStars(-100); sound.playSfx('powerup');
    setTimeout(() => {
       const p = MASTER_PLUSHIES[Math.floor(Math.random() * MASTER_PLUSHIES.length)];
       dispatch.addToInv(p); setPlaying(false); sound.playSfx('win');
    }, 3000);
  };
  return (
    <Wrap title="Spirit Claw" subtitle="Extract fragments of existence from the void">
      <div className="flex flex-col items-center py-16 space-y-16">
        <div className={`w-64 h-64 bg-rose-50/50 rounded-[70px] flex items-center justify-center text-[120px] shadow-inner border-4 border-rose-100 transition-all ${playing ? 'animate-bounce' : 'animate-float animate-glow'}`}>
           {playing ? '🏗️' : '🛸'}
        </div>
        <button onClick={handlePlay} disabled={playing} className="bg-rose-500 text-white px-20 py-8 rounded-full font-black text-xs tracking-[0.4em] shadow-2xl active:scale-95 disabled:grayscale transition-all uppercase">
          {playing ? 'EXTRACTING SOUL...' : 'BEGIN EXTRACTION (100 ⭐)'}
        </button>
      </div>
    </Wrap>
  );
};

const ShopView = ({state, dispatch}: any) => (
  <Wrap title="The Arsenal" subtitle="Equip your spirit with celestial power">
    <div className="space-y-6">
      {SHOP_MOVES.map(m => (
        <div key={m.id} className="bg-white/80 p-8 rounded-[45px] flex justify-between items-center shadow-xl border border-white hover:border-rose-200 transition-all group">
          <div className="text-5xl group-hover:rotate-12 group-hover:scale-110 transition-transform duration-500">{m.icon}</div>
          <div className="flex-1 px-8">
            <div className="font-black text-xs text-gray-800 uppercase tracking-tighter mb-2">{m.name}</div>
            <div className="text-[10px] text-gray-400 italic leading-tight">{m.desc}</div>
          </div>
          {state.ownedMoves.includes(m.id) ? <span className="text-[10px] font-black text-rose-200 uppercase tracking-widest">Equipped</span> :
          <button onClick={() => dispatch.buyMove?.(m)} className="bg-rose-50 text-rose-500 px-8 py-3 rounded-full font-black text-[11px] active:scale-90 transition-transform shadow-sm hover:bg-rose-100">{m.price}⭐</button>}
        </div>
      ))}
    </div>
  </Wrap>
);

const InventoryView = ({state, dispatch}: any) => (
  <Wrap title="Shelf" subtitle="Spirit fragments currently synchronized">
    <div className="grid grid-cols-3 gap-6">
      {state.inv.map((p: any) => (
        <button 
          key={p.id} 
          onClick={() => { sound.playSfx('click'); dispatch.setView(AppView.PET_ROOM); }}
          className={`bg-white/90 p-8 rounded-[50px] flex flex-col items-center transition-all hover:scale-110 border border-white shadow-xl active:scale-90 ${state.activePetId === p.id ? 'ring-8 ring-rose-100/50' : ''}`}
        >
          <div className="text-5xl mb-4 drop-shadow-lg">{p.icon}</div>
          <div className="text-[9px] font-black text-gray-400 text-center uppercase tracking-tighter leading-none">{p.name}</div>
        </button>
      ))}
    </div>
  </Wrap>
);

const CatalogView = ({state}: any) => <Wrap title="Index" subtitle="The grand archive of saturated echoes"><div className="grid grid-cols-4 gap-6">{MASTER_PLUSHIES.map(p => <div key={p.id} className={`aspect-square rounded-[30px] flex items-center justify-center text-3xl transition-all ${state.discoveredIds.includes(p.id) ? 'bg-white shadow-xl border border-rose-50' : 'bg-gray-100/30 opacity-10 scale-90'}`}>{state.discoveredIds.includes(p.id) ? p.icon : '?'}</div>)}</div></Wrap>;
const DreamTapView = ({dispatch}: any) => <Wrap title="Dream Tap" subtitle="Synthesize fragments via direct interaction"><div className="h-80 flex items-center justify-center text-9xl animate-pulse cursor-pointer filter drop-shadow-[0_0_50px_rgba(244,63,94,0.4)]" onClick={() => { sound.playSfx('click'); dispatch.addStars(1); }}>🍭</div><p className="text-center text-[11px] font-black text-rose-400 tracking-[0.5em] animate-pulse">RESONATE TO HARVEST</p></Wrap>;
const MemoryMapView = () => <Wrap title="Echo Map" subtitle="Search your physical coordinate for resonance"><div className="bg-rose-50 h-72 rounded-[60px] flex flex-col items-center justify-center p-12 text-center space-y-8 shadow-inner border border-rose-100">
  <div className="text-7xl text-rose-200 animate-float">{ICONS.MAP}</div>
  <button className="bg-white text-rose-600 px-12 py-4 rounded-full font-black text-[11px] shadow-2xl uppercase tracking-[0.3em] active:scale-95 transition-all">SCAN COORDINATES</button>
</div></Wrap>;
const PetRoomView = ({state}: any) => <Wrap title="Sanctum" subtitle="Bond with the primary spirit fragment"><div className="flex-1 flex flex-col items-center justify-center py-16">
  <div className="text-[200px] animate-float drop-shadow-[0_40px_100px_rgba(244,63,94,0.4)] animate-glow">{state.inv.find((p:any)=>p.id===state.activePetId)?.icon || '💠'}</div>
  <p className="mt-24 text-[11px] font-black text-rose-400 uppercase tracking-[0.8em] animate-pulse">CHANNELING BOND...</p>
</div></Wrap>;
const DiaryView = ({state}: any) => <Wrap title="System Logs" subtitle="Internal audit of memory resonance"><div className="space-y-4">{state.logs.map((l:any, i:any) => <div key={i} className="text-[10px] font-bold text-gray-400 jetbrains bg-white/40 p-5 rounded-[30px] border border-white/60 shadow-sm">{l}</div>)}</div></Wrap>;
