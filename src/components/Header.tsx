import React from 'react';
import { ArrowLeft, Settings, Moon, Sun, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { GameState, LevelConfig } from '../types';

interface HeaderProps {
  gameState: GameState;
  currentLevelName: string;
  currentLevelDifficulty: string;
  onBackToMenu: () => void;
  onRestart: () => void;
  onToggleDarkMode: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  gameState,
  currentLevelName,
  currentLevelDifficulty,
  onBackToMenu,
  onRestart,
  onToggleDarkMode,
  onToggleSound,
  onOpenSettings,
}) => {
  const blocksRemaining = gameState.blocks.length;

  return (
    <header className="w-full max-w-md mx-auto pt-4 px-4 pb-2 flex flex-col gap-3">
      {/* Top action bar */}
      <div className="flex items-center justify-between w-full">
        <button
          id="btn-back-menu"
          onClick={onBackToMenu}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 text-slate-700 dark:text-slate-200"
          title="Back to Level Select"
          aria-label="Back to Level Select"
        >
          <ArrowLeft size={22} />
        </button>

        <h1 className="text-xl font-bold font-sans text-slate-800 dark:text-slate-100 tracking-tight">
          {currentLevelName}
        </h1>

        <div className="flex items-center gap-1">
          <button
            id="btn-toggle-sound"
            onClick={onToggleSound}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 text-slate-600 dark:text-slate-300"
            title={gameState.soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
            aria-label={gameState.soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
          >
            {gameState.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          
          <button
            id="btn-toggle-theme"
            onClick={onToggleDarkMode}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 text-slate-600 dark:text-slate-300"
            title="Toggle Theme"
            aria-label="Toggle Theme"
          >
            {gameState.isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            id="btn-open-settings"
            onClick={onOpenSettings}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 text-slate-600 dark:text-slate-300"
            title="Settings"
            aria-label="Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Info details row */}
      <div className="flex items-center justify-between w-full mt-1">
        {/* Remaining arrow tiles indicator */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full select-none shadow-xs border border-slate-200/50 dark:border-slate-700/50">
          {/* Navigation arrow style paper airplane */}
          <span className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1.5 text-sm font-mono">
            <svg
              className="w-4 h-4 transform rotate-45 -translate-y-[1px]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              ></path>
            </svg>
            {blocksRemaining}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">left</span>
        </div>

        {/* Heart lives container */}
        <div className="flex items-center gap-1 bg-red-50/50 dark:bg-red-950/20 px-3 py-1.5 rounded-full border border-red-100/30 dark:border-red-900/30 select-none">
          {Array.from({ length: gameState.maxLives }).map((_, i) => (
            <svg
              key={i}
              className={`w-5 h-5 transition-all duration-300 ${
                i < gameState.lives
                  ? 'text-rose-500 scale-100'
                  : 'text-slate-300 dark:text-slate-700 scale-90'
              }`}
              fill={i < gameState.lives ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          ))}
        </div>

        {/* Difficulty badge */}
        <div className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider select-none border border-indigo-100/40 dark:border-indigo-900/40">
          {currentLevelDifficulty}
        </div>
      </div>
    </header>
  );
};
