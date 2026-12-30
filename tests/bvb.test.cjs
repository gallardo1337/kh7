const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const fake = fs.readFileSync('tests/calendar.test.cjs', 'utf8')
  .split('const code=fs.readFileSync')[0]
  .replace("const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');", '')
  .replace('class Node {', 'globalThis.Node = class Node {');
const context = {};
vm.createContext(context);
vm.runInContext(fake, context);
const parent = new context.Node('div');
let calls = 0, fail = false, interval;

const clubs = [
  ['Borussia Dortmund', 'borussia-dortmund'],
  ['FC Bayern München', 'bayern-munich'],
  ['Bayer 04 Leverkusen', 'bayer-leverkusen'],
  ['RB Leipzig', 'rb-leipzig'],
  ['SC Freiburg', 'sc-freiburg'],
  ['FC Augsburg', 'fc-augsburg'],
  ['SV Werder Bremen', 'werder-bremen'],
  ['1. FSV Mainz 05', 'mainz-05'],
  ['SV Elversberg', 'sv-elversberg'],
  ['VfB Stuttgart', 'vfb-stuttgart'],
  ['Hamburger SV', 'hamburger-sv'],
  ['FC Schalke 04', 'schalke-04'],
  ['Eintracht Frankfurt', 'eintracht-frankfurt'],
  ['1. FC Köln', '1-fc-koln'],
  ['SC Paderborn 07', 'SC_Paderborn_07_Logo_new'],
  ['1. FC Union Berlin', '1._FC_Union_Berlin_Logo'],
  ['TSG 1899 Hoffenheim', 'tsg-hoffenheim'],
  ['Borussia Mönchengladbach', 'borussia-monchengladbach']
];
const standings = clubs.map(([teamName], i) => ({
  teamInfoId: i === 0 ? 7 : 100 + i, teamName, points: 18 - i, matches: 5,
  goalDiff: 0, teamIconUrl: 'https://example.org/provider.svg'
}));
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const svg = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>').toString('base64');
const future = n => new Date(Date.now() + n * 86400000).toISOString();
const fixtures = Array.from({ length: 7 }, (_, i) => ({
  matchID: i, matchDateTimeUTC: future(i + 1), matchIsFinished: false,
  team1: { teamId: 7, teamName: 'Borussia Dortmund' },
  team2: { teamId: 20, teamName: 'Opponent ' + i },
  leagueName: i === 1 ? 'Bundesliga' : 'Champions League'
}));
fixtures.push(
  { ...fixtures[0], matchIsFinished: true },
  { ...fixtures[0], leagueName: 'UEFA Youth League' },
  { ...fixtures[0], leagueName: 'Frauen Bundesliga' },
  { ...fixtures[0], team1: { teamId: 7, teamName: 'Borussia Dortmund II' } },
  { ...fixtures[0], leagueName: 'Regionalliga West' }
);
fixtures[0].team2 = { teamId: 20, teamName: 'SC Paderborn 07', teamIconUrl: 'https://example.org/blurry.png' };
fixtures[1].team2 = { teamId: 28, teamName: '1. FC Union Berlin', teamIconUrl: 'https://example.org/blurry.png' };
fixtures[2].team2 = { teamId: 99, teamName: 'Sabah FC' };
fixtures[3].team2 = fixtures[3].team1;
fixtures[3].team1 = { teamId: 30, teamName: 'Aston Villa', teamIconUrl: png };
fixtures[4].team2 = { teamId: 31, teamName: 'AEK Athen', teamIconUrl: svg };

Object.assign(context, {
  AbortController, setTimeout, clearTimeout,
  document: { hidden: false, createElement: t => new context.Node(t), querySelectorAll: () => [parent] },
  window: { setInterval: fn => interval = fn },
  fetch: async url => {
    calls++;
    if (fail) throw Error('offline');
    return { ok: true, json: async () => url.includes('getbltable') ? standings : fixtures };
  }
});
vm.runInContext(fs.readFileSync('bvb.js', 'utf8'), context);
const flush = async () => { for (let n = 0; n < 50; n++) await Promise.resolve(); };

