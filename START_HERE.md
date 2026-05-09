# START HERE

## Lokal starten

```bash
npm install
npm run dev
```

## Prüfen

```bash
npm test
npm run build
```

## Cloud-Sync aktivieren

1. Supabase-Projekt erstellen.
2. `docs/sql/supabase_schema.sql` im Supabase SQL Editor ausführen.
3. `.env.example` zu `.env` kopieren.
4. Supabase URL und anon key eintragen.
5. `VITE_ENABLE_CLOUD_SYNC=true` setzen.
6. Bei Netlify/Vercel zusätzlich `SUPABASE_URL` und `SUPABASE_ANON_KEY` setzen.

## Wichtig
OpenAI/API-Keys gehören niemals ins Frontend. Nur `OPENAI_API_KEY` serverseitig in Netlify/Vercel setzen.
