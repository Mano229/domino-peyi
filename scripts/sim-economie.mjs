/**
 * Simulation de l'économie sur 30 jours pour trois profils de joueurs.
 * Lancer depuis la racine : node --experimental-strip-types scripts/sim-economie.mjs
 * Les gains reprennent ceux du jeu (08_render.js, 02_data.js, 07d_rank.js) ; les règles des coffres
 * et de la saison viennent directement de game/src/core/economy.ts.
 * Le résultat est recopié dans docs/economie.md.
 */
import { CHESTS, openChest, seasonOf, tierOf, tierReward, xpFor, weeklyShop, rarityOf } from '../game/src/core/economy.ts';

// catalogue réel, recopié des prix du jeu (pièces) ; voir 02_data.js et 07g_shop.js
const PRICES = {
  sk: [150, 250, 300, 300, 350, 400, 500, 600, 800, 1200],
  tb: [120, 150, 200, 250, 300, 350, 450, 600, 800, 1000],
  vr: [100, 150, 150, 200, 200, 250, 300, 600, 900],
  ly: [400, 600, 800, 1000, 1500],
  ps: [800, 1200],
};
const catalog = [];
for (const c in PRICES) PRICES[c].forEach((p, k) => catalog.push({ c, id: c + k, p }));
const catalogValue = catalog.reduce((a, x) => a + x.p, 0);

let seed = 1;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) >>> 0;
  return seed / 4294967296;
};

const PROFILES = [
  { name: 'Occasionnel', games: 3, win: 0.35, daily: 0.4 },
  { name: 'Régulier', games: 8, win: 0.45, daily: 0.8 },
  { name: 'Passionné', games: 20, win: 0.55, daily: 1 },
];

function run(P) {
  seed = 12345 + P.games;
  const own = new Set();
  let coins = 150 + 100; // départ + fin de la leçon
  let tro = 0, road = 0, xp = 0, got = 0, pity = 0, chests = 0, earned = 0, spent = 0;
  const giveChest = (t) => {
    const R = openChest(t, catalog, (x) => own.has(x.id), pity, rnd);
    pity = R.pity;
    chests++;
    coins += R.coins + R.dupCoins;
    earned += R.coins + R.dupCoins;
    if (R.item) own.add(R.item.id);
  };
  const add = (n) => {
    coins += n;
    earned += n;
  };
  const day0 = Date.UTC(2026, 11, 14);
  const rows = [];
  for (let d = 0; d < 30; d++) {
    let missions = 0;
    const daily = rnd() < P.daily;
    for (let g = 0; g < P.games + (daily ? 1 : 0); g++) {
      const win = rnd() < P.win;
      const manches = win ? 3 : Math.floor(rnd() * 3);
      add(10 * manches);
      if (win) {
        add(50);
        const coch = rnd() < 0.3 ? 1 : 0;
        add(25 * coch);
        tro += 8 + 2 * coch;
        if (rnd() < 0.5) giveChest(Math.min(2, Math.floor(tro / 300) + coch));
      } else tro = Math.max(0, tro - 3);
      while (tro >= (road + 1) * 40) add(100 + 25 * Math.min(road++, 8));
      const before = tierOf(xp);
      xp += xpFor({ win, daily: daily && g === 0 });
      for (let t = Math.max(before, got) + 1; t <= tierOf(xp); t++) {
        const R = tierReward(t);
        add(R.coins);
        if (R.chest != null) giveChest(R.chest);
        got = t;
      }
      missions = Math.min(4, missions + (win ? 1 : 0.5));
    }
    add(30 * Math.floor(missions));
    // il achète ce qui lui plaît dans la vitrine, sinon le moins cher qui lui manque
    const week = Math.floor((day0 + d * 864e5 - Date.UTC(2026, 0, 5)) / (7 * 864e5));
    const wk = weeklyShop(catalog, week).filter((z) => !own.has(z.x.id)).sort((a, b) => a.price - b.price);
    const want = wk[0] ? { x: wk[0].x, p: wk[0].price } : catalog.filter((x) => !own.has(x.id)).sort((a, b) => a.p - b.p).map((x) => ({ x, p: x.p }))[0];
    if (want && coins >= want.p) {
      coins -= want.p;
      spent += want.p;
      own.add(want.x.id);
    }
    if ([0, 6, 13, 29].includes(d))
      rows.push({ d: d + 1, coins, items: own.size, tier: tierOf(xp), chests });
  }
  const ownedValue = catalog.filter((x) => own.has(x.id)).reduce((a, x) => a + x.p, 0);
  return { P, rows, items: own.size, pct: Math.round((ownedValue / catalogValue) * 100), earned, spent, tier: tierOf(xp), chests };
}

const res = PROFILES.map(run);
let md = '| Profil | Parties/jour | Pièces gagnées en 30 j | Objets | Valeur du catalogue | Palier de saison | Coffres |\n|---|---|---|---|---|---|---|\n';
for (const r of res)
  md += `| ${r.P.name} | ${r.P.games} | ${r.earned} | ${r.items}/${catalog.length} | ${r.pct} % | ${r.tier}/30 | ${r.chests} |\n`;
md += '\nÉvolution (jour : pièces en poche · objets · palier)\n\n';
for (const r of res) md += `- ${r.P.name} : ` + r.rows.map((x) => `J${x.d} ${x.coins} · ${x.items} · ${x.tier}`).join(' ; ') + '\n';
console.log(md);
console.log(`Catalogue simulé : ${catalog.length} objets, ${catalogValue} pièces. Saison actuelle : ${seasonOf(Date.now()).n}.`);
console.log('Chances des coffres (objet) : ' + CHESTS.map((K) => `${K.n} ${Math.round(K.item * 100)} %`).join(', ') + '. Raretés : ' + [0, 1, 2, 3].map((k) => catalog.filter((x) => rarityOf(x.p) === k).length).join('/'));
