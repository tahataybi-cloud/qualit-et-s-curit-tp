# Compte rendu — Atelier 2 : qualité et sécurité

Projet : atelier-tests. Branche : atelier2. Réalisation locale du 30 novembre 2026.

## Périmètre et résultats vérifiés

Le dossier initial ne contenait pas l'Atelier 1. Une base Express/PostgreSQL a été reconstruite avec un panier, une connexion de démonstration et une API utilisateurs. Les requêtes SQL sont paramétrées ; l'en-tête X-Powered-By est désactivé.

- 12 tests unitaires et 8 tests d'intégration passent, soit 20 tests Jest.
- Couverture : 100 % des instructions, branches, fonctions et lignes mesurées. Le démarrage du serveur est exclu, comme dans le sujet.
- Deux parcours E2E Chromium passent : connexion acceptée et refusée.
- Audit initial : 18 alertes modérées dans l'arbre de Jest. `npm audit fix` ne suffisait pas ; des overrides vers glob 15 et minimatch 11.0.9 ont corrigé l'arbre. Les tests ont été rejoués avec succès après correction.
- Audit final : zéro vulnérabilité, y compris les dépendances de développement. L'audit d'une copie isolée avec lodash 4.17.15 retourne 1 ; celui du projet corrigé retourne 0.
- SonarQube 26.11 : référence verte, expérience rouge, puis état corrigé vert. Le test de format du jeton échoue réellement avant correction.
- SonarQube final : zéro bug, zéro vulnérabilité, zéro code smell et zéro hotspot ; couverture 100 %. Les rapports JSON et journaux sont dans `preuves/`.

La gate rouge réellement observée comporte une condition en échec : `new_violations = 2` pour un seuil de zéro. Les métriques globales signalent un bug et une vulnérabilité. La couverture reste à 100 %, car les tests sont présents dès le début de cette expérience reconstruite. Les trois conditions rouges de l'exemple du PDF ne sont donc pas reproduites à l'identique ; aucun résultat n'a été inventé. La configuration applique les conditions aux petits changements pour rendre cet exercice vérifiable.

Le hotspot X-Powered-By n'apparaît pas dans cette version, mais la correction et son test d'intégration sont bien présents. Le token d'analyse est généré en mémoire et révoqué après les scans. Le mot de passe administrateur local se trouve dans le fichier ignoré `preuves/acces-sonar.txt` ; il n'est pas commité.

## Comparaison des contrôles

| Critère | SonarQube (SAST) | npm audit (SCA) | Trivy (image) |
| --- | --- | --- | --- |
| Analyse | Code JavaScript, tests et couverture LCOV | Dépendances directes et transitives du lockfile | Système, runtime et bibliothèques de l'image |
| Exemple réellement trouvé | Condition identique et génération de jeton défectueuse | lodash vulnérable ; glob/minimatch dans les outils de test | Failles HIGH dans les composants npm embarqués dans l'image Node initiale |
| Durée mesurée | Rouge : 153,76 s ; vert : 127,25 s, scanner et attente du verdict inclus | Rouge : 5,496 s ; vert : 4,154 s | 21,70 s, scan final hors construction |
| Gate | Quality Gate SonarQube, attente bloquante du scanner | `--audit-level=high`, code de sortie non nul | `--exit-code 1 --severity HIGH,CRITICAL` ; CI : `--ignore-unfixed` |
| Moment | Localement, après génération de la couverture | À chaque push et PR | Après réussite de `unit` |

Les durées dépendent du cache, du réseau et des ressources Docker. Le scan de référence SonarQube a pris 233,77 s, incluant le premier démarrage du scanner. Le premier téléchargement de la base Trivy est distinct du scan final.

## Image Docker

L'image naïve utilise Node 16, copie largement les fichiers et installe aussi les outils de développement en root. Elle sert uniquement de témoin et génère des avertissements de compatibilité avec les dépendances modernes.

L'image finale utilise Node 22 Alpine et deux étapes ; elle installe avec `npm ci --omit=dev`, copie seulement le nécessaire, tourne en utilisateur `node` et possède un HEALTHCHECK. Le scan initial a trouvé dix occurrences HIGH dans le npm livré par l'image de base. npm et corepack ont été retirés de l'étape finale, où ils ne sont pas utilisés : le serveur démarre directement avec Node.

Les rapports réels `trivy-naif.json`, `trivy-durcie.json` (avant retrait des outils) et `trivy-durcie-finale.json`, ainsi que `tailles.txt` et `trivy-mesure.json`, permettent de vérifier la comparaison. Les CVE sans correctif ne sont pas masquées dans les rapports comparatifs.

