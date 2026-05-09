# Fix Report

## Reparierte Punkte

- `useAI`-Hook repariert: Der Hook importierte `askAiCoach`, aber der Service exportierte diese Funktion nicht. Das hätte bei späterer Nutzung zu einem Runtime-Fehler geführt.
- KI-Service vereinheitlicht: `aiService.js` nutzt jetzt die produktionsnähere AI-Client-Schicht mit Prompt Builder, Parser, Cache, Rate Limit und Offline-Fallback.
- API-Endpunkt für KI korrigiert: Anfragen laufen konsistent über `/api/ai/coach` statt über einen nicht vorhandenen generischen `/api/ai`-Handler.
- Sync-Backend erweitert: `/api/sync/[entity]` unterstützt jetzt Push und Pull über POST/GET.
- Sync-Entities abgesichert: Nur definierte Entity-Typen dürfen synchronisiert werden.
- Netlify-Sync-Funktion robuster gemacht: Entity-Erkennung funktioniert auch bei Redirects und direkten Function-Pfaden.
- Supabase Pull vorbereitet: `updatedAfter`-Filter, sortierte Pull-Ergebnisse und Limit ergänzt.
- PWA Service Worker aktualisiert: Cache-Version erneuert, damit alte kaputte Caches nicht weiter ausgeliefert werden.
- Netlify `_redirects` ergänzt: API-Routen werden vor dem SPA-Fallback behandelt.
- Routing robuster gemacht: Wechsel auf `HashRouter`, damit Reloads und direkte Links auf Netlify/Vercel/iPhone weniger anfällig für White-Screen-Probleme sind.
- Veraltete Demo-Bezeichnungen entfernt bzw. neutralisiert.
- Verwendung von `Array.at()` in kritischen Stellen entfernt, um ältere Safari-Versionen robuster zu unterstützen.

## Geprüfte Befehle

```bash
npm install
npm test
npm run build
```

## Ergebnis

Alle Tests laufen durch und der Produktions-Build wird erfolgreich erstellt.
