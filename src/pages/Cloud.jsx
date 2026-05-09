import { useEffect, useState } from 'react';
import { getSession, registerWithEmail, requestPasswordReset, signInDemo, signInWithEmail, signOut } from '../services/authService.js';
import { getSyncSummary, processSyncQueue } from '../services/syncService.js';
import { APP_CONFIG } from '../config/appConfig.js';

export function Cloud() {
  const [session, setSession] = useState(null);
  const [summary, setSummary] = useState(null);
  const [email, setEmail] = useState('kevin@lokal.app');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh() { setSession(await getSession()); setSummary(await getSyncSummary()); }
  useEffect(() => { refresh(); }, []);
  async function run(action, success) { setBusy(true); setMessage(''); try { await action(); await refresh(); setMessage(success); } catch (error) { setMessage(error.message || 'Aktion fehlgeschlagen.'); } finally { setBusy(false); } }
  async function login() { await run(() => signInWithEmail(email, password), 'Eingeloggt. Lokale Änderungen können jetzt synchronisiert werden.'); }
  async function register() { await run(() => registerWithEmail(email, password), 'Registrierung gestartet. Falls E-Mail-Bestätigung aktiv ist, prüfe dein Postfach.'); }
  async function resetPassword() { await run(() => requestPasswordReset(email), 'Passwort-Reset wurde angefordert.'); }
  async function localDemo() { await run(() => signInDemo(email), 'Lokaler Gastmodus aktiv. Cloud-Sync bleibt dabei bewusst ausgeschaltet.'); }
  async function logout() { await run(() => signOut(), 'Session beendet. Lokaler Fortschritt bleibt erhalten.'); }
  async function syncNow() { await run(async () => { const results = await processSyncQueue(); setMessage(`${results.length} Queue-Einträge verarbeitet.`); }, 'Synchronisierung abgeschlossen.'); }

  return <section className="screen cloud-screen">
    <div className="hero cloud-hero">
      <span className="eyebrow">Cloud-Sync · Supabase-ready</span>
      <h1>Account, Cloud & Geräte-Sync</h1>
      <p>Die App bleibt offline vollständig nutzbar. Mit Supabase-Login werden lokale Änderungen in eine sichere Sync-Queue geschrieben und erst dann zur Cloud gepusht, ohne lokalen Fortschritt zu überschreiben.</p>
      <div className="hero-actions">
        <button className="primary" disabled={busy} onClick={syncNow}>Jetzt synchronisieren</button>
        <button className="secondary" disabled={busy} onClick={refresh}>Status aktualisieren</button>
      </div>
    </div>

    <div className="grid two">
      <div className="panel">
        <h2>Auth-System</h2>
        <p>Status: <strong>{session?.status || 'lädt…'}</strong></p>
        <p>Provider: {APP_CONFIG.syncProvider} · Cloud Flag: {APP_CONFIG.enableCloudSync ? 'aktiv' : 'deaktiviert'}</p>
        {APP_CONFIG.envWarnings?.length ? <div className="notice warning">{APP_CONFIG.envWarnings.join(' ')}</div> : null}
        {session?.user ? <p>Eingeloggt als: {session.user.email}</p> : null}
        <div className="form">
          <label>E-Mail<input value={email} onChange={(e)=>setEmail(e.target.value)} /></label>
          <label>Passwort<input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="für echten Supabase-Login" /></label>
          <div className="hero-actions">
            <button className="primary" disabled={busy || !password} onClick={login}>Einloggen</button>
            <button className="secondary" disabled={busy || !password} onClick={register}>Registrieren</button>
            <button className="secondary" disabled={busy} onClick={localDemo}>Gastmodus</button>
          </div>
          <div className="hero-actions">
            <button className="ghost" disabled={busy} onClick={resetPassword}>Passwort vergessen</button>
            <button className="ghost" disabled={busy} onClick={logout}>Abmelden</button>
          </div>
        </div>
        {message ? <p className="notice">{message}</p> : null}
      </div>

      <div className="panel">
        <h2>Sync Queue</h2>
        <div className="sync-grid">
          <div><strong>{summary?.pending ?? 0}</strong><span>offen</span></div>
          <div><strong>{summary?.localOnly ?? 0}</strong><span>lokal</span></div>
          <div><strong>{summary?.synced ?? 0}</strong><span>synchron</span></div>
          <div><strong>{summary?.errors ?? 0}</strong><span>Fehler</span></div>
          <div><strong>{summary?.failed ?? 0}</strong><span>final fehlgeschlagen</span></div>
          <div><strong>{summary?.conflicts ?? 0}</strong><span>Konflikte</span></div>
        </div>
        <p>Letzter Cloud-Sync: {summary?.lastSyncedAt ? new Date(summary.lastSyncedAt).toLocaleString('de-DE') : 'noch keiner'}</p>
      </div>
    </div>

    <div className="panel">
      <h2>Architekturentscheidung</h2>
      <div className="roadmap-list">
        <div><strong>IndexedDB bleibt führend</strong><span>Lokaler Fortschritt ist die primäre Sicherheitskopie.</span></div>
        <div><strong>Supabase über API-Routen</strong><span>Sync läuft serverseitig über geschützte Netlify/Vercel-Funktionen.</span></div>
        <div><strong>Konfliktlogik</strong><span>Progress wird nicht stumpf überschrieben, sondern verlustarm gemerged.</span></div>
        <div><strong>Kein OpenAI-Key im Frontend</strong><span>KI bleibt hinter Backend-Routen und nutzt lokalen Fallback.</span></div>
      </div>
    </div>
  </section>;
}
