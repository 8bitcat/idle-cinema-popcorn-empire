// Spelar Idle Cinema som en ny spelare i två iPhone-storlekar (390×844 och 430×932, med notch och hemlinje).
// node spel/testa.cjs [--lang sv] [--snabb]   → bilderna hamnar i spel/bilder/ (git ignorerar dem).
// Guiden spelas med riktiga tryck på spelets tryckytor (window.SPEL.kn()), aldrig på fasta koordinater.
// Mäter K1 (varje tryckyta minst 44×44 pt), K2 (inget under notchen eller hemlinjen) och K13 (tid till första
// handling och första belöning) och räknar fel i konsolen.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = __dirname, UT = path.join(ROT, 'bilder');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LANG = arg('--lang') || 'sv', SNABB = process.argv.includes('--snabb'), BARA = arg('--bara');   // --bara c2: bara spår C2-proven
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 420000);
const VARLD = /^(kassa-|sak-|sal-|duk-)/;       // saker i världen följer kameran och får ligga under listerna
// ingen trafik mot den riktiga servern: cinema.8bitcat.io svarar 500 i proven (spelet ska klara det och säga «Ingen kontakt»)
const SERVER = /cinema\.8bitcat\.io/;
// CORS-huvudena behövs för att den låtsade servern ska nås från 127.0.0.1 (s8). Utan svar → 500, som förut.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
const blockera = (p, svar) => p.route(SERVER, (r) => { if(r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
  const v = svar && svar(r.request()); return v ? r.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify(v) }) : r.fulfill({ status: 500, headers: CORS, body: 'fel' }); });

