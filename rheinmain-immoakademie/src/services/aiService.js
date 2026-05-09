import { requestAiCoach } from './ai/aiClient.js';
import { cacheGet, cacheSet } from './db.js';

function normalizePayload(feature, payload = {}) {
  return {
    task: feature || payload.task || 'simple_explanation',
    context: payload.context || payload,
    mock: Boolean(payload.mock),
  };
}

export async function askAiCoach(task, payload = {}) {
  return requestAiCoach({ task, context: payload });
}

export async function callAI(feature, payload = {}) {
  const cacheKey = `ai:${feature}:${JSON.stringify(payload).slice(0, 240)}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return { ...cached, cached: true };

  const result = await requestAiCoach(normalizePayload(feature, payload));
  await cacheSet(cacheKey, result, 1000 * 60 * 60 * 24);
  return result;
}
