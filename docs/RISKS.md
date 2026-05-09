# Bekannte Risiken

- Echte Cloud-Funktionen benötigen ein Backend oder Serverless-Endpunkte. Im Browser dürfen keine geheimen API-Keys liegen.
- Lokale Verschlüsselung ist architektonisch vorbereitet, aber ohne Nutzerpasswort/Key-Management nicht vollständig sinnvoll aktivierbar.
- Background Sync hängt von Browser- und PWA-Support ab. Die App nutzt deshalb zusätzlich eine persistente Queue und Intervall-Verarbeitung.
- Multi-Tenant-Fähigkeit ist strukturell vorbereitet, aber noch nicht als echtes Auth-/Tenant-Modell implementiert.
