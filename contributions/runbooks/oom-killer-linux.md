---
titre: "Processus tué par l'OOM killer sous Linux"
symptome: "Un service s'arrête sans log applicatif ; le noyau journalise « Out of memory: Killed process »"
resume: "Confirmer l'intervention de l'OOM killer, identifier le processus gourmand et redémarrer le service avec une limite adaptée."
technos: [linux, systemd]
risque: moyen
duree: 15
auteur: "Mael B."
github: "mael-bourdin"
date: 2026-12-01
---

## Symptôme

Un service disparaît brutalement : pas d'erreur dans ses propres logs, `systemctl status` indique `status=9/KILL`.

## Diagnostic

1. Chercher la trace du noyau :
   ```bash
   sudo journalctl -k --since "-2 hours" | grep -iE "out of memory|oom-kill"
   ```
   La ligne `Killed process <pid> (<nom>)` désigne la victime ; ce n'est pas forcément le processus responsable.
2. Voir qui consomme la mémoire maintenant :
   ```bash
   ps -eo pid,comm,rss --sort=-rss | head -10
   free -h
   ```
3. Vérifier si le service a une limite systemd :
   ```bash
   systemctl show <service> -p MemoryMax -p MemoryHigh
   ```

## Remédiation

1. Redémarrer le service tué :

   > [!WARNING]
   > Si la machine est encore à court de mémoire, le redémarrage peut déclencher un nouvel OOM. Libérez d'abord la mémoire (étape 2 du diagnostic).

   ```bash
   sudo systemctl restart <service>
   ```
2. Si un autre processus est responsable, encadrez-le plutôt que la victime :
   ```bash
   sudo systemctl set-property <service-gourmand> MemoryHigh=2G MemoryMax=3G
   ```

## Retour arrière

Supprimez la limite ajoutée avec `sudo systemctl set-property <service-gourmand> MemoryMax=infinity MemoryHigh=infinity`.

## Prévention

- Définir `MemoryMax` pour chaque service dans son unité systemd versionnée.
- Protéger les services critiques avec `OOMScoreAdjust=-500`.
- Alerter sur la mémoire disponible (`node_memory_MemAvailable_bytes`) sous 10 %.
