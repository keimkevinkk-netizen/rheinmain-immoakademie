import { useCallback, useEffect, useState } from 'react';
import { getProfile, saveProfile } from '../services/db.js';

export function useUserProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let active = true; getProfile().then((value) => { if (active) setProfile(value); }).finally(() => active && setLoading(false)); return () => { active = false; }; }, []);
  const updateProfile = useCallback(async (patch) => { const next = await saveProfile(patch); setProfile(next); return next; }, []);
  return { profile, loading, updateProfile };
}
