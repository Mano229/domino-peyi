import { type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { logoSvg } from './src/ui/logo';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));
const LEGACY_DIR = resolve(new URL('.', import.meta.url).pathname, 'src/legacy');
const VIRTUAL = 'virtual:legacy';

/**
 * Migration progressive : l'ancien code (src/legacy, scripts qui partagent leurs variables)
 * est assemblé dans UN module, qui reçoit le moteur TypeScript (src/core) par des imports.
 * Chaque fichier legacy migré vers un vrai module sort de ce dossier.
 */
function legacy(): Plugin {
  let prod = false;
  return {
    name: 'domino-peyi-legacy',
    configResolved(c) {
      prod = c.command === 'build';
    },
    resolveId(id) {
      return id === VIRTUAL ? '\0' + VIRTUAL : null;
    },
    load(id) {
      if (id !== '\0' + VIRTUAL) return null;
      const files = readdirSync(LEGACY_DIR).filter((f) => f.endsWith('.js')).sort();
      files.forEach((f) => this.addWatchFile(resolve(LEGACY_DIR, f)));
      let body = files.map((f) => `/* ===== ${f} ===== */\n` + readFileSync(resolve(LEGACY_DIR, f), 'utf-8')).join('\n');
      if (prod) body = body.replace(/\/\*DEV\*\/[\s\S]*?\/\*END\*\//g, '');
      const prelude = [
        "import { pick, shuffle, rhex, setRng, seeded } from '/src/core/random';",
        "import { ALL, T, tt, sum } from '/src/core/tiles';",
        "import { ISLANDS, islandOf } from '/src/core/islands';",
        "import * as ECO from '/src/core/economy';",
        "import * as SHOP from '/src/core/shop';",
        "import { CHANGELOG } from '/src/core/changelog';",
        "import { icon } from '/src/ui/icons';",
        "import { logoSvg } from '/src/ui/logo';",
        "import { LOCALES, applyLocale, localeInfo, normalizeLocale, tr } from '/src/core/locales';",
        "import { qrSVG } from '/src/ui/qr';",
        "import { callAuthority, createAuthorityRoom, joinAuthorityRoom } from '/src/core/authority-client';",
        "import { isJoinPayload, isLobbyPayload, isStatePayload, isPlayerId, parseNetworkAction, acceptNetworkSequence, toEngineAction } from '/src/core/network';",
        "import { shake, countUp, flyCoins, burst, screenIn, popIn, enableDrag } from '/src/ui/juice';",
        "import { La, Rb, UNITS, unitOf, mates, RN, say, newState, deal, opts, advance, place, pass, usePow, champOf, endManche, cochons, evalMove, aiPick, applyAct } from '/src/core/engine';",
        `const DP_VERSION = ${JSON.stringify(pkg.version)};`,
      ].join('\n');
      return prelude + '\n' + body;
    },
    /** Hors ligne : le service worker garde en cache tous les fichiers construits dès la première visite. */
    writeBundle(opts, bundle) {
      const dir = opts.dir || 'dist';
      const sw = resolve(dir, 'sw.js');
      if (!existsSync(sw)) return;
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && f !== 'index.html');
      const sfx = existsSync(resolve(dir, 'sfx')) ? readdirSync(resolve(dir, 'sfx')).map((f) => 'sfx/' + f) : [];
      const list = files.concat(sfx).map((f) => './' + f);
      const hash = createHash('sha1').update(list.join('|')).digest('hex').slice(0, 8);
      const src = readFileSync(sw, 'utf-8')
        .replace('"dp-v9"/*BUILD*/', JSON.stringify('dp-' + pkg.version + '-' + hash))
        .replace('/*ASSETS*/[]', JSON.stringify(list));
      writeFileSync(sw, src);
    },
    transformIndexHtml(html) {
      return html
        .replace(/<meta name="dpv" content="[^"]*">/, `<meta name="dpv" content="v${pkg.version}">`)
        .replace('<body>', `<body>\n<div id="splash" aria-hidden="true">${logoSvg()}<div class="spl-bar"><i></i></div></div>`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [legacy()],
  build: { target: 'es2020', outDir: 'dist', assetsInlineLimit: 0, sourcemap: true, chunkSizeWarningLimit: 600 },
  test: { include: ['src/**/*.test.ts'] },
});
