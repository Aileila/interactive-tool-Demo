// Fabrique une scène éclatée MAQNIN : calques prêts, page web, et (option) vidéos.
// Usage : node outils/fabriquer.mjs scenes/<nom> [--video]
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
if (!arg) { console.error('Usage : node outils/fabriquer.mjs scenes/<nom> [--video]'); process.exit(1); }

const sceneDir = resolve(arg);
const nom = basename(sceneDir);
const sortie = join(RACINE, 'sortie', nom);
const conf = JSON.parse(readFileSync(join(sceneDir, 'scene.json'), 'utf8'));

// 1. Contrôles avant fabrication
const alertes = [];
if (conf.recit && !conf.sources) alertes.push('Récit sans sources : tout terme patrimonial doit être sourcé (champ "sources").');
const logoFichier = conf.logo ? join(RACINE, 'assets', 'logo', conf.logo) : null;
if (logoFichier && !existsSync(logoFichier)) alertes.push(`Logo introuvable : déposer ${conf.logo} dans assets/logo/. La scène sort sans logo.`);
if (!conf.logo) alertes.push('Aucun logo déclaré : une création MAQNIN porte toujours le lockup.');

// 2. Calques
console.log(`\n1. Calques (${nom})`);
// Les vidéos déjà filmées sont gardées : seuls calques, polices et page sont refaits.
for (const d of ['calques', 'fonts', 'index.html']) rmSync(join(sortie, d), { recursive: true, force: true });
mkdirSync(sortie, { recursive: true });
execFileSync('python3', ['-I', join(RACINE, 'outils', 'detourer.py'), sceneDir, sortie], { stdio: 'inherit' });
const prete = JSON.parse(readFileSync(join(sortie, 'scene.prete.json'), 'utf8'));
rmSync(join(sortie, 'scene.prete.json'));

// 3. Page
console.log('2. Page web');
cpSync(join(RACINE, 'assets', 'fonts'), join(sortie, 'fonts'), { recursive: true });
if (logoFichier && existsSync(logoFichier)) { cpSync(logoFichier, join(sortie, 'logo.png')); prete.logo = 'logo.png'; }
else prete.logo = '';
// Recette de style des fiches (principe de l'Atelier de styles, couleurs MAQNIN seulement).
const CHARTE = ['#F5F0E8', '#1C1C22', '#C23B2A', '#C9BAA8', '#FFFFFF'];
const ambiances = JSON.parse(readFileSync(join(RACINE, 'assets', 'ambiances.json'), 'utf8'));
const recette = n => {
  const r = ambiances[n];
  if (!r || n.startsWith('_')) { alertes.push(`Ambiance inconnue : ${n}. « musee » est utilisée.`); return ambiances.musee; }
  for (const k of ['fond', 'encre', 'accent', 'neutre'])
    if (!CHARTE.includes(String(r[k]).toUpperCase())) alertes.push(`Ambiance ${n} : ${k} ${r[k]} hors charte MAQNIN.`);
  return r;
};
prete.style = recette((conf.style && conf.style.ambiance) || 'musee');
(prete.visite || []).forEach(et => { if (et.fiche) et.fiche.style = recette(et.fiche.ambiance || (conf.style && conf.style.ambiance) || 'musee'); });
const json = JSON.stringify(prete).replace(/</g, '\\u003c');
const titrePage = (conf.titre ? conf.titre + ' · ' : '') + 'MAQNIN';
const html = readFileSync(join(RACINE, 'gabarit', 'page.html'), 'utf8')
  .replace('__TITRE_PAGE__', titrePage.replace(/[<&]/g, ''))
  .replace('/*SCENE*/{}/*FIN*/', json);
writeFileSync(join(sortie, 'index.html'), html);
console.log(`  - sortie/${nom}/index.html`);

// 4. Galerie de toutes les scènes (ouverte par l'app bureau)
const scenes = readdirSync(join(RACINE, 'sortie'), { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(RACINE, 'sortie', d.name, 'index.html'))).map(d => d.name).sort();
writeFileSync(join(RACINE, 'sortie', 'index.html'), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Scènes éclatées · MAQNIN</title>
<style>body{background:#1C1C22;color:#F5F0E8;font-family:Georgia,serif;padding:8vh 8vw}h1{font-weight:400}a{color:#F5F0E8;display:block;font-size:22px;margin:14px 0}</style></head>
<body><h1>Scènes éclatées</h1>${scenes.map(s => `<a href="${s}/index.html">${s}</a>`).join('')}</body></html>`);

// 5. Vidéos
if (process.argv.includes('--video')) {
  console.log('3. Vidéos');
  execFileSync('node', [join(RACINE, 'outils', 'filmer.mjs'), sortie, String((conf.video && conf.video.duree) || 9)], { stdio: 'inherit' });
}

if (alertes.length) { console.log('\nÀ vérifier :'); alertes.forEach((a, i) => console.log(`  ${i + 1}. ${a}`)); }
console.log('\nTerminé.');
