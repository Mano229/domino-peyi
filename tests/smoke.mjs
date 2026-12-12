// Test automatique : ouvre le jeu, crée un profil, joue des manches contre l'ordi
// et échoue si la page affiche une erreur JavaScript.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(8790);

const errors = [];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let ok = false;
for (const fmt of ['3', '4']) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  page.on('pageerror', e => errors.push(`[${fmt} joueurs] ${e.message}`));
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  if (await page.isVisible('#wName')) {
    await page.fill('#wName', 'Test');
    await page.click('button[data-a=welcome]');
    await page.waitForTimeout(200);
    await page.click('#mbox button[data-a=close]', { timeout: 1500 }).catch(() => {});
  }
  await page.click(`[data-g=qFmt] button[data-v="${fmt}"]`).catch(() => {});
  await page.click('#qGo');
  await page.waitForTimeout(3500);
  let played = 0;
  for (let i = 0; i < 160; i++) {
    const t = await page.$('.ht.ok');
    if (t) {
      try {
        await t.click({ timeout: 800 }); await page.waitForTimeout(40);
        const side = await page.$('#act button[data-s]'); if (side) await side.click({ timeout: 800 });
        played++;
      } catch {}
    }
    if (await page.isVisible('#modal:not([hidden]) button[data-a]')) { ok = true; break; }
    await page.waitForTimeout(250);
  }
  console.log(`${fmt} joueurs : ${played} dominos posés, fin de manche atteinte : ${ok}`);
  await page.close();
}
await browser.close(); server.close();
if (errors.length) { console.error('Erreurs :\n' + errors.join('\n')); process.exit(1); }
if (!ok) { console.error('Aucune manche terminée'); process.exit(1); }
console.log('OK');
