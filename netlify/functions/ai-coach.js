import { handleAiCoach } from '../../backend/aiCoach.js';
import { jsonResponse } from '../../backend/response.js';

export async function handler(event) {
  try {
    const body = JSON.parse(event.body || '{}');
    const result = await handleAiCoach({ method: event.httpMethod, body });
    return jsonResponse(200, result);
  } catch (error) {
    return jsonResponse(error.statusCode || 500, { error: error.message || 'AI service error' });
  }
}
