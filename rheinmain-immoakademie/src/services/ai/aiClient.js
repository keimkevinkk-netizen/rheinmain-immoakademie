import { cacheGet, cacheSet, db } from '../db.js';
import { APP_CONFIG } from '../../config/appConfig.js';
import { buildPrompt } from './promptBuilder.js';
import { parseAiResponse } from './responseParser.js';
import { moderateAiRequest } from './moderation.js';

const RATE_LIMIT = { maxPerMinute: 12, timestamps: [] };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function hashPayload(payload) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload)))).slice(0, 120);
}

function checkRateLimit() {
  const now = Date.now();
  RATE_LIMIT.timestamps = RATE_LIMIT.timestamps.filter((value) => now - value < 60000);
  if (RATE_LIMIT.timestamps.length >= RATE_LIMIT.maxPerMinute) throw new Error('KI-Limit erreicht. Bitte kurz später erneut versuchen.');
  RATE_LIMIT.timestamps.push(now);
}

function offlineFallback(task, context = {}) {
  const q = context.question;
  if (task === 'why_wrong') return { text: q?.explanation || 'Prüfe zuerst, welche Antwort fachlich den Prozess am saubersten absichert.', bullets: ['Fachliche Logik prüfen', 'Kundensicht einordnen', 'Risiko vermeiden'], quality: 'offline-fallback' };
  if (task === 'practical_example') return { text: 'Praxisbeispiel: Ein Eigentümer will einen schnellen Preis. Professionell ist, Vergleichsdaten, Zustand und Nachfrage zu prüfen, statt sofort eine Wunschzahl zu bestätigen.', bullets: ['Situation klären', 'Daten nutzen', 'nächsten Schritt anbieten'], quality: 'offline-fallback' };
  return { text: q?.explanation || 'Offline-Hilfe: Nutze Erklärung, Praxisbezug und nächste Wiederholung, bis die Logik sitzt.', bullets: ['Einfach erklären', 'Praxisbezug suchen', 'später wiederholen'], quality: 'offline-fallback' };
}

export async function requestAiCoach({ task, context = {}, mock = false } = {}) {
  const prompt = buildPrompt({ task, ...context });
  const moderation = moderateAiRequest(prompt);
  if (!moderation.allowed) throw new Error(moderation.reason);
  const key = `ai:${task}:${hashPayload(prompt)}`;
  const cached = await cacheGet(key);
  if (cached) return { ...cached, cacheHit: true };
  checkRateLimit();
  await db.aiResponses.add({ task, prompt, status: 'queued', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }).catch(() => null);

  if (mock || !APP_CONFIG.enableAI || !navigator.onLine) {
    const fallback = offlineFallback(task, context);
    await cacheSet(key, fallback, 1000 * 60 * 60 * 24 * 7);
    return fallback;
  }

  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(`${APP_CONFIG.aiEndpoint}/coach`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, task }) });
      if (!response.ok) throw new Error(`KI-Service nicht verfügbar (${response.status}).`);
      const parsed = parseAiResponse(await response.json(), offlineFallback(task, context));
      await cacheSet(key, parsed, 1000 * 60 * 60 * 24 * 14);
      await db.aiResponses.add({ task, prompt, response: parsed, status: 'done', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }).catch(() => null);
      return parsed;
    } catch (error) {
      lastError = error;
      await wait(300 * 2 ** attempt);
    }
  }
  const fallback = offlineFallback(task, context);
  await db.aiResponses.add({ task, prompt, response: fallback, status: 'fallback', error: lastError?.message, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }).catch(() => null);
  return fallback;
}
