import { FEATURE_FLAGS } from '../config/appConfig.js';
export function isFeatureEnabled(name) { return Boolean(FEATURE_FLAGS[name]); }
export function listFeatureFlags() { return Object.entries(FEATURE_FLAGS).map(([name, enabled]) => ({ name, enabled })); }
