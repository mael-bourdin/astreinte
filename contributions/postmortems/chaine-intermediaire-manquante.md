---
titre: "40 minutes d'erreurs TLS après un renouvellement de certificat"
resume: "Le nouveau certificat a été installé sans sa chaîne intermédiaire : les clients Android et les API partenaires ont refusé la connexion."
severite: SEV2
date_incident: 2026-11-14
duree_impact: 40
technos: [nginx, tls]
auteur: "Maëlle R."
github: "MaelleROB"
date: 2026-12-01
---

## Contexte

Une plateforme e-commerce sert son API derrière deux serveurs nginx. Le certificat, acheté auprès d'une autorité commerciale, est renouvelé à la main une fois par an. Heures en UTC+1.

## Chronologie

- **14:02** — Le nouveau certificat est installé et nginx rechargé. Le test dans un navigateur de bureau est concluant.
- **14:09** — Le taux d'erreur de l'application Android passe de 0,2 % à 31 %.
- **14:15** — Un partenaire signale `unable to get local issuer certificate` sur ses appels d'API.
- **14:24** — L'astreinte compare la chaîne servie avec `openssl s_client -showcerts` : un seul certificat est envoyé, l'intermédiaire manque.
- **14:38** — Le fichier est reconstruit (certificat + intermédiaire), nginx rechargé.
- **14:42** — Taux d'erreur revenu à la normale.

## Cause racine

1. Pourquoi les clients ont-ils échoué ? Le serveur n'envoyait pas le certificat intermédiaire.
2. Pourquoi le test n'a-t-il rien montré ? Les navigateurs de bureau complètent la chaîne eux-mêmes (cache ou téléchargement AIA) ; Android et les bibliothèques HTTP ne le font pas.
3. Pourquoi l'intermédiaire manquait-il ? L'autorité fournit désormais deux fichiers séparés ; la procédure interne, écrite trois ans plus tôt, n'en mentionnait qu'un.

## Ce qui a bien fonctionné

Le tableau de bord d'erreurs par plateforme a montré en quelques minutes que seul Android était touché, ce qui a orienté vers TLS plutôt que vers l'application.

## Actions correctives

- [x] Reconstruire le certificat avec sa chaîne complète.
- [ ] Ajouter à la procédure une vérification avec `openssl s_client -showcerts` et un client non-navigateur (`curl`).
- [ ] Superviser la validité de la chaîne avec une sonde qui n'utilise pas le cache AIA.
- [ ] Étudier le passage à ACME pour automatiser les renouvellements.
