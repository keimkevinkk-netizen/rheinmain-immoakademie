export const todayKey = () => new Date().toISOString().slice(0, 10);
export const nowIso = () => new Date().toISOString();
export function daysBetween(a, b) { return Math.floor((new Date(b) - new Date(a)) / 86400000); }