async function kor(b, port, W, H, tot){
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SNABB ? 1 : 2 }), fel = [], tagg = LANG + '-' + W; await blockera(p);
  p.on('pageerror', e => fel.push(String(e.stack || e).slice(0, 400))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME|net::/.test(m.text())) fel.push(m.text().slice(0, 300)); });
  const adr = `http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`;
  await p.goto(adr); const t0 = Date.now();   // varje sida har ett eget tomt minne = ny spelare
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  let n = 0; const k1 = new Map(), k2 = new Map(); let matta = 0;
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const mat = async (namn) => {
    const [ytor, V] = await p.evaluate(() => [window.SPEL.kn(), window.SPEL.V()]); const topp = Math.max(...ytor.map(k => k.lager || 0));
    for(const k of ytor){ if(!k.fn || /-bg$/.test(k.id) || (k.lager || 0) < topp && topp >= 2) continue; matta++;
      if(k.w < 44 || k.h < 44) k1.set(k.id, `${namn}: ${k.id} ${k.w}×${k.h}`);
      if(!VARLD.test(k.id) && (k.x < 0 || k.x + k.w > V.W || k.y < V.ST || k.y + k.h > V.H - V.SB)) k2.set(k.id, `${namn}: ${k.id} x${k.x} y${k.y} ${k.w}×${k.h}`); }
  };
  const bild = async (namn) => { n++; await p.waitForTimeout(350); await mat(namn); await p.screenshot({ path: path.join(UT, tagg + '-' + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const tryck = async (re, vant = 250, tyst) => {
    const alla = await kn(), topp = Math.max(...alla.map(k => k.lager || 0)); const k = alla.filter(k => re.test(k.id || '')).sort((a, c) => (c.lager || 0) - (a.lager || 0))[0];
    if(!k){ if(!tyst) fel.push(`hittar ingen tryckyta ${re} (finns: ${alla.filter(k => (k.lager || 0) >= topp - 1).map(k => k.id).join(', ')})`); return false; }
    await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true;
  };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), X = window.SPEL.X(), R = window.SPEL.R(); return { steg: s.guide.steg, klar: s.guide.klar, salda: s.guide.salda, mynt: Math.floor(s.mynt), bilj: s.bilj, stj: Math.floor(s.stj), niva: s.niva, rader: s.sal[0].rader, modal: X.modal && X.modal.typ, ko: X.ko.length, lage: R.sal[0].lage, kopt: Object.keys(s.kopt || {}).filter(k => s.kopt[k]) }; });
  const vanta = async (fn, text, ms = 45000) => { try { await p.waitForFunction(fn, null, { timeout: ms, polling: 150 }); return true; } catch { fel.push('väntade förgäves: ' + text + ' ' + JSON.stringify(await S())); return false; } };
  const steg = (i) => vanta(new Function(`return window.SPEL.S().guide.steg >= ${i}`), 'guidesteg ' + i, 8000);
  const spola = (s) => p.evaluate((s) => window.SPEL.spola(s), s);
  const oppna = async (typ, data, namn) => { await p.evaluate(([t, d]) => { window.SPEL.X().ko.length = 0; window.SPEL.oppna(t, d); }, [typ, data || {}]); await p.waitForTimeout(450); await bild('ruta-' + (namn || typ)); };
  const stang = () => p.evaluate(() => { window.SPEL.X().ko.length = 0; window.SPEL.X().fira = null; window.SPEL.stang(); });   // firandet av en ny nivå lägger annars en ruta i kön mitt i nästa tryck

  // ---- guiden som ny spelare ----
  await p.waitForTimeout(700); await bild('guide-0-kassan');
  const fore = await S(); await p.mouse.click(W / 2, H * 0.3); await p.waitForTimeout(200);
  const fel0 = await S(); if(fel0.steg !== 0 || fel0.modal) fel.push('tryck utanför målet under guiden gjorde något');
  let tForst = 0, tBelon = 0;
  for(let i = 0; i < 80 && (await S()).salda < 3; i++){ if(SNABB) await spola(1); await tryck(/^kassa-/, SNABB ? 60 : 350); const s = await S(); if(!tForst && s.salda > 0){ tForst = Date.now() - t0; tBelon = tForst; } }
  await steg(1); await bild('guide-1-popcornmaskinen');
  await tryck(/^sak-/); await steg(2); await bild('guide-2-bygg');
  await tryck(/^flik-bygg$/, 500); await steg(3); await bild('guide-3-stolsrad');
  await tryck(/^kop-rad-0$/, 500); await steg(4); await bild('guide-4-publiken');
  for(let i = 0; i < 120 && !(await kn()).some(k => k.id === 'duk-0' && k.fn); i++){ if(SNABB) await spola(1); await tryck(/^kassa-/, SNABB ? 40 : 300, true); }
  await bild('guide-4b-starta-filmen'); await tryck(/^duk-0$/, 500); await steg(5); await bild('guide-5-filmen-rullar');
  if(SNABB) await spola(30); else await vanta(() => window.SPEL.R().sal[0].lage !== 'film', 'filmen tar slut', 60000);
  await p.waitForTimeout(400); await bild('guide-5b-stada');
  await tryck(/^sal-0$/, 700); await vanta(() => window.SPEL.S().guide.klar, 'guiden klar', 8000); const tGuide = Date.now() - t0;
  await p.waitForTimeout(900); await bild('guide-klar-beloning');
  await tryck(/^belonOk$/, 900); await bild('ruta-notisfraga'); await tryck(/^notisJa$/, 700, true);
  await stang(); await p.waitForTimeout(400); await bild('spelet-efter-guiden');
  const efter = await S();

  // ---- första passet: spela en stund och bygg det som går ----
  for(let i = 0; i < 40; i++){ await spola(3); await p.evaluate(() => window.SPEL.bot({ tryck: true })); }
  await stang(); await p.waitForTimeout(500); await bild('spelet-forsta-passet');
  const pass = await S();

  // ---- varje flik och ruta ----
  await tryck(/^flik-bygg$/, 500); await bild('bygg-rum'); await tryck(/^tab-disk$/, 400); await bild('bygg-diskar'); await tryck(/^tab-dekor$/, 500); await bild('bygg-dekor');
  if((await S()).modal === 'erbj') fel.push('köperbjudande visades i första passet (K13)');
  await stang(); await p.waitForTimeout(200); await stang();
  await tryck(/^flik-film$/, 500); await bild('film-album'); await stang();
  await tryck(/^flik-folk$/, 500); await bild('folk'); await stang();
  await tryck(/^flik-butik$/, 500); await bild('butik');
  const b0 = await S(); await tryck(/^kop-popcorn$/, 1200); await stang(); await p.waitForTimeout(300); const b1 = await S(); if(b1.bilj !== b0.bilj + 40) fel.push(`Popcornhinken gav ${b1.bilj - b0.bilj} guldbiljetter, inte 40`);
  await tryck(/^meny$/, 500); await bild('meny');
  await tryck(/^m-sprak$/, 500, true); await bild('meny-sprak'); await stang();
  await oppna('kompisar'); await stang(); await oppna('fler'); await stang();
  await tryck(/^gava$/, 500); await bild('dagens-gava'); await tryck(/^gavaTa$/, 900, true); await stang();
  // s1: dagens uppdrag. Ett klart uppdrag ger guldbiljetter, och alla tre ger stjärnbonusen
  // (gåvans ruta stänger sig själv 0,9 s efter hämtningen, så vänta in den först)
  await p.waitForTimeout(1300); await stang(); await tryck(/^uppdrag$/, 600); await bild('uppdrag'); if((await S()).modal !== 'uppdrag') fel.push('Uppdrag öppnades inte'); await stang(); await p.waitForTimeout(400);
  { const f = await p.evaluate(() => { const u = window.SPEL_IN.uppd(); u.l.forEach(a => { a.nu = a.mal; a.tagen = 0; }); u.bonus = 0;   /* provspelaren (bot) kan redan ha hämtat något */ const s = window.SPEL.S(); return { b: s.bilj, st: s.stj }; });
    await stang(); await tryck(/^uppdrag$/, 500); await bild('uppdrag-klara'); for(const k of [0, 1, 2]) await tryck(new RegExp('^uppd-' + k + '$'), 350);
    const e = await p.evaluate(() => { const s = window.SPEL.S(), u = window.SPEL_IN.uppd(); return { b: s.bilj, st: s.stj, bonus: u.bonus, stj: u.stj }; });
    if(e.b !== f.b + 12) fel.push(`uppdragen gav ${e.b - f.b} guldbiljetter, inte 12`); if(!e.bonus || e.st < f.st + e.stj) fel.push('stjärnbonusen för alla tre uppdragen kom inte'); await bild('uppdrag-hamtade'); await stang(); }
  await tryck(/^mal$/, 500); await bild('vagen-till-palatset'); await stang();
  await oppna('kassaskap', { mynt: 1240, dubbel: false, sek: 7200, extra: 800 }); if((await kn()).some(k => k.id === 'kop-dubbelkassa')) fel.push('köp i kassaskåpet under första passet (K23)'); await stang();
  await oppna('saknas', { saknas: 900, pris: 1500 }); await stang();
  // p8: trailern. I kassaskåpet dubblar den mynten; i «För lite mynt» går den att hoppa ur utan att något händer
  await oppna('kassaskap', { mynt: 1000, dubbel: false, sek: 7200, extra: 0 }, 'kassaskap-trailer'); await tryck(/^trailer-kassaskap$/, 900); await bild('trailer');
  await p.evaluate(() => { window.SPEL.X().modal.t0 -= 30; }); await p.waitForTimeout(200); await bild('trailer-klar'); await tryck(/^belonOk$/, 500);
  { const m = await p.evaluate(() => { const m = window.SPEL.X().modal; return m && { typ: m.typ, dubbel: m.dubbel }; }); if(!m || m.typ !== 'kassaskap' || !m.dubbel) fel.push('trailern dubblade inte kassaskåpet: ' + JSON.stringify(m)); } await stang();
  { const m0 = await p.evaluate(() => window.SPEL.S().mynt); await oppna('saknas', { saknas: 900, pris: 1500 }, 'saknas-trailer'); await tryck(/^trailer-saknas$/, 600); await tryck(/^trailerHoppa$/, 500);
    const e = await p.evaluate(() => ({ typ: window.SPEL.X().modal && window.SPEL.X().modal.typ, n: window.SPEL.S().trailer.n })); if(e.typ !== 'saknas' || e.n !== 1) fel.push('Hoppa ur i trailern: ' + JSON.stringify(e)); await stang(); }
  await oppna('notis'); await stang();
  await oppna('erbj', { k: 'startpaket' }, 'erbjudande-startpaket'); await stang();
  await oppna('erbj', { k: 'rodamattan' }, 'erbjudande-rodamattan'); await stang();
  await oppna('salong', { i: 0 });
  // s5: kvällens program. Välj en film i salongens ruta; filmvalet ligger ovanpå och salongen visar valet efteråt
  await tryck(/^prog-0$/, 500); await bild('filmval'); await tryck(/^val-(stum|komedi)\d$/, 500); if(!(await p.evaluate(() => window.SPEL.S().sal[0].prog))) fel.push('programmet sattes inte'); if((await S()).modal !== 'salong') fel.push('salongens ruta låg inte kvar efter filmvalet'); await bild('salong-program'); await stang();
  await oppna('niva', { niva: 1 }); await stang();
  await oppna('affisch', { film: 'stum1' }); await stang();
  await oppna('guldduk', { genre: 'stum' }); await stang();
  await oppna('tack', { k: 'dubbelkassa' }); await stang();
  await oppna('recension', { vt: 'kritik', namn: 'Vera Lind', nyckel: 'bra', stj: 120 }, 'recension-bra'); await stang();   // s4
  await oppna('recension', { vt: 'stjarna', namn: 'Ruby Sterling', nyckel: 'bada', stj: 12 }, 'recension-bada'); await stang();
  const u = await p.evaluate(() => window.SPEL.S().saker.find(s => /popcorn/.test(s.id))?.u); if(u != null){ await oppna('sak', { u }); await stang(); }
  // balansen 23 dec 2026: högst ett erbjudande per pass, i ordningen Premiärpaketet → det som gäller för alltid → Biljettsäcken.
  // Andra passet: dekorfliken visar Röda mattan-erbjudandet en gång, men först när Premiärpaketet har visats (här för tre dagar sedan)
  await p.evaluate(() => { const s = window.SPEL.S(); s.erbj.start = Date.now() - 73 * 3600e3; window.SPEL.VA.spara(); });
  await p.reload(); await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 }); await p.waitForTimeout(900); await bild('andra-passet-start'); await stang(); await p.waitForTimeout(300); await stang();
  await tryck(/^flik-bygg$/, 500); await tryck(/^tab-dekor$/, 600); await bild('andra-passet-dekor'); if((await S()).modal !== 'erbj') fel.push('Röda mattan erbjöds inte när dekorfliken öppnades i andra passet');
  // m7: erbjudandet ligger ovanpå Bygg, och Bygg ligger kvar på Dekor när det stängs
  await tryck(/^stang$/, 500); const kvar = await p.evaluate(() => { const m = window.SPEL.X().modal; return m ? m.typ + ':' + m.flik : 'ingen'; }); if(kvar !== 'bygg:dekor') fel.push('Bygg låg inte kvar när Röda mattan stängdes (' + kvar + ')'); await bild('andra-passet-dekor-kvar'); await stang();
  // p2: från andra passet visar kassaskåpet vad Dubbel biljettkassa hade gett
  await oppna('kassaskap', { mynt: 1240, dubbel: false, sek: 7200, extra: 800 }); if((await kn()).some(k => k.id === 'kop-dubbelkassa')) fel.push('två erbjudanden i samma pass (kassaskåpet efter Röda mattan)'); await stang();
  await oppna('saknas', { saknas: 900, pris: 1500 }); if((await kn()).some(k => k.id === 'kop-biljettsack')) fel.push('två erbjudanden i samma pass (Biljettsäcken efter Röda mattan)'); await stang();
  await p.evaluate(() => { const X = window.SPEL.X(), s = window.SPEL.S(); X.erbjudet = null; X.atervand = s.sessioner % 2; });
  await oppna('kassaskap', { mynt: 1240, dubbel: false, sek: 7200, extra: 800 }, 'kassaskap-pass2'); if(!(await kn()).some(k => k.id === 'kop-dubbelkassa')) fel.push('kassaskåpet visar inte Dubbel biljettkassa i andra passet'); await stang();
  // butiken på nivå 4 (då visas Regissörens valv): allt ska få plats utan att bläddra
  await p.evaluate(() => { window.SPEL.ge(0, 0, 2100); window.SPEL.X().ko.length = 0; window.SPEL.stang(); }); await p.waitForTimeout(300); await stang();
  await tryck(/^flik-butik$/, 500); await bild('butik-niva4');
  const but = await p.evaluate(() => { const X = window.SPEL.X(); return { scroll: X.modal && X.modal.scrollMax || 0, kop: window.SPEL.kn().filter(k => /^kop-|^aterstall$/.test(k.id)).map(k => k.id) }; });
  if(but.scroll > 0) fel.push('butiken måste bläddras (' + but.scroll + ' pt)'); if(!but.kop.includes('aterstall')) fel.push('Återställ köp syns inte i butiken');
  // p4: Premiärkväll. Köpet läggs i lager; «Starta nu» startar timmen, «Senare» sparar den till butikens Starta-knapp
  if(!but.kop.includes('kop-premiarkvall')) fel.push('Premiärkväll syns inte i butiken (testkop)');
  await tryck(/^kop-premiarkvall$/, 1200); await bild('premiarkvall-tack'); await tryck(/^premkv-nu$/, 600);
  { const pk = await p.evaluate(() => window.SPEL_IN.premKv()); if(!pk.aktiv || pk.lager !== 0 || pk.kvar < 3500e3) fel.push('Premiärkväll startade inte: ' + JSON.stringify(pk)); }
  await stang(); await p.waitForTimeout(400); await bild('premiarkvall-hud');
  await tryck(/^flik-butik$/, 500); await tryck(/^kop-premiarkvall$/, 1200); await tryck(/^premkv-sen$/, 500); await tryck(/^flik-butik$/, 500); await bild('premiarkvall-butik');
  if(!(await kn()).some(k => k.id === 'premkv-start')) fel.push('Starta-knappen för Premiärkväll i lager syns inte');
  await stang(); await p.evaluate(() => { window.SPEL.X().cam.y = -99999; }); await p.waitForTimeout(600); await bild('spelet-overst');

  const rad = { storlek: `${W}×${H}`, bilder: n, matta, k1: [...k1.values()], k2: [...k2.values()], fel, tForst, tBelon, tGuide, efterGuide: efter, pass, butik: but.kop.length };
  console.log(`\n== ${W}×${H} ==`);
  console.log(`bilder: ${n} · mätta tryckytor: ${matta}`);
  console.log(`K1 under 44 pt: ${rad.k1.length}${rad.k1.length ? '\n  ' + rad.k1.join('\n  ') : ''}`);
  console.log(`K2 utanför säker yta: ${rad.k2.length}${rad.k2.length ? '\n  ' + rad.k2.join('\n  ') : ''}`);
  console.log(`K13 första handling/belöning: ${(tForst / 1000).toFixed(1)} s efter start · guiden klar efter ${(tGuide / 1000).toFixed(1)} s${SNABB ? ' (snabbspolat)' : ''}`);
  console.log(`efter guiden: ${efter.mynt} mynt, ${efter.bilj} guldbiljetter, ${efter.stj} stjärnor, ${efter.rader} rader · efter första passet: nivå ${pass.niva + 1}, ${pass.stj} stjärnor, ${pass.mynt} mynt`);
  console.log(`fel: ${fel.length}${fel.length ? '\n  ' + fel.join('\n  ') : ''}`);
  tot.push(rad); await p.close();
}

