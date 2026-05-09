export function mergeProgress(local = {}, remote = {}) {
  const answeredQuestions = { ...(remote.answeredQuestions || {}), ...(local.answeredQuestions || {}) };
  const quizHistory = [...(remote.quizHistory || []), ...(local.quizHistory || [])]
    .filter((item, index, arr) => arr.findIndex((x) => x.questionId === item.questionId && x.answeredAt === item.answeredAt) === index)
    .sort((a, b) => new Date(a.answeredAt || 0) - new Date(b.answeredAt || 0))
    .slice(-1000);
  return {
    ...remote,
    ...local,
    xp: Math.max(Number(local.xp || 0), Number(remote.xp || 0)),
    answeredQuestions,
    quizHistory,
    completedModules: Array.from(new Set([...(remote.completedModules || []), ...(local.completedModules || [])])),
    streakDays: Array.from(new Set([...(remote.streakDays || []), ...(local.streakDays || [])])).sort(),
    weakTopics: mergeCounters(remote.weakTopics, local.weakTopics),
    studiedCards: { ...(remote.studiedCards || {}), ...(local.studiedCards || {}) },
    completedSimulations: { ...(remote.completedSimulations || {}), ...(local.completedSimulations || {}) },
    updatedAt: new Date(Math.max(new Date(local.updatedAt || 0), new Date(remote.updatedAt || 0))).toISOString()
  };
}

function mergeCounters(a = {}, b = {}) {
  const out = { ...a };
  for (const [key, value] of Object.entries(b || {})) out[key] = Math.max(Number(out[key] || 0), Number(value || 0));
  return out;
}
