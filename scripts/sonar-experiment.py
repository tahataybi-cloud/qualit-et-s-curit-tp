"""Expérience locale reproductible, token éphémère uniquement en mémoire.

Prérequis : Python 3, Docker, SonarQube neuf (admin/admin), npm ci.
Les identifiants admin initiaux sont modifiés ; le nouveau mot de passe local
est placé dans preuves/acces-sonar.txt, ignoré par Git. Aucun token n'est écrit.
"""
import base64
import json
import os
from pathlib import Path
import secrets
import subprocess
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'preuves'
OUT.mkdir(exist_ok=True)
password_file = OUT / 'acces-sonar.txt'
password = password_file.read_text().strip() if password_file.exists() else 'admin'


def api(endpoint, data=None, method=None):
    headers = {'Authorization': 'Basic ' + base64.b64encode(('admin:' + password).encode()).decode()}
    body = urllib.parse.urlencode(data).encode() if data is not None else None
    req = urllib.request.Request('http://localhost:9000/api/' + endpoint, body, headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as response:
        raw = response.read()
        return json.loads(raw) if raw else {}


if password == 'admin':
    new_password = secrets.token_urlsafe(24)
    api('users/change_password', {'login': 'admin', 'previousPassword': password, 'password': new_password})
    password = new_password
    password_file.write_text(password)

token_name = 'atelier-local-' + secrets.token_hex(4)
token = api('user_tokens/generate', {'name': token_name})['token']
environment = dict(os.environ, SONAR_TOKEN=token)
original = (ROOT / 'src/utils.js').read_bytes()
bad = """function genererToken() {
  return Math.random().toString(36).slice(2);
}
function classer(note) {
  var inutile = 'ancien code';
  if (note == 20 || note == 20) return 'parfait';
  if (note >= 10) return 'admis';
  return 'refusé';
}
module.exports = { genererToken, classer };
"""


def run(label, command):
    start = time.monotonic()
    result = subprocess.run(command, cwd=ROOT, env=environment, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    (OUT / (label + '.txt')).write_bytes(result.stdout)
    print(label, 'exit=', result.returncode, 'seconds=', round(time.monotonic() - start, 2), flush=True)
    return result.returncode


def scan(label, version):
    run(label, ['docker', 'run', '--rm', '--add-host=host.docker.internal:host-gateway',
                '-e', 'SONAR_HOST_URL=http://host.docker.internal:9000', '-e', 'SONAR_TOKEN',
                '-v', str(ROOT) + ':/usr/src', 'sonarsource/sonar-scanner-cli',
                '-Dsonar.projectVersion=' + version, '-Dsonar.qualitygate.wait=true',
                '-Dsonar.scm.disabled=true'])
    gate = api('qualitygates/project_status?projectKey=atelier-tests')
    (OUT / (label + '-gate.json')).write_text(json.dumps(gate, indent=2))
    measures = api('measures/component?component=atelier-tests&metricKeys=coverage,bugs,vulnerabilities,code_smells,security_hotspots')
    (OUT / (label + '-mesures.json')).write_text(json.dumps(measures, indent=2))
    print(label, gate['projectStatus']['status'], flush=True)


try:
    run('couverture-reference', ['npm.cmd', 'run', 'test:cov'])
    scan('sonar-reference', '1.0')
    api('new_code_periods/set', {'project': 'atelier-tests', 'type': 'PREVIOUS_VERSION'})
    # Appliquer les conditions même aux petits changements pédagogiques (<20 lignes).
    api('settings/set', {'key': 'sonar.qualitygate.ignoreSmallChanges', 'value': 'false', 'component': 'atelier-tests'})
    (ROOT / 'src/utils.js').write_text(bad)
    run('tests-rouges', ['npm.cmd', 'run', 'test:cov'])
    scan('sonar-rouge', '1.1')
finally:
    (ROOT / 'src/utils.js').write_bytes(original)
    try:
        run('tests-verts', ['npm.cmd', 'run', 'test:cov'])
        scan('sonar-vert', '1.1')
    finally:
        api('user_tokens/revoke', {'name': token_name})
