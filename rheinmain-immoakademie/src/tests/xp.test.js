import test from 'node:test';
import assert from 'node:assert/strict';
import { applyXp, calculateCardReviewXp, calculateQuestionXp, getCurrentStreakDays, getLevelInfo } from '../utils/xp.js';

test('prevents xp farming for already correct questions', () => {
  assert.equal(calculateQuestionXp({ difficulty: 'schwer', isCorrect: true, alreadyAnswered: true }), 0);
});

test('rewards harder questions', () => {
  assert.ok(calculateQuestionXp({ difficulty: 'schwer', isCorrect: true, alreadyAnswered: false }) > calculateQuestionXp({ difficulty: 'leicht', isCorrect: true, alreadyAnswered: false }));
});

test('calculates level and rank', () => {
  const info = getLevelInfo(500);
  assert.ok(info.level > 1);
  assert.ok(info.rank.length > 0);
});

test('adds xp history and level milestones', () => {
  const result = applyXp({ xp: 170, milestones: [], xpHistory: [] }, 40, 'test');
  assert.equal(result.gain, 40);
  assert.equal(result.leveledUp, true);
  assert.equal(result.nextProgress.xpHistory.length, 1);
  assert.ok(result.nextProgress.milestones.length >= 1);
});

test('card review xp is quality based', () => {
  assert.ok(calculateCardReviewXp('good') > calculateCardReviewXp('again'));
});

test('current streak counts consecutive days including today', () => {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  assert.equal(getCurrentStreakDays([today.toISOString().slice(0, 10), yesterday.toISOString().slice(0, 10)]), 2);
});
