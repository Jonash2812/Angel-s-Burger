
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AppView, GameState, Plushie, Rarity } from './types';
import { MASTER_PLUSHIES, RANKS, INTRO_TEXTS, SHOP_MOVES } from './constants';
import { getSoulResonance, getMemoryMapInsights } from './services/geminiService';
import { sound } from './services/audioService';

// --- STYLES & ANIMATIONS ---
const styles = {
  glass: "bg-white/40 backdrop-blur-2xl border border-white/60 shadow-xl",
  card: "bg-white/80 backdrop-blur-md rounded-[32px] border border-white shadow-sm p-4",
  button: "active:scale-95 transition-all duration-200 disabled:opacity-50",
  gradientText: "bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent"
};

// --- COMPONENTS ---

// Moving Wrap outside App to fix TypeScript children prop validation errors
const Wrap = ({ children, title }: { children: React.ReactNode; title?: string }) => (
  <div className="h-full flex flex-col">
    {title && <h2 className="text-2xl font-black text-gray-800 mb-6 px-2">{title}</h2>}
    <div className="flex-1 overflow-y-auto custom-scroll px-2 pb-10">
      {children}
    </div>
  </div>
);

const ParticleBackground = () => {
  const [particles, setParticles] = useState<any[]>([]);
  useEffect(() => {
    const icons = ['❤️', '✨', '🌸', '☁️', '💎', '🍬'];
    const p = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      icon: icons[Math.floor(Math.random() * icons.length)],
      left: Math.random() * 100,
      duration: 8 + Math.random() * 12,
      delay: Math.random() * 10,
      size: 12 + Math.random() * 24
    }));
    setParticles(p);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.left}vw`,
            '--duration': `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            fontSize: `${p.size}px`,
            opacity: 0.2
          } as any}
        >
          {p.icon}
        </div>
      ))}
    </div>
  );
};

const HUD = ({ state, onMute, isMuted }: { state: GameState, onMute: () => void, isMuted: boolean }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-24 px-6 pt-8 flex justify-between items-center bg-transparent relative z-50">
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-1">
          <div className="bg-gradient-to-r from-pink-500 to-rose-400 text-white px-3 py-1 rounded-full text-[10px] font-black tracking-tighter uppercase shadow-lg shadow-pink-200">
            {RANKS[state.lvl - 1] || "TRANSCENDENT"}
          </div>
          <button onClick={onMute} className="text-xl hover:scale-110 transition-transform">{isMuted ? '🔇' : '🔊'}</button>
        </div>
        <div className="jetbrains text-xs font-black text-gray-800 flex items-center gap-2">
          <span className="text-yellow-500">⭐</span> {state.stars.toLocaleString()}
          <span className="w-1.5 h-1.5 rounded-full bg-pink-300 opacity-40"></span>
          <span className="text-pink-500">LVL</span> {state.lvl}
        </div>
      </div>

      <div className="flex flex-col items-center">
        <div className="jetbrains text-2xl font-black text-pink-600 tabular-nums drop-shadow-sm">
          {time.getHours().toString().padStart(2, '0')}:{time.getMinutes().toString().padStart(2, '0')}
        </div>
        <div className="w-24 h-1.5 bg-white/50 rounded-full overflow-hidden mt-1 border border-white/40">
          <div 
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-300 transition-all duration-700" 
            style={{ width: `${state.xp}%` }} 
          />
        </div>
      </div>

      <div className="flex flex-col items-end w-20">
        <div className="flex items-center gap-1 mb-1">
          <span className="text-[9px] font-black text-pink-400 tracking-widest uppercase">Milk</span>
          <span className="text-[10px]">🥛</span>
        </div>
        <div className="w-full h-1.5 bg-white/50 rounded-full overflow-hidden border border-white/40">
          <div 
            className="h-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-700" 
            style={{ width: `${state.milk}%` }} 
          />
        </div>
      </div>
    </div>
  );
};

// --- VIEWS ---

