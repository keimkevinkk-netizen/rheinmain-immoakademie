const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const SYNC_TABLE = process.env.SUPABASE_SYNC_TABLE || 'sync_events';

function assertSupabaseReady() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    const err = new Error('Supabase ist serverseitig nicht konfiguriert. Setze SUPABASE_URL und SUPABASE_ANON_KEY in Netlify/Vercel.');
    err.statusCode = 503;
    throw err;
  }
}

function safeEntity(value) {
  return String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}

async function supabaseFetch(path, { method = 'GET', token, body, query = '' } = {}) {
  assertSupabaseReady();
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}${query}`, {
    method,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Prefer: method === 'POST' ? 'resolution=merge-duplicates,return=representation' : 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    const err = new Error(`Supabase Sync Fehler: ${response.status} ${text.slice(0, 220)}`);
    err.statusCode = response.status >= 400 && response.status < 500 ? 400 : 502;
    throw err;
  }
  return response.status === 204 ? null : response.json();
}

export async function upsertSyncRecord({ userId, entity, payload, token, deviceId }) {
  const type = safeEntity(entity);
  const recordId = payload?.id || payload?.key || payload?.moduleId || `${type}-${Date.now()}`;
  const operationId = payload?.operationId || `${type}-${recordId}-${payload?.updatedAt || Date.now()}`;
  const existing = await listSyncRecords({ userId, entity: type, token, recordId });
  const remoteRecord = existing?.[0]?.payload || null;
  const row = {
    user_id: userId,
    entity: type,
    record_id: String(recordId),
    operation_id: String(operationId),
    device_id: deviceId || payload?.deviceId || null,
    payload,
    version: Number(payload?.version || 1),
    updated_at: payload?.updatedAt || new Date().toISOString(),
  };
  const result = await supabaseFetch(`${SYNC_TABLE}?on_conflict=user_id,entity,record_id`, { method: 'POST', token, body: row });
  return { ok: true, entity: type, id: recordId, remoteRecord, conflict: Boolean(remoteRecord), savedAt: new Date().toISOString(), result: Array.isArray(result) ? result[0] : result };
}

export async function listSyncRecords({ userId, entity, token, recordId, updatedAfter }) {
  const filters = [`user_id=eq.${encodeURIComponent(userId)}`, `entity=eq.${encodeURIComponent(safeEntity(entity))}`];
  if (recordId) filters.push(`record_id=eq.${encodeURIComponent(String(recordId))}`);
  if (updatedAfter) filters.push(`updated_at=gt.${encodeURIComponent(String(updatedAfter))}`);
  return supabaseFetch(SYNC_TABLE, { token, query: `?select=*&${filters.join('&')}&order=updated_at.asc&limit=500` });
}
