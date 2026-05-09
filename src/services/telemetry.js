import { APP_CONFIG } from '../config/appConfig.js';
import { db } from './db.js';
import { nowIso } from '../utils/date.js';
export async function track(type, payload = {}) {
  const event = { type, payload, createdAt: nowIso(), anonymous: true };
  await db.telemetry.add(event);
  const count = await db.telemetry.count();
  if (count > APP_CONFIG.quality.maxTelemetryEvents) {
    const old = await db.telemetry.orderBy('createdAt').limit(count - APP_CONFIG.quality.maxTelemetryEvents).toArray();
    await db.telemetry.bulkDelete(old.map((item) => item.id));
  }
  if (APP_CONFIG.enableTelemetry && navigator.onLine) {
    fetch('/api/telemetry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(event) }).catch(() => {});
  }
}
