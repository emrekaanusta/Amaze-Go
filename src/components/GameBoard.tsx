import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ArrowDef, GameState, LevelDef, SwitchGateDef } from '../game/types';
import {
  buildArrowGeometry,
  gridPointToSvg,
  samplePolylineAtDistance,
  type Point2D,
} from '../game/svgPath';
import { getArrowDirection, getArrowExitEdgePoint } from '../game/engine';

export interface ActiveExitAnim {
  arrowId: string;
  progress: number; // 0..1
}

export interface KeyFlightAnim {
  gateId: string;
  start: Point2D;
  end: Point2D;
  control: Point2D;
  progress: number; // 0..1
}

export interface GateDestroyParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  shape: 'rect' | 'circle';
}

export interface GateDestroyAnim {
  gateId: string;
  phase: 'flash' | 'shatter';
  progress: number; // 0..1
  particles: GateDestroyParticle[];
}

interface GameBoardProps {
  level: LevelDef;
  gameState: GameState;
  showGrid: boolean;
  hintArrowId: string | null;
  shakingArrowId: string | null;
  blockingGatePulseId: string | null;
  blockingArrowPulseId: string | null;
  activeExitAnim: ActiveExitAnim | null;
  keyFlightAnim: KeyFlightAnim | null;
  gateDestroyAnim: GateDestroyAnim | null;
  isBusy: boolean;
  onTapArrow: (arrowId: string) => void;
}

