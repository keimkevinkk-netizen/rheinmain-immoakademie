import { handleSyncEntity } from '../../backend/syncHandler.js';
import { readRequestBody, sendNodeJson } from '../../backend/response.js';

export default async function handler(req, res) {
  try {
    const body = req.method === 'GET' ? {} : await readRequestBody(req);
    const entity = req.query?.entity || req.url?.split('?')[0]?.split('/').filter(Boolean).pop();
    const result = await handleSyncEntity({ method: req.method, headers: req.headers, entity, body, query: req.query || {} });
    sendNodeJson(res, 200, result);
  } catch (error) {
    sendNodeJson(res, error.statusCode || 500, { error: error.message || 'Sync service error' });
  }
}
