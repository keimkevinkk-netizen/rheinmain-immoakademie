import { APP_CONFIG } from '../config/appConfig.js';
import { canUseCloud, getSession } from './authService.js';

export async function pushEntity(entity, payload) {
  const session = await getSession();
  if (!canUseCloud(session)) return { skipped: true, reason: 'cloud-disabled-guest-or-offline-auth' };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), APP_CONFIG.sync.requestTimeoutMs);
  try {
    const response = await fetch(`${APP_CONFIG.syncEndpoint}/${encodeURIComponent(entity)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
      body: JSON.stringify({ userId: session.user.id, payload, deviceId: localStorage.getItem('rmia-device-id') }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Cloud-Sync fehlgeschlagen: ${response.status} ${errorText.slice(0, 160)}`);
    }
    return await response.json();
  } finally { clearTimeout(timer); }
}
