import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameState, Point, Direction } from '../types';
import { GAME_CONFIG } from '../constants';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: parseInt(localStorage.getItem('snake-high-score') || '0'),
    isGameOver: false,
    isPaused: true,
  });

  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [nextDirection, setNextDirection] = useState<Direction>('RIGHT');
  const [speed, setSpeed] = useState(GAME_CONFIG.INITIAL_SPEED);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GAME_CONFIG.GRID_SIZE),
        y: Math.floor(Math.random() * GAME_CONFIG.GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setFood(generateFood(initialSnake));
    setDirection('RIGHT');
    setNextDirection('RIGHT');
    setSpeed(GAME_CONFIG.INITIAL_SPEED);
    setGameState(prev => ({ ...prev, score: 0, isGameOver: false, isPaused: false }));
    onScoreChange(0);
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setNextDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setNextDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setNextDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setNextDirection('RIGHT'); break;
        case ' ': 
          setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
          break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [direction]);

  useEffect(() => {
    if (gameState.isGameOver || gameState.isPaused) return;

    const moveSnake = () => {
      setDirection(nextDirection);
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        
        switch (nextDirection) {
          case 'UP': head.y -= 1; break;
          case 'DOWN': head.y += 1; break;
          case 'LEFT': head.x -= 1; break;
          case 'RIGHT': head.x += 1; break;
        }

        // Wall collision
        if (head.x < 0 || head.x >= GAME_CONFIG.GRID_SIZE || head.y < 0 || head.y >= GAME_CONFIG.GRID_SIZE) {
          setGameState(prev => {
            const newHighScore = Math.max(prev.highScore, prev.score);
            localStorage.setItem('snake-high-score', newHighScore.toString());
            return { ...prev, isGameOver: true, highScore: newHighScore };
          });
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameState(prev => {
            const newHighScore = Math.max(prev.highScore, prev.score);
            localStorage.setItem('snake-high-score', newHighScore.toString());
            return { ...prev, isGameOver: true, highScore: newHighScore };
          });
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Food collision
        if (head.x === food.x && head.y === food.y) {
          const newScore = gameState.score + 10;
          setGameState(prev => ({ ...prev, score: newScore }));
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
          setSpeed(prev => Math.max(GAME_CONFIG.MIN_SPEED, prev - GAME_CONFIG.SPEED_INCREMENT));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [gameState.isGameOver, gameState.isPaused, food, nextDirection, speed, generateFood, gameState.score, onScoreChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GAME_CONFIG.GRID_SIZE;

    // Clear canvas
    ctx.fillStyle = '#0a0a0c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines (subtle)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GAME_CONFIG.GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      
      const opacity = Math.max(0.3, 1 - (index / snake.length) * 0.7);
      
      // Multi-layer glow for the "trail" effect
      ctx.shadowBlur = index === 0 ? 25 : 15;
      ctx.shadowColor = index === 0 ? '#00ffff' : `rgba(0, 255, 255, ${opacity * 0.5})`;
      
      // Background glow layer
      ctx.fillStyle = `rgba(0, 255, 255, ${opacity * 0.1})`;
      ctx.beginPath();
      ctx.roundRect(x - 2, y - 2, cellSize + 4, cellSize + 4, 6);
      ctx.fill();

      // Main segment
      const gradient = ctx.createRadialGradient(
        x + cellSize/2, y + cellSize/2, 2, 
        x + cellSize/2, y + cellSize/2, cellSize
      );
      
      if (index === 0) {
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.2, '#00ffff');
        gradient.addColorStop(1, '#008888');
      } else {
        gradient.addColorStop(0, `rgba(0, 204, 255, ${opacity})`);
        gradient.addColorStop(1, `rgba(0, 68, 102, ${opacity})`);
      }

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, cellSize - 2, cellSize - 2, 4);
      ctx.fill();
    });

    // Draw food
    const fx = food.x * cellSize;
    const fy = food.y * cellSize;
    ctx.fillStyle = '#ff00ff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#ff00ff';
    ctx.beginPath();
    ctx.arc(fx + cellSize/2, fy + cellSize/2, cellSize/3, 0, Math.PI * 2);
    ctx.fill();

    // Reset shadow for next draw
    ctx.shadowBlur = 0;

  }, [snake, food]);

  return (
    <div className="relative group">
      <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-magenta-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
      <div className="relative flex flex-col items-center bg-[#0d0d0f] p-8 rounded-xl border border-white/5 shadow-2xl overflow-hidden min-w-[460px]">
        <div className="mb-6 w-full flex justify-between items-end px-4">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] uppercase tracking-[0.25em] text-white/40 font-bold">CURRENT SCORE</span>
            <span className="text-3xl font-mono text-cyan-400 font-black tabular-nums tracking-tighter">
                {gameState.score.toString().padStart(5, '0')}
            </span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-[9px] uppercase tracking-[0.25em] text-white/40 font-bold">HIGH SCORE</span>
            <div className="flex items-center gap-2 text-white font-mono font-black text-xl tracking-tighter">
                <Trophy size={16} className="text-white/20" />
                <span className="tabular-nums">{gameState.highScore.toString().padStart(5, '0')}</span>
            </div>
          </div>
        </div>

        <div className="relative border-4 border-white/[0.02] rounded-lg">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            className="bg-black/40 rounded-sm shadow-inner"
          />
          
          <AnimatePresence>
            {(gameState.isGameOver || gameState.isPaused) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/85 backdrop-blur-[4px] flex flex-col items-center justify-center rounded-sm"
              >
                {gameState.isGameOver ? (
                  <>
                    <h2 className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-magenta-500 to-red-500 mb-4 tracking-tighter">FINISH</h2>
                    <p className="text-white/40 mb-10 font-mono text-xs uppercase tracking-widest">RECORD: {gameState.score}</p>
                    <button 
                      onClick={resetGame}
                      className="group flex items-center gap-2 px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all duration-300"
                    >
                      <RotateCcw className="group-hover:rotate-180 transition-transform duration-500 text-cyan-400" size={18} />
                      <span className="font-bold tracking-[0.2em] text-xs">REBOOT</span>
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="text-6xl font-black text-cyan-400 mb-12 tracking-tight">PAUSED</h2>
                    <button 
                      onClick={() => setGameState(prev => ({ ...prev, isPaused: false }))}
                      className="group flex items-center justify-center w-24 h-24 bg-cyan-500/10 hover:bg-cyan-500/20 border-2 border-cyan-500/20 rounded-full transition-all duration-300 shadow-[0_0_30px_rgba(6,182,212,0.2)]"
                    >
                      <Play className="fill-cyan-400 text-cyan-400 ml-1" size={40} />
                    </button>
                    <p className="mt-12 text-white/30 text-[10px] font-mono font-bold uppercase tracking-[0.3em]">PRESS SPACE OR CLICK TO RESUME</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-8 text-center text-white/20 text-[10px] uppercase tracking-[0.4em] font-mono leading-relaxed font-bold">
          USE ARROW KEYS TO NAVIGATE
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;
