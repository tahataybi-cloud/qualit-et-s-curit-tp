param([string]$Version = '1.1')
$ErrorActionPreference = 'Stop'
if (-not $env:SONAR_TOKEN) { throw 'Définir SONAR_TOKEN dans ce terminal, sans le sauvegarder dans le dépôt.' }
docker run --rm --add-host=host.docker.internal:host-gateway -e SONAR_HOST_URL=http://host.docker.internal:9000 -e SONAR_TOKEN -v "${PWD}:/usr/src" sonarsource/sonar-scanner-cli "-Dsonar.projectVersion=$Version" -Dsonar.qualitygate.wait=true
if ($LASTEXITCODE -ne 0) { throw 'Analyse SonarQube ou Quality Gate en échec.' }
