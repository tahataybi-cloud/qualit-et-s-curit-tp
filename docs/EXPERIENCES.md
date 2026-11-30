# Expériences et captures à réaliser

Ces manipulations sont pédagogiques. Restaurer l'état corrigé après chaque essai. Les valeurs du PDF sont indicatives, jamais des mesures à recopier.

## SonarQube : référence, rouge, vert

1. `docker compose up -d`, attendre le statut `UP` sur <http://localhost:9000/api/system/status>.
2. Ouvrir <http://localhost:9000>, utiliser `admin/admin` au premier lancement, changer le mot de passe et générer un User Token dans My Account → Security.
3. PowerShell : `$env:SONAR_TOKEN = 'votre-token'`. Ne pas sauvegarder cette commande avec sa valeur.
4. `npm.cmd run test:cov`, puis `powershell -ExecutionPolicy Bypass -File scripts/sonar.ps1 -Version 1.0` pour la référence.
5. Sauvegarder `src/utils.js` hors de `src`, puis remplacer temporairement son contenu par la version défectueuse du PDF : `Math.random().toString(36).slice(2)`, variable inutilisée, `var`, condition `note == 20 || note == 20`.
6. `npm.cmd run test:unit` : conserver la sortie du test du jeton rouge. Générer la couverture, puis scanner avec `-Version 1.1`. Ces deux commandes peuvent échouer : c'est le résultat attendu de l'expérience. Capturer la gate rouge et ses conditions réellement observées.
7. Restaurer le fichier corrigé, relancer couverture puis scan **avec la même version 1.1**. Capturer la gate verte. Examiner les hotspots sur Overall Code ; documenter la décision humaine.
8. Retirer temporairement le cas `[9, 'refusé']`, mesurer la baisse de couverture, puis restaurer le test.

Le périmètre New Code dépend de la version et de la configuration SonarQube. Vérifier la définition « Previous version » et la date de référence ; le nombre exact de conditions rouges du PDF n'est pas garanti.

## npm : rouge puis vert

Dans une branche d'expérience ou une copie isolée :

```powershell
npm.cmd install lodash@4.17.15
npm.cmd audit --audit-level=high
$LASTEXITCODE
npm.cmd audit fix
npm.cmd uninstall lodash
npm.cmd audit
npm.cmd ls qs
```

Capturer l'audit vulnérable, son code retour non nul, puis l'audit corrigé. La correction automatique doit être relue ; ne pas utiliser `--force` sans vérifier les changements majeurs.

## Docker et Trivy

```powershell
powershell -ExecutionPolicy Bypass -File scripts/scan-images.ps1
docker run --rm -v "${PWD}:/work" aquasec/trivy:latest config /work
docker run --rm -v "${PWD}:/work" aquasec/trivy:latest fs --scanners vuln,secret /work
```

`Dockerfile.naif` reste volontairement incorrect ; le scan global de configuration doit donc le signaler. Pour une gate de configuration portant sur le seul fichier corrigé, scanner une copie isolée de `Dockerfile`. Ne pas ignorer aveuglément les résultats.

Le script produit les deux rapports JSON, les tailles et vérifie l'utilisateur `node`. Le dernier scan bloque sur les HIGH/CRITICAL réparables ; les rapports comparatifs incluent aussi les failles sans correctif. Si le socket Docker n'est pas disponible : `docker save atelier-app:1.0 -o app.tar`, puis scanner avec `image --input /work/app.tar` et le dossier monté.

Pour le test de secret, créer temporairement un faux jeton GitHub au format indiqué dans le PDF, scanner le dossier, capturer la détection puis supprimer le fichier. Ne jamais employer de vrai jeton.

## GitHub

Créer un dépôt, configurer `origin`, pousser `atelier2` et ouvrir une PR vers `main`. Sur un dépôt vide, créer d'abord une branche `main` de référence avant la PR. Sur PR les quatre jobs doivent s'exécuter ; sur push seul, `integration` est volontairement ignoré.

Activer Dependabot alerts et security updates dans Settings → Code security. Pour prouver la gate SCA, créer une branche `test/dependance-vulnerable`, y ajouter lodash 4.17.15 et ouvrir une PR. Capturer `sca` rouge, annuler ce commit avec `git revert`, pousser et capturer le retour au vert. Ne pas fusionner la version vulnérable.

Le workflow n'exécute pas SonarQube local depuis GitHub : cette intégration est réservée à l'Atelier 3. Un job rouge échoue, mais le blocage de fusion nécessite des checks obligatoires sur la branche protégée.