export function getGateSvgCoordinates(
  gate: SwitchGateDef,
  cellSize: number,
  padding: number
): { x1: number; y1: number; x2: number; y2: number; cx: number; cy: number } {
  if (gate.orientation === 'horizontal') {
    const y = padding + (gate.seam + 0.5) * cellSize;
    const x1 = padding + (gate.from + 0.12) * cellSize;
    const x2 = padding + (gate.to + 0.88) * cellSize;
    return { x1, y1: y, x2, y2: y, cx: (x1 + x2) / 2, cy: y };
  } else {
    const x = padding + (gate.seam + 0.5) * cellSize;
    const y1 = padding + (gate.from + 0.12) * cellSize;
    const y2 = padding + (gate.to + 0.88) * cellSize;
    return { x1: x, y1, x2: x, y2, cx: x, cy: (y1 + y2) / 2 };
  }
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  gameState,
  showGrid,
  hintArrowId,
  shakingArrowId,
  blockingGatePulseId,
  blockingArrowPulseId,
  activeExitAnim,
  keyFlightAnim,
  gateDestroyAnim,
  isBusy,
  onTapArrow,
}) => {
  const [hoveredArrowId, setHoveredArrowId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const cellSize = level.cols <= 6 ? 56 : level.cols <= 8 ? 44 : 36;
  const padding = Math.round(cellSize * 0.72);
  const viewWidth = level.cols * cellSize + padding * 2;
  const viewHeight = level.rows * cellSize + padding * 2;

  const strokeWidth = Math.max(4.5, cellSize * 0.14);
  const headSize = Math.max(10, cellSize * 0.34);

  const arrowGeometries = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildArrowGeometry>>();
    for (const arrow of level.arrows) {
      map.set(
        arrow.id,
        buildArrowGeometry(arrow, level.cols, level.rows, cellSize, padding)
      );
    }
    return map;
  }, [level, cellSize, padding]);

  const remainingSet = useMemo(
    () => new Set(gameState.remainingArrowIds),
    [gameState.remainingArrowIds]
  );
  const lockedGateSet = useMemo(
    () => new Set(gameState.lockedGateIds),
    [gameState.lockedGateIds]
  );

  // Determine if a hovered/hinted Key Arrow should show a subtle pairing tether to its gate
  const hoveredArrow = useMemo(
    () => level.arrows.find((a) => a.id === (hoveredArrowId ?? hintArrowId)),
    [level.arrows, hoveredArrowId, hintArrowId]
  );

  // Clear hover if that arrow was just removed
  useEffect(() => {
    if (hoveredArrowId && !remainingSet.has(hoveredArrowId)) {
      setHoveredArrowId(null);
    }
  }, [hoveredArrowId, remainingSet]);

  const renderArrow = (arrow: ArrowDef) => {
    const isRemaining = remainingSet.has(arrow.id);
    const isExiting = activeExitAnim?.arrowId === arrow.id;
    if (!isRemaining && !isExiting) return null;

    const geom = arrowGeometries.get(arrow.id);
    if (!geom) return null;

    const isKeyArrow = Boolean(arrow.keyForGateId);
    const isHinted = hintArrowId === arrow.id;
    const isShaking = shakingArrowId === arrow.id;
    const isBlockerPulse = blockingArrowPulseId === arrow.id;
    const isHovered = hoveredArrowId === arrow.id;

    let strokeColor = '#6B4F3B';
    if (isShaking) {
      strokeColor = '#C95B4B';
    } else if (isBlockerPulse) {
      strokeColor = '#B5633C';
    } else if (isHinted) {
      strokeColor = '#C68E28';
    } else if (isHovered && !isBusy) {
      strokeColor = '#4A3325';
    }

    // Compute exiting slide offset if currently animating out
    const exitDistance =
      Math.max(level.cols, level.rows) * cellSize + cellSize * 1.8;
    const travel = isExiting ? activeExitAnim!.progress * exitDistance : 0;

    // Sample tip position & angle for arrowhead
    const tipDist = geom.bodyLength + travel;
    const tipSample = samplePolylineAtDistance(geom.extendedPoints, tipDist);

    // Sample key badge position near the tail of the arrow (cell 0 -> slightly forward)
    const tailOffset = Math.min(geom.bodyLength * 0.22, cellSize * 0.28);
    const keySample = samplePolylineAtDistance(
      geom.extendedPoints,
      tailOffset + travel
    );

    const opacity =
      isExiting && activeExitAnim!.progress > 0.72
        ? Math.max(0, 1 - (activeExitAnim!.progress - 0.72) / 0.28)
        : 1;

    // Check if the arrow head is already outside the board clip during exit
    const dir = getArrowDirection(arrow);
    const headBaseTip = {
      x: tipSample.x + dir.dx * (cellSize * 0.14),
      y: tipSample.y + dir.dy * (cellSize * 0.14),
    };

    return (
      <g
        key={arrow.id}
        data-arrow-id={arrow.id}
        data-key-arrow={isKeyArrow ? 'true' : 'false'}
        role="button"
        tabIndex={isRemaining && !isBusy ? 0 : -1}
        aria-label={
          isKeyArrow
            ? `Key arrow for ${arrow.keyForGateId}`
            : `Arrow ${arrow.id}`
        }
        onClick={() => {
          if (!isBusy && isRemaining) onTapArrow(arrow.id);
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isBusy && isRemaining) {
            e.preventDefault();
            onTapArrow(arrow.id);
          }
        }}
        onMouseEnter={() => {
          if (isRemaining) setHoveredArrowId(arrow.id);
        }}
        onMouseLeave={() => setHoveredArrowId(null)}
        style={{
          cursor: isRemaining && !isBusy ? 'pointer' : 'default',
          opacity,
        }}
        className={`outline-none focus-visible:opacity-90 ${
          isShaking ? 'animate-arrow-shake' : ''
        }`}
      >
        {/* Invisible wide hit-area along the arrow body for comfortable mobile tapping */}
        <path
          d={geom.d}
          fill="none"
          stroke="rgba(0,0,0,0.001)"
          pointerEvents="stroke"
          strokeWidth={Math.max(30, cellSize * 0.85)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Soft highlight halo when hinted or hovered */}
        {(isHinted || (isHovered && !isBusy)) && (
          <path
            d={geom.d}
            fill="none"
            stroke={isHinted ? 'rgba(212, 161, 59, 0.36)' : 'rgba(107, 79, 59, 0.14)'}
            strokeWidth={strokeWidth * 2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isHinted ? 'animate-pulse-soft' : ''}
          />
        )}

        {/* Main rounded arrow shaft (slides along extended path when exiting) */}
        <path
          d={isExiting ? geom.extendedD : geom.d}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={
            isExiting
              ? `${geom.bodyLength} ${geom.totalExtendedLength + 500}`
              : undefined
          }
          strokeDashoffset={isExiting ? -travel : undefined}
        />

        {/* Crisp triangular arrowhead aligned to the instantaneous tangent */}
        <g
          transform={`translate(${headBaseTip.x.toFixed(2)}, ${headBaseTip.y.toFixed(
            2
          )}) rotate(${tipSample.angleDeg.toFixed(1)})`}
        >
          <polygon
            points={`${(headSize * 0.48).toFixed(1)},0 ${(-headSize * 0.42).toFixed(
              1
            )},${(-headSize * 0.45).toFixed(1)} ${(-headSize * 0.25).toFixed(
              1
            )},0 ${(-headSize * 0.42).toFixed(1)},${(headSize * 0.45).toFixed(1)}`}
            fill={strokeColor}
            stroke={strokeColor}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </g>

        {/* Integrated Key Emblem on Key Arrows */}
        {isKeyArrow && (
          <g
            transform={`translate(${keySample.x.toFixed(2)}, ${keySample.y.toFixed(
              2
            )})`}
          >
            <circle
              r={Math.max(9.5, cellSize * 0.27)}
              fill="#FBF7F0"
              stroke="#D4A13B"
              strokeWidth={2.2}
            />
            {/* Minimal clean key silhouette */}
            <circle
              cx={-2.6}
              cy={0}
              r={2.8}
              fill="none"
              stroke="#B58222"
              strokeWidth={1.8}
            />
            <path
              d="M 0.2 0 L 5.6 0 M 3.5 0 L 3.5 2.4 M 5.5 0 L 5.5 2"
              fill="none"
              stroke="#B58222"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    );
  };

  const renderGate = (gate: SwitchGateDef) => {
    const isLocked = lockedGateSet.has(gate.id);
    const isDestroying = gateDestroyAnim?.gateId === gate.id;

    // Important Rule: Once unlocked and destruction animation finishes,
    // the gate completely disappears from the board!
    if (!isLocked && !isDestroying) return null;

    const coords = getGateSvgCoordinates(gate, cellSize, padding);
    const isPulsing = blockingGatePulseId === gate.id;
    const isHorizontal = gate.orientation === 'horizontal';

    const flashScale =
      isDestroying && gateDestroyAnim?.phase === 'flash'
        ? 1 + 0.12 * Math.sin(gateDestroyAnim.progress * Math.PI)
        : 1;

    const barOpacity =
      isDestroying && gateDestroyAnim?.phase === 'shatter'
        ? Math.max(0, 1 - gateDestroyAnim.progress * 2.2)
        : 1;

    const barColor = isPulsing
      ? '#C95B4B'
      : isDestroying && gateDestroyAnim?.phase === 'flash'
      ? '#D4A13B'
      : '#6B4F3B';

    const inlayColor = isPulsing ? '#F6D6CF' : '#E7C16B';

    return (
      <g
        key={gate.id}
        data-gate-id={gate.id}
        data-gate-state={isDestroying ? gateDestroyAnim!.phase : 'locked'}
      >
        {/* Intact / Flashing Gate Barrier */}
        {barOpacity > 0.01 && (
          <g
            style={{ opacity: barOpacity }}
            transform={`translate(${coords.cx}, ${coords.cy}) scale(${flashScale}) translate(${-coords.cx}, ${-coords.cy})`}
          >
            {/* Subtle cream separation halo so barrier reads cleanly over dots */}
            <line
              x1={coords.x1}
              y1={coords.y1}
              x2={coords.x2}
              y2={coords.y2}
              stroke="#F4EBDC"
              strokeWidth={Math.max(12, cellSize * 0.34)}
              strokeLinecap="round"
            />

            {/* Main barrier beam */}
            <line
              x1={coords.x1}
              y1={coords.y1}
              x2={coords.x2}
              y2={coords.y2}
              stroke={barColor}
              strokeWidth={Math.max(8, cellSize * 0.22)}
              strokeLinecap="round"
            />

            {/* Tactile slotted warm-gold center stripe */}
            <line
              x1={coords.x1}
              y1={coords.y1}
              x2={coords.x2}
              y2={coords.y2}
              stroke={inlayColor}
              strokeWidth={Math.max(2.5, cellSize * 0.07)}
              strokeLinecap="round"
              strokeDasharray={isHorizontal ? '6 5' : '6 5'}
            />

            {/* Two visually distinct rounded endpoints */}
            <circle
              cx={coords.x1}
              cy={coords.y1}
              r={Math.max(5.5, cellSize * 0.14)}
              fill="#FBF7F0"
              stroke={barColor}
              strokeWidth={2.5}
            />
            <circle
              cx={coords.x2}
              cy={coords.y2}
              r={Math.max(5.5, cellSize * 0.14)}
              fill="#FBF7F0"
              stroke={barColor}
              strokeWidth={2.5}
            />

            {/* Central Lock Medallion */}
            <g transform={`translate(${coords.cx}, ${coords.cy})`}>
              <circle
                r={Math.max(11, cellSize * 0.3)}
                fill={
                  isDestroying && gateDestroyAnim?.phase === 'flash'
                    ? '#F9DF96'
                    : '#FBF7F0'
                }
                stroke={barColor}
                strokeWidth={2.4}
              />
              {/* Compact padlock icon */}
              <path
                d="M -3.5 -1.5 V -4 A 3.5 3.5 0 0 1 3.5 -4 V -1.5"
                fill="none"
                stroke={isPulsing ? '#C95B4B' : '#B58222'}
                strokeWidth={2}
                strokeLinecap="round"
                transform={
                  isDestroying && gateDestroyAnim?.phase === 'flash'
                    ? 'translate(0, -1.8)'
                    : undefined
                }
              />
              <rect
                x={-5}
                y={-1.5}
                width={10}
                height={7.5}
                rx={2}
                fill={isPulsing ? '#C95B4B' : '#D4A13B'}
                stroke={barColor}
                strokeWidth={1.3}
              />
              <circle cx={0} cy={2.2} r={1.2} fill="#FBF7F0" />
            </g>
          </g>
        )}

        {/* Shatter / Dissolve Particle Burst */}
        {isDestroying &&
          gateDestroyAnim?.phase === 'shatter' &&
          gateDestroyAnim.particles.map((p) => {
            const t = gateDestroyAnim.progress;
            const px = p.x + p.vx * t;
            const py = p.y + p.vy * t;
            const pOpacity = Math.max(0, 1 - t * 1.15);
            const pRot = p.rot + p.vRot * t;
            const pScale = 1 - t * 0.45;
            return p.shape === 'rect' ? (
              <rect
                key={p.id}
                x={-p.size / 2}
                y={-p.size / 2}
                width={p.size}
                height={p.size * 0.65}
                rx={1.5}
                fill={p.color}
                opacity={pOpacity}
                transform={`translate(${px.toFixed(1)}, ${py.toFixed(
                  1
                )}) rotate(${pRot.toFixed(1)}) scale(${pScale.toFixed(2)})`}
              />
            ) : (
              <circle
                key={p.id}
                cx={px}
                cy={py}
                r={p.size * 0.45 * pScale}
                fill={p.color}
                opacity={pOpacity}
              />
            );
          })}
      </g>
    );
  };

  // Render Key Flight animation with smooth curved trajectory & fading dot trail
  const renderKeyFlight = () => {
    if (!keyFlightAnim) return null;
    const { start, control, end, progress } = keyFlightAnim;

    const evalBezier = (t: number): Point2D => {
      const omt = 1 - t;
      return {
        x: omt * omt * start.x + 2 * omt * t * control.x + t * t * end.x,
        y: omt * omt * start.y + 2 * omt * t * control.y + t * t * end.y,
      };
    };

    const current = evalBezier(progress);
    const trailSteps = [0.06, 0.12, 0.18, 0.24];

    return (
      <g data-testid="key-flight-effect" pointerEvents="none">
        {/* Subtle dashed arc guide */}
        <path
          d={`M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${control.x.toFixed(
            1
          )} ${control.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`}
          fill="none"
          stroke="rgba(212, 161, 59, 0.3)"
          strokeWidth={2}
          strokeDasharray="4 4"
        />

        {/* Soft fading trail dots */}
        {trailSteps.map((offset, idx) => {
          const tSample = progress - offset;
          if (tSample <= 0) return null;
          const pt = evalBezier(tSample);
          return (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={Math.max(2, 4.5 - idx * 0.8)}
              fill="#D4A13B"
              opacity={Math.max(0, 0.7 - idx * 0.18)}
            />
          );
        })}

        {/* Travelling Key Icon */}
        <g
          transform={`translate(${current.x.toFixed(1)}, ${current.y.toFixed(
            1
          )}) scale(${(1 + Math.sin(progress * Math.PI) * 0.25).toFixed(2)})`}
        >
          <circle
            r={13}
            fill="#FFFDF9"
            stroke="#D4A13B"
            strokeWidth={2.5}
          />
          <circle
            cx={-3.5}
            cy={0}
            r={3.5}
            fill="none"
            stroke="#B58222"
            strokeWidth={2.2}
          />
          <path
            d="M 0 0 L 7 0 M 4.2 0 L 4.2 3 M 6.8 0 L 6.8 2.4"
            fill="none"
            stroke="#B58222"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </g>
      </g>
    );
  };

  // Optional subtle tether when hovering/hinting a Key Arrow whose gate is locked
  const renderKeyGateTether = () => {
    if (!hoveredArrow?.keyForGateId) return null;
    if (!lockedGateSet.has(hoveredArrow.keyForGateId)) return null;
    const gate = level.gates.find((g) => g.id === hoveredArrow.keyForGateId);
    if (!gate) return null;

    const tailPt = gridPointToSvg(hoveredArrow.cells[0], cellSize, padding);
    const gateCoords = getGateSvgCoordinates(gate, cellSize, padding);

    return (
      <line
        x1={tailPt.x}
        y1={tailPt.y}
        x2={gateCoords.cx}
        y2={gateCoords.cy}
        stroke="#D4A13B"
        strokeWidth={1.6}
        strokeDasharray="4 4"
        opacity={0.55}
        pointerEvents="none"
      />
    );
  };

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      <svg
        ref={svgRef}
        data-testid="puzzle-board-svg"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className="w-full h-auto max-h-[430px] touch-manipulation overflow-visible"
        role="img"
        aria-label={`${level.numberLabel}: ${level.title} puzzle board`}
      >
        {/* Subtle dotted grid across the board */}
        <g pointerEvents="none">
          {Array.from({ length: level.rows }).map((_, r) =>
            Array.from({ length: level.cols }).map((__, c) => (
              <circle
                key={`${c}-${r}`}
                cx={padding + (c + 0.5) * cellSize}
                cy={padding + (r + 0.5) * cellSize}
                r={showGrid ? 2.2 : 1.45}
                fill={showGrid ? '#C7B49B' : '#DCCEB9'}
                opacity={showGrid ? 0.9 : 0.65}
              />
            ))
          )}
        </g>

        {/* Optional faint grid lines when Grid Overview toggle is active */}
        {showGrid && (
          <g pointerEvents="none" opacity={0.38}>
            {Array.from({ length: level.cols + 1 }).map((_, c) => (
              <line
                key={`vc-${c}`}
                x1={padding + c * cellSize}
                y1={padding}
                x2={padding + c * cellSize}
                y2={viewHeight - padding}
                stroke="#C9B79D"
                strokeWidth={0.8}
                strokeDasharray="2 3"
              />
            ))}
            {Array.from({ length: level.rows + 1 }).map((_, r) => (
              <line
                key={`hr-${r}`}
                x1={padding}
                y1={padding + r * cellSize}
                x2={viewWidth - padding}
                y2={padding + r * cellSize}
                stroke="#C9B79D"
                strokeWidth={0.8}
                strokeDasharray="2 3"
              />
            ))}
          </g>
        )}

        {/* Pairing tether on hover/hint */}
        {renderKeyGateTether()}

        {/* Arrows layer */}
        <g>{level.arrows.map(renderArrow)}</g>

        {/* Internal Switch Gates layer */}
        <g>{level.gates.map(renderGate)}</g>

        {/* Flying Key animation layer */}
        {renderKeyFlight()}
      </svg>
    </div>
  );
};

