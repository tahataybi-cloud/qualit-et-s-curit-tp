// L'expérience vulnérable est isolée dans preuves/ ; aucun changement de l'application.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'preuves');
const experiment = path.join(out, 'audit-experience');
fs.mkdirSync(experiment, { recursive: true });
fs.writeFileSync(path.join(experiment, 'package.json'), JSON.stringify({ name: 'audit-experience', version: '1.0.0', private: true, dependencies: { lodash: '4.17.15' } }, null, 2));
function npm(args, cwd, name) {
  const start = Date.now();
  const command = process.platform === 'win32' ? process.env.ComSpec : 'npm';
  const parameters = process.platform === 'win32' ? ['/d', '/s', '/c', 'npm.cmd ' + args.join(' ')] : args;
  const result = spawnSync(command, parameters, { cwd, encoding: 'utf8' });
  fs.writeFileSync(path.join(out, name + '.txt'), result.stdout + result.stderr);
  const measurement = { command: 'npm ' + args.join(' '), exitCode: result.status, seconds: (Date.now() - start) / 1000 };
  fs.writeFileSync(path.join(out, name + '-mesure.json'), JSON.stringify(measurement, null, 2));
  console.log(name, measurement);
  return result;
}
npm(['install', '--ignore-scripts'], experiment, 'installation-vulnerable');
npm(['audit', '--audit-level=high', '--json'], experiment, 'audit-rouge');
npm(['uninstall', 'lodash', '--ignore-scripts'], experiment, 'retrait-lodash');
npm(['audit', '--audit-level=high', '--json'], root, 'audit-vert');
npm(['ls', 'qs'], root, 'dependance-transitive');
