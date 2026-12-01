---
# Titre court, formulé comme le problème rencontré
titre: "Disque /var plein sur un serveur PostgreSQL"
# Le symptôme tel qu'il apparaît dans l'alerte (sert à la recherche)
symptome: "Alerte : utilisation du disque /var supérieure à 90 %"
# Une à deux phrases qui résument la procédure (160 caractères max)
resume: "Identifier ce qui remplit /var, libérer de l'espace sans perdre de WAL, puis prévenir la récidive."
# Technologies concernées, en minuscules
technos: [postgresql, linux]
# Impact potentiel des commandes : faible | moyen | eleve
risque: moyen
# Durée estimée de la procédure, en minutes
duree: 20
# Prénom + initiale du nom, et pseudo GitHub
auteur: "Prénom N."
github: "pseudo-github"
date: 2026-12-01
---

## Symptôme

Ce que voit la personne d'astreinte : alerte, message d'erreur, comportement.

## Diagnostic

1. Première vérification, avec la commande et ce qu'on doit observer.

## Remédiation

1. Étape de correction.

## Retour arrière

Comment annuler la remédiation si elle aggrave la situation.

## Prévention

Ce qui évite que l'alerte sonne à nouveau.
