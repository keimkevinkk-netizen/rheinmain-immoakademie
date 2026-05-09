import { handleSyncEntity } from '../../backend/syncHandler.js';
import { jsonResponse } from '../../backend/response.js';

function extractEntity(event) {
  const parts = event.path.split('/').filter(Boolean);
  const last = parts[parts.length - 1];
  return last === 'sync-entity' ? event.queryStringParameters?.entity : last;
}

export async function handler(event) {
  try {
    const body = event.httpMethod === 'GET' ? {} : JSON.parse(event.body || '{}');
    const result = await handleSyncEntity({
      method: event.httpMethod,
      headers: event.headers,
      entity: extractEntity(event),
      body,
      query: event.queryStringParameters || {},
    });
    return jsonResponse(200, result);
  } catch (error) {
    return jsonResponse(error.statusCode || 500, { error: error.message || 'Sync service error' });
  }
}
