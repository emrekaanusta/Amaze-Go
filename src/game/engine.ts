import type {
  ArrowDef,
  Direction,
  GameState,
  GridPoint,
  LevelDef,
  MoveEvaluation,
  SwitchGateDef,
} from './types';

export function createInitialGameState(level: LevelDef): GameState {
  return {
    levelId: level.id,
    cols: level.cols,
    rows: level.rows,
    lives: level.maxLives,
    maxLives: level.maxLives,
    remainingArrowIds: level.arrows.map((a) => a.id),
    lockedGateIds: level.gates.map((g) => g.id),
    movesCount: 0,
    status: 'playing',
  };
}

export function getArrowDirection(arrow: ArrowDef): Direction {
  const len = arrow.cells.length;
  if (len < 2) {
    throw new Error(`Arrow ${arrow.id} must have at least 2 cells.`);
  }
  const prev = arrow.cells[len - 2];
  const head = arrow.cells[len - 1];
  const dx = Math.sign(head.x - prev.x) as 1 | -1 | 0;
  const dy = Math.sign(head.y - prev.y) as 1 | -1 | 0;
  if (Math.abs(dx) + Math.abs(dy) !== 1) {
    throw new Error(`Arrow ${arrow.id} head segment must be orthogonal.`);
  }
  return { dx, dy };
}

export function getExitRay(
  arrow: ArrowDef,
  cols: number,
  rows: number
): GridPoint[] {
  const head = arrow.cells[arrow.cells.length - 1];
  const dir = getArrowDirection(arrow);
  const ray: GridPoint[] = [];
  let cx = head.x + dir.dx;
  let cy = head.y + dir.dy;
  while (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
    ray.push({ x: cx, y: cy });
    cx += dir.dx;
    cy += dir.dy;
  }
  return ray;
}

/**
 * Returns the outer edge exit coordinate (in grid cell space, slightly outside
 * the board boundary) where the arrow leaves the board.
 */
export function getArrowExitEdgePoint(
  arrow: ArrowDef,
  cols: number,
  rows: number
): GridPoint {
  const head = arrow.cells[arrow.cells.length - 1];
  const dir = getArrowDirection(arrow);
  if (dir.dx === 1) return { x: cols - 0.35, y: head.y };
  if (dir.dx === -1) return { x: -0.65, y: head.y };
  if (dir.dy === 1) return { x: head.x, y: rows - 0.35 };
  return { x: head.x, y: -0.65 };
}

/**
 * Checks whether a straight step from `p1` to `p2` crosses a Switch Gate seam.
 */
export function doesStepCrossGate(
  p1: GridPoint,
  p2: GridPoint,
  gate: SwitchGateDef
): boolean {
  if (gate.orientation === 'horizontal') {
    if (p1.x !== p2.x) return false;
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    return (
      gate.seam > minY &&
      gate.seam < maxY &&
      p1.x >= gate.from &&
      p1.x <= gate.to
    );
  } else {
    if (p1.y !== p2.y) return false;
    const minX = Math.min(p1.x, p2.x);
    const maxX = Math.max(p1.x, p2.x);
    return (
      gate.seam > minX &&
      gate.seam < maxX &&
      p1.y >= gate.from &&
      p1.y <= gate.to
    );
  }
}

/**
 * Checks whether an arrow's exit path (from its head cell out to the board edge)
 * intersects a closed Switch Gate.
 */
export function findBlockingGateForArrow(
  arrow: ArrowDef,
  level: LevelDef,
  lockedGateIds: string[]
): SwitchGateDef | null {
  const head = arrow.cells[arrow.cells.length - 1];
  const dir = getArrowDirection(arrow);
  const ray = getExitRay(arrow, level.cols, level.rows);

  // Also include one step outside the edge in case a gate were ever near the border,
  // though Switch Gates are strictly internal.
  const fullPath: GridPoint[] = [
    head,
    ...ray,
    {
      x: (ray.length > 0 ? ray[ray.length - 1].x : head.x) + dir.dx,
      y: (ray.length > 0 ? ray[ray.length - 1].y : head.y) + dir.dy,
    },
  ];

  const lockedSet = new Set(lockedGateIds);
  for (let i = 0; i < fullPath.length - 1; i++) {
    const a = fullPath[i];
    const b = fullPath[i + 1];
    for (const gate of level.gates) {
      if (!lockedSet.has(gate.id)) continue;
      if (doesStepCrossGate(a, b, gate)) {
        return gate;
      }
    }
  }
  return null;
}

