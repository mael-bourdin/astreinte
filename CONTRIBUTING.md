# Contribuer à Astreinte

Merci de partager ce que vous avez appris en astreinte. Il y a trois façons de contribuer ; choisissez celle qui vous convient.

| Je veux… | Processus | Git nécessaire ? |
| --- | --- | --- |
| Publier un runbook ou un postmortem | [A. Pull request](#a-pull-request) | Oui |
| Proposer un contenu sans toucher à Git | [B. Formulaire d'issue](#b-formulaire-dissue) | Non |
| Corriger ou signaler un contenu périmé | [C. Correction rapide](#c-correction-rapide) | Non (éditeur GitHub) |

---

## A. Pull request

1. **Forkez** le dépôt puis créez une branche : `git switch -c runbook/disque-var-plein`.
2. **Copiez le modèle** :
   - runbook : `contributions/runbooks/_modele.md` → `contributions/runbooks/<slug>.md`
   - postmortem : `contributions/postmortems/_modele.md` → `contributions/postmortems/<slug>.md`

   Le `<slug>` est en kebab-case, sans accent : `certificat-expire-nginx.md`.
3. **Remplissez l'en-tête** (front matter) et les sections imposées. Les champs sont décrits dans le modèle.
4. **Vérifiez en local** (facultatif mais recommandé) :
   ```bash
   pnpm install
   pnpm validate   # pré-traitements de la CI
   pnpm dev        # aperçu sur http://localhost:4321
   ```
5. **Commitez** en suivant la convention : `contenu(runbook): disque /var plein sur PostgreSQL`.
6. **Ouvrez la pull request** vers `main`. Le modèle de PR vous rappelle la checklist.

### Ce qui se passe ensuite

```mermaid
flowchart LR
  PR[Pull request ouverte] --> CI[Pré-traitements CI]
  CI -->|échec bloquant| FIX[Rapport en commentaire<br/>le contributeur corrige]
  FIX --> CI
  CI -->|succès| LBL[Étiquetage automatique<br/>type, technos, risque]
  LBL --> REV[Relecture par un mainteneur<br/>CODEOWNERS]
  REV -->|/changes| FIX
  REV -->|/approve| MERGE[Fusion dans main]
  MERGE --> DEPLOY[Build et publication<br/>GitHub Pages]
```

1. La CI exécute les **pré-traitements** (schéma, secrets, commandes dangereuses, liens, doublons…) et publie un **rapport** en commentaire de la PR, avec un score de complétude.
2. La PR est **étiquetée** automatiquement (`type:runbook`, `risk:high`…).
3. Un **mainteneur** relit le fond : exactitude technique, sécurité des commandes, ton sans reproche pour les postmortems.
4. Il pilote la suite avec des **commandes GitOps** en commentaire (voir ci-dessous).
5. Une fois fusionnée, la contribution est **en ligne en quelques minutes**.

## B. Formulaire d'issue

Pas à l'aise avec Git ? Ouvrez une issue avec le formulaire **« Proposer un runbook »**. Les champs du formulaire reprennent ceux du modèle.

Quand un mainteneur commente `/convertir` sur l'issue, un workflow génère le fichier Markdown à partir de vos réponses, ouvre la pull request à votre nom (crédit dans l'en-tête) et lie l'issue. La suite est identique au processus A.

## C. Correction rapide

Chaque page du site comporte deux liens en bas :

- **« Modifier cette page »** : ouvre le fichier dans l'éditeur web de GitHub, qui crée le fork et la PR pour vous.
- **« Signaler un problème »** : ouvre une issue pré-remplie (contenu périmé, commande erronée, lien mort).

## Commandes GitOps

Les commandes se tapent en commentaire d'une PR (ou d'une issue pour `/convertir`). Seuls les collaborateurs du dépôt peuvent utiliser les commandes de modération ; les autres sont ignorées avec un message explicatif.

| Commande | Qui | Effet |
| --- | --- | --- |
| `/retest` | Tout le monde | Relance les pré-traitements. |
| `/approve` | Mainteneurs | Ajoute `ready-to-merge`, retire `needs-review`. |
| `/changes <message>` | Mainteneurs | Ajoute `changes-requested` et republie le message. |
| `/label <nom>` / `/unlabel <nom>` | Mainteneurs | Gère les labels (liste blanche). |
| `/risk high` | Mainteneurs | Marque la contribution comme à fort impact (relecture renforcée). |
| `/spam` | Mainteneurs | Ferme la PR et ajoute le label `spam`. |
| `/convertir` | Mainteneurs | Transforme une issue « Proposer un runbook » en pull request. |

## Règles de contenu

- **Pas de secrets ni de données internes** : ni mot de passe, ni token, ni IP publique, ni nom de client. Utilisez `example.com`, `10.0.0.0/8`, `<MOT_DE_PASSE>`.
- **Commandes destructrices** (`rm -rf`, `DROP`, `mkfs`, `kubectl delete`…) : uniquement dans un bloc précédé d'un avertissement `> [!WARNING]`, avec la procédure de retour arrière.
- **Postmortems sans reproche** : on décrit des systèmes et des décisions, pas des personnes.
- **Licence** : en contribuant, vous acceptez que votre contenu soit publié sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr).

## Convention de commits

[Conventional Commits](https://www.conventionalcommits.org/fr/) en français : `type(portée): description`.

Types : `contenu`, `feat`, `fix`, `docs`, `ci`, `style`, `refactor`, `test`, `chore`.
