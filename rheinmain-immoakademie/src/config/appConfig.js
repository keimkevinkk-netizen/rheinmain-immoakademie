import { readEnv } from '../infrastructure/env.js';
const env = readEnv();
export const APP_CONFIG = {
  name: 'RheinMain ImmoAkademie',
  version: env.appVersion,
  contentVersion: '2026.05.enterprise-fix1',
  schemaVersion: 5,
  syncProvider: env.syncProvider,
  supabaseUrl: env.supabaseUrl,
  supabaseAnonKey: env.supabaseAnonKey,
  aiEndpoint: env.aiEndpoint,
  syncEndpoint: env.syncEndpoint,
  marketEndpoint: env.marketEndpoint,
  enableAI: env.enableAI,
  enableCloudSync: env.enableCloudSync,
  enableTelemetry: env.enableTelemetry,
  envWarnings: env.warnings,
  sync: { maxRetries: 5, baseDelayMs: 1500, batchSize: 20, requestTimeoutMs: 10000, staleAfterMs: 300000 },
  security: { localEncryptionPrepared: true, secretsInFrontendAllowed: false },
  quality: { maxTelemetryEvents: 1000, maxSnapshots: 10 }
};
export const FEATURE_FLAGS = { aiCoach: APP_CONFIG.enableAI, cloudSync: APP_CONFIG.enableCloudSync, telemetry: APP_CONFIG.enableTelemetry, adminMode: true, imports: true, marketDashboard: true, betaSwipeNavigation: true, localSnapshots: true, recoveryCenter: true };
export const USER_ROLES = { USER: 'user', ADMIN: 'admin', COACH: 'coach' };