/**
 * Checks the earliest obstruction along an arrow's exit ray:
 * either another active arrow's body or a closed Switch Gate,
 * returning whichever is encountered first along the path!
 */
export function inspectArrowPath(
  arrow: ArrowDef,
  level: LevelDef,
  remainingArrowIds: string[],
  lockedGateIds: string[]
): {
  clear: boolean;
  reason?: 'blocked_by_gate' | 'blocked_by_arrow';
  blockingGateId?: string;
  blockingArrowId?: string;
} {
  const head = arrow.cells[arrow.cells.length - 1];
  const ray = getExitRay(arrow, level.cols, level.rows);

  const remainingSet = new Set(remainingArrowIds);
  const lockedSet = new Set(lockedGateIds);

  // Build cell -> arrowId lookup for other active arrows
  const occupiedBy = new Map<string, string>();
  for (const other of level.arrows) {
    if (other.id === arrow.id || !remainingSet.has(other.id)) continue;
    for (const cell of other.cells) {
      occupiedBy.set(`${cell.x},${cell.y}`, other.id);
    }
  }

  let prev = head;
  for (const step of ray) {
    // 1. Check if stepping from prev -> step crosses any locked gate
    for (const gate of level.gates) {
      if (lockedSet.has(gate.id) && doesStepCrossGate(prev, step, gate)) {
        return {
          clear: false,
          reason: 'blocked_by_gate',
          blockingGateId: gate.id,
        };
      }
    }
    // 2. Check if step cell is occupied by another remaining arrow
    const blockerId = occupiedBy.get(`${step.x},${step.y}`);
    if (blockerId) {
      return {
        clear: false,
        reason: 'blocked_by_arrow',
        blockingArrowId: blockerId,
      };
    }
    prev = step;
  }

  return { clear: true };
}

export function evaluateTap(
  state: GameState,
  level: LevelDef,
  arrowId: string
): MoveEvaluation {
  if (state.status !== 'playing') {
    return { valid: false, reason: 'game_over', nextState: state };
  }

  if (!state.remainingArrowIds.includes(arrowId)) {
    return { valid: false, reason: 'not_found', nextState: state };
  }

  const arrow = level.arrows.find((a) => a.id === arrowId);
  if (!arrow) {
    return { valid: false, reason: 'not_found', nextState: state };
  }

  const inspection = inspectArrowPath(
    arrow,
    level,
    state.remainingArrowIds,
    state.lockedGateIds
  );

  if (!inspection.clear) {
    const nextLives = Math.max(0, state.lives - 1);
    return {
      valid: false,
      reason: inspection.reason,
      blockingGateId: inspection.blockingGateId,
      blockingArrowId: inspection.blockingArrowId,
      nextState: {
        ...state,
        lives: nextLives,
        movesCount: state.movesCount + 1,
        status: nextLives === 0 ? 'lost' : 'playing',
      },
    };
  }

  // Arrow exits successfully!
  const nextRemaining = state.remainingArrowIds.filter((id) => id !== arrowId);
  let unlockedGateId: string | undefined;
  let nextLockedGates = state.lockedGateIds;

  if (
    arrow.keyForGateId &&
    state.lockedGateIds.includes(arrow.keyForGateId)
  ) {
    unlockedGateId = arrow.keyForGateId;
    nextLockedGates = state.lockedGateIds.filter(
      (gid) => gid !== unlockedGateId
    );
  }

  const clearedAll = nextRemaining.length === 0;

  return {
    valid: true,
    unlockedGateId,
    exitPoint: getArrowExitEdgePoint(arrow, level.cols, level.rows),
    nextState: {
      ...state,
      remainingArrowIds: nextRemaining,
      lockedGateIds: nextLockedGates,
      movesCount: state.movesCount + 1,
      status: clearedAll ? 'won' : 'playing',
    },
  };
}

/**
 * Finds a guaranteed solvable next move using BFS so the Hint button
 * always guides the player along a winning path (never into a dead end).
 */
export function findHintArrowId(
  state: GameState,
  level: LevelDef
): string | null {
  if (state.status !== 'playing' || state.remainingArrowIds.length === 0) {
    return null;
  }
  const solution = solveFromState(state, level);
  if (solution && solution.length > 0) {
    return solution[0];
  }
  // Fallback: any currently clear arrow
  for (const id of state.remainingArrowIds) {
    const arrow = level.arrows.find((a) => a.id === id);
    if (!arrow) continue;
    const res = inspectArrowPath(
      arrow,
      level,
      state.remainingArrowIds,
      state.lockedGateIds
    );
    if (res.clear) return id;
  }
  return null;
}

