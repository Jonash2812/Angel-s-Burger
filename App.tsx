
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AppView, GameState, Plushie, Rarity, Memory } from './types';
import { MASTER_PLUSHIES, RANKS, INTRO_TEXTS, SHOP_MOVES, ICONS } from './constants';
import { getSoulResonance, getMemoryMapInsights, manifestMemoryImage } from './services/geminiService';
import { sound } from './services/audioService';

// --- STYLES ---
const UI = {
  glass: "bg-white/30 backdrop-blur-3xl border border-white/50 shadow-2xl rounded-[40px]",
  button: "active:scale-90 transition-all duration-300 disabled:opacity-40",
  textPink: "bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent font-black",
  card: "bg-white/60 backdrop-blur-md rounded-[32px] border border-white shadow-sm p-5",
};

// --- CORE UTILS ---
const Wrap = ({ children, title, subtitle }: { children?: React.ReactNode; title?: string; subtitle?: string }) => (
  <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="mb-6 px-2">
      {title && <h2 className="text-3xl font-black text-gray-800 leading-none tracking-tight">{title}</h2>}
      {subtitle && <p className="text-[10px] font-bold text-rose-400 uppercase tracking-[0.3em] mt-2">{subtitle}</p>}
    </div>
    <div className="flex-1 overflow-y-auto custom-scroll px-2 pb-12">
      {children}
    </div>
  </div>
);

const IconWrapper = ({ icon, className = "w-6 h-6" }: { icon: React.ReactNode; className?: string }) => (
  <div className={`${className} flex items-center justify-center`}>{icon}</div>
);

// --- VIEW COMPONENTS ---