const DashboardView = ({ state, dispatch }: { state: GameState, dispatch: any }) => {
  const activePet = useMemo(() => state.inv.find(p => p.id === state.activePetId) || state.inv[0], [state.inv, state.activePetId]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-10">
      <div className="flex justify-between items-start">
        <div className="relative">
          <h2 className="text-4xl font-black text-gray-800 leading-tight">Mabuhay, <br/><span className={styles.gradientText}>Angel.</span></h2>
          <div className="absolute -top-1 -right-4 text-2xl animate-bounce">✨</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Streak</div>
          <div className="text-xl font-black text-pink-500">🔥 {state.dailyStreak}</div>
        </div>
      </div>

      {/* Main Feature Highlight */}
      <div 
        onClick={() => dispatch.setView(AppView.PET_ROOM)}
        className="relative h-48 rounded-[40px] overflow-hidden group cursor-pointer shadow-2xl shadow-pink-100 transition-transform active:scale-95"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-pink-100 to-rose-100 animate-pulse-slow"></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-7xl mb-2 drop-shadow-2xl animate-float">
            {activePet?.icon || '🧸'}
          </div>
          <p className="text-xs font-black text-pink-600 tracking-widest uppercase bg-white/50 px-4 py-1 rounded-full backdrop-blur-md">
            {activePet?.name || "No Companion"}
          </p>
        </div>
        <div className="absolute bottom-4 right-6 text-[10px] font-bold text-pink-400">ENTER ROOM →</div>
      </div>

      {/* Grid Menu */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { id: AppView.GACHA, icon: '🎡', label: 'CLAW', color: 'bg-orange-100 text-orange-500' },
          { id: AppView.SHOP, icon: '🏪', label: 'STORE', color: 'bg-blue-100 text-blue-500' },
          { id: AppView.BATTLE, icon: '⚔️', label: 'BATTLE', color: 'bg-rose-100 text-rose-500' },
          { id: AppView.SOUL_LINK, icon: '✨', label: 'SOUL', color: 'bg-purple-100 text-purple-500' },
          { id: AppView.CATALOG, icon: '📖', label: 'INDEX', color: 'bg-emerald-100 text-emerald-500' },
          { id: AppView.MEMORY_MAP, icon: '📍', label: 'MAP', color: 'bg-cyan-100 text-cyan-500' },
          { id: AppView.DREAM_TAP, icon: '🍭', label: 'GAME', color: 'bg-amber-100 text-amber-500' },
          { id: AppView.DIARY, icon: '📓', label: 'LOGS', color: 'bg-slate-100 text-slate-500' },
        ].map(app => (
          <button
            key={app.id}
            onClick={() => { sound.playSfx('click'); dispatch.setView(app.id); }}
            className={`aspect-square ${app.color} rounded-[32px] p-2 flex flex-col items-center justify-center transition-all hover:scale-110 active:scale-90 shadow-sm border border-white`}
          >
            <span className="text-2xl mb-1">{app.icon}</span>
            <span className="text-[8px] font-black uppercase tracking-widest">{app.label}</span>
          </button>
        ))}
      </div>

      <div className={`${styles.card} bg-gradient-to-br from-white to-pink-50 p-6`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[10px] font-black text-gray-400 tracking-widest uppercase">Resonance Protocol</h3>
          <span className="animate-ping w-2 h-2 rounded-full bg-pink-500"></span>
        </div>
        <p className="text-sm font-semibold text-gray-700 leading-relaxed italic">"Ang pagmamahal ay parang code; kailangan ng regular update para hindi mag-crash."</p>
        <button
          onClick={() => { sound.playSfx('powerup'); dispatch.doEffort(); }}
          className="w-full mt-6 bg-gray-900 text-white py-4 rounded-3xl font-black text-[10px] tracking-widest hover:bg-pink-600 transition-colors shadow-xl"
        >
          SEND HEARTPULSE (+30 XP)
        </button>
      </div>
    </div>
  );
};

