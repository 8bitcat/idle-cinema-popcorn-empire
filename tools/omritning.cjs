// Före- och efterbilder till omritningen: samma scener, samma sparfil och låst klocka.
//   node tools/omritning.cjs fore|efter [regex på scennamn]   → tools/out/omritning/<scen>-<fore|efter>.png (390×844 @2)
// «fore» läser spelet ur .tmp-fore/spel (git archive master), «efter» ur spel/. Sidorna körs fyra i taget.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const LAGE = process.argv[2] || 'efter', RE = new RegExp(process.argv[3] || '.'), RT = path.resolve(__dirname, '..');
const ROT = LAGE === 'fore' ? path.join(RT, '.tmp-fore', 'spel') : path.join(RT, 'spel'), UT = path.join(__dirname, 'out', 'omritning');
const spar = JSON.parse(fs.readFileSync(path.join(RT, 'app', 'store', 'spar.json'), 'utf8'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 240000);
// g: grupp (en sida per grupp). ny = ny spelare. js körs i sidan före bilden. tid = låst klocka
const rum = (typ, i = 0) => `{ const r = SPEL.R().rum.filter(r => r.typ === '${typ}')[${i}]; SPEL.X().cam.mal = null; SPEL.X().cam.y = (r.y0 - 2) * 32 - SPEL.V().hud - 6; }`;
const full = (i) => `{ const W = SPEL, R = W.R(); for(let n = 0; n < 400; n++){ const r = R.sal[${i}], a = r.plats.flat(); if(r.lage === 'film' && a.filter(q => q && q.lage === 'sitter').length >= a.length * .8 && r.t > 5 && r.t < 9) break; W.spola(.5); } W.X().ko.length = 0; W.stang(); W.X().fira = null; W.X().toast = null; }`;
const lobby = 'SPEL.X().cam.mal = null; SPEL.X().cam.y = 99999;', ruta = (t, d = {}) => `SPEL.X().ko.length = 0; SPEL.oppna('${t}', ${JSON.stringify(d)});`;
const S = [
  ['ny', 'guide-kassan', ''], ['ny', 'guide-popcorn', 'SPEL.S().guide.salda = 3; SPEL.spola(2);'],
  ['ny2', 'kvartersbion-lobbyn', `SPEL.guideHoppa(); SPEL.X().forstaPass = false; SPEL.X().ko.length = 0; SPEL.stang(); SPEL.spola(8); ${lobby}`], ['ny2', 'kvartersbion-salongen', full(0) + rum('sal')],
  ['stor', 'lobbyn', 'SPEL.spola(30);' + lobby], ['stor', 'salong-film', full(1) + rum('sal', 1)], ['stor', 'salong-insläpp', `for(let n = 0; n < 200 && !(SPEL.R().sal[4].lage === 'in' && SPEL.R().sal[4].t > 6); n++) SPEL.spola(.5);` + rum('sal', 4)],
  ['stor', 'arkadhornan', rum('arkad')], ['stor', 'kalasrummet', rum('kalas')], ['stor', 'vip-loungen', rum('vip')], ['stor', 'drive-in', rum('tak')],
  ['meny', 'bygg-rum', ruta('bygg', { flik: 'rum' })], ['meny', 'bygg-diskar', ruta('bygg', { flik: 'disk' })], ['meny', 'bygg-dekor', ruta('bygg', { flik: 'dekor' })], ['meny', 'affischer', ruta('film')], ['meny', 'folk', ruta('folk')], ['meny', 'butik', ruta('butik')],
  ['meny2', 'meny', ruta('meny')], ['meny2', 'uppdrag', ruta('uppdrag')], ['meny2', 'dagens-gava', ruta('gava')], ['meny2', 'salong-ruta', ruta('salong', { i: 0 })], ['meny2', 'kassaskap', ruta('kassaskap', { mynt: 1240, dubbel: false, sek: 7200, extra: 800 })], ['meny2', 'ny-affisch', ruta('affisch', { film: 'rymd1' })], ['meny2', 'ny-niva', ruta('niva', { niva: 6 })], ['meny2', 'vagen-till-palatset', ruta('mal')],
  ['dekor', 'dekor-1', `{ const s = SPEL.S(); s.saker = s.saker.filter(a => a.id === 'kassa').slice(0, 1); let u = 900; for(const [id, x, y] of [['lask',5,0],['godis',6,0],['guldpop',9,0],['fontan',4,3],['palm',2,3],['guldpalm',7,3],['neon',8,3],['staty',9,3],['lampa',1,3],['matta',2,5],['rodmatta',5,5],['guldrep',7,5],['stralkastare',9,5]]) s.saker.push({ u: u++, id, x, y, n: 3 }); SPEL.VA.layout(); }` + lobby],
  ['dekor', 'dekor-2', `{ const s = SPEL.S(); s.saker = s.saker.filter(a => a.id === 'kassa'); let u = 950; for(const [id, x, y] of [['popcorn',5,0],['bank',6,0],['fotovagg',7,3],['affisch',5,3],['vaxt',6,3],['festpalm',2,3],['festskylt',3,3],['festmatta',4,5],['bank',1,5]]) s.saker.push({ u: u++, id, x, y, n: 5 }); SPEL.VA.layout(); }` + lobby],
  ['stad', 'gamla-stan', 'SPEL.S().stad = 1; SPEL.spola(10);' + lobby], ['stad', 'stad-2', 'SPEL.S().stad = 2;' + lobby], ['stad', 'stad-3', 'SPEL.S().stad = 3;' + lobby], ['stad', 'stad-4', 'SPEL.S().stad = 4;' + lobby],
  ['fest', 'festivalen', 'SPEL.S().fest && (SPEL.S().fest.med = 1); SPEL.spola(20);' + lobby, '2026-12-26T15:00:00'], ['fest', 'festival-ruta', ruta('festival'), '2026-12-26T15:00:00'],
  ['jul', 'julpremiaren', 'SPEL.spola(20);' + lobby, '2026-12-24T19:00:00'], ['jul', 'julsalongen', full(0) + rum('sal'), '2026-12-24T19:00:00'],
];
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true }); const b = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] }), fel = []; let n = 0;
  const kor = async (gr) => { const l = S.filter(s => s[0] === gr && RE.test(s[1])); if(!l.length) return;
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', e => fel.push(gr + ': ' + String(e.stack || e).slice(0, 300)));
    await p.route(/8bitcat/, r => r.fulfill({ status: 503, body: '' })); await p.clock.install({ time: new Date(l[0][3] || '2026-12-22T14:00:00') });
    await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; });
    if(!/^ny/.test(gr)) await p.addInitScript((s) => { s.sist = Date.now(); s.tips = { drag: 1, zoom: 1, kassa: 1, stad: 1 }; s.rum = [...s.rum, 'vip', 'tak']; s.niva = 8; s.stj = 121000; s.stadVisad = 9; localStorage.setItem('idlecinema.spel', JSON.stringify(s)); }, spar);
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&testkop=1&notch=1`); await p.waitForFunction(() => window.SPEL, null, { timeout: 30000 }); await p.clock.runFor(900);
    for(const [, namn, js] of l){ try { if(!/^ny$/.test(gr)) await p.evaluate(() => { SPEL.X().ko.length = 0; SPEL.X().fira = null; SPEL.X().toast = null; SPEL.stang(); }); await p.evaluate(`(() => { const SPEL = window.SPEL; ${js} })()`); await p.clock.runFor(700); if(!/oppna/.test(js) && gr !== 'ny'){ await p.evaluate(() => { SPEL.X().ko.length = 0; SPEL.stang(); }); await p.clock.runFor(80); } await p.evaluate(() => { SPEL.X().ko.length = 0; }); await p.screenshot({ path: path.join(UT, `${namn}-${LAGE}.png`) }); n++; } catch(e){ fel.push(namn + ': ' + String(e).slice(0, 250)); } }
    await c.close(); };
  const ko = [...new Set(S.map(s => s[0]))]; await Promise.all([0, 1, 2, 3].map(async () => { while(ko.length) await kor(ko.shift()); }));
  console.log(`${LAGE}: ${n} bilder`, fel.length ? '\nFEL:\n' + fel.join('\n') : 'inga fel'); process.exit(fel.length ? 1 : 0);
});
