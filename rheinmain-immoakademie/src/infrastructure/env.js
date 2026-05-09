const BOOLEAN_KEYS = ['VITE_ENABLE_AI', 'VITE_ENABLE_CLOUD_SYNC', 'VITE_ENABLE_TELEMETRY'];

export function readEnv(env = import.meta.env ?? {}) {
  const warnings = [];
  for (const key of BOOLEAN_KEYS) {
    const value = env[key];
    if (value !== undefined && !['true', 'false'].includes(String(value))) warnings.push(`${key} sollte "true" oder "false" sein.`);
  }
  const supabaseUrl = env.VITE_SUPABASE_URL || '';
  const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';
  const enableCloudSync = env.VITE_ENABLE_CLOUD_SYNC === 'true';
  if (enableCloudSync && (!supabaseUrl || !supabaseAnonKey)) warnings.push('Cloud-Sync ist aktiviert, aber VITE_SUPABASE_URL oder VITE_SUPABASE_ANON_KEY fehlt.');
  return {
    appVersion: env.VITE_APP_VERSION || '2.4.0',
    syncProvider: env.VITE_SYNC_PROVIDER || 'supabase',
    supabaseUrl,
    supabaseAnonKey,
    aiEndpoint: env.VITE_AI_ENDPOINT || '/api/ai',
    syncEndpoint: env.VITE_SYNC_ENDPOINT || '/api/sync',
    marketEndpoint: env.VITE_MARKET_ENDPOINT || '/api/market',
    enableAI: env.VITE_ENABLE_AI === 'true',
    enableCloudSync,
    enableTelemetry: env.VITE_ENABLE_TELEMETRY === 'true',
    warnings,
  };
}
