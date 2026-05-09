const MINUTE = 60000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const CARD_INTERVALS = { again: 1, hard: 2, good: 4, easy: 8 };
const QUESTION_INTERVALS = { wrong: 10 * MINUTE, low: 1 * DAY, medium: 3 * DAY, high: 7 * DAY, mastered: 30 * DAY };
const DIFFICULTY_WEIGHT = { leicht: 1, mittel: 1.25, schwer: 1.55 };
const MASTERY_LABELS = ['neu', 'instabil', 'gelernt', 'sicher', 'gemeistert'];

export function scheduleCardReview(cardProgress = {}, quality = 'good', now = new Date()) {
  const previous = Number(cardProgress.intervalDays || 0);
  const base = CARD_INTERVALS[quality] || CARD_INTERVALS.good;
  const intervalDays = quality === 'again' ? 1 : Math.max(base, Math.ceil(previous * (quality === 'easy' ? 2.2 : quality === 'hard' ? 1.25 : 1.7)));
  return { status: quality === 'again' ? 'review' : 'known', repetitions: Number(cardProgress.repetitions || 0) + 1, lapses: Number(cardProgress.lapses || 0) + (quality === 'again' ? 1 : 0), ease: Math.max(1.3, Number(cardProgress.ease || 2.5) + (quality === 'easy' ? 0.15 : quality === 'hard' ? -0.15 : quality === 'again' ? -0.35 : 0)), intervalDays, lastSeenAt: now.toISOString(), nextReviewAt: new Date(now.getTime() + intervalDays * DAY).toISOString() };
}

export function getDueCards(modules = [], studiedCards = {}, now = new Date()) {
  const due = [];
  for (const module of modules) for (const card of module.cards || []) { const progress = studiedCards[card.id]; if (!progress || !progress.nextReviewAt || new Date(progress.nextReviewAt) <= now) due.push({ ...card, moduleId: module.id, moduleTitle: module.title, cardProgress: progress || null }); }
  return due.sort((a, b) => new Date(a.cardProgress?.nextReviewAt || 0) - new Date(b.cardProgress?.nextReviewAt || 0));
}

export function scheduleQuestionReview(questionProgress = {}, { correct, confidence = 'medium', difficulty = 'leicht' } = {}, now = new Date()) {
  const attempts = Number(questionProgress.attempts || 0) + 1;
  const correctCount = Number(questionProgress.correctCount || 0) + (correct ? 1 : 0);
  const wrongCount = Number(questionProgress.wrongCount || 0) + (correct ? 0 : 1);
  const previousMastery = Number(questionProgress.mastery || 0);
  const confidenceDelta = confidence === 'high' ? 0.22 : confidence === 'low' ? -0.06 : 0.1;
  const mastery = clamp(correct ? previousMastery + (0.28 / (DIFFICULTY_WEIGHT[difficulty] || 1)) + confidenceDelta : previousMastery - 0.35, 0, 1);
  const interval = !correct ? QUESTION_INTERVALS.wrong : mastery >= 0.92 ? QUESTION_INTERVALS.mastered : confidence === 'high' ? QUESTION_INTERVALS.high : confidence === 'low' ? QUESTION_INTERVALS.low : QUESTION_INTERVALS.medium;
  return { attempts, correctCount, wrongCount, lastCorrect: Boolean(correct), confidence, difficulty, mastery: round(mastery), masteryLabel: getMasteryLabel(mastery), intervalMs: interval, lastAnsweredAt: now.toISOString(), nextReviewAt: new Date(now.getTime() + interval).toISOString() };
}

export function getDueQuestions(modules = [], questionMemory = {}, now = new Date()) {
  return flattenQuestions(modules).map((question) => ({ ...question, memory: questionMemory[question.id] || null })).filter((question) => !question.memory?.nextReviewAt || new Date(question.memory.nextReviewAt) <= now).sort((a, b) => priorityScore(b, now) - priorityScore(a, now));
}

export function buildAdaptiveSession(modules = [], progress = {}, options = {}) {
  const now = options.now || new Date();
  const limit = options.limit || 10;
  const mode = options.mode || 'adaptive';
  const questionMemory = progress.questionMemory || {};
  const weakTopics = progress.weakTopics || {};
  const questions = flattenQuestions(modules).map((question) => ({ ...question, memory: questionMemory[question.id] || null, adaptiveScore: priorityScore({ ...question, memory: questionMemory[question.id] || null }, now, weakTopics) }));
  const pool = questions.filter((question) => {
    if (mode === 'weakness') return (weakTopics[question.moduleId] || 0) > 0 || (question.memory?.mastery || 0) < 0.45;
    if (mode === 'review') return question.memory?.nextReviewAt && new Date(question.memory.nextReviewAt) <= now;
    if (mode === 'new') return !question.memory;
    return true;
  });
  const selected = pool.sort((a, b) => b.adaptiveScore - a.adaptiveScore).slice(0, limit);
  return selected.length ? selected : questions.sort((a, b) => b.adaptiveScore - a.adaptiveScore).slice(0, limit);
}

