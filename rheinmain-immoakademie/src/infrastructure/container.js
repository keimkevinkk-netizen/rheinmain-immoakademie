import { APP_CONFIG, FEATURE_FLAGS } from '../config/appConfig.js';
import * as syncService from '../services/syncService.js';
import * as aiService from '../services/aiService.js';
import * as telemetry from '../services/telemetry.js';

export const container = Object.freeze({ config: APP_CONFIG, featureFlags: FEATURE_FLAGS, syncService, aiService, telemetry });
export function resolveService(name) {
  if (!container[name]) throw new Error(`Service nicht registriert: ${name}`);
  return container[name];
}
