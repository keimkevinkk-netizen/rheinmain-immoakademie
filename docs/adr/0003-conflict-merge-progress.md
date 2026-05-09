# ADR 0003: Fortschritt wird bei Sync-Konflikten gemerged

## Entscheidung
Lernfortschritt wird nicht blind überschrieben. Lokale und entfernte Antworten, Module, Streaks und Kartenstände werden zusammengeführt.

## Begründung
Bei einer Lernplattform ist Datenverlust kritischer als doppelte Historieneinträge. Fortschritt muss offline und multi-device sicher bleiben.

## Konsequenzen
Für Progress gilt eine fachliche Merge-Strategie. Andere Entitäten können weiterhin `updatedAt`-basiert aufgelöst werden, bis eine eigene Strategie notwendig wird.