export function computeKeyFlightEndpoints(
  arrow: ArrowDef,
  gate: SwitchGateDef,
  level: LevelDef
): { start: Point2D; control: Point2D; end: Point2D } {
  const cellSize = level.cols <= 6 ? 56 : level.cols <= 8 ? 44 : 36;
  const padding = Math.round(cellSize * 0.72);
  const exitGrid = getArrowExitEdgePoint(arrow, level.cols, level.rows);
  const start = gridPointToSvg(exitGrid, cellSize, padding);
  const gateCoords = getGateSvgCoordinates(gate, cellSize, padding);
  const end = { x: gateCoords.cx, y: gateCoords.cy };

  // Smooth elevated curve midpoint
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const perpX = -dy * 0.28;
  const perpY = dx * 0.28 - 22;

  return {
    start,
    control: { x: midX + perpX, y: midY + perpY },
    end,
  };
}

export function createGateDestroyParticles(
  gate: SwitchGateDef,
  level: LevelDef
): GateDestroyParticle[] {
  const cellSize = level.cols <= 6 ? 56 : level.cols <= 8 ? 44 : 36;
  const padding = Math.round(cellSize * 0.72);
  const coords = getGateSvgCoordinates(gate, cellSize, padding);
  const count = 14;
  const particles: GateDestroyParticle[] = [];

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = coords.x1 + (coords.x2 - coords.x1) * t;
    const y = coords.y1 + (coords.y2 - coords.y1) * t;
    const angle =
      gate.orientation === 'horizontal'
        ? (i % 2 === 0 ? -Math.PI / 2 : Math.PI / 2) + (Math.random() - 0.5) * 1.1
        : (i % 2 === 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.1;
    const speed = 26 + Math.random() * 34;

    particles.push({
      id: i,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 5 + Math.random() * 4.5,
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 260,
      color: i % 3 === 0 ? '#D4A13B' : i % 3 === 1 ? '#6B4F3B' : '#E7C16B',
      shape: i % 2 === 0 ? 'rect' : 'circle',
    });
  }
  return particles;
}
