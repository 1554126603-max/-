/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  Settings, 
  Home, 
  Palette, 
  Wind, 
  Heart, 
  ArrowUp, 
  Target as TargetIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// --- Constants ---
const MAX_STAMINA = 100;
const STAMINA_DRAIN_RATE = 0.8;
const STAMINA_RECOVERY_RATE = 0.4;
const POWER_GAIN_RATE = 1.2;

// --- Types ---
interface Quiver {
  standard: number;
  piercing: number;
  fire: number;
}

export default function App() {
  // Game State
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(1240);
  const [hp, setHp] = useState(3);
  const [stamina, setStamina] = useState(MAX_STAMINA);
  const [power, setPower] = useState(0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isFiring, setIsFiring] = useState(false);
  const [lastShot, setLastShot] = useState<"hit" | "miss" | "perfect" | null>(null);
  const [quiver, setQuiver] = useState<Quiver>({
    standard: 12,
    piercing: 3,
    fire: 0,
  });

  // Timers/Refs
  const drawTimer = useRef<number | null>(null);

  // Drawing Logic
  useEffect(() => {
    if (isDrawing && stamina > 0) {
      const interval = window.setInterval(() => {
        setPower(prev => Math.min(prev + POWER_GAIN_RATE, 100));
        setStamina(prev => Math.max(prev - STAMINA_DRAIN_RATE, 0));
      }, 16);
      return () => clearInterval(interval);
    } else if (!isDrawing) {
      const interval = window.setInterval(() => {
        setStamina(prev => Math.min(prev + STAMINA_RECOVERY_RATE, MAX_STAMINA));
        setPower(prev => Math.max(prev - 2, 0));
      }, 16);
      return () => clearInterval(interval);
    }
  }, [isDrawing, stamina]);

  // Auto-fire when stamina empty
  useEffect(() => {
    if (stamina === 0 && isDrawing) {
      handleFire();
    }
  }, [stamina, isDrawing]);

  const handleStartDraw = () => {
    if (stamina > 10 && hp > 0 && !isFiring) {
      setIsDrawing(true);
      setLastShot(null);
    }
  };

  const handleFire = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    setIsFiring(true);

    // Simulated hit logic
    setTimeout(() => {
      const accuracy = power;
      let result: "hit" | "miss" | "perfect" = "miss";
      
      if (accuracy > 95) result = "perfect";
      else if (accuracy > 60) result = "hit";

      setLastShot(result);
      if (result === "perfect") setScore(s => s + 50);
      else if (result === "hit") setScore(s => s + 20);
      else setHp(h => Math.max(h - 1, 0));

      setIsFiring(false);
      setPower(0);
      setQuiver(q => ({ ...q, standard: Math.max(q.standard - 1, 0) }));
    }, 800);
  };

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-background text-zinc-900 font-sans">
      {/* Top App Bar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-[#F5F5F0] border-b-4 border-black h-16 flex justify-between items-center px-4">
        <div className="flex items-center gap-4">
          <button className="p-2 border-2 border-transparent hover:border-black active:translate-x-1 active:translate-y-1 transition-all">
            <Settings className="w-6 h-6 text-primary" />
          </button>
          <div className="text-xl font-extrabold border-2 border-black px-3 py-1 bg-white uppercase tracking-tighter shadow-[2px_2px_0px_0px_#000]">
            LVL {level.toString().padStart(2, "0")}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="bg-surface border-2 border-black px-3 py-1 flex items-center gap-3 shadow-[2px_2px_0px_0px_#000]">
            <span className="text-[10px] font-bold tracking-widest opacity-60">SCORE</span>
            <span className="font-bold text-2xl text-primary tabular-nums">
              {score.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {[...Array(3)].map((_, i) => (
              <Heart 
                key={i} 
                className={`w-6 h-6 ${i < hp ? "text-primary fill-primary" : "text-black/20"}`} 
              />
            ))}
          </div>
        </div>
      </header>

      {/* Main Game Canvas */}
      <main className="relative flex-1 w-full canvas-bg flex flex-col items-center justify-center pt-16 pb-16">
        {/* Distant Clouds */}
        <motion.div 
          animate={{ x: [0, 40, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-24 left-10 w-24 h-8 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]"
        />
        <motion.div 
          animate={{ x: [0, -60, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-36 right-20 w-32 h-10 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]"
        />

        {/* Target Area */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Feedback Text */}
          <AnimatePresence>
            {lastShot && (
              <motion.div
                initial={{ scale: 0, y: 0 }}
                animate={{ scale: 1.5, y: -100 }}
                exit={{ opacity: 0 }}
                className={`absolute font-black text-4xl uppercase tracking-tighter ${
                  lastShot === "perfect" ? "text-tertiary" : 
                  lastShot === "hit" ? "text-secondary" : "text-primary"
                }`}
              >
                {lastShot === "perfect" ? "Bullseye!" : lastShot === "hit" ? "Hit!" : "Miss!"}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Target Stand */}
          <div className="absolute -bottom-28 w-4 h-32 bg-secondary border-4 border-black" />
          
          {/* Target */}
          <div className="relative group">
            <div className="w-48 h-48 rounded-full border-4 border-black bg-white flex items-center justify-center overflow-hidden relative shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
              <div className="w-40 h-40 rounded-full border-4 border-black bg-primary flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border-4 border-black bg-white flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border-4 border-black bg-primary flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full border-4 border-black bg-white flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-primary border-4 border-black" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Wind Indicator Chip */}
            <div className="mt-8 bg-primary text-white border-2 border-black px-4 py-1 flex items-center gap-2 pixel-border-sm self-center">
              <Wind className="w-4 h-4" />
              <span className="text-[10px] font-bold tracking-widest uppercase">WIND: 2MPH WEST</span>
            </div>
          </div>
        </div>

        {/* Grass Floor */}
        <div className="grass-floor absolute bottom-0 left-0 w-full h-[120px] border-t-4 border-black">
          <div className="absolute top-4 left-1/4 w-4 h-4 bg-tertiary border-2 border-black" />
          <div className="absolute top-8 right-1/3 w-8 h-4 bg-tertiary border-2 border-black" />
        </div>

        {/* Archery Interaction Area */}
        <div className="absolute bottom-24 flex flex-col items-center gap-4 z-20">
          {/* Power Meter */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-64 h-8 bg-surface border-4 border-black flex items-center px-1 overflow-hidden">
              <motion.div 
                animate={{ width: `${power}%` }}
                className="h-4 bg-primary border-r-2 border-black"
                transition={{ type: "spring", bounce: 0, duration: 0.1 }}
              />
              <div 
                className="h-4 bg-primary/20 border-r-2 border-black" 
                style={{ width: "10%" }}
              />
            </div>
            <div className="text-[10px] font-bold text-black opacity-60 tracking-[0.2em]">
              POWER: {Math.round(power)}%
            </div>
          </div>

          {/* Bow and Arrow */}
          <div className="relative w-32 h-32 flex items-center justify-center">
            <motion.div 
              animate={{ 
                rotate: isDrawing ? 40 : 45,
                scale: isDrawing ? 0.9 : 1
              }}
              className="w-24 h-24 rounded-full border-r-[12px] border-secondary border-black border-opacity-100 flex items-center justify-center"
            >
              {/* Bowstring */}
              <motion.div 
                animate={{ x: isDrawing ? -power/2 : 0 }}
                className="absolute w-[2px] h-32 bg-zinc-700 left-16 -rotate-45" 
              />
            </motion.div>

            {/* Flying Arrow */}
            <AnimatePresence>
              {isFiring && (
                <motion.div 
                  initial={{ y: 0, x: 0, opacity: 1 }}
                  animate={{ y: -300, x: 0, scale: 0.5 }}
                  exit={{ opacity: 0 }}
                  className="absolute w-40 h-2 bg-zinc-900 border-2 border-black rotate-[-45deg] z-50"
                  style={{ transformOrigin: "right center" }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-6 bg-white border-2 border-black" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Resting Arrow */}
            <motion.div 
              animate={{ 
                x: isDrawing ? -power/3 : 0,
                opacity: isFiring ? 0 : 1
              }}
              className="absolute w-40 h-2 bg-zinc-900 border-2 border-black rotate-[-45deg] translate-x-2 -translate-y-2"
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-6 bg-white border-2 border-black" />
            </motion.div>
          </div>

          {/* Action Button */}
          <button 
            onMouseDown={handleStartDraw}
            onMouseUp={handleFire}
            onTouchStart={handleStartDraw}
            onTouchEnd={handleFire}
            disabled={hp <= 0 || isFiring}
            className={`
              bg-secondary text-white border-4 border-black px-8 py-3 
              font-bold text-2xl pixel-border active-press flex items-center gap-3 
              disabled:opacity-50 disabled:grayscale truncate select-none
            `}
          >
            <span className="border-2 border-white/30 px-2 py-0.5 text-sm bg-black/10">A</span>
            HOLD TO DRAW
          </button>
        </div>

        {/* The Quiver Overlay */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 w-44">
          <div className="bg-secondary-container border-4 border-black p-4 relative pixel-border-sm">
            <div className="absolute -top-8 left-0 h-8 px-4 bg-secondary-container border-t-4 border-x-4 border-black quiver-tab flex items-center">
              <span className="text-[10px] font-bold tracking-widest text-[#794e26]">QUIVER</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-black/10 pb-1">
                <span className="text-xs font-bold uppercase opacity-70">Std</span>
                <span className="font-bold text-xl">{quiver.standard.toString().padStart(2, "0")}</span>
              </div>
              <div className="flex items-center justify-between border-b-2 border-black/10 pb-1 text-tertiary">
                <span className="text-xs font-bold uppercase">Pierce</span>
                <span className="font-bold text-xl">{quiver.piercing.toString().padStart(2, "0")}</span>
              </div>
              <div className="flex items-center justify-between opacity-30">
                <span className="text-xs font-bold uppercase">Fire</span>
                <span className="font-bold text-xl">00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stamina Bar Overlay */}
        <div className="absolute left-6 bottom-6 z-30 bg-surface-container-low border-4 border-black p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="text-[10px] font-bold tracking-widest mb-2 opacity-60">STAMINA</div>
          <div className="flex gap-1 h-3">
            {[...Array(10)].map((_, i) => {
              const isActive = (stamina / MAX_STAMINA) * 10 > i;
              return (
                <div 
                  key={i}
                  className={`w-2 h-full border-r-[1px] border-black/20 transition-colors ${
                    isActive ? "bg-tertiary" : "bg-black/10"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 bg-[#F5F5F0] border-t-4 border-black h-16 flex items-stretch">
        <button className="flex flex-col items-center justify-center bg-primary text-white flex-1 active-press border-r-4 border-black">
          <Home className="w-6 h-6" />
          <span className="font-bold text-[10px] tracking-widest mt-0.5">HOME</span>
        </button>
        <button className="flex flex-col items-center justify-center text-black flex-1 active-press">
          <Palette className="w-6 h-6" />
          <span className="font-bold text-[10px] tracking-widest mt-0.5 opacity-60">SKINS</span>
        </button>
      </nav>
    </div>
  );
}
