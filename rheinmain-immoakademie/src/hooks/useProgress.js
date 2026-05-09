import { useCallback, useEffect, useState } from 'react';
import { getProgress, saveProgress } from '../services/db.js';

export function useProgress() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let active = true; getProgress().then((value) => { if (active) setProgress(value); }).finally(() => active && setLoading(false)); return () => { active = false; }; }, []);
  const updateProgress = useCallback(async (patch) => { const next = await saveProgress(patch); setProgress(next); return next; }, []);
  return { progress, loading, updateProgress };
}