const PetRoomView = ({ state, dispatch }: { state: GameState, dispatch: any }) => {
  const activePet = state.inv.find(p => p.id === state.activePetId) || state.inv[0];
  const [isPetting, setIsPetting] = useState(false);

  const handlePet = () => {
    if (!activePet) return;
    setIsPetting(true);
    sound.playSfx('powerup');
    dispatch.addStars(1);
    setTimeout(() => setIsPetting(false), 500);
  };

  if (!activePet) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-10 space-y-4">
        <div className="text-6xl">🫙</div>
        <p className="font-bold text-gray-400">Empty room... visit the Claw Machine to find a companion!</p>
        <button onClick={() => dispatch.setView(AppView.GACHA)} className="bg-pink-500 text-white px-6 py-2 rounded-full font-bold">GO TO CLAW</button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-6 animate-in zoom-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-800">{activePet.name}</h2>
          <span className="text-[10px] font-black text-pink-500 uppercase tracking-widest">{activePet.rarity} Companion</span>
        </div>
        <button onClick={() => dispatch.setView(AppView.INVENTORY)} className="text-xs font-bold text-pink-400 bg-pink-50 px-3 py-1 rounded-full">SWAP</button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <div 
          onClick={handlePet}
          className={`text-[120px] cursor-pointer transition-all duration-300 drop-shadow-2xl ${isPetting ? 'scale-125 rotate-6' : 'animate-float hover:scale-110'}`}
        >
          {activePet.icon}
        </div>
        
        {isPetting && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            {['❤️', '✨', '🌸'].map((e, i) => (
              <span key={i} className="absolute animate-ping text-2xl" style={{ top: `${Math.random()*40-20}px`, left: `${Math.random()*40-20}px` }}>{e}</span>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-2">Tap to Pet & Bond</p>
          <div className="bg-white/80 backdrop-blur-md px-6 py-2 rounded-full border border-pink-100 shadow-sm flex items-center gap-2">
            <span className="text-xs font-black text-pink-500">BOND LEVEL</span>
            <div className="w-20 h-1.5 bg-pink-100 rounded-full overflow-hidden">
              <div className="h-full bg-pink-500" style={{ width: '65%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DreamTapMinigame = ({ dispatch }: { dispatch: any }) => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bubbles, setBubbles] = useState<any[]>([]);

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(15);
    setBubbles([]);
    sound.playSfx('powerup');
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setIsPlaying(false);
          dispatch.addStars(score * 2);
          sound.playSfx('win');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    
    const bubbleTimer = setInterval(() => {
      setBubbles(prev => [...prev, {
        id: Date.now(),
        left: 10 + Math.random() * 80,
        top: 10 + Math.random() * 80,
        icon: ['🍬', '🍭', '⭐', '🌸'][Math.floor(Math.random() * 4)]
      }].slice(-10));
    }, 400);

    return () => { clearInterval(timer); clearInterval(bubbleTimer); };
  }, [isPlaying, score, dispatch]);

  const pop = (id: number) => {
    sound.playSfx('click');
    setScore(s => s + 1);
    setBubbles(prev => prev.filter(b => b.id !== id));
  };

  return (
    <div className="h-full flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
      <div className="text-center z-10">
        <h2 className="text-3xl font-black text-pink-600 mb-1 uppercase tracking-tighter italic">Dream Tap</h2>
        <p className="text-[10px] font-black text-gray-400 tracking-widest mb-6">GRAB SWEETS FOR STARS</p>
        
        {!isPlaying ? (
          <div className="space-y-4">
             {score > 0 && <p className="font-black text-2xl text-pink-500">Score: {score}! (+{score*2} ⭐)</p>}
             <button onClick={startGame} className="bg-gray-900 text-white px-10 py-4 rounded-[32px] font-black text-xs tracking-widest shadow-xl">START GAME</button>
          </div>
        ) : (
          <div className="flex gap-10">
            <div>
              <div className="text-[10px] font-black text-gray-400">TIME</div>
              <div className="text-3xl font-black text-rose-500 tabular-nums">{timeLeft}s</div>
            </div>
            <div>
              <div className="text-[10px] font-black text-gray-400">STARS</div>
              <div className="text-3xl font-black text-amber-500 tabular-nums">{score}</div>
            </div>
          </div>
        )}
      </div>

      {isPlaying && bubbles.map(b => (
        <button
          key={b.id}
          onClick={() => pop(b.id)}
          className="absolute text-4xl animate-in zoom-in duration-300 hover:scale-125 transition-transform p-4"
          style={{ left: `${b.left}%`, top: `${b.top}%` }}
        >
          {b.icon}
        </button>
      ))}
    </div>
  );
};

// --- MAIN APP LOGIC ---

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [isMuted, setIsMuted] = useState(false);
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('angelos_transcend_v3');
    if (saved) return JSON.parse(saved);
    return {
      stars: 1000, lvl: 1, xp: 0, milk: 100, inv: [MASTER_PLUSHIES[0]], ownedMoves: [0], ehp: 100,
      discoveredIds: [1], logs: ["Transcendence Protocol Active."], lastSaved: Date.now(),
      dailyStreak: 1, mood: 'Neutral', activePetId: 1
    };
  });
  const [toastMsg, setToastMsg] = useState('');

  const save = useCallback((newState: GameState) => {
    localStorage.setItem('angelos_transcend_v3', JSON.stringify(newState));
  }, []);

  const handleMute = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const log = `[${time}] ${msg}`;
    setState(prev => {
      const newState = { ...prev, logs: [...prev.logs, log].slice(-50) };
      save(newState);
      return newState;
    });
  };

  const checkLvl = (s: GameState) => {
    let { lvl, xp } = s;
    while (xp >= 100) {
      lvl++;
      xp -= 100;
      sound.playSfx('win');
      addLog(`RANK UP: ${RANKS[lvl - 1] || 'LEGEND'}`);
      showToast(`LEVEL UP! New Rank: ${RANKS[lvl - 1]}`);
    }
    return { ...s, lvl, xp };
  };

  // Dispatch functions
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
    addToInv: (item: Plushie) => {
      setState(prev => {
        const disc = prev.discoveredIds.includes(item.id) ? prev.discoveredIds : [...prev.discoveredIds, item.id];
        const newState = { ...prev, inv: [...prev.inv, item], discoveredIds: disc };
        addLog(`Found ${item.name}`);
        save(newState);
        return newState;
      });
    },
    buyMove: (m: any) => {
      if (state.stars < m.price) return showToast("Kulang ang Stars! ⭐");
      sound.playSfx('powerup');
      setState(prev => {
        const newState = { ...prev, stars: prev.stars - m.price, ownedMoves: [...prev.ownedMoves, m.id] };
        addLog(`Acquired ${m.name}`);
        save(newState);
        return newState;
      });
    },
    doEffort: () => {
      if (state.milk < 15) return showToast("Kailangan ng pahinga... 🥛");
      setState(prev => {
        const newState = { ...prev, xp: prev.xp + 30, milk: prev.milk - 15 };
        const leveled = checkLvl(newState);
        save(leveled);
        return leveled;
      });
    },
    dealDmg: (val: number, isCrit: boolean) => {
      sound.playSfx('hit');
      setState(prev => {
        let ehp = prev.ehp - val;
        let stars = prev.stars;
        let xp = prev.xp;
        if (ehp <= 0) {
          ehp = 100;
          stars += 250;
          xp += 60;
          sound.playSfx('win');
          addLog("Guardian Reclaimed.");
        }
        const newState = { ...prev, ehp, stars, xp, milk: Math.max(0, prev.milk - 20) };
        const leveled = checkLvl(newState);
        save(leveled);
        return leveled;
      });
    },
    setActivePet: (id: number) => {
       setState(prev => {
         const newState = { ...prev, activePetId: id };
         save(newState);
         return newState;
       });
       showToast("Pet Swapped!");
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setState(prev => {
        if (prev.milk < 100) {
          const newState = { ...prev, milk: Math.min(100, prev.milk + 1.5) };
          save(newState);
          return newState;
        }
        return prev;
      });
    }, 8000);
    return () => clearInterval(timer);
  }, [save]);

  const renderView = () => {
    switch (view) {
      case AppView.HOME: return <DashboardView state={state} dispatch={dispatch} />;
      case AppView.PET_ROOM: return <PetRoomView state={state} dispatch={dispatch} />;
      case AppView.DREAM_TAP: return <DreamTapMinigame dispatch={dispatch} />;
      case AppView.GACHA: return <Wrap title="Kitty Claw"><ClawMachineView state={state} dispatch={dispatch} /></Wrap>;
      case AppView.SHOP: return <Wrap title="The Arsenal"><ShopView state={state} dispatch={dispatch} /></Wrap>;
      case AppView.INVENTORY: return <Wrap title="Collection"><InventoryView state={state} dispatch={dispatch} /></Wrap>;
      case AppView.BATTLE: return <Wrap><BattleView state={state} dispatch={dispatch} /></Wrap>;
      case AppView.CATALOG: return <Wrap title="Index"><CatalogView state={state} /></Wrap>;
      case AppView.SOUL_LINK: return <Wrap title="Soul Link"><SoulLinkView /></Wrap>;
      case AppView.DIARY: return <Wrap title="Logs"><DiaryView state={state} /></Wrap>;
      case AppView.MEMORY_MAP: return <Wrap title="Memory Map"><MemoryMapView /></Wrap>;
      default: return <DashboardView state={state} dispatch={dispatch} />;
    }
  };

  if (showIntro) return (
    <div className="bg-white">
      <IntroScreen onComplete={() => { setShowIntro(false); sound.playBgm(); }} />
    </div>
  );

  return (
    <div className="h-screen w-screen flex flex-col relative overflow-hidden bg-[#fff5f7]">
      <ParticleBackground />
      
      {toastMsg && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[2000] bg-gray-900 text-white px-8 py-4 rounded-full text-[10px] font-black tracking-widest shadow-2xl animate-in fade-in slide-in-from-top-12 border border-white/20">
          {toastMsg.toUpperCase()}
        </div>
      )}

      <HUD state={state} onMute={handleMute} isMuted={isMuted} />

      <main className="flex-1 px-6 pt-2 pb-32 relative z-10 overflow-hidden">
        <div className="h-full bg-white/40 backdrop-blur-3xl rounded-[48px] border border-white/80 shadow-[0_32px_64px_-16px_rgba(255,182,193,0.3)] overflow-hidden flex flex-col p-6">
          {renderView()}
        </div>
      </main>

      <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-white/60 backdrop-blur-2xl border border-white px-8 py-5 rounded-full shadow-2xl flex gap-10 z-[1000] group">
        {[
          { id: AppView.HOME, icon: '🏠' },
          { id: AppView.PET_ROOM, icon: '🐈' },
          { id: AppView.GACHA, icon: '🎡' },
          { id: AppView.INVENTORY, icon: '🎒' },
          { id: AppView.BATTLE, icon: '⚔️' },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => { sound.playSfx('click'); setView(item.id); }}
            className={`text-2xl transition-all duration-300 ${view === item.id ? 'scale-125 -translate-y-3 grayscale-0 text-pink-500' : 'grayscale opacity-40 hover:opacity-100 hover:scale-110'}`}
          >
            {item.icon}
          </button>
        ))}
      </nav>
    </div>
  );
}

