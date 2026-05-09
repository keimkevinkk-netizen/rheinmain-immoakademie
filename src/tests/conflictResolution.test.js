import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeProgress } from '../sync/conflictResolution.js';

test('merges progress without losing local or remote learning state', () => {
  const merged = mergeProgress(
    { xp: 20, answeredQuestions: { q1: { correct: true } }, completedModules: ['a'], streakDays: ['2026-05-08'], updatedAt: '2026-05-08T10:00:00Z' },
    { xp: 15, answeredQuestions: { q2: { correct: false } }, completedModules: ['b'], streakDays: ['2026-05-07'], updatedAt: '2026-05-07T10:00:00Z' }
  );
  assert.equal(merged.xp, 20);
  assert.deepEqual(Object.keys(merged.answeredQuestions).sort(), ['q1', 'q2']);
  assert.deepEqual(merged.completedModules.sort(), ['a', 'b']);
});
