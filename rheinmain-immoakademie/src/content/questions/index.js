export function normalizeQuestion(question, module) {
  return {
    moduleId: question.moduleId || module?.id,
    difficulty: question.difficulty || 'leicht',
    tags: question.tags || module?.tags || [],
    version: question.version || module?.version || '1.0.0',
    ...question,
  };
}