// «Hoppa över» är en riktig knapp, och guiden går att öppna igen från menyn
async function hoppa(b, port, tot){
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }), fel = []; await blockera(p);
  p.on('pageerror', e => fel.push(String(e.stack || e).slice(0, 400)));
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`); await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 }); await p.waitForTimeout(700);
  const tryck = async (re) => { const k = (await p.evaluate(() => window.SPEL.kn())).filter(k => re.test(k.id || '')).sort((a, c) => (c.lager || 0) - (a.lager || 0))[0]; if(!k){ fel.push('hittar ingen tryckyta ' + re); return; } await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(500); };
  await tryck(/^guideHoppa$/); if(!(await p.evaluate(() => window.SPEL.S().guide.klar))) fel.push('Hoppa över avslutade inte guiden');
  await p.evaluate(() => { window.SPEL.X().ko.length = 0; window.SPEL.stang(); }); await p.waitForTimeout(300);
  await tryck(/^meny$/); await tryck(/^m-guide$/); await p.waitForTimeout(400);
  const g = await p.evaluate(() => ({ klar: window.SPEL.S().guide.klar, steg: window.SPEL.S().guide.steg, knapp: window.SPEL.kn().some(k => k.id === 'guideHoppa') }));
  if(g.klar || !g.knapp) fel.push('guiden öppnades inte igen från menyn ' + JSON.stringify(g));
  await p.screenshot({ path: path.join(UT, LANG + '-guide-igen.png') });
  console.log(`\n== Hoppa över och Guide i menyn ==\nfel: ${fel.length}${fel.length ? '\n  ' + fel.join('\n  ') : ''}`); tot.push({ fel, k1: [], k2: [] });
}

// ---- spår C2: festivalen, festivalpasset, nya städer, säsongspremiärerna och besöket hos en vän ----
// Datum och klocka låses med Playwrights klocka, så att helgen, julen och premiärkvällen går att prova vilken dag som helst.
async function c2(b, port, tot, W = 390, H = 844){
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SNABB ? 1 : 2 }), fel = [], tagg = LANG + '-' + W + '-c2'; let n = 0;
  const k1 = new Map(), k2 = new Map();
  p.on('pageerror', e => fel.push(String(e.stack || e).slice(0, 400))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME|net::/.test(m.text())) fel.push(m.text().slice(0, 300)); });
  const svar = {}; await blockera(p, (q) => { const u = new URL(q.url()); const f = svar[u.pathname]; return f ? f(q) : null; });
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const mat = async (namn) => { const [ytor, V] = await p.evaluate(() => [window.SPEL.kn(), window.SPEL.V()]); const topp = Math.max(...ytor.map(k => k.lager || 0));
    for(const k of ytor){ if(!k.fn || /-bg$/.test(k.id) || (k.lager || 0) < topp && topp >= 2) continue;
      if(k.w < 44 || k.h < 44) k1.set(k.id, `${namn}: ${k.id} ${k.w}×${k.h}`);
      if(!VARLD.test(k.id) && (k.x < 0 || k.x + k.w > V.W || k.y < V.ST || k.y + k.h > V.H - V.SB)) k2.set(k.id, `${namn}: ${k.id} x${k.x} y${k.y} ${k.w}×${k.h}`); } };
  const bild = async (namn) => { n++; await p.waitForTimeout(350); await mat(namn); await p.screenshot({ path: path.join(UT, tagg + '-' + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const tryck = async (re, vant = 300) => { const alla = await kn(), k = alla.filter(k => re.test(k.id || '')).sort((a, c) => (c.lager || 0) - (a.lager || 0))[0];
    if(!k){ fel.push(`hittar ingen tryckyta ${re} (finns: ${alla.filter(k => (k.lager || 0) >= 1).map(k => k.id).join(', ')})`); return false; } await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true; };
  const ev = (f, a) => p.evaluate(f, a);
  const stang = () => ev(() => { window.SPEL.X().ko.length = 0; window.SPEL.X().fira = null; window.SPEL.stang(); });
  const oppna = async (typ, data, namn) => { await ev(([t, d]) => { window.SPEL.X().ko.length = 0; window.SPEL.oppna(t, d); }, [typ, data || {}]); await p.waitForTimeout(450); await bild('ruta-' + (namn || typ)); };
  const tid = async (t) => { await p.clock.setFixedTime(new Date(t)); };
  const spela = async (varv, o = { tryck: true }) => { for(let i = 0; i < varv; i++){ await ev(() => window.SPEL.spola(3)); await ev((o) => window.SPEL.bot(o), o); } };
  const lobbyn = async () => { await stang(); await ev(() => { window.SPEL.X().cam.y = 99999; }); await p.waitForTimeout(500); };

  // en spelare på nivå 3 en lördag eftermiddag (julveckan): guiden överhoppad och andra passet
  await tid('2026-12-26T15:00:00');
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`); await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 }); await p.waitForTimeout(600);
  await ev(() => { window.SPEL.guideHoppa(); window.SPEL.X().forstaPass = false; window.SPEL.ge(30000, 40, 320); }); await stang(); await spela(10); await stang();

  // ---- s3: festivalen ----
  for(let i = 0; i < 30 && !(await kn()).some(k => k.id === 'festival'); i++) await p.waitForTimeout(200);   // knappen ritas i nästa bildruta
  if(!(await kn()).some(k => k.id === 'festival')) fel.push('knappen Festival syns inte en lördag');
  await bild('fest-knapp');
  await tryck(/^festival$/, 500); await bild('fest-inbjudan');
  await tryck(/^festGa$/, 600); if(!(await ev(() => window.SPEL.S().fest.med))) fel.push('Gå med i festivalen gick inte');
  await stang(); await spela(40);
  const fest = await ev(() => ({ ...window.SPEL.S().fest, film: window.SPEL.R().sal.map(r => r.film && r.film.genre) }));
  if(!(fest.p > 0)) fel.push('juryn gav inga poäng: ' + JSON.stringify(fest));
  if(!fest.film.includes('festival')) fel.push('salongerna visar inga tävlingsfilmer: ' + JSON.stringify(fest.film));
  await lobbyn(); await bild('fest-juryn');
  await oppna('festival', {}, 'festival-poang');
  // ---- p7: stegarna med de poäng juryn gett hittills ----
  await tryck(/^festFlik-stege$/, 400); await bild('stegar-poang');
  // guld: palmen hamnar i förrådet
  await ev(() => { const f = window.SPEL.S().fest; f.p = 9999; }); await stang();
  for(let i = 0; i < 20 && !(await ev(() => window.SPEL.S().lager.festpalm > 0)); i++) await spela(3);   // medaljen delas ut när nästa visning slutar
  await stang();
  if(!(await ev(() => window.SPEL.S().lager.festpalm > 0))) fel.push('guld gav ingen Festivalpalm');
  await oppna('festival', {}, 'festival-guld');
  await ev(() => { window.SPEL.X().ko.length = 0; window.SPEL.stang(); });

  // ---- p7: Festivalstegen och Festivalpasset ----
  await oppna('festival', { flik: 'stege' }, 'stegar-alla');
  const b0 = await ev(() => window.SPEL.S().bilj);
  await tryck(/^festFri0$/, 400); if(!(await ev((b0) => window.SPEL.S().bilj > b0 && window.SPEL.S().fest.stege & 1, b0))) fel.push('första steget på Festivalstegen gav inga guldbiljetter');
  if((await kn()).some(k => /^festPass/.test(k.id))) fel.push('passtegen går att hämta utan Festivalpasset');
  if(!(await kn()).some(k => k.id === 'kop-festivalpass')) fel.push('köpknappen för Festivalpasset syns inte (testkop)');
  await tryck(/^kop-festivalpass$/, 700); await bild('pass-tack');
  if(!(await ev(() => window.SPEL.VA.kopt('festivalpass')))) fel.push('köpet av Festivalpasset gick inte igenom');
  await stang(); await oppna('festival', { flik: 'stege' }, 'stegar-med-pass');
  if((await kn()).some(k => k.id === 'kop-festivalpass')) fel.push('köpknappen syns fast passet redan ägs');
  await tryck(/^festPass0$/, 600); await bild('pass-affisch');
  if(!(await ev(() => Object.keys(window.SPEL.S().affischer).some(k => /^pass-/.test(k))))) fel.push('passets affisch kom inte');
  await ev(() => window.SPEL.stang()); await oppna('festival', { flik: 'stege' }, 'stegar-efter-affisch');
  for(const i of [1, 2, 3, 4]) await tryck(new RegExp('^festPass' + i + '$'), 300);
  const pl = await ev(() => ({ s: window.SPEL.S().lager.festskylt | 0, m: window.SPEL.S().lager.festmatta | 0, pass: window.SPEL.S().fest.pass }));
  if(!(pl.s > 0 && pl.m > 0 && pl.pass === 31)) fel.push('passtegen gav inte skylten och mattan: ' + JSON.stringify(pl));
  await bild('stegar-hamtade');
  // dekoren från passet i lobbyn
  await ev(() => { const VA = window.SPEL.VA; for(const id of ['festmatta', 'festskylt', 'festpalm']){ const pt = VA.forstaPlats(id); if(pt) VA.stallSak(id, pt[0], pt[1]); } });
  await lobbyn(); await bild('pass-dekor-lobbyn');

  // ---- s6: en ny stad efter Premiärpalatset ----
  if((await kn()).some(k => k.id === 'stad')) fel.push('knappen Ny stad syns före nivå 10');
  const fore = await ev(() => ({ bilj: window.SPEL.S().bilj, aff: Object.keys(window.SPEL.S().affischer).length, kop: Object.keys(window.SPEL.S().kop).length, stjM: window.SPEL.VA.stjMult() }));
  await ev(() => { const s = window.SPEL.S(); s.stj = 155000; s.niva = 9; });
  await p.waitForFunction(() => window.SPEL.X().modal?.typ === 'stad', null, { timeout: 12000, polling: 150 }).catch(() => {}); await p.waitForTimeout(400);
  if(!(await ev(() => window.SPEL.X().modal?.typ === 'stad'))) fel.push('rutan En ny stad visades inte på nivå 10');
  await bild('stad-ruta');
  await tryck(/^stadFlytta$/, 400); await bild('stad-saker');
  await tryck(/^stadJa$/, 900);
  const efter = await ev(() => { const s = window.SPEL.S(); return { stad: s.stad, niva: s.niva, mynt: s.mynt, sal: s.sal.length, bilj: s.bilj, aff: Object.keys(s.affischer).length, kop: Object.keys(s.kop).length, palm: s.lager.festpalm | 0, matta: s.lager.festmatta | 0, skylt: s.lager.festskylt | 0, saker: s.saker.length, stjM: window.SPEL.VA.stjMult(), folk: window.SPEL.R().folk.length }; });
  if(efter.stad !== 1 || efter.niva !== 0 || efter.sal !== 1 || efter.saker !== 2) fel.push('flytten började inte om: ' + JSON.stringify(efter));
  if(efter.bilj < fore.bilj || efter.aff !== fore.aff || efter.kop !== fore.kop) fel.push('flytten tappade guldbiljetter, affischer eller köp: ' + JSON.stringify({ fore, efter }));
  if(!(efter.palm > 0 && efter.matta > 0 && efter.skylt > 0)) fel.push('dekoren från festivalen och passet följde inte med: ' + JSON.stringify(efter));
  await bild('stad-valkommen');
  await stang(); await spela(6); await stang();
  if(!(await ev(() => window.SPEL.R().folk.length > 0 && window.SPEL.S().visningar > 0))) fel.push('ingen publik i den nya staden');
  await lobbyn(); await bild('stad-1-lobbyn');
  for(const st of [2, 3, 4]){ await ev((st) => { window.SPEL.S().stad = st; }, st); await lobbyn(); await bild('stad-' + st + '-lobbyn'); }
  await ev(() => { window.SPEL.S().stad = 1; });

  // ---- s7: säsongspremiärerna styrs av datumet ----
  const premId = (t) => ev((t) => window.SPEL.D.kvallensPremiar(new Date(t).getTime()).id, t);
  const vantat = { '2026-12-19T19:00:00': /^premiar\d$/, '2026-12-20T19:00:00': /^sasong-jul$/, '2026-12-26T19:00:00': /^sasong-jul$/, '2026-12-27T19:00:00': /^premiar\d$/,
    '2026-12-30T19:00:00': /^sasong-nyar$/, '2027-01-01T19:00:00': /^sasong-nyar$/, '2027-01-02T19:00:00': /^premiar\d$/, '2027-02-11T19:00:00': /^premiar\d$/,
    '2027-02-12T19:00:00': /^sasong-valentin$/, '2027-02-14T19:00:00': /^sasong-valentin$/, '2027-02-15T19:00:00': /^premiar\d$/ };
  for(const [t, re] of Object.entries(vantat)){ const id = await premId(t); if(!re.test(id)) fel.push(`premiären ${t} blev ${id}, väntade ${re}`); }
  for(const [t, namn] of [['2026-12-24T19:00:00', 'jul'], ['2026-12-31T19:30:00', 'nyar'], ['2027-02-14T18:30:00', 'valentin']]){
    await tid(t); await stang(); await spela(14); await stang();
    const pr = await ev(() => ({ prem: window.SPEL.R().premiar, film: window.SPEL.R().sal.map(r => r.film && r.film.id) }));
    if(!pr.prem || !pr.film.includes('sasong-' + namn)) fel.push(`ingen ${namn}premiär kl. ${t.slice(11, 16)}: ` + JSON.stringify(pr));
    for(let v = 0; v < 20 && !(await ev((id) => !!window.SPEL.S().affischer[id], 'sasong-' + namn)); v++){ await spela(1); await stang(); }
    if(!(await ev((id) => !!window.SPEL.S().affischer[id], 'sasong-' + namn))) fel.push(`affischen för ${namn}premiären kom inte`);
    await lobbyn(); await bild('sasong-' + namn);
  }
  await tid('2026-12-26T15:00:00');

  // ---- s8: besök hos en vän (servern är låtsad här; den riktiga provas i server/test.mjs) ----
  const BILD = { niva: 5, stad: 2, sal: [[4, 3], [4, 2], [3, 1]], rum: ['sal', 'sal', 'arkad', 'sal'], vh: 1,
    dekor: [['kassa', 2, 0], ['popcorn', 6, 0], ['lask', 8, 0], ['palm', 1, 4], ['festpalm', 9, 4], ['matta', 4, 3], ['fontan', 2, 2]], aff: ['komedi0', 'sasong-jul', 'pass-rymd', 'premiar3'] };
  let posts = 0;
  Object.assign(svar, {
    '/reg': () => ({ kod: '123456' }),
    '/vanner': () => ({ kod: '123456', vanner: [{ kod: '654321', namn: 'Amber Fox', rang: 5, streak: 3, idag: null, inne: false }] }),
    '/bild': (q) => q.method() === 'POST' ? (posts++, { ok: true, skrev: 1 }) : { ok: true, namn: 'Amber Fox', bild: BILD, t: 1 },
    '/recension': () => ({ ok: true, dag: '2026-12-26' }),
    '/recensioner': () => ({ ok: true, recensioner: [{ kod: '654321', namn: 'Amber Fox', fras: 4, t: 1000 }] }),
  });
  await ev(() => { localStorage.setItem('idlecinema.kod', '123456'); window.SPEL.X().ko.length = 0; window.SPEL.stang(); });
  await oppna('kompisar', {}, 'kompisar'); await p.waitForTimeout(600); await bild('kompisar-lista');
  await tryck(/^besok-654321$/, 900);
  if(!(await ev(() => window.SPEL.X().modal?.typ === 'besok' && window.SPEL.X().modal.lage === 'ok'))) fel.push('besöket hos kompisen öppnades inte: ' + JSON.stringify(await ev(() => window.SPEL.X().modal && { typ: window.SPEL.X().modal.typ, lage: window.SPEL.X().modal.lage })));
  await bild('besok-lobby');
  const bj0 = await ev(() => window.SPEL.S().bilj);
  await tryck(/^fras4$/, 700); await bild('besok-recension');
  if(!(await ev((b) => window.SPEL.S().bilj === b + 5 && window.SPEL.X().modal?.skickad === 4, bj0))) fel.push('recensionen gav inte 5 guldbiljetter');
  await stang(); await oppna('besok', { kod: '654321', namn: 'Amber Fox' }, 'besok-igen'); await p.waitForTimeout(600);
  if((await kn()).some(k => /^fras\d$/.test(k.id))) fel.push('det går att recensera samma kompis två gånger samma dag');
  await stang();
  // recensionerna till spelaren: guldbiljetter en gång, sedan inget nytt
  const BE = './js/besok.js', bj1 = await ev(() => { const s = window.SPEL.S(); if(s.besok) s.besok.sedan = 0; window.SPEL.X().ko.length = 0; return s.bilj; });   // spelets egen runda kan redan ha hämtat den
  await ev(async (m) => { const be = await import(m); await be.hamtaRecensioner(true); }, BE); await p.waitForTimeout(300);
  if(!(await ev((b) => window.SPEL.S().bilj === b + 5 && (window.SPEL.X().modal?.typ === 'belon' || window.SPEL.X().ko.some(k => k.typ === 'belon')), bj1))) fel.push('recensionen från kompisen gav inga guldbiljetter: ' + JSON.stringify(await ev((b) => ({ fore: b, nu: window.SPEL.S().bilj, ko: window.SPEL.X().ko.map(k => k.typ), ruta: window.SPEL.X().modal?.typ, sedan: window.SPEL.S().besok?.sedan }), bj1)));
  await ev(() => { const x = window.SPEL.X(); const k = x.ko.find(k => k.typ === 'belon'); x.ko.length = 0; if(k) window.SPEL.oppna(k.typ, k.data); }); await p.waitForTimeout(450); await bild('ruta-recension-fick'); await stang();
  await ev(async (m) => { const be = await import(m); await be.hamtaRecensioner(true); }, BE);
  if(!(await ev((b) => window.SPEL.S().bilj === b + 5, bj1))) fel.push('samma recension gav guldbiljetter två gånger');
  // ögonblicksbilden: högst en gång per 10 minuter och bara när den ändrats
  await ev(() => { window.SPEL.S().besok.sistT = 0; window.SPEL.S().besok.sist = ''; }); await p.waitForTimeout(400); posts = 0;   // spelets egen runda kan redan ha skickat en bild
  await ev(() => { window.SPEL.S().besok.sistT = 0; window.SPEL.S().besok.sist = ''; });
  await ev(async (m) => { const be = await import(m); await be.skickaBild(); await be.skickaBild(); }, BE);
  if(posts !== 1) fel.push(`bilden skickades ${posts} gånger i rad (ska vara 1)`);
  await ev(async (m) => { window.SPEL.S().besok.sistT = Date.now() - 11 * 60e3; const be = await import(m); await be.skickaBild(); }, BE);
  if(posts !== 1) fel.push('en oförändrad bild skickades igen efter 10 minuter');
  await ev(async (m) => { const s = window.SPEL.S(); s.besok.sistT = Date.now() - 11 * 60e3; s.mynt += 1; s.saker[0].x = s.saker[0].x === 2 ? 3 : 2; const be = await import(m); await be.skickaBild(); }, BE);
  if(posts !== 2) fel.push('en ändrad bild skickades inte efter 10 minuter');
  const storlek = await ev(async (m) => { const be = await import(m); return JSON.stringify(be.bild()).length; }, BE);
  if(storlek > 2000) fel.push('ögonblicksbilden är för stor: ' + storlek);
  // servern svarar 500 eller inte alls: «Ingen kontakt», och inget hänger
  svar['/bild'] = () => null;
  await oppna('besok', { kod: '654321', namn: 'Amber Fox' }, 'besok-500'); await p.waitForTimeout(700); await bild('besok-ingen-kontakt');
  if(!(await ev(() => window.SPEL.X().modal?.lage === 'nat'))) fel.push('besöket visar inte Ingen kontakt när servern svarar 500');
  await stang();
  await p.route(/cinema\.8bitcat\.io\/bild/, () => {});   // svarar aldrig: klientens tidsgräns (4 s) tar över
  await oppna('besok', { kod: '654321', namn: 'Amber Fox' }, 'besok-tyst'); await p.waitForTimeout(4600);
  if(!(await ev(() => window.SPEL.X().modal?.lage === 'nat'))) fel.push('besöket hänger när servern inte svarar');
  await stang(); await p.unroute(/cinema\.8bitcat\.io\/bild/);

  await p.close();
  console.log(`\n== Spår C2 ${W}×${H} ==\nbilder: ${n}\nK1 under 44 pt: ${k1.size}${k1.size ? '\n  ' + [...k1.values()].join('\n  ') : ''}\nK2 utanför säker yta: ${k2.size}${k2.size ? '\n  ' + [...k2.values()].join('\n  ') : ''}\nfel: ${fel.length}${fel.length ? '\n  ' + fel.join('\n  ') : ''}`);
  tot.push({ fel, k1: [...k1.values()], k2: [...k2.values()] });
}

