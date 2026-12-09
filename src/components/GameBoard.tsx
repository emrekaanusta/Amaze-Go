import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  ArrowDef,
  GameState,
  LevelDef,
  MirrorDef,
  SwitchGateDef,
} from '../game/types';
import {
  buildArrowGeometry,
  gridPointToSvg,
  samplePolylineAtDistance,
  type Point2D,
} from '../game/svgPath';
import { getArrowExitEdgePoint } from '../game/engine';

export interface ActiveExitAnim {
  arrowId: string;
  progress: number; // 0..1
  travelDistance: number;
}

export interface MirrorBurstEffect {
  id: string;
  mirrorId: string;
  x: number;
  y: number;
  progress: number; // 0..1
}

export interface BoardExitBurstEffect {
  id: string;
  x: number;
  y: number;
  angleDeg: number;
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
  activeMirrorHitIds: string[];
  mirrorBursts: MirrorBurstEffect[];
  boardExitBursts: BoardExitBurstEffect[];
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
  activeMirrorHitIds,
  mirrorBursts,
  boardExitBursts,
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
        buildArrowGeometry(
          arrow,
          level.cols,
          level.rows,
          cellSize,
          padding,
          level.mirrors
        )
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
  const mirrorHitSet = useMemo(
    () => new Set(activeMirrorHitIds),
    [activeMirrorHitIds]
  );

  const hoveredArrow = useMemo(
    () => level.arrows.find((a) => a.id === (hoveredArrowId ?? hintArrowId)),
    [level.arrows, hoveredArrowId, hintArrowId]
  );

  useEffect(() => {
    if (hoveredArrowId && !remainingSet.has(hoveredArrowId)) {
      setHoveredArrowId(null);
    }
  }, [hoveredArrowId, remainingSet]);

