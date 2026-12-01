---
titre: "Pod en CrashLoopBackOff sur Kubernetes"
symptome: "Alerte KubePodCrashLooping : un pod redémarre en boucle, statut CrashLoopBackOff"
resume: "Lire les logs du conteneur précédent, identifier la cause (configuration, mémoire, sonde) et revenir à la dernière version saine."
technos: [kubernetes]
risque: moyen
duree: 15
auteur: "Théo D."
github: "TheoDlcq"
date: 2026-12-01
---

## Symptôme

`kubectl get pods` affiche `CrashLoopBackOff` et un compteur `RESTARTS` qui augmente. Kubernetes espace les redémarrages jusqu'à 5 minutes.

## Diagnostic

1. Lire les logs du conteneur **précédent**, celui qui a planté :
   ```bash
   kubectl logs <pod> -n <namespace> --previous --tail=50
   ```
2. Lire la raison de la dernière terminaison et les événements :
   ```bash
   kubectl describe pod <pod> -n <namespace>
   ```
   Dans `Last State`, repérez `Reason` et `Exit Code` :
   | Indice | Cause probable |
   | --- | --- |
   | `OOMKilled`, code 137 | Limite mémoire trop basse ou fuite |
   | Code 1 + erreur de configuration dans les logs | Variable, secret ou ConfigMap manquant |
   | `Liveness probe failed` dans les événements | Sonde trop stricte ou démarrage lent |
3. Vérifier si un déploiement récent coïncide :
   ```bash
   kubectl rollout history deployment/<deploiement> -n <namespace>
   ```

## Remédiation

1. **Régression liée à un déploiement** : revenir à la révision précédente.

   > [!WARNING]
   > Le retour arrière redéploie l'ancienne image : vérifiez qu'aucune migration de base de données incompatible n'a été appliquée entre-temps.

   ```bash
   kubectl rollout undo deployment/<deploiement> -n <namespace>
   kubectl rollout status deployment/<deploiement> -n <namespace>
   ```
2. **OOMKilled** : augmentez `resources.limits.memory` dans le manifeste versionné, puis redéployez par le pipeline habituel.
3. **Sonde de vie** : ajoutez une `startupProbe` ou augmentez `initialDelaySeconds` si l'application démarre lentement.

## Retour arrière

Un `rollout undo` se défait par un autre `rollout undo` (il bascule entre les deux dernières révisions) ou avec `--to-revision=<n>`.

## Prévention

- Déployer avec une stratégie progressive (`maxUnavailable: 0`) pour qu'une version cassée ne remplace jamais tous les pods.
- Alerter sur `kube_pod_container_status_restarts_total` en hausse, pas seulement sur l'état CrashLoopBackOff.
