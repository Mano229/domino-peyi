// Test automatique : ouvre le jeu, crée un profil, joue des manches contre l'ordi
// et échoue si la page affiche une erreur JavaScript.
import { chromium } from 'playwright';
import axe from 'axe-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const types = { '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.map': 'application/json', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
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
/* tests hermétiques : rien ne sort vers Internet (serveur, images distantes, Sentry) */
const offlineWeb = route => route.abort();
async function newPage(opts) {
  const ctx = await browser.newContext(opts);
  await ctx.route(/^https?:\/\/(?!localhost)/, offlineWeb);
  /* ordis rapides pour que le test reste court */
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('dominoPeyiApp1')) localStorage.setItem('dominoPeyiApp1', JSON.stringify({ speed: 0.6 })); } catch {} });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`[${opts?.label || 'page'}] ${e.message}`));
  return page;
}
async function tap(page, sel) {
  await page.locator(sel).first().evaluate(el => el.scrollIntoView({ block: 'center' }));
  try { await page.locator(sel).first().click({ timeout: 5000 }); }
  catch (e) { await page.screenshot({ path: 'tests/tap-fail.png' }); console.error(await page.locator(sel).first().evaluate(el => JSON.stringify([el.getBoundingClientRect(), innerWidth, innerHeight, document.activeElement?.id]))); throw e; }
}
const t0 = Date.now();
const lap = label => console.log(`${label} (${Math.round((Date.now() - t0) / 1000)} s)`);
async function firstRun(page, keepTuto) {
  if (await page.isVisible('#wName')) {
    await page.fill('#wName', 'Test');
    await page.click('button[data-a=wName]');
    await page.click('#wAvs button[data-wav="3"]');
    await page.click('button[data-a=welcome]');
    /* la première ouverture lance tout de suite une vraie manche guidée */
    await page.waitForFunction(() => !document.querySelector('#game')?.hidden, null, { timeout: 5000 });
    if (keepTuto) return;
    /* en portrait, « Tourne ton téléphone » recouvre la table : on quitte par script */
    await page.evaluate(() => document.querySelector('#quit').click());
    await page.waitForSelector('#mbox button[data-a=abandon]');
    await page.evaluate(() => document.querySelector('#mbox button[data-a=abandon]').click());
    await page.waitForSelector('#home:not([hidden])');
  }
}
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
const ONLY = process.env.ONLY || '';
for (const fmt of ONLY ? [] : ['3', '4']) {
  const page = await newPage({ viewport: { width: 844, height: 390 }, label: fmt + ' joueurs' });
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
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  await page.addScriptTag({ content: axe.source });
  await checkAccessibility(page, fmt, 'accueil');
  await firstRun(page);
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
  await page.waitForTimeout(600); /* fin de l'animation d'entrée */
  await checkAccessibility(page, fmt, 'profil');
  await page.locator('#profile .back').click();
  await tap(page, "#qOpt");
  await page.click(`#mbox [data-g=qFmt] button[data-v="${fmt}"]`);
  await page.click("#mbox [data-a=qPlay]");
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
    const resultTitle = (await page.locator('#mbox .sign').first().textContent({ timeout: 100 }).catch(() => '')) || '';
    if (!await page.locator('#modal').evaluate(el => el.hidden) && /^(MANCHE|FIN DE PARTIE)/.test(resultTitle.trim())) {
      reachedEnd = true;
      await page.waitForTimeout(400);
      await checkAccessibility(page, fmt, 'résultat');
      break;
    }
    await page.waitForTimeout(250);
  }
  lap(`${fmt} joueurs : ${played} dominos posés, fin de manche atteinte : ${reachedEnd}`);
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
/* première minute : la leçon montre du doigt le domino à poser et l'annonce au lecteur d'écran */
{
  const page = await newPage({ viewport: { width: 844, height: 390 }, label: 'leçon' });
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  await firstRun(page, true);
  await page.waitForSelector('#hand .ht.hint', { timeout: 12000 });
  const sr = await page.textContent('#sr');
  if (!/À toi/.test(sr || '')) throw new Error('Le lecteur d’écran n’annonce pas le tour : ' + sr);
  const avertissement = await page.$('#hand .ht.hint[aria-label*="jouable"]');
  if (!avertissement) throw new Error('Le domino montré n’est pas annoncé comme jouable');
  /* au clavier : flèche droite puis Entrée posent un domino */
  await page.keyboard.press('ArrowRight');
  const focused = await page.evaluate(() => document.activeElement?.classList.contains('ht'));
  if (!focused) throw new Error('Les flèches ne parcourent pas la main');
  lap('Leçon guidée et accessibilité OK');
  /* Gran moun */
  await page.click('#gMore');
  await page.click('#quit');
  await page.locator('#mbox button[data-a=abandon]').click({ timeout: 5000 });
  await page.click('#goSet');
  await page.click('[data-g=gm] button[data-v="1"]');
  if (!await page.evaluate(() => document.documentElement.classList.contains('gm'))) throw new Error('Mode Gran moun non appliqué');
  await page.close();
}
/* boutique : acheter un tapis, changer de lieu */
{
  const page = await newPage({ viewport: { width: 844, height: 390 }, label: 'boutique' });
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  await firstRun(page);
  await page.evaluate(() => { const k = 'dominoPeyiApp1'; const d = JSON.parse(localStorage.getItem(k)); d.coins = 3000; localStorage.setItem(k, JSON.stringify(d)); });
  await page.reload(); await page.waitForTimeout(500);
  await page.click('#goShop');
  await page.click('[data-g=shopTab] button[data-v=tb]');
  await tap(page, '#shopItems .sit[data-id=tapi]');
  await page.locator('#mbox button[data-a=buy]').click({ timeout: 5000 });
  await page.click('[data-g=shopTab] button[data-v=ly]');
  await tap(page, '#shopItems .sit[data-id=plaj]');
  await page.locator('#mbox button[data-a=buy]').click({ timeout: 5000 });
  const sv = await page.evaluate(() => JSON.parse(localStorage.getItem('dominoPeyiApp1')));
  if (sv.table !== 'tapi' || !sv.tables.includes('tapi')) throw new Error('Achat du tapis non enregistré');
  if (sv.lye !== 'plaj' || !sv.lyes.includes('plaj')) throw new Error('Changement de lieu non enregistré');
  if (sv.coins >= 3000) throw new Error('Les pièces n’ont pas été débitées');
  lap('Boutique : achat et changement de lieu OK');
  await page.close();
}
/* portrait iPhone : l'accueil s'affiche sans erreur et reste accessible */
{
  const page = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, label: 'portrait' });
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  await firstRun(page);
  await page.waitForTimeout(600); /* fin du fondu d'entrée de l'accueil */
  await page.addScriptTag({ content: axe.source });
  await checkAccessibility(page, 'portrait', 'accueil');
  lap('Portrait iPhone OK');
  await page.close();
}
/* mode avion : après une première visite, le jeu s'ouvre et une partie contre l'ordi démarre */
{
  const page = await newPage({ viewport: { width: 844, height: 390 }, label: 'hors ligne' });
  await page.goto('http://localhost:8790/index.html');
  await page.waitForTimeout(500);
  await firstRun(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise(r => setTimeout(r, 800))));
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector('#home:not([hidden])', { timeout: 10000 });
  await page.click('#qGo');
  await page.waitForFunction(() => !document.querySelector('#game')?.hidden);
  await page.waitForSelector('#hand .ht', { timeout: 15000 });
  lap('Hors ligne OK');
  await page.close();
}
await browser.close(); server.close();
if (errors.length) { console.error('Erreurs :\n' + errors.join('\n')); process.exit(1); }
if (failedFormats.length) { console.error(`Aucune manche terminée pour : ${failedFormats.join(', ')} joueurs`); process.exit(1); }
if (accessibilityIssues.length) { console.error(`Violations WCAG 2.1 AA :\n${accessibilityIssues.join('\n')}`); process.exit(1); }
console.log('OK');
