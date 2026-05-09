# Supabase Setup

## 1. Projekt anlegen
Lege in Supabase ein neues Projekt an und kopiere:

- Project URL
- anon public key

Diese Werte kommen lokal in `.env` und bei Netlify/Vercel in die Environment Variables.

## 2. Environment Variables
Frontend:

```env
VITE_ENABLE_CLOUD_SYNC=true
VITE_SYNC_PROVIDER=supabase
VITE_SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
VITE_SUPABASE_ANON_KEY=DEIN_SUPABASE_ANON_KEY
```

Serverless Functions:

```env
SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
SUPABASE_ANON_KEY=DEIN_SUPABASE_ANON_KEY
SUPABASE_SYNC_TABLE=sync_events
```

## 3. SQL ausführen
Führe `docs/sql/supabase_schema.sql` im Supabase SQL Editor aus.

## 4. Wichtige Entscheidung
Die App nutzt IndexedDB lokal als Sicherheitsbasis. Supabase ist Sync-Ziel, nicht alleinige Quelle. Dadurch bleibt die App offline nutzbar und lokaler Fortschritt wird nicht durch Cloud-Fehler gelöscht.
