const listeners = new Map();
export const APP_EVENTS = { DATA_REPAIRED:'data:repaired', SNAPSHOT_CREATED:'snapshot:created', SYNC_STARTED:'sync:started', SYNC_COMPLETED:'sync:completed', SYNC_FAILED:'sync:failed' };
export function on(eventName, handler) { const set = listeners.get(eventName) || new Set(); set.add(handler); listeners.set(eventName, set); return () => set.delete(handler); }
export function emit(eventName, payload = {}) { const set = listeners.get(eventName); if (!set) return; for (const handler of set) { try { handler(payload); } catch (error) { console.warn(`Event handler failed: ${eventName}`, error); } } }
