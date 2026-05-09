import { APP_CONFIG } from '../config/appConfig.js';
import { cacheGet, cacheSet } from './db.js';
import { nowIso } from '../utils/date.js';
import { getSupabaseClient, hasSupabaseConfig } from './supabaseClient.js';

const SESSION_KEY = 'auth.session';

function normalizeSupabaseSession(session) {
  if (!session?.user) return null;
  return {
    status: navigator.onLine ? 'authenticated' : 'offline-authenticated',
    user: { id: session.user.id, email: session.user.email, name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Nutzer' },
    provider: 'supabase',
    cloudEnabled: APP_CONFIG.enableCloudSync,
    accessToken: session.access_token,
    expiresAt: session.expires_at,
    updatedAt: nowIso(),
  };
}

export async function getSession() {
  const supabase = getSupabaseClient();
  if (APP_CONFIG.enableCloudSync && supabase) {
    const { data, error } = await supabase.auth.getSession();
    if (!error && data?.session) {
      const normalized = normalizeSupabaseSession(data.session);
      await cacheSet(SESSION_KEY, normalized, 1000 * 60 * 60 * 24 * 365);
      return normalized;
    }
  }
  return await cacheGet(SESSION_KEY) || { status: 'guest', user: null, provider: APP_CONFIG.syncProvider, cloudEnabled: APP_CONFIG.enableCloudSync, updatedAt: nowIso() };
}

export async function registerWithEmail(email, password) {
  const supabase = getSupabaseClient();
  if (!APP_CONFIG.enableCloudSync || !supabase) throw new Error('Supabase ist noch nicht konfiguriert. Prüfe .env.');
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  const normalized = normalizeSupabaseSession(data.session) || { status: 'pending-email-confirmation', user: { id: data.user?.id, email }, provider: 'supabase', cloudEnabled: true, updatedAt: nowIso() };
  await cacheSet(SESSION_KEY, normalized, 1000 * 60 * 60 * 24 * 365);
  return normalized;
}

export async function signInWithEmail(email, password) {
  const supabase = getSupabaseClient();
  if (!APP_CONFIG.enableCloudSync || !supabase) throw new Error('Supabase ist noch nicht konfiguriert. Prüfe .env.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const normalized = normalizeSupabaseSession(data.session);
  await cacheSet(SESSION_KEY, normalized, 1000 * 60 * 60 * 24 * 365);
  return normalized;
}

export async function requestPasswordReset(email) {
  const supabase = getSupabaseClient();
  if (!APP_CONFIG.enableCloudSync || !supabase) throw new Error('Supabase ist noch nicht konfiguriert.');
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
  return { ok: true };
}

export async function signInDemo(email = 'kevin@lokal.app') {
  const session = {
    status: APP_CONFIG.enableCloudSync && hasSupabaseConfig() ? 'guest-local-cloud-disabled' : 'guest-local',
    user: { id: `local-${email.toLowerCase()}`, email, name: email.split('@')[0] },
    provider: APP_CONFIG.syncProvider,
    cloudEnabled: false,
    updatedAt: nowIso(),
  };
  await cacheSet(SESSION_KEY, session, 1000 * 60 * 60 * 24 * 365);
  return session;
}

export async function signOut() {
  const supabase = getSupabaseClient();
  if (supabase) await supabase.auth.signOut().catch(() => null);
  const session = { status: 'guest', user: null, provider: APP_CONFIG.syncProvider, cloudEnabled: APP_CONFIG.enableCloudSync, updatedAt: nowIso() };
  await cacheSet(SESSION_KEY, session, 1000 * 60 * 60 * 24 * 365);
  return session;
}

export async function deleteAccount() {
  throw new Error('Account-Löschung muss serverseitig mit Supabase Service Role als geschützte Funktion umgesetzt werden. Frontend-only wird bewusst blockiert.');
}

export function canUseCloud(session) {
  return Boolean(APP_CONFIG.enableCloudSync && session?.status === 'authenticated' && session?.accessToken);
}
