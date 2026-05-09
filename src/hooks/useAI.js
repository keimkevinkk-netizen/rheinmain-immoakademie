import { useCallback, useState } from 'react';
import { askAiCoach } from '../services/aiService.js';

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const ask = useCallback(async (task, payload) => {
    setLoading(true); setError(null);
    try { return await askAiCoach(task, payload); }
    catch (err) { setError(err); throw err; }
    finally { setLoading(false); }
  }, []);
  return { ask, loading, error };
}
