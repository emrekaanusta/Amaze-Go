import type { LevelDef, ObstacleMode } from './types';

export const SWITCH_GATE_LEVELS: LevelDef[] = [
  {
    id: 1,
    mode: 'switch_gate',
    numberLabel: 'Level 1',
    title: 'Learn the Key',
    subtitle: '6×6 · 1 Switch Gate · 1 Key Arrow',
    objective: 'Clear the Key Arrow first to unlock the Switch Gate.',
    difficultyTag: 'Onboarding',
    cols: 6,
    rows: 6,
    maxLives: 3,
    mirrors: [],
    gates: [
      {
        id: 'gate-1',
        orientation: 'horizontal',
        seam: 2.5,
        from: 1,
        to: 4,
        label: '1',
      },
    ],
    arrows: [
      {
        id: 'l1-key',
        keyForGateId: 'gate-1',
        cells: [
          { x: 2, y: 2 },
          { x: 2, y: 1 },
          { x: 1, y: 1 },
        ],
      },
      {
        id: 'l1-c',
        cells: [
          { x: 1, y: 4 },
          { x: 2, y: 4 },
          { x: 2, y: 3 },
        ],
      },
      {
        id: 'l1-b',
        cells: [
          { x: 3, y: 5 },
          { x: 3, y: 4 },
          { x: 3, y: 3 },
        ],
      },
      {
        id: 'l1-d',
        cells: [
          { x: 5, y: 4 },
          { x: 4, y: 4 },
          { x: 4, y: 3 },
        ],
      },
    ],
  },
  {
    id: 2,
    mode: 'switch_gate',
    numberLabel: 'Level 2',
    title: 'Plan the Order',
    subtitle: '8×8 · 1 Switch Gate · 9 Arrows',
    objective: 'Free the Key Arrow first, then clear lanes around the gate.',
    difficultyTag: 'Sequencing',
    cols: 8,
    rows: 8,
    maxLives: 3,
    mirrors: [],
    gates: [
      {
        id: 'gate-2',
        orientation: 'vertical',
        seam: 4.5,
        from: 1,
        to: 5,
        label: '1',
      },
    ],
    arrows: [
      {
        id: 'l2-a1',
        cells: [
          { x: 3, y: 1 },
          { x: 2, y: 1 },
          { x: 1, y: 1 },
        ],
      },
      {
        id: 'l2-key',
        keyForGateId: 'gate-2',
        cells: [
          { x: 3, y: 3 },
          { x: 2, y: 3 },
          { x: 2, y: 2 },
        ],
      },
      {
        id: 'l2-a3',
        cells: [
          { x: 1, y: 6 },
          { x: 2, y: 6 },
          { x: 3, y: 6 },
          { x: 4, y: 6 },
        ],
      },
      {
        id: 'l2-a4',
        cells: [
          { x: 4, y: 4 },
          { x: 4, y: 5 },
        ],
      },
      {
        id: 'l2-a5',
        cells: [
          { x: 2, y: 4 },
          { x: 3, y: 4 },
        ],
      },
      {
        id: 'l2-a6',
        cells: [
          { x: 6, y: 2 },
          { x: 6, y: 3 },
          { x: 5, y: 3 },
        ],
      },
      {
        id: 'l2-a7',
        cells: [
          { x: 6, y: 4 },
          { x: 6, y: 5 },
          { x: 5, y: 5 },
        ],
      },
      {
        id: 'l2-a8',
        cells: [
          { x: 7, y: 1 },
          { x: 7, y: 2 },
          { x: 7, y: 3 },
        ],
      },
      {
        id: 'l2-a9',
        cells: [
          { x: 5, y: 1 },
          { x: 6, y: 1 },
        ],
      },
    ],
  },
  {
    id: 3,
    mode: 'switch_gate',
    numberLabel: 'Level 3',
    title: 'Multiple Dependencies',
    subtitle: '10×10 · 1 Switch Gate · 14 Arrows',
    objective: 'Untangle the upper chain to free the Key Arrow, then breach the gate.',
    difficultyTag: 'Mastery',
    cols: 10,
    rows: 10,
    maxLives: 3,
    mirrors: [],
    gates: [
      {
        id: 'gate-3',
        orientation: 'horizontal',
        seam: 4.5,
        from: 2,
        to: 7,
        label: '1',
      },
    ],
    arrows: [
      {
        id: 'l3-key',
        keyForGateId: 'gate-3',
        cells: [
          { x: 3, y: 2 },
          { x: 4, y: 2 },
          { x: 4, y: 3 },
          { x: 5, y: 3 },
        ],
      },
      {
        id: 'l3-b1',
        cells: [
          { x: 7, y: 3 },
          { x: 6, y: 3 },
          { x: 6, y: 2 },
          { x: 6, y: 1 },
        ],
      },
      {
        id: 'l3-b2',
        cells: [
          { x: 4, y: 0 },
          { x: 5, y: 0 },
          { x: 6, y: 0 },
        ],
      },
      {
        id: 'l3-b3',
        cells: [
          { x: 7, y: 0 },
          { x: 8, y: 0 },
          { x: 8, y: 1 },
        ],
      },
      {
        id: 'l3-b4',
        cells: [
          { x: 8, y: 7 },
          { x: 8, y: 8 },
          { x: 9, y: 8 },
        ],
      },
      {
        id: 'l3-a5',
        cells: [
          { x: 2, y: 2 },
          { x: 2, y: 1 },
          { x: 1, y: 1 },
          { x: 1, y: 2 },
        ],
      },
      {
        id: 'l3-a6',
        cells: [
          { x: 2, y: 6 },
          { x: 3, y: 6 },
          { x: 3, y: 5 },
        ],
      },
      {
        id: 'l3-a7',
        cells: [
          { x: 5, y: 6 },
          { x: 4, y: 6 },
          { x: 4, y: 5 },
        ],
      },
      {
        id: 'l3-a8',
        cells: [
          { x: 2, y: 3 },
          { x: 2, y: 4 },
        ],
      },
      {
        id: 'l3-a9',
        cells: [
          { x: 6, y: 7 },
          { x: 7, y: 7 },
          { x: 7, y: 6 },
          { x: 7, y: 5 },
        ],
      },
      {
        id: 'l3-a10',
        cells: [
          { x: 2, y: 8 },
          { x: 1, y: 8 },
          { x: 1, y: 7 },
          { x: 0, y: 7 },
        ],
      },
      {
        id: 'l3-a11',
        cells: [
          { x: 0, y: 4 },
          { x: 0, y: 5 },
          { x: 0, y: 6 },
        ],
      },
      {
        id: 'l3-a12',
        cells: [
          { x: 6, y: 8 },
          { x: 5, y: 8 },
          { x: 4, y: 8 },
          { x: 3, y: 8 },
        ],
      },
      {
        id: 'l3-a13',
        cells: [
          { x: 1, y: 0 },
          { x: 2, y: 0 },
          { x: 3, y: 0 },
        ],
      },
    ],
  },
];

