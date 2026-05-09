import { handleAiCoach } from '../../backend/aiCoach.js';
import { readRequestBody, sendNodeJson } from '../../backend/response.js';

export default async function handler(req, res) {
  try {
    const body = await readRequestBody(req);
    const result = await handleAiCoach({ method: req.method, body });
    sendNodeJson(res, 200, result);
  } catch (error) {
    sendNodeJson(res, error.statusCode || 500, { error: error.message || 'AI service error' });
  }
}
