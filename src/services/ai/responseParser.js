export function parseAiResponse(raw, fallback = {}) {
  if (!raw) return { text: fallback.text || 'Aktuell ist keine KI-Antwort verfügbar.', bullets: [], quality: 'fallback' };
  if (typeof raw === 'object') return { quality: 'parsed', ...raw };
  const text = String(raw).trim();
  const bullets = text.split('\n').map((line) => line.replace(/^[-*•]\s*/, '').trim()).filter((line) => line.length > 3).slice(0, 6);
  return { text, bullets, quality: 'parsed' };
}
