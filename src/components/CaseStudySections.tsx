import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  KeyRound,
  Lock,
  Sparkles,
  GitFork,
  RefreshCw,
} from 'lucide-react';
import { LEVELS_BY_MODE } from '../game/levels';
import type { ObstacleMode } from '../game/types';

interface CaseStudyHeaderProps {
  activeMode: ObstacleMode;
  onSelectMode: (mode: ObstacleMode) => void;
  onJumpToPrototype: () => void;
}

export const CaseStudyHeader: React.FC<CaseStudyHeaderProps> = ({
  activeMode,
  onSelectMode,
  onJumpToPrototype,
}) => (
  <header className="sticky top-0 z-30 bg-[#F4EBDC]/92 backdrop-blur-sm border-b border-[#E3D5C0]">
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4 sm:gap-8">
      {/* Zone 1: Single-line Brand Wordmark */}
      <a
        href="#hero"
        className="font-display font-black text-xl tracking-tight whitespace-nowrap shrink-0"
      >
        <span className="text-[#6B4F3B]">Amaze </span>
        <span className="text-[#D4A13B]">GO!</span>
      </a>

      {/* Zone 2: Concise single-line nav links */}
      <nav
        aria-label="Case study sections"
        className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#7E624D]"
      >
        <a
          href="#problem"
          className="hover:text-[#4A3325] transition-colors whitespace-nowrap shrink-0"
        >
          Design Problem
        </a>
        <a
          href="#concept"
          className="hover:text-[#4A3325] transition-colors whitespace-nowrap shrink-0"
        >
          Concept
        </a>
        <a
          href="#prototype"
          className="hover:text-[#4A3325] transition-colors whitespace-nowrap shrink-0"
        >
          Prototype
        </a>
        <a
          href="#progression"
          className="hover:text-[#4A3325] transition-colors whitespace-nowrap shrink-0"
        >
          Levels
        </a>
        <a
          href="#effects"
          className="hover:text-[#4A3325] transition-colors whitespace-nowrap shrink-0"
        >
          Effects
        </a>
      </nav>

      {/* Zone 3: Obstacle Switcher + Primary CTA */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div
          role="group"
          aria-label="Obstacle concept switcher"
          className="inline-flex items-center p-1 rounded-xl bg-[#EAE0CE] border border-[#DDD0BA]"
        >
          <button
            type="button"
            onClick={() => onSelectMode('mirror')}
            aria-pressed={activeMode === 'mirror'}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-display font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
              activeMode === 'mirror'
                ? 'bg-[#FFFDF9] text-[#4A3325] shadow-sm'
                : 'text-[#7E624D] hover:text-[#4A3325]'
            }`}
          >
            Mirror
          </button>
          <button
            type="button"
            onClick={() => onSelectMode('switch_gate')}
            aria-pressed={activeMode === 'switch_gate'}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-display font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
              activeMode === 'switch_gate'
                ? 'bg-[#FFFDF9] text-[#4A3325] shadow-sm'
                : 'text-[#7E624D] hover:text-[#4A3325]'
            }`}
          >
            Switch Gate
          </button>
        </div>

        <button
          type="button"
          onClick={onJumpToPrototype}
          className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-[#6B4F3B] hover:bg-[#553D2C] text-[#FFFDF9] text-xs font-display font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          Play Prototype
        </button>
      </div>
    </div>
  </header>
);

export const HeroSchematic: React.FC = () => (
  <div className="rounded-[28px] bg-[#FBF7F0] border border-[#E5D7C2] p-6 sm:p-8 shadow-[0_14px_40px_rgba(74,51,37,0.06)]">
    <svg
      viewBox="0 0 360 270"
      className="w-full h-auto"
      role="img"
      aria-label="Switch Gate schematic showing a Key Arrow unlocking an internal barrier"
    >
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 6 }).map((__, c) => (
          <circle
            key={`${c}-${r}`}
            cx={48 + c * 52}
            cy={38 + r * 48}
            r={2}
            fill="#D5C4AC"
          />
        ))
      )}

      {/* Key Arrow */}
      <path
        d="M 100 86 L 100 48 Q 100 38 90 38 L 54 38"
        fill="none"
        stroke="#6B4F3B"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="44,38 58,31 55,38 58,45" fill="#6B4F3B" />
      <g transform="translate(100, 86)">
        <circle r={12} fill="#FFFDF9" stroke="#D4A13B" strokeWidth={2.5} />
        <circle
          cx={-3}
          cy={0}
          r={3}
          fill="none"
          stroke="#B58222"
          strokeWidth={1.8}
        />
        <path
          d="M 0 0 L 6 0 M 3.5 0 L 3.5 2.5 M 5.8 0 L 5.8 2"
          fill="none"
          stroke="#B58222"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </g>

      {/* Curved Key Flight Arc */}
      <path
        d="M 38 38 Q 115 8 184 108"
        fill="none"
        stroke="#D4A13B"
        strokeWidth={2}
        strokeDasharray="5 5"
      />
      <polygon points="184,108 176,100 183,99 187,94" fill="#D4A13B" />

      {/* Switch Gate internal barrier */}
      <line
        x1={84}
        y1={110}
        x2={274}
        y2={110}
        stroke="#6B4F3B"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <line
        x1={84}
        y1={110}
        x2={274}
        y2={110}
        stroke="#E7C16B"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="7 6"
      />
      <circle cx={84} cy={110} r={7} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.5} />
      <circle cx={274} cy={110} r={7} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.5} />
      <g transform="translate(184, 110)">
        <circle r={14} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.5} />
        <path
          d="M -4 -1 V -4.5 A 4 4 0 0 1 4 -4.5 V -1"
          fill="none"
          stroke="#B58222"
          strokeWidth={2}
          strokeLinecap="round"
        />
        <rect
          x={-5.5}
          y={-1}
          width={11}
          height={8}
          rx={2}
          fill="#D4A13B"
          stroke="#6B4F3B"
          strokeWidth={1.5}
        />
      </g>

      {/* Blocked arrows below the gate */}
      <path
        d="M 100 182 L 142 182 Q 152 182 152 172 L 152 142"
        fill="none"
        stroke="#6B4F3B"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="152,130 145,144 152,141 159,144" fill="#6B4F3B" />

      <path
        d="M 256 230 L 256 192 Q 256 182 246 182 L 214 182 Q 204 182 204 172 L 204 142"
        fill="none"
        stroke="#6B4F3B"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="204,130 197,144 204,141 211,144" fill="#6B4F3B" />
    </svg>

    <div className="mt-4 pt-4 border-t border-[#EAE0CE] flex items-center justify-between text-xs text-[#8C715B]">
      <span>Internal passage barrier</span>
      <span aria-hidden="true">·</span>
      <span>1:1 Key Arrow pairing</span>
      <span aria-hidden="true">·</span>
      <span>Dissolves on unlock</span>
    </div>
  </div>
);