export function solveFromState(
  initialState: GameState,
  level: LevelDef
): string[] | null {
  interface QueueNode {
    remaining: string[];
    locked: string[];
    path: string[];
  }

  const visited = new Set<string>();
  const startKey = `${initialState.remainingArrowIds.join(',')}|${initialState.lockedGateIds.join(',')}`;
  visited.add(startKey);

  const queue: QueueNode[] = [
    {
      remaining: initialState.remainingArrowIds,
      locked: initialState.lockedGateIds,
      path: [],
    },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.remaining.length === 0) {
      return current.path;
    }

    // Prioritize Key Arrows slightly so hints feel intuitive when unlocked
    const candidates = [...current.remaining].sort((a, b) => {
      const arrowA = level.arrows.find((ar) => ar.id === a);
      const arrowB = level.arrows.find((ar) => ar.id === b);
      return (arrowB?.keyForGateId ? 1 : 0) - (arrowA?.keyForGateId ? 1 : 0);
    });

    for (const id of candidates) {
      const arrow = level.arrows.find((a) => a.id === id);
      if (!arrow) continue;
      const check = inspectArrowPath(
        arrow,
        level,
        current.remaining,
        current.locked
      );
      if (!check.clear) continue;

      const nextRemaining = current.remaining.filter((x) => x !== id);
      const nextLocked =
        arrow.keyForGateId && current.locked.includes(arrow.keyForGateId)
          ? current.locked.filter((g) => g !== arrow.keyForGateId)
          : current.locked;

      const stateKey = `${nextRemaining.join(',')}|${nextLocked.join(',')}`;
      if (!visited.has(stateKey)) {
        visited.add(stateKey);
        queue.push({
          remaining: nextRemaining,
          locked: nextLocked,
          path: [...current.path, id],
        });
      }
    }
  }

  return null;
}

export function solveLevel(level: LevelDef): string[] | null {
  return solveFromState(createInitialGameState(level), level);
}

/**
 * Validates static structural integrity of a level definition:
 * - No two arrows occupy the same cell
 * - Every arrow has >= 2 orthogonal consecutive cells inside bounds
 * - No arrow body itself crosses a Switch Gate seam
 * - Every gate is internal (not on outer edge)
 */
export function validateLevelStructure(level: LevelDef): string[] {
  const errors: string[] = [];
  const seenCells = new Map<string, string>();

  for (const gate of level.gates) {
    const maxSeam = gate.orientation === 'horizontal' ? level.rows - 1 : level.cols - 1;
    if (gate.seam <= 0 || gate.seam >= maxSeam) {
      errors.push(`Gate ${gate.id} seam ${gate.seam} is not strictly internal.`);
    }
  }

  for (const arrow of level.arrows) {
    if (arrow.cells.length < 2) {
      errors.push(`Arrow ${arrow.id} has fewer than 2 cells.`);
      continue;
    }
    const selfCells = new Set<string>();
    for (let i = 0; i < arrow.cells.length; i++) {
      const c = arrow.cells[i];
      if (c.x < 0 || c.x >= level.cols || c.y < 0 || c.y >= level.rows) {
        errors.push(`Arrow ${arrow.id} cell (${c.x},${c.y}) out of bounds.`);
      }
      const key = `${c.x},${c.y}`;
      if (selfCells.has(key)) {
        errors.push(`Arrow ${arrow.id} self-intersects at ${key}.`);
      }
      selfCells.add(key);

      const owner = seenCells.get(key);
      if (owner) {
        errors.push(`Cell ${key} overlaps between ${owner} and ${arrow.id}.`);
      }
      seenCells.set(key, arrow.id);

      if (i > 0) {
        const prev = arrow.cells[i - 1];
        const dist = Math.abs(c.x - prev.x) + Math.abs(c.y - prev.y);
        if (dist !== 1) {
          errors.push(`Arrow ${arrow.id} segment ${i - 1}->${i} is not orthogonal unit step.`);
        }
        for (const gate of level.gates) {
          if (doesStepCrossGate(prev, c, gate)) {
            errors.push(`Arrow ${arrow.id} body crosses gate ${gate.id}.`);
          }
        }
      }
    }
  }

  return errors;
}
