import test from 'node:test';
import assert from 'node:assert/strict';
import { repairProgress } from '../storage/dataIntegrity.js';

test('repairs malformed progress without deleting usable data', () => {
  const repaired = repairProgress({ id: 'wrong', xp: -10, quizHistory: 'bad', completedModules: ['a', 'a'] });
  assert.equal(repaired.id, 'progress');
  assert.equal(repaired.xp, 0);
  assert.deepEqual(repaired.quizHistory, []);
  assert.deepEqual(repaired.completedModules, ['a']);
});
