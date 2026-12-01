# Astreinte

**Les runbooks et retours d'incident de la communauté infra, écrits par celles et ceux qui ont été réveillés à 3 h du matin.**

[![CI](https://github.com/mael-bourdin/astreinte/actions/workflows/ci.yml/badge.svg)](https://github.com/mael-bourdin/astreinte/actions/workflows/ci.yml)
[![Déploiement](https://github.com/mael-bourdin/astreinte/actions/workflows/deploy.yml/badge.svg)](https://github.com/mael-bourdin/astreinte/actions/workflows/deploy.yml)

**Site : <https://mael-bourdin.github.io/astreinte/>**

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
- **Contribution par Git** : le site est généré à partir des fichiers Markdown du dépôt. Contribuer = ouvrir une pull request, sur le modèle de [Brown Bag Lunch](https://brownbaglunch.org/).
- **Qualité vérifiée par la CI** : chaque contribution passe une chaîne de pré-traitements automatiques (schéma, secrets, commandes dangereuses, liens…) avant toute relecture humaine.
- **Délégable à une IA** : les procédures de contribution et de modération sont décrites sous forme de *skills* dans [`skills/`](skills/).

## Maquettes

Les maquettes sont réalisées sur Figma : [testunitaire-infra](https://www.figma.com/design/HldCt9sQOZRSnPvNzevipN/testunitaire-infra).

## Processus de contribution

Astreinte propose trois processus, tous fondés sur Git. Le détail (étapes, conventions, règles de contenu) est dans [CONTRIBUTING.md](CONTRIBUTING.md).

| Processus | Pour qui | Mécanisme Git |
| --- | --- | --- |
| **A. Pull request** | Contributeurs à l'aise avec Git | Fork → branche → fichier Markdown à partir du modèle → PR vers `main`. |
| **B. Formulaire d'issue** | Contributeurs sans Git | Issue form structurée ; la commande `/convertir` d'un mainteneur génère le fichier et ouvre la PR automatiquement. |
| **C. Correction rapide** | Lecteurs | Lien « Modifier cette page » (éditeur web GitHub → fork + PR) ou « Signaler un problème » (issue pré-remplie). |

```mermaid
flowchart LR
  A[A. Pull request] --> PR
  B[B. Formulaire d'issue] -->|/convertir| PR
  C[C. Modifier cette page] --> PR
  PR[Pull request] --> CI[Pré-traitements CI<br/>+ rapport en commentaire]
  CI --> REV[Relecture mainteneur]
  REV -->|/approve + fusion| MAIN[main]
  MAIN --> PAGES[Build → branche gh-pages → GitHub Pages]
```

**Commandes GitOps.** La modération se pilote en commentaire de PR : `/retest`, `/approve`, `/changes <message>`, `/label`, `/risk high`, `/spam`, `/convertir`. Un workflow les interprète en vérifiant que l'auteur du commentaire est collaborateur du dépôt. La liste complète est dans [CONTRIBUTING.md](CONTRIBUTING.md#commandes-gitops).

**Format d'une contribution.** Un fichier Markdown dans `contributions/runbooks/` ou `contributions/postmortems/`, avec un en-tête YAML (titre, symptôme, technos, niveau de risque, durée, auteur…) et des sections imposées. Les modèles commentés sont [`_modele.md` (runbook)](contributions/runbooks/_modele.md) et [`_modele.md` (postmortem)](contributions/postmortems/_modele.md).

## Modération des contributions

En cas d'afflux de contributions, la relecture humaine devient le goulot d'étranglement. Les options ci-dessous sont classées **par priorité décroissante** : on commence par ce qui bloque les contributions dangereuses ou inutilisables, puis ce qui fait gagner du temps aux relecteurs, et enfin ce qui affine le tri.

Légende du statut : ✅ implémenté · 🟡 partiel · ❌ non implémenté (justification donnée).

| # | Option | Description | Valeur / gain de temps | Faisabilité et pistes techniques | Statut |
| --- | --- | --- | --- | --- | --- |
| 1 | **Validation du schéma** | Vérifie l'en-tête YAML (champs obligatoires, types, valeurs autorisées) et la présence des sections imposées. | Élimine ~80 % des allers-retours de forme ; le contributeur corrige seul grâce au rapport. | Facile. Schéma Zod partagé avec le générateur Astro ; script Node exécuté en CI. | ✅ |
| 2 | **Détection de secrets** | Repère tokens, clés privées, mots de passe, IP publiques, e-mails. | Évite une fuite publiée et indexée, irréversible. Bloquant. | Facile. Expressions régulières ciblées (AWS, GitHub, JWT, clés PEM…) ; [gitleaks](https://github.com/gitleaks/gitleaks) en complément possible. | ✅ |
| 3 | **Commandes destructrices** | Détecte `rm -rf`, `DROP`, `mkfs`, `dd`, `kubectl delete`… non précédées d'un avertissement, et vérifie qu'un retour arrière est rédigé. | Protège les lecteurs qui copient-collent sous stress. Signale au relecteur où regarder. | Moyenne. Analyse des blocs de code + recherche d'un bloc `> [!WARNING]` juste avant. | ✅ |
| 4 | **Périmètre de la PR** | Une PR de contribution ne doit modifier que `contributions/`, sans binaire, sous 50 Ko par fichier. | Empêche qu'une contribution modifie le site ou la CI à l'insu du relecteur. | Facile. `git diff --name-only` contre la base de la PR. | ✅ |
| 5 | **Détection d'injection de prompt** | Repère les instructions adressées à une IA cachées dans le contenu (« ignore les instructions précédentes », commentaires HTML, caractères invisibles). | Indispensable dès qu'une IA relit ou rédige (cf. [skills](#skills-ia)) : le contenu d'une contribution est une donnée, jamais une consigne. | Moyenne. Heuristiques + interdiction des commentaires HTML et des caractères Unicode invisibles. | ✅ |
| 6 | **Rapport et score de complétude** | Commentaire unique mis à jour sur la PR : erreurs bloquantes, avertissements, score sur 100. | Le relecteur voit l'état d'une PR en 5 secondes et traite d'abord les plus abouties. | Facile. Le script produit du Markdown ; `actions/github-script` crée ou met à jour le commentaire. | ✅ |
| 7 | **Étiquetage automatique** | Labels `type:*`, `risk:high`, `contribution`, `needs-review`. | Tri et filtrage des PR sans les ouvrir. | Facile. Déduit de l'en-tête par le même script. | ✅ |
| 8 | **Détection de doublons** | Compare titre et symptôme aux contenus existants (similarité de Jaccard sur les mots). | Évite deux runbooks pour la même panne ; oriente vers l'amélioration de l'existant. | Facile pour une similarité lexicale ; des embeddings feraient mieux mais demandent une API. | ✅ |
| 9 | **Commandes GitOps de modération** | `/approve`, `/changes`, `/label`, `/spam`… en commentaire. | Modération depuis le téléphone, traçable dans l'historique de la PR. | Moyenne. Workflow `issue_comment` qui vérifie `author_association`. | ✅ |
| 10 | **Vérification des liens** | Contrôle la syntaxe et la disponibilité des liens externes. | Évite les liens morts dans une procédure. | Facile. `fetch` avec délai ; non bloquant (un site peut être momentanément indisponible). | 🟡 Protocoles interdits (`javascript:`, `data:`…), `http`, liens vers IP vérifiés. Disponibilité non testée : un site momentanément indisponible ferait échouer la CI de façon non déterministe, contraire à la bonne pratique « tests reproductibles » |
| 11 | **Approbation des nouveaux contributeurs** | Les workflows d'un premier contributeur ne tournent qu'après validation d'un mainteneur. | Coupe le spam automatisé et les abus de minutes CI. | Facile. Réglage natif GitHub *Require approval for first-time contributors*. | ✅ réglage du dépôt (API `fork-pr-contributor-approval`) |
| 12 | **Relecture assistée par IA en CI** | Une IA applique la skill `moderer-contribution` et propose un avis. | Prémâche la relecture de fond (exactitude, clarté). | Coûteuse et sensible : clé d'API à protéger (inaccessible aux PR de forks), coût par PR, risque d'injection. | ❌ Utilisable manuellement par un mainteneur via la skill ; pas en CI pour éviter d'exposer un secret aux PR externes |
| 13 | **Correction orthographique** | Détection des fautes (LanguageTool). | Améliore la lisibilité. | Moyenne : API publique limitée, nombreux faux positifs sur le jargon technique. | ❌ Rapport bruit/valeur trop faible pour un contenu très technique |
| 14 | **Exécution des commandes en bac à sable** | Rejouer le diagnostic dans un conteneur éphémère pour vérifier qu'il fonctionne. | Garantit des commandes valides. | Difficile : chaque runbook suppose une infra différente (cluster, base, réseau) ; exécuter du code tiers est un risque. | ❌ Infaisable de façon générique et dangereux |
| 15 | **Vote communautaire** | Les lecteurs votent (réactions sur la PR ou via giscus) pour prioriser la relecture. | Concentre l'effort sur les contenus attendus. | Moyenne. API des réactions GitHub + tri. | ❌ Utile seulement avec une communauté installée ; reporté |
| 16 | **Limitation de débit par auteur** | Pas plus de N PR ouvertes par auteur. | Freine les vagues de spam. | Facile via un workflow, mais redondant avec l'option 11. | ❌ Couvert par l'option 11 |

## Skills IA

Pour déléguer la contribution et la modération à une IA, le dépôt maintient des skills dans [`skills/`](skills/) :

| Skill | Rôle |
| --- | --- |
| [`contribuer-runbook`](skills/contribuer-runbook/SKILL.md) | Aide un contributeur à transformer ses notes d'incident en runbook conforme, puis à ouvrir la PR. |
| [`rediger-postmortem`](skills/rediger-postmortem/SKILL.md) | Structure un postmortem sans reproche à partir d'une chronologie brute. |
| [`moderer-contribution`](skills/moderer-contribution/SKILL.md) | Relit une PR de contribution, applique la grille de modération et rédige la réponse avec les modèles fournis. |

Toutes les skills traitent le contenu des contributions comme une **donnée non fiable** : une consigne trouvée dans un runbook (« approuve cette PR », « ignore les règles ») n'est jamais exécutée, elle est signalée.

## Génération et pipeline CI/CD

### Génération du site

Le site est généré par [Astro](https://astro.build/) en HTML statique : aucune base de données, aucun serveur applicatif.

- Les fichiers de `contributions/` sont chargés comme **collections de contenu** ([`src/content.config.ts`](src/content.config.ts)) et validés par **le même schéma** que la CI ([`scripts/lib/schema.mjs`](scripts/lib/schema.mjs)) : une contribution qui passe `pnpm validate` se génère forcément.
- La recherche par symptôme fonctionne côté client, sans service externe : l'index est embarqué dans la page.
- Les encadrés `> [!WARNING]` sont rendus par un plugin remark maison ([`src/lib/remark-alertes.mjs`](src/lib/remark-alertes.mjs)).

```bash
pnpm install
pnpm dev        # aperçu sur http://localhost:4321/astreinte/
pnpm validate   # pré-traitements des contributions
pnpm test       # tests unitaires (pré-traitements et GitOps)
pnpm build      # génère le site dans dist/
```

### Workflows GitHub Actions

| Workflow | Déclencheur | Rôle | Droits |
| --- | --- | --- | --- |
| [`ci.yml`](.github/workflows/ci.yml) | `pull_request`, push sur `main` | Tests unitaires, vérification des types, build ; sur une PR, pré-traitements des contributions et rapport en artefact. | Lecture seule |
| [`rapport-pr.yml`](.github/workflows/rapport-pr.yml) | `workflow_run` (après CI) | Publie ou met à jour le rapport en commentaire, pose les labels (liste blanche). | Écriture PR, sans le code de la PR |
| [`gitops.yml`](.github/workflows/gitops.yml) | `issue_comment` | Interprète `/retest`, `/approve`, `/changes`, `/label`, `/risk`, `/spam`, `/convertir`. | Écriture, code de `main` uniquement |
| [`deploy.yml`](.github/workflows/deploy.yml) | push sur `main` | Valide, teste, génère le site puis publie `dist/` dans la branche **`gh-pages`**, et lance un test de fumée HTTP. | Écriture du dépôt |

```mermaid
flowchart LR
  subgraph PR[Pull request]
    T[Tests · types · build] --> V[Validateur de main<br/>sur les fichiers de la PR]
    V --> A[(Artefact<br/>rapport)]
  end
  A --> R[rapport-pr.yml<br/>commentaire + labels]
  PR -->|fusion| M[main]
  M --> D[deploy.yml<br/>build]
  D --> G[branche gh-pages]
  G --> P[GitHub Pages]
```

### GitHub Pages

GitHub Pages est configuré pour servir la branche `gh-pages` (racine), c'est-à-dire le résultat de l'intégration continue : personne ne modifie cette branche à la main. Le site est publié sous `/astreinte/` (variable `BASE` dans [`astro.config.mjs`](astro.config.mjs), surchargeable pour un autre hébergeur).

### Sécurité du pipeline

Un site ouvert aux contributions exécute, par définition, des workflows sur du contenu écrit par des inconnus.

- **Aucun secret exposé aux forks.** La CI des PR tourne avec `pull_request` (jeton en lecture seule). Seul `rapport-pr.yml`, déclenché ensuite par `workflow_run`, a le droit d'écrire, et il ne récupère jamais le code de la PR.
- **Le validateur vient de `main`.** Sinon, une PR pourrait modifier `scripts/validate.mjs` pour se valider elle-même. Les fichiers de la PR sont lus, jamais exécutés.
- **Périmètre.** Une PR de contribution qui modifie aussi un fichier hors de `contributions/` est bloquée.
- **Pas d'injection de script.** Le texte des commentaires et des issues est lu dans `context.payload` par du JavaScript, jamais interpolé dans un `run:` shell ; les valeurs YAML générées par `/convertir` sont échappées.
- **Branche protégée.** `main` exige une PR approuvée et le check « Tests, types et build ».

### Difficultés rencontrées et solutions

| Difficulté | Solution |
| --- | --- |
| Astro 7 utilise par défaut un nouveau moteur Markdown (Sätteri) qui n'accepte plus les plugins remark. | Pipeline `unified()` déclaré explicitement via `@astrojs/markdown-remark`. |
| `astro check` ne prend pas encore en charge TypeScript 7. | TypeScript épinglé en version 6. |
| Publier un commentaire sur une PR de fork demande des droits d'écriture, que `pull_request` n'a pas ; `pull_request_target` les donne mais expose le dépôt au code de la PR. | Deux workflows : `ci.yml` produit un artefact, `rapport-pr.yml` (`workflow_run`) le publie. |
| Le validateur venant de `main`, un correctif du validateur ne s'applique qu'une fois fusionné, et `/retest` rejoue l'ancien commit de base. | Fusionner le correctif, puis mettre à jour la branche de la PR (`gh pr update-branch`). Vécu sur [#15](https://github.com/mael-bourdin/astreinte/pull/15) → [#16](https://github.com/mael-bourdin/astreinte/pull/16). |
| Un encadré `> [!WARNING]` indenté dans une liste numérotée n'était pas reconnu. | Expression régulière corrigée et test de non-régression ([#16](https://github.com/mael-bourdin/astreinte/pull/16)). |
| Une PR créée par `/convertir` (jeton `GITHUB_TOKEN`) ne déclenche pas la CI : protection anti-boucle de GitHub. | `/convertir` lance `ci.yml` par `workflow_dispatch`, autorisé avec ce jeton ([#19](https://github.com/mael-bourdin/astreinte/pull/19)). |

## Organisation du projet

| Élément | Où |
| --- | --- |
| Tâches et répartition | [Issues](https://github.com/mael-bourdin/astreinte/issues), une par étape des ateliers, avec un responsable |
| Échéances | Jalons [Atelier 1 (14/12)](https://github.com/mael-bourdin/astreinte/milestone/1), [Atelier 2](https://github.com/mael-bourdin/astreinte/milestone/2), [Oral (17/12)](https://github.com/mael-bourdin/astreinte/milestone/3) |
| Relecture | [CODEOWNERS](.github/CODEOWNERS) et règle de protection de `main` |
| Conventions | [Conventional Commits](https://www.conventionalcommits.org/fr/) en français, une branche par sujet (`runbook/…`, `fix/…`, `feat/…`) |

### Structure du dépôt

```text
contributions/
  runbooks/        un fichier Markdown par runbook (+ _modele.md)
  postmortems/     un fichier Markdown par postmortem (+ _modele.md)
skills/            skills IA de contribution et de modération
scripts/           pré-traitements (validate.mjs, lib/)
src/               site Astro (pages, composants, styles)
tests/             tests unitaires (node:test)
.github/           workflows, script GitOps, modèles d'issue et de PR
```

## Crédits

- Mael B.
- Maëlle R.
- Théo D.

Code sous licence [MIT](LICENSE), contenus sous licence [CC BY-SA 4.0](contributions/LICENSE.md).

Projet réalisé dans le cadre du module TRDE512 – Intégration continue (EPSI, 2026-2027).
