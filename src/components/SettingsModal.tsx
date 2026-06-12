import React from 'react';
import { X, Play, HelpCircle, Trophy, Sparkles, Volume2, VolumeX, Smartphone } from 'lucide-react';
import { GameState } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  gameState: GameState;
  onClose: () => void;
  onToggleSound: () => void;
  onResetStats: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  gameState,
  onClose,
  onToggleSound,
  onResetStats,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-150">
      <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-2xl border border-slate-200/50 dark:border-slate-700/50 text-slate-800 dark:text-slate-100 transform scale-100 transition-transform">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Trophy className="text-amber-500" size={22} />
            <h2 className="text-xl font-bold font-sans tracking-tight">Game Settings</h2>
          </div>
          <button
            id="btn-close-settings"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors"
            title="Close"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col gap-5 text-sm">
          {/* Rules / Tutorial */}
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold mb-2">
              <HelpCircle size={16} />
              <span>How To Play</span>
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>Each block ends with an <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">arrow head</strong> pointing in its exit direction.</li>
              <li>Tap/click on a block to slide it in its exit direction.</li>
              <li>A block can only slide if its entire path out of the board is completely clear of other blocks.</li>
              <li>Collisions with other blocks will cost you <strong className="text-rose-500 font-semibold">1 Life (❤️)</strong>.</li>
              <li>Clear all blocks to win the level!</li>
            </ul>
          </div>

          {/* Sound settings */}
          <div className="flex items-center justify-between py-1 px-1">
            <div className="flex flex-col">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Sound Effects</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Play feedback on moves</span>
            </div>
            <button
              id="btn-toggle-sound-settings"
              onClick={onToggleSound}
              className={`flex items-center justify-center p-2.5 rounded-full transition-all duration-200 ${
                gameState.soundEnabled
                  ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                  : 'bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
              }`}
              title={gameState.soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
              aria-label={gameState.soundEnabled ? 'Mute Sound' : 'Unmute Sound'}
            >
              {gameState.soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>

          {/* Highscore & details */}
          <div className="flex items-center justify-between py-1 px-1 border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex flex-col">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Reset Match Stats</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Clear all local high scores</span>
            </div>
            <button
              id="btn-reset-stats"
              onClick={onResetStats}
              className="text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-3 py-2 rounded-xl border border-rose-200/50 dark:border-rose-900/50 transition-all active:scale-95 cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Device Optimization Mode info */}
          <div className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 select-none border-t border-slate-100 dark:border-slate-800 pt-3">
            <Smartphone size={14} className="mt-0.5 shrink-0" />
            <span>Responsive game framework is auto-optimized for both desktop cursors and high-precision mobile taps.</span>
          </div>
        </div>

        {/* Footer OK Close */}
        <button
          id="btn-confirm-settings"
          onClick={onClose}
          className="w-full mt-6 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 rounded-xl font-bold transition-all active:scale-98 cursor-pointer"
        >
          Confirm Settings
        </button>
      </div>
    </div>
  );
};
