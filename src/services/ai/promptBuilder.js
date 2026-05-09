export const AI_TASKS = {
  simple: 'simple_explanation',
  example: 'practical_example',
  wrong: 'why_wrong',
  tips: 'adaptive_tips',
  roleplay: 'roleplay_feedback',
  recommendations: 'learning_recommendations',
  summary: 'summary',
};

const TASK_INSTRUCTIONS = {
  [AI_TASKS.simple]: 'Erkläre den Sachverhalt einfacher, präzise und ohne Fachchinesisch.',
  [AI_TASKS.example]: 'Gib ein realistisches Praxisbeispiel aus dem Immobilienvertrieb im Rhein-Main-Gebiet.',
  [AI_TASKS.wrong]: 'Erkläre, warum die gewählte Antwort falsch oder riskant ist.',
  [AI_TASKS.tips]: 'Gib adaptive Lerntipps auf Basis von Fehlern, Sicherheit und Antwortzeit.',
  [AI_TASKS.roleplay]: 'Bewerte die Antwort wie ein erfahrener Maklercoach.',
  [AI_TASKS.recommendations]: 'Erstelle eine priorisierte Lernempfehlung.',
  [AI_TASKS.summary]: 'Fasse kurz und prüfungsnah zusammen.',
};

export function buildPrompt({ task, question, selectedAnswer, simulation, freeText, diagnostics, profile } = {}) {
  const instruction = TASK_INSTRUCTIONS[task] || TASK_INSTRUCTIONS[AI_TASKS.summary];
  return {
    system: 'Du bist ein präziser Immobilien-Maklercoach für Quereinsteiger. Antworte praxisnah, knapp, fachlich vorsichtig und ohne erfundene Rechtsberatung.',
    user: [
      `Aufgabe: ${instruction}`,
      profile ? `Nutzerziel: ${profile.goal || 'Immobilienvertrieb lernen'}` : '',
      question ? `Frage: ${question.question}` : '',
      question?.options ? `Optionen: ${question.options.map((item, index) => `${index}: ${item}`).join(' | ')}` : '',
      Number.isInteger(question?.correctIndex) ? `Richtige Option: ${question.correctIndex}` : '',
      selectedAnswer !== undefined && selectedAnswer !== null ? `Gewählte Antwort: ${selectedAnswer}` : '',
      simulation ? `Simulation: ${simulation.title} — ${simulation.situation}` : '',
      freeText ? `Freitext des Nutzers: ${freeText}` : '',
      diagnostics ? `Diagnose: ${JSON.stringify(diagnostics)}` : '',
    ].filter(Boolean).join('\n'),
    meta: { task, createdAt: new Date().toISOString() },
  };
}
