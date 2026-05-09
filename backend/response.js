export function jsonResponse(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

export async function readRequestBody(reqOrEvent) {
  if (reqOrEvent?.body && typeof reqOrEvent.body === 'string') {
    return JSON.parse(reqOrEvent.body || '{}');
  }
  if (reqOrEvent?.body && typeof reqOrEvent.body === 'object') return reqOrEvent.body;
  const chunks = [];
  for await (const chunk of reqOrEvent) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8') || '{}';
  return JSON.parse(raw);
}

export function sendNodeJson(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
