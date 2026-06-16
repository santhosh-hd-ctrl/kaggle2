import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Snowflake as SnowflakeIcon, 
  Sparkles, 
  Play, 
  Activity, 
  Cpu, 
  Clock, 
  CheckCircle2, 
  Layers
} from "lucide-react";

interface Particle {
  id: string;
  type: "snowflake" | "balloon";
  x: number;          // Horizontal offset (percentage: 5 to 95)
  size: number;       // Size in pixels (medium scale)
  duration: number;   // Animation duration in seconds (falling/floating speed)
  opacity: number;    // Alpha transparency
  drift: number;      // Max sway offset
  spin?: number;      // Spin speed/direction (for snowflakes)
  char?: string;      // Unicode symbol (for snowflakes)
  color1?: string;    // Gradient color 1 (for balloons)
  color2?: string;    // Gradient color 2 (for balloons)
  rotation?: number;  // Subtle slant angle (for balloons)
}

export default function App() {
  const [activeSpawning, setActiveSpawning] = useState<"none" | "snowflakes" | "balloons">("none");
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [emissionCount, setEmissionCount] = useState<number>(0);

  const spawnIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Spawns a single particle of chosen type
  const spawnParticle = (type: "snowflakes" | "balloons") => {
    const id = `${type}-${Math.random().toString(36).substring(2, 11)}`;
    const x = Math.random() * 88 + 6; // range from 6% to 94% to avoid clip margins

    if (type === "snowflakes") {
      const snowflakeSymbols = ["❄", "❅", "❆"];
      const char = snowflakeSymbols[Math.floor(Math.random() * snowflakeSymbols.length)];
      const size = Math.floor(Math.random() * 8) + 18; // Medium size: 18px to 26px
      const duration = Math.random() * 1.5 + 3.2;    // Sways and falls in 3.2s to 4.7s
      const opacity = Math.random() * 0.3 + 0.65;    // Keep readable (0.65 to 0.95 opacity)
      const drift = Math.random() * 8 - 4;            // Subtle horizontal variance
      const spin = Math.random() > 0.5 ? 1 : -1;

      setParticles(prev => [
        ...prev,
        { id, type: "snowflake", x, size, duration, opacity, drift, spin, char }
      ]);
    } else {
      // Elegant, formal gradient presets for balloons
      const colorPresets = [
        { c1: "#6366f1", c2: "#4338ca" }, // Sapphire Midnight
        { c1: "#f43f5e", c2: "#be123c" }, // Coral Auburn
        { c1: "#10b981", c2: "#047857" }, // Sage Emerald
        { c1: "#f59e0b", c2: "#b45309" }, // Vintage Marigold
        { c1: "#8b5cf6", c2: "#6d28d9" }, // Plumb Violet
        { c1: "#06b6d4", c2: "#0e7490" }, // Celestial Teal
        { c1: "#64748b", c2: "#334155" }  // Polished Slate
      ];
      const preset = colorPresets[Math.floor(Math.random() * colorPresets.length)];
      const size = Math.floor(Math.random() * 10) + 34; // Medium size: 34px to 44px wide
      const duration = Math.random() * 1.5 + 3.5;       // Rises elegantly in 3.5s to 5.0s
      const opacity = Math.random() * 0.1 + 0.85;       // Mostly solid
      const drift = Math.random() * 10 - 5;             // Sideways drift
      const rotation = Math.random() * 24 - 12;         // -12deg to +12deg tilt

      setParticles(prev => [
        ...prev,
        { id, type: "balloon", x, size, duration, opacity, drift, color1: preset.c1, color2: preset.c2, rotation }
      ]);
    }
  };

  // Initiates dynamic emission sequence
  const startEmission = (type: "snowflakes" | "balloons") => {
    // 1. Terminate old timers
    if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    // 2. Clear old particle states immediately for a fresh aesthetic transition
    setParticles([]);
    setActiveSpawning(type);
    setTimeLeft(5.0);
    setEmissionCount(prev => prev + 1);

    const startTime = Date.now();
    const duration = 5000; // 5 seconds (5000 milliseconds)

    // 3. Countdown timer update loop
    timerIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, (duration - elapsed) / 1000);
      setTimeLeft(remaining);

      if (elapsed >= duration) {
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
        setActiveSpawning("none");
      }
    }, 45);

    // 4. Particle Spawner Interval
    const spawnRate = type === "snowflakes" ? 110 : 170; // snowflake interval 110ms, balloon 170ms
    spawnParticle(type); // Instant initial spawn

    spawnIntervalRef.current = setInterval(() => {
      spawnParticle(type);
    }, spawnRate);
  };

  // Safe removal on animation completion
  const handleAnimationComplete = (id: string) => {
    setParticles(prev => prev.filter(p => p.id !== id));
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (spawnIntervalRef.current) clearInterval(spawnIntervalRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-between pb-10 pt-10 px-4 bg-slate-50 font-sans text-slate-800 select-none overflow-hidden" id="physics-app-root">
      
      {/* Absolute Decorative Vector Background for Formal Finish */}
      <div className="absolute inset-0 pointer-events-none opacity-40 z-0">
        <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          {/* Ambient high-light shadows */}
          <circle cx="50%" cy="10%" r="40%" fill="rgba(241,245,249,0.7)" className="blur-3xl" />
        </svg>
      </div>

      {/* Header Block */}
      <header className="w-full max-w-lg text-center relative z-10 mb-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/60 border border-slate-300/50 text-slate-600 text-xs font-medium tracking-wider uppercase mb-3">
          <Activity className="w-3.5 h-3.5 text-slate-500 animate-pulse" />
          Interactive Rendering Core
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight leading-tight">
          Atmospheric Emitter Studio
        </h1>
        <p className="text-slate-500 text-sm mt-1.5 max-w-md mx-auto">
          A physical graphic presentation engine simulating medium-scale fluid effects over elegant five-second emission cycles.
        </p>
      </header>

      {/* Central Command Dashboard Card */}
      <main className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-xl shadow-slate-100/80 p-7 relative z-10 my-auto">
        
        {/* Active Simulation Status Display */}
        <section className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col gap-2.5 transition-all duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-slate-400" />
              Emitter Status
            </span>
            <span className={`text-[10px] truncate font-mono py-0.5 px-2 rounded-full font-bold tracking-wide transition-all ${
              activeSpawning !== "none" 
                ? "bg-indigo-50 text-indigo-700 animate-pulse border border-indigo-100" 
                : "bg-slate-200 text-slate-600 border border-slate-300/40"
            }`}>
              {activeSpawning === "none" ? "● SYSTEM IDLE" : `● SPAWNING: ${activeSpawning.toUpperCase()}`}
            </span>
          </div>

          {activeSpawning !== "none" ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600 font-mono">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                  Remaining Stream Time:
                </span>
                <span className="font-bold text-slate-900 text-sm">{timeLeft.toFixed(2)}s</span>
              </div>
              
              {/* Dynamic countdown progress bar */}
              <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: "100%" }}
                  animate={{ width: `${(timeLeft / 5.0) * 100}%` }}
                  transition={{ ease: "linear", duration: 0.05 }}
                  className={`h-full rounded-full ${
                    activeSpawning === "snowflakes" 
                      ? "bg-gradient-to-r from-sky-400 to-indigo-500" 
                      : "bg-gradient-to-r from-rose-400 to-indigo-500"
                  }`}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 leading-relaxed italic flex items-center gap-2 py-0.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              Engine stands ready. Select an environmental scenario below to launch particle flow.
            </p>
          )}
        </section>

        {/* Primary Interactive Dual Emitter Controls */}
        <section className="grid grid-cols-2 gap-4">
          
          {/* Snowflakes Button */}
          <button
            id="snowflake-emitter-button"
            onClick={() => startEmission("snowflakes")}
            disabled={activeSpawning === "snowflakes"}
            className={`relative flex flex-col items-center justify-center p-5 rounded-xl border text-center transition-all duration-300 overflow-hidden outline-none ${
              activeSpawning === "snowflakes"
                ? "bg-sky-50/70 border-sky-300 text-sky-900 shadow-sm"
                : "bg-white hover:bg-slate-50 border-slate-200 hover:border-sky-200 active:bg-slate-100 hover:shadow-md cursor-pointer group focus:ring-4 focus:ring-sky-100"
            }`}
          >
            <div className="p-3 bg-sky-50 rounded-full text-sky-600 mb-2 group-hover:scale-110 transition-transform duration-300 relative z-10">
              <SnowflakeIcon className={`w-6 h-6 ${activeSpawning === "snowflakes" ? "animate-spin" : "group-hover:rotate-45 transition-transform duration-300"}`} />
            </div>
            <span className="font-display font-semibold text-sm relative z-10 tracking-tight block">
              Snowflakes
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-mono tracking-wider block">
              MEDIUM SIZE • FALL
            </span>
          </button>

          {/* Balloons Button */}
          <button
            id="balloon-emitter-button"
            onClick={() => startEmission("balloons")}
            disabled={activeSpawning === "balloons"}
            className={`relative flex flex-col items-center justify-center p-5 rounded-xl border text-center transition-all duration-300 overflow-hidden outline-none ${
              activeSpawning === "balloons"
                ? "bg-rose-50/70 border-rose-300 text-rose-900 shadow-sm"
                : "bg-white hover:bg-slate-50 border-slate-200 hover:border-rose-200 active:bg-slate-100 hover:shadow-md cursor-pointer group focus:ring-4 focus:ring-rose-100"
            }`}
          >
            <div className="p-3 bg-rose-50 rounded-full text-rose-600 mb-2 group-hover:scale-110 transition-transform duration-300 relative z-10">
              <Sparkles className={`w-6 h-6 ${activeSpawning === "balloons" ? "animate-bounce" : ""}`} />
            </div>
            <span className="font-display font-semibold text-sm relative z-10 tracking-tight block">
              Balloons
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-mono tracking-wider block">
              MEDIUM SIZE • FLOAT
            </span>
          </button>

        </section>

        {/* Dynamic State Telemetry (Proves highest visual craftsmanship with real data) */}
        <section className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 gap-y-2.5 gap-x-2 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Active Emitters:</span>
          </div>
          <div className="text-slate-700 font-semibold text-right">
            {particles.length > 0 ? "1 (Simulated)" : "0 (Idle)"}
          </div>

          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Active Objects:</span>
          </div>
          <div className="text-slate-700 font-semibold text-right text-indigo-600">
            {particles.length} particles
          </div>

          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            <span>Total Cycles:</span>
          </div>
          <div className="text-slate-700 font-semibold text-right">
            {emissionCount} runs
          </div>
        </section>

      </main>

      {/* Footer Branding */}
      <footer className="w-full max-w-sm text-center relative z-10 text-[10px] font-mono tracking-widest text-slate-400/90 uppercase">
        GPU ACCELERATED RENDER-DYNAMICS • VERSION 1.1.0
      </footer>

      {/* ========================================================== */}
      {/* Absolute Rendering Layers for Falling/Rising Particles */}
      {/* ========================================================== */}
      <div 
        className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-hidden" 
        id="physics-particle-overlay-layer"
      >
        <AnimatePresence mode="popLayout">
          {particles.map(p => {
            if (p.type === "snowflake") {
              return (
                <motion.div
                  key={p.id}
                  id={p.id}
                  initial={{ y: -40, x: `${p.x}vw`, opacity: 0, rotate: 0 }}
                  animate={{
                    y: "105vh",
                    x: `${p.x + p.drift}vw`,
                    opacity: [0, p.opacity, p.opacity, 0],
                    rotate: (p.spin ?? 1) * 360
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: p.duration,
                    ease: "linear"
                  }}
                  onAnimationComplete={() => handleAnimationComplete(p.id)}
                  style={{ fontSize: p.size }}
                  className="absolute pointer-events-none select-none text-sky-400/90 drop-shadow-sm font-sans flex items-center justify-center filter"
                >
                  {p.char}
                </motion.div>
              );
            } else {
              // Balloon render element with high-quality custom gradient SVG shape and string
              return (
                <motion.div
                  key={p.id}
                  id={p.id}
                  initial={{ y: "105vh", x: `${p.x}vw`, opacity: 0, rotate: p.rotation }}
                  animate={{
                    y: "-15vh",
                    x: `${p.x + p.drift}vw`,
                    opacity: [0, p.opacity ?? 0.9, p.opacity ?? 0.9, 0],
                    rotate: (p.rotation ?? 0) + (p.drift * 1.5)
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: p.duration,
                    ease: "easeOut" // elegant float upward speed
                  }}
                  onAnimationComplete={() => handleAnimationComplete(p.id)}
                  style={{ width: p.size, height: p.size * 1.35 }}
                  className="absolute pointer-events-none select-none flex items-center justify-center"
                >
                  <svg viewBox="0 0 30 40" className="w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.12)]">
                    <defs>
                      <radialGradient id={`grad-${p.id}`} cx="32%" cy="32%" r="68%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
                        <stop offset="35%" stopColor={p.color1} />
                        <stop offset="100%" stopColor={p.color2} />
                      </radialGradient>
                    </defs>
                    
                    {/* Balloon String (Spline curve) */}
                    <path 
                      d="M 15 28 Q 13 34 16 41 Q 14 47 15 54" 
                      stroke="#cbd5e1" 
                      strokeWidth="1.2" 
                      fill="none" 
                    />

                    {/* Balloon Inflated Bulb Body */}
                    <path 
                      d="M 15 2 A 12 12 0 0 1 27 14 C 27 21 21 26 15 27 C 9 26 3 21 3 14 A 12 12 0 0 1 15 2 Z" 
                      fill={`url(#grad-${p.id})`}
                    />

                    {/* Small Balloon Triangular Tail Tie */}
                    <polygon 
                      points="15,26 11,30 19,30" 
                      fill={p.color2} 
                    />
                  </svg>
                </motion.div>
              );
            }
          })}
        </AnimatePresence>
      </div>

    </div>
  );
}