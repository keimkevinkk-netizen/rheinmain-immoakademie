import { db } from '../services/db.js';
import { isUsableContent, repairProgress, repairProfile } from './dataIntegrity.js';
import { nowIso } from '../utils/date.js';

export async function runStorageHealthCheck() {
  const [profile, progress, content, queue, snapshots, telemetry] = await Promise.all([
    db.profile.get('local-user'), db.progress.get('progress'), db.content.get('active'), db.queue.count(), db.snapshots.count(), db.telemetry.count()
  ]);
  const issues = [];
  if (!profile) issues.push('Profil fehlt');
  if (!progress) issues.push('Fortschritt fehlt');
  if (!isUsableContent(content)) issues.push('Lerninhalte fehlen oder sind beschädigt');
  return { checkedAt: nowIso(), ok: issues.length === 0, issues, counts: { queue, snapshots, telemetry }, profile: repairProfile(profile), progress: repairProgress(progress) };
}