const Dashboard = ({ state, dispatch }: { state: GameState; dispatch: any }) => {
  const activePet = useMemo(() => state.inv.find(p => p.id === state.activePetId) || state.inv[0], [state.inv, state.activePetId]);
  const isNight = new Date().getHours() > 18 || new Date().getHours() < 6;

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-start">
        <div className="relative group">
          <h2 className="text-4xl font-black text-gray-800 leading-[0.9] tracking-tighter">
            {isNight ? 'Evening,' : 'Daylight,'} <br/>
            <span className={UI.textPink}>Angel.</span>
          </h2>
          <div className="absolute -top-4 -right-10 text-rose-500/20 w-12 h-12 group-hover:rotate-12 transition-transform">
             {isNight ? ICONS.DREAM : ICONS.CLAW}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Resonance</div>
          <div className="text-2xl font-black text-rose-500 tabular-nums">{state.resonanceScore}%</div>
        </div>
      </header>

      {/* Main Companion Display */}
      <div 
        onClick={() => dispatch.setView(AppView.PET_ROOM)}
        className="relative h-64 rounded-[50px] overflow-hidden group cursor-pointer shadow-2xl shadow-rose-100 transition-all hover:scale-[1.01] active:scale-95 border border-white/40"
      >
        <div className={`absolute inset-0 bg-gradient-to-br ${isNight ? 'from-slate-900 via-purple-900 to-indigo-900' : 'from-rose-50 via-white to-pink-100'} opacity-90 transition-colors duration-1000`}></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-[120px] drop-shadow-[0_20px_50px_rgba(255,182,193,0.6)] animate-float ${isNight ? 'filter grayscale brightness-150' : ''}`}>
            {activePet?.icon || '💠'}
          </div>
          <div className="absolute bottom-8 px-6 py-2 bg-white/20 backdrop-blur-xl rounded-full border border-white/30">
            <p className={`text-[10px] font-black uppercase tracking-widest ${isNight ? 'text-white' : 'text-rose-500'}`}>
              {activePet?.name || "Initializing Companion..."}
            </p>
          </div>
        </div>
      </div>

      {/* Action Grid */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { id: AppView.GACHA, icon: ICONS.CLAW, label: 'CLAW', bg: 'bg-rose-50' },
          { id: AppView.SHOP, icon: ICONS.ARMORY, label: 'STORE', bg: 'bg-rose-50' },
          { id: AppView.BATTLE, icon: ICONS.BATTLE, label: 'GUARD', bg: 'bg-rose-50' },
          { id: AppView.SOUL_LINK, icon: ICONS.LINK, label: 'LINK', bg: 'bg-rose-50' },
          { id: AppView.SHRINE, icon: ICONS.SHRINE, label: 'SHRINE', bg: 'bg-rose-50' },
          { id: AppView.CATALOG, icon: ICONS.INDEX, label: 'INDEX', bg: 'bg-rose-50' },
          { id: AppView.DREAM_TAP, icon: ICONS.DREAM, label: 'DREAM', bg: 'bg-rose-50' },
          { id: AppView.MEMORY_MAP, icon: ICONS.MAP, label: 'MAP', bg: 'bg-rose-50' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => { sound.playSfx('click'); dispatch.setView(item.id); }}
            className={`aspect-square ${item.bg} rounded-[32px] flex flex-col items-center justify-center transition-all hover:scale-105 shadow-sm border border-white/60 active:scale-90`}
          >
            <div className="w-6 h-6 text-rose-500 mb-1.5">{item.icon}</div>
            <span className="text-[8px] font-black text-rose-400 tracking-tighter uppercase">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Manifestation Section */}
      <div className={`${UI.card} overflow-hidden relative group bg-white/80`}>
        <div className="absolute top-0 right-0 p-8 text-rose-500/5 group-hover:scale-[3] transition-transform duration-1000 ease-out">{ICONS.SHRINE}</div>
        <h3 className="text-[10px] font-black text-rose-400 tracking-widest uppercase mb-2">Manifestation</h3>
        <p className="text-sm font-bold text-gray-800 leading-snug">Draw a vision from the saturated void.</p>
        <button
          onClick={() => dispatch.manifest()}
          className="w-full mt-6 bg-gray-900 text-white py-4 rounded-[24px] font-black text-[10px] tracking-widest hover:bg-rose-600 transition-colors shadow-2xl shadow-rose-200 uppercase"
        >
          Begin Ritual (200 ⭐)
        </button>
      </div>
    </div>
  );
};

// --- CORE APP ---

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [isMuted, setIsMuted] = useState(false);
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('angels_world_v4');
    if (saved) return JSON.parse(saved);
    return {
      stars: 1500, lvl: 1, xp: 0, milk: 100, inv: [MASTER_PLUSHIES[0]], ownedMoves: [0], ehp: 100,
      discoveredIds: [1], logs: ["Awakening protocol initialized."], lastSaved: Date.now(),
      dailyStreak: 1, memories: [], achievements: [], resonanceScore: 100, activePetId: 1
    };
  });
  const [toastMsg, setToastMsg] = useState('');

  const save = useCallback((newState: GameState) => {
    localStorage.setItem('angels_world_v4', JSON.stringify(newState));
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
          stars += 350;
          xp += 60;
          sound.playSfx('win');
          addLog("Guardian Reclaimed. Saturated stars harvested.");
        }
        const newState = { ...prev, ehp, stars, xp, milk: Math.max(0, prev.milk - 12) };
        save(newState);
        return newState;
      });
    },
    addToInv: (item: Plushie) => {
      setState(prev => {
        const discovered = prev.discoveredIds.includes(item.id) ? prev.discoveredIds : [...prev.discoveredIds, item.id];
        const newState = { ...prev, inv: [...prev.inv, item], discoveredIds: discovered };
        addLog(`Fragment found: ${item.name}`);
        save(newState);
        return newState;
      });
    },
    manifest: async () => {
      if (state.stars < 200) return showToast("Insufficient stars! ⭐");
      const concept = prompt("Describe the vision you seek to manifest:");
      if (!concept) return;

      sound.playSfx('powerup');
      showToast("Channeling memory void...");
      const url = await manifestMemoryImage(concept);
      
      if (url) {
        const newMem: Memory = {
          id: Date.now().toString(),
          title: concept,
          description: "Synthesized from fragment echoes.",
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
        showToast("Ritual disrupted. Try again.");
      }
    }
  };

  useEffect(() => {
    const passiveRegen = setInterval(() => {
      setState(prev => {
        if (prev.milk < 100) {
          const newState = { ...prev, milk: Math.min(100, prev.milk + 3) };
          save(newState);
          return newState;
        }
        return prev;
      });
    }, 12000);
    return () => clearInterval(passiveRegen);
  }, [save]);

  if (showIntro) return (
    <div className="bg-white h-screen w-screen fixed inset-0 z-[99999] flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-1000">
       <div className="text-rose-500 w-32 h-32 mb-10 animate-float">
          {ICONS.LINK}
       </div>
       <h1 className="playfair text-6xl text-rose-500 font-black mb-4 tracking-tighter">Angel's World</h1>
       <p className="jetbrains text-[10px] tracking-[0.6em] text-gray-400 uppercase mb-16">Transcendent Awakening</p>
       <div className="max-w-xs mb-16 space-y-4">
          <p className="text-sm text-gray-500 font-medium italic animate-pulse">"{INTRO_TEXTS[Math.floor(Date.now()/5000) % INTRO_TEXTS.length].text}"</p>
       </div>
       <button 
         onClick={() => { setShowIntro(false); sound.playBgm(); }}
         className="group relative bg-gray-900 text-white px-20 py-7 rounded-full font-black text-xs tracking-widest shadow-[0_20px_40px_rgba(0,0,0,0.1)] hover:scale-105 active:scale-95 transition-all overflow-hidden"
       >
         <span className="relative z-10">AWAKEN SOUL</span>
         <div className="absolute inset-0 bg-rose-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
       </button>
    </div>
  );

  return (
    <div className="h-screen w-screen flex flex-col relative overflow-hidden bg-[#fff9fa]">
      {/* Atmosphere particles */}
      <div className="fixed inset-0 pointer-events-none opacity-20 z-0">
        {Array.from({length: 15}).map((_, i) => (
          <div 
            key={i} 
            className="absolute animate-float text-rose-300 w-8 h-8" 
            style={{
              top: `${Math.random()*100}%`,
              left: `${Math.random()*100}%`,
              animationDuration: `${7+Math.random()*12}s`,
              animationDelay: `${Math.random()*5}s`,
            }}
          >
            {ICONS.LINK}
          </div>
        ))}
      </div>

      {toastMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[3000] bg-gray-900 text-white px-10 py-5 rounded-full text-[9px] font-black tracking-[0.4em] shadow-2xl animate-in fade-in slide-in-from-top-12 border border-white/10 uppercase">
          {toastMsg}
        </div>
      )}

      {/* HUD */}
      <div className="h-32 px-10 pt-12 flex justify-between items-center relative z-50">
        <div className="flex flex-col">
           <div className="flex items-center gap-4 mb-2">
              <div className="bg-gray-900 text-white px-5 py-2 rounded-full text-[9px] font-black tracking-widest uppercase shadow-xl border border-white/10">
                {RANKS[state.lvl-1] || "TRANSCENDENT"}
              </div>
              <button onClick={() => setIsMuted(sound.toggleMute())} className="text-rose-500 w-6 h-6 hover:scale-110 transition-transform">
                {isMuted ? ICONS.MUTE : ICONS.UNMUTE}
              </button>
           </div>
           <div className="jetbrains text-xs font-black text-gray-800 flex items-center gap-4">
              <span className="text-rose-500 tracking-tighter">STARS</span> {state.stars.toLocaleString()}
              <div className="w-1 h-1 rounded-full bg-rose-200"></div>
              <span className="text-rose-400 uppercase tracking-tighter">Lvl {state.lvl}</span>
           </div>
        </div>
        <div className="text-right flex flex-col items-end">
           <div className="text-[9px] font-black text-rose-400 uppercase tracking-widest mb-1.5 opacity-60">Saturation</div>
           <div className="w-36 h-2 bg-white rounded-full overflow-hidden border border-rose-50 shadow-inner">
              <div className="h-full bg-gradient-to-r from-rose-500 to-pink-400 transition-all duration-700 ease-out" style={{ width: `${state.milk}%` }}></div>
           </div>
        </div>
      </div>

      {/* VIEWPORT */}
      <main className="flex-1 px-8 pt-2 pb-36 relative z-10">
        <div className="h-full bg-white/50 backdrop-blur-3xl rounded-[60px] border border-white shadow-[0_40px_100px_-20px_rgba(255,182,193,0.3)] overflow-hidden p-10">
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

      {/* NAVIGATION DOCK */}
      <nav className="fixed bottom-14 left-1/2 -translate-x-1/2 bg-white/60 backdrop-blur-2xl border border-white/80 px-10 py-7 rounded-full shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] flex gap-12 z-[2000] animate-in slide-in-from-bottom-20 duration-1000 ease-out">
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
            className={`w-7 h-7 transition-all duration-500 ${view === item.id ? 'scale-150 -translate-y-4 text-rose-500 drop-shadow-[0_10px_20px_rgba(244,63,94,0.3)]' : 'opacity-20 grayscale hover:opacity-50'}`}
          >
            {item.icon}
          </button>
        ))}
      </nav>
    </div>
  );
}

// --- SUB-VIEW COMPONENTS ---

const BattleView = ({ state, dispatch }: { state: GameState; dispatch: any }) => {
  const [shaking, setShaking] = useState(false);
  const handleAttack = (m: any) => {
    setShaking(true);
    dispatch.dealDmg(m.dmg, Math.random() < 0.25);
    setTimeout(() => setShaking(false), 300);
  };

  return (
    <Wrap title="Heart Guard" subtitle="Banish the voids from your memory lane">
      <div className={`relative mb-10 transition-transform duration-75 ${shaking ? 'animate-shake' : ''}`}>
        <div className="bg-gray-900 rounded-[50px] p-12 text-center border-4 border-white/10 shadow-2xl overflow-hidden relative group">
           <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(244,63,94,0.1),transparent_80%)] animate-pulse"></div>
           <div className="text-[120px] drop-shadow-[0_0_50px_rgba(244,63,94,0.4)] mb-8 animate-float filter brightness-125 grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000">👺</div>
           <div className="relative z-10">
              <p className="text-[9px] font-black text-rose-500 tracking-[0.5em] uppercase mb-5">Entity Fragment v.Null</p>
              <div className="h-4 w-full bg-gray-800/50 rounded-full overflow-hidden border border-white/5 shadow-inner">
                 <div className="h-full bg-gradient-to-r from-rose-600 via-rose-500 to-pink-400 transition-all duration-500" style={{ width: `${state.ehp}%` }}></div>
              </div>
              <p className="jetbrains text-xs font-bold mt-5 text-rose-500/80 tabular-nums">RESONANCE AT {state.ehp}%</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {state.ownedMoves.map(mid => {
          const m = SHOP_MOVES.find(x => x.id === mid)!;
          return (
            <button
              key={mid}
              onClick={() => handleAttack(m)}
              className="bg-white p-7 rounded-[40px] shadow-sm border border-white/40 hover:border-rose-200 group flex flex-col items-center text-center transition-all active:scale-95"
            >
              <div className="text-3xl mb-3 group-hover:scale-125 transition-transform duration-500">{m.icon}</div>
              <div className="font-black text-[9px] text-gray-800 uppercase tracking-tighter mb-2">{m.name}</div>
              <div className="text-rose-500 font-black text-[11px] bg-rose-50 px-3 py-1 rounded-full">-{m.dmg} ATK</div>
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
    setMessages(prev => [...prev, { role: 'model', text: res || "Connection hazy..." }]);
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col">
       <div ref={scroll} className="flex-1 space-y-8 overflow-y-auto mb-6 pr-2 custom-scroll scroll-smooth">
         {messages.length === 0 && (
           <div className="h-full flex flex-col items-center justify-center opacity-30 space-y-4">
              <div className="w-16 h-16 text-rose-500">{ICONS.LINK}</div>
              <p className="text-[10px] font-black uppercase tracking-widest">Awaiting Resonance...</p>
           </div>
         )}
         {messages.map((m, i) => (
           <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4`}>
             <div className={`p-6 rounded-[35px] text-xs font-bold leading-relaxed max-w-[85%] ${m.role === 'user' ? 'bg-gray-900 text-white' : 'bg-white text-gray-800 shadow-sm border border-rose-50'}`}>
               {m.text}
             </div>
           </div>
         ))}
         {loading && (
           <div className="flex justify-start animate-in fade-in">
             <div className="bg-rose-50 p-6 rounded-[35px] flex gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-300 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-rose-400 animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 rounded-full bg-rose-500 animate-bounce [animation-delay:0.4s]"></div>
             </div>
           </div>
         )}
       </div>
       <div className="flex gap-4">
         <input 
           value={input} 
           onChange={e => setInput(e.target.value)} 
           onKeyDown={e => e.key === 'Enter' && send()} 
           placeholder="Whisper into the world..." 
           className="flex-1 bg-white border border-rose-50 rounded-[30px] px-8 py-5 text-xs font-bold outline-none focus:ring-4 focus:ring-rose-100 transition-all shadow-sm" 
         />
         <button onClick={send} className="bg-gray-900 text-white w-16 h-16 rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform">
            <div className="w-6 h-6">{ICONS.LINK}</div>
         </button>
       </div>
    </div>
  );
};

