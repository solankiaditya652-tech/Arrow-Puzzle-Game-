export interface CellCoords {
  r: number;
  c: number;
}

export interface ArrowBlock {
  id: string;
  cells: CellCoords[]; // ordered from tail (cells[0]) to head (cells[length-1])
  direction: 'U' | 'D' | 'L' | 'R'; // exit direction of the head template
  colorIndex: number; // to select a styling colors
  isClearing?: boolean; // currently animating off-screen
  slideOffset?: { x: number; y: number }; // slide-out transform coordinates
  isShaking?: boolean; // currently shaking
  highlighted?: boolean; // highlighted for hint
}

export interface LevelConfig {
  id: number;
  name: string;
  gridRows: number;
  gridCols: number;
  difficulty: 'Beginner' | 'Easy' | 'Normal' | 'Hard' | 'Pro' | 'Expert' | 'Daily';
  blocks: ArrowBlock[];
  movesCount: number;
}

export interface GameState {
  currentLevelId: number; // 1-5 for campaign, 0 for Custom/Daily
  lives: number;
  maxLives: number;
  gridRows: number;
  gridCols: number;
  blocks: ArrowBlock[];
  clearedBlockIds: string[];
  totalBlocksInLevel: number;
  hintsRemaining: number;
  isGameOver: boolean;
  isGameWon: boolean;
  score: number;
  isDarkMode: boolean;
  zoomScale: number; // factor for zooming (e.g. 0.8 to 1.2)
  soundEnabled: boolean;
}
