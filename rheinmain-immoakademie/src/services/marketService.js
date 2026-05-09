import { APP_CONFIG } from '../config/appConfig.js';
import { cacheGet, cacheSet } from './db.js';
const fallback = [
  { city: 'Frankfurt', residential: 'hochpreisig', commercial: 'stark', investment: 'institutionell geprägt', trend: 'Nachfrage nach guten Lagen bleibt robust.' },
  { city: 'Hanau', residential: 'wachsend', commercial: 'regional', investment: 'Value-Add interessant', trend: 'Anbindung und Stadtentwicklung sind zentrale Argumente.' },
  { city: 'Offenbach', residential: 'dynamisch', commercial: 'kreativwirtschaftlich', investment: 'risikobewusste Chancen', trend: 'Starke Lageabhängigkeit und Imagewandel.' },
  { city: 'Bruchköbel', residential: 'familienorientiert', commercial: 'lokal', investment: 'kleinteilig', trend: 'Eigennutzer und Pendler im Fokus.' },
  { city: 'Main-Kinzig-Kreis', residential: 'heterogen', commercial: 'Logistik/Handwerk', investment: 'selektiv', trend: 'Preisniveau und Mikrolage stark unterschiedlich.' }
];
export async function loadMarketData() {
  const cached = await cacheGet('market:rheinmain');
  if (cached && !navigator.onLine) return { rows: cached, source: 'cache' };
  if (navigator.onLine && APP_CONFIG.marketEndpoint) {
    try { const res = await fetch(APP_CONFIG.marketEndpoint); if (res.ok) { const rows = await res.json(); await cacheSet('market:rheinmain', rows); return { rows, source: 'online' }; } } catch {}
  }
  await cacheSet('market:rheinmain', fallback); return { rows: cached || fallback, source: cached ? 'cache' : 'fallback' };
}