const ShrineView = ({ state }: { state: GameState }) => (
  <Wrap title="Sacred Shrine" subtitle="Manifested visions of the saturated void">
    <div className="grid grid-cols-1 gap-8">
      {state.memories.length === 0 ? (
        <div className="py-24 text-center opacity-20 space-y-4">
           <div className="w-16 h-16 mx-auto">{ICONS.SHRINE}</div>
           <p className="text-[10px] font-black uppercase tracking-[0.4em]">The shrine is silent.</p>
        </div>
      ) : (
        state.memories.slice().reverse().map(mem => (
          <div key={mem.id} className="bg-white rounded-[50px] overflow-hidden shadow-2xl border border-white group animate-in zoom-in duration-1000">
            <div className="relative overflow-hidden aspect-square">
               <img src={mem.imageUrl} alt={mem.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="p-8">
              <h4 className="font-black text-xl text-gray-800 mb-2 leading-tight">{mem.title}</h4>
              <p className="text-[9px] text-rose-500 font-black uppercase tracking-widest mb-4 opacity-70">{new Date(mem.date).toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'})}</p>
              <p className="text-xs text-gray-500 leading-relaxed italic font-medium">"{mem.description}"</p>
            </div>
          </div>
        ))
      )}
    </div>
  </Wrap>
);

// Simplified Logic Handlers for Remaining Views (Stabilized)
const ClawMachineView = ({state, dispatch}: any) => {
  const [playing, setPlaying] = useState(false);
  const handlePlay = () => {
    if (state.stars < 100) return dispatch.toast("Insufficient stars!");
    setPlaying(true); dispatch.addStars(-100); sound.playSfx('powerup');
    setTimeout(() => {
       const p = MASTER_PLUSHIES[Math.floor(Math.random() * MASTER_PLUSHIES.length)];
       dispatch.addToInv(p); setPlaying(false); sound.playSfx('win');
    }, 2500);
  };
  return (
    <Wrap title="Claw Machine" subtitle="Retrieve spirit fragments from the saturation">
      <div className="flex flex-col items-center py-10 space-y-12">
        <div className={`w-48 h-48 bg-rose-50 rounded-[60px] flex items-center justify-center text-8xl shadow-inner border-4 border-rose-100 ${playing ? 'animate-bounce' : 'animate-float'}`}>
           {playing ? '🏗️' : '🛸'}
        </div>
        <button onClick={handlePlay} disabled={playing} className="bg-rose-500 text-white px-16 py-6 rounded-full font-black text-xs tracking-widest shadow-2xl active:scale-95 disabled:grayscale">
          {playing ? 'EXTRACTING...' : 'EXTRACT (100 ⭐)'}
        </button>
      </div>
    </Wrap>
  );
};

const ShopView = ({state, dispatch}: any) => (
  <Wrap title="The Store" subtitle="Enhance your transcendental arsenal">
    <div className="space-y-4">
      {SHOP_MOVES.map(m => (
        <div key={m.id} className="bg-white p-7 rounded-[40px] flex justify-between items-center shadow-sm group hover:border-rose-200 border border-white transition-all">
          <div className="text-4xl group-hover:rotate-12 transition-transform">{m.icon}</div>
          <div className="flex-1 px-6"><div className="font-black text-xs text-gray-800 uppercase mb-1">{m.name}</div><div className="text-[9px] text-gray-400 italic">{m.desc}</div></div>
          {state.ownedMoves.includes(m.id) ? <span className="text-[9px] font-black text-rose-200">ACQUIRED</span> :
          <button onClick={() => dispatch.buyMove?.(m)} className="bg-rose-50 text-rose-500 px-6 py-2 rounded-full font-black text-[10px] active:scale-90 transition-transform">{m.price}⭐</button>}
        </div>
      ))}
    </div>
  </Wrap>
);

const InventoryView = ({state, dispatch}: any) => (
  <Wrap title="Collection" subtitle="Synchronized spirit partners">
    <div className="grid grid-cols-3 gap-5">
      {state.inv.map((p: any) => (
        <button 
          key={p.id} 
          onClick={() => { sound.playSfx('click'); dispatch.setView(AppView.PET_ROOM); }}
          className={`bg-white p-6 rounded-[40px] flex flex-col items-center transition-all hover:scale-105 border border-white shadow-sm active:scale-90 ${state.activePetId === p.id ? 'ring-4 ring-rose-100' : ''}`}
        >
          <div className="text-4xl mb-3">{p.icon}</div>
          <div className="text-[8px] font-black text-gray-400 text-center uppercase tracking-tighter leading-none">{p.name}</div>
        </button>
      ))}
    </div>
  </Wrap>
);

const CatalogView = ({state}: any) => <Wrap title="Index" subtitle="The grand archive of saturated fragments"><div className="grid grid-cols-4 gap-4">{MASTER_PLUSHIES.map(p => <div key={p.id} className={`aspect-square rounded-[24px] flex items-center justify-center text-xl ${state.discoveredIds.includes(p.id) ? 'bg-white shadow-sm border border-rose-50' : 'bg-gray-100/50 opacity-20'}`}>{state.discoveredIds.includes(p.id) ? p.icon : '?'}</div>)}</div></Wrap>;
const DreamTapView = ({dispatch}: any) => <Wrap title="Dream Tap" subtitle="Harvest crystal echoes"><div className="h-64 flex items-center justify-center text-8xl animate-pulse cursor-pointer" onClick={() => dispatch.addStars(1)}>🍭</div><p className="text-center text-[10px] font-black text-rose-300">TAP TO HARVEST</p></Wrap>;
const MemoryMapView = () => <Wrap title="Echo Map" subtitle="Locate resonance points in your region"><div className="bg-rose-50 h-56 rounded-[50px] flex flex-col items-center justify-center p-10 text-center space-y-4">
  <div className="text-5xl text-rose-200">{ICONS.MAP}</div>
  <button className="bg-white text-rose-500 px-8 py-3 rounded-full font-black text-[10px] shadow-sm uppercase tracking-widest">SCAN RESONANCE</button>
</div></Wrap>;
const PetRoomView = ({state}: any) => <Wrap title="Sanctum" subtitle="Commune with your current fragment"><div className="flex-1 flex flex-col items-center justify-center py-10">
  <div className="text-[160px] animate-float drop-shadow-[0_20px_40px_rgba(244,63,94,0.3)]">{state.inv.find((p:any)=>p.id===state.activePetId)?.icon || '💠'}</div>
  <p className="mt-16 text-[10px] font-black text-rose-400 uppercase tracking-[0.5em] animate-pulse">Bonding in progress...</p>
</div></Wrap>;
const DiaryView = ({state}: any) => <Wrap title="System" subtitle="Internal resonance logs"><div className="space-y-3">{state.logs.map((l:any, i:any) => <div key={i} className="text-[9px] font-bold text-gray-400 jetbrains bg-white/50 p-4 rounded-3xl border border-white/40">{l}</div>)}</div></Wrap>;
