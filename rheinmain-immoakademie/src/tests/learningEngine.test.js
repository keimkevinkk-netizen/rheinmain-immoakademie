import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAdaptiveSession, calculateLearningInsights, getDueCards, getDueQuestions, scheduleCardReview, scheduleQuestionReview } from '../domain/learning/learningEngine.js';

const modules = [{ id: 'm1', title: 'Grundlagen', cards: [{ id: 'c1' }, { id: 'c2' }], questions: [{ id: 'q1', moduleId: 'm1', difficulty: 'leicht' }, { id: 'q2', moduleId: 'm1', difficulty: 'schwer' }] }];

test('schedules spaced repetition reviews', () => {
  const next = scheduleCardReview({}, 'good', new Date('2026-05-08T10:00:00Z'));
  assert.equal(next.status, 'known');
  assert.equal(next.repetitions, 1);
  assert.ok(new Date(next.nextReviewAt) > new Date('2026-05-08T10:00:00Z'));
});

test('schedules question memory with mastery and review date', () => {
  const next = scheduleQuestionReview({}, { correct: true, confidence: 'high', difficulty: 'leicht' }, new Date('2026-05-08T10:00:00Z'));
  assert.equal(next.attempts, 1);
  assert.equal(next.correctCount, 1);
  assert.equal(next.masteryLabel, 'gelernt');
  assert.ok(new Date(next.nextReviewAt) > new Date('2026-05-08T10:00:00Z'));
});

test('finds due cards, due questions and calculates insights', () => {
  const progress = { studiedCards: { c1: { nextReviewAt: '2026-05-01T00:00:00Z' } }, questionMemory: { q1: { nextReviewAt: '2026-05-01T00:00:00Z', mastery: 0.4 } }, answeredQuestions: { q1: {} }, quizHistory: [{ correct: true }] };
  const due = getDueCards(modules, progress.studiedCards, new Date('2026-05-08T00:00:00Z'));
  const dueQuestions = getDueQuestions(modules, progress.questionMemory, new Date('2026-05-08T00:00:00Z'));
  const insights = calculateLearningInsights(progress, modules, new Date('2026-05-08T00:00:00Z'));
  assert.equal(due.length, 2);
  assert.equal(dueQuestions.length, 2);
  assert.equal(insights.completion, 50);
  assert.equal(insights.accuracy, 100);
  assert.equal(insights.averageMastery, 40);
});

test('builds adaptive sessions prioritizing weak and due questions', () => {
  const progress = { weakTopics: { m1: 3 }, questionMemory: { q1: { nextReviewAt: '2026-05-01T00:00:00Z', mastery: 0.1, wrongCount: 2 } } };
  const session = buildAdaptiveSession(modules, progress, { mode: 'adaptive', now: new Date('2026-05-08T00:00:00Z'), limit: 1 });
  assert.equal(session.length, 1);
  assert.equal(session[0].id, 'q1');
});
