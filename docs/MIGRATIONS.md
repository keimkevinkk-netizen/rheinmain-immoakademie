# Migrationen

## Schema 3

Neu hinzugefügt:

- `conflicts` für Sync-Konfliktprotokolle
- `devices` für spätere Multi-Device-Verwaltung
- `operationId` und `operation` in der Queue
- Storage Health Checks
- automatische Migration-Snapshots bei Schemawechseln

## Sicherheitsregel

Migrationen dürfen keine lokalen Daten löschen. Vor relevanten Schemawechseln wird ein Snapshot in IndexedDB gespeichert.
