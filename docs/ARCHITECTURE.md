# Architekturüberblick

Die App ist als Offline-first PWA aufgebaut. Lokale Daten sind führend, Cloud-Funktionen sind optional und dürfen die UI niemals blockieren.

## Schichten

- `app/` vorbereitet für App-Komposition, Provider und Bootstrap-Logik
- `pages/` Routen und Bildschirmkomposition
- `components/` App-nahe UI-Komponenten
- `domain/` reine Fachlogik, z. B. Lernalgorithmus und Sync-Konflikte
- `services/` konkrete Infrastrukturservices wie DB, Sync, KI, Markt und Telemetry
- `storage/` Integrität, Snapshots, Health Checks und Recovery
- `infrastructure/` Env-Validation, Event Bus und Dependency Container
- `config/` zentrale Produkt- und Feature-Konfiguration
- `sync/`, `ai/`, `analytics/`, `state/`, `shared/` vorbereitete modulare Erweiterungspunkte

## Datenfluss

1. Nutzeraktion
2. lokaler Write in IndexedDB
3. Queue-Eintrag für späteren Sync
4. UI-Aktualisierung aus lokalem Zustand
5. Hintergrund-Sync mit Retry, Backoff und Konfliktprotokoll

## Offline-first Prinzip

- IndexedDB über Dexie ist der primäre Speicher.
- Sync ist additiv, niemals führend.
- Vor Schemawechseln wird ein lokaler Snapshot angelegt.
- Backup/Import, Snapshot-Liste und Storage Health Check sind im Recovery Center sichtbar.

## Sync-Prinzip

- Queue-Einträge besitzen `operationId`, `operation`, `priority`, `retryCount`, `nextAttemptAt` und `syncedAt`.
- Fortschritt wird bei Konflikten nicht nach `last write wins` überschrieben, sondern zusammengeführt.
- XP wird konservativ als Maximalwert übernommen, beantwortete Fragen, Module, Streaks und Kartenstatus werden zusammengeführt.

## KI-Infrastruktur

Die KI-Schicht ist bewusst nur als Gateway vorbereitet. Es gibt keine Fake-Antworten im Frontend. Echte KI-Funktionen müssen über Backend oder Serverless-Endpunkte laufen, damit keine geheimen API-Keys im Browser liegen.

## Erweiterbarkeit

Die Struktur ist für spätere Features vorbereitet:

- Multi Device Sync
- Mandantenfähigkeit
- Enterprise Rollen/Rechte
- Native App Shell
- AI Tutor, Voice Tutor und OCR
- externe Content-Pipelines
- Produktanalytics und Quality Gates
