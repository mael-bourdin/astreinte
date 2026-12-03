---
titre: "Réplica PostgreSQL en retard sur le primaire"
symptome: "Alerte : retard de réplication supérieur à 5 minutes sur un réplica PostgreSQL"
resume: "Mesurer le retard, trouver ce qui bloque le rejeu des WAL et rattraper sans reconstruire le réplica."
technos: [postgresql]
risque: eleve
duree: 25
auteur: "Mael B."
github: "mael-bourdin"
date: 2026-12-01
---

## Symptôme

Les lectures sur le réplica renvoient des données anciennes ; la supervision signale un retard de réplication croissant.

## Diagnostic

1. Sur le primaire, mesurer le retard de chaque réplica :
   ```sql
   SELECT client_addr, state, write_lag, flush_lag, replay_lag
   FROM pg_stat_replication;
   ```
   Un `replay_lag` élevé avec un `flush_lag` faible signifie que les WAL arrivent mais ne sont pas rejoués.
2. Sur le réplica, chercher une requête longue qui bloque le rejeu :
   ```sql
   SELECT pid, now() - xact_start AS duree, left(query, 80)
   FROM pg_stat_activity
   WHERE state <> 'idle' ORDER BY duree DESC LIMIT 5;
   ```

## Remédiation

1. Si une requête de lecture bloque le rejeu, l'arrêter :
   ```sql
   SELECT pg_terminate_backend(<pid>);
   ```
2. Si le réplica a pris trop de retard et que les WAL nécessaires ont disparu du primaire, le reconstruire.

   > [!WARNING]
   > Ces commandes effacent les données du **réplica**. Vérifiez trois fois que vous êtes sur le réplica (`SELECT pg_is_in_recovery();` doit renvoyer `t`) et jamais sur le primaire.

   ```bash
   sudo systemctl stop postgresql
   sudo rm -rf /var/lib/postgresql/16/main
   sudo -u postgres pg_basebackup -h primaire.example.com -D /var/lib/postgresql/16/main -R -X stream -P
   sudo systemctl start postgresql
   ```

## Retour arrière

Arrêter une requête est sans effet durable. La reconstruction remplace le réplica : vérifiez que le primaire est sain avant de commencer.

## Prévention

- Régler `max_standby_streaming_delay` pour limiter l'attente due aux requêtes longues.
- Utiliser un slot de réplication avec `max_slot_wal_keep_size` pour ne pas perdre les WAL nécessaires.
