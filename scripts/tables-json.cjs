// Extrait la liste TABLES (tapis de la boutique) de src/legacy/02_data.js en JSON, pour scripts/tapis.py.
const fs = require('fs');
const src = fs.readFileSync(require('path').join(__dirname, '../game/src/legacy/02_data.js'), 'utf8').split('\n');
const i = src.findIndex((l) => l.startsWith('const TABLES'));
const ctx = { localStorage: { getItem: () => null }, navigator: {}, window: {}, document: {}, matchMedia: () => ({ matches: false }), location: { search: '' }, console };
process.stdout.write(JSON.stringify(require('vm').runInNewContext(src.slice(0, i + 1).join('\n') + ';TABLES', ctx)));