function localLogo(container, label, file) {
  const image = container.querySelectorAll('img').find(n => n.alt === label);
  assert(image, label);
  assert.equal(image.src, 'images/bvb/' + file + '.svg', label);
  assert.match(fs.readFileSync(image.src, 'utf8'), /<svg\b/i, label);
  return image;
}

(async () => {
  context.window.KH7_RENDER_BVB(parent);
  await flush();
  assert.equal(calls, 2);
  const table = parent.querySelector('table');
  assert.equal(table.querySelectorAll('tr').length, 19);
  assert.equal(parent.querySelectorAll('tr').filter(n => n.className === 'bvb-highlight').length, 1);
  for (const [name, file] of clubs) localLogo(table, name, file);

  const bayern = table.querySelectorAll('img').find(n => n.alt === 'FC Bayern München');
  await bayern.emit('error');
  assert.equal(bayern.src, 'https://example.org/provider.svg');
  await bayern.emit('error');
  assert.equal(bayern.className, 'hidden');

  const matches = parent.querySelectorAll('article');
  assert.equal(matches.length, 5);
  assert(matches[0].classList.contains('bvb-match'));
  assert(matches[0].classList.contains('bvb-featured'));
  assert(matches.slice(1).every(row => !row.classList.contains('bvb-featured')));
  assert.match(matches[0].attrs['aria-label'], /Champions League/);
  assert.equal(matches[0].children.length, 5);
  assert.equal(matches[0].children[0].attrs.title, 'UEFA Champions League');
  localLogo(matches[0], 'UEFA Champions League', 'uefa-champions-league');
  localLogo(matches[1], 'Bundesliga', 'bundesliga-germany');
  localLogo(matches[0], 'SC Paderborn 07', 'SC_Paderborn_07_Logo_new');
  localLogo(matches[1], '1. FC Union Berlin', '1._FC_Union_Berlin_Logo');

  const sabah = matches[2].querySelectorAll('img').find(n => n.alt === 'Sabah FC');
  assert(sabah.src.startsWith('https://sabahfc.az/'));
  await sabah.emit('error');
  assert.equal(sabah.className, 'hidden');
  assert.equal(sabah.parent.children[0].className, 'bvb-logo-fallback');

  const villa = localLogo(matches[3], 'Aston Villa', 'aston-villa');
  const aek = localLogo(matches[4], 'AEK Athen', 'aek-athens');
  for (const [row, code] of [[matches[3], 'AVL'], [matches[4], 'AEK']]) {
    assert(row.querySelectorAll('span').some(n => n.classList.contains('bvb-team-name') && n.textContent === code), code);
  }
  await villa.emit('error');
  assert.equal(villa.src, png);
  assert.notEqual(villa.className, 'hidden');
  await villa.emit('error');
  assert.equal(villa.className, 'hidden');
  await aek.emit('error');
  assert.notEqual(aek.src, svg);
  assert.equal(aek.className, 'hidden');

  context.window.KH7_RENDER_BVB(new context.Node('div'));
  await flush();
  assert.equal(calls, 2);
  fail = true;
  interval();
  await flush();
  assert.match(parent.textContent, /nicht aktualisiert/);
  assert.equal(parent.querySelectorAll('article').length, 5);

  // Reject SVG data URLs as a primary source too, for clubs without a local crest.
  fail = false;
  fixtures[0].leagueName = 'DFB-Pokal';
  fixtures[0].team2 = { teamId: 50, teamName: 'TSV Musterstadt', teamIconUrl: svg };
  interval();
  await flush();
  const cup = parent.querySelector('article');
  localLogo(cup, 'DFB-Pokal', 'dfb-pokal');
  assert(!cup.querySelectorAll('img').some(n => n.src === svg));
  console.log('PASS: BVB next five, featured fixture, local crests, competitions, image fallbacks, table, cache and refresh.');
})().catch(e => { console.error(e); process.exitCode = 1; });
