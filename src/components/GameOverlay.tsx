import React from 'react';
import { RotateCcw, Play, Home, Award, Frown, Trophy } from 'lucide-react';

interface GameOverlayProps {
  isGameOver: boolean;
  isGameWon: boolean;
  isCampaignFinished: boolean;
  score: number;
  lives: number;
  levelNum: number;
  movesSpent: number;
  totalBlocks: number;
  onRestart: () => void;
  onNextLevel: () => void;
  onHome: () => void;
}

export const GameOverlay: React.FC<GameOverlayProps> = ({
  isGameOver,
  isGameWon,
  isCampaignFinished,
  score,
  lives,
  levelNum,
  movesSpent,
  totalBlocks,
  onRestart,
  onNextLevel,
  onHome,
}) => {
  if (!isGameOver && !isGameWon && !isCampaignFinished) return null;

  // Compute stats
  const efficiency = totalBlocks > 0 ? Math.round((totalBlocks / movesSpent) * 100) : 100;
  // Calculate star rating (1 to 3 stars based on lives left)
  const starCount = isGameWon ? (lives >= 5 ? 3 : lives >= 3 ? 2 : 1) : 0;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-200">
      <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-2xl border border-slate-200/50 dark:border-slate-700/50 text-center transform scale-100 transition-transform duration-300">
        
        {/* Scenario 1: Game Over */}
        {isGameOver && (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-950/40 rounded-full flex items-center justify-center text-rose-500 mb-4 animate-bounce">
              <Frown size={36} />
            </div>
            
            <h2 className="text-2xl font-black text-rose-500 dark:text-rose-400 font-sans tracking-tight mb-1">
              Game Over
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              You ran out of lives! Don't worry, try again to master this level.
            </p>

            {/* Micro stats */}
            <div className="w-full bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 mb-6 border border-slate-100 dark:border-slate-800 flex justify-around">
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Cleared</div>
                <div className="text-lg font-bold text-slate-700 dark:text-slate-200 font-mono">
                  {totalBlocks - score}/{totalBlocks}
                </div>
              </div>
              <div className="border-r border-slate-200 dark:border-slate-800" />
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Moves</div>
                <div className="text-lg font-bold text-slate-700 dark:text-slate-200 font-mono">
                  {movesSpent}
                </div>
              </div>
            </div>

            <div className="flex gap-3 w-full">
              <button
                id="btn-retry-gameover"
                onClick={onRestart}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/20 active:translate-y-0.5 transition-all duration-150"
              >
                <RotateCcw size={18} />
                Try Again
              </button>
              
              <button
                id="btn-home-gameover"
                onClick={onHome}
                className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl text-slate-700 dark:text-slate-150 transition-colors"
                title="Level select"
                aria-label="Level select"
              >
                <Home size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Scenario 2: Campaign Finished (Beat all 5 Levels!) */}
        {isGameWon && isCampaignFinished && (
          <div className="flex flex-col items-center">
            <div className="w-18 h-18 bg-amber-100 dark:bg-amber-950/40 rounded-full flex items-center justify-center text-amber-500 mb-4 animate-pulse">
              <Trophy size={40} />
            </div>

            <h2 className="text-2xl font-black text-amber-500 dark:text-amber-400 font-sans tracking-tight mb-1">
              Outstanding!
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
              You've cleared all levels! You are officially an Arrow Puzzle Champion.
            </p>

            {/* Campaign Final Stars */}
            <div className="flex items-center gap-1.5 justify-center mb-6 text-amber-400">
              {Array.from({ length: 3 }).map((_, i) => (
                <svg
                  key={i}
                  className="w-8 h-8 fill-currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              ))}
            </div>

            <div className="w-full bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 mb-6 border border-slate-100 dark:border-slate-800 flex justify-around text-center">
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Trophies</div>
                <div className="text-lg font-bold text-amber-500 font-mono">5 / 5</div>
              </div>
              <div className="border-r border-slate-200 dark:border-slate-800" />
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Lives Saved</div>
                <div className="text-lg font-bold text-red-500 font-mono">{lives} ❤️</div>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <button
                id="btn-restart-campaign"
                onClick={onRestart}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg active:translate-y-0.5 transition-all duration-150"
              >
                <RotateCcw size={18} />
                Replay Campaign
              </button>
              
              <button
                id="btn-home-campaign"
                onClick={onHome}
                className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-semibold py-3 px-4 rounded-xl transition-all duration-150"
              >
                <Home size={18} />
                Return to Level Selector
              </button>
            </div>
          </div>
        )}

        {/* Scenario 3: Standard Level Victory */}
        {isGameWon && !isCampaignFinished && (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center text-emerald-500 mb-3">
              <Award size={36} />
            </div>

            <h2 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-sans tracking-tight mb-1">
              Level Clear!
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mb-4">
              Awesome logic! You removed all arrow paths.
            </p>

            {/* 3-Star indicator based on performance */}
            <div className="flex items-center gap-1.5 justify-center mb-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <svg
                  key={i}
                  className={`w-7 h-7 ${
                    i < starCount
                      ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow-sm'
                      : 'text-slate-300 dark:text-slate-700 fill-none'
                  } transition-all duration-300`}
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              ))}
            </div>

            <div className="w-full bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-4 mb-6 border border-slate-100 dark:border-slate-800 flex justify-around">
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Taps</div>
                <div className="text-sm font-bold text-slate-700 dark:text-slate-200 font-mono">
                  {movesSpent} (Optimal: {totalBlocks})
                </div>
              </div>
              <div className="border-r border-slate-200 dark:border-slate-800" />
              <div>
                <div className="text-xs text-slate-400 uppercase font-semibold">Accuracy</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {efficiency}%
                </div>
              </div>
            </div>

            <div className="flex gap-2 w-full">
              <button
                id="btn-retry-clear"
                onClick={onRestart}
                className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl text-slate-700 dark:text-slate-200 transition-colors"
                title="Replay level"
                aria-label="Replay level"
              >
                <RotateCcw size={18} />
              </button>

              <button
                id="btn-nextlevel"
                onClick={onNextLevel}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/20 active:translate-y-0.5 transition-all duration-150"
              >
                <Play size={18} />
                Next Level
              </button>

              <button
                id="btn-home-clear"
                onClick={onHome}
                className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-xl text-slate-700 dark:text-slate-200 transition-colors"
                title="Menu select"
                aria-label="Menu select"
              >
                <Home size={18} />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
