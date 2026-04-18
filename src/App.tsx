import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Music, Gamepad2, Info } from 'lucide-react';

export default function App() {
  const [currentScore, setCurrentScore] = useState(0);

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 lg:p-8 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 neon-grid pointer-events-none opacity-40" />
      <div className="absolute top-0 left-0 w-full h-full bg-radial-gradient from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-magenta-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative mb-20 text-center w-full flex flex-col items-center"
      >
        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8">
          <Gamepad2 size={14} className="text-cyan-400" />
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-white/80">System Ready</span>
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
        </div>
        
        <div className="flex items-center justify-center gap-0 translate-x-12">
          <div className="h-24 w-80 bg-gradient-to-r from-[#d1d1d1] to-transparent relative opacity-90">
            <div className="absolute inset-0 bg-black/5" />
          </div>
          <h1 className="text-7xl lg:text-9xl font-black tracking-tighter text-cyan-400 font-sans leading-none -ml-32 translate-y-4">
            VIPER
          </h1>
        </div>
        <p className="text-white/40 font-mono text-[10px] uppercase tracking-[1.25em] mt-10 w-full text-center">Neural Link Established</p>
      </motion.header>

      {/* Main Content */}
      <main className="relative grid grid-cols-1 xl:grid-cols-[1.2fr_auto_1.2fr] gap-16 items-start w-full max-w-7xl mx-auto">
        
        {/* Left Aspect: Info/Stats */}
        <motion.section 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="hidden xl:flex flex-col gap-8"
        >
          <div className="p-8 rounded-xl bg-[#0d0d0f] border border-white/5 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
              <h4 className="text-[11px] font-black uppercase tracking-[0.25em] text-white/90">PROTOCOL</h4>
            </div>
            <p className="text-sm text-white/40 leading-relaxed font-light">
                Use the <span className="text-white font-bold">arrow keys</span> to navigate the neural interface. Consume the energy nodes to synchronize your data stream.
            </p>
          </div>

          <div className="p-8 rounded-xl bg-[#0d0d0f] border border-white/5 shadow-2xl">
            <h4 className="text-[11px] font-black italic uppercase tracking-[0.2em] text-white/60 mb-8">SESSION METRICS</h4>
            <div className="space-y-6">
                <div className="flex justify-between items-baseline py-2 border-b border-white/5">
                    <span className="text-[10px] text-white/20 uppercase font-black tracking-[0.2em]">STREAM SYNC</span>
                    <span className="text-cyan-400 text-2xl font-mono font-bold tracking-tighter tabular-nums">{(currentScore * 1.5).toFixed(1)}ms</span>
                </div>
            </div>
          </div>
        </motion.section>

        {/* Center: Game */}
        <section className="flex justify-center">
            <SnakeGame onScoreChange={setCurrentScore} />
        </section>

        {/* Right Aspect: Music Player */}
        <motion.section 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col items-center xl:items-start"
        >
          <div className="xl:hidden flex items-center gap-3 mb-6 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
            <Music size={14} className="text-magenta-500" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/60">Audio Channel</span>
          </div>
          <MusicPlayer />
        </motion.section>

      </main>

      {/* Footer */}
      <footer className="mt-16 text-white/20 text-[10px] uppercase font-mono tracking-[0.4em] text-center">
          Terminal v1.0.42 &copy; 2026 NeonViper Inc.
      </footer>
    </div>
  );
}
