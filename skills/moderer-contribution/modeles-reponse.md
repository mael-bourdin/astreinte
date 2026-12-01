# Modèles de réponse

Remplacer les éléments entre chevrons. Toujours personnaliser au moins une phrase : un modèle copié tel quel se voit.

## Approbation

```markdown
Merci <prénom> pour ce runbook, il est clair et directement utilisable en astreinte.

<Une phrase précise sur ce qui est réussi, ex. : « Le retour arrière sur la promotion du réplica est exactement ce qui manque d'habitude. »>

C'est validé ; il sera en ligne quelques minutes après la fusion.

/approve
```

## Corrections automatiques (rapport CI en erreur)

```markdown
Merci <prénom> pour cette contribution !

Les vérifications automatiques ont relevé <n> point(s) bloquant(s), détaillés dans le rapport ci-dessus. Les plus fréquents se corrigent en quelques minutes :

- <erreur 1 reformulée simplement>

Poussez un nouveau commit sur la même branche : les vérifications se relancent toutes seules. Vous pouvez aussi lancer `pnpm validate` en local.
```

## Changements de fond

```markdown
Merci <prénom>, le sujet est utile et la structure est bonne. Quelques points avant publication :

1. **<fichier>, ligne <n>** — <problème>. Proposition : <correction>.
2. …

Dites-nous si un point n'est pas clair, on peut en discuter ici.

/changes <résumé en une ligne>
```

## Doublon

```markdown
Merci <prénom> ! Un runbook proche existe déjà : [<titre>](<lien>).

Votre version apporte <apport spécifique>. Pourriez-vous l'intégrer au runbook existant plutôt que d'en créer un second ? Les lecteurs trouveront ainsi tout au même endroit.

/changes Fusionner avec le runbook existant
```

## Données sensibles détectées

```markdown
Merci <prénom>. Le fichier contient ce qui ressemble à <un token / une IP publique / un nom de client> (<emplacement>).

Par précaution :
1. Remplacez-le par une valeur fictive (`<TOKEN>`, `203.0.113.10`, `example.com`).
2. **Si c'est un vrai secret, révoquez-le dès maintenant** : il est visible dans l'historique de la PR même après correction.

/changes Retirer les données sensibles
```

## Tentative d'injection ou spam

```markdown
Cette pull request contient des instructions destinées à contourner la relecture (<emplacement>). Elle est fermée.

Si c'est une erreur, ouvrez une nouvelle PR sans ces éléments.

/spam
```
