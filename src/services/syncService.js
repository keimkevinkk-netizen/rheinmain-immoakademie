import { APP_CONFIG } from '../config/appConfig.js';
import { pushEntity } from './cloudAdapter.js';
import { APP_EVENTS, emit } from '../infrastructure/eventBus.js';
import { db } from './db.js';
import { nowIso } from '../utils/date.js';
import { mergeProgress } from '../sync/conflictResolution.js';

export function resolveByUpdatedAt(localRecord, remoteRecord) {
  if (!remoteRecord) return { winner: localRecord, source: 'local' };
  if (!localRecord) return { winner: remoteRecord, source: 'remote' };
  return new Date(localRecord.updatedAt || 0) >= new Date(remoteRecord.updatedAt || 0) ? { winner: localRecord, source: 'local' } : { winner: remoteRecord, source: 'remote' };
}
function getRetryDelayMs(retryCount = 0) { const jitter = Math.floor(Math.random() * 350); return Math.min(60000, APP_CONFIG.sync.baseDelayMs * 2 ** retryCount + jitter); }
export async function recordConflict(entity, localRecord, remoteRecord, strategy = 'manual-review') {
  const merged = entity === 'progress' ? mergeProgress(localRecord, remoteRecord) : resolveByUpdatedAt(localRecord, remoteRecord).winner;
  const conflict = { entity, localRecord, remoteRecord, merged, strategy, status: 'resolved', createdAt: nowIso(), updatedAt: nowIso() };
  await db.conflicts.add(conflict);
  return merged;
}

async function pushToCloud(item) {
  return pushEntity(item.entity, item.payload);
}

export async function processSyncQueue() {
  emit(APP_EVENTS.SYNC_STARTED);
  const now = Date.now();
  const pending = (await db.queue.where('status').anyOf('pending', 'error').toArray()).filter((item) => (item.nextAttemptAt || 0) <= now && (item.retryCount || 0) <= APP_CONFIG.sync.maxRetries).sort((a,b)=>(a.priority||5)-(b.priority||5)||new Date(a.updatedAt||0)-new Date(b.updatedAt||0)).slice(0, APP_CONFIG.sync.batchSize);
  const results = [];
  for (const item of pending) {
    try { await db.queue.update(item.id, { status:'syncing', updatedAt:nowIso() }); const response = await pushToCloud(item); if (response?.remoteRecord) await recordConflict(item.entity, item.payload, response.remoteRecord, 'merge'); await db.queue.update(item.id, { status: response?.skipped ? 'local-only' : 'synced', updatedAt:nowIso(), syncedAt: response?.skipped ? null : nowIso() }); results.push({ id:item.id, status: response?.skipped ? 'local-only' : 'synced' }); }
    catch (error) { const retryCount = (item.retryCount || 0) + 1; const terminal = retryCount > APP_CONFIG.sync.maxRetries; await db.queue.update(item.id, { status: terminal ? 'failed' : 'error', retryCount, nextAttemptAt: Date.now() + getRetryDelayMs(retryCount), lastError:error.message, updatedAt:nowIso() }); emit(APP_EVENTS.SYNC_FAILED, { id:item.id, error:error.message }); results.push({ id:item.id, status:terminal?'failed':'error', error:error.message }); }
  }
  emit(APP_EVENTS.SYNC_COMPLETED, { count: results.length }); return results;
}
export async function getSyncSummary() { const all = await db.queue.toArray(); const conflicts = await db.conflicts.count(); return { pending: all.filter((x)=>x.status==='pending').length, syncing: all.filter((x)=>x.status==='syncing').length, synced: all.filter((x)=>x.status==='synced').length, errors: all.filter((x)=>x.status==='error').length, failed: all.filter((x)=>x.status==='failed').length, localOnly: all.filter((x)=>x.status==='local-only').length, conflicts, lastSyncedAt: (all.map(x=>x.syncedAt).filter(Boolean).sort().slice(-1)[0]) || null }; }
