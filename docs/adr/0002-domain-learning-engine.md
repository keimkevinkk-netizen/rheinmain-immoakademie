# ADR 0002: Lernlogik als reine Domain-Schicht

## Entscheidung
Spaced Repetition, fällige Karteikarten und Lernstatistiken liegen in `src/domain/learning` und sind unabhängig von React, Storage und UI testbar.

## Begründung
Die Lernlogik ist Kernproduktlogik. Sie muss später auch in nativen Apps, Serverjobs oder Tests wiederverwendbar sein.

## Konsequenzen
UI-Komponenten rufen nur Domain-Funktionen auf. Persistenz und Rendering bleiben getrennt.
