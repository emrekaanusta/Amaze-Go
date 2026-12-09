import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  LayoutGrid,
  Lightbulb,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Check,
} from 'lucide-react';
import { LEVELS_BY_MODE } from '../game/levels';
import {
  createInitialGameState,
  evaluateTap,
  findHintArrowId,
  inspectArrowPath,
} from '../game/engine';
import { buildArrowGeometry } from '../game/svgPath';
import type { GameState, LevelDef, ObstacleMode } from '../game/types';
import { soundEngine } from '../game/sound';
import {
  computeKeyFlightEndpoints,
  createGateDestroyParticles,
  GameBoard,
  type ActiveExitAnim,
  type GateDestroyAnim,
  type KeyFlightAnim,
} from './GameBoard';

interface PlayablePrototypeProps {
  mode: ObstacleMode;
  activeLevelId: number;
  onSelectLevel: (levelId: number) => void;
}

const DropletIcon: React.FC<{ filled: boolean; popping?: boolean }> = ({
  filled,
  popping,
}) => (
  <svg
    width="24"
    height="28"
    viewBox="0 0 24 28"
    aria-hidden="true"
    className={`transition-transform duration-200 ${
      popping ? 'scale-110 opacity-40' : 'scale-100'
    }`}
  >
    <path
      d="M12 2.2 C12 2.2 21 12.1 21 17.8 C21 22.8 16.97 26.5 12 26.5 C7.03 26.5 3 22.8 3 17.8 C3 12.1 12 2.2 12 2.2 Z"
      fill={filled ? '#73B3F5' : '#E5D8C5'}
      stroke={filled ? '#5B9BE0' : '#D2C3AD'}
      strokeWidth="1.2"
    />
    {filled && (
      <path
        d="M8.4 17.6 C8.4 15.1 9.8 12.5 11.4 10.6"
        fill="none"
        stroke="#CFE7FF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    )}
  </svg>
);

export const PlayablePrototype: React.FC<PlayablePrototypeProps> = ({
  mode,
  activeLevelId,
  onSelectLevel,
}) => {
  const modeLevels = LEVELS_BY_MODE[mode];
  const level: LevelDef =
    modeLevels.find((l) => l.id === activeLevelId) ?? modeLevels[0];

  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState(level)
  );
  const [completedByMode, setCompletedByMode] = useState<
    Record<ObstacleMode, number[]>
  >({
    switch_gate: [],
    mirror: [],
  });
  const [showLevelPicker, setShowLevelPicker] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [hintArrowId, setHintArrowId] = useState<string | null>(null);
  const [shakingArrowId, setShakingArrowId] = useState<string | null>(null);
  const [blockingGatePulseId, setBlockingGatePulseId] = useState<string | null>(
    null
  );
  const [blockingArrowPulseId, setBlockingArrowPulseId] = useState<
    string | null
  >(null);
  const [activeMirrorHitIds, setActiveMirrorHitIds] = useState<string[]>([]);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [poppingDropletIdx, setPoppingDropletIdx] = useState<number | null>(
    null
  );

  // Active animation states
  const [activeExitAnim, setActiveExitAnim] = useState<ActiveExitAnim | null>(
    null
  );
  const [keyFlightAnim, setKeyFlightAnim] = useState<KeyFlightAnim | null>(
    null
  );
  const [gateDestroyAnim, setGateDestroyAnim] =
    useState<GateDestroyAnim | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const timeoutsRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (const tid of timeoutsRef.current) {
      window.clearTimeout(tid);
    }
    timeoutsRef.current = [];
  }, []);

  const resetBoardForLevel = useCallback(
    (targetLevel: LevelDef) => {
      clearScheduled();
      setIsBusy(false);
      setActiveExitAnim(null);
      setKeyFlightAnim(null);
      setGateDestroyAnim(null);
      setHintArrowId(null);
      setShakingArrowId(null);
      setBlockingGatePulseId(null);
      setBlockingArrowPulseId(null);
      setActiveMirrorHitIds([]);
      setPoppingDropletIdx(null);
      setFeedbackText(null);
      setGameState(createInitialGameState(targetLevel));
    },
    [clearScheduled]
  );

  // Isolate and reset board whenever mode or activeLevelId changes
  useEffect(() => {
    setShowLevelPicker(false);
    resetBoardForLevel(level);
  }, [mode, level, resetBoardForLevel]);

  useEffect(() => {
    if (showLevelPicker) {
      document.body.dataset.state = 'title';
    } else if (gameState.status === 'playing') {
      document.body.dataset.state = 'playing';
    } else {
      document.body.dataset.state = 'gameover';
    }
  }, [showLevelPicker, gameState.status]);

  useEffect(() => {
    return () => clearScheduled();
  }, [clearScheduled]);

  const animatePhase = useCallback(
    (
      durationMs: number,
      onFrame: (progress: number) => void,
      onDone: () => void
    ) => {
      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      if (reducedMotion || durationMs <= 0) {
        onFrame(1);
        onDone();
        return;
      }
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const raw = Math.min(1, elapsed / durationMs);
        onFrame(raw);
        if (raw < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          onDone();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    []
  );

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.enabled = next;
  };

  const handleHint = () => {
    if (isBusy || gameState.status !== 'playing') return;
    const hintId = findHintArrowId(gameState, level);
    if (hintId) {
      setHintArrowId(hintId);
      const hintArrow = level.arrows.find((a) => a.id === hintId);
      if (hintArrow?.keyForGateId) {
        setFeedbackText('Hint: Tap the Key Arrow to unlock the Switch Gate.');
        return;
      }
      if (hintArrow && level.mirrors.length > 0) {
        const check = inspectArrowPath(
          hintArrow,
          level,
          gameState.remainingArrowIds,
          gameState.lockedGateIds
        );
        if (check.reflections.length > 0) {
          setFeedbackText(
            `Hint: Tap the highlighted arrow—it reflects through ${
              check.reflections.length
            } ${check.reflections.length === 1 ? 'mirror' : 'mirrors'} to exit.`
          );
          return;
        }
      }
      setFeedbackText('Hint: Tap the highlighted arrow—its exit lane is clear.');
    }
  };

  const handleTapArrow = (arrowId: string) => {
    if (isBusy || gameState.status !== 'playing') return;

    const arrow = level.arrows.find((a) => a.id === arrowId);
    if (!arrow) return;

    setHintArrowId(null);

    const evaluation = evaluateTap(gameState, level, arrowId);

    if (!evaluation.valid) {
      soundEngine.playBlocked();
      const lostIdx = evaluation.nextState.lives;
      setPoppingDropletIdx(lostIdx);
      setShakingArrowId(arrowId);

      if (evaluation.reason === 'blocked_by_gate') {
        setBlockingGatePulseId(evaluation.blockingGateId ?? null);
        setFeedbackText('Blocked by locked Switch Gate (-1 life).');
      } else if (evaluation.reason === 'cyclic_mirror_route') {
        setFeedbackText('Reflected route loops endlessly (-1 life).');
      } else {
        setBlockingArrowPulseId(evaluation.blockingArrowId ?? null);
        setFeedbackText(
          evaluation.reflections && evaluation.reflections.length > 0
            ? 'Reflected path blocked by another arrow (-1 life).'
            : 'Path blocked by another arrow (-1 life).'
        );
      }

      setGameState(evaluation.nextState);

      const tid = window.setTimeout(() => {
        setShakingArrowId(null);
        setBlockingGatePulseId(null);
        setBlockingArrowPulseId(null);
        setPoppingDropletIdx(null);
      }, 420);
      timeoutsRef.current.push(tid);
      return;
    }

    // Valid move! Lock interactions during exit (& optional reflection / key-gate sequence)
    setIsBusy(true);
    setFeedbackText(
      evaluation.reflections && evaluation.reflections.length > 0
        ? `Reflected ${
            evaluation.reflections.length === 1
              ? 'once'
              : `${evaluation.reflections.length} times`
          }—lane clear!`
        : null
    );
    soundEngine.playSlide();

    const cellSize = level.cols <= 6 ? 56 : level.cols <= 8 ? 44 : 36;
    const padding = Math.round(cellSize * 0.72);
    const geom = buildArrowGeometry(
      arrow,
      level.cols,
      level.rows,
      cellSize,
      padding,
      level.mirrors
    );
    const travelDistance = geom.exitTravelDistance;
    const exitDurationMs = Math.min(
      620,
      Math.max(240, Math.round(travelDistance * 0.95))
    );
    const triggeredMirrors = new Set<string>();

    const finishMove = (finalState: GameState) => {
      setGameState(finalState);
      setActiveExitAnim(null);
      setKeyFlightAnim(null);
      setGateDestroyAnim(null);
      setActiveMirrorHitIds([]);
      setIsBusy(false);

      if (finalState.status === 'won') {
        soundEngine.playVictory();
        setCompletedByMode((prev) => ({
          ...prev,
          [mode]: prev[mode].includes(level.id)
            ? prev[mode]
            : [...prev[mode], level.id],
        }));
      }
    };

    // 1. Animate arrow sliding smoothly along its path & any 90° mirror reflections
    animatePhase(
      exitDurationMs,
      (raw) => {
        const eased = 1 - Math.pow(1 - raw, 2.2);
        const travel = eased * travelDistance;
        const tipDist = geom.bodyLength + travel;

        // Trigger mirror flash & chime right as arrowhead passes each mirror
        for (const marker of geom.mirrorMarkers) {
          if (
            tipDist >= marker.distanceFromStart &&
            !triggeredMirrors.has(marker.mirrorId)
          ) {
            triggeredMirrors.add(marker.mirrorId);
            soundEngine.playMirrorReflect();
            setActiveMirrorHitIds((prev) =>
              prev.includes(marker.mirrorId) ? prev : [...prev, marker.mirrorId]
            );
            const clearMirrorTid = window.setTimeout(() => {
              setActiveMirrorHitIds((prev) =>
                prev.filter((id) => id !== marker.mirrorId)
              );
            }, 280);
            timeoutsRef.current.push(clearMirrorTid);
          }
        }

        setActiveExitAnim({
          arrowId,
          progress: eased,
          travelDistance,
        });
      },
      () => {
        setActiveExitAnim(null);

        // 2. If Key Arrow (Switch Gate mode), trigger Key Flight -> Gate Unlock Flash -> Dissolve!
        if (evaluation.unlockedGateId) {
          const unlockedGate = level.gates.find(
            (g) => g.id === evaluation.unlockedGateId
          );

          if (!unlockedGate) {
            finishMove(evaluation.nextState);
            return;
          }

          setGameState({
            ...evaluation.nextState,
            lockedGateIds: gameState.lockedGateIds,
            status: 'playing',
          });

          const { start, control, end } = computeKeyFlightEndpoints(
            arrow,
            unlockedGate,
            level
          );

          setFeedbackText('Key Arrow cleared! Unlocking Switch Gate…');
          soundEngine.playKeyFlight();

          animatePhase(
            360,
            (raw) => {
              const eased =
                raw < 0.5
                  ? 2 * raw * raw
                  : 1 - Math.pow(-2 * raw + 2, 2) / 2;
              setKeyFlightAnim({
                gateId: unlockedGate.id,
                start,
                control,
                end,
                progress: eased,
              });
            },
            () => {
              setKeyFlightAnim(null);
              soundEngine.playGateUnlock();

              setGateDestroyAnim({
                gateId: unlockedGate.id,
                phase: 'flash',
                progress: 0,
                particles: [],
              });

              animatePhase(
                150,
                (raw) => {
                  setGateDestroyAnim({
                    gateId: unlockedGate.id,
                    phase: 'flash',
                    progress: raw,
                    particles: [],
                  });
                },
                () => {
                  const particles = createGateDestroyParticles(
                    unlockedGate,
                    level
                  );
                  animatePhase(
                    360,
                    (raw) => {
                      const eased = 1 - Math.pow(1 - raw, 2);
                      setGateDestroyAnim({
                        gateId: unlockedGate.id,
                        phase: 'shatter',
                        progress: eased,
                        particles,
                      });
                    },
                    () => {
                      setFeedbackText('Switch Gate unlocked and cleared!');
                      finishMove(evaluation.nextState);
                    }
                  );
                }
              );
            }
          );
        } else {
          finishMove(evaluation.nextState);
        }
      }
    );
  };

  const handleRestart = () => {
    resetBoardForLevel(level);
  };

  const handleNextLevel = () => {
    const idx = modeLevels.findIndex((l) => l.id === level.id);
    const next = modeLevels[(idx + 1) % modeLevels.length];
    setShowLevelPicker(false);
    onSelectLevel(next.id);
  };

  const remainingGatesCount = gameState.lockedGateIds.length;
  const remainingArrowsCount = gameState.remainingArrowIds.length;
  const completedInCurrentMode = completedByMode[mode];

  return (
    <div
      data-testid="playable-prototype-frame"
      data-mode={mode}
      className="relative w-full max-w-[390px] mx-auto rounded-[34px] bg-[#F4EBDC] border-[6px] border-[#E7DAC5] shadow-[0_24px_60px_rgba(74,51,37,0.14)] overflow-hidden flex flex-col min-h-[570px]"
    >
      {/* Top Game Navigation */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2.5 border-b border-[#E5D7C2]">
        <button
          type="button"
          onClick={() => setShowLevelPicker((v) => !v)}
          aria-label="Back to levels"
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B4F3B] hover:bg-[#EAE0CE] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={2.4} />
        </button>

        <div className="text-center">
          <div className="font-display font-black tracking-[0.08em] uppercase text-[20px] leading-none text-[#D4A13B]">
            {level.numberLabel}
          </div>
          <div className="text-[11px] font-medium text-[#8C715B] mt-0.5">
            {level.title}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B4F3B] hover:bg-[#EAE0CE] transition-colors cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-5 h-5" strokeWidth={2.2} />
            ) : (
              <VolumeX className="w-5 h-5 opacity-60" strokeWidth={2.2} />
            )}
          </button>
        </div>
      </div>

      {/* Lives & Objective Row */}
      <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-2">
        <div
          className="flex items-center gap-1.5 shrink-0 pt-0.5"
          aria-label={`Lives remaining: ${gameState.lives} of ${gameState.maxLives}`}
        >
          {Array.from({ length: gameState.maxLives }).map((_, idx) => (
            <DropletIcon
              key={idx}
              filled={idx < gameState.lives}
              popping={poppingDropletIdx === idx}
            />
          ))}
        </div>

        <div className="text-right">
          <p
            className={`text-[12.5px] leading-snug font-medium transition-colors ${
              feedbackText?.includes('-1 life')
                ? 'text-[#B84738]'
                : feedbackText?.includes('unlocked') ||
                  feedbackText?.includes('Reflected')
                ? 'text-[#9B6B16]'
                : 'text-[#8C715B]'
            }`}
          >
            {feedbackText ?? level.objective}
          </p>
          <p className="text-[11px] text-[#9E846E] font-mono-tabular mt-0.5 whitespace-nowrap">
            {remainingArrowsCount} arrows ·{' '}
            {mode === 'switch_gate'
              ? remainingGatesCount === 0
                ? 'Gate open'
                : '1 locked gate'
              : `${level.mirrors.length} ${
                  level.mirrors.length === 1 ? 'mirror' : 'mirrors'
                }`}
          </p>
        </div>
      </div>

      {/* Central Interactive Puzzle Board */}
      <div className="flex-1 flex items-center justify-center px-4 py-2">
        <GameBoard
          level={level}
          gameState={gameState}
          showGrid={showGrid}
          hintArrowId={hintArrowId}
          shakingArrowId={shakingArrowId}
          blockingGatePulseId={blockingGatePulseId}
          blockingArrowPulseId={blockingArrowPulseId}
          activeMirrorHitIds={activeMirrorHitIds}
          activeExitAnim={activeExitAnim}
          keyFlightAnim={keyFlightAnim}
          gateDestroyAnim={gateDestroyAnim}
          isBusy={isBusy}
          onTapArrow={handleTapArrow}
        />
      </div>

      {/* Bottom Circular Action Buttons */}
      <div className="flex items-center justify-center gap-5 pb-6 pt-2 px-5">
        <button
          type="button"
          onClick={() => setShowGrid((g) => !g)}
          aria-label="Toggle grid"
          aria-pressed={showGrid}
          title="Toggle dotted grid"
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-[0_4px_14px_rgba(74,51,37,0.1)] border ${
            showGrid
              ? 'bg-[#6B4F3B] text-[#FBF7F0] border-[#6B4F3B]'
              : 'bg-[#FBF7F0] text-[#6B4F3B] border-[#E8DBC7] hover:bg-[#FFFDF9]'
          }`}
        >
          <LayoutGrid className="w-5 h-5" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={handleRestart}
          aria-label="Restart level"
          title="Restart level"
          className="w-14 h-14 rounded-full bg-[#FBF7F0] text-[#6B4F3B] border border-[#E8DBC7] shadow-[0_4px_14px_rgba(74,51,37,0.1)] hover:bg-[#FFFDF9] active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={handleHint}
          aria-label="Hint"
          title="Show next valid move"
          disabled={isBusy || gameState.status !== 'playing'}
          className="w-14 h-14 rounded-full bg-[#FBF7F0] text-[#6B4F3B] border border-[#E8DBC7] shadow-[0_4px_14px_rgba(74,51,37,0.1)] hover:bg-[#FFFDF9] active:scale-95 transition-all flex items-center justify-center cursor-pointer disabled:opacity-45"
        >
          <Lightbulb className="w-5 h-5" strokeWidth={2.2} />
        </button>
      </div>

      {/* Level Picker Overlay */}
      {showLevelPicker && (
        <div
          role="dialog"
          aria-label="Select level"
          className="absolute inset-0 z-20 bg-[#F4EBDC]/98 flex flex-col px-5 py-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <span className="font-display font-black text-xl text-[#6B4F3B]">
                Amaze{' '}
              </span>
              <span className="font-display font-black text-xl text-[#D4A13B]">
                GO!
              </span>
              <p className="text-xs text-[#8C715B] mt-0.5">
                {mode === 'switch_gate'
                  ? 'Switch Gate Prototype Levels'
                  : 'Mirror Prototype Levels'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLevelPicker(false)}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#E8DBC7] text-[#4A3325] hover:bg-[#DFCEB5] cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {modeLevels.map((lvl) => {
              const isCurrent = lvl.id === level.id;
              const isDone = completedInCurrentMode.includes(lvl.id);
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    onSelectLevel(lvl.id);
                    setShowLevelPicker(false);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl bg-[#FFFDF9] border transition-all flex items-center gap-3.5 cursor-pointer shadow-[0_2px_10px_rgba(74,51,37,0.06)] ${
                    isCurrent
                      ? 'border-[#D4A13B] ring-2 ring-[#D4A13B]/25'
                      : 'border-[#E6D9C4] hover:border-[#C9B393]'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-display font-black text-lg text-white shrink-0 ${
                      isDone ? 'bg-[#6B4F3B]' : 'bg-[#D4A13B]'
                    }`}
                  >
                    {isDone ? <Check className="w-5 h-5" /> : lvl.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-extrabold text-[15px] text-[#4A3325]">
                      {lvl.title}
                    </div>
                    <div className="text-xs text-[#8C715B] truncate">
                      {lvl.subtitle}
                    </div>
                  </div>
                  <Play className="w-4 h-4 text-[#6B4F3B] shrink-0 fill-[#6B4F3B]" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Victory / Out-of-Lives Overlay */}
      {gameState.status !== 'playing' && (
        <div
          role="dialog"
          aria-label={
            gameState.status === 'won' ? 'Level complete' : 'Out of lives'
          }
          className="absolute inset-0 z-20 bg-[#4A3325]/35 flex items-center justify-center p-6"
        >
          <div className="w-full rounded-[28px] bg-[#FFFDF9] border border-[#E5D7C2] p-6 text-center shadow-[0_20px_50px_rgba(74,51,37,0.22)]">
            <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-[#F4EBDC]">
              {gameState.status === 'won' ? (
                <Check className="w-6 h-6 text-[#B58222]" strokeWidth={2.8} />
              ) : (
                <DropletIcon filled={false} />
              )}
            </div>

            <p className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-[#8C715B]">
              {level.numberLabel}
            </p>
            <h3 className="font-display font-black text-2xl text-[#4A3325] mt-1">
              {gameState.status === 'won' ? 'Board Cleared!' : 'Out of Lives'}
            </h3>
            <p className="text-sm text-[#8C715B] mt-1.5">
              {gameState.status === 'won'
                ? mode === 'switch_gate'
                  ? 'Switch Gate unlocked and every arrow exited cleanly.'
                  : 'Every reflected route traced and cleared cleanly.'
                : mode === 'switch_gate'
                ? 'Closed Switch Gates and intersecting arrows cost a life.'
                : 'Blocked reflected lanes and mirror loops cost a life.'}
            </p>

            <div className="grid grid-cols-2 gap-3 my-5">
              <div className="rounded-xl bg-[#FBF7F0] border border-[#EADEC9] py-2.5 px-3">
                <div className="text-[11px] text-[#8C715B]">Moves</div>
                <div className="font-mono-tabular font-semibold text-lg text-[#4A3325]">
                  {gameState.movesCount}
                </div>
              </div>
              <div className="rounded-xl bg-[#FBF7F0] border border-[#EADEC9] py-2.5 px-3">
                <div className="text-[11px] text-[#8C715B]">Lives Left</div>
                <div className="font-mono-tabular font-semibold text-lg text-[#4A3325]">
                  {gameState.lives}/{gameState.maxLives}
                </div>
              </div>
            </div>

            {gameState.status === 'won' ? (
              <div className="flex flex-col gap-2.5">
                {level.id < modeLevels.length ? (
                  <button
                    type="button"
                    data-start="true"
                    onClick={handleNextLevel}
                    className="w-full py-3 rounded-xl bg-[#D4A13B] hover:bg-[#C2902E] text-white font-display font-extrabold text-[15px] shadow-[0_3px_0_#A6791F] active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    Next Level
                  </button>
                ) : (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => onSelectLevel(1)}
                    className="w-full py-3 rounded-xl bg-[#D4A13B] hover:bg-[#C2902E] text-white font-display font-extrabold text-[15px] shadow-[0_3px_0_#A6791F] active:translate-y-0.5 transition-all cursor-pointer"
                  >
                    Play From Level 1
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-2.5 rounded-xl bg-[#F4EBDC] hover:bg-[#EAE0CE] text-[#6B4F3B] font-display font-bold text-sm transition-colors cursor-pointer"
                >
                  Replay {level.numberLabel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={handleRestart}
                className="w-full py-3 rounded-xl bg-[#6B4F3B] hover:bg-[#573E2D] text-white font-display font-extrabold text-[15px] shadow-[0_3px_0_#3F2C1F] active:translate-y-0.5 transition-all cursor-pointer"
              >
                Try Again
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
