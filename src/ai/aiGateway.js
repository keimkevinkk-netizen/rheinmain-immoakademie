import { APP_CONFIG } from '../config/appConfig.js';
export async function callAiGateway(path, payload) {
  if (!APP_CONFIG.enableAI || !APP_CONFIG.aiEndpoint) throw new Error('KI-Infrastruktur ist vorbereitet, aber aktuell deaktiviert.');
  const response = await fetch(`${APP_CONFIG.aiEndpoint.replace(/\/$/, '')}/${path.replace(/^\//, '')}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error(`KI-Anfrage fehlgeschlagen: ${response.status}`);
  return response.json();
}
