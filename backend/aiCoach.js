import { assertBodySize, requirePost, sanitizeText } from './validation.js';

function fallbackCoach({ task, prompt }) {
  const label = {
    simple_explanation: 'Einfache Erklärung',
    practical_example: 'Praxisbeispiel',
    why_wrong: 'Warum das falsch ist',
    adaptive_tip: 'Adaptiver Tipp',
    roleplay_feedback: 'Rollenspiel-Feedback',
    recommendation: 'Lernempfehlung',
    summary: 'Zusammenfassung',
  }[task] || 'KI-Coach';

  return {
    text: `${label}: Prüfe die Situation aus Maklerperspektive: Was ist fachlich korrekt, was baut Vertrauen auf und welcher nächste Schritt bringt den Kunden sauber weiter?`,
    bullets: [
      'Fachliche Kernlogik erkennen',
      'Risiko oder Missverständnis benennen',
      'Praxisnahen nächsten Schritt ableiten',
    ],
    quality: process.env.OPENAI_API_KEY ? 'server-fallback' : 'server-mock-no-api-key',
    meta: { task, promptLength: prompt.length },
  };
}

function extractOpenAiText(data) {
  if (typeof data?.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  const parts = [];
  for (const item of data?.output || []) {
    for (const content of item?.content || []) {
      if (content?.type === 'output_text' && content?.text) parts.push(content.text);
      if (content?.type === 'text' && content?.text) parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

function normalizeCoachText(text, task) {
  const clean = sanitizeText(text, '');
  const lines = clean.split('\n').map((line) => line.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
  return {
    text: lines[0] || clean || 'Der KI-Coach konnte keine verwertbare Antwort erzeugen.',
    bullets: lines.slice(1, 5),
    quality: 'ai-generated',
    meta: { task },
  };
}

export async function handleAiCoach({ method = 'POST', body = {} }) {
  requirePost(method);
  assertBodySize(body);

  const task = sanitizeText(body.task, 'simple_explanation');
  const prompt = sanitizeText(body.prompt, '');
  if (!prompt) {
    const err = new Error('Prompt fehlt.');
    err.statusCode = 400;
    throw err;
  }

  if (!process.env.OPENAI_API_KEY) return fallbackCoach({ task, prompt });

  const response = await fetch(process.env.OPENAI_API_URL || 'https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      input: [
        {
          role: 'system',
          content: 'Du bist ein präziser Lerncoach für angehende Immobilienmakler in Deutschland. Antworte kurz, praxisnah, fachlich sauber und ohne Floskeln.',
        },
        { role: 'user', content: prompt },
      ],
      max_output_tokens: Number(process.env.OPENAI_MAX_OUTPUT_TOKENS || 550),
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const err = new Error(`KI-Anbieter nicht verfügbar: ${response.status} ${errText.slice(0, 180)}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await response.json();
  return normalizeCoachText(extractOpenAiText(data), task);
}
