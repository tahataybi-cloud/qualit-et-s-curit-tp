const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'preuves');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const password = fs.readFileSync(path.join(out, 'acces-sonar.txt'), 'utf8').trim();
  await context.request.post('http://localhost:9000/api/authentication/login', { form: { login: 'admin', password } });
  await page.goto('http://localhost:9000/dashboard?id=atelier-tests');
  await page.waitForTimeout(5000);
  await page.screenshot({ path: path.join(out, 'sonarqube-vert.png'), fullPage: true });
  await page.goto('http://localhost:9000/project/activity?id=atelier-tests');
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(out, 'sonarqube-historique.png'), fullPage: true });
  for (const name of ['audit-rouge', 'audit-vert']) {
    const text = fs.readFileSync(path.join(out, name + '.txt'), 'utf8');
    const measurement = fs.readFileSync(path.join(out, name + '-mesure.json'), 'utf8');
    await page.setContent('<meta charset="utf-8"><style>body{font:18px monospace;padding:32px;background:#111827;color:#e5e7eb}pre{white-space:pre-wrap}</style><h1>' + name + '</h1><p>Sortie réelle de npm audit — expérience locale</p><pre>' + escape(measurement + '\n' + text) + '</pre>');
    await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true });
  }
  const rows = ['trivy-naif.json', 'trivy-durcie-finale.json'].map(name => {
    const data = JSON.parse(fs.readFileSync(path.join(out, name), 'utf8'));
    const vulnerabilities = (data.Results || []).flatMap(result => result.Vulnerabilities || []);
    return name + '\nHIGH : ' + vulnerabilities.filter(v => v.Severity === 'HIGH').length + '\nCRITICAL : ' + vulnerabilities.filter(v => v.Severity === 'CRITICAL').length;
  });
  const sizes = fs.readFileSync(path.join(out, 'tailles.txt'), 'utf16le');
  await page.setContent('<meta charset="utf-8"><style>body{font:20px monospace;padding:40px}pre{white-space:pre-wrap}</style><h1>Comparaison Trivy — résultats réels</h1><pre>' + escape(rows.join('\n\n') + '\n\n' + sizes) + '</pre>');
  await page.screenshot({ path: path.join(out, 'trivy-comparaison.png'), fullPage: true });
  const markdown = fs.readFileSync(path.join(root, 'docs/COMPTE_RENDU.md'), 'utf8');
  const inline = text => escape(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
  let inTable = false;
  let html = '';
  for (const line of markdown.split('\n')) {
    if (line.startsWith('|')) {
      if (/^\|[\s:|\-]+$/.test(line)) continue;
      if (!inTable) { html += '<table>'; inTable = true; }
      html += '<tr>' + line.split('|').slice(1, -1).map(cell => '<td>' + inline(cell.trim()) + '</td>').join('') + '</tr>';
      continue;
    }
    if (inTable) { html += '</table>'; inTable = false; }
    if (line.startsWith('# ')) html += '<h1>' + inline(line.slice(2)) + '</h1>';
    else if (line.startsWith('## ')) html += '<h2>' + inline(line.slice(3)) + '</h2>';
    else if (line) html += '<p>' + inline(line) + '</p>';
  }
  if (inTable) html += '</table>';
  await page.setContent('<meta charset="utf-8"><style>body{font:12px Arial;line-height:1.5;color:#172033}h1{font-size:25px}h2{font-size:17px;margin-top:24px}p{margin:7px 0;overflow-wrap:anywhere}h2{break-after:avoid}table{border-collapse:collapse;width:100%;font-size:10px;margin:12px 0}td{border:1px solid #cbd5e1;padding:6px}tr:first-child{background:#e2e8f0;font-weight:bold}code{font-size:10px}</style>' + html);
  await page.pdf({ path: path.join(root, 'docs/COMPTE_RENDU.pdf'), format: 'A4', margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' }, printBackground: true });
  await browser.close();
})().catch(error => { console.error(error.message); process.exitCode = 1; });
