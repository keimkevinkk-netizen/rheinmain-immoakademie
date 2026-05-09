import Dexie from 'dexie';
import { APP_CONFIG } from '../config/appConfig.js';
import { buildSeedContent } from '../content/seedContent.js';
import { nowIso, todayKey } from '../utils/date.js';
import { repairProfile, repairProgress, isUsableContent } from '../storage/dataIntegrity.js';
import { APP_EVENTS, emit } from '../infrastructure/eventBus.js';

export const DEFAULT_PROFILE = {
  id: 'local-user', role: 'admin', name: 'Kevin', goal: 'Immobilienvertrieb Rhein-Main', dailyGoalMinutes: 30,
  knowledgeLevel: 'einsteiger', onboardingDone: false, createdAt: nowIso(), updatedAt: nowIso()
};
export const DEFAULT_PROGRESS = {
  id: 'progress', xp: 0, level: 1, answeredQuestions: {}, questionMemory: {}, quizHistory: [], completedModules: [], studiedCards: {},
  completedSimulations: {}, weakTopics: {}, learningTime: [], streakDays: [], weeklyGoals: {}, milestones: [], xpHistory: [], correctStreak: 0,
  lastBackupAt: null, appVersion: APP_CONFIG.version, contentVersion: APP_CONFIG.contentVersion, updatedAt: nowIso()
};

export const db = new Dexie('rheinmain-immoakademie-db');
db.version(1).stores({
  meta: '&key', profile: '&id, updatedAt', progress: '&id, updatedAt', content: '&id, version, updatedAt',
  queue: '++id, entity, status, updatedAt, retryCount', cache: '&key, updatedAt, expiresAt', telemetry: '++id, type, createdAt'
});

db.version(2).stores({
  meta: '&key', profile: '&id, updatedAt', progress: '&id, updatedAt', content: '&id, version, updatedAt',
  queue: '++id, entity, status, priority, nextAttemptAt, updatedAt, retryCount', cache: '&key, updatedAt, expiresAt',
  telemetry: '++id, type, createdAt', snapshots: '++id, reason, createdAt'
});

db.version(3).stores({
  meta: '&key', profile: '&id, updatedAt', progress: '&id, updatedAt', content: '&id, version, updatedAt',
  queue: '++id, entity, status, priority, nextAttemptAt, updatedAt, retryCount, operationId', cache: '&key, updatedAt, expiresAt',
  telemetry: '++id, type, createdAt', snapshots: '++id, reason, createdAt', conflicts: '++id, entity, status, createdAt', devices: '&id, lastSeenAt'
});

db.version(4).stores({
  meta: '&key', profile: '&id, updatedAt', progress: '&id, updatedAt', content: '&id, version, updatedAt',
  sessions: '&id, type, status, startedAt, updatedAt', xp: '++id, event, amount, createdAt', learningProgress: '&id, moduleId, topicId, updatedAt',
  aiResponses: '++id, task, status, createdAt, updatedAt', roleplays: '++id, scenarioId, status, createdAt, updatedAt',
  recommendations: '++id, type, priority, createdAt', analyses: '++id, type, createdAt', settings: '&id, updatedAt',
  queue: '++id, entity, status, priority, nextAttemptAt, updatedAt, retryCount, operationId', cache: '&key, updatedAt, expiresAt',
  telemetry: '++id, type, createdAt', snapshots: '++id, reason, createdAt', conflicts: '++id, entity, status, createdAt', devices: '&id, lastSeenAt'
});



db.version(5).stores({
  meta: '&key', profile: '&id, updatedAt', progress: '&id, updatedAt', content: '&id, version, updatedAt',
  sessions: '&id, type, status, startedAt, updatedAt', xp: '++id, event, amount, createdAt', learningProgress: '&id, moduleId, topicId, updatedAt',
  questionMemory: '&id, moduleId, nextReviewAt, updatedAt', examResults: '&id, status, createdAt, updatedAt',
  aiResponses: '++id, task, status, createdAt, updatedAt', roleplays: '++id, scenarioId, status, createdAt, updatedAt', simulations: '&id, scenarioId, status, createdAt, updatedAt',
  recommendations: '++id, type, priority, createdAt', analyses: '++id, type, createdAt', settings: '&id, updatedAt', achievements: '&id, unlockedAt, updatedAt', learningPaths: '&id, status, updatedAt', skillProgress: '&id, skillId, updatedAt',
  queue: '++id, entity, status, priority, nextAttemptAt, updatedAt, retryCount, operationId', cache: '&key, updatedAt, expiresAt',
  telemetry: '++id, type, createdAt', snapshots: '++id, reason, createdAt', conflicts: '++id, entity, status, createdAt', devices: '&id, lastSeenAt'
});