export function getDailyLearningPlan(modules = [], progress = {}, profile = {}, now = new Date()) {
  const insights = calculateLearningInsights(progress, modules, now);
  const dailyMinutes = Number(profile.dailyGoalMinutes || 30);
  const weak = insights.weakTopics.slice(0, 2);
  const primaryMode = insights.dueQuestions > 0 ? 'review' : weak.length ? 'weakness' : 'adaptive';
  return { dailyMinutes, recommendedQuestions: Math.max(6, Math.min(20, Math.round(dailyMinutes / 3))), primaryMode, dueQuestions: insights.dueQuestions, dueCards: insights.dueCards, focusTopics: weak, message: buildPlanMessage({ dueQuestions: insights.dueQuestions, dueCards: insights.dueCards, weak }) };
}

export function calculateLearningInsights(progress = {}, modules = [], now = new Date()) {
  const history = progress.quizHistory || [];
  const questionMemory = progress.questionMemory || {};
  const answered = Object.keys(progress.answeredQuestions || {}).length;
  const totalQuestions = modules.reduce((sum, module) => sum + (module.questions?.length || 0), 0);
  const correct = history.filter((item) => item.correct).length;
  const weakTopics = Object.entries(progress.weakTopics || {}).filter(([, value]) => Number(value) > 0).map(([moduleId, value]) => ({ moduleId, value, title: modules.find((m) => m.id === moduleId)?.title || moduleId })).sort((a, b) => b.value - a.value);
  const memoryValues = Object.values(questionMemory);
  const averageMastery = memoryValues.length ? Math.round((memoryValues.reduce((sum, item) => sum + Number(item.mastery || 0), 0) / memoryValues.length) * 100) : 0;
  const masteredQuestions = memoryValues.filter((item) => item.mastery >= 0.92).length;
  const dueQuestions = getDueQuestions(modules, questionMemory, now).length;
  const completion = totalQuestions ? Math.round((answered / totalQuestions) * 100) : 0;
  const accuracy = history.length ? Math.round((correct / history.length) * 100) : 0;
  const dueCards = getDueCards(modules, progress.studiedCards || {}, now).length;
  return { answered, totalQuestions, completion, accuracy, weakTopics, dueCards, dueQuestions, averageMastery, masteredQuestions };
}

export function getMasteryLabel(mastery = 0) { if (mastery >= 0.92) return MASTERY_LABELS[4]; if (mastery >= 0.7) return MASTERY_LABELS[3]; if (mastery >= 0.45) return MASTERY_LABELS[2]; if (mastery > 0) return MASTERY_LABELS[1]; return MASTERY_LABELS[0]; }
function flattenQuestions(modules = []) { return modules.flatMap((module) => (module.questions || []).map((question) => ({ ...question, moduleId: question.moduleId || module.id, moduleTitle: module.title }))); }
function priorityScore(question, now, weakTopics = {}) { const memory = question.memory || {}; const mastery = Number(memory.mastery || 0); const weakBoost = Number(weakTopics[question.moduleId] || 0) * 8; const dueBoost = !memory.nextReviewAt ? 30 : new Date(memory.nextReviewAt) <= now ? 60 : 0; const wrongBoost = Number(memory.wrongCount || 0) * 10; const difficultyBoost = (DIFFICULTY_WEIGHT[question.difficulty] || 1) * 4; return dueBoost + weakBoost + wrongBoost + difficultyBoost + (1 - mastery) * 35; }
function buildPlanMessage({ dueQuestions, dueCards, weak }) { if (dueQuestions > 0) return `${dueQuestions} Fragen sind heute zur Wiederholung fällig.`; if (dueCards > 0) return `${dueCards} Karteikarten sind heute fällig.`; if (weak.length) return `Fokus heute: ${weak.map((item) => item.title).join(' und ')}.`; return 'Heute ist eine adaptive Session mit neuen und gemischten Fragen sinnvoll.'; }
function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
function round(value) { return Math.round(value * 100) / 100; }
