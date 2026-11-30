$ErrorActionPreference = 'Stop'
function Check-Exit { if ($LASTEXITCODE -ne 0) { throw 'Commande Docker/Trivy en échec. Consulter sa sortie.' } }
New-Item -ItemType Directory -Force preuves | Out-Null
docker build -f Dockerfile.naif -t atelier-app:naif .
Check-Exit
docker build -t atelier-app:1.0 .
Check-Exit
foreach ($tag in @('naif', '1.0')) {
  docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache aquasec/trivy:latest image --severity HIGH,CRITICAL --format json "atelier-app:$tag" | Out-File -Encoding utf8 "preuves/trivy-$tag.json"
  Check-Exit
}
docker images atelier-app --format '{{.Repository}}:{{.Tag}} {{.Size}}' | Tee-Object preuves/tailles.txt
docker run --rm atelier-app:1.0 whoami
Check-Exit
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock -v trivy-cache:/root/.cache aquasec/trivy:latest image --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed atelier-app:1.0
Check-Exit
