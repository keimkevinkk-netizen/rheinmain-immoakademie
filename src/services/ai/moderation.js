const BLOCKED_PATTERNS = [/api[-_ ]?key/i, /passwort/i, /steuerhinterziehung/i, /betrug/i];
export function moderateAiRequest(payload = {}) {
  const text = JSON.stringify(payload).slice(0, 12000);
  const hit = BLOCKED_PATTERNS.find((pattern) => pattern.test(text));
  if (hit) return { allowed: false, reason: 'Die Anfrage enthält sensible oder riskante Inhalte und wurde lokal blockiert.' };
  return { allowed: true };
}