export const MirrorHeroSchematic: React.FC = () => (
  <div className="rounded-[28px] bg-[#FBF7F0] border border-[#E5D7C2] p-6 sm:p-8 shadow-[0_14px_40px_rgba(74,51,37,0.06)]">
    <svg
      viewBox="0 0 360 270"
      className="w-full h-auto"
      role="img"
      aria-label="Mirror schematic showing diagonal '/' and '\\' tiles turning arrows by 90 degrees"
    >
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 6 }).map((__, c) => (
          <circle
            key={`${c}-${r}`}
            cx={48 + c * 52}
            cy={38 + r * 48}
            r={2}
            fill="#D5C4AC"
          />
        ))
      )}

      {/* Arrow approaching '/' mirror from left (moving right -> up) */}
      <path
        d="M 48 182 L 138 182"
        fill="none"
        stroke="#6B4F3B"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <polygon points="150,182 136,175 139,182 136,189" fill="#6B4F3B" />

      {/* Dotted reflected trajectory: (204,182) '/' -> (204,86) '\' -> (308,86) */}
      <path
        d="M 152 182 L 190 182 Q 204 182 204 168 L 204 100 Q 204 86 218 86 L 298 86"
        fill="none"
        stroke="#D4A13B"
        strokeWidth={2.5}
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
      <polygon points="308,86 294,79 297,86 294,93" fill="#D4A13B" />

      {/* Mirror '/' at (204, 182) */}
      <g transform="translate(204, 182)">
        <rect
          x={-21}
          y={-21}
          width={42}
          height={42}
          rx={9}
          fill="#FFFDF9"
          stroke="#D5C3A8"
          strokeWidth={1.8}
        />
        <line x1={-13} y1={13} x2={13} y2={-13} stroke="#6B4F3B" strokeWidth={7} strokeLinecap="round" />
        <line x1={-13} y1={13} x2={13} y2={-13} stroke="#E7C16B" strokeWidth={2.8} strokeLinecap="round" />
        <circle cx={-13} cy={13} r={3} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={1.6} />
        <circle cx={13} cy={-13} r={3} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={1.6} />
      </g>

      {/* Mirror '\' at (204, 86) */}
      <g transform="translate(204, 86)">
        <rect
          x={-21}
          y={-21}
          width={42}
          height={42}
          rx={9}
          fill="#FFFDF9"
          stroke="#D5C3A8"
          strokeWidth={1.8}
        />
        <line x1={-13} y1={-13} x2={13} y2={13} stroke="#6B4F3B" strokeWidth={7} strokeLinecap="round" />
        <line x1={-13} y1={-13} x2={13} y2={13} stroke="#E7C16B" strokeWidth={2.8} strokeLinecap="round" />
        <circle cx={-13} cy={-13} r={3} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={1.6} />
        <circle cx={13} cy={13} r={3} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={1.6} />
      </g>

      {/* Secondary vertical arrow on bottom right */}
      <path
        d="M 256 230 L 308 230 L 308 194"
        fill="none"
        stroke="#6B4F3B"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="308,182 301,196 308,193 315,196" fill="#6B4F3B" />
    </svg>

    <div className="mt-4 pt-4 border-t border-[#EAE0CE] flex items-center justify-between text-xs text-[#8C715B]">
      <span>90° optical deflection</span>
      <span aria-hidden="true">·</span>
      <span>Fixed “/” &amp; “\” tiles</span>
      <span aria-hidden="true">·</span>
      <span>Multi-bounce chains</span>
    </div>
  </div>
);