// --- SHARED VIEW COMPONENTS (REFINED) ---

const IntroScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (idx < INTRO_TEXTS.length) {
      const timer = setTimeout(() => setIdx(idx + 1), 2800);
      return () => clearTimeout(timer);
    }
  }, [idx]);

  if (idx >= INTRO_TEXTS.length) {
    return (
      <div className="fixed inset-0 z-[10000] bg-white flex flex-col items-center justify-center p-10 text-center animate-in fade-in duration-1000">
        <div className="text-8xl mb-8 animate-float">🌸</div>
        <h1 className="playfair text-5xl text-[#ff4d6d] mb-4">Angel's World</h1>
        <p className="jetbrains text-[10px] tracking-[0.4em] text-gray-400 mb-12 uppercase">Transcendence Protocol 3.0</p>
        <button
          onClick={onComplete}
          className="bg-gray-900 text-white px-12 py-5 rounded-full font-black shadow-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-xs"
        >
          Wake Up
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[10000] bg-white flex flex-col items-center justify-center p-10 text-center">
      <div className="animate-in slide-in-from-bottom-12 fade-in duration-1000 max-w-sm">
        <p className="text-2xl leading-relaxed text-gray-800 font-medium">
          {INTRO_TEXTS[idx].text.split(INTRO_TEXTS[idx].highlight).map((part, i, arr) => (
            <React.Fragment key={i}>
              {part}
              {i < arr.length - 1 && (
                <span className="text-[#ff4d6d] font-black underline decoration-pink-100 underline-offset-8">
                  {INTRO_TEXTS[idx].highlight}
                </span>
              )}
            </React.Fragment>
          ))}
        </p>
      </div>
    </div>
  );
};