  const renderMirror = (mirror: MirrorDef) => {
    const cx = padding + (mirror.x + 0.5) * cellSize;
    const cy = padding + (mirror.y + 0.5) * cellSize;
    const tileHalf = cellSize * 0.41;
    const barHalf = cellSize * 0.27;
    const activeBurst = mirrorBursts.find((b) => b.mirrorId === mirror.id);
    const isHit = mirrorHitSet.has(mirror.id) || Boolean(activeBurst);
    const hitScale = activeBurst
      ? 1 + 0.15 * Math.sin(activeBurst.progress * Math.PI)
      : isHit
      ? 1.1
      : 1;
    const isForward = mirror.orientation === '/';

    // '/' goes bottom-left -> top-right; '\' goes top-left -> bottom-right
    const x1 = cx - barHalf;
    const y1 = isForward ? cy + barHalf : cy - barHalf;
    const x2 = cx + barHalf;
    const y2 = isForward ? cy - barHalf : cy + barHalf;

    return (
      <g
        key={mirror.id}
        data-mirror-id={mirror.id}
        data-mirror-orientation={mirror.orientation}
        data-mirror-active={isHit ? 'true' : 'false'}
        transform={`translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) scale(${hitScale.toFixed(
          3
        )}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`}
      >
        {/* Subtle warm-craft square housing aligned cleanly with the dotted grid */}
        <rect
          x={cx - tileHalf}
          y={cy - tileHalf}
          width={tileHalf * 2}
          height={tileHalf * 2}
          rx={Math.max(5, cellSize * 0.18)}
          fill={isHit ? '#FFF4D6' : '#FBF7F0'}
          stroke={isHit ? '#D4A13B' : '#D5C3A8'}
          strokeWidth={isHit ? 2.4 : 1.5}
        />

        {/* Diagonal wood/gold mirror blade */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={isHit ? '#D4A13B' : '#6B4F3B'}
          strokeWidth={Math.max(5.5, cellSize * 0.17)}
          strokeLinecap="round"
        />

        {/* Warm cream/gold specular core so '/' vs '\' angle is unambiguous */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={isHit ? '#FFFDF9' : '#E7C16B'}
          strokeWidth={Math.max(2.2, cellSize * 0.065)}
          strokeLinecap="round"
        />

        {/* Tactile corner end caps matching Switch Gate craftsmanship */}
        <circle
          cx={x1}
          cy={y1}
          r={Math.max(2.6, cellSize * 0.07)}
          fill="#FFFDF9"
          stroke={isHit ? '#D4A13B' : '#6B4F3B'}
          strokeWidth={1.6}
        />
        <circle
          cx={x2}
          cy={y2}
          r={Math.max(2.6, cellSize * 0.07)}
          fill="#FFFDF9"
          stroke={isHit ? '#D4A13B' : '#6B4F3B'}
          strokeWidth={1.6}
        />
      </g>
    );
  };

  const renderMirrorBursts = () => {
    if (mirrorBursts.length === 0) return null;
    const sparkleAngles = [0, 45, 90, 135, 180, 225, 270, 315];

    return (
      <g pointerEvents="none" data-testid="mirror-reflection-effects">
        {mirrorBursts.map((burst) => {
          const p = burst.progress;
          const easeOut = 1 - Math.pow(1 - p, 2);
          const ringRadius = cellSize * (0.28 + easeOut * 0.56);
          const fade = Math.max(0, 1 - p * 1.05);

          return (
            <g key={burst.id} data-mirror-burst={burst.mirrorId}>
              {/* Subtle warm reflection light flash & ring */}
              <circle
                cx={burst.x}
                cy={burst.y}
                r={cellSize * (0.36 + easeOut * 0.18)}
                fill="#F9DF96"
                opacity={Math.max(0, (1 - p * 1.4) * 0.42)}
              />
              <circle
                cx={burst.x}
                cy={burst.y}
                r={ringRadius}
                fill="none"
                stroke="#D4A13B"
                strokeWidth={2}
                opacity={fade * 0.75}
              />

              {/* 8 small sparkle particles radiating outward during reflection */}
              {sparkleAngles.map((deg, idx) => {
                const rad = (deg * Math.PI) / 180;
                const distPx =
                  cellSize * (0.24 + easeOut * (idx % 2 === 0 ? 0.56 : 0.4));
                const sx = burst.x + Math.cos(rad) * distPx;
                const sy = burst.y + Math.sin(rad) * distPx;
                const r =
                  (idx % 2 === 0 ? 3.0 : 2.1) * Math.max(0.2, 1 - p * 0.65);

                return (
                  <circle
                    key={deg}
                    cx={sx}
                    cy={sy}
                    r={r}
                    fill={idx % 2 === 0 ? '#D4A13B' : '#FFFDF9'}
                    stroke={idx % 2 === 0 ? undefined : '#D4A13B'}
                    strokeWidth={idx % 2 === 0 ? undefined : 0.8}
                    opacity={fade}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    );
  };

  const renderBoardExitBursts = () => {
    if (boardExitBursts.length === 0) return null;

    return (
      <g pointerEvents="none" data-testid="board-exit-effects">
        {boardExitBursts.map((burst) => {
          const p = burst.progress;
          const easeOut = 1 - Math.pow(1 - p, 2);
          const fade = Math.max(0, 1 - p * 1.1);
          const baseRad = (burst.angleDeg * Math.PI) / 180;
          const spreadOffsets = [-0.65, -0.25, 0, 0.25, 0.65];

          return (
            <g key={burst.id}>
              <circle
                cx={burst.x}
                cy={burst.y}
                r={cellSize * (0.18 + easeOut * 0.42)}
                fill="none"
                stroke="#D4A13B"
                strokeWidth={1.8}
                opacity={fade * 0.65}
              />
              {spreadOffsets.map((deltaRad, idx) => {
                const ang = baseRad + deltaRad;
                const distPx = cellSize * (0.15 + easeOut * 0.52);
                const px = burst.x + Math.cos(ang) * distPx;
                const py = burst.y + Math.sin(ang) * distPx;
                return (
                  <circle
                    key={idx}
                    cx={px}
                    cy={py}
                    r={2.4 * (1 - p * 0.5)}
                    fill={idx % 2 === 0 ? '#D4A13B' : '#8C715B'}
                    opacity={fade * 0.85}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    );
  };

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

    const travel = isExiting
      ? activeExitAnim!.progress * activeExitAnim!.travelDistance
      : 0;

    const tipDist = geom.bodyLength + travel;
    const tipSample = samplePolylineAtDistance(geom.extendedPoints, tipDist);

    const tailOffset = Math.min(geom.bodyLength * 0.22, cellSize * 0.28);
    const keySample = samplePolylineAtDistance(
      geom.extendedPoints,
      tailOffset + travel
    );

    const opacity =
      isExiting && activeExitAnim!.progress > 0.86
        ? Math.max(0, 1 - (activeExitAnim!.progress - 0.86) / 0.14)
        : 1;

    // Orient head tip offset along the instantaneous curve tangent (critical for reflected bends!)
    const tipAngleRad = (tipSample.angleDeg * Math.PI) / 180;
    const headBaseTip = {
      x: tipSample.x + Math.cos(tipAngleRad) * (cellSize * 0.14),
      y: tipSample.y + Math.sin(tipAngleRad) * (cellSize * 0.14),
    };

    // Subtle movement trail dots trailing behind the tail of an exiting arrow
    const trailDots =
      isExiting && travel > 4
        ? [8, 17, 26, 35]
            .map((lag, idx) => {
              const sampleDist = travel - lag;
              if (sampleDist <= 0) return null;
              const pt = samplePolylineAtDistance(
                geom.extendedPoints,
                sampleDist
              );
              return {
                idx,
                x: pt.x,
                y: pt.y,
                r: Math.max(1.5, strokeWidth * 0.42 - idx * 0.55),
                op: Math.max(0.15, (0.65 - idx * 0.15) * opacity),
              };
            })
            .filter((d): d is NonNullable<typeof d> => d !== null)
        : [];

    return (
      <g
        key={arrow.id}
        data-arrow-id={arrow.id}
        data-key-arrow={isKeyArrow ? 'true' : 'false'}
        data-exiting={isExiting ? 'true' : 'false'}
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
        {/* Invisible wide hit-area along the arrow body */}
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
        {(isHinted || (isHovered && !isBusy)) && !isExiting && (
          <path
            d={geom.d}
            fill="none"
            stroke={
              isHinted
                ? 'rgba(212, 161, 59, 0.36)'
                : 'rgba(107, 79, 59, 0.14)'
            }
            strokeWidth={strokeWidth * 2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isHinted ? 'animate-pulse-soft' : ''}
          />
        )}

        {/* Movement trail particles while travelling along route */}
        {trailDots.length > 0 && (
          <g pointerEvents="none" data-testid="arrow-motion-trail">
            {trailDots.map((dot) => (
              <circle
                key={dot.idx}
                cx={dot.x}
                cy={dot.y}
                r={dot.r}
                fill={dot.idx % 2 === 0 ? '#D4A13B' : '#8C715B'}
                opacity={dot.op}
              />
            ))}
          </g>
        )}

        {/* Main rounded arrow shaft (glides along reflected path on exit) */}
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

        {/* Crisp triangular arrowhead aligned to instantaneous tangent */}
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

    if (!isLocked && !isDestroying) return null;

    const coords = getGateSvgCoordinates(gate, cellSize, padding);
    const isPulsing = blockingGatePulseId === gate.id;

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
        {barOpacity > 0.01 && (
          <g
            style={{ opacity: barOpacity }}
            transform={`translate(${coords.cx}, ${coords.cy}) scale(${flashScale}) translate(${-coords.cx}, ${-coords.cy})`}
          >
            <line
              x1={coords.x1}
              y1={coords.y1}
              x2={coords.x2}
              y2={coords.y2}
              stroke="#F4EBDC"
              strokeWidth={Math.max(12, cellSize * 0.34)}
              strokeLinecap="round"
            />
            <line
              x1={coords.x1}
              y1={coords.y1}
              x2={coords.x2}
              y2={coords.y2}
              stroke={barColor}
              strokeWidth={Math.max(8, cellSize * 0.22)}
              strokeLinecap="round"
            />
            <line
              x1={coords.x1}
              y1={coords.y1}
              x2={coords.x2}
              y2={coords.y2}
              stroke={inlayColor}
              strokeWidth={Math.max(2.5, cellSize * 0.07)}
              strokeLinecap="round"
              strokeDasharray="6 5"
            />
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
        <path
          d={`M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${control.x.toFixed(
            1
          )} ${control.y.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`}
          fill="none"
          stroke="rgba(212, 161, 59, 0.3)"
          strokeWidth={2}
          strokeDasharray="4 4"
        />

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

        {renderKeyGateTether()}

        {/* Mirrors layer */}
        <g>{level.mirrors.map(renderMirror)}</g>

        {/* Arrows layer */}
        <g>{level.arrows.map(renderArrow)}</g>

        {/* Live mirror reflection sparkle bursts */}
        {renderMirrorBursts()}

        {/* Live board-exit sparkle bursts */}
        {renderBoardExitBursts()}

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
  const exitGrid = getArrowExitEdgePoint(
    arrow,
    level.cols,
    level.rows,
    level.mirrors
  );
  const start = gridPointToSvg(exitGrid, cellSize, padding);
  const gateCoords = getGateSvgCoordinates(gate, cellSize, padding);
  const end = { x: gateCoords.cx, y: gateCoords.cy };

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
