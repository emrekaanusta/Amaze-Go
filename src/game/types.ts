export type ObstacleMode = 'switch_gate' | 'mirror';

export interface GridPoint {
  x: number;
  y: number;
}

export type Direction = {
  dx: 1 | -1 | 0;
  dy: 1 | -1 | 0;
};

export interface ArrowDef {
  id: string;
  /** Ordered grid points from tail (index 0) to head (last index). */
  cells: GridPoint[];
  /** If defined, removing this arrow unlocks the matching gate ID. */
  keyForGateId?: string;
}

export type GateOrientation = 'horizontal' | 'vertical';

export interface SwitchGateDef {
  id: string;
  orientation: GateOrientation;
  /**
   * Half-integer seam coordinate inside the board.
   * Horizontal gate: y = seam (e.g. 2.5 sits between row 2 and row 3).
   * Vertical gate: x = seam (e.g. 4.5 sits between col 4 and col 5).
   */
  seam: number;
  /** Inclusive start cell coordinate along the perpendicular axis. */
  from: number;
  /** Inclusive end cell coordinate along the perpendicular axis. */
  to: number;
  /** Optional display badge label for future multi-key scalability. */
  label?: string;
}

export type MirrorOrientation = '/' | '\\';

export interface MirrorDef {
  id: string;
  x: number;
  y: number;
  orientation: MirrorOrientation;
}

export interface ReflectionEvent {
  mirrorId: string;
  cell: GridPoint;
  incoming: Direction;
  outgoing: Direction;
}

export interface LevelDef {
  id: number;
  mode: ObstacleMode;
  numberLabel: string;
  title: string;
  subtitle: string;
  objective: string;
  difficultyTag: string;
  cols: number;
  rows: number;
  maxLives: number;
  arrows: ArrowDef[];
  gates: SwitchGateDef[];
  mirrors: MirrorDef[];
}

export interface GameState {
  levelId: number;
  mode: ObstacleMode;
  cols: number;
  rows: number;
  lives: number;
  maxLives: number;
  remainingArrowIds: string[];
  lockedGateIds: string[];
  movesCount: number;
  status: 'playing' | 'won' | 'lost';
}

export interface MoveEvaluation {
  valid: boolean;
  reason?:
    | 'blocked_by_gate'
    | 'blocked_by_arrow'
    | 'cyclic_mirror_route'
    | 'not_found'
    | 'game_over';
  blockingGateId?: string;
  blockingArrowId?: string;
  unlockedGateId?: string;
  exitPoint?: GridPoint;
  exitDirection?: Direction;
  reflections?: ReflectionEvent[];
  nextState: GameState;
}
