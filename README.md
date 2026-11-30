# Atelier 2 — qualité et sécurité

Implémentation du sujet « Atelier 2 : qualité et sécurité sur le même projet ». Le dossier initial étant vide, la base Express/PostgreSQL et ses tests ont été reconstruits. Cette base est une démonstration pédagogique, sans gestion de session de production.

## Démarrage sous Windows

Prérequis : Node.js 22 ou supérieur, Docker Desktop lancé avec au moins 4 Go de RAM, connexion Internet.

```powershell
npm.cmd ci
docker compose up -d db
npm.cmd run test:unit
npm.cmd run test:int
npm.cmd run test:cov
npm.cmd start
```

Ouvrir <http://localhost:3000/login.html>. Compte de démonstration : `demo@example.com` / `atelier-local`. Les identifiants locaux codés en dur suivent le périmètre du sujet ; ne pas utiliser cette configuration en production.

Sous PowerShell, utiliser `npm.cmd` évite l'erreur de politique d'exécution de `npm.ps1`. Sous Linux/macOS, utiliser `npm`.

Tests navigateur : `npx.cmd playwright install chromium` puis `npm.cmd run test:e2e`. Les tests d'intégration utilisent réellement PostgreSQL et créent une table `users` de test : employer uniquement la base jetable `testdb`. `DATABASE_URL` permet de choisir une autre base de test.

## Contenu

- `src/`, `public/` : API utilisateurs paramétrée, connexion de démonstration, utilitaires corrigés.
- `tests/` : 12 tests unitaires, intégration PostgreSQL, erreurs serveur et deux parcours navigateur.
- `sonar-project.properties`, `docker-compose.yml` : analyse locale et services isolés.
- `Dockerfile` : multi-stage, dépendances production, utilisateur `node`, contrôle de santé.
- `Dockerfile.naif` : comparaison pédagogique avec Node 16, volontairement vulnérable.
- `.github/` : Dependabot npm/Docker/actions et quatre jobs CI.
- `docs/EXPERIENCES.md` : reproduction des gates rouges puis vertes et captures attendues.
- `docs/COMPTE_RENDU.md` : réponses et état des validations.

La couverture globale est bloquée sous 80 %. Le scanner PowerShell attend le verdict de la Quality Gate. Aucun token SonarQube n'est stocké dans les fichiers.

Validation locale effectuée : 20 tests Jest et 2 tests Chromium verts, couverture 100 %, audit npm sans vulnérabilité, SonarQube rouge puis vert. Trivy : image naïve 395 HIGH / 17 CRITICAL (1,47 Go), image finale 0 HIGH / 0 CRITICAL (245 Mo), utilisateur `node` et santé `healthy`.

SonarQube a été initialisé pendant la validation : utilisateur `admin`, mot de passe local dans `preuves/acces-sonar.txt` (ignoré par Git). Le token temporaire a été révoqué. Pour un nouveau scan, générer votre propre token depuis cette interface.

Lancement de tous les services : `docker compose up -d`. Arrêt sans supprimer les données : `docker compose down`. Les commandes détaillées d'analyse et de livraison figurent dans le guide des expériences.
