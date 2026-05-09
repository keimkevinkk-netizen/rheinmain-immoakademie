# Backend-Integration: KI und Cloud-Sync

Dieses Projekt enthält jetzt echte Server-Endpunkte für:

- `POST /api/ai/coach`
- `POST /api/sync/:entity`

## Wichtiges Prinzip

Die App bleibt offline-first. Lokaler Fortschritt wird weiterhin in IndexedDB gespeichert. Online-Funktionen sind Zusatzfunktionen:

- KI läuft serverseitig über `/api/ai/coach`.
- Cloud-Sync läuft über `/api/sync/:entity`.
- Fällt das Backend aus, bleibt die App lokal nutzbar.

## Lokale Entwicklung

Frontend normal starten:

```bash
npm install
npm run dev
```

Für echte API-Routen lokal nutze später entweder:

```bash
npx vercel dev
```

oder:

```bash
npx netlify dev
```

## Netlify

Die Datei `netlify.toml` ist enthalten. Netlify leitet automatisch weiter:

- `/api/ai/coach` → `/.netlify/functions/ai-coach`
- `/api/sync/*` → `/.netlify/functions/sync-entity`

## Vercel

Die API-Dateien liegen unter:

- `api/ai/coach.js`
- `api/sync/[entity].js`

Vercel erkennt diese als Serverless Functions.

## KI aktivieren

In der Hosting-Plattform als Environment Variable setzen:

```text
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini
VITE_ENABLE_AI=true
```

Wichtig: Der Key darf nicht `VITE_` heißen. Sonst landet er im Frontend.

## Cloud-Sync aktivieren

```text
VITE_ENABLE_CLOUD_SYNC=true
VITE_SYNC_ENDPOINT=/api/sync
```

Der aktuelle Sync-Store ist ein produktionsnaher Adapter mit JSON-Dateispeicher für Development und einfache Deployments. Für echte Nutzerkonten und mehrere Geräte sollte später Supabase, Firebase oder eine Postgres-Datenbank dahinter gehängt werden.

## Warum noch kein Supabase-Zwang?

Damit die App sofort lauffähig bleibt. Die Backend-Schicht kapselt die Sync-Logik bereits. Ein späterer Wechsel von JSON-Dateispeicher zu Supabase/Postgres betrifft dann hauptsächlich `backend/syncStore.js`, nicht die gesamte App.
