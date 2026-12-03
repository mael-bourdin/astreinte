---
titre: "Redis refuse les écritures : maxmemory atteint"
symptome: "Erreur applicative : OOM command not allowed when used memory > 'maxmemory'"
resume: "Mesurer l'occupation mémoire de Redis, identifier les clés volumineuses et choisir une politique d'éviction adaptée."
technos: ["redis"]
risque: moyen
duree: 15
auteur: "Mael B."
github: "mael-bourdin"
date: 2026-12-01
---

## Symptôme

Erreur applicative : OOM command not allowed when used memory > 'maxmemory'

## Diagnostic

1. Mesurer la mémoire utilisée et la limite :
   ```bash
   redis-cli INFO memory | grep -E "used_memory_human|maxmemory_human|maxmemory_policy"
   ```
2. Repérer les clés les plus volumineuses (sans bloquer le serveur) :
   ```bash
   redis-cli --bigkeys
   ```

## Remédiation

1. Si Redis sert de cache, autoriser l'éviction des clés les moins utilisées :
   ```bash
   redis-cli CONFIG SET maxmemory-policy allkeys-lru
   ```
2. Si Redis stocke des données à conserver, augmenter `maxmemory` dans la limite de la RAM disponible plutôt que d'activer l'éviction.

## Retour arrière

Remettre la politique précédente relevée au diagnostic avec `redis-cli CONFIG SET maxmemory-policy <valeur>`.

## Prévention

Alerter quand `used_memory` dépasse 80 % de `maxmemory`, et poser un TTL sur toutes les clés de cache.