export const GateStatesInspector: React.FC = () => {
  const [selectedState, setSelectedState] = useState<
    'locked' | 'flash' | 'dissolved' | 'invalid'
  >('locked');

  const descriptions: Record<
    typeof selectedState,
    { title: string; detail: string }
  > = {
    locked: {
      title: 'Locked Barrier',
      detail:
        'Spans the full blocked passage with rounded end-posts, slotted gold inlay, and a central padlock medallion.',
    },
    flash: {
      title: 'Key Arrival & Unlock Flash',
      detail:
        'When the paired Key Arrow clears the board, its key arcs into the medallion. The shackle pops open with a warm gold flash.',
    },
    dissolved: {
      title: 'Dissolved & Open Lane',
      detail:
        'The barrier fractures into warm wood and gold fragments that fade away completely—leaving zero leftover sprite clutter.',
    },
    invalid: {
      title: 'Blocked Move Feedback',
      detail:
        'Tapping an arrow blocked by a closed gate tints muted terracotta, shakes briefly, and removes one blue life droplet.',
    },
  };

  return (
    <div className="rounded-[28px] bg-[#FBF7F0] border border-[#E5D7C2] p-6 sm:p-8">
      <div className="flex flex-wrap gap-2 mb-6">
        {(
          [
            ['locked', 'Locked'],
            ['flash', 'Key Flash'],
            ['dissolved', 'Dissolved'],
            ['invalid', 'Invalid Tap'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedState(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-colors cursor-pointer ${
              selectedState === key
                ? 'bg-[#6B4F3B] text-[#FFFDF9]'
                : 'bg-[#F4EBDC] text-[#6B4F3B] hover:bg-[#EAE0CE]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="rounded-2xl bg-[#F4EBDC] border border-[#E5D7C2] p-5 flex items-center justify-center">
          <svg
            viewBox="0 0 260 150"
            className="w-full max-w-[260px] h-auto"
            aria-label={`Gate visual state: ${descriptions[selectedState].title}`}
          >
            {Array.from({ length: 3 }).map((_, r) =>
              Array.from({ length: 5 }).map((__, c) => (
                <circle
                  key={`${c}-${r}`}
                  cx={34 + c * 48}
                  cy={32 + r * 44}
                  r={1.8}
                  fill="#D2C0A6"
                />
              ))
            )}

            <path
              d="M 130 124 L 130 96"
              fill="none"
              stroke={selectedState === 'invalid' ? '#C95B4B' : '#6B4F3B'}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <polygon
              points="130,86 123,99 130,96 137,99"
              fill={selectedState === 'invalid' ? '#C95B4B' : '#6B4F3B'}
            />

            {selectedState !== 'dissolved' && (
              <g>
                <line
                  x1={52}
                  y1={64}
                  x2={208}
                  y2={64}
                  stroke={
                    selectedState === 'invalid'
                      ? '#C95B4B'
                      : selectedState === 'flash'
                      ? '#D4A13B'
                      : '#6B4F3B'
                  }
                  strokeWidth={9}
                  strokeLinecap="round"
                />
                <line
                  x1={52}
                  y1={64}
                  x2={208}
                  y2={64}
                  stroke={selectedState === 'invalid' ? '#F6D6CF' : '#E7C16B'}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeDasharray="6 5"
                />
                <circle
                  cx={52}
                  cy={64}
                  r={6.5}
                  fill="#FFFDF9"
                  stroke={selectedState === 'invalid' ? '#C95B4B' : '#6B4F3B'}
                  strokeWidth={2.5}
                />
                <circle
                  cx={208}
                  cy={64}
                  r={6.5}
                  fill="#FFFDF9"
                  stroke={selectedState === 'invalid' ? '#C95B4B' : '#6B4F3B'}
                  strokeWidth={2.5}
                />
                <g transform="translate(130, 64)">
                  <circle
                    r={13}
                    fill={selectedState === 'flash' ? '#F9DF96' : '#FFFDF9'}
                    stroke={selectedState === 'invalid' ? '#C95B4B' : '#6B4F3B'}
                    strokeWidth={2.4}
                  />
                  <path
                    d="M -3.5 -1 V -4.5 A 3.5 3.5 0 0 1 3.5 -4.5 V -1"
                    fill="none"
                    stroke={selectedState === 'invalid' ? '#C95B4B' : '#B58222'}
                    strokeWidth={2}
                    strokeLinecap="round"
                    transform={
                      selectedState === 'flash'
                        ? 'translate(0, -2.2)'
                        : undefined
                    }
                  />
                  <rect
                    x={-5}
                    y={-1}
                    width={10}
                    height={7.5}
                    rx={2}
                    fill={selectedState === 'invalid' ? '#C95B4B' : '#D4A13B'}
                    stroke={selectedState === 'invalid' ? '#C95B4B' : '#6B4F3B'}
                    strokeWidth={1.4}
                  />
                </g>
              </g>
            )}

            {selectedState === 'dissolved' && (
              <g opacity={0.85}>
                <rect x={68} y={46} width={7} height={4} rx={1} fill="#6B4F3B" transform="rotate(-18 71 48)" />
                <rect x={108} y={76} width={6} height={4} rx={1} fill="#D4A13B" transform="rotate(24 111 78)" />
                <circle cx={136} cy={45} r={3} fill="#E7C16B" />
                <rect x={165} y={78} width={7} height={4} rx={1} fill="#6B4F3B" transform="rotate(-28 168 80)" />
                <circle cx={194} cy={48} r={2.5} fill="#D4A13B" />
                <path
                  d="M 130 78 L 130 22"
                  fill="none"
                  stroke="#D4A13B"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <polygon points="130,15 125,25 135,25" fill="#D4A13B" />
              </g>
            )}
          </svg>
        </div>

        <div>
          <h4 className="font-display font-extrabold text-lg text-[#4A3325]">
            {descriptions[selectedState].title}
          </h4>
          <p className="text-sm text-[#6B4F3B] leading-relaxed mt-2">
            {descriptions[selectedState].detail}
          </p>
        </div>
      </div>
    </div>
  );
};

export const MirrorStatesInspector: React.FC = () => {
  const [selectedState, setSelectedState] = useState<
    'forward' | 'back' | 'pulse' | 'blocked'
  >('forward');

  const descriptions: Record<
    typeof selectedState,
    { title: string; detail: string }
  > = {
    forward: {
      title: 'Forward Mirror "/" Tile',
      detail:
        'A bottom-left to top-right reflective blade. Rightward arrows bend upward, while downward arrows turn left.',
    },
    back: {
      title: 'Backward Mirror "\\" Tile',
      detail:
        'A top-left to bottom-right reflective blade. Rightward arrows bend downward, while upward arrows turn left.',
    },
    pulse: {
      title: 'Contact Pulse & Sparkles',
      detail:
        'As an exiting arrow rounds the mirror corner, the frame scales gently and emits warm gold glint dots without blocking vision.',
    },
    blocked: {
      title: 'Blocked Reflected Path',
      detail:
        'If another arrow sits anywhere after the reflection bend, tapping fails, highlights the distant blocker, and costs 1 life.',
    },
  };

  return (
    <div className="rounded-[28px] bg-[#FBF7F0] border border-[#E5D7C2] p-6 sm:p-8">
      <div className="flex flex-wrap gap-2 mb-6">
        {(
          [
            ['forward', '"/" Mirror'],
            ['back', '"\\" Mirror'],
            ['pulse', 'Contact Pulse'],
            ['blocked', 'Blocked Bounce'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedState(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-colors cursor-pointer ${
              selectedState === key
                ? 'bg-[#6B4F3B] text-[#FFFDF9]'
                : 'bg-[#F4EBDC] text-[#6B4F3B] hover:bg-[#EAE0CE]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="rounded-2xl bg-[#F4EBDC] border border-[#E5D7C2] p-5 flex items-center justify-center">
          <svg
            viewBox="0 0 260 150"
            className="w-full max-w-[260px] h-auto"
            aria-label={`Mirror visual state: ${descriptions[selectedState].title}`}
          >
            {Array.from({ length: 3 }).map((_, r) =>
              Array.from({ length: 5 }).map((__, c) => (
                <circle
                  key={`${c}-${r}`}
                  cx={34 + c * 48}
                  cy={32 + r * 44}
                  r={1.8}
                  fill="#D2C0A6"
                />
              ))
            )}

            {/* Incoming arrow moving rightward */}
            <path
              d="M 34 76 L 96 76"
              fill="none"
              stroke={selectedState === 'blocked' ? '#C95B4B' : '#6B4F3B'}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <polygon
              points="106,76 93,69 96,76 93,83"
              fill={selectedState === 'blocked' ? '#C95B4B' : '#6B4F3B'}
            />

            {/* Dotted exit projection */}
            {selectedState === 'back' ? (
              <path
                d="M 130 76 L 130 132"
                fill="none"
                stroke="#D4A13B"
                strokeWidth={2.2}
                strokeDasharray="4 4"
              />
            ) : (
              <path
                d="M 130 76 L 130 22"
                fill="none"
                stroke={selectedState === 'blocked' ? '#C95B4B' : '#D4A13B'}
                strokeWidth={2.2}
                strokeDasharray="4 4"
              />
            )}

            {/* Blocker arrow above mirror in blocked state */}
            {selectedState === 'blocked' && (
              <g>
                <path
                  d="M 178 32 L 140 32"
                  fill="none"
                  stroke="#B5633C"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <polygon points="129,32 142,25 139,32 142,39" fill="#B5633C" />
              </g>
            )}

            {/* Mirror tile at center (130, 76) */}
            <g
              transform={`translate(130, 76) scale(${
                selectedState === 'pulse' ? 1.12 : 1
              })`}
            >
              <rect
                x={-20}
                y={-20}
                width={40}
                height={40}
                rx={8}
                fill={selectedState === 'pulse' ? '#FFF5DC' : '#FFFDF9'}
                stroke={selectedState === 'pulse' ? '#D4A13B' : '#D5C3A8'}
                strokeWidth={selectedState === 'pulse' ? 2.2 : 1.6}
              />
              {selectedState === 'back' ? (
                <>
                  <line x1={-12} y1={-12} x2={12} y2={12} stroke="#6B4F3B" strokeWidth={7} strokeLinecap="round" />
                  <line x1={-12} y1={-12} x2={12} y2={12} stroke="#E7C16B" strokeWidth={2.8} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <line
                    x1={-12}
                    y1={12}
                    x2={12}
                    y2={-12}
                    stroke={selectedState === 'pulse' ? '#D4A13B' : '#6B4F3B'}
                    strokeWidth={7}
                    strokeLinecap="round"
                  />
                  <line
                    x1={-12}
                    y1={12}
                    x2={12}
                    y2={-12}
                    stroke={selectedState === 'pulse' ? '#FFFDF9' : '#E7C16B'}
                    strokeWidth={2.8}
                    strokeLinecap="round"
                  />
                </>
              )}
              {selectedState === 'pulse' && (
                <>
                  <circle cx={-18} cy={-18} r={2.5} fill="#D4A13B" />
                  <circle cx={18} cy={-18} r={2.5} fill="#E7C16B" />
                  <circle cx={-18} cy={18} r={2.5} fill="#E7C16B" />
                  <circle cx={18} cy={18} r={2.5} fill="#D4A13B" />
                </>
              )}
            </g>
          </svg>
        </div>

        <div>
          <h4 className="font-display font-extrabold text-lg text-[#4A3325]">
            {descriptions[selectedState].title}
          </h4>
          <p className="text-sm text-[#6B4F3B] leading-relaxed mt-2">
            {descriptions[selectedState].detail}
          </p>
        </div>
      </div>
    </div>
  );
};

export const ParticleSandbox: React.FC = () => {
  const [speedMode, setSpeedMode] = useState<'normal' | 'slow'>('normal');
  const [fxPhase, setFxPhase] = useState<
    'idle' | 'key_flight' | 'gate_shatter' | 'invalid_shake'
  >('idle');
  const [progress, setProgress] = useState<number>(0);
  const rafRef = useRef<number | null>(null);

  const runEffect = (
    effect: 'key_flight' | 'gate_shatter' | 'invalid_shake'
  ) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setFxPhase(effect);
    setProgress(0);
    const baseMs =
      effect === 'key_flight' ? 600 : effect === 'gate_shatter' ? 550 : 380;
    const duration = speedMode === 'slow' ? baseMs * 2.4 : baseMs;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(t);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        window.setTimeout(() => {
          setFxPhase('idle');
          setProgress(0);
        }, 320);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startPt = { x: 46, y: 42 };
  const ctrlPt = { x: 145, y: 14 };
  const endPt = { x: 214, y: 92 };
  const omt = 1 - progress;
  const keyX =
    omt * omt * startPt.x + 2 * omt * progress * ctrlPt.x + progress * progress * endPt.x;
  const keyY =
    omt * omt * startPt.y + 2 * omt * progress * ctrlPt.y + progress * progress * endPt.y;

  const gateVisible = fxPhase !== 'gate_shatter' || progress < 0.25;
  const shakeOffset =
    fxPhase === 'invalid_shake' ? Math.sin(progress * Math.PI * 6) * 5 * (1 - progress) : 0;

  return (
    <div className="rounded-[28px] bg-[#FBF7F0] border border-[#E5D7C2] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runEffect('key_flight')}
            className="px-3.5 py-2 rounded-xl bg-[#D4A13B] hover:bg-[#C18F2D] text-white text-xs font-display font-extrabold transition-colors cursor-pointer"
          >
            Trigger Key Flight
          </button>
          <button
            type="button"
            onClick={() => runEffect('gate_shatter')}
            className="px-3.5 py-2 rounded-xl bg-[#6B4F3B] hover:bg-[#563D2C] text-white text-xs font-display font-extrabold transition-colors cursor-pointer"
          >
            Trigger Gate Dissolve
          </button>
          <button
            type="button"
            onClick={() => runEffect('invalid_shake')}
            className="px-3.5 py-2 rounded-xl bg-[#F4EBDC] hover:bg-[#EAE0CE] text-[#6B4F3B] border border-[#DFCBB0] text-xs font-display font-bold transition-colors cursor-pointer"
          >
            Trigger Invalid Shake
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            setSpeedMode((s) => (s === 'normal' ? 'slow' : 'normal'))
          }
          className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors cursor-pointer ${
            speedMode === 'slow'
              ? 'bg-[#6B4F3B] text-[#FFFDF9] border-[#6B4F3B]'
              : 'bg-[#FFFDF9] text-[#6B4F3B] border-[#E0D2BC]'
          }`}
        >
          Speed: {speedMode === 'slow' ? '0.4× Slow' : '1.0× Normal'}
        </button>
      </div>

      <div className="rounded-2xl bg-[#F4EBDC] border border-[#E5D7C2] p-4 flex items-center justify-center">
        <svg
          viewBox="0 0 360 180"
          className="w-full max-w-[420px] h-auto"
          aria-label="Interactive Switch Gate particle effects sandbox"
        >
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 7 }).map((__, c) => (
              <circle
                key={`${c}-${r}`}
                cx={46 + c * 45}
                cy={32 + r * 38}
                r={1.8}
                fill="#D4C2AA"
              />
            ))
          )}

          <path
            d={`M ${startPt.x} ${startPt.y} Q ${ctrlPt.x} ${ctrlPt.y} ${endPt.x} ${endPt.y}`}
            fill="none"
            stroke="rgba(212, 161, 59, 0.32)"
            strokeWidth={2}
            strokeDasharray="4 4"
          />

          <g transform={`translate(${shakeOffset.toFixed(1)}, 0)`}>
            <path
              d="M 165 148 L 214 148 L 214 118"
              fill="none"
              stroke={fxPhase === 'invalid_shake' ? '#C95B4B' : '#6B4F3B'}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon
              points="214,108 207,121 214,118 221,121"
              fill={fxPhase === 'invalid_shake' ? '#C95B4B' : '#6B4F3B'}
            />
          </g>

          {gateVisible && (
            <g>
              <line
                x1={142}
                y1={92}
                x2={286}
                y2={92}
                stroke={
                  fxPhase === 'invalid_shake'
                    ? '#C95B4B'
                    : fxPhase === 'gate_shatter'
                    ? '#D4A13B'
                    : '#6B4F3B'
                }
                strokeWidth={9}
                strokeLinecap="round"
              />
              <line
                x1={142}
                y1={92}
                x2={286}
                y2={92}
                stroke="#E7C16B"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeDasharray="6 5"
              />
              <circle cx={142} cy={92} r={6} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.4} />
              <circle cx={286} cy={92} r={6} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.4} />
              <g transform="translate(214, 92)">
                <circle r={13} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.4} />
                <rect x={-5} y={-1} width={10} height={7.5} rx={2} fill="#D4A13B" stroke="#6B4F3B" strokeWidth={1.3} />
                <path
                  d="M -3.5 -1 V -4.5 A 3.5 3.5 0 0 1 3.5 -4.5 V -1"
                  fill="none"
                  stroke="#B58222"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>
            </g>
          )}

          {fxPhase === 'gate_shatter' &&
            progress >= 0.2 &&
            Array.from({ length: 12 }).map((_, i) => {
              const t = (progress - 0.2) / 0.8;
              const bx = 148 + (i / 11) * 132;
              const vy = (i % 2 === 0 ? -1 : 1) * (24 + (i % 3) * 12);
              const vx = (i - 5.5) * 4;
              return (
                <rect
                  key={i}
                  x={bx + vx * t - 4}
                  y={92 + vy * t - 2.5}
                  width={8}
                  height={5}
                  rx={1.5}
                  fill={i % 2 === 0 ? '#D4A13B' : '#6B4F3B'}
                  opacity={Math.max(0, 1 - t)}
                  transform={`rotate(${(i * 35 * t).toFixed(1)} ${(bx + vx * t).toFixed(
                    1
                  )} ${(92 + vy * t).toFixed(1)})`}
                />
              );
            })}

          {fxPhase === 'key_flight' && (
            <g>
              {[0.08, 0.16, 0.24].map((offset, idx) => {
                const st = Math.max(0, progress - offset);
                const somt = 1 - st;
                const tx =
                  somt * somt * startPt.x +
                  2 * somt * st * ctrlPt.x +
                  st * st * endPt.x;
                const ty =
                  somt * somt * startPt.y +
                  2 * somt * st * ctrlPt.y +
                  st * st * endPt.y;
                return (
                  <circle
                    key={idx}
                    cx={tx}
                    cy={ty}
                    r={4 - idx * 0.8}
                    fill="#D4A13B"
                    opacity={Math.max(0, 0.7 - idx * 0.2)}
                  />
                );
              })}
              <g transform={`translate(${keyX.toFixed(1)}, ${keyY.toFixed(1)})`}>
                <circle r={12} fill="#FFFDF9" stroke="#D4A13B" strokeWidth={2.4} />
                <circle cx={-3} cy={0} r={3} fill="none" stroke="#B58222" strokeWidth={2} />
                <path
                  d="M 0 0 L 6.5 0 M 4 0 L 4 2.5"
                  fill="none"
                  stroke="#B58222"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};

export const MirrorParticleSandbox: React.FC = () => {
  const [speedMode, setSpeedMode] = useState<'normal' | 'slow'>('normal');
  const [fxPhase, setFxPhase] = useState<'idle' | 'single' | 'double' | 'blocked'>('idle');
  const [progress, setProgress] = useState<number>(0);
  const rafRef = useRef<number | null>(null);

  const runEffect = (effect: 'single' | 'double' | 'blocked') => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setFxPhase(effect);
    setProgress(0);
    const baseMs = effect === 'double' ? 680 : effect === 'single' ? 520 : 380;
    const duration = speedMode === 'slow' ? baseMs * 2.2 : baseMs;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(t);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        window.setTimeout(() => {
          setFxPhase('idle');
          setProgress(0);
        }, 320);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const hit1 = fxPhase !== 'idle' && fxPhase !== 'blocked' && progress > 0.26 && progress < 0.7;
  const hit2 = fxPhase === 'double' && progress > 0.52 && progress < 0.92;
  const shakeOffset =
    fxPhase === 'blocked' ? Math.sin(progress * Math.PI * 6) * 5 * (1 - progress) : 0;

  return (
    <div className="rounded-[28px] bg-[#FBF7F0] border border-[#E5D7C2] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runEffect('single')}
            className="px-3.5 py-2 rounded-xl bg-[#D4A13B] hover:bg-[#C18F2D] text-white text-xs font-display font-extrabold transition-colors cursor-pointer"
          >
            Trigger “/” Turn
          </button>
          <button
            type="button"
            onClick={() => runEffect('double')}
            className="px-3.5 py-2 rounded-xl bg-[#6B4F3B] hover:bg-[#563D2C] text-white text-xs font-display font-extrabold transition-colors cursor-pointer"
          >
            Trigger Dual Bounce
          </button>
          <button
            type="button"
            onClick={() => runEffect('blocked')}
            className="px-3.5 py-2 rounded-xl bg-[#F4EBDC] hover:bg-[#EAE0CE] text-[#6B4F3B] border border-[#DFCBB0] text-xs font-display font-bold transition-colors cursor-pointer"
          >
            Trigger Blocked Bounce
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSpeedMode((s) => (s === 'normal' ? 'slow' : 'normal'))}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono-tabular font-semibold border transition-colors cursor-pointer ${
            speedMode === 'slow'
              ? 'bg-[#6B4F3B] text-[#FFFDF9] border-[#6B4F3B]'
              : 'bg-[#FFFDF9] text-[#6B4F3B] border-[#E0D2BC]'
          }`}
        >
          Speed: {speedMode === 'slow' ? '0.4× Slow' : '1.0× Normal'}
        </button>
      </div>

      <div className="rounded-2xl bg-[#F4EBDC] border border-[#E5D7C2] p-4 flex items-center justify-center">
        <svg
          viewBox="0 0 360 180"
          className="w-full max-w-[420px] h-auto"
          aria-label="Interactive Mirror reflection effects sandbox"
        >
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 7 }).map((__, c) => (
              <circle
                key={`${c}-${r}`}
                cx={46 + c * 45}
                cy={32 + r * 38}
                r={1.8}
                fill="#D4C2AA"
              />
            ))
          )}

          {/* Dotted path preview: RIGHT -> '/' -> UP -> '\' -> LEFT */}
          <path
            d="M 91 108 L 166 108 Q 181 108 181 93 L 181 47 Q 181 32 166 32 L 46 32"
            fill="none"
            stroke="rgba(212, 161, 59, 0.35)"
            strokeWidth={2}
            strokeDasharray="4 4"
          />

          {/* Sliding arrow along reflected path */}
          <g transform={`translate(${shakeOffset.toFixed(1)}, 0)`}>
            <path
              d="M 46 108 L 166 108 Q 181 108 181 93 L 181 47 Q 181 32 166 32 L 22 32"
              fill="none"
              stroke={fxPhase === 'blocked' ? '#C95B4B' : '#6B4F3B'}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="52 500"
              strokeDashoffset={
                fxPhase === 'single' || fxPhase === 'double'
                  ? -(progress * (fxPhase === 'double' ? 375 : 210))
                  : 0
              }
            />
          </g>

          {/* Mirror 1 '/' at (181, 108) */}
          <g transform={`translate(181, 108) scale(${hit1 ? 1.14 : 1})`}>
            <rect
              x={-17}
              y={-17}
              width={34}
              height={34}
              rx={7}
              fill={hit1 ? '#FFF5DC' : '#FFFDF9'}
              stroke={hit1 ? '#D4A13B' : '#D5C3A8'}
              strokeWidth={hit1 ? 2.2 : 1.5}
            />
            <line x1={-10} y1={10} x2={10} y2={-10} stroke={hit1 ? '#D4A13B' : '#6B4F3B'} strokeWidth={6} strokeLinecap="round" />
            <line x1={-10} y1={10} x2={10} y2={-10} stroke={hit1 ? '#FFFDF9' : '#E7C16B'} strokeWidth={2.2} strokeLinecap="round" />
          </g>

          {/* Mirror 2 '\' at (181, 32) */}
          <g transform={`translate(181, 32) scale(${hit2 ? 1.14 : 1})`}>
            <rect
              x={-17}
              y={-17}
              width={34}
              height={34}
              rx={7}
              fill={hit2 ? '#FFF5DC' : '#FFFDF9'}
              stroke={hit2 ? '#D4A13B' : '#D5C3A8'}
              strokeWidth={hit2 ? 2.2 : 1.5}
            />
            <line x1={-10} y1={-10} x2={10} y2={10} stroke={hit2 ? '#D4A13B' : '#6B4F3B'} strokeWidth={6} strokeLinecap="round" />
            <line x1={-10} y1={-10} x2={10} y2={10} stroke={hit2 ? '#FFFDF9' : '#E7C16B'} strokeWidth={2.2} strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
};

export const LevelProgressionSection: React.FC<{
  mode: ObstacleMode;
  activeLevelId: number;
  onSelectAndScroll: (levelId: number) => void;
}> = ({ mode, activeLevelId, onSelectAndScroll }) => {
  const levels = LEVELS_BY_MODE[mode];
  return (
    <section id="progression" className="py-16 border-t border-[#E4D6C1]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
            06. Level Progression
          </p>
          <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
            {mode === 'switch_gate'
              ? 'Three Paced Teaching Levels'
              : 'Three Mirror Teaching Levels'}
          </h2>
          <p className="text-[15px] text-[#6B4F3B] mt-2 leading-relaxed">
            {mode === 'switch_gate'
              ? 'Each level isolates one new layer of Switch Gate reasoning—from basic cause-and-effect to multi-step dependency chains.'
              : 'Gradually scales from a single "/" deflection to dual orientations and chained multi-mirror exit paths.'}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {levels.map((lvl) => {
            const active = lvl.id === activeLevelId;
            return (
              <div
                key={lvl.id}
                className={`rounded-[24px] bg-[#FBF7F0] border p-6 flex flex-col justify-between transition-all ${
                  active
                    ? 'border-[#D4A13B] shadow-[0_8px_28px_rgba(212,161,59,0.14)]'
                    : 'border-[#E4D6C1]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#8C715B] mb-3">
                    <span className="font-mono-tabular font-semibold text-[#B58222]">
                      {lvl.numberLabel}
                    </span>
                    <span>{lvl.difficultyTag}</span>
                  </div>
                  <h3 className="font-display font-black text-xl text-[#4A3325]">
                    {lvl.title}
                  </h3>
                  <p className="text-xs font-mono-tabular text-[#8C715B] mt-1">
                    {lvl.subtitle}
                  </p>
                  <p className="text-sm text-[#6B4F3B] leading-relaxed mt-3">
                    {lvl.objective}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectAndScroll(lvl.id)}
                  className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-display font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D4A13B] text-white hover:bg-[#C18F2D]'
                      : 'bg-[#F4EBDC] text-[#6B4F3B] hover:bg-[#EAE0CE]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play {lvl.numberLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const HowItWorksSection: React.FC<{ mode: ObstacleMode }> = ({
  mode,
}) => {
  const steps =
    mode === 'switch_gate'
      ? [
          {
            num: '01',
            title: 'Gate Blocks a Lane',
            desc: 'A closed horizontal or vertical Switch Gate spans internal board cells, preventing crossing arrows from exiting without redirecting them.',
          },
          {
            num: '02',
            title: 'Tap Blocked Arrow → -1 Life',
            desc: 'Attempting to move a gated arrow triggers a gentle shake and removes one blue life droplet.',
          },
          {
            num: '03',
            title: 'Clear the Paired Key Arrow',
            desc: 'Only after the Key Arrow exits the board does its key detach and travel along a curved trail to the matching gate.',
          },
          {
            num: '04',
            title: 'Gate Dissolves Completely',
            desc: 'Upon key arrival, the lock flashes, the barrier fragments vanish, and blocked arrows can immediately exit.',
          },
        ]
      : [
          {
            num: '01',
            title: '90° Optical Deflection',
            desc: 'Each Mirror sits fixed in a grid cell as "/" or "\\", deflecting incoming horizontal or vertical arrows by 90 degrees.',
          },
          {
            num: '02',
            title: 'Sequential Chaining',
            desc: 'An arrow may strike multiple mirrors in succession, bending around corners until a straight edge exit is reached.',
          },
          {
            num: '03',
            title: 'Full Reflected Validation',
            desc: 'Collision detection inspects every segment along the bent route. If any active arrow blocks a reflected leg, tapping costs 1 life.',
          },
          {
            num: '04',
            title: 'Cycle Loop Guardrail',
            desc: 'Repeated direction/cell states inside closed mirror loops are safely flagged as invalid moves without locking the board.',
          },
        ];

  return (
    <section id="how-it-works" className="py-16 border-t border-[#E4D6C1]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
            04. How It Works
          </p>
          <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
            Four Deterministic Rules
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((s) => (
            <div
              key={s.num}
              className="rounded-[22px] bg-[#FBF7F0] border border-[#E4D6C1] p-5"
            >
              <div className="font-mono-tabular text-xs font-semibold text-[#B58222]">
                Step {s.num}
              </div>
              <h3 className="font-display font-extrabold text-base text-[#4A3325] mt-1.5">
                {s.title}
              </h3>
              <p className="text-sm text-[#6B4F3B] leading-relaxed mt-2">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ScalabilitySection: React.FC<{ mode: ObstacleMode }> = ({
  mode,
}) => {
  if (mode === 'mirror') {
    return (
      <section id="scalability" className="py-16 border-t border-[#E4D6C1]">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                09. Design Considerations
              </p>
              <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
                Clarity Across Multi-Bounce Routes
              </h2>
              <p className="text-[15px] text-[#6B4F3B] leading-relaxed mt-3">
                Because mirrors bend trajectories non-locally across a board,
                players rely on unambiguous angle readability and calm motion
                feedback rather than trial-and-error tapping:
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div className="rounded-2xl bg-[#FBF7F0] border border-[#E4D6C1] p-4">
                  <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#4A3325]">
                    <GitFork className="w-4 h-4 text-[#B58222]" />
                    Distinct Slanted Blade
                  </div>
                  <p className="text-xs text-[#6B4F3B] leading-relaxed mt-1.5">
                    High-contrast warm gold inlays and capped endpoints keep “/”
                    and “\” immediately distinguishable even on dense 10×10
                    mobile grids.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FBF7F0] border border-[#E4D6C1] p-4">
                  <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#4A3325]">
                    <RefreshCw className="w-4 h-4 text-[#B58222]" />
                    Future Rotatable Mirrors
                  </div>
                  <p className="text-xs text-[#6B4F3B] leading-relaxed mt-1.5">
                    Fixed mirrors keep tap-only mechanics pure; later chapters
                    could pair toggleable mirrors or reversible tiles onto the
                    same reflection engine.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[24px] bg-[#FBF7F0] border border-[#E4D6C1] p-6">
                <div className="text-xs font-semibold text-[#8C715B] mb-3">
                  Reflection Matrix · Exact 90° Rules
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F4EBDC] border border-[#E5D7C2] p-3">
                    <div className="font-display font-black text-base text-[#4A3325]">
                      “/” Mirror
                    </div>
                    <ul className="mt-1.5 space-y-1 text-[#6B4F3B] font-mono-tabular">
                      <li>Right → Up</li>
                      <li>Left → Down</li>
                      <li>Down → Left</li>
                      <li>Up → Right</li>
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#F4EBDC] border border-[#E5D7C2] p-3">
                    <div className="font-display font-black text-base text-[#4A3325]">
                      “\” Mirror
                    </div>
                    <ul className="mt-1.5 space-y-1 text-[#6B4F3B] font-mono-tabular">
                      <li>Right → Down</li>
                      <li>Left → Up</li>
                      <li>Down → Right</li>
                      <li>Up → Left</li>
                    </ul>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[#8C715B]">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#B58222]" />
                    1:1 animation &amp; ray parity
                  </span>
                  <span className="font-mono-tabular">O(W·H) cycle safe</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="scalability" className="py-16 border-t border-[#E4D6C1]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
              09. Design Considerations
            </p>
            <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
              Built to Scale Beyond One Key
            </h2>
            <p className="text-[15px] text-[#6B4F3B] leading-relaxed mt-3">
              While this prototype keeps a strict 1:1 pairing between one Key
              Arrow and one Switch Gate for immediate readability, the barrier
              medallion and pairing architecture expand cleanly to later chapters:
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              <div className="rounded-2xl bg-[#FBF7F0] border border-[#E4D6C1] p-4">
                <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#4A3325]">
                  <KeyRound className="w-4 h-4 text-[#B58222]" />
                  Multi-Key Gates (2–3 Keys)
                </div>
                <p className="text-xs text-[#6B4F3B] leading-relaxed mt-1.5">
                  Replace the single lock icon with 2 or 3 socketed key pips
                  around the gate center so players track partial progress (e.g.
                  1/3 keys delivered) before the barrier dissolves.
                </p>
              </div>
              <div className="rounded-2xl bg-[#FBF7F0] border border-[#E4D6C1] p-4">
                <div className="flex items-center gap-2 font-display font-extrabold text-sm text-[#4A3325]">
                  <Lock className="w-4 h-4 text-[#B58222]" />
                  Non-Hue Gate Pairing
                </div>
                <p className="text-xs text-[#6B4F3B] leading-relaxed mt-1.5">
                  If multiple gates share a board, pair each gate and its keys by
                  geometric emblem shape or numeric index—not color alone—and hover
                  tethers confirm the link before tapping.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-[#FBF7F0] border border-[#E4D6C1] p-6">
              <div className="text-xs font-semibold text-[#8C715B] mb-3">
                Future Concept · 2-Key Switch Gate
              </div>
              <svg viewBox="0 0 280 120" className="w-full h-auto">
                <line
                  x1={32}
                  y1={60}
                  x2={248}
                  y2={60}
                  stroke="#6B4F3B"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <line
                  x1={32}
                  y1={60}
                  x2={248}
                  y2={60}
                  stroke="#E7C16B"
                  strokeWidth={3}
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                />
                <circle cx={32} cy={60} r={7} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.5} />
                <circle cx={248} cy={60} r={7} fill="#FFFDF9" stroke="#6B4F3B" strokeWidth={2.5} />
                <g transform="translate(140, 60)">
                  <rect
                    x={-28}
                    y={-15}
                    width={56}
                    height={30}
                    rx={15}
                    fill="#FFFDF9"
                    stroke="#6B4F3B"
                    strokeWidth={2.5}
                  />
                  <circle cx={-12} cy={0} r={6.5} fill="#D4A13B" />
                  <circle
                    cx={12}
                    cy={0}
                    r={6.5}
                    fill="#F4EBDC"
                    stroke="#B58222"
                    strokeWidth={1.8}
                    strokeDasharray="2.5 2"
                  />
                </g>
              </svg>
              <div className="mt-3 flex items-center justify-between text-xs text-[#8C715B]">
                <span>1 of 2 keys delivered</span>
                <span className="font-mono-tabular">Expandable schema</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
