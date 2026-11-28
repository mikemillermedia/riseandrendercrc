import React from 'react';
import { Crown, RotateCw, Flag, Hand } from 'lucide-react';

/**
 * 1. SUBTLE CLASSICAL ESTATE WATERMARK (Columns, Crown, Checkered Corner)
 */
export const EstatePatternOverlay = () => (
  <svg
    className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none select-none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="estate-chess-pattern" width="140" height="140" patternUnits="userSpaceOnUse">
        {/* Classical Column */}
        <path
          d="M22 24 h24 M25 28 v36 M31 28 v36 M37 28 v36 M43 28 v36 M22 68 h24"
          fill="none"
          stroke="#C9A86A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* King's Crown */}
        <path
          d="M90 48 l4 -18 l10 10 l10 -14 l10 14 l10 -10 l4 18 z M90 52 h48"
          fill="none"
          stroke="#C9A86A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Checkered Marble Tile */}
        <rect x="26" y="96" width="10" height="10" fill="#C9A86A" />
        <rect x="36" y="106" width="10" height="10" fill="#C9A86A" />
        <rect x="26" y="106" width="10" height="10" fill="none" stroke="#C9A86A" strokeWidth="1.2" />
        <rect x="36" y="96" width="10" height="10" fill="none" stroke="#C9A86A" strokeWidth="1.2" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#estate-chess-pattern)" />
  </svg>
);

/**
 * 2. GRAND ESTATE HERO BANNER (For the Chess Lobby)
 */
interface ChessHeroBannerProps {
  activeCount: number;
  myWins: number;
}

export const ChessHeroBanner: React.FC<ChessHeroBannerProps> = ({ activeCount, myWins }) => (
  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
    {/* Obsidian & Brushed Gold Estate Plaque */}
    <div className="md:col-span-7 bg-[#141210] text-[#F6F3EC] rounded-[24px] p-6 sm:p-8 border border-[#C9A86A]/40 relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[200px]">
      <EstatePatternOverlay />
      <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#C9A86A]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#C9A86A] border border-[#C9A86A]/35 bg-[#C9A86A]/10 px-3 py-1 rounded-full">
          <Crown size={11} /> Grand Estate
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A8175]">
          3D Marble Set
        </span>
      </div>

      <div className="relative z-10 my-5">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-wide text-[#F6F3EC] leading-tight">
          Millerites <span className="text-[#C9A86A]">Chess</span>
        </h1>
        <p className="text-xs text-[#F6F3EC]/65 mt-1.5 max-w-md leading-relaxed">
          Hand-carved obsidian &amp; ivory 3D board. Challenge the family live, play the AI, or send an SMS invite.
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#C9A86A]/85 pt-3 border-t border-[#C9A86A]/20">
        <span>Est. Family Arcade</span>
        <span className="text-white/25">•</span>
        <span>Classic Rules</span>
      </div>
    </div>

    {/* Carrara Ivory Marble Stats Card */}
    <div className="md:col-span-5 bg-[#F6F3EC] text-[#141210] rounded-[24px] p-6 border border-[#C9A86A]/35 shadow-xl flex flex-col justify-between min-h-[200px]">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8A8175]">
          Terrace Standing
        </span>
        <span className="inline-flex items-center gap-1.5 bg-[#233329] text-[#F6F3EC] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {activeCount} Live
        </span>
      </div>

      <div className="my-4">
        <p className="font-serif text-4xl font-bold text-[#141210]">{myWins}</p>
        <p className="text-xs font-bold uppercase tracking-widest text-[#8A8175] mt-0.5">
          Career {myWins === 1 ? 'Victory' : 'Victories'}
        </p>
      </div>

      {/* Subtle Checkered Accent Bar */}
      <div className="flex items-center justify-between pt-3 border-t border-[#141210]/10">
        <div className="flex gap-0.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`w-2.5 h-2.5 ${i % 2 === 0 ? 'bg-[#141210]' : 'bg-[#C9A86A]/50'}`}
            />
          ))}
        </div>
        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#141210]">
          Your Move
        </span>
      </div>
    </div>
  </div>
);

