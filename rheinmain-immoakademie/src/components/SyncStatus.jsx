import { useEffect, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { getSyncSummary, processSyncQueue } from '../services/syncService.js';
export function SyncStatus() {
  const online = useOnlineStatus(); const [summary, setSummary] = useState({ pending: 0, errors: 0, synced: 0, localOnly: 0 });
  useEffect(() => { let alive = true; async function run() { if (online) await processSyncQueue(); const s = await getSyncSummary(); if (alive) setSummary(s); } run(); const id = setInterval(run, 12000); return () => { alive = false; clearInterval(id); }; }, [online]);
  const text = !online ? 'Offline gespeichert' : summary.errors ? 'Sync Fehler' : summary.pending ? 'Wird synchronisiert' : 'Synchronisiert';
  return <div className="sync-strip" role="status"><span className={online ? 'dot online' : 'dot'} />{text}{summary.localOnly ? <em> · Cloud optional deaktiviert</em> : null}</div>;
}
