const MAX_STRING_LENGTH = 12000;
const MAX_PAYLOAD_LENGTH = 250000;

export function requirePost(method) {
  if (String(method || '').toUpperCase() !== 'POST') {
    const err = new Error('Nur POST ist erlaubt.');
    err.statusCode = 405;
    throw err;
  }
}


export function requireGetOrPost(method) {
  const normalized = String(method || '').toUpperCase();
  if (!['GET', 'POST'].includes(normalized)) {
    const err = new Error('Nur GET oder POST ist erlaubt.');
    err.statusCode = 405;
    throw err;
  }
}

export function assertBodySize(body) {
  const size = Buffer.byteLength(JSON.stringify(body || {}), 'utf8');
  if (size > MAX_PAYLOAD_LENGTH) {
    const err = new Error('Payload zu groß.');
    err.statusCode = 413;
    throw err;
  }
}

export function sanitizeText(value, fallback = '') {
  return String(value ?? fallback).slice(0, MAX_STRING_LENGTH).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
}

export function requireAuth(headers = {}) {
  const auth = headers.authorization || headers.Authorization || '';
  const token = String(auth).replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    const err = new Error('Keine gültige Session für Cloud-Sync.');
    err.statusCode = 401;
    throw err;
  }
  return token;
}