/**
 * 3. LUXURY 3D BOARD FRAME & HUD (Wraps your Three.js Canvas)
 */
interface ChessBoardFrameProps {
  whiteName: string;
  blackName: string;
  isMyTurn: boolean;
  turnLabel: string;
  onBackToLobby: () => void;
  onResign?: () => void;
  onToggleControls?: () => void;
  onFlipBoard?: () => void;
  children: React.ReactNode; // Your 3D canvas mountRef div
}

export const ChessBoardFrame: React.FC<ChessBoardFrameProps> = ({
  whiteName,
  blackName,
  isMyTurn,
  turnLabel,
  onBackToLobby,
  onResign,
  onToggleControls,
  onFlipBoard,
  children,
}) => (
  <div className="bg-[#141210] text-[#F6F3EC] rounded-[32px] p-4 sm:p-6 border border-[#C9A86A]/35 shadow-2xl space-y-4">
    {/* Top Control Bar */}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <button
        type="button"
        onClick={onBackToLobby}
        className="text-xs font-bold uppercase tracking-widest text-[#F6F3EC]/80 hover:text-[#F6F3EC] bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 px-4 py-2 rounded-full transition-colors"
      >
        ← Lobby
      </button>

      <div className="flex items-center gap-2">
        {onResign && (
          <button
            type="button"
            onClick={onResign}
            title="Resign"
            className="p-2 rounded-full bg-[#FFFFFF]/10 hover:bg-red-500/20 text-[#F6F3EC]/75 hover:text-red-300 transition-colors"
          >
            <Flag size={14} />
          </button>
        )}
        {onToggleControls && (
          <button
            type="button"
            onClick={onToggleControls}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F6F3EC]/85 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 px-3.5 py-2 rounded-full transition-colors"
          >
            <Hand size={13} className="text-[#C9A86A]" /> Controls
          </button>
        )}
        {onFlipBoard && (
          <button
            type="button"
            onClick={onFlipBoard}
            title="Flip Board"
            className="p-2 rounded-full bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/15 text-[#C9A86A] transition-colors"
          >
            <RotateCw size={14} />
          </button>
        )}
      </div>
    </div>

    {/* 3D Canvas Viewport with Gold-Trimmed Overlay Badges */}
    <div className="relative rounded-[24px] overflow-hidden border border-[#C9A86A]/45 shadow-inner bg-[#0E0D0C]">
      {/* Floating Top HUD */}
      <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <span className="bg-[#141210]/85 backdrop-blur-md border border-[#C9A86A]/50 text-[#C9A86A] font-serif text-xs font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full shadow-lg">
          Millerites Chess
        </span>

        <span
          className={`inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-lg ${
            isMyTurn
              ? 'bg-[#C9A86A] text-[#141210]'
              : 'bg-[#141210]/85 border border-[#FFFFFF]/20 text-[#F6F3EC]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isMyTurn ? 'bg-[#141210] animate-pulse' : 'bg-[#C9A86A]'
            }`}
          />
          {turnLabel}
        </span>
      </div>

      {/* Three.js Canvas goes here */}
      {children}
    </div>

    {/* Bottom Carrara Ivory Player Plaque Bar */}
    <div className="bg-[#F6F3EC] text-[#141210] rounded-2xl px-4 py-3 border border-[#C9A86A]/35 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
      <div className="flex items-center gap-2">
        <span className="w-3.5 h-3.5 rounded-full bg-[#FFFFFF] border-2 border-[#C9A86A] shadow-sm" />
        <span>{whiteName}</span>
      </div>

      <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#8A8175]">
        Swipe to orbit • Tap to move
      </span>

      <div className="flex items-center gap-2">
        <span>{blackName}</span>
        <span className="w-3.5 h-3.5 rounded-full bg-[#141210] border-2 border-[#C9A86A] shadow-sm" />
      </div>
    </div>
  </div>
);
