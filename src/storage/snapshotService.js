import { db, exportAllData } from '../services/db.js';
import { nowIso } from '../utils/date.js';
import { APP_EVENTS, emit } from '../infrastructure/eventBus.js';
export async function createLocalSnapshot(reason = 'manual') { const data = await exportAllData(); const snapshot = { reason, data, createdAt: nowIso() }; await db.snapshots.add(snapshot); await pruneSnapshots(10); emit(APP_EVENTS.SNAPSHOT_CREATED, { reason }); return snapshot; }
export async function listSnapshots() { return db.snapshots.orderBy('createdAt').reverse().toArray(); }
export async function pruneSnapshots(limit = 10) { const all = await db.snapshots.orderBy('createdAt').reverse().toArray(); const overflow = all.slice(limit); if (overflow.length) await db.snapshots.bulkDelete(overflow.map((item) => item.id)); }