export async function initDatabase() {
  await migrateLegacyLocalStorage();
  const previousSchema = await db.meta.get('schemaVersion');
  const shouldSnapshot = previousSchema?.value && previousSchema.value !== APP_CONFIG.schemaVersion;
  const profile = repairProfile(await db.profile.get('local-user'));
  await db.profile.put(profile);
  await db.settings.put({ id: 'local-settings', theme: 'premium', coachMode: 'balanced', updatedAt: nowIso() }).catch(() => null);
  const progress = repairProgress(await db.progress.get('progress'));
  await db.progress.put(progress);
  const content = await db.content.get('active');
  if (!isUsableContent(content)) await db.content.put({ id: 'active', ...buildSeedContent(), updatedAt: nowIso() });
  await db.devices.put({ id: getDeviceId(), platform: navigator.userAgent, lastSeenAt: nowIso() });
  await db.meta.put({ key: 'schemaVersion', value: APP_CONFIG.schemaVersion, previousValue: previousSchema?.value || null, updatedAt: nowIso() });
  if (shouldSnapshot) await db.snapshots.add({ reason: 'schema-migration', data: { profile, progress, content: await db.content.get('active') }, createdAt: nowIso() });
  emit(APP_EVENTS.DATA_REPAIRED, { schemaVersion: APP_CONFIG.schemaVersion });
}

export async function getProfile() { return repairProfile(await db.profile.get('local-user')); }
export async function saveProfile(patch) {
  const current = await getProfile(); const next = { ...current, ...patch, updatedAt: nowIso() };
  await db.profile.put(next); await enqueue('profile', next); return next;
}
export async function getProgress() { return repairProgress(await db.progress.get('progress')); }
export async function saveProgress(patch, queue = true) {
  const current = await getProgress();
  const next = { ...current, ...patch, id: 'progress', updatedAt: nowIso(), streakDays: Array.from(new Set([...(patch.streakDays || current.streakDays || []), todayKey()])) };
  await db.progress.put(next); if (queue) await enqueue('progress', next); return next;
}
export async function getContent() { return await db.content.get('active'); }
export async function saveContent(content) { const next = { ...content, id: 'active', updatedAt: nowIso() }; await db.content.put(next); await enqueue('content', next); return next; }
export async function enqueue(entity, payload, priority = 5, operation = 'upsert') { return db.queue.add({ entity, payload, priority, operation, operationId: crypto.randomUUID?.() || `${entity}-${Date.now()}-${Math.random()}`, status: 'pending', retryCount: 0, nextAttemptAt: Date.now(), updatedAt: nowIso() }); }
export async function cacheSet(key, value, ttlMs = 86400000) { await db.cache.put({ key, value, updatedAt: nowIso(), expiresAt: Date.now() + ttlMs }); }
export async function cacheGet(key) { const item = await db.cache.get(key); if (!item) return null; if (item.expiresAt && item.expiresAt < Date.now()) { await db.cache.delete(key); return null; } return item.value; }
export async function exportAllData() { return { exportedAt: nowIso(), schemaVersion: APP_CONFIG.schemaVersion, profile: await getProfile(), progress: await getProgress(), content: await getContent(), queue: await db.queue.toArray(), cache: await db.cache.toArray(), devices: await db.devices.toArray(), conflicts: await db.conflicts.toArray() }; }
export async function importBackup(data) {
  if (!data || typeof data !== 'object') throw new Error('Ungültige Backup-Datei.');
  if (data.profile) await db.profile.put(repairProfile({ ...data.profile, updatedAt: nowIso() }));
  if (data.progress) await db.progress.put(repairProgress({ ...data.progress, updatedAt: nowIso() }));
  if (data.content && isUsableContent(data.content)) await db.content.put({ ...data.content, id: 'active', updatedAt: nowIso() });
}
export async function wipeLocalData() { await db.delete(); location.reload(); }

function getDeviceId() {
  const key = 'rmia-device-id';
  let id = localStorage.getItem(key);
  if (!id) { id = crypto.randomUUID?.() || `device-${Date.now()}`; localStorage.setItem(key, id); }
  return id;
}


async function migrateLegacyLocalStorage() {
  const marker = 'rmia-localstorage-migrated-v5';
  if (localStorage.getItem(marker)) return;
  const candidates = ['rheinmain-progress', 'immo-progress', 'progress', 'rmia-progress'];
  for (const key of candidates) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const repaired = repairProgress({ ...DEFAULT_PROGRESS, ...parsed, id: 'progress', updatedAt: nowIso() });
        await db.progress.put(repaired);
        await db.snapshots.add({ reason: `legacy-localStorage-${key}`, data: repaired, createdAt: nowIso() }).catch(() => null);
      }
    } catch (error) {
      await db.telemetry.add({ type: 'legacy_migration_error', payload: { key, error: error.message }, createdAt: nowIso() }).catch(() => null);
    }
  }
  localStorage.setItem(marker, 'true');
}

export async function saveLearningSession(session) {
  const next = { id: session.id || crypto.randomUUID?.() || `session-${Date.now()}`, ...session, updatedAt: nowIso() };
  await db.sessions.put(next);
  await enqueue('session', next, 4);
  return next;
}

export async function saveAnalysis(type, payload) {
  const record = { type, payload, createdAt: nowIso() };
  await db.analyses.add(record);
  return record;
}

export async function saveRecommendation(type, priority, payload) {
  const record = { type, priority, payload, createdAt: nowIso() };
  await db.recommendations.add(record);
  return record;
}
