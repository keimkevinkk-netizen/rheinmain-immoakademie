import { calculateLearningInsights } from '../domain/learning/learningEngine.js';
export function selectLearningInsights(state) { return calculateLearningInsights(state.progress, state.content?.modules || []); }
