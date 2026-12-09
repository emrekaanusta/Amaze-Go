import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialGameState,
  evaluateTap,
  findHintArrowId,
  inspectArrowPath,
  reflectDirection,
  solveLevel,
  validateLevelStructure,
} from './engine';
import { MIRROR_LEVELS, SWITCH_GATE_LEVELS } from './levels';
import { buildArrowGeometry } from './svgPath';
import type { LevelDef } from './types';

const ALL_LEVELS = [...SWITCH_GATE_LEVELS, ...MIRROR_LEVELS];

test('all Switch Gate and Mirror levels pass structural validation with zero overlaps', () => {
  for (const level of ALL_LEVELS) {
    const errors = validateLevelStructure(level);
    assert.deepEqual(
      errors,
      [],
      `${level.mode} Level ${level.id} structural errors: ${errors.join('; ')}`
    );
  }
});

test('all 6 levels (Switch Gate + Mirror) are completely solvable via BFS', () => {
  for (const level of ALL_LEVELS) {
    const solution = solveLevel(level);
    assert.ok(solution, `${level.mode} Level ${level.id} must have a valid solution`);
    assert.equal(solution.length, level.arrows.length);
  }
});

test('Switch Gate behaves purely as passage barrier (never redirects arrows)', () => {
  const level1 = SWITCH_GATE_LEVELS[0];
  let state = createInitialGameState(level1);

  const blockedTap = evaluateTap(state, level1, 'l1-b');
  assert.equal(blockedTap.valid, false);
  assert.equal(blockedTap.reason, 'blocked_by_gate');
  assert.equal(blockedTap.blockingGateId, 'gate-1');
  assert.equal(blockedTap.nextState.lives, 2);
  assert.equal(blockedTap.nextState.lockedGateIds.length, 1);

  state = blockedTap.nextState;

  const keyTap = evaluateTap(state, level1, 'l1-key');
  assert.equal(keyTap.valid, true);
  assert.equal(keyTap.unlockedGateId, 'gate-1');
  assert.deepEqual(keyTap.exitDirection, { dx: -1, dy: 0 });
  assert.equal(keyTap.reflections?.length ?? 0, 0);
  assert.deepEqual(keyTap.nextState.lockedGateIds, []);

  state = keyTap.nextState;

  // Previously blocked arrow exits straight upward without redirection
  const unblockedTap = evaluateTap(state, level1, 'l1-b');
  assert.equal(unblockedTap.valid, true);
  assert.deepEqual(unblockedTap.exitDirection, { dx: 0, dy: -1 });
  assert.equal(unblockedTap.reflections?.length ?? 0, 0);
  assert.equal(unblockedTap.nextState.lives, 2);
});

test('Switch Gate Level 2 & 3 preserve gating and dependency order', () => {
  const level2 = SWITCH_GATE_LEVELS[1];
  const s2 = createInitialGameState(level2);
  const keyCheck2 = inspectArrowPath(
    level2.arrows.find((a) => a.id === 'l2-key')!,
    level2,
    s2.remainingArrowIds,
    s2.lockedGateIds
  );
  assert.equal(keyCheck2.clear, false);
  assert.equal(keyCheck2.reason, 'blocked_by_arrow');

  const tapA1 = evaluateTap(s2, level2, 'l2-a1');
  assert.equal(tapA1.valid, true);
  const tapA3 = evaluateTap(tapA1.nextState, level2, 'l2-a3');
  assert.equal(tapA3.valid, true);
  const tapA6Blocked = evaluateTap(tapA3.nextState, level2, 'l2-a6');
  assert.equal(tapA6Blocked.valid, false);
  assert.equal(tapA6Blocked.reason, 'blocked_by_gate');

  const level3 = SWITCH_GATE_LEVELS[2];
  const s3 = createInitialGameState(level3);
  const keyArrow3 = level3.arrows.find((a) => a.keyForGateId === 'gate-3')!;
  const keyCheck3 = inspectArrowPath(
    keyArrow3,
    level3,
    s3.remainingArrowIds,
    s3.lockedGateIds
  );
  assert.equal(keyCheck3.clear, false);
  assert.equal(keyCheck3.reason, 'blocked_by_arrow');
});

test('Mirror reflectDirection covers all 4 cardinal directions for "/" and "\\"', () => {
  // Forward slash '/'
  assert.deepEqual(reflectDirection('/', { dx: 1, dy: 0 }), { dx: 0, dy: -1 }); // Right -> Up
  assert.deepEqual(reflectDirection('/', { dx: -1, dy: 0 }), { dx: 0, dy: 1 }); // Left -> Down
  assert.deepEqual(reflectDirection('/', { dx: 0, dy: 1 }), { dx: -1, dy: 0 }); // Down -> Left
  assert.deepEqual(reflectDirection('/', { dx: 0, dy: -1 }), { dx: 1, dy: 0 }); // Up -> Right

  // Backslash '\'
  assert.deepEqual(reflectDirection('\\', { dx: 1, dy: 0 }), { dx: 0, dy: 1 }); // Right -> Down
  assert.deepEqual(reflectDirection('\\', { dx: -1, dy: 0 }), { dx: 0, dy: -1 }); // Left -> Up
  assert.deepEqual(reflectDirection('\\', { dx: 0, dy: 1 }), { dx: 1, dy: 0 }); // Down -> Right
  assert.deepEqual(reflectDirection('\\', { dx: 0, dy: -1 }), { dx: -1, dy: 0 }); // Up -> Left
});

