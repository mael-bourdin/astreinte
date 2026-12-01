---
titre: "Certificat TLS expiré sur nginx"
symptome: "Les navigateurs affichent NET::ERR_CERT_DATE_INVALID, la sonde HTTPS est en échec"
resume: "Confirmer l'expiration, renouveler le certificat avec certbot, recharger nginx sans coupure et vérifier la chaîne servie."
technos: [nginx, tls, certbot]
risque: faible
duree: 10
auteur: "Maëlle R."
github: "MaelleROB"
date: 2026-12-01
---

## Symptôme

Les utilisateurs voient une erreur de certificat ; la sonde HTTPS de supervision échoue avec `certificate has expired`.

## Diagnostic

1. Lire les dates du certificat réellement servi (et non du fichier sur disque) :
   ```bash
   echo | openssl s_client -connect app.example.com:443 -servername app.example.com 2>/dev/null \
     | openssl x509 -noout -dates -issuer
   ```
   `notAfter` dans le passé confirme l'expiration.

2. Vérifier pourquoi le renouvellement automatique n'a pas eu lieu :
   ```bash
   sudo systemctl list-timers 'certbot*'
   sudo journalctl -u certbot.service --since "-3 days" | tail -30
   ```
   Causes fréquentes : port 80 fermé (challenge HTTP-01 impossible), enregistrement DNS modifié, timer désactivé.

## Remédiation

1. Renouveler :
   ```bash
   sudo certbot renew --cert-name app.example.com
   ```
2. Tester la configuration, puis recharger nginx sans couper les connexions :
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```
3. Relancer la commande du diagnostic n° 1 : `notAfter` doit être dans environ 90 jours.

## Retour arrière

`reload` conserve l'ancienne configuration si `nginx -t` échoue : aucun retour arrière n'est nécessaire. Si le nouveau certificat pose problème, certbot garde les versions précédentes dans `/etc/letsencrypt/archive/` ; repointez le lien de `live/` vers la précédente puis rechargez.

## Prévention

- Superviser la date d'expiration du certificat **servi** (sonde blackbox exporter `probe_ssl_earliest_cert_expiry`), avec une alerte à J-14.
- Ajouter un hook de déploiement certbot : `--deploy-hook "systemctl reload nginx"`.
