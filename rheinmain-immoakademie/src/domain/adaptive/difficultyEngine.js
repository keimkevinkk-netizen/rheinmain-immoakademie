const DIFFICULTY_ORDER = ['leicht', 'mittel', 'schwer'];

export function analyzeAdaptiveDifficulty(progress = {}, modules = []) {
  const history = progress.quizHistory || [];
  const recent = history.slice(-25);
  const byModule = new Map();
  for (const item of recent) {
    const current = byModule.get(item.moduleId) || { moduleId: item.moduleId, total: 0, correct: 0, slow: 0, guessed: 0, falseConfidence: 0 };
    current.total += 1;
    current.correct += item.correct ? 1 : 0;
    current.slow += Number(item.responseTimeMs || 0) > 25000 ? 1 : 0;
    current.guessed += item.confidence === 'low' && Number(item.responseTimeMs || 0) < 6000 ? 1 : 0;
    current.falseConfidence += item.confidence === 'high' && !item.correct ? 1 : 0;
    byModule.set(item.moduleId, current);
  }

  const moduleRisks = [...byModule.values()].map((item) => {
    const accuracy = item.total ? Math.round((item.correct / item.total) * 100) : 0;
    const module = modules.find((entry) => entry.id === item.moduleId);
    const riskScore = (100 - accuracy) + item.slow * 8 + item.guessed * 12 + item.falseConfidence * 20 + Number(progress.weakTopics?.[item.moduleId] || 0) * 6;
    return { ...item, title: module?.title || item.moduleId, accuracy, riskScore };
  }).sort((a, b) => b.riskScore - a.riskScore);

  const recentAccuracy = recent.length ? Math.round((recent.filter((item) => item.correct).length / recent.length) * 100) : 0;
  const falseConfidence = recent.filter((item) => item.confidence === 'high' && !item.correct).length;
  const guessed = recent.filter((item) => item.confidence === 'low' && Number(item.responseTimeMs || 0) < 6000).length;
  const slow = recent.filter((item) => Number(item.responseTimeMs || 0) > 25000).length;
  const riskLevel = falseConfidence >= 3 || recentAccuracy < 55 ? 'hoch' : moduleRisks[0]?.riskScore > 55 || recentAccuracy < 75 ? 'mittel' : 'niedrig';

  return {
    recentAccuracy,
    falseConfidence,
    guessed,
    slow,
    riskLevel,
    moduleRisks,
    suggestedMode: riskLevel === 'hoch' ? 'weakness' : falseConfidence ? 'review' : 'adaptive',
    suggestedDifficulty: suggestDifficulty(recentAccuracy, falseConfidence),
  };
}

export function chooseNextDifficulty(current = 'mittel', diagnostics = {}) {
  const index = DIFFICULTY_ORDER.indexOf(current);
  if (diagnostics.riskLevel === 'hoch' || diagnostics.falseConfidence >= 2) return DIFFICULTY_ORDER[Math.max(0, index - 1)] || 'leicht';
  if ((diagnostics.recentAccuracy || 0) >= 85 && diagnostics.slow < 3) return DIFFICULTY_ORDER[Math.min(DIFFICULTY_ORDER.length - 1, index + 1)] || 'schwer';
  return current;
}

function suggestDifficulty(accuracy, falseConfidence) {
  if (falseConfidence >= 2 || accuracy < 60) return 'leicht';
  if (accuracy >= 85) return 'schwer';
  return 'mittel';
}