test('Mirror Level 1: "/" turns rightward arrow upward and catches reflected blockers', () => {
  const m1 = MIRROR_LEVELS[0];
  let state = createInitialGameState(m1);

  // m1-a1 moves right into '/' at (4,3) and exits upward out the top edge
  const res1 = evaluateTap(state, m1, 'm1-a1');
  assert.equal(res1.valid, true);
  assert.equal(res1.reflections?.length, 1);
  assert.equal(res1.reflections?.[0].mirrorId, 'm1-mir1');
  assert.deepEqual(res1.exitDirection, { dx: 0, dy: -1 });
  state = res1.nextState;

  // m1-a2 moves up into '/' and turns right into m1-a3 -> blocked!
  const blockedReflected = evaluateTap(state, m1, 'm1-a2');
  assert.equal(blockedReflected.valid, false);
  assert.equal(blockedReflected.reason, 'blocked_by_arrow');
  assert.equal(blockedReflected.blockingArrowId, 'm1-a3');
  assert.equal(blockedReflected.nextState.lives, 2);
});

test('Mirror Level 3: multi-mirror hero arrow reflects through 3 mirrors in sequence and matches SVG path markers', () => {
  const m3 = MIRROR_LEVELS[2];
  const hero = m3.arrows.find((a) => a.id === 'm3-hero')!;
  const initial = createInitialGameState(m3);

  // Blocked initially along its multi-mirror chain
  const blocked = inspectArrowPath(hero, m3, initial.remainingArrowIds, []);
  assert.equal(blocked.clear, false);
  assert.equal(blocked.reason, 'blocked_by_arrow');

  // Once only m3-hero remains, it reflects through m3-mir1 -> m3-mir2 -> m3-mir3 and exits UP
  const clearChain = inspectArrowPath(hero, m3, ['m3-hero'], []);
  assert.equal(clearChain.clear, true);
  assert.deepEqual(
    clearChain.reflections.map((r) => r.mirrorId),
    ['m3-mir1', 'm3-mir2', 'm3-mir3']
  );
  assert.deepEqual(clearChain.exitDirection, { dx: 0, dy: -1 });

  // Verify SVG path geometry matches the exact 3 reflection markers
  const geom = buildArrowGeometry(hero, m3.cols, m3.rows, 36, 26, m3.mirrors);
  assert.equal(geom.mirrorMarkers.length, 3);
  assert.ok(
    geom.mirrorMarkers[0].distanceFromStart <
      geom.mirrorMarkers[1].distanceFromStart &&
      geom.mirrorMarkers[1].distanceFromStart <
        geom.mirrorMarkers[2].distanceFromStart
  );
});

test('Cyclic mirror loop is detected safely as invalid move without hanging', () => {
  const loopLevel: LevelDef = {
    id: 99,
    mode: 'mirror',
    numberLabel: 'Test',
    title: 'Loop',
    subtitle: '',
    objective: '',
    difficultyTag: 'Test',
    cols: 6,
    rows: 6,
    maxLives: 3,
    gates: [],
    // 4-corner rectangle cycle: (4,1)\ -> (4,4)/ -> (1,4)\ -> (1,1)/ -> back to (4,1)\
    mirrors: [
      { id: 'c1', x: 4, y: 1, orientation: '\\' },
      { id: 'c2', x: 4, y: 4, orientation: '/' },
      { id: 'c3', x: 1, y: 4, orientation: '\\' },
      { id: 'c4', x: 1, y: 1, orientation: '/' },
    ],
    arrows: [
      {
        id: 'loop-arrow',
        cells: [
          { x: 2, y: 1 },
          { x: 3, y: 1 },
        ],
      },
    ],
  };

  const state = createInitialGameState(loopLevel);
  const res = evaluateTap(state, loopLevel, 'loop-arrow');
  assert.equal(res.valid, false);
  assert.equal(res.reason, 'cyclic_mirror_route');
  assert.equal(res.nextState.lives, 2);
});

test('Hint solver returns valid sequence to win every Switch Gate & Mirror level', () => {
  for (const level of ALL_LEVELS) {
    let state = createInitialGameState(level);
    let safety = 0;
    while (state.status === 'playing' && safety < 50) {
      const hintId = findHintArrowId(state, level);
      assert.ok(
        hintId,
        `Hint should exist for ${level.mode} level ${level.id} at step ${safety}`
      );
      const res = evaluateTap(state, level, hintId);
      assert.equal(
        res.valid,
        true,
        `Hint move ${hintId} must be valid in ${level.mode} level ${level.id}`
      );
      state = res.nextState;
      safety++;
    }
    assert.equal(
      state.status,
      'won',
      `Following hints should win ${level.mode} level ${level.id}`
    );
  }
});

test('Losing all 3 lives transitions status to lost', () => {
  const level1 = SWITCH_GATE_LEVELS[0];
  let state = createInitialGameState(level1);
  for (let i = 0; i < 3; i++) {
    const res = evaluateTap(state, level1, 'l1-b');
    assert.equal(res.valid, false);
    state = res.nextState;
  }
  assert.equal(state.lives, 0);
  assert.equal(state.status, 'lost');
});
