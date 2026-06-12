import { useState, useEffect } from 'react';
import { HelpCircle, RotateCcw, Lightbulb, Trophy } from 'lucide-react';
import { GameState, ArrowBlock, LevelConfig } from './types';
import { getCampaignLevels, generateProceduralLevel, canBlockEscape, solveLevel } from './levelGenerator';
import { Header } from './components/Header';
import { GameBoard } from './components/GameBoard';
import { GameOverlay } from './components/GameOverlay';
import { SettingsModal } from './components/SettingsModal';
import { LevelSelector } from './components/LevelSelector';
import { audioSynth } from './audio';

export default function App() {
  // Campaign levels cache
  const [campaignLevels] = useState<LevelConfig[]>(() => getCampaignLevels());

  // App-level views: 'menu' | 'game'
  const [view, setView] = useState<'menu' | 'game'>('menu');

  // Currently active Level config
  const [currentLevel, setCurrentLevel] = useState<LevelConfig | null>(null);

  // Stats stats
  const [completedLevels, setCompletedLevels] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem('arrow_completed_levels');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [highscores, setHighscores] = useState<Record<number, number>>(() => {
    try {
      const stored = localStorage.getItem('arrow_level_highscores');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Track gameplay stats
  const [movesSpent, setMovesSpent] = useState<number>(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Master active Game State
  const [state, setState] = useState<GameState>(() => {
    // Check theme settings initially
    let defaultDark = false;
    let defaultSound = true;
    try {
       defaultDark = localStorage.getItem('arrow_dark_mode') === 'true';
       defaultSound = localStorage.getItem('arrow_sound_enabled') !== 'false';
    } catch {}

    return {
      currentLevelId: 1,
      lives: 5,
      maxLives: 5,
      gridRows: 5,
      gridCols: 5,
      blocks: [],
      clearedBlockIds: [],
      totalBlocksInLevel: 0,
      hintsRemaining: 4,
      isGameOver: false,
      isGameWon: false,
      score: 0,
      isDarkMode: defaultDark,
      zoomScale: 1.0,
      soundEnabled: defaultSound,
    };
  });

  // Keep synth configured correctly with master state
  useEffect(() => {
    audioSynth.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  // Adjust theme on body element
  useEffect(() => {
    if (state.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.isDarkMode]);

  // Trigger campaign level selected
  const handleSelectLevel = (levelId: number) => {
    const matched = campaignLevels.find((level) => level.id === levelId);
    if (!matched) return;

    loadLevel(matched);
  };

  // Launch procedurally generated infinite puzzle
  const handleSelectCustomLevel = (rows: number, cols: number, difficulty: 'Beginner' | 'Normal' | 'Pro') => {
    // Setup a dynamic target density based on requested difficulty
    const density = difficulty === 'Beginner' ? 0.58 : difficulty === 'Normal' ? 0.70 : 0.78;
    const generated = generateProceduralLevel(
      0, // 0 denotes infinite custom modes
      'Infinite Grid',
      rows,
      cols,
      difficulty,
      density
    );

    loadLevel(generated);
  };

  // Bootstrap a level configuration into active state
  const loadLevel = (level: LevelConfig) => {
    // Deep clone blocks to prevent mutating initial definitions
    const clonedBlocks = level.blocks.map((b) => ({
      ...b,
      isClearing: false,
      isShaking: false,
      highlighted: false,
    }));

    setCurrentLevel(level);
    setMovesSpent(0);

    setState((prev) => ({
      ...prev,
      currentLevelId: level.id,
      lives: 5,
      maxLives: 5,
      gridRows: level.gridRows,
      gridCols: level.gridCols,
      blocks: clonedBlocks,
      clearedBlockIds: [],
      totalBlocksInLevel: clonedBlocks.length,
      hintsRemaining: 4,
      isGameOver: false,
      isGameWon: false,
      score: clonedBlocks.length,
    }));

    setView('game');
  };

  // Trigger restart of current level
  const handleRestartLevel = () => {
    if (!currentLevel) return;
    loadLevel(currentLevel);
  };

  const handleBackToMenu = () => {
    setView('menu');
  };

  // Handle active tile selection
  const handleBlockClick = (tappedBlock: ArrowBlock) => {
    // Guards
    if (state.isGameOver || state.isGameWon || tappedBlock.isClearing || tappedBlock.isShaking) {
      return;
    }

    setMovesSpent((prev) => prev + 1);

    // Run active collision resolver on board
    const clearable = canBlockEscape(tappedBlock, state.blocks, state.gridRows, state.gridCols);

    if (clearable) {
      // Success! Play sound feedback immediately
      audioSynth.playSuccessBlip();

      // Trigger sliding out animation
      setState((prev) => {
        const nextBlocks = prev.blocks.map((b) =>
          b.id === tappedBlock.id ? { ...b, isClearing: true, highlighted: false } : b
        );

        return {
          ...prev,
          blocks: nextBlocks,
        };
      });

      // Wait for exit transition to conclude (450ms) before structural state cleanup
      setTimeout(() => {
        setState((prev) => {
          // Double check block is still there
          const target = prev.blocks.find((b) => b.id === tappedBlock.id);
          if (!target) return prev;

          const updatedBlocks = prev.blocks.filter((b) => b.id !== tappedBlock.id);
          const nextCleared = [...prev.clearedBlockIds, tappedBlock.id];
          const won = updatedBlocks.length === 0;

          // If victory state triggered
          if (won) {
            audioSynth.playLevelClear();
            processVictorySave();
          }

          return {
            ...prev,
            blocks: updatedBlocks,
            clearedBlockIds: nextCleared,
            isGameWon: won,
            score: updatedBlocks.length,
          };
        });
      }, 400);

    } else {
      // Blocked! Trigger shake and heart penalty
      audioSynth.playErrorBuzz();

      setState((prev) => {
        const nextLives = Math.max(0, prev.lives - 1);
        const over = nextLives <= 0;

        if (over) {
          audioSynth.playGameOver();
        }

        const nextBlocks = prev.blocks.map((b) =>
          b.id === tappedBlock.id ? { ...b, isShaking: true } : b
        );

        return {
          ...prev,
          lives: nextLives,
          isGameOver: over,
          blocks: nextBlocks,
        };
      });

      // Clear shaking class on timeout
      setTimeout(() => {
        setState((prev) => {
          const nextBlocks = prev.blocks.map((b) =>
            b.id === tappedBlock.id ? { ...b, isShaking: false } : b
          );
          return {
            ...prev,
            blocks: nextBlocks,
          };
        });
      }, 350);
    }
  };

  // Perform persistence update for wins & high scores
  const processVictorySave = () => {
    if (!currentLevel) return;

    const levelId = currentLevel.id;
    // We only track stats on campaign levels 1-5
    if (levelId === 0) return;

    // 1. Mark completed
    setCompletedLevels((prev) => {
      const next = prev.includes(levelId) ? prev : [...prev, levelId];
      try {
        localStorage.setItem('arrow_completed_levels', JSON.stringify(next));
      } catch {}
      return next;
    });

    // 2. Track best high score moves of level (least moves)
    setHighscores((prev) => {
      // Add 1 since current click is concluding this frame
      const currentFinalMoves = movesSpent + 1;
      const originalBest = prev[levelId];
      const nextBest = originalBest ? Math.min(originalBest, currentFinalMoves) : currentFinalMoves;

      const next = { ...prev, [levelId]: nextBest };
      try {
        localStorage.setItem('arrow_level_highscores', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Move to next campaign level (or repeat if campaign cleared)
  const handleNextLevel = () => {
    if (!currentLevel) return;

    const currentId = currentLevel.id;
    const nextId = currentId + 1;

    // Check if next campaign level is valid
    const nextLevelConfig = campaignLevels.find((level) => level.id === nextId);

    if (nextLevelConfig) {
      loadLevel(nextLevelConfig);
    } else {
      // Loop campaign levels or go back to menu
      setView('menu');
    }
  };

  // Active level solved progress meter value
  const getProgressPercentage = () => {
    if (state.totalBlocksInLevel === 0) return 0;
    const cleared = state.totalBlocksInLevel - state.blocks.length;
    return Math.round((cleared / state.totalBlocksInLevel) * 100);
  };

  // Global settings changes
  const handleToggleDarkMode = () => {
    setState((prev) => {
      const nextDark = !prev.isDarkMode;
      try {
        localStorage.setItem('arrow_dark_mode', String(nextDark));
      } catch {}
      return {
        ...prev,
        isDarkMode: nextDark,
      };
    });
  };

  const handleToggleSound = () => {
    setState((prev) => {
      const nextSound = !prev.soundEnabled;
      try {
        localStorage.setItem('arrow_sound_enabled', String(nextSound));
      } catch {}
      return {
        ...prev,
        soundEnabled: nextSound,
      };
    });
  };

  const handleResetStats = () => {
    try {
      localStorage.removeItem('arrow_completed_levels');
      localStorage.removeItem('arrow_level_highscores');
    } catch {}
    setCompletedLevels([]);
    setHighscores({});
    setIsSettingsOpen(false);
  };

  // Zooms board size
  const handleZoomIn = () => {
    setState((prev) => ({
      ...prev,
      zoomScale: Math.min(1.2, prev.zoomScale + 0.1),
    }));
  };

  const handleZoomOut = () => {
    setState((prev) => ({
      ...prev,
      zoomScale: Math.max(0.8, prev.zoomScale - 0.1),
    }));
  };

  // Active board solver hint trigger
  const handleTriggerHint = () => {
    if (state.hintsRemaining <= 0 || state.isGameOver || state.isGameWon) return;

    // Run active solver sequence inside current remaining blocks
    const currentActiveBlocks = state.blocks;
    const currentSolvedOrder = solveLevel(currentActiveBlocks, state.gridRows, state.gridCols);

    if (currentSolvedOrder && currentSolvedOrder.length > 0) {
      // First clearable target block ID in queue
      const targetHintId = currentSolvedOrder[0];

      setState((prev) => {
        const nextBlocks = prev.blocks.map((b) =>
          b.id === targetHintId ? { ...b, highlighted: true } : { ...b, highlighted: false }
        );

        return {
          ...prev,
          blocks: nextBlocks,
          hintsRemaining: prev.hintsRemaining - 1,
        };
      });

      // Dismiss highlight highlight automatically in 3 seconds
      setTimeout(() => {
        setState((prev) => {
          const nextBlocks = prev.blocks.map((b) =>
            b.id === targetHintId ? { ...b, highlighted: false } : b
          );
          return {
            ...prev,
            blocks: nextBlocks,
          };
        });
      }, 3000);
    }
  };

  return (
    <div className="w-full min-h-screen transition-colors duration-300 bg-[#fbfaf8] dark:bg-slate-950 font-sans flex flex-col antialiased">
      
      {/* View 1: Main Menu Dashboard */}
      {view === 'menu' && (
        <div className="flex-1 animate-fade-in">
          <LevelSelector
            campaignLevels={campaignLevels}
            completedLevels={completedLevels}
            highscores={highscores}
            isDarkMode={state.isDarkMode}
            onSelectLevel={handleSelectLevel}
            onGenerateCustomLevel={handleSelectCustomLevel}
            onToggleDarkMode={handleToggleDarkMode}
          />
        </div>
      )}

      {/* View 2: Active Gameplay Screen */}
      {view === 'game' && currentLevel && (
        <div className="flex-1 flex flex-col justify-between max-w-md mx-auto w-full pb-8 animate-fade-in relative">
          
          {/* Header section includes lives, title, and buttons */}
          <Header
            gameState={state}
            currentLevelName={currentLevel.id === 0 ? 'Infinite Grid' : `Level ${currentLevel.id}`}
            currentLevelDifficulty={currentLevel.difficulty}
            onBackToMenu={handleBackToMenu}
            onRestart={handleRestartLevel}
            onToggleDarkMode={handleToggleDarkMode}
            onToggleSound={handleToggleSound}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          {/* Progress gauge bar */}
          <div className="px-5 w-full flex flex-col gap-1.5 select-none mt-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 dark:text-slate-500">
              <span className="font-mono">Clear progress</span>
              <span className="font-mono">{getProgressPercentage()}%</span>
            </div>
            
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/20 dark:border-slate-700/20">
              <div
                className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
          </div>

          {/* Principal grid Game board */}
          <div className="flex-1 flex items-center justify-center min-h-[360px]">
            <GameBoard
              gameState={state}
              onBlockClick={handleBlockClick}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
            />
          </div>

          {/* Interactive footer action row */}
          <footer className="w-full px-8 flex justify-center gap-10 items-center">
            
            {/* Hint Light bulb button with count sticker */}
            <button
              id="btn-use-hint"
              onClick={handleTriggerHint}
              disabled={state.hintsRemaining <= 0 || state.isGameOver || state.isGameWon}
              className={`relative flex items-center justify-center w-14 h-14 rounded-full border shadow-md active:translate-y-0.5 transition-all duration-150 cursor-pointer ${
                state.hintsRemaining > 0 
                  ? 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-600 dark:bg-slate-800 dark:border-amber-900/40 dark:text-amber-400'
                  : 'bg-slate-100 border-slate-200 text-slate-300 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-700 pointer-events-none'
              }`}
              title="Get an Escape Hint"
              aria-label="Get an Escape Hint"
            >
              <Lightbulb size={24} />
              
              {/* Badge count sticker */}
              {state.hintsRemaining > 0 && (
                <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-800 text-[10px] font-black font-mono text-white select-none border border-white/50 dark:bg-slate-900 shadow-xs">
                  {state.hintsRemaining}
                </span>
              )}
            </button>

            {/* Quick Reset current level layout */}
            <button
              id="btn-quick-reset"
              onClick={handleRestartLevel}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-250 dark:border-slate-700 dark:text-slate-250 shadow-md active:translate-y-0.5 transition-all duration-150 cursor-pointer"
              title="Reset current level"
              aria-label="Reset current level"
            >
              <RotateCcw size={22} className="transform active:rotate-180 transition-transform duration-300" />
            </button>

          </footer>

          {/* Overlay state screens for Level clearances, Losses, or completions */}
          <GameOverlay
            isGameOver={state.isGameOver}
            isGameWon={state.isGameWon}
            isCampaignFinished={state.currentLevelId === campaignLevels.length}
            score={state.score}
            lives={state.lives}
            levelNum={state.currentLevelId}
            movesSpent={movesSpent}
            totalBlocks={state.totalBlocksInLevel}
            onRestart={handleRestartLevel}
            onNextLevel={handleNextLevel}
            onHome={handleBackToMenu}
          />

          {/* Modal Settings drawer */}
          <SettingsModal
            isOpen={isSettingsOpen}
            gameState={state}
            onClose={() => setIsSettingsOpen(false)}
            onToggleSound={handleToggleSound}
            onResetStats={handleResetStats}
          />

        </div>
      )}

    </div>
  );
}
