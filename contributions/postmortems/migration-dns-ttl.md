---
titre: "Trafic envoyé vers l'ancien serveur pendant 6 heures après une migration DNS"
resume: "Un TTL de 24 h non abaissé avant la bascule a laissé une partie des utilisateurs sur l'ancien serveur, déjà vidé de ses données."
severite: SEV3
date_incident: 2026-10-03
duree_impact: 360
technos: [dns]
auteur: "Théo D."
github: "TheoDlcq"
date: 2026-12-01
---

## Contexte

Un service interne de réservation migre vers un nouvel hébergeur. La bascule consiste à modifier l'enregistrement A du domaine. L'ancien serveur est conservé en lecture seule. Heures en UTC+2.

## Chronologie

- **09:00** — L'enregistrement A est modifié vers le nouveau serveur.
- **09:20** — L'équipe constate que ses propres postes atteignent le nouveau serveur ; la migration est déclarée terminée.
- **10:30** — Des utilisateurs signalent que leurs réservations du matin ont disparu.
- **11:05** — L'astreinte constate que l'enregistrement avait un TTL de 86 400 s : les résolveurs qui l'avaient en cache continuent d'envoyer vers l'ancien serveur.
- **11:20** — L'ancien serveur est configuré pour rediriger (HTTP 301) vers le nouveau.
- **15:00** — Le trafic résiduel vers l'ancien serveur devient nul.

## Cause racine

1. Pourquoi des utilisateurs atteignaient-ils l'ancien serveur ? Leur résolveur avait encore l'ancienne adresse en cache.
2. Pourquoi si longtemps ? Le TTL était de 24 heures et n'avait pas été abaissé avant la migration.
3. Pourquoi ? La checklist de migration ne prévoyait pas d'étape DNS préalable, et l'équipe avait vérifié la bascule depuis des postes dont le cache venait d'être vidé.

## Ce qui a bien fonctionné

Garder l'ancien serveur en ligne a permis de mettre en place une redirection en quinze minutes au lieu de restaurer une sauvegarde.

## Actions correctives

- [ ] Ajouter à la checklist : abaisser le TTL à 300 s au moins 48 h avant toute bascule.
- [ ] Vérifier une bascule DNS depuis plusieurs résolveurs publics, pas seulement depuis le réseau interne.
- [ ] Mettre en place la redirection sur l'ancien serveur dès la bascule.
