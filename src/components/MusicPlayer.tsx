import React, { useState, useRef, useEffect } from 'react';
import { MUSIC_TRACKS } from '../constants';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music2, Disc3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const MusicPlayer: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = MUSIC_TRACKS[currentIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentIndex]);

  const toggleSidebar = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % MUSIC_TRACKS.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
    setProgress(0);
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
        const current = audioRef.current.currentTime;
        const duration = audioRef.current.duration;
        if (duration) {
            setProgress((current / duration) * 100);
        }
    }
  };

  const onEnded = () => {
    handleNext();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative group w-full max-w-md">
      <div className="absolute -inset-1 bg-gradient-to-r from-magenta-500 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-700"></div>
      <div className="relative bg-[#0d0d0f] border border-white/[0.03] p-10 rounded-3xl flex flex-col items-center w-full shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Music2 size={120} />
        </div>
        
        {/* Vinyl / CD Display */}
        <div className="relative mb-12">
            <div className={`w-40 h-40 rounded-full bg-gradient-to-tr from-[#1a1a1e] to-black border-4 border-white/[0.02] flex items-center justify-center shadow-[0_0_50px_rgba(0,0,0,0.5)] ${isPlaying ? 'animate-spin-slow' : ''}`}>
                <div className="w-12 h-12 rounded-full bg-[#0d0d0f] border-2 border-white/[0.05] flex items-center justify-center shadow-inner relative">
                    <div className="w-2 h-2 rounded-full bg-white/10"></div>
                </div>
                <div className="absolute top-4 right-4 text-white/40">
                    <Music2 size={20} />
                </div>
            </div>
            {/* Visualizer bars placeholder */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-end gap-1 px-4 py-1 rounded-full bg-black/40 backdrop-blur-sm border border-white/5">
                {[1,2,3,4,5].map(i => (
                    <motion.div 
                        key={i}
                        animate={{ height: isPlaying ? [4, 12, 6, 14, 4] : 4 }}
                        transition={{ duration: 0.5 + i*0.1, repeat: Infinity }}
                        className="w-1 rounded-full bg-cyan-400/50"
                    />
                ))}
            </div>
        </div>

        {/* Track Info */}
        <div className="text-center mb-10 w-full overflow-hidden">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentTrack.id}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                >
                    <h3 className="text-2xl font-black text-white tracking-tight mb-2 px-4">{currentTrack.title}</h3>
                    <p className="text-white/40 text-[10px] font-mono uppercase tracking-[0.4em] font-bold">
                        {currentTrack.artist}
                    </p>
                </motion.div>
            </AnimatePresence>
        </div>

        {/* Progress Bar */}
        <div className="w-full mb-10 px-4">
            <div className="h-[2px] w-full bg-white/5 rounded-full overflow-hidden mb-3">
                <motion.div 
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-white transition-all duration-300"
                />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-white/20 uppercase tracking-[0.2em] font-bold">
                <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
                <span>{formatTime(currentTrack.duration)}</span>
            </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-10">
            <button 
                onClick={handlePrev}
                className="text-white/30 hover:text-white transition-colors"
            >
                <SkipBack size={28} fill="currentColor" />
            </button>
            <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
                {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
            </button>
            <button 
                onClick={handleNext}
                className="text-white/30 hover:text-white transition-colors"
            >
                <SkipForward size={28} fill="currentColor" />
            </button>
        </div>

        {/* Hidden Audio Element */}
        <audio 
            ref={audioRef}
            src={currentTrack.url}
            onTimeUpdate={onTimeUpdate}
            onEnded={onEnded}
        />

        <div className="mt-12 pt-8 border-t border-white/[0.03] w-full flex items-center justify-between text-white/20">
            <div className="flex items-center gap-3">
                <Volume2 size={16} />
                <div className="w-16 h-[2px] bg-white/[0.05] rounded-full">
                    <div className="w-2/3 h-full bg-white/20 rounded-full" />
                </div>
            </div>
            <div className="flex items-center gap-2 text-[9px] uppercase font-mono tracking-[0.2em] font-bold">
                <Disc3 size={14} className={isPlaying ? 'animate-spin' : ''} />
                <span>AI GEN ACTIVE</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
