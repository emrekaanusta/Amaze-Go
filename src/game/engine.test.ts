import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialGameState,
  evaluateTap,
  findHintArrowId,
  inspectArrowPath,
  solveLevel,
  validateLevelStructure,
} from './engine';
import { LEVELS } from './levels';

test('all three levels pass structural validation with zero overlaps', () => {
  for (const level of LEVELS) {
    const errors = validateLevelStructure(level);
    assert.deepEqual(
      errors,
      [],
      `Level ${level.id} structural errors: ${errors.join('; ')}`
    );
  }
});

test('all three levels are completely solvable via BFS', () => {
  for (const level of LEVELS) {
    const solution = solveLevel(level);
    assert.ok(solution, `Level ${level.id} must have a valid solution`);
    assert.equal(solution.length, level.arrows.length);
  }
});

test('Level 1: tapping blocked arrow loses 1 life; Key Arrow unlocks gate', () => {
  const level1 = LEVELS[0];
  let state = createInitialGameState(level1);

  // Tapping an arrow blocked by the gate fails and deducts 1 life
  const blockedTap = evaluateTap(state, level1, 'l1-b');
  assert.equal(blockedTap.valid, false);
  assert.equal(blockedTap.reason, 'blocked_by_gate');
  assert.equal(blockedTap.blockingGateId, 'gate-1');
  assert.equal(blockedTap.nextState.lives, 2);
  assert.equal(blockedTap.nextState.lockedGateIds.length, 1);

  state = blockedTap.nextState;

  // Tapping the Key Arrow succeeds and unlocks gate-1
  const keyTap = evaluateTap(state, level1, 'l1-key');
  assert.equal(keyTap.valid, true);
  assert.equal(keyTap.unlockedGateId, 'gate-1');
  assert.deepEqual(keyTap.nextState.lockedGateIds, []);

  state = keyTap.nextState;

  // Previously blocked arrow l1-b can now exit freely
  const unblockedTap = evaluateTap(state, level1, 'l1-b');
  assert.equal(unblockedTap.valid, true);
  assert.equal(unblockedTap.nextState.lives, 2);
});

test('Level 2: some regular arrows exit before gate, others must wait', () => {
  const level2 = LEVELS[1];
  const state = createInitialGameState(level2);

  // Key arrow is initially blocked by l2-a1
  const keyCheck = inspectArrowPath(
    level2.arrows.find((a) => a.id === 'l2-key')!,
    level2,
    state.remainingArrowIds,
    state.lockedGateIds
  );
  assert.equal(keyCheck.clear, false);
  assert.equal(keyCheck.reason, 'blocked_by_arrow');

  // l2-a1 and l2-a3 can exit before the gate opens
  const tapA1 = evaluateTap(state, level2, 'l2-a1');
  assert.equal(tapA1.valid, true);
  const tapA3 = evaluateTap(tapA1.nextState, level2, 'l2-a3');
  assert.equal(tapA3.valid, true);

  // l2-a6 is still blocked by the closed gate
  const tapA6Blocked = evaluateTap(tapA3.nextState, level2, 'l2-a6');
  assert.equal(tapA6Blocked.valid, false);
  assert.equal(tapA6Blocked.reason, 'blocked_by_gate');
});

test('Level 3: Key Arrow cannot be tapped immediately at move 0', () => {
  const level3 = LEVELS[2];
  const state = createInitialGameState(level3);
  const keyArrow = level3.arrows.find((a) => a.keyForGateId === 'gate-3')!;

  const keyCheck = inspectArrowPath(
    keyArrow,
    level3,
    state.remainingArrowIds,
    state.lockedGateIds
  );
  assert.equal(keyCheck.clear, false);
  assert.equal(keyCheck.reason, 'blocked_by_arrow');
});

test('Hint solver returns valid sequence to win every level', () => {
  for (const level of LEVELS) {
    let state = createInitialGameState(level);
    let safety = 0;
    while (state.status === 'playing' && safety < 50) {
      const hintId = findHintArrowId(state, level);
      assert.ok(hintId, `Hint should exist for level ${level.id} at step ${safety}`);
      const res = evaluateTap(state, level, hintId);
      assert.equal(res.valid, true, `Hint move ${hintId} must be valid`);
      state = res.nextState;
      safety++;
    }
    assert.equal(state.status, 'won', `Following hints should win level ${level.id}`);
  }
});

test('Losing all 3 lives transitions status to lost', () => {
  const level1 = LEVELS[0];
  let state = createInitialGameState(level1);
  for (let i = 0; i < 3; i++) {
    const res = evaluateTap(state, level1, 'l1-b');
    assert.equal(res.valid, false);
    state = res.nextState;
  }
  assert.equal(state.lives, 0);
  assert.equal(state.status, 'lost');
});