// Re-using simplified logic for sub-views but with higher polish
const InventoryView = ({ state, dispatch }: any) => (
  <div className="grid grid-cols-3 gap-3">
    {state.inv.map((item: any, i: number) => (
      <div 
        key={i} 
        onClick={() => dispatch.setActivePet(item.id)}
        className={`group bg-white p-4 rounded-3xl border border-white shadow-sm flex flex-col items-center cursor-pointer transition-all hover:border-pink-200 ${state.activePetId === item.id ? 'ring-2 ring-pink-500 ring-offset-2' : ''}`}
      >
        <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{item.icon}</div>
        <div className="text-[9px] font-black text-gray-400 uppercase tracking-tighter text-center leading-none">{item.name}</div>
        {state.activePetId !== item.id && (
          <button
            onClick={(e) => { e.stopPropagation(); sound.playSfx('click'); dispatch.sellItem?.(i); }}
            className="mt-3 text-[8px] font-black text-gray-300 hover:text-rose-500 transition-colors"
          >
            DISSOLVE
          </button>
        )}
      </div>
    ))}
  </div>
);

const BattleView = ({ state, dispatch }: any) => (
  <div className="space-y-6">
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-[40px] p-8 border border-white/10 text-center shadow-2xl overflow-hidden relative">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="h-full w-full bg-[radial-gradient(circle,rgba(255,0,0,0.4)_0%,transparent_70%)]"></div>
      </div>
      <div className="text-9xl mb-6 drop-shadow-[0_0_30px_rgba(255,0,0,0.5)] animate-shake">👹</div>
      <p className="text-[10px] font-black text-red-400 uppercase tracking-[0.3em] mb-3">Distraction v2.0</p>
      <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-white/5">
        <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${state.ehp}%` }} />
      </div>
      <p className="jetbrains text-xs font-bold mt-3 text-red-400 tabular-nums">{state.ehp}% HP</p>
    </div>

    <div className="grid grid-cols-2 gap-4">
      {state.ownedMoves.map((mid: number) => {
        const m = SHOP_MOVES.find(x => x.id === mid)!;
        return (
          <button
            key={mid}
            onClick={() => dispatch.dealDmg(m.dmg, Math.random() < 0.2)}
            className="bg-white p-6 rounded-[32px] shadow-sm border border-white hover:border-rose-400 transition-all flex flex-col items-center text-center group"
          >
            <span className="text-3xl mb-2 group-hover:rotate-12 transition-transform">{m.icon}</span>
            <span className="text-[10px] font-black text-gray-800 uppercase tracking-tighter">{m.name}</span>
            <span className="text-[9px] font-bold text-rose-500 mt-1">{m.dmg} ATK</span>
          </button>
        );
      })}
    </div>
  </div>
);

// (Other views are simplified but logic follows the same dispatch structure)
const SoulLinkView = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: input }]);
    setInput('');
    setLoading(true);
    const res = await getSoulResonance(input, messages.map(m => ({ role: m.role, parts: [{text: m.text}] })));
    setMessages(prev => [...prev, { role: 'model', text: res || "Connection lost..." }]);
    setLoading(false);
  };
  return (
    <div className="h-full flex flex-col">
       <div className="flex-1 space-y-4 mb-4">
         {messages.map((m, i) => (
           <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
             <div className={`p-4 rounded-[24px] text-xs font-medium max-w-[85%] ${m.role === 'user' ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-800'}`}>{m.text}</div>
           </div>
         ))}
         {loading && <div className="text-[10px] animate-pulse text-pink-400">Syncing...</div>}
       </div>
       <div className="flex gap-2">
         <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} className="flex-1 bg-gray-50 border-0 rounded-full px-6 py-3 text-xs outline-none" placeholder="Say something..." />
         <button onClick={sendMessage} className="bg-gray-900 text-white w-12 h-12 rounded-full flex items-center justify-center">✨</button>
       </div>
    </div>
  );
};