| Mesure réelle | Image naïve | Image durcie finale |
| --- | --- | --- |
| Taille affichée par Docker | 1,47 Go | 245 Mo |
| Occurrences HIGH | 395 | 0 |
| Occurrences CRITICAL | 17 | 0 |
| Utilisateur final | root (Dockerfile sans USER) | node (vérifié à l'exécution) |
| Gate HIGH/CRITICAL | Échec attendu | Code retour 0, sans ignorer les failles non corrigées |

L'application finale est démarrée sur le port 3000 et Docker la déclare `healthy`. Les nombres comptent les occurrences de vulnérabilités des rapports, pas nécessairement des CVE distinctes.

Le scan de configuration Trivy vérifie 27 règles sur le Dockerfile corrigé : zéro échec. Le Dockerfile naïf échoue sur deux règles : utilisateur root (HIGH, DS-0002) et absence de HEALTHCHECK (LOW, DS-0026). Le détail est conservé dans `preuves/trivy-config.json`.

## Réponses — Partie 1

**1. Bug, vulnérabilité, hotspot ?** Un bug produit un comportement incorrect ; une vulnérabilité représente une faiblesse de sécurité identifiée. Un hotspot signale une zone sensible à examiner humainement : il ne prouve pas à lui seul une faille exploitable.

**2. Pourquoi le code nouveau ?** Clean as You Code empêche l'ajout de dette à chaque changement sans bloquer immédiatement un dépôt ancien sur tout son historique. La dette existante reste visible et peut être corrigée progressivement.

**3. Pourquoi garder le token hors du fichier ?** Un fichier versionné expose le token à tous les lecteurs du dépôt et à l'historique Git. Le token est transmis par environnement ; en cas de fuite, il faut le révoquer puis le remplacer.

## Réponses — Partie 2

**1. Dépendance directe ou transitive ?** Une dépendance directe figure dans package.json ; une transitive arrive par un autre paquet. Pour corriger une transitive, il faut parfois attendre ou mettre à jour son parent, ou appliquer un override documenté et testé.

**2. Une alerte peut-elle ne pas concerner l'application ?** Le scanner reconnaît des versions vulnérables, sans prouver que le chemin affecté est accessible dans notre usage. Il faut analyser l'exposition, privilégier une mise à jour et documenter toute exception limitée et réexaminée.

## Réponses — Partie 3

**1. Pourquoi scanner l'image ?** Le code applicatif ne couvre pas toutes les couches exécutées. Le système Alpine/Debian, le runtime Node et les composants npm embarqués peuvent chacun contenir leurs propres CVE.

**2. Rôle de --exit-code 1 et choix du seuil ?** L'option transforme une détection en échec exploitable par la CI. Une gate trop stricte peut bloquer sur des failles sans correctif ; une gate trop souple laisse passer des risques importants : le seuil et les exceptions doivent être justifiés.

**3. Trois différences de durcissement ?** L'image minimale et le multi-stage réduisent les composants installés ; l'utilisateur non root limite les droits en cas de compromission. La copie sélective évite d'embarquer des fichiers privés ou inutiles ; le contrôle de santé détecte une application indisponible.

## Réponses — Partie 4

**1. Pourquoi needs: [unit] ?** Le scan d'image consomme davantage de temps et de ressources. Attendre les tests unitaires évite de construire et scanner un commit qui échoue déjà sur les comportements élémentaires.

**2. Les trois contrôles sont-ils redondants ?** Ils se complètent : SonarQube inspecte nos défauts de code et la couverture, npm audit les vulnérabilités connues des paquets JavaScript, et Trivy ajoute notamment celles du système de l'image. Une seule analyse ne remplace pas les autres.

**3. Que faire d'un faux positif ?** Vérifier et documenter la preuve, relire un hotspot avant de le déclarer Safe ou limiter une exclusion Trivy à une CVE justifiée. Toute exception doit avoir un responsable, une échéance et une révision ; ne pas désactiver globalement le contrôle.

## Livraison GitHub restante

Le workflow, Dependabot et la branche locale sont préparés. Aucun dépôt distant n'a été fourni : la publication, le lien de PR, l'activation des alertes et les captures des quatre jobs GitHub verts puis du job SCA rouge nécessitent un dépôt GitHub accessible. La réussite locale ne vaut pas exécution du workflow sur GitHub.

Les instructions de reproduction et la liste des captures figurent dans `docs/EXPERIENCES.md`. Les captures d'audit sont des rendus des sorties réellement enregistrées ; les captures SonarQube proviennent de l'interface locale.
