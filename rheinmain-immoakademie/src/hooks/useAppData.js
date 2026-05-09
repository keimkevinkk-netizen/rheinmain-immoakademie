import { useCallback, useEffect, useMemo, useState } from 'react';
import { getContent, getProfile, getProgress, initDatabase, saveContent, saveProfile, saveProgress } from '../services/db.js';
import { applyXp, calculateCardReviewXp, calculateModuleXp, calculateQuestionXp, calculateSimulationXp, getLevelInfo, XP_EVENTS } from '../utils/xp.js';
import { todayKey } from '../utils/date.js';
import { track } from '../services/telemetry.js';
import { scheduleQuestionReview } from '../domain/learning/learningEngine.js';
import { useAppStore } from '../state/appStore.js';
import { analyzeAdaptiveDifficulty } from '../domain/adaptive/difficultyEngine.js';

export function useAppData() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [progress, setProgressState] = useState(null);
  const [content, setContentState] = useState(null);
  const [lastXpEvent, setLastXpEvent] = useState(null);
  const hydrateAppState = useAppStore((state) => state.hydrateAppState);
  const setStoreProgress = useAppStore((state) => state.setProgress);
  const trackLocalEvent = useAppStore((state) => state.trackLocalEvent);

  const refresh = useCallback(async () => {
    const nextProfile = await getProfile();
    const nextProgress = await getProgress();
    setProfile(nextProfile);
    setProgressState(nextProgress);
    hydrateAppState({ profile: nextProfile, progress: nextProgress });
    setContentState(await getContent());
    setReady(true);
  }, []);

  useEffect(() => { initDatabase().then(refresh); }, [refresh]);

  const updateProfile = useCallback(async (patch) => {
    const next = await saveProfile(patch);
    setProfile(next);
    return next;
  }, []);

  const updateProgress = useCallback(async (patch) => {
    const next = await saveProgress(patch);
    setProgressState(next);
    setStoreProgress(next);
    return next;
  }, []);

  const awardXp = useCallback(async (amount, event, meta = {}, baseProgress = null) => {
    const current = baseProgress || await getProgress();
    const result = applyXp(current, amount, event, meta);
    const next = await saveProgress(result.nextProgress);
    setProgressState(next);
    if (result.gain > 0) setLastXpEvent({ ...result, event, meta, createdAt: new Date().toISOString() });
    return { ...result, progress: next };
  }, []);

  const updateContent = useCallback(async (nextContent) => {
    const next = await saveContent(nextContent);
    setContentState(next);
    return next;
  }, []);

  const answerQuestion = useCallback(async (question, correct, confidence = 'medium', responseTimeMs = null) => {
    const current = await getProgress();
    const now = new Date();
    const already = Boolean(current.answeredQuestions?.[question.id]?.correct);
    const nextCorrectStreak = correct ? (Number(current.correctStreak) || 0) + 1 : 0;
    const xpGain = calculateQuestionXp({
      difficulty: question.difficulty,
      isCorrect: correct,
      alreadyAnswered: already,
      correctStreak: nextCorrectStreak,
    });

    const previousMemory = current.questionMemory?.[question.id] || {};
    const nextQuestionMemory = scheduleQuestionReview(previousMemory, {
      correct,
      confidence,
      difficulty: question.difficulty,
    }, now);

    const answeredQuestions = {
      ...current.answeredQuestions,
      [question.id]: {
        correct,
        moduleId: question.moduleId,
        difficulty: question.difficulty,
        confidence,
        mastery: nextQuestionMemory.mastery,
        masteryLabel: nextQuestionMemory.masteryLabel,
        nextReviewAt: nextQuestionMemory.nextReviewAt,
        answeredAt: now.toISOString(),
      },
    };

    const questionMemory = {
      ...(current.questionMemory || {}),
      [question.id]: nextQuestionMemory,
    };

    const weakTopics = { ...current.weakTopics };
    if (!correct) weakTopics[question.moduleId] = (weakTopics[question.moduleId] || 0) + 1;
    if (correct && weakTopics[question.moduleId]) weakTopics[question.moduleId] = Math.max(0, weakTopics[question.moduleId] - (confidence === 'high' ? 2 : 1));

    const quizHistory = [
      ...(current.quizHistory || []),
      { questionId: question.id, moduleId: question.moduleId, correct, confidence, mastery: nextQuestionMemory.mastery, responseTimeMs, xpGain, answeredAt: now.toISOString() },
    ].slice(-1000);

    const patched = {
      ...current,
      answeredQuestions,
      questionMemory,
      weakTopics,
      quizHistory,
      correctStreak: nextCorrectStreak,
      streakDays: [...(current.streakDays || []), todayKey()],
    };

    const result = applyXp(patched, xpGain, XP_EVENTS.questionCorrect, {
      questionId: question.id,
      moduleId: question.moduleId,
      difficulty: question.difficulty,
      correct,
      confidence,
      mastery: nextQuestionMemory.mastery,
    });

    await track('question_answered', { moduleId: question.moduleId, correct, confidence, responseTimeMs, xpGain });
    trackLocalEvent({ type: 'question_answered', moduleId: question.moduleId, correct, confidence, responseTimeMs, xpGain });
    const next = await saveProgress(result.nextProgress);
    setProgressState(next);
    if (result.gain > 0) setLastXpEvent({ ...result, event: XP_EVENTS.questionCorrect, createdAt: now.toISOString() });
    return { ...result, progress: next, questionMemory: nextQuestionMemory };
  }, []);

  const reviewCard = useCallback(async (card, scheduledReview, quality = 'good') => {
    const current = await getProgress();
    const studiedCards = { ...(current.studiedCards || {}), [card.id]: scheduledReview };
    const xpGain = calculateCardReviewXp(quality);
    const result = applyXp({ ...current, studiedCards }, xpGain, quality === 'again' ? XP_EVENTS.cardAgain : quality === 'hard' ? XP_EVENTS.cardHard : XP_EVENTS.cardGood, {
      cardId: card.id,
      moduleId: card.moduleId,
      quality,
    });
    const next = await saveProgress(result.nextProgress);
    setProgressState(next);
    if (result.gain > 0) setLastXpEvent({ ...result, event: XP_EVENTS.cardGood, createdAt: new Date().toISOString() });
    return { ...result, progress: next };
  }, []);

  const completeModule = useCallback(async (module) => {
    const current = await getProgress();
    const alreadyCompleted = (current.completedModules || []).includes(module.id);
    const completedModules = Array.from(new Set([...(current.completedModules || []), module.id]));
    const xpGain = calculateModuleXp(module, { alreadyCompleted });
    const result = applyXp({ ...current, completedModules }, xpGain, XP_EVENTS.moduleCompleted, { moduleId: module.id });
    const next = await saveProgress(result.nextProgress);
    setProgressState(next);
    if (result.gain > 0) setLastXpEvent({ ...result, event: XP_EVENTS.moduleCompleted, createdAt: new Date().toISOString() });
    return { ...result, progress: next };
  }, []);


  const completeSimulation = useCallback(async (simulation, evaluation = {}) => {
    const current = await getProgress();
    const alreadyCompleted = Boolean(current.completedSimulations?.[simulation.id]);
    const maxScore = Number(evaluation.maxScore || 3);
    const score = Number(evaluation.score || 0);
    const xpGain = calculateSimulationXp(score, maxScore, alreadyCompleted);
    const completedSimulations = {
      ...(current.completedSimulations || {}),
      [simulation.id]: {
        simulationId: simulation.id,
        moduleId: simulation.moduleId,
        score,
        maxScore,
        percent: Number(evaluation.percent || 0),
        level: evaluation.level || 'offen',
        completedAt: new Date().toISOString(),
      },
    };
    const weakTopics = { ...(current.weakTopics || {}) };
    if ((evaluation.percent || 0) < 70) weakTopics[simulation.moduleId] = (weakTopics[simulation.moduleId] || 0) + 1;
    const result = applyXp({ ...current, completedSimulations, weakTopics }, xpGain, XP_EVENTS.simulationCompleted, { simulationId: simulation.id, moduleId: simulation.moduleId, percent: evaluation.percent });
    const next = await saveProgress(result.nextProgress);
    setProgressState(next);
    if (result.gain > 0) setLastXpEvent({ ...result, event: XP_EVENTS.simulationCompleted, createdAt: new Date().toISOString() });
    return { ...result, progress: next };
  }, []);


  const completeExam = useCallback(async (examResult) => {
    const current = await getProgress();
    const examHistory = [...(current.examHistory || []), examResult].slice(-100);
    const weakTopics = { ...(current.weakTopics || {}) };
    for (const item of examResult.weakModules || []) weakTopics[item.moduleId] = (weakTopics[item.moduleId] || 0) + item.mistakes;
    const xpGain = calculateSimulationXp(examResult.correctCount, examResult.totalQuestions, false);
    const result = applyXp({ ...current, examHistory, weakTopics }, xpGain, XP_EVENTS.simulationCompleted, { examId: examResult.id, percent: examResult.percent, passed: examResult.passed });
    const next = await saveProgress(result.nextProgress);
    setProgressState(next);
    if (result.gain > 0) setLastXpEvent({ ...result, event: XP_EVENTS.simulationCompleted, createdAt: new Date().toISOString() });
    return { ...result, progress: next };
  }, []);

  const levelInfo = useMemo(() => getLevelInfo(progress?.xp || 0), [progress?.xp]);
  const adaptiveDiagnostics = useMemo(() => analyzeAdaptiveDifficulty(progress || {}, content?.modules || []), [progress, content]);

  return {
    ready,
    profile,
    progress,
    content,
    levelInfo,
    adaptiveDiagnostics,
    lastXpEvent,
    refresh,
    updateProfile,
    updateProgress,
    updateContent,
    awardXp,
    answerQuestion,
    reviewCard,
    completeModule,
    completeSimulation,
    completeExam,
  };
}
