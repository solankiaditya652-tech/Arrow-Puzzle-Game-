import React, { useState } from 'react';
import { Play, Sparkles, HelpCircle, Trophy, Moon, Sun, Flame, Shuffle, BarChart3 } from 'lucide-react';
import { LevelConfig, GameState } from '../types';

interface LevelSelectorProps {
  campaignLevels: LevelConfig[];
  completedLevels: number[];
  highscores: Record<number, number>; // level id -> minimal moves taken
  isDarkMode: boolean;
  onSelectLevel: (levelId: number) => void;
  onGenerateCustomLevel: (rows: number, cols: number, difficulty: any) => void;
  onToggleDarkMode: () => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  campaignLevels,
  completedLevels,
  highscores,
  isDarkMode,
  onSelectLevel,
  onGenerateCustomLevel,
  onToggleDarkMode,
}) => {
  // Simple state for procedurally generated levels custom config
  const [customRows, setCustomRows] = useState<number>(6);
  const [customCols, setCustomCols] = useState<number>(6);
  const [customDifficulty, setCustomDifficulty] = useState<'Beginner' | 'Normal' | 'Pro'>('Normal');
  const [showTutorial, setShowTutorial] = useState<boolean>(true);

  return (
    <div className="w-full max-w-md mx-auto px-4 py-8 flex flex-col gap-6 text-slate-800 dark:text-slate-100 min-h-screen">
      
      {/* Title & Brand Section */}
      <div className="flex items-center justify-between mt-2 select-none">
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest font-mono text-indigo-600 dark:text-indigo-400 font-black">
            Spatial Logic Puzzle
          </span>
          <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-slate-100 font-sans">
            Arrow Puzzle
          </h1>
        </div>
        <button
          id="btn-selector-toggle-dark"
          onClick={onToggleDarkMode}
          className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors duration-200"
          title="Toggle Dark Mode"
          aria-label="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      {/* Interactive Quick Help Cards */}
      {showTutorial && (
        <div className="relative bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-slate-800/50 dark:to-slate-800/30 border border-indigo-100/20 dark:border-slate-700/50 rounded-3xl p-5 shadow-xs select-none">
          <button
            id="btn-close-tutorial"
            onClick={() => setShowTutorial(false)}
            className="absolute top-3 right-3 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 font-bold p-1 text-xs"
            title="Dismiss"
          >
            ✕
          </button>
          
          <div className="flex gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-2xl h-fit shrink-0">
              <Sparkles size={18} />
            </div>
            <div className="flex flex-col gap-1 pr-4">
              <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-300">How to Play Arrow Puzzle</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
                Observe the overlapping pathways. Click on arrows that have a **100% clear pathway** to slide off the board. If a block collides with another block, you'll lose a life!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Section 1: Campaign Journey Levels (1-5) */}
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 select-none">
          Campaign Levels
        </h2>

        <div className="grid grid-cols-1 gap-3.5">
          {campaignLevels.map((level) => {
            const isCompleted = completedLevels.includes(level.id);
            const highscore = highscores[level.id];
            
            return (
              <div
                key={level.id}
                id={`campaign-level-${level.id}`}
                onClick={() => onSelectLevel(level.id)}
                className={`group flex items-center justify-between p-4.5 rounded-2xl cursor-pointer border transition-all duration-200 select-none active:scale-[0.98] ${
                  isCompleted
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-150/40 dark:border-emerald-900/40 hover:bg-emerald-50/60'
                    : 'bg-white dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {/* Level Number and state */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'bg-indigo-50 text-indigo-700 dark:bg-slate-700 dark:text-slate-200 group-hover:bg-indigo-100'
                  }`}>
                    {level.id}
                  </div>

                  <div className="flex flex-col">
                    <span className="font-bold text-base text-slate-800 dark:text-slate-100">
                      {level.name}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {level.gridRows}x{level.gridCols} • {level.difficulty} Difficulty
                    </span>
                  </div>
                </div>

                {/* Right performance stickers */}
                <div className="flex items-center gap-3">
                  {isCompleted && (
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Clear</span>
                      {highscore && (
                        <span className="text-[10px] text-slate-400 font-mono font-bold">
                          Best: {highscore} taps
                        </span>
                      )}
                    </div>
                  )}

                  <div className={`p-2.5 rounded-full transition-colors ${
                    isCompleted
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'bg-indigo-50 text-indigo-700 dark:bg-slate-700 dark:text-slate-300'
                  }`}>
                    <Play size={14} fill="currentColor" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Custom Procedural Levels (Infinite Replay!) */}
      <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 select-none">
          Infinite Randomizer
        </h2>

        <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-5 border border-slate-200/50 dark:border-slate-700/50 flex flex-col gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate unlimited unique grids on the fly. Guaranteed 100% solvable via live dependency solvers.
          </p>

          {/* Grid size sliders */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="select-grid-rows" className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Grid Size: {customRows} x {customCols}
              </label>
              
              <div className="flex items-center gap-1.5">
                <button
                  id="btn-dec-grid-size"
                  onClick={() => {
                    const next = Math.max(4, customRows - 1);
                    setCustomRows(next);
                    setCustomCols(next);
                  }}
                  className="px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-md transition-colors"
                >
                  -
                </button>
                <div id="grid-size-indicator" className="text-xs text-center font-mono font-bold min-w-8">
                  {customRows}✕{customCols}
                </div>
                <button
                  id="btn-inc-grid-size"
                  onClick={() => {
                    const next = Math.min(8, customRows + 1);
                    setCustomRows(next);
                    setCustomCols(next);
                  }}
                  className="px-2.5 py-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 rounded-md transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Custom Difficulty picker */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 select-none">
                Difficulty
              </span>
              <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 text-xs">
                {(['Beginner', 'Normal', 'Pro'] as const).map((diff) => (
                  <button
                    id={`diff-btn-${diff}`}
                    key={diff}
                    onClick={() => setCustomDifficulty(diff)}
                    className={`flex-1 py-1 px-1.5 font-semibold text-center transition-all ${
                      customDifficulty === diff
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {diff === 'Beginner' ? 'Easy' : diff === 'Normal' ? 'Med' : 'Hard'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Trigger button */}
          <button
            id="btn-generate-puzzle"
            onClick={() => onGenerateCustomLevel(customRows, customCols, customDifficulty)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
          >
            <Shuffle size={16} className="animate-spin-slow" />
            Generate Random Puzzle
          </button>
        </div>
      </div>

      {/* Footer statistics branding */}
      <footer className="mt-auto text-center py-4 select-none flex flex-col gap-1 items-center justify-center text-[10px] text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider font-mono">
          <Flame size={12} className="text-orange-500" />
          <span>Active Streak: {completedLevels.length} Levels Beaten</span>
        </div>
        <span>Arrow Puzzle Game • Solved with Real-time BFS Solver</span>
      </footer>
    </div>
  );
};
