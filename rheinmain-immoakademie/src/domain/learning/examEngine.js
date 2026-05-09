export const EXAM_CONFIGS = {
  ihk: { id: 'ihk', title: 'IHK-Simulation', questionCount: 20, durationMinutes: 30, passPercent: 70 },
  quick: { id: 'quick', title: 'Kurzprüfung', questionCount: 10, durationMinutes: 12, passPercent: 70 },
};

export function flattenExamQuestions(modules = []) {
  return modules.flatMap((module) => (module.questions || []).map((question) => ({ ...question, moduleId: question.moduleId || module.id, moduleTitle: module.title })));
}

export function buildExamSession(modules = [], progress = {}, config = EXAM_CONFIGS.quick) {
  const questions = flattenExamQuestions(modules);
  const weakTopics = progress.weakTopics || {};
  const weighted = questions.map((question) => {
    const memory = progress.questionMemory?.[question.id] || {};
    const difficultyWeight = question.difficulty === 'schwer' ? 8 : question.difficulty === 'mittel' ? 5 : 2;
    const weakWeight = Number(weakTopics[question.moduleId] || 0) * 3;
    const masteryGap = Math.round((1 - Number(memory.mastery || 0)) * 10);
    return { ...question, examWeight: difficultyWeight + weakWeight + masteryGap };
  });
  return weighted.sort((a, b) => b.examWeight - a.examWeight || a.id.localeCompare(b.id)).slice(0, config.questionCount);
}

export function evaluateExam(questions = [], answers = {}, startedAt = Date.now(), finishedAt = Date.now(), config = EXAM_CONFIGS.quick) {
  const rows = questions.map((question) => {
    const selectedIndex = answers[question.id];
    const correct = selectedIndex === question.correctIndex;
    return { questionId: question.id, moduleId: question.moduleId, moduleTitle: question.moduleTitle, difficulty: question.difficulty, question: question.question, selectedIndex, correctIndex: question.correctIndex, correct, explanation: question.explanation };
  });
  const correctCount = rows.filter((row) => row.correct).length;
  const total = questions.length || 1;
  const percent = Math.round((correctCount / total) * 100);
  const weakModules = Object.values(rows.reduce((acc, row) => {
    if (!row.correct) acc[row.moduleId] = { moduleId: row.moduleId, title: row.moduleTitle, mistakes: (acc[row.moduleId]?.mistakes || 0) + 1 };
    return acc;
  }, {})).sort((a, b) => b.mistakes - a.mistakes);
  return { id: crypto.randomUUID?.() || `exam-${Date.now()}`, configId: config.id, title: config.title, correctCount, totalQuestions: questions.length, percent, passed: percent >= config.passPercent, passPercent: config.passPercent, weakModules, rows, startedAt: new Date(startedAt).toISOString(), finishedAt: new Date(finishedAt).toISOString(), durationSeconds: Math.max(0, Math.round((finishedAt - startedAt) / 1000)) };
}

export function formatExamTime(seconds = 0) {
  const safe = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(safe / 60).toString().padStart(2, '0');
  const rest = Math.floor(safe % 60).toString().padStart(2, '0');
  return `${minutes}:${rest}`;
}
