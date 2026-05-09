import { useCallback, useEffect, useState } from 'react';
import { getSyncSummary, processSyncQueue } from '../services/syncService.js';

export function useSync() {
  const [summary, setSummary] = useState(null);
  const refreshSyncSummary = useCallback(async () => { const next = await getSyncSummary(); setSummary(next); return next; }, []);
  const syncNow = useCallback(async () => { const result = await processSyncQueue(); await refreshSyncSummary(); return result; }, [refreshSyncSummary]);
  useEffect(() => { refreshSyncSummary(); }, [refreshSyncSummary]);
  return { summary, refreshSyncSummary, syncNow };
}