export const MIRROR_LEVELS: LevelDef[] = [
  {
    id: 1,
    mode: 'mirror',
    numberLabel: 'Level 1',
    title: 'First Reflection',
    subtitle: '6×6 · 1 "/" Mirror · 4 Arrows',
    objective: 'Watch the "/" mirror redirect rightward arrows upward.',
    difficultyTag: 'Onboarding',
    cols: 6,
    rows: 6,
    maxLives: 3,
    gates: [],
    mirrors: [{ id: 'm1-mir1', x: 4, y: 3, orientation: '/' }],
    arrows: [
      {
        id: 'm1-a1',
        cells: [
          { x: 1, y: 3 },
          { x: 2, y: 3 },
        ],
      },
      {
        id: 'm1-a2',
        cells: [
          { x: 4, y: 5 },
          { x: 4, y: 4 },
        ],
      },
      {
        id: 'm1-a3',
        cells: [
          { x: 5, y: 4 },
          { x: 5, y: 3 },
        ],
      },
      {
        id: 'm1-a4',
        cells: [
          { x: 2, y: 1 },
          { x: 1, y: 1 },
        ],
      },
    ],
  },
  {
    id: 2,
    mode: 'mirror',
    numberLabel: 'Level 2',
    title: 'Two Orientations',
    subtitle: '8×8 · "/" & "\\" Mirrors · 9 Arrows',
    objective: 'Trace both "/" and "\\" reflections so lanes clear without colliding.',
    difficultyTag: 'Sequencing',
    cols: 8,
    rows: 8,
    maxLives: 3,
    gates: [],
    mirrors: [
      { id: 'm2-mir1', x: 5, y: 2, orientation: '/' },
      { id: 'm2-mir2', x: 2, y: 5, orientation: '\\' },
      { id: 'm2-mir3', x: 5, y: 5, orientation: '/' },
    ],
    arrows: [
      {
        id: 'm2-a1',
        cells: [
          { x: 1, y: 2 },
          { x: 2, y: 2 },
          { x: 3, y: 2 },
        ],
      },
      {
        id: 'm2-a2',
        cells: [
          { x: 5, y: 1 },
          { x: 6, y: 1 },
        ],
      },
      {
        id: 'm2-a3',
        cells: [
          { x: 5, y: 4 },
          { x: 5, y: 3 },
        ],
      },
      {
        id: 'm2-a4',
        cells: [
          { x: 6, y: 3 },
          { x: 6, y: 2 },
        ],
      },
      {
        id: 'm2-a5',
        cells: [
          { x: 0, y: 5 },
          { x: 1, y: 5 },
        ],
      },
      {
        id: 'm2-a6',
        cells: [
          { x: 3, y: 6 },
          { x: 2, y: 6 },
        ],
      },
      {
        id: 'm2-a7',
        cells: [
          { x: 4, y: 5 },
          { x: 3, y: 5 },
        ],
      },
      {
        id: 'm2-a8',
        cells: [
          { x: 5, y: 7 },
          { x: 5, y: 6 },
        ],
      },
      {
        id: 'm2-a9',
        cells: [
          { x: 6, y: 6 },
          { x: 6, y: 5 },
        ],
      },
    ],
  },
  {
    id: 3,
    mode: 'mirror',
    numberLabel: 'Level 3',
    title: 'Multiple Reflections',
    subtitle: '10×10 · 4 Mirrors · 15 Arrows',
    objective: 'Clear blockers to open multi-mirror zig-zag exit chains.',
    difficultyTag: 'Mastery',
    cols: 10,
    rows: 10,
    maxLives: 3,
    gates: [],
    mirrors: [
      { id: 'm3-mir1', x: 6, y: 2, orientation: '\\' },
      { id: 'm3-mir2', x: 6, y: 7, orientation: '/' },
      { id: 'm3-mir3', x: 2, y: 7, orientation: '\\' },
      { id: 'm3-mir4', x: 8, y: 4, orientation: '/' },
    ],
    arrows: [
      {
        id: 'm3-hero',
        cells: [
          { x: 3, y: 2 },
          { x: 4, y: 2 },
        ],
      },
      {
        id: 'm3-a2',
        cells: [
          { x: 8, y: 7 },
          { x: 8, y: 6 },
        ],
      },
      {
        id: 'm3-a3',
        cells: [
          { x: 4, y: 4 },
          { x: 5, y: 4 },
        ],
      },
      {
        id: 'm3-a4',
        cells: [
          { x: 6, y: 5 },
          { x: 7, y: 5 },
        ],
      },
      {
        id: 'm3-a5',
        cells: [
          { x: 3, y: 5 },
          { x: 4, y: 5 },
          { x: 4, y: 6 },
          { x: 4, y: 7 },
        ],
      },
      {
        id: 'm3-a6',
        cells: [
          { x: 3, y: 8 },
          { x: 4, y: 8 },
          { x: 5, y: 8 },
        ],
      },
      {
        id: 'm3-a7',
        cells: [
          { x: 0, y: 7 },
          { x: 1, y: 7 },
        ],
      },
      {
        id: 'm3-a8',
        cells: [
          { x: 1, y: 3 },
          { x: 2, y: 3 },
        ],
      },
      {
        id: 'm3-a9',
        cells: [
          { x: 4, y: 1 },
          { x: 3, y: 1 },
          { x: 2, y: 1 },
        ],
      },
      {
        id: 'm3-a10',
        cells: [
          { x: 9, y: 5 },
          { x: 9, y: 4 },
        ],
      },
      {
        id: 'm3-a11',
        cells: [
          { x: 7, y: 9 },
          { x: 7, y: 8 },
          { x: 7, y: 7 },
        ],
      },
      {
        id: 'm3-a12',
        cells: [
          { x: 1, y: 5 },
          { x: 1, y: 4 },
          { x: 2, y: 4 },
        ],
      },
      {
        id: 'm3-a13',
        cells: [
          { x: 0, y: 8 },
          { x: 1, y: 8 },
          { x: 1, y: 9 },
        ],
      },
      {
        id: 'm3-a14',
        cells: [
          { x: 8, y: 2 },
          { x: 7, y: 2 },
        ],
      },
      {
        id: 'm3-a15',
        cells: [
          { x: 7, y: 1 },
          { x: 6, y: 1 },
        ],
      },
    ],
  },
];

export const LEVELS_BY_MODE: Record<ObstacleMode, LevelDef[]> = {
  switch_gate: SWITCH_GATE_LEVELS,
  mirror: MIRROR_LEVELS,
};

/** Backward-compatible default export for Switch Gate levels */
export const LEVELS: LevelDef[] = SWITCH_GATE_LEVELS;