const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true }); for(const f of fs.readdirSync(UT)) if(f.startsWith(LANG + '-')) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), tot = [];
  if(BARA !== 'c2') for(const [W, H] of [[390, 844], [430, 932]]){ try { await kor(b, srv.address().port, W, H, tot); } catch(e){ console.log('KRASCH', W, String(e.stack || e).slice(0, 600)); tot.push({ fel: ['krasch'], k1: [], k2: [] }); } }
  if(BARA !== 'c2') try { await hoppa(b, srv.address().port, tot); } catch(e){ console.log('KRASCH hoppa', String(e.stack || e).slice(0, 400)); tot.push({ fel: ['krasch'], k1: [], k2: [] }); }
  for(const [W, H] of [[390, 844], [430, 932]]){ try { await c2(b, srv.address().port, tot, W, H); } catch(e){ console.log('KRASCH c2', W, String(e.stack || e).slice(0, 600)); tot.push({ fel: ['krasch c2'], k1: [], k2: [] }); } }
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); srv.close();   // Edge kan ta minuter på sig att stänga
  const s = tot.reduce((a, r) => ({ fel: a.fel + r.fel.length, k1: a.k1 + r.k1.length, k2: a.k2 + r.k2.length }), { fel: 0, k1: 0, k2: 0 });
  console.log(`\nSUMMA: fel ${s.fel} · K1 ${s.k1} · K2 ${s.k2}`); process.exit(s.fel + s.k1 + s.k2 ? 1 : 0);
});
