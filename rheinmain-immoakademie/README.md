# RheinMain ImmoAkademie

Offline-first React/Vite Lernplattform für Immobilienwissen im Rhein-Main-Gebiet.

## Start

```bash
npm install
npm run dev
```

## Qualitätschecks

```bash
npm test
npm run build
```

## Architektur

Die App nutzt eine Offline-first Architektur mit IndexedDB/Dexie, persistenter Sync Queue, lokalen Snapshots, Recovery Center und vorbereiteter KI-/Cloud-Infrastruktur.

Wichtige Bereiche:

- `src/domain` reine Fachlogik
- `src/services` DB, Sync, KI, Markt, Telemetry
- `src/storage` Recovery, Snapshots, Health Checks
- `src/sync` Konfliktstrategien
- `src/ai` sicheres KI-Gateway ohne Frontend-Secrets
- `src/analytics` Product Analytics Vorbereitung
- `docs/` Architektur, ADRs, Migrationen und Risiken

## Offline-first Regeln

- Lokaler Fortschritt bleibt führend.
- Sync blockiert nicht die UI.
- Konflikte im Lernfortschritt werden gemerged.
- Backups und Snapshots können lokal exportiert werden.
- Cloud, KI und Telemetry werden über Feature Flags gesteuert.

## Environment

Siehe `.env.example`. Ohne konfigurierte Endpunkte läuft die App vollständig lokal/offline.

## Build-Artefakte

`node_modules`, `dist`, temporäre Dateien und Caches gehören nicht in die ZIP-Auslieferung.


## Öffnen / Starten

Diese App ist ein Vite-Projekt. Bitte nicht die `index.html` per Doppelklick öffnen.

Lokal starten:

```bash
npm install
npm run dev
```

Falls im Browser noch eine alte, kaputte Version angezeigt wird:

```text
/reset-cache.html öffnen oder Browser-Website-Daten für die App löschen
```

Version 2.2.1 behebt absolute Pfade für Service Worker, Manifest und statisches Hosting.


## Update: Adaptive Lernlogik

Dieses Build enthält Block 1 der Produkt-Roadmap: eine adaptive Learning Engine.

Neu enthalten:
- Question Memory pro Frage mit Versuchen, Fehlern, Confidence und Mastery
- Spaced-Repetition-Planung für Fragen und Karteikarten
- Adaptive Sessions: Adaptiv, Wiederholung, Schwächenmodus und Neue Fragen
- Daily Learning Plan mit Tagesziel, fälligen Fragen und Fokus-Themen
- Mastery-Kennzahlen im Dashboard und in der Statistik
- Tests für Scheduling, Insights und adaptive Session-Priorisierung

Geprüft mit:
- `npm test`
- `npm run build`

## Batch 2 Update

Enthaltene Produktverbesserungen:

- Premium Dashboard mit Daily Missions, Heatmap, Prüfungsstatus, Schwächen und Achievements
- Prüfungsmodus mit Kurzprüfung und IHK-Simulation, Timer, Bewertung und Fehleranalyse
- Gamification 2.0 mit Missions, Achievements und Prüfungs-Benchmark
- Mobile UX/Microinteractions mit flüssigeren Übergängen, besserem Touch-Feedback und responsiven Prüfungs-/Dashboard-Layouts

Geprüft:

- `npm test -- --run`
- `npm run build`


## Batch 3 Update

Enthaltene Infrastrukturverbesserungen:

- Cloud-/Login-Struktur als lokale Demo-Session und späterer Backend-Anschluss
- Zentrale Cloud-Adapter-Schicht statt verstreuter API-Calls
- Offline-Sync-Queue mit lokalem Fallback
- Retry- und Konfliktlogik bleibt aktiv
- Neue Cloud-Seite mit Sync-Status, Queue-Übersicht und Session-Verwaltung
- Lokaler Fortschritt bleibt auch ohne Cloud immer erhalten

Geprüft:

- `npm test`
- `npm run build`

## Batch 5: KI-Lernempfehlungen & intelligente Erklärungen

Neu ergänzt:

- Lern-Diagnose mit Risiko-Level, letzter Accuracy und Hauptfokus
- adaptive Empfehlungen mit Begründung und direkter Modus-Auswahl
- Erkennung von falscher Sicherheit bei sicher markierten Fehlantworten
- intelligente Antwort-Erklärungen mit Praxisbezug, Maklerperspektive, Risiko, typischen Fehlern und nächstem Schritt
- Fokusplan pro Session, abhängig von Schwächen, Wiederholungen und bisherigem Verlauf

Validierung:

- `npm test`: 14/14 bestanden
- `npm run build`: erfolgreich


## Enterprise Upgrade Phase 6

Umgesetzt in dieser Version:

- Zentrales Zustand-State-Shell-System für User, Session, Progress, AI, Simulation, Recommendations, Settings und Analytics.
- IndexedDB Schema v4 mit dedizierten Tabellen für Sessions, XP, Learning Progress, AI Responses, Roleplays, Recommendations, Analysen und Settings.
- Legacy-localStorage-Migration mit Snapshot und Telemetry-Fehlerprotokoll.
- Professionelle AI-Service-Schicht unter `src/services/ai/` mit Prompt Builder, Parser, Moderation, Cache, Retry, Rate Limit, Queue-Vorbereitung und Offline-Fallback.
- Realistischere Simulation Engine unter `src/domain/simulation/` mit Vertrauen, Skepsis, Motivation, Dringlichkeit, Gesprächszuständen und Kriterienbewertung.
- Adaptive Difficulty Engine unter `src/domain/adaptive/` zur Erkennung von Wissenslücken, geratenem Wissen, Antwortzeitproblemen und falscher Sicherheit.
- Skalierbares Content-System vorbereitet unter `src/content/*` mit Schema, Modul-, Fragen-, Szenario- und Erklärungs-Normalisierung.
- Design-System-Erweiterungen mit Spacing-, Typography-, Radius-, Shadow-, Motion- und Mobile-Tokens.

Validierung:

```bash
npm install
npm test
npm run build
```

Bekannte offene Punkte:

- Echte Cloud-Synchronisierung benötigt weiterhin ein Backend wie Supabase, Firebase oder eine eigene API.
- Echte KI-Antworten benötigen einen sicheren Server-Endpunkt unter `/api/ai/coach`; API-Keys gehören nicht ins Frontend.
- Das Content-System ist strukturell vorbereitet, die vorhandenen Seed-Inhalte bleiben aus Kompatibilitätsgründen aktiv.

## Backend Upgrade: echte KI- und Sync-Endpunkte

Version 2.3.0 ergänzt eine echte Backend-Schicht für serverseitige Funktionen:

- `api/ai/coach.js` für Vercel
- `api/sync/[entity].js` für Vercel
- `netlify/functions/ai-coach.js` für Netlify
- `netlify/functions/sync-entity.js` für Netlify
- gemeinsame Backend-Logik unter `backend/`
- `netlify.toml` und `vercel.json` für Deployment-Routing

Die App bleibt offline-first. Ohne API-Key oder Cloud-Konfiguration nutzt sie lokale Fallbacks. Mit gesetzten Environment Variables werden KI und Sync serverseitig aktiviert.

Wichtige Doku: `docs/deployment/BACKEND.md`
