export function buildReusableExplanation({ title, simple, practical, risk, nextAction }) {
  return { title, simple, practical, risk, nextAction, updatedAt: new Date().toISOString() };
}