const ClawMachineView = ({state, dispatch}: any) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [res, setRes] = useState<any>(null);
  const play = () => {
    if (state.stars < 100) return dispatch.toast("Need 100 Stars!");
    setIsPlaying(true); setRes(null);
    dispatch.addStars(-100);
    sound.playSfx('powerup');
    setTimeout(() => {
      const p = MASTER_PLUSHIES[Math.floor(Math.random() * MASTER_PLUSHIES.length)];
      setRes(p); setIsPlaying(false); dispatch.addToInv(p);
      sound.playSfx('win');
    }, 2000);
  };
  return (
    <div className="text-center space-y-6">
      <div className="aspect-square max-w-[240px] mx-auto bg-gradient-to-b from-rose-50 to-white rounded-[60px] border-4 border-rose-100 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
         {res ? (
           <div className="animate-in zoom-in duration-500">
             <div className="text-7xl mb-2">{res.icon}</div>
             <div className="text-[10px] font-black text-rose-500 uppercase">{res.name}</div>
           </div>
         ) : (
           <div className={`text-7xl ${isPlaying ? 'animate-bounce' : 'animate-float'}`}>{isPlaying ? '🏗️' : '🛸'}</div>
         )}
      </div>
      <button onClick={play} disabled={isPlaying} className="w-full bg-rose-500 text-white py-5 rounded-[32px] font-black text-xs tracking-widest shadow-xl shadow-rose-100 active:scale-95 disabled:bg-gray-200 uppercase">{isPlaying ? 'Processing...' : 'Pull (100 ⭐)'}</button>
    </div>
  );
};

