import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { ArrowBlock, GameState } from '../types';

interface GameBoardProps {
  gameState: GameState;
  onBlockClick: (block: ArrowBlock) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  onBlockClick,
  onZoomIn,
  onZoomOut,
}) => {
  const { gridRows, gridCols, blocks, zoomScale } = gameState;

  // Render SVG units
  const SVG_SIZE = 600;
  const colWidth = SVG_SIZE / gridCols;
  const rowHeight = SVG_SIZE / gridRows;

  // Palette mapper for blocks
  // If multi-color is disabled, utilize uniform steel slate navy (or cream slate in dark mode)
  const getBlockColor = (block: ArrowBlock) => {
    if (block.highlighted) {
      return '#3b82f6'; // Bright glow blue for hints
    }
    
    // Normal uniform colors matching the high contrast screenshots
    if (gameState.isDarkMode) {
      return '#e2e8f0'; // Crisp slate-200 in dark mode
    } else {
      return '#1e2d44'; // Solid dark-navy in light mode (#1d2d44)
    }
  };

  // Helper to generate the SVG Arrowhead Path
  const getArrowheadPath = (cx: number, cy: number, dir: 'U' | 'D' | 'L' | 'R') => {
    // Arrow sizes proportional to the grid cell width
    const baseWidth = Math.min(colWidth, rowHeight) * 0.22;
    const arrowLen = Math.min(colWidth, rowHeight) * 0.24;
    
    switch (dir) {
      case 'U':
        return `M ${cx - baseWidth} ${cy + baseWidth * 0.5} L ${cx} ${cy - arrowLen} L ${cx + baseWidth} ${cy + baseWidth * 0.5} Z`;
      case 'D':
        return `M ${cx - baseWidth} ${cy - baseWidth * 0.5} L ${cx} ${cy + arrowLen} L ${cx + baseWidth} ${cy - baseWidth * 0.5} Z`;
      case 'L':
        return `M ${cx + baseWidth * 0.5} ${cy - baseWidth} L ${cx - arrowLen} ${cy} L ${cx + baseWidth * 0.5} ${cy + baseWidth} Z`;
      case 'R':
        return `M ${cx - baseWidth * 0.5} ${cy - baseWidth} L ${cx + arrowLen} ${cy} L ${cx - baseWidth * 0.5} ${cy + baseWidth} Z`;
    }
  };

  // Helper to create the string d attribute of connection lines
  const getBlockPathData = (block: ArrowBlock) => {
    if (block.cells.length < 2) return '';
    
    return block.cells
      .map((cell, idx) => {
        const cx = (cell.c + 0.5) * colWidth;
        const cy = (cell.r + 0.5) * rowHeight;
        return `${idx === 0 ? 'M' : 'L'} ${cx} ${cy}`;
      })
      .join(' ');
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      {/* Zoom in/out Floating Overlay Controls */}
      <div className="absolute right-4 bottom-4 flex flex-col bg-white dark:bg-slate-800 shadow-md rounded-full border border-slate-200/50 dark:border-slate-700/50 overflow-hidden z-20">
        <button
          id="btn-zoom-in"
          onClick={onZoomIn}
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors duration-150 border-b border-slate-100 dark:border-slate-700"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <Plus size={18} />
        </button>
        <button
          id="btn-zoom-out"
          onClick={onZoomOut}
          className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors duration-150"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <Minus size={18} />
        </button>
      </div>

      {/* Outer scale container */}
      <div
        className="transition-transform duration-300 ease-out origin-center w-full max-w-md aspect-square bg-[#faf8f5] dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200/40 dark:border-slate-800/40 overflow-hidden"
        style={{ transform: `scale(${zoomScale})` }}
      >
        <div className="relative w-full h-full">
          {/* Layer 1: Background Subtle Grid Dots / Boxes */}
          <div className="absolute inset-0 grid" style={{
            gridTemplateRows: `repeat(${gridRows}, minmax(0, 1fr))`,
            gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`
          }}>
            {Array.from({ length: gridRows * gridCols }).map((_, idx) => {
              const r = Math.floor(idx / gridCols);
              const c = idx % gridCols;
              return (
                <div
                  key={idx}
                  id={`grid-cell-${r}-${c}`}
                  className="w-full h-full flex items-center justify-center border-[0.5px] border-slate-200/20 dark:border-slate-800/20"
                >
                  {/* Small elegant layout center dot */}
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300/30 dark:bg-slate-700/30" />
                </div>
              );
            })}
          </div>

          {/* Layer 2: Interactive SVG Pipes and Arrows */}
          <svg
            id="puzzle-svg-canvas"
            className="absolute inset-0 w-full h-full overflow-visible select-none"
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          >
            {blocks.map((block) => {
              // Retrieve coordinates
              const headCell = block.cells[block.cells.length - 1];
              const hx = (headCell.c + 0.5) * colWidth;
              const hy = (headCell.r + 0.5) * rowHeight;

              const isSingleCell = block.cells.length === 1;

              // Tail starts
              const tailCell = block.cells[0];
              const tx = (tailCell.c + 0.5) * colWidth;
              const ty = (tailCell.r + 0.5) * rowHeight;

              const blockColor = getBlockColor(block);
              
              // CSS animation / transform properties
              let slideClass = '';
              let slideStyle: React.CSSProperties = {
                transformOrigin: 'center',
                transition: block.isClearing 
                  ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease-out' 
                  : block.isShaking 
                    ? 'none' 
                    : 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: block.isClearing ? 0 : 1,
              };

              if (block.isClearing) {
                const shiftDist = SVG_SIZE * 1.5;
                if (block.direction === 'U') slideStyle.transform = `translateY(-${shiftDist}px)`;
                else if (block.direction === 'D') slideStyle.transform = `translateY(${shiftDist}px)`;
                else if (block.direction === 'L') slideStyle.transform = `translateX(-${shiftDist}px)`;
                else if (block.direction === 'R') slideStyle.transform = `translateX(${shiftDist}px)`;
              } else if (block.isShaking) {
                slideClass = 'animate-shake-horizontal';
              }

              // Create group wrapper for easy tapping and smooth animations
              return (
                <g
                  key={block.id}
                  id={`arrow-block-${block.id}`}
                  onClick={() => onBlockClick(block)}
                  className={`group select-none cursor-pointer ${slideClass}`}
                  style={slideStyle}
                >
                  {/* Invisible thick padding path for making small arrows super easy to hit on mobile */}
                  {!isSingleCell ? (
                    <path
                      d={getBlockPathData(block)}
                      stroke="transparent"
                      strokeWidth={colWidth * 0.65}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  ) : (
                    <circle
                      cx={hx}
                      cy={hy}
                      r={colWidth * 0.4}
                      fill="transparent"
                    />
                  )}

                  {/* Render Pipe connector (stem) */}
                  {!isSingleCell && (
                    <path
                      d={getBlockPathData(block)}
                      stroke={blockColor}
                      strokeWidth={Math.min(colWidth, rowHeight) * 0.24} // screenshot style thick rounded pipes
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      className="transition-colors duration-200 group-hover:opacity-85"
                    />
                  )}

                  {/* If it's a single cell block, draw a short beautiful stem connected to arrowhead */}
                  {isSingleCell && (
                    <path
                      d={(() => {
                        const len = colWidth * 0.16;
                        if (block.direction === 'U') return `M ${hx} ${hy + len} L ${hx} ${hy}`;
                        if (block.direction === 'D') return `M ${hx} ${hy - len} L ${hx} ${hy}`;
                        if (block.direction === 'L') return `M ${hx + len} ${hy} L ${hx} ${hy}`;
                        return `M ${hx - len} ${hy} L ${hx} ${hy}`;
                      })()}
                      stroke={blockColor}
                      strokeWidth={Math.min(colWidth, rowHeight) * 0.24}
                      strokeLinecap="round"
                      fill="none"
                      className="transition-colors duration-200 group-hover:opacity-85"
                    />
                  )}

                  {/* Render the solid Arrowhead */}
                  <path
                    d={getArrowheadPath(hx, hy, block.direction)}
                    fill={blockColor}
                    className="transition-colors duration-200 group-hover:opacity-85"
                  />

                  {/* Small aesthetic inner cap for bent pipes tail (optional cute visual dot) */}
                  {!isSingleCell && (
                    <circle
                      cx={tx}
                      cy={ty}
                      r={Math.min(colWidth, rowHeight) * 0.05}
                      fill={block.highlighted ? '#60a5fa' : gameState.isDarkMode ? '#475569' : '#ffffff/80'}
                      className="opacity-40"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
