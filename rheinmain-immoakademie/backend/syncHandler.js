import { assertBodySize, requireAuth, requireGetOrPost, sanitizeText } from './validation.js';
import { listSyncRecords, upsertSyncRecord } from './syncStore.js';

const ALLOWED_ENTITIES = new Set([
  'profile', 'progress', 'content', 'session', 'sessions', 'xp', 'questionMemory', 'examResults',
  'simulation', 'simulations', 'settings', 'achievements', 'learningPaths', 'skillProgress',
  'analytics', 'aiResponses', 'recommendations', 'roleplays'
]);

function normalizeEntity(entity) {
  const safeEntity = sanitizeText(entity, '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeEntity) {
    const err = new Error('Sync-Entity fehlt.');
    err.statusCode = 400;
    throw err;
  }
  if (!ALLOWED_ENTITIES.has(safeEntity)) {
    const err = new Error(`Sync-Entity nicht erlaubt: ${safeEntity}`);
    err.statusCode = 400;
    throw err;
  }
  return safeEntity;
}

export async function handleSyncEntity({ method = 'POST', headers = {}, entity = '', body = {}, query = {} }) {
  requireGetOrPost(method);
  assertBodySize(body);
  const token = requireAuth(headers);
  const safeEntity = normalizeEntity(entity);
  const userId = sanitizeText(body.userId || query.userId || '', '');
  if (!userId) {
    const err = new Error('userId fehlt.');
    err.statusCode = 400;
    throw err;
  }

  if (String(method).toUpperCase() === 'GET' || body.mode === 'pull') {
    const records = await listSyncRecords({ userId, entity: safeEntity, token, updatedAfter: query.updatedAfter || body.updatedAfter });
    return { ok: true, mode: 'pull', entity: safeEntity, records, pulledAt: new Date().toISOString() };
  }

  const payload = body.payload;
  if (!payload || typeof payload !== 'object') {
    const err = new Error('Sync-Payload fehlt.');
    err.statusCode = 400;
    throw err;
  }
  return upsertSyncRecord({ userId, entity: safeEntity, payload, token, deviceId: sanitizeText(body.deviceId, '') });
}
