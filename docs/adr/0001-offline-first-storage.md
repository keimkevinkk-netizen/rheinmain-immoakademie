# ADR 0001: IndexedDB als primärer Speicher

## Entscheidung
Profil, Fortschritt, Inhalte, Queue, Cache und Snapshots werden zuerst lokal in IndexedDB über Dexie gespeichert.

## Begründung
Die Lernplattform muss bei schlechter oder fehlender Verbindung zuverlässig funktionieren. Cloud-Sync darf den lokalen Lernfortschritt nie blockieren.

## Konsequenzen
Alle Schreiboperationen laufen zuerst lokal. Online-Funktionen arbeiten ergänzend über Queue, Retry-Policies und Konfliktauflösung.
