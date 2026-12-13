// Filme la page d'une scène image par image, puis assemble les MP4 (9:16 et 4:5).
// Usage : node outils/filmer.mjs sortie/<nom> [duree-en-secondes]
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(execFileSync('npm', ['root', '-g']).toString().trim() + '/playwright'); }

const dossier = resolve(process.argv[2]);
const duree = Number(process.argv[3] || 9);
const IPS = 30;
const FORMATS = [
  { nom: '9x16', w: 1080, h: 1920 },
  { nom: '4x5', w: 1080, h: 1350 },
];

const navigateur = await playwright.chromium.launch();
for (const f of FORMATS) {
  const images = join(dossier, `_images-${f.nom}`);
  rmSync(images, { recursive: true, force: true }); mkdirSync(images);
  const page = await navigateur.newPage({ viewport: { width: f.w, height: f.h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(join(dossier, 'index.html')).href + '?mode=video&fige=1');
  await page.evaluate(() => window.pretAFilmer());
  const total = Math.round(duree * IPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.rendreTemps(t), i / IPS);
    await page.screenshot({ path: join(images, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 });
  }
  await page.close();
  const mp4 = join(dossier, `scene-${f.nom}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(IPS), '-i', join(images, '%04d.jpg'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', mp4]);
  rmSync(images, { recursive: true, force: true });
  console.log(`  - ${mp4.split('/sortie/')[1] ? 'sortie/' + mp4.split('/sortie/')[1] : mp4}`);
}
await navigateur.close();
