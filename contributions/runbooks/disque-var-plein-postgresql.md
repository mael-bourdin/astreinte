---
titre: "Disque /var plein sur un serveur PostgreSQL"
symptome: "Alerte : utilisation du disque /var supérieure à 90 % sur un serveur de base de données"
resume: "Identifier ce qui remplit /var, libérer de l'espace sans toucher aux WAL, puis empêcher la récidive."
technos: [postgresql, linux]
risque: moyen
duree: 20
auteur: "Mael B."
github: "mael-bourdin"
date: 2026-12-01
---

## Symptôme

L'alerte de supervision signale `/var` au-delà de 90 %. Si le disque atteint 100 %, PostgreSQL ne peut plus écrire ses WAL et s'arrête avec `PANIC: could not write to file "pg_wal/..."` : chaque minute compte.

## Diagnostic

1. Mesurer l'espace réellement disponible :
   ```bash
   df -h /var
   ```
   La colonne `Avail` indique la marge restante.

2. Trouver les répertoires les plus volumineux, sans traverser d'autres systèmes de fichiers :
   ```bash
   sudo du -xh /var --max-depth=2 2>/dev/null | sort -rh | head -15
   ```
   Les coupables habituels : `/var/log`, `/var/lib/postgresql/*/main/pg_wal`, `/var/lib/postgresql/*/main/log`.

3. Si `pg_wal` est volumineux, vérifier qu'un slot de réplication inactif ne retient pas les WAL :
   ```sql
   SELECT slot_name, active,
          pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retenu
   FROM pg_replication_slots;
   ```
   Un slot `active = f` qui retient plusieurs gigaoctets est la cause.

4. Vérifier qu'aucun fichier supprimé n'est encore tenu ouvert par un processus :
   ```bash
   sudo lsof +L1 /var 2>/dev/null | head
   ```

## Remédiation

1. **Logs système** : compresser et purger ce qui dépasse 7 jours.
   ```bash
   sudo journalctl --vacuum-time=7d
   sudo find /var/log -name "*.gz" -mtime +7 -print
   ```
   Relisez la liste avant de supprimer quoi que ce soit.

2. **Slot de réplication abandonné** : confirmez avec l'équipe que le réplica associé n'existe plus.

   > [!WARNING]
   > Supprimer un slot encore utilisé casse définitivement la réplication du réplica concerné : il faudra le reconstruire.

   ```sql
   SELECT pg_drop_replication_slot('nom_du_slot');
   ```
   PostgreSQL recycle les WAL au checkpoint suivant ; forcez-le avec `CHECKPOINT;`.

3. **Fichiers supprimés mais ouverts** : redémarrez proprement le service qui les tient (souvent un agent de logs), ou tronquez le fichier via `/proc/<pid>/fd/<n>`.

Ne supprimez **jamais** de fichiers à la main dans `pg_wal` : c'est la cause la plus fréquente de base corrompue après un disque plein.

## Retour arrière

- Les purges de logs sont définitives : c'est pourquoi l'étape 1 liste avant de supprimer.
- Un slot supprimé par erreur ne se restaure pas : recréez le réplica avec `pg_basebackup` puis recréez le slot.

## Prévention

- Alerter à 80 % puis 90 %, pas seulement à 95 %.
- Superviser `pg_replication_slots` (taille retenue par slot) et définir `max_slot_wal_keep_size` (PostgreSQL 13 et plus).
- Placer `pg_wal` sur un volume dédié, distinct des logs.