const ShopView = ({state, dispatch}: any) => (
  <div className="space-y-3">
    {SHOP_MOVES.map(m => (
      <div key={m.id} className="bg-white p-6 rounded-[32px] shadow-sm flex justify-between items-center border border-white">
        <div className="flex gap-4 items-center">
          <div className="text-4xl">{m.icon}</div>
          <div>
            <div className="font-black text-xs text-gray-800 uppercase">{m.name}</div>
            <div className="text-[9px] text-gray-400 italic">{m.desc}</div>
          </div>
        </div>
        {state.ownedMoves.includes(m.id) ? <span className="text-[10px] font-black text-gray-200">HELD</span> : 
        <button onClick={() => dispatch.buyMove(m)} className="bg-pink-50 text-pink-500 px-4 py-2 rounded-full text-[10px] font-black">{m.price}⭐</button>}
      </div>
    ))}
  </div>
);

const CatalogView = ({state}: any) => (
  <div className="grid grid-cols-2 gap-4">
    {MASTER_PLUSHIES.map(p => (
      <div key={p.id} className={`p-4 rounded-[32px] border ${state.discoveredIds.includes(p.id) ? 'bg-white border-pink-100' : 'bg-gray-50 border-transparent opacity-20'}`}>
        <div className="text-3xl mb-1">{state.discoveredIds.includes(p.id) ? p.icon : '?'}</div>
        <div className="text-[8px] font-black text-gray-400 uppercase tracking-tighter">{state.discoveredIds.includes(p.id) ? p.name : `Object #${p.id}`}</div>
      </div>
    ))}
  </div>
);

const MemoryMapView = () => {
  const [msg, setMsg] = useState('');
  const scan = async () => {
    setMsg('Searching resonance patterns...');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const text = await getMemoryMapInsights({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setMsg(text || '');
    }, () => setMsg('Satellite link failed. Memories remain hidden.'));
  };
  return (
    <div className="text-center space-y-6">
      <div className="h-40 bg-cyan-50 rounded-[40px] flex items-center justify-center text-6xl">🌍</div>
      <button onClick={scan} className="bg-cyan-500 text-white px-10 py-4 rounded-full font-black text-xs tracking-widest shadow-lg shadow-cyan-100">SCAN AREA</button>
      {msg && <p className="text-xs italic text-gray-600 bg-white p-6 rounded-3xl border border-cyan-100">{msg}</p>}
    </div>
  );
};

const DiaryView = ({state}: any) => (
  <div className="space-y-2">
    {state.logs.slice().reverse().map((l: string, i: number) => (
      <div key={i} className="bg-white/50 p-3 rounded-2xl border-l-4 border-l-gray-900 jetbrains text-[9px] text-gray-600">{l}</div>
    ))}
  </div>
);
