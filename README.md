# Astreinte

**Les runbooks et retours d'incident de la communauté infra, écrits par celles et ceux qui ont été réveillés à 3 h du matin.**

Astreinte est un site communautaire francophone et statique destiné aux professionnels de l'infrastructure : SRE, admins sys, DevOps, ingénieurs réseau et plateforme. On y trouve deux types de contenus :

| Type | Ce que c'est | Exemple |
| --- | --- | --- |
| **Runbook** | La procédure à suivre face à un symptôme précis : diagnostic, remédiation, retour arrière. | « Disque `/var` plein sur un serveur PostgreSQL » |
| **Postmortem** | Le récit sans reproche d'un incident réel : chronologie, cause racine, actions correctives. | « 40 min d'indisponibilité après un renouvellement de certificat » |

## Le problème

Quand une alerte sonne la nuit, la personne d'astreinte cherche une réponse précise, vite, sous stress. Les runbooks internes sont souvent absents, périmés ou dispersés dans un wiki. Les mêmes pannes (disque plein, certificat expiré, DNS, OOM killer, réplication cassée…) se reproduisent pourtant dans toutes les entreprises.

## Le concept

- **Recherche par symptôme** : on part de l'alerte reçue, pas d'une arborescence.
- **Format standardisé** : chaque runbook suit la même structure (symptôme → diagnostic → remédiation → retour arrière → prévention) et déclare son niveau de risque et les technologies concernées.
- **Contribution par Git** : le site est généré à partir des fichiers Markdown du dépôt. Contribuer = ouvrir une pull request, sur le modèle de [Brown Bag Lunch](https://www.brownbaglunch.fr/).
- **Qualité vérifiée par la CI** : chaque contribution passe une chaîne de pré-traitements automatiques (schéma, secrets, commandes dangereuses, liens…) avant toute relecture humaine.
- **Délégable à une IA** : les procédures de contribution et de modération sont décrites sous forme de *skills* dans [`skills/`](skills/).

## Maquettes

Les maquettes sont réalisées sur Figma : [testunitaire-infra](https://www.figma.com/design/HldCt9sQOZRSnPvNzevipN/testunitaire-infra).

## Crédits

- Mael B.
- Maëlle R.
- Théo D.

Projet réalisé dans le cadre du module TRDE512 – Intégration continue (EPSI, 2026-2027).
