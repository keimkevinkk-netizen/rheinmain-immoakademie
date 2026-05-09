import { createClient } from '@supabase/supabase-js';
import { APP_CONFIG } from '../config/appConfig.js';

let client = null;

export function hasSupabaseConfig() {
  return Boolean(APP_CONFIG.supabaseUrl && APP_CONFIG.supabaseAnonKey);
}

export function getSupabaseClient() {
  if (!hasSupabaseConfig()) return null;
  if (!client) {
    client = createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'rmia-supabase-auth',
      },
    });
  }
  return client;
}
