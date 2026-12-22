// Filmar spår B:s rörelser bild för bild med pausad klocka, på samma sätt som spel/filma.mjs.
//   node spel/filmab.mjs film      en visning från start till slut: ridå, nedräkning, sex scener, sken, fullsatt
//   node spel/filmab.mjs salong    Salong 2 byggs: låset faller, ridån går upp och stolarna fälls ner
//   node spel/filmab.mjs premiar   klockan går från 17:59 till premiären kl. 18: röd matta, strålkastare, blixtar, ruta
//   node spel/filmab.mjs fullsatt  sista platsen fylls: skylten «Fullsatt!» tänds och publiken applåderar
//   node spel/filmab.mjs lobby     kön längs repet, bänkarna och «väntar ute» med två fulla salonger
// Bildrutorna hamnar i spel/bilder/film/frames/<scen>/ och en bildremsa i spel/bilder/film/<scen>-remsa.jpg.
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
const require = createRequire('D:/GamesProjects/sifferkriget/tools/_npm/');
const { chromium } = require('playwright');
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))), UT = path.join(ROT, 'bilder', 'film');
const scen = process.argv[2] || 'film', OUT = path.join(UT, 'frames', scen);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const q = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errs = []; q.on('pageerror', (e) => errs.push(e.message));
await q.clock.install({ time: new Date(scen === 'premiar' ? '2026-12-22T17:59:40' : '2026-12-22T12:00:00') });
await q.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=sv&testkop=1&testnotis=1&notch=1`);
for(let i = 0; i < 400; i++){ await q.clock.runFor(100); if(await q.evaluate(() => !!window.SPEL)) break; }
await q.clock.runFor(700);
let n = 0; const logg = [];
async function shoot(k = 1, var_ = 1){ for(let i = 0; i < k; i++){ await q.clock.runFor(33.334); n++; if(n % var_) continue;
  await q.screenshot({ path: path.join(OUT, `f${String(n).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 80 });
  logg.push({ n, ...(await q.evaluate(() => { const R = window.SPEL.R(), X = window.SPEL.X(); return { sal: R.sal.map(r => r.lage + ':' + r.t.toFixed(1)).join(','), ute: R.uteN, prem: R.premiar, modal: X.modal ? X.modal.typ : null, folk: R.folk.length }; })) }); } }
const tryck = async (re) => { const k = (await q.evaluate(() => window.SPEL.kn())).filter(k => re.test(k.id || '') && k.fn).sort((a, c) => (c.lager || 0) - (a.lager || 0))[0]; if(!k) return false; await q.mouse.click(k.x + k.w / 2, k.y + k.h / 2); return true; };
const ev = (f, a) => q.evaluate(f, a);
// hoppa förbi guiden och ge en biograf som kommit en bit
await ev(() => { const SP = window.SPEL; SP.guideHoppa(); SP.X().ko.length = 0; SP.stang(); Object.assign(SP.S().tips, { kassa: 1, stad: 1, drag: 1 }); SP.S().notisFragad = true; SP.S().premVisad = ''; });
const kam = (rum) => ev((i) => { const SP = window.SPEL, r = i < 0 ? null : SP.VA.salRum(i); SP.X().cam.y = r ? (r.y0 - 2) * 32 - SP.V().hud - 8 : 99999; }, rum);
if(scen === "film"){
  await ev(() => { const SP = window.SPEL; SP.S().sal[0].rader = 3; SP.S().personal.kassa = 4; SP.VA.layout(); SP.spola(14); SP.X().ko.length = 0; SP.stang(); }); await kam(0);
  for(let i = 0; i < 30 * 40; i++){ const s = await ev(() => { const r = window.SPEL.R().sal[0]; return { lage: r.lage, vis: r.visning, t: r.t }; }); if(s.vis >= 3 && s.lage === 'in' && s.t > 1.5) break; if(s.lage === 'in') await tryck(/^duk-0$/); await shoot(1, 2); }
} else if(scen === 'fullsatt'){
  await ev(() => { const SP = window.SPEL; SP.S().personal.kassa = 4; SP.VA.layout(); SP.spola(6); SP.X().ko.length = 0; SP.stang(); }); await kam(0);
  let full = 0; for(let i = 0; i < 30 * 60 && full < 130; i++){ if(full || await ev(() => { const r = window.SPEL.R().sal[0]; return r.fullV === r.visning && r.fullT != null; })) full++; await shoot(1, full ? 5 : 1000); }
  console.log('fullsatt efter', n - full, 'bildrutor');
} else if(scen === 'salong'){
  await ev(() => { const SP = window.SPEL; SP.ge(900, 0, 45); SP.X().fira = null; SP.X().ko.length = 0; }); await shoot(6);
  await ev(() => { window.SPEL.X().fira = null; window.SPEL.X().ko.length = 0; window.SPEL.stang(); }); await tryck(/^flik-bygg$/); await shoot(12); await tryck(/^kop-sal$/); await shoot(150, 2);
  await ev(() => { window.SPEL.S().mynt += 5000; }); await tryck(/^flik-bygg$/); await shoot(12); await tryck(/^kop-rad-1$/); await ev(() => window.SPEL.stang()); await shoot(40, 2);
} else if(scen === 'premiar'){
  await ev(() => { const SP = window.SPEL; SP.S().personal.kassa = 3; SP.VA.layout(); SP.X().cam.y = 99999; }); await shoot(30 * 34, 6);
  await tryck(/^belonOk$/); await shoot(30 * 6, 3);
} else {
  await ev(() => { const SP = window.SPEL; SP.ge(900000, 0, 2100); SP.X().fira = null; SP.X().ko.length = 0; SP.S().personal.kassa = 5; for(let i = 0; i < 12; i++) SP.bot({}); SP.X().fira = null; SP.X().ko.length = 0; SP.stang(); SP.spola(30); SP.X().fira = null; SP.X().ko.length = 0; SP.stang(); SP.X().cam.y = 99999; });
  await shoot(30 * 30, 10);
}
fs.writeFileSync(path.join(UT, scen + '.json'), JSON.stringify(logg));
console.log(`${scen}: ${n} bildrutor`, errs.length ? 'FEL: ' + [...new Set(errs)].join(' | ') : 'inga sidfel');
await b.close(); srv.close();
// bildremsa: var k:e sparad bild, sex i bredd
const filer = fs.readdirSync(OUT).filter(f => f.endsWith('.jpg')).sort(), steg = Math.max(1, Math.ceil(filer.length / 24));
const TMP = path.join(OUT, 'remsa'); fs.mkdirSync(TMP, { recursive: true }); filer.filter((_, i) => i % steg === 0).slice(0, 24).forEach((f, i) => fs.copyFileSync(path.join(OUT, f), path.join(TMP, `r${String(i).padStart(3, '0')}.jpg`)));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(TMP, 'r%03d.jpg'), '-vf', 'tile=6x4', '-q:v', '4', path.join(UT, scen + '-remsa.jpg')]);
console.log('remsa:', path.join(UT, scen + '-remsa.jpg'));
