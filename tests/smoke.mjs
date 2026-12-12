// Test automatique : ouvre le jeu, crée un profil, joue des manches contre l'ordi
// et échoue si la page affiche une erreur JavaScript.
import { chromium } from 'playwright';
import axe from 'axe-core';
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
const accessibilityIssues = [];
const failedFormats = [];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
async function checkAccessibility(page, format, screen) {
  const violations = await page.evaluate(async () => {
    const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return result.violations.map(v => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map(n => `${n.target.join(', ')}: ${n.failureSummary}`).join('\n'),
    }));
  });
  if (violations.length) accessibilityIssues.push(`[${format} joueurs, ${screen}]\n${JSON.stringify(violations, null, 2)}`);
}
for (const fmt of ['3', '4']) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await page.addInitScript(seed => {
    let state = seed >>> 0;
    Math.random = () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }, Number(fmt));
  let reachedEnd = false;
  page.on('pageerror', e => errors.push(`[${fmt} joueurs] ${e.message}`));
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  await page.addScriptTag({ content: axe.source });
  await checkAccessibility(page, fmt, 'accueil');
  if (await page.isVisible('#wName')) {
    await page.fill('#wName', 'Test');
    await page.click('button[data-a=welcome]');
    await page.locator('#mbox button[data-a=rulesTxt]').click({ timeout: 5000 });
    await page.locator('#mbox button[data-a=close]').click({ timeout: 5000 });
  }
  await page.click('#goSet');
  await page.click('[data-g=locale] button[data-v=mq]');
  if (await page.evaluate(() => document.documentElement.lang) !== 'fr-x-martinique') {
    throw new Error('La langue créole Matinik n’a pas été appliquée');
  }
  await page.reload();
  await page.waitForTimeout(500);
  await page.addScriptTag({ content: axe.source });
  await page.click('#goSet');
  const mqPressed = await page.getAttribute('[data-g=locale] button[data-v=mq]', 'aria-pressed');
  if (mqPressed !== 'true') throw new Error('La langue sélectionnée n’a pas été sauvegardée');
  await page.locator('#settings .back').click();
  await page.click('#goProf');
  await page.waitForFunction(() => !document.querySelector('#profile')?.hidden);
  await checkAccessibility(page, fmt, 'profil');
  await page.locator('#profile .back').click();
  await page.click(`[data-g=qFmt] button[data-v="${fmt}"]`);
  await page.click('#qGo');
  await page.waitForFunction(() => !document.querySelector('#game')?.hidden);
  const isFourPlayerGame = await page.locator('#game').evaluate(el => el.classList.contains('four'));
  if (isFourPlayerGame !== (fmt === '4')) throw new Error(`Le format ${fmt} joueurs n'a pas été appliqué`);
  await page.waitForTimeout(3500);
  await checkAccessibility(page, fmt, 'plateau');
  let played = 0;
  for (let i = 0; i < 400; i++) {
    const t = await page.$('.ht.ok');
    if (t) {
      try {
        await t.click({ timeout: 800, force: true }); await page.waitForTimeout(40);
        const side = await page.$('#act button[data-s]'); if (side) await side.click({ timeout: 800, force: true });
        played++;
      } catch {}
    }
    const resultTitle = (await page.locator('#mbox .sign').textContent().catch(() => '')) || '';
    if (!await page.locator('#modal').evaluate(el => el.hidden) && /^(MANCHE|FIN DE PARTIE)/.test(resultTitle.trim())) {
      reachedEnd = true;
      await page.waitForTimeout(400);
      await checkAccessibility(page, fmt, 'résultat');
      break;
    }
    await page.waitForTimeout(250);
  }
  console.log(`${fmt} joueurs : ${played} dominos posés, fin de manche atteinte : ${reachedEnd}`);
  if (!reachedEnd) {
    failedFormats.push(fmt);
    console.error('État final :', await page.evaluate(() => {
      return {
        status: document.querySelector('#status')?.textContent,
        modal: document.querySelector('#modal')?.textContent,
        modalHidden: document.querySelector('#modal')?.hidden,
        hand: document.querySelector('#hand')?.innerText,
        playableTiles: document.querySelectorAll('#hand .ht.ok').length,
        actionButtons: document.querySelector('#act')?.innerText,
        chain: document.querySelector('#chain')?.innerText,
      };
    }));
  }
  await page.close();
}
await browser.close(); server.close();
if (errors.length) { console.error('Erreurs :\n' + errors.join('\n')); process.exit(1); }
if (failedFormats.length) { console.error(`Aucune manche terminée pour : ${failedFormats.join(', ')} joueurs`); process.exit(1); }
if (accessibilityIssues.length) { console.error(`Violations WCAG 2.1 AA :\n${accessibilityIssues.join('\n')}`); process.exit(1); }
console.log('OK');
