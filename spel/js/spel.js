// Idle Cinema: Popcorn Empire – spelet. Du ärver en sliten kvartersbio: publiken går in genom ytterdörren, köar till
// biljettkassan, handlar popcorn och sätter sig i salongen. Du säljer biljetter, startar filmen, städar och bygger
// ut, rum för rum uppåt, till ett premiärpalats. Världen räknas i varld.js, rutorna ritas i rutor.js, och den här
// filen ritar biografen, räknarna och guiden och tar emot trycken. Allt i Drömgården-stilen: 1 bildpunkt = 2×2.
import { L, LANG } from './i18n.js';
import { ljudStart, ljud, musik } from './ljud.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import { R, UT, DORR, KORR } from './varld.js';
import * as PL from './plattform.js';
import { tyg, list, lampor, cv, g, V, C, Q, r2, storlek, fmt, text, textBredd, stycke, rekt, rit, ik, biljett, skylt, stapel, prick, knapp, yta, KN, UI, A, X, nedtryckt, textIk, ikL } from './ui.js';
import { RUTOR, nastaSteg, oppnaSteg, tidLang, kanBygga, byggVal } from './rutor.js';
import * as SC from './scen.js';
import * as FE from './festival.js';
import * as ST from './stad.js';
import * as SA from './sasong.js';
import * as BE from './besok.js';   // s3/p7: veckans filmfestival och festivalpasset
import * as IN from './innehall.js';   // spår C1: nytt innehåll (salongsuppgraderingar m.m.)
Object.assign(RUTOR, IN.RUTOR);

const S = () => VA.S;
const TS = 32;
// räknarna överst: mynt, målraden, «Nästa» (glider in när guiden är klar) och premiärens band
const hudH = () => V.ST + 142 + r2(34 * (X.nastaA || 0)), barH = () => V.SB + 68;
const sx = (wx) => V.OX + wx * TS, sy = (wy) => wy * TS - X.cam.y;
// nästa steg räknas om ett par gånger i sekunden, inte varje bildruta
let nastaC = null, nastaT = -9, byggC = false;
const nastaVal = () => { const t = X.t || 0; if(t - nastaT > 0.4 || t < nastaT){ nastaT = t; nastaC = S().guide.klar ? nastaSteg() : null; byggC = kanBygga(); } return nastaC; };
// byggplatsen överst i huset: nästa salong eller rum som nivån har öppnat men som inte är byggt
function byggPlats(){
  const s = S(); if(!s.guide.klar || s.rum.includes('tak')) return null;
  const ns = VA.nastaSalong(); if(ns && s.niva >= ns.niva) return { namn: L(['Screen {0}', 'Salong {0}'], ns.i + 1), pris: ns.pris };
  for(const [typ, d] of Object.entries(D.RUM)) if(typ !== 'vanthall' && !VA.harRum(typ) && s.niva >= d.niva) return { namn: L(d.namn), pris: d.pris };
  return null;
}
const PLATS_H = 3.5;
const camMin = () => (R.topp - (byggPlats() ? PLATS_H : 0)) * TS - hudH(), camMax = () => (VA.lobbyRader() + 4.5) * TS - (V.H - barH());
const KX = { sx, sy, figur: (...a) => ritaFigur(...a), guldmatta: () => S().niva >= 9 || VA.kopt('rodamattan') };   // det scen.js behöver för att rita i världen
const klampKam = (y) => Math.max(Math.min(camMin(), camMax()), Math.min(camMax(), y));
window.addEventListener('resize', () => { storlek(); X.cam.y = klampKam(X.cam.y); });
storlek();
X.forstaPass = S().sessioner === 0;
// balansen 23 dec 2026: högst ett köperbjudande per pass, och i den här ordningen: först Premiärpaketet, sedan det som gäller för alltid
// (kassaskåpets rad och Röda mattan), sist Biljettsäcken. Ett nytt pass börjar också när spelaren har varit borta i en timme.
// varannan = bara vartannat pass (kassaskåpet öppnas först i varje pass och skulle annars alltid ta platsen)
A.farErbjuda = (sort, varannan) => {
  const s = S(), startSett = !!s.erbj.start || !!s.kop.startpaket || VA.kopt('premiar'), permSett = !!s.erbj.perm || !!s.erbj.roda || (VA.kopt('dubbelkassa') && VA.kopt('rodamattan'));
  if(X.forstaPass || X.erbjudet || (sort !== 'start' && !startSett) || (sort === 'valuta' && !permSett) || (varannan && (s.sessioner + (X.atervand | 0)) % 2)) return false;
  X.erbjudet = sort; if(sort === 'permanent') s.erbj.perm = Date.now(); return true;
};

// ---------- köpen, statistiken och notiserna ----------
const hStat = (n, f) => PL.h(n, f);
PL.kopKopplingar({ ge: (k) => IN.geKop(k) || VA.geKop(k), harTx: (id) => S().tx.includes(id), sparaTx: (id) => { S().tx.push(id); if(S().tx.length > 200) S().tx.shift(); VA.spara(); }, agt: (k) => VA.kopt(k) || !!S().kop[k] });
function gladtOgonblick(varfor){ if(X.modal || X.ko.length || !S().guide.klar) return; PL.gladtOgonblick(varfor, S().speldagar); }
A.kop = async (k, plats) => {
  const r = await PL.kop(k, plats);
  if(r === 'ok'){ ljud('kop'); konfetti(V.W / 2, V.H * 0.4, 40); VA.layout(); A.oppna('tack', { k }); }
  else if(r === 'web') A.toast(L(['Purchases work in the app from the App Store.', 'Köp fungerar i appen från App Store.']));
  else if(r === 'vantar') A.toast(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if(r === 'fel') A.toast(L(['The purchase did not go through.', 'Köpet gick inte igenom.']));
  else if(r === 'agt') A.toast(L(['You already own it.', 'Du äger det redan.']));
  return r;
};
A.aterstall = async () => { const n = await PL.aterstall(); A.toast(n === 'web' ? L(['Purchases work in the app from the App Store.', 'Köp fungerar i appen från App Store.']) : n === 'fel' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Your purchases are back.', 'Dina köp är tillbaka.']) : L(['Nothing to restore.', 'Inget att återställa.'])); VA.layout(); };

// ---------- rutorna: en kö för allt som öppnas av sig själv ----------
A.oppna = (typ, data = {}) => { if(!RUTOR[typ]) return; X.modal = { typ, a: 0, ut: 0, scroll: 0, ...data }; X.scrollRuta = null; ljud('klick');
  if(typ === 'butik'){ try { window.stats8?.butik?.(data.fran || 'flik'); } catch { /* ok */ } } RUTOR[typ].oppnad?.(X.modal); };
// m7: en ruta ovanpå den som redan är öppen (erbjudandet ovanpå Bygg). När den stängs ligger den undre kvar.
A.oppnaOver = (typ, data = {}) => { const under = X.modal && !X.modal.ut ? X.modal : null; A.oppna(typ, { ...data, under }); };
A.stang = () => { const m = X.modal; if(m && !m.ut){ m.ut = 0.001; } };
A.ko = (typ, data = {}) => { if(!X.ko.some(k => k.typ === typ && typ !== 'affisch')) X.ko.push({ typ, data }); };
A.toast = (s) => { X.toast = { s, t: 2.6 }; };
A.spara = () => VA.spara();
A.ljud = ljud;
A.hStat = hStat;
A.glad = gladtOgonblick;   // betygsfrågan går via samma kontroll som allt annat: aldrig ovanpå en ruta eller före en ruta i kön (K26)

// ---------- engångstips efter guiden (K14): första gången en roll går att anställa pekar en pil på Folk ----------
const persVarde = (id) => { const d = D.PERSONAL[id], v = id === 'kassa' ? d.takt[1] : d.tid[1]; return String(v).replace('.', LANG === 'en' ? '.' : ','); };
function tipsKoll(dt){
  const s = S();
  if(X.tips){ if(X.modal) { if(X.modal.typ === 'folk') X.tips = null; return; } X.tips.t -= dt; if(X.tips.t <= 0) X.tips = null; return; }
  if(!s.guide.klar || X.modal || X.ko.length || X.place || X.fira) return;
  for(const id of ['kassa', 'stad']){ const d = D.PERSONAL[id]; if(s.tips[id] || s.niva < d.niva || VA.pers(id) || !VA.har(VA.anstPris(id))) continue;
    s.tips[id] = 1; VA.spara(); X.tips = { mal: 'flik-folk', t: 9, text: L(d.namn) + ' · ' + L(d.text, persVarde(id)) }; ljud('pling'); return; }
}
// K14: att biografen går att dra upp och ner visas med två pilar vid kanten tills spelaren har dragit en gång
function ritaDragTips(){
  const s = S(); if(s.tips.drag || !s.guide.klar || X.modal || X.place || X.tips || X.fira || camMax() - camMin() < 100) return;
  const x = V.W - 48, m = r2((hudH() + V.H - barH()) / 2), d = Math.abs(Math.sin(X.t * 3)) * 10;
  rit(G.ikon('pil'), x, m - 62 - d); g.save(); g.translate(0, (m + 34 + d) * 2 + 28); g.scale(1, -1); rit(G.ikon('pil'), x, m + 34 + d); g.restore();
}
function ritaTips(){
  const tp = X.tips; if(!tp || X.modal || X.place) return; const k = KN.find(a => a.id === tp.mal); if(!k) return;
  const bh = 58, by = V.H - barH() - bh - 40, hy = by + bh + 4 + Math.abs(Math.sin(X.t * 5)) * 8;
  g.globalAlpha = Math.min(1, tp.t * 3, (9 - tp.t) * 5);
  ui_papperBubbla(8, by, V.W - 16, bh); stycke(tp.text, 22, by + bh / 2 + 2, V.W - 44, { size: 13, bold: true, maxRader: 2, lh: 16, mitt: true });
  g.save(); g.translate(0, hy * 2 + 28); g.scale(1, -1); rit(G.ikon('pil'), k.x + k.w / 2 - 14, hy); g.restore();   // pilen pekar ner mot fliken
  g.globalAlpha = 1;
}

// ---------- m2: första filmen nära. Kameran går in till dubbel storlek på duken och publiken första gången en film visas ----------
// X.zoom = { sal, e }: e går 0 → 1 på 0,4 s. Världen ritas förstorad kring salongen, och tryckytorna i världen flyttas med.
function zoomLage(){
  const z = X.zoom; if(!z || z.e <= 0) return null; const rum = VA.salRum(z.sal); if(!rum) return null;
  const e = z.e * z.e * (3 - 2 * z.e), px = sx(5.5), py = Math.round(sy(rum.y0 + 1.25)), tx = V.W / 2, ty = (hudH() + V.H - barH() - (guideAktiv() ? 140 : 0)) / 2;
  return { k: 1 + e, px, py, cx: Math.round(px + (tx - px) * e), cy: Math.round(py + (ty - py) * e) };
}
const Z = (x, y) => { const z = zoomLage(); return z ? [z.cx + (x - z.px) * z.k, z.cy + (y - z.py) * z.k] : [x, y]; };
function zoomSteg(dt){
  const z = X.zoom; if(!z) return; const r = R.sal[z.sal], inne = !!r && r.lage === 'film' && VA.filmTid(z.sal) - r.t > 0.7 && !X.modal && !X.place;
  z.e = Math.max(0, Math.min(1, z.e + (inne ? dt : -dt) / 0.4)); if(!inne && z.e <= 0) X.zoom = null;
}

// ---------- effekter: det som flyger, dammar och firar ----------
const malPos = { mynt: () => [78, V.ST + 31], bilj: () => [208, V.ST + 31], stj: () => [V.W - 40, V.ST + 82] };
// n mynt/stjärnor/biljetter flyger i en båge från (x, y) på skärmen till sin räknare
// a2: det som flyger från världen (under = 1) ritas under en öppen ruta; belöningar från rutan själv flyger ovanpå den
function flyg(typ, x, y, n, antal = 1, under = 0){
  if(X.snabb || X.flyg.length > 46) return;
  antal = Math.max(1, Math.min(antal, 10)); const per = n / antal;
  for(let i = 0; i < antal; i++) X.flyg.push({ typ, x, y, x0: x + (Math.random() - 0.5) * 30, y0: y + (Math.random() - 0.5) * 20, t: -i * 0.06, dur: 0.55 + Math.random() * 0.2, n: per, bx: (Math.random() - 0.5) * 120, under });
}
A.flyg = flyg;
const vantar = (typ) => { let s = 0; for(const f of X.flyg) if(f.typ === typ) s += f.n; return s; };
function konfetti(x, y, n = 60){ if(X.snabb) return; for(let i = 0; i < n; i++){ const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 260; X.konf.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 180, t: 0, liv: 1.2 + Math.random() * 0.8, c: [C.guld, C.guldL, C.rod, C.petrolL, C.vit, '#f49aa0'][i % 6], s: 4 + (i % 2) * 2 }); } }
A.konfetti = konfetti;
const fx = (o) => { if(!X.snabb && X.fx.length < 60) X.fx.push({ t: 0, ...o }); };
let sistMyntLjud = 0;
UT.ljud = (n) => { if(!X.snabb) ljud(n); };
UT.mynt = (wx, wy, n, tyst, nk) => { if(X.snabb) return; const [x, y] = Z(sx(wx), sy(wy)); if(y < hudH() - 20 || y > V.H - barH()){ return; } if(!SC.sammaTal(nk, n)) fx({ typ: 'tal', wx, wy, s: '+' + fmt(n), c: C.guldL, nk, n }); flyg('mynt', x, y, n, 1, 1); if(!tyst && X.t - sistMyntLjud > 0.12){ sistMyntLjud = X.t; ljud('kassa'); } };
UT.stj = (wx, wy, n) => { if(X.snabb) return; const y = Math.max(hudH() + 30, Math.min(V.H - barH() - 30, sy(wy))); fx({ typ: 'tal', wx, wy: (y + X.cam.y) / TS, s: '+' + fmt(n), c: C.guldL, stor: 1, stj: 1 }); const [zx, zy] = Z(sx(wx), y); flyg('stj', zx, zy, n, Math.min(10, Math.max(3, n)), 1); };
UT.prat = (gast, tecken) => { if(!X.snabb && X.prat.length < 10) X.prat.push({ g: gast, tecken, t: 1.3 }); };
UT.damm = (wx, wy, n = 5) => { for(let i = 0; i < n; i++) fx({ typ: 'damm', wx: wx + (Math.random() - 0.5) * (n > 6 ? 8 : 1.6), wy: wy + (Math.random() - 0.5) * (n > 6 ? 4 : 0.8), t: -Math.random() * 0.3 }); UT.ljud('bygg'); };
UT.glimt = (i) => { const rum = VA.salRum(i); for(let n = 0; n < 8; n++) fx({ typ: 'glimt', wx: 2 + Math.random() * 6, wy: rum.y0 + 1 + Math.random() * 4, t: -Math.random() * 0.4 }); };
UT.salt = (q, manuell) => { q.skak = 0.18; if(manuell) UT.ljud('biljett'); };
UT.filmstart = (i) => { if(!X.snabb && S().visningar === 0 && !S().tips.zoom){ S().tips.zoom = 1; X.zoom = { sal: i, e: 0 }; visaRum(VA.salRum(i)); }
  UT.ljud('gong'); setTimeout(() => UT.ljud('projektor'), 700); };
UT.filmslut = (i, n, full) => { if(n >= 6) UT.ljud('jubel'); };
UT.fullsatt = () => UT.ljud('jubel');
UT.full = (i) => { if(S().fullSal === 1) hStat('full_salong'); if(S().guide.klar) gladtOgonblick('fullt'); };
UT.affisch = (film) => { S().nytt.film = 1; A.ko('affisch', { film: film.id }); };
UT.guldduk = (genre) => { A.ko('guldduk', { genre }); };
// m3: delmålet är klart: mynten flyger från raden till räknaren
UT.delmal = (d) => { hStat('delmal', { plats: d.typ + d.mal }); if(X.snabb) return; X.delBlink = 0.8; flyg('mynt', V.W / 2, V.ST + 122, d.mynt, 6); ljud('pling'); A.toast(L(['Goal reached! +{0} coins', 'Delmålet klart! +{0} mynt'], fmt(d.mynt))); };
UT.niva = (n) => { window.balans8?.niva(n + 1); hStat('niva', { plats: 'n' + (n + 1) }); S().nytt.bygg = 1; X.fira = { t: 0, niva: n }; if(!X.snabb){ ljud('fanfar'); konfetti(V.W / 2, V.H * 0.35, 90); } VA.spara(); };

// ---------- kameran ----------
function visaRum(rum, direkt){ const mal = klampKam(rum ? (rum.y0 - 2) * TS - hudH() - 8 : camMax()); if(direkt) X.cam.y = mal; else X.cam.mal = mal; }
A.visaRum = visaRum;
A.visaLobby = () => { X.cam.mal = klampKam(camMax() - 60); };
// avtäckningen när något nytt har byggts: kameran åker dit, dammet lägger sig och sedan kommer jublet
A.avtack = (rum) => { A.stang(); visaRum(rum); setTimeout(() => { ljud('fanfar'); konfetti(V.W / 2, hudH() + 140, 50); }, 700); };

// ---------- ställa ut saker i lobbyn ----------
A.placera = (id, u = 0) => { const s = u && S().saker.find(a => a.u === u), p = s ? [s.x, s.y] : VA.forstaPlats(id) || [4, 2]; A.stang(); X.place = { id, u, x: p[0], y: p[1] }; A.visaLobby(); };
function placeraKlart(){
  const p = X.place; if(!p) return;
  if(p.u){ if(VA.flyttaSak(p.u, p.x, p.y)){ X.place = null; VA.spara(); } else nejSkak(); return; }
  const r = VA.stallSak(p.id, p.x, p.y);
  if(r.ok){ X.place = null; hStat('byggt', { plats: p.id }); VA.spara(); if(D.SAKER[p.id].typ === 'dekor' && !S().erbj.roda && !VA.kopt('rodamattan') && A.farErbjuda('permanent')){ S().erbj.roda = Date.now(); A.ko('erbj', { k: 'rodamattan' }); } }
  else if(r.saknas){ X.place = null; A.saknas(r, 'sak'); } else nejSkak();
}
function nejSkak(){ X.skak = 0.3; ljud('oj'); }
A.nejSkak = nejSkak;
// «pengarna räcker inte»: säger vad som fattas, ungefär hur långt det är dit och vägarna framåt
A.saknas = (r, plats) => { hStat('pengar_racker_inte', { plats }); ljud('oj'); A.oppna('saknas', { saknas: r.saknas, plats }); };

// ---------- guiden: spelaren gör sakerna själv ----------
const trasig = () => S().saker.find(s => s.trasig);
const GUIDE = [
  { mal: () => 'kassa-1', text: () => L(['The audience is queueing! Tap the box office to sell tickets.', 'Publiken köar! Tryck på biljettkassan och sälj biljetter.']) + ' ' + Math.min(3, S().guide.salda) + '/3', klar: () => S().guide.salda >= 3 },
  { mal: () => trasig() ? 'sak-' + trasig().u : null, text: () => L(['The popcorn machine is broken. Tap it to fix it – it is on the house.', 'Popcornmaskinen är trasig. Tryck på den så lagar vi den – jag bjuder.']), klar: () => !trasig() },
  { mal: () => 'flik-bygg', text: () => L(['Twelve creaky seats are not enough. Tap Build.', 'Tolv knarrande stolar räcker inte. Tryck på Bygg.']), klar: () => X.modal?.typ === 'bygg' },
  { mal: () => 'kop-rad-0', text: () => L(['Buy one more row of seats. Here are the coins for it.', 'Köp en stolsrad till. Här får du mynten till den.']), klar: () => S().sal[0].rader >= 3, in: () => { const p = D.radPris(0, S().sal[0].rader); if(S().mynt < p){ const n = p - S().mynt; S().mynt += n; flyg('mynt', V.W / 2, V.H / 2, n, 6); } } },
  { mal: () => sittande0() ? 'duk-0' : null, fri: () => !sittande0(), text: () => sittande0() ? L(['The guests are seated. Tap the screen to start the film!', 'Publiken har satt sig. Tryck på duken och starta filmen!']) : L(['The guests are finding their seats. Sell more tickets meanwhile.', 'Publiken letar upp sina platser. Sälj fler biljetter så länge.']), klar: () => R.sal[0].lage === 'film' || S().visningar > 0, in: () => visaRum(VA.salRum(0)) },
  { mal: () => R.sal[0].lage !== 'film' && S().sal[0].dricks ? 'sal-0' : null, fri: () => !(R.sal[0].lage !== 'film' && S().sal[0].dricks), text: () => R.sal[0].lage === 'film' ? (X.zoom ? L(['The film is rolling! Watch the audience.', 'Filmen rullar! Titta på publiken.']) : L(['The film is rolling! Keep selling tickets for the next showing.', 'Filmen rullar! Sälj fler biljetter till nästa visning.'])) : L(['The film is over. Tap the screen room to tidy up and collect the tips.', 'Filmen är slut. Tryck på salongen, städa och hämta dricksen.']), klar: () => S().visningar > 0 && !S().sal[0].dricks && !S().sal[0].smuts },
];
const sittande0 = () => R.sal[0].plats.some(r => r.some(a => a && a.lage === 'sitter'));
const guideAktiv = () => !S().guide.klar;
function guideSteg(){
  const gd = S().guide; if(gd.klar) return;
  while(gd.steg < GUIDE.length && GUIDE[gd.steg].klar()){ hStat('guide_steg_' + gd.steg); gd.steg++; ljud('pling'); if(gd.steg < GUIDE.length) GUIDE[gd.steg].in?.(); VA.spara(); }
  if(gd.steg >= GUIDE.length) guideKlar(true);
}
function guideKlar(belona){
  const gd = S().guide; if(gd.klar) return; gd.klar = true; gd.steg = GUIDE.length; hStat('intro_klar');
  for(const s of S().saker) if(s.trasig) VA.laga(s.u);
  if(belona && S().guideBelonad){ ljud('pling'); A.toast(L(['That was the whole guide.', 'Det var hela guiden.'])); }   // guiden en gång till ger ingen ny belöning
  else if(belona){ S().guideBelonad = 1; hStat('forsta_vinst'); S().mynt += 100; S().bilj += 5; flyg('mynt', V.W / 2, V.H / 2, 100, 8); flyg('bilj', V.W / 2, V.H / 2, 5, 3); ljud('fanfar'); konfetti(V.W / 2, V.H * 0.4, 70);
    A.ko('belon', { rubrik: L(['Well done!', 'Bra jobbat!']), text: L(['Your cinema is up and running. Here are 100 coins and 5 golden tickets to start with.', 'Biografen är igång. Här är 100 mynt och 5 guldbiljetter att börja med.']), ik: 'premiar', knapp: L(['Continue', 'Fortsätt']) }); }
  if(PL.kanFraga() && !S().notisFragad){ S().notisFragad = true; A.ko('notis'); }
  VA.spara();
}
A.guideHoppa = () => { if(X.modal) X.modal = null; guideKlar(false); };
A.guideIgen = () => { const s = S(); s.guide = { steg: 0, klar: false, salda: 0 }; X.modal = null; A.visaLobby(); GUIDE[s.guide.steg].in?.(); };

// ---------- ritning: världen ----------
function ritaFigur(l, wx, wy, dir, gt, gar, o = {}){
  const f = gar ? Math.floor(gt) % 4 : 0;
  if(!gar && !o.jubel && !o.lyft) o.andas = (Math.floor(X.t * 1.6 + wx * 2.3 + wy * 1.1) & 3) === 0;   // K19: den som står still andas, var och en i egen takt
  const c = G.figur(l, dir === 3 ? 2 : dir, f, o), x = sx(wx) - G.FIG.cx * 2, y = sy(wy) - G.FIG.fot * 2 - (o.lyft || 0);
  if(!o.utanSkugga && !o.sitt) rit(G.skugga(), sx(wx) - 14, sy(wy) - 8);
  rit(c, x, y, dir === 3);
}
const tidText = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function ritaVarld(){
  const s = S(), LR = VA.lobbyRader(), lista = [], topY = hudH() - 80, botY = V.H - barH() + 80;
  const syns = (y0, y1) => sy(y1) > topY && sy(y0) < botY;
  rekt(0, 0, V.W, V.H, '#241a22');
  // rummen
  for(const rum of R.rum){ if(!syns(rum.y0 - 2, rum.y0 + rum.rader)) continue;
    const o = rum.typ === 'sal' ? { duk: s.sal[rum.i].duk, guld: R.sal[rum.i].film && s.guldduk[R.sal[rum.i].film.genre] } : { rader: rum.rader };
    rit(G.rumBild(rum.typ, o), V.OX, sy(rum.y0 - 2)); }
  // byggplatsen ovanför det översta rummet: en streckad ram och en skylt som leder till Bygg
  const bp = byggPlats();
  if(bp && sy(R.topp) > topY){ const x0 = sx(1), y0 = sy(R.topp - PLATS_H) + 12, w = 9 * TS, h = PLATS_H * TS - 20, rad = VA.har(bp.pris);
    rekt(x0, y0, w, h, '#2e2026'); rekt(x0, y0 + h - 6, w, 6, '#3a2830');
    for(let i = 0; i < w; i += 16){ rekt(x0 + i, y0, 8, 2, C.guldDD); rekt(x0 + i, y0 + h - 2, 8, 2, C.guldDD); } for(let j = 0; j < h; j += 16){ rekt(x0, y0 + j, 2, 8, C.guldDD); rekt(x0 + w - 2, y0 + j, 2, 8, C.guldDD); }
    const sw = 216, sh = 60, bx = r2(sx(5.5) - sw / 2), by = r2(y0 + (h - sh) / 2 - (rad ? Math.abs(Math.sin(X.t * 3)) * 4 : 0));
    rekt(bx + 20, by + sh, 4, y0 + h - by - sh, C.mork3); rekt(bx + sw - 24, by + sh, 4, y0 + h - by - sh, C.mork3);   // skyltens ben
    skylt(bx, by, sw, sh, { fyll: rad ? C.sammet : C.mork2, kant: rad ? C.guld : C.guldD, kantL: rad ? C.guldL : C.guld }); ik('bygg', bx + 10, by + 16);
    text(bp.namn, bx + 44, by + 20, { size: 14, bold: true, farg: C.gradde, max: sw - 54 });
    textIk([{ ik: 'mynt' }, fmt(bp.pris)], bx + 42, by + 42, { size: 13, bold: true, farg: rad ? C.guldL : C.papper3 });
    yta('sal-ny', x0, y0, w, h, () => A.oppna('bygg', { flik: 'rum' }), { lager: 0 }); }
  // gatan
  const guldmatta = s.niva >= 9 || VA.kopt('rodamattan');
  if(syns(LR, LR + 5)) rit(G.gata(DORR, guldmatta), V.OX, sy(LR));
  // affischerna på lobbyns vägg: de fyra senaste i samlingen
  const aff = Object.keys(s.affischer).slice(-4);
  [20, 46, 108, 134].forEach((px, i) => { const f = aff[i] && D.filmMed(aff[i]); rit(f ? G.affisch(f) : G.affischTom(), V.OX + px * 2, sy(-2) + 2); });
  // lobbyn: mattor först, sedan sakerna i djupordning
  for(const sak of s.saker){ const d = D.SAKER[sak.id]; if(X.place && X.place.u === sak.u) continue;
    let v = 0; if(sak.id === 'kassa') v = VA.pers('kassa') ? 1 : 0; else if(sak.id === 'popcorn' || sak.id === 'guldpop') v = sak.trasig ? 2 : (R.disk.get(sak.u)?.pop > 0 ? (Math.floor(X.t * 10) & 1) : 0);
    const b = G.sak(sak.id, d.w, d.h, sak.n, v), q = R.koer.get(sak.u), dx = q && q.skak > 0 ? (Math.floor(X.t * 40) & 1 ? 2 : -2) : (X.skak > 0 && X.skakMal === 'sak-' + sak.u ? (Math.floor(X.t * 40) & 1 ? 4 : -4) : 0);
    const rita = () => rit(b.c, sx(sak.x) - b.ox * 2 + dx, sy(sak.y) - b.oy * 2);
    if(G.PLATT[sak.id]) rita(); else lista.push([sak.y + d.h - 0.05, rita]);
    if(sak.trasig) lista.push([sak.y + d.h, () => rit(G.pratbubbla('ut'), sx(sak.x) + 4, sy(sak.y) - 62 - Math.abs(Math.sin(X.t * 4)) * 6)]);
  }
  SC.lobby(lista, KX); FE.lobby(lista, KX); ST.lobby(lista, KX); SA.lobby(lista, KX); IN.lobby(lista, KX);   // s5: affischstället vid entrén (innehall.js)
  // salongerna
  for(const rum of R.rum){ if(!syns(rum.y0 - 2, rum.y0 + rum.rader)) continue;
    if(rum.typ === 'sal'){ const i = rum.i, ss = s.sal[i], r = R.sal[i], d = G.dukMatt(ss.duk);
      SC.duk(rum, KX); IN.salDekor(rum, KX);
      if(ss.rader < D.MAXRADER) rit(G.radTom(), sx(2), sy(rum.y0 + 1 + ss.rader));
      for(let n = 0; n < ss.smuts * 4; n++){ const hx = Math.abs(Math.sin(i * 7 + n * 13.7)) * 7.4 + 1, hy = Math.abs(Math.cos(i * 3 + n * 9.1)) * 4.6 + 0.2; rit(G.skrap(n), sx(hx), sy(rum.y0 + hy) + 6); }
      for(let a = 0; a < ss.rader; a++) lista.push([rum.y0 + 1 + a + 0.95, () => rit(G.stolsrad(IN.guldStol(i), SC.radFas(i, a)), sx(2) - 2, sy(rum.y0 + 1 + a))]);
      if(VA.pers('maskin') && i === 0) lista.push([rum.y0 + 0.7, () => ritaFigur(PERS[2], 9.5, rum.y0 + 0.7, 0, 0, false, { pers: 1 })]);
    } else if(D.RUMFOLK[rum.typ]){ D.RUMFOLK[rum.typ].forEach(([x, y, dir], n) => lista.push([rum.y0 + y, () => ritaFigur(RUMLOOK[(n * 3 + rum.rader) % RUMLOOK.length], x + 0.5, rum.y0 + y, dir, 0, false, { jubel: rum.typ !== 'vip' && Math.floor(X.t * 1.5 + n * 0.7) % 5 === 0 })])); }
  }
  // publiken
  for(const a of R.folk){ if(a.ute || sy(a.y) < topY || sy(a.y) > botY + 40) continue;
    if(a.lage === 'sitter') lista.push([a.y, () => ritaFigur(a.look, a.x, a.y, 1, 0, false, { utanSkugga: 1, jubel: a.jubel > 0, lyft: a.hopp > 0 ? Math.round(Math.sin(a.hopp * Math.PI) * 4) * 2 : 0 })]);
    else { const sitt = VA.sitter(a); lista.push([a.y + (sitt ? 0.1 : 0), () => ritaFigur(a.look, a.x, a.y, sitt ? a.sdir : a.dir, a.gt, a.gar, { bar: a.bar, sitt })]); } }
  for(const a of R.folk) if(a.vip && !a.ute) lista.push([a.y + (a.lage !== 'sitter' && VA.sitter(a) ? 0.1 : 0) + 0.001, () => IN.vipPynt(a, KX)]);   // s4: stjärngästens hatt, glasögon och stjärna
  // personalen
  const st = R.stadare; if(st && VA.pers('stad')) lista.push([st.y, () => { ritaFigur(PERS[0], st.x, st.y, st.lage === 'stadar' ? (Math.floor(st.gt / 3) & 1 ? 2 : 3) : st.dir, st.gt, st.gar || st.lage === 'stadar', { pers: 1 }); rit(G.ikon('kvast'), sx(st.x) + 2, sy(st.y) - 34); }]);
  if(VA.pers('vakt')) lista.push([0.8, () => ritaFigur(PERS[1], 9.5, 0.8, 0, 0, false, { pers: 1 })]);
  lista.sort((a, b) => a[0] - b[0]); for(const [, f] of lista) f();
  // entrétaket över dörren
  if(syns(LR, LR + 2)) rit(G.entretak(Math.floor(X.t * 2)), V.OX + (DORR * 16 - 24) * 2, sy(LR) + 14);
  SC.efter(KX);
  // mörkret i salongen medan filmen går, och skyltarna
  for(const rum of R.rum){ if(!syns(rum.y0 - 2, rum.y0 + rum.rader)) continue;
    const yv = sy(rum.y0 - 2);
    if(rum.typ === 'sal'){ const i = rum.i, ss = s.sal[i], r = R.sal[i], n = r.plats.reduce((a, rad) => a + rad.filter(q => q && q.lage === 'sitter').length, 0), cap = VA.platser(i);
      SC.morker(rum, KX); IN.salEfter(rum, KX);
      const namn = L(['Screen {0}', 'Salong {0}'], i + 1) + ' · ' + L(r.film.namn);
      rekt(sx(1), sy(rum.y0) + 2, 9 * TS, 24, 'rgba(42,28,30,.82)'); rekt(sx(1), sy(rum.y0) + 26, 9 * TS, 2, 'rgba(42,28,30,.4)');   // K5: namnraden läses alltid, även över publiken
      text(namn, sx(1) + 6, sy(rum.y0) + 14, { size: 12, bold: true, farg: C.gradde, kant: C.mork, max: 8.6 * TS - 70 });
      text(r.lage === 'film' ? tidText(VA.filmTid(i) - r.t) : n + '/' + cap, sx(10) - 6, sy(rum.y0) + 14, { size: 12, bold: true, farg: r.lage === 'film' ? C.guldL : C.gradde, kant: C.mork, align: 'right' });
      // tryckytor: hela salongen (ruta eller städa) och duken (starta filmen)
      yta('sal-' + i, sx(1), yv + 64, 9 * TS, 6 * TS, () => { if(ss.dricks || ss.smuts){ VA.stada(i); VA.spara(); } else if(!guideAktiv()) A.oppna('salong', { i }); }, { lager: 0 });
      if(ss.dricks > 0 && r.lage !== 'film'){ const by = sy(rum.y0 + 3) - 20 - Math.abs(Math.sin(X.t * 3.2)) * 8; skylt(sx(5.5) - 44, by, 88, 34, { fyll: C.sammet }); ik('kvast', sx(5.5) - 40, by + 3); ik('mynt', sx(5.5) - 12, by + 3); text(fmt(ss.dricks), sx(5.5) + 16, by + 17, { size: 12, bold: true, farg: C.gradde, max: 26 }); }
      // m1: medan publiken letar upp sina platser i guiden säger en skylt hur många som har satt sig
      if(guideAktiv() && i === 0 && r.lage === 'in' && r.res > n){ const t = L(['The audience is coming: {0}/{1}', 'Publiken kommer: {0}/{1}'], n, r.res), sw = r2(Math.min(9 * TS - 16, textBredd(t, 12, true) + 28)), by = n > 0 ? yv + 96 : yv + 18;
        skylt(sx(5.5) - sw / 2, by, sw, 28, { fyll: C.sammet }); text(t, sx(5.5), by + 14, { size: 12, bold: true, farg: C.gradde, align: 'center', max: sw - 14 }); }
      if(r.lage === 'in' && n > 0){ const bw = 108, bx = sx(5.5) - bw / 2, by = yv + 14; knapp('duk-' + i, bx, by, bw, 36, L(['Start film', 'Starta filmen']), () => { VA.startaFilm(i, true); }, { farg: 'guld', size: 13, lager: 0 }); }
    } else if(rum.typ !== 'lobby'){ const d = D.RUM[rum.typ]; rekt(sx(1), sy(rum.y0) + 2, 9 * TS, 24, 'rgba(42,28,30,.82)'); text(L(d.namn), sx(1) + 6, sy(rum.y0) + 14, { size: 12, bold: true, farg: C.gradde, kant: C.mork });
      const per = d.ink * D.NIVAMULT[s.niva]; text('+' + fmt(per * 60) + ' / min', sx(10) - 6, sy(rum.y0) + 14, { size: 12, bold: true, farg: C.guldL, kant: C.mork, align: 'right' }); }
  }
  // tryckytor i lobbyn: sakerna
  if(!X.place) for(const sak of s.saker){ const d = D.SAKER[sak.id], b = G.sak(sak.id, d.w, d.h, sak.n, 0), w = Math.max(44, d.w * TS), h = Math.max(44, b.c.height * 2);
    if(sak.id === 'kassa'){ const q = R.koer.get(sak.u); yta('kassa-' + sak.u, sx(sak.x) - 6, sy(sak.y) - b.oy * 2 - 4, d.w * TS + 12, h + 24, () => tryckKassa(q, sak), { lager: 0 });
      // m1: i guidens väntan pekar en pil på kassan, så att spelaren säljer fler biljetter under tiden
      if(q && q.folk.length && !q.folk[0].vag.length && guideAktiv() && S().guide.steg >= 4 && X.guideFri){ const hy = sy(sak.y) - b.oy * 2 - 36 - Math.abs(Math.sin(X.t * 5)) * 8; g.save(); g.translate(0, hy * 2 + 28); g.scale(1, -1); rit(G.ikon('pil'), sx(sak.x + 1) - 14, hy); g.restore(); }
      if(q && q.folk.length && !VA.pers('kassa') && !q.folk[0].vag.length && !guideAktiv()){ const by = sy(sak.y) - b.oy * 2 - 30 - Math.abs(Math.sin(X.t * 4)) * 6; rit(G.ikon('biljett'), sx(sak.x + 1) - 14, by); } }
    else yta('sak-' + sak.u, sx(sak.x + d.w / 2) - w / 2, sy(sak.y + d.h) - h, w, h, () => { if(sak.trasig){ VA.laga(sak.u); VA.spara(); } else A.oppna('sak', { u: sak.u }); }, { lager: 0 }); }
  // effekter i världen
  for(const e of X.fx){ if(e.t < 0) continue; const x = sx(e.wx), y = sy(e.wy);
    if(e.typ === 'damm'){ const f = Math.min(3, Math.floor(e.t * 7)); g.globalAlpha = Math.max(0, 1 - e.t / 0.6); rit(G.damm(f), x - 20, y - 16); g.globalAlpha = 1; }
    else if(e.typ === 'glimt'){ if(Math.floor(e.t * 10) % 2 === 0) rit(G.glimt(), x - 7, y - 7); }
    else if(e.typ === 'tal'){ g.globalAlpha = Math.max(0, Math.min(1, 2 - e.t * 2.2)); text(e.s, x, e.nk ? y - 16 - (e.t < 0.34 ? 4 : 0) : y - e.t * 40, { size: e.stor ? 16 : 13, bold: true, farg: e.c, kant: C.mork, align: 'center' }); if(e.stj) ikL('stjarna', x + textBredd(e.s, 16, true) / 2 + 2, y - e.t * 40 - 10); g.globalAlpha = 1; } }
  // publikens bubblor hålls under salongens namnrad
  for(const p of X.prat){ const a = p.g, rum = a.sal >= 0 ? VA.salRum(a.sal) : null; let by = sy(a.y) - 74 - (1.3 - p.t) * 10; if(rum) by = Math.max(by, sy(rum.y0) + 30); rit(G.pratbubbla(p.tecken), sx(a.x) - 4, by); }
}
const PERS = [{ hud: 1, har: 3, fris: 1, troja: 0, byxa: 0 }, { hud: 3, har: 1, fris: 0, troja: 0, byxa: 0 }, { hud: 0, har: 4, fris: 0, troja: 0, byxa: 0 }];
const RUMLOOK = [{ hud: 0, har: 2, fris: 1, troja: 4, byxa: 0 }, { hud: 2, har: 1, fris: 2, troja: 1, byxa: 3 }, { hud: 4, har: 1, fris: 0, troja: 6, byxa: 1 }, { hud: 1, har: 3, fris: 3, troja: 3, byxa: 2 }, { hud: 3, har: 0, fris: 1, troja: 2, byxa: 0 }];
function tryckKassa(q, sak){
  if(!q) return;
  const r = VA.saljBiljett(q, true);
  if(r === 'ok'){ try { navigator.vibrate?.(8); } catch { /* ok */ } }
  else if(r === 'fullt'){ A.toast(L(['Sold out! Wait for the next showing.', 'Slutsålt! Vänta på nästa visning.'])); q.skak = 0.2; ljud('oj'); }
  else if(r === 'tom' && !guideAktiv()){ if(S().niva >= 0 && VA.pers('kassa') === 0 && S().tips.ko !== 1 && S().salda > 12){ S().tips.ko = 1; } A.oppna('sak', { u: sak.u }); }
}

// ---------- ritning: räknarna, målet och flikarna ----------
// stjärnorna i målraden: en decimal på tusental (79,6K) och aldrig avrundat upp till målet
function fmtMal(n, mal){ n = Math.min(Math.floor(n), mal - 1); if(n < 1e4 || n >= 1e6) return fmt(n); return (Math.floor(n / 100) / 10).toFixed(1).replace('.', DEC) + 'K'; }
const DEC = LANG === 'en' || LANG === 'ms' ? '.' : ',';   // decimaltecknet i spelets språk
function ritaHud(){
  const s = S(), y0 = V.ST + 4; UI.lager = 1;
  // skyltband överst med lampor
  const hh = r2(hudH()); tyg(0, 0, V.W, hh - 12, 'natt'); lampor(0, hh - 12, V.W, Math.floor(X.t * 2)); rekt(0, hh - 4, V.W, 2, C.guldM); rekt(0, hh - 2, V.W, 2, C.mork);
  yta('hud-bg', 0, 0, V.W, hudH(), null);
  // meny (paus) uppe till vänster
  biljett(6, y0, 50, 52, 'mork', { ner: nedtryckt('meny') }); ik('meny', 17, y0 + 4); text(L(['Menu', 'Meny']), 31, y0 + 40, { size: 11, bold: true, farg: C.gradde, align: 'center', max: 44 });
  yta('meny', 4, y0, 54, 54, () => A.oppna('meny'));
  // mynt och guldbiljetter (ett tryck öppnar butiken)
  const stud = (k) => X.studs[k] > 0 ? -Math.round(Math.sin(X.studs[k] / 0.25 * Math.PI) * 3) * 2 : 0;
  const visM = Math.max(0, s.mynt - vantar('mynt')), visB = Math.max(0, s.bilj - vantar('bilj'));
  skylt(62, y0 + 8, 124, 38); ik('mynt', 66, y0 + 13 + stud('mynt')); text(fmt(visM), 98, y0 + 27, { size: 16, bold: true, farg: C.guldL, max: 82 });
  plus(62 + 124 - 18, y0 - 4); yta('mynt', 60, y0, 128, 54, () => A.oppna('butik', { fran: 'mynt' }));
  skylt(192, y0 + 8, 84, 38); ik('biljett', 196, y0 + 13 + stud('bilj')); text(fmt(visB), 228, y0 + 27, { size: 16, bold: true, farg: C.guldL, max: 42 });
  plus(192 + 84 - 18, y0 - 4); yta('bilj', 190, y0, 88, 54, () => A.oppna('butik', { fran: 'biljetter' }));
  // dagens gåva
  const gx = V.W - 56; biljett(gx, y0, 50, 52, VA.gavaKlar() ? 'rod' : 'mork', { ner: nedtryckt('gava') }); ik('gava', gx + 11, y0 + 4 + (VA.gavaKlar() ? -Math.abs(Math.round(Math.sin(X.t * 4) * 2)) * 2 : 0)); text(L(['Gift', 'Gåva']), gx + 25, y0 + 40, { size: 11, bold: true, farg: C.gradde, align: 'center', max: 44 });
  if(VA.gavaKlar()) prick(gx + 40, y0 - 2);
  yta('gava', gx - 2, y0, 54, 54, () => A.oppna('gava'));
  // s1: knappen Uppdrag, och sviten som ett märke på gåvan (innehall.js)
  IN.hud(gx, y0);
  // målet: nivån av tio och stapeln mot nästa
  // a1: målraden står kvar på den gamla nivån tills stjärnorna har landat och stapeln är full (X.visNiva går efter s.niva)
  if(X.visNiva == null || X.visNiva > s.niva) X.visNiva = s.niva;
  const my = y0 + 58, n = X.visNiva, nasta = D.NIVAER[n + 1], fylld = s.niva > n && vantar('stj') === 0;
  skylt(6, my, V.W - 12, 44, { fyll: C.mork2 });
  text(L(['Level {0}/10', 'Nivå {0}/10'], n + 1) + ' · ' + L(D.NIVAER[n].namn), 16, my + 14, { size: 13, bold: true, farg: C.gradde, max: V.W * 0.46 });
  const visS = Math.max(0, s.stj - vantar('stj'));
  if(nasta){ textIk([(fylld ? fmt(nasta.stj) : fmtMal(visS, nasta.stj)) + '/' + fmt(nasta.stj), { ik: 'stjarna' }, L(['to {0}', 'till {0}'], L(nasta.oppnar))], V.W - 16, my + 14, { size: 12, bold: true, farg: fylld ? C.vit : C.guldL, align: 'right' });
    stapel(14, my + 26, V.W - 28, 12, fylld ? 1 : visS / nasta.stj, fylld && Math.floor(X.t * 8) & 1 ? C.guldL : C.guld); }   // samma två tal som står i texten
  else { textIk([fmt(visS), { ik: 'stjarna' }], V.W - 16, my + 14, { size: 12, bold: true, farg: C.guldL, align: 'right' }); text(L(['The Premiere Palace is yours! Collect every poster.', 'Premiärpalatset är ditt! Samla alla affischer.']), 16, my + 32, { size: 11, farg: C.guld, max: V.W - 32 }); }
  yta('mal', 6, my, V.W - 12, 46, () => A.oppna('mal'));
  // nästa steg: en grön rad som öppnar rätt flik. Räcker pengarna inte till något visar den vad spelaren sparar till.
  // m3: när inget går att köpa växlar raden var femte sekund mellan sparmålet och ett litet delmål med belöning
  const na = X.nastaA || 0, v = nastaVal(), ny = my + 46, dm = VA.delmal(), t5 = X.t % 10, visaDel = !!dm && (!v || (!v.rad && t5 >= 5));
  if(na > 0 && visaDel){ g.globalAlpha = na * (v ? Math.min(1, (t5 - 5) / 0.2, (10 - t5) / 0.2) : 1); const ner = nedtryckt('nasta') ? 2 : 0, cy = ny + 14 + ner, bl = X.delBlink > 0 && Math.floor(X.delBlink * 10) & 1;
    biljett(6, ny, V.W - 12, 30, bl ? 'guld' : 'petrol', { ner: !!ner }); ikL('stjarna', 12, cy - 9);
    const hw = textIk(['+' + fmt(dm.mynt), { ik: 'mynt' }], V.W - 16, cy, { size: 12, bold: true, farg: C.vit, align: 'right' });
    text(L(D.DELTEXT[dm.typ], dm.nu, dm.mal), 36, cy, { size: 13, bold: true, farg: C.vit, max: V.W - 60 - hw }); rekt(10, ny + 24, r2((V.W - 20) * dm.nu / dm.mal), 2, C.guldL);
    g.globalAlpha = 1; if(na >= 1) yta('nasta', 6, ny - 8, V.W - 12, 46, () => A.toast(L(['Small goal: reach it for a reward.', 'Delmål: klara det och få en belöning.']))); }
  else if(na > 0 && v){ g.globalAlpha = na * (v.rad || !dm ? 1 : Math.min(1, t5 / 0.2, (5 - t5) / 0.2)); const ner = nedtryckt('nasta') ? 2 : 0, cy = ny + 14 + ner;
    biljett(6, ny, V.W - 12, 30, v.rad ? 'gron' : 'mork', { ner: !!ner });
    const hw = v.rad ? textIk([{ ik: 'mynt' }, fmt(v.pris)], V.W - 18, cy, { size: 13, bold: true, farg: C.vit, align: 'right' }) : textIk([fmt(Math.min(s.mynt, v.pris - 1)) + '/' + fmt(v.pris), { ik: 'mynt' }], V.W - 16, cy, { size: 12, bold: true, farg: C.guldL, align: 'right' });
    if(v.rad){ for(let i = 0; i < 5; i++) rekt(16 + i * 2, cy - 5 + i, 2, 10 - i * 2, C.vit); }   // ▶ finns inte i typsnittet
    else rekt(10, ny + 24, r2((V.W - 20) * Math.min(1, s.mynt / v.pris)), 2, C.guld);
    text(v.rad ? L(v.pers ? ['Next: hire {0}', 'Nästa: anställ {0}'] : v.ny ? ['Next: build {0}', 'Nästa: bygg {0}'] : ['Next: {0}', 'Nästa: {0}'], v.namn) : L(['Save up for {0}', 'Spara till {0}'], v.namn), v.rad ? 32 : 18, cy, { size: 13, bold: true, farg: v.rad ? C.vit : C.gradde, max: V.W - (v.rad ? 56 : 42) - hw });
    g.globalAlpha = 1; if(na >= 1) yta('nasta', 6, ny - 8, V.W - 12, 46, () => oppnaSteg(v)); }
  // kvällens premiär: ett eget band med nedräkning
  const py = ny + r2(34 * na), prem = D.kvallensPremiar(), nu = new Date(), tim = nu.getHours(), sekIdag = tim * 3600 + nu.getMinutes() * 60 + nu.getSeconds();
  const kvar = R.premiar ? D.PREMIAR_TILL * 3600 - sekIdag : (tim < D.PREMIAR_FRAN ? D.PREMIAR_FRAN * 3600 : (24 + D.PREMIAR_FRAN) * 3600) - sekIdag;
  const ptxt = R.premiar ? L(['PREMIERE NOW: {0}', 'PREMIÄR NU: {0}'], L(prem.namn)) : tim < D.PREMIAR_FRAN ? L(['Tonight\'s premiere at 18: {0}', 'Kvällens premiär kl. 18: {0}'], L(prem.namn)) : L(['Next premiere tomorrow at 18', 'Nästa premiär i morgon kl. 18']);
  skylt(6, py, V.W - 12, 22, R.premiar ? { fyll: C.sammet, kant: C.guld, kantL: C.guldL } : { fyll: C.mork2, kant: C.mork3, kantL: C.mork3 }); ikL('film', 12, py + 2);
  const pw = R.premiar ? textIk(['×' + (s.niva >= 9 ? 3 : 2), { ik: 'stjarna' }, ' · ' + L(['{0} left', '{0} kvar'], tidLang(kvar))], V.W - 14, py + 11, { size: 11, bold: true, farg: C.guldL, align: 'right' }) : textIk([L(['in {0}', 'om {0}'], tidLang(kvar))], V.W - 14, py + 11, { size: 11, bold: true, farg: C.papper3, align: 'right' });
  text(ptxt, 36, py + 11, { size: 11, bold: R.premiar, farg: R.premiar ? C.guldL : C.papper3, max: V.W - 58 - pw });

  // flikarna nertill: fyra biljetter
  const by = r2(V.H - barH()); tyg(0, by, V.W, barH() + 2, 'natt'); rekt(0, by - 2, V.W, 2, C.mork); list(0, by, V.W, 6); rekt(0, by + 6, V.W, 2, C.mork);
  yta('bar-bg', 0, by, V.W, barH(), null);
  const fl = [['bygg', 'bygg', L(['Build', 'Bygg']), 'guld', s.nytt.bygg && (nastaVal(), byggC)], ['film', 'film', L(['Films', 'Film']), 'petrol', s.nytt.film], ['folk', 'folk', L(['Staff', 'Folk']), 'gradde', 0], ['butik', 'butik', L(['Shop', 'Butik']), 'rod', erbjAktivt()]];
  const bw = r2((V.W - 12 - 18) / 4);
  fl.forEach(([id, ikon, namn, farg, pr], i) => { const x = 6 + i * (bw + 6), ner = nedtryckt('flik-' + id);
    biljett(x, by + 8, bw, 54, farg, { ner, perf: 10 }); ik(ikon, x + bw / 2 - 14, by + 11 + (ner ? 2 : 0)); text(namn, x + bw / 2, by + 49 + (ner ? 2 : 0), { size: 12, bold: true, farg: farg === 'guld' || farg === 'gradde' ? C.text : C.vit, align: 'center', max: bw - 12 });
    if(pr) prick(x + bw - 14, by + 4);
    yta('flik-' + id, x, by + 6, bw, 58, () => { if(id === 'bygg') s.nytt.bygg = 0; if(id === 'film') s.nytt.film = 0; A.oppna(id, id === 'butik' ? { fran: 'flik' } : {}); }); });
  if(X.toast){ const w = Math.min(V.W - 24, textBredd(X.toast.s, 13, true) + 28), ty = by - 46; g.globalAlpha = Math.min(1, X.toast.t * 3, (2.6 - X.toast.t) * 6); skylt((V.W - w) / 2, ty, w, 34, { fyll: C.sammet }); text(X.toast.s, V.W / 2, ty + 17, { size: 13, bold: true, farg: C.gradde, align: 'center', max: w - 16 }); g.globalAlpha = 1; }
}
// K3: det gröna pluset på mynt och guldbiljetter visar att ett tryck köper fler (öppnar butiken)
function plus(x, y){ rekt(x + 2, y, 14, 18, C.mork); rekt(x, y + 2, 18, 14, C.mork); rekt(x + 2, y + 2, 14, 14, '#7cba48'); rekt(x + 2, y + 2, 14, 2, '#c8e884'); rekt(x + 2, y + 14, 14, 2, '#386c2e'); rekt(x + 8, y + 4, 2, 10, C.gradde); rekt(x + 4, y + 8, 10, 2, C.gradde); }
const erbjAktivt = () => { const e = S().erbj.start; return !!e && !S().kop.startpaket && !VA.kopt('premiar') && Date.now() - e < 72 * 3600e3; };
A.erbjAktivt = erbjAktivt;

// ---------- ritning: ställa ut ----------
function ritaPlacering(){
  const p = X.place; if(!p) return; const d = D.SAKER[p.id], ok = VA.kanStalla(p.id, p.x, p.y, p.u), LR = VA.lobbyRader();
  for(let y = 0; y < LR; y++) for(let x = 1; x <= 9; x++) rekt(sx(x) + 14, sy(y) + 14, 4, 4, 'rgba(42,28,30,.35)');
  for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++){ rekt(sx(p.x + i) + 2, sy(p.y + j) + 2, TS - 4, TS - 4, ok ? 'rgba(120,180,70,.55)' : 'rgba(232,96,76,.6)'); }
  if(d.typ === 'disk') for(let i = 0; i < d.w; i++) rekt(sx(p.x + i) + 8, sy(p.y + d.h) + 8, TS - 16, TS - 16, 'rgba(255,240,160,.5)');
  const b = G.sak(p.id, d.w, d.h, 1, 0), dx = X.skak > 0 ? (Math.floor(X.t * 40) & 1 ? 4 : -4) : 0; g.globalAlpha = 0.85; rit(b.c, sx(p.x) - b.ox * 2 + dx, sy(p.y) - b.oy * 2); g.globalAlpha = 1;
  // rutan med knapparna, ovanför flikarna
  UI.lager = 2; const by = V.H - barH() - 112, w = V.W - 16;
  skylt(8, by, w, 106, { fyll: C.sammet }); yta('place-bg', 8, by, w, 106, null);
  text(ok ? L(['Drag to choose a spot for: {0}', 'Dra och välj plats för: {0}'], L(d.namn)) : L(['It does not fit there. Leave room in front of counters.', 'Där får den inte plats. Lämna fritt framför diskarna.']), V.W / 2, by + 22, { size: 13, bold: true, farg: C.gradde, align: 'center', max: w - 24 });
  knapp('place-nej', 18, by + 44, r2(w / 2 - 20), 48, L(['Cancel', 'Avbryt']), () => { X.place = null; }, { farg: 'gradde' });
  knapp('place-ok', 8 + w / 2 + 4, by + 44, r2(w / 2 - 14), 48, L(['Place here', 'Ställ här']), placeraKlart, { farg: ok ? 'gron' : 'gra', ik: 'bock' });
}

// ---------- ritning: rutan ----------
function ritaRuta(dt){
  const m = X.modal; if(!m) return; const def = RUTOR[m.typ];
  if(m.ut){ m.ut += dt; if(m.ut >= 0.15){ X.modal = m.under || null; X.scrollRuta = null; m.efter?.(); if(!X.modal) return; ritaRuta(0); return; } } else m.a = Math.min(1, m.a + dt / 0.2);
  const a = m.ut ? 1 - m.ut / 0.15 : m.a, e = 1 - Math.pow(1 - a, 3);
  const w = Math.min(V.W - 12, 420), fritt = V.H - V.ST - V.SB - 20, h = r2(Math.min(def.h(m, w - 28), fritt)), x = r2((V.W - w) / 2), y = r2(V.ST + 10 + (fritt - h) / 2);
  // rutan under ritas stilla och utan tryckytor
  if(m.under){ const u = m.under, ud = RUTOR[u.typ], uh = r2(Math.min(ud.h(u, w - 28), fritt)), uy = r2(V.ST + 10 + (fritt - uh) / 2), n0 = KN.length;
    rekt(0, 0, V.W, V.H, 'rgba(24,14,18,.62)'); UI.lager = 2; ui_sammet(x, uy, w, uh, ud.titel(u)); ud.rita(u, x + 14, uy + 58, w - 28, uh - 72); KN.length = n0; X.scrollRuta = null; }
  g.globalAlpha = a; rekt(0, 0, V.W, V.H, 'rgba(24,14,18,.62)');
  g.save(); const sk = m.ut ? 1 : 0.9 + 0.1 * e; g.translate(V.W / 2, y + h / 2); g.scale(sk, sk); g.translate(-V.W / 2, -(y + h / 2) + (m.ut ? 0 : (1 - e) * 24));
  UI.lager = 2; m.rekt = { x, y, w, h };
  ui_sammet(x, y, w, h, def.titel(m)); yta('ruta-bg', x, y, w, h, null);
  X.scrollRuta = null; def.rita(m, x + 14, y + 58, w - 28, h - 72);
  if(def.kryss !== false) ui_kryss(x + w - 52, y + 6);
  g.restore(); g.globalAlpha = 1;
}
import { sammet as ui_sammet, kryss as kryssKnapp } from './ui.js';
const ui_kryss = (x, y) => kryssKnapp('stang', x, y, () => A.stang());

// ---------- ritning: guiden ----------
function ritaGuide(){
  const gd = S().guide; if(gd.klar || X.place) return; const st = GUIDE[gd.steg]; if(!st) return;
  const mid = st.mal(), k = mid && [...KN].reverse().find(a => a.id === mid);
  if(X.guideVis !== gd.steg + ':' + mid){ X.guideVis = gd.steg + ':' + mid; X.guideT = 0; }   // K16: nytt steg eller nytt mål tonar in på 0,2 s
  g.globalAlpha = Math.min(1, (X.guideT || 0) / 0.2);
  X.guideMal = mid; X.guideFri = !!(st.fri && st.fri()) || !mid;
  UI.lager = 3; const sl = 'rgba(24,14,18,.6)';
  let bubY;
  if(k && !X.guideFri){ const p = 6, x = Math.max(0, r2(k.x - p)), y = Math.max(0, r2(k.y - p)), w = r2(k.w + p * 2), h = r2(k.h + p * 2), dx = X.skak > 0 ? (Math.floor(X.t * 40) & 1 ? 4 : -4) : 0;
    rekt(0, 0, V.W, y, sl); rekt(0, y + h, V.W, V.H - y - h, sl); rekt(0, y, x, h, sl); rekt(x + w, y, V.W - x - w, h, sl);
    const pu = Math.floor(X.t * 3) & 1 ? 2 : 0, kc = X.skak > 0 ? C.rod : C.guldL;
    rekt(x - pu + dx, y - pu, w + pu * 2, 4, kc); rekt(x - pu + dx, y + h - 4 + pu, w + pu * 2, 4, kc); rekt(x - pu + dx, y - pu, 4, h + pu * 2, kc); rekt(x + w - 4 + pu + dx, y - pu, 4, h + pu * 2, kc);
    const upp = k.y + k.h / 2 > V.H / 2, hy = upp ? y - 34 - Math.abs(Math.sin(X.t * 5)) * 10 : y + h + 6 + Math.abs(Math.sin(X.t * 5)) * 10;
    g.save(); if(upp){ g.translate(0, hy * 2 + 28); g.scale(1, -1); } rit(G.ikon('pil'), x + w / 2 - 14 + dx, hy); g.restore();   // pilen pekar alltid mot målet
    bubY = upp ? Math.max(hudH() + 6, y - 190) : Math.min(V.H - barH() - 136, y + h + 60);
    if(upp && bubY + 130 > y - 40) bubY = Math.max(V.ST + 6, y - 180);
  } else bubY = V.H - barH() - 140;
  // bubblan: biografägaren berättar, med «Hoppa över» som riktig knapp i hörnet
  const bx = 8, bw = V.W - 16, bh = 128;
  ui_papperBubbla(bx, bubY, bw, bh); yta('guide-bg', bx, bubY, bw, bh, null, { lager: 3 });
  rit(G.figur(PERS[1], 0, 0, { pers: 1 }), bx + 8, bubY + 8); text(L(['Step {0} of {1}', 'Steg {0} av {1}'], gd.steg + 1, GUIDE.length), bx + 52, bubY + 20, { size: 11, bold: true, farg: C.text2 });
  stycke(st.text(), bx + 52, bubY + 40, bw - 66, { size: 14, bold: true, maxRader: 3, lh: 17 });
  knapp('guideHoppa', bx + bw - 124, bubY + bh - 50, 114, 40, L(['Skip', 'Hoppa över']), () => A.guideHoppa(), { farg: 'gradde', size: 12, lager: 3 });
  g.globalAlpha = 1;
}
import { papper as ui_papper } from './ui.js';
const ui_papperBubbla = (x, y, w, h) => { rekt(x, y + 4, w, h, 'rgba(30,26,20,.35)'); ui_papper(x, y, w, h); rekt(x + 4, y + 4, w - 8, 2, C.guld); };

// ---------- ritning: det som ligger överst ----------
// ---------- rubrikerna på App Store-bilderna (K27). tools/storebilder.cjs slår på dem med SPEL.rubrik(nr) ----------
const BUTIKSRUBRIK = [
  ['Sell tickets and popcorn', 'Sälj biljetter och popcorn'],
  ['Roll the film – the crowd goes wild', 'Rulla filmen – publiken jublar'],
  ['Build your cinema room by room', 'Bygg din bio rum för rum'],
  ['From corner cinema to premiere palace', 'Från kvartersbio till premiärpalats'],
  ['Collect film posters', 'Samla filmaffischer'],
];
const RUBRIKH = 118;
// rubriken ligger på en sammetsplatta med guldlist överst, och spelet flyttas ner under den (V.ST)
function ritaRubrik(){
  if(X.rubrik == null) return; const h = RUBRIKH;
  rekt(0, 0, V.W, h, C.mork); rekt(0, 4, V.W, h - 10, C.sammet); for(let x = 6; x < V.W; x += 16) rekt(x, 4, 4, h - 10, C.sammetM); rekt(0, 4, V.W, 2, C.sammetL);
  rekt(0, 0, V.W, 4, C.guld); rekt(0, 0, V.W, 2, C.guldL); rekt(0, h - 6, V.W, 4, C.guld); rekt(0, h - 6, V.W, 2, C.guldL); rekt(0, h - 2, V.W, 2, C.mork);
  for(let x = 8; x < V.W; x += 24) rekt(x, h - 6, 8, 4, C.guldD);
  stycke(L(BUTIKSRUBRIK[X.rubrik]), V.W / 2, h / 2 - 2, V.W - 40, { size: 30, bold: true, farg: C.gradde, kant: C.mork, align: 'center', lh: 34, maxRader: 2, mitt: true });
}
function ritaFlyg(under){
  for(const f of X.flyg){ if(f.t < 0 || !!(f.under && X.modal) !== under) continue; const [tx, ty] = malPos[f.typ](), u = Math.min(1, f.t / f.dur), e = u * u * (3 - 2 * u), x = f.x0 + (tx - f.x0) * e + f.bx * Math.sin(u * Math.PI) * 0.5, y = f.y0 + (ty - f.y0) * e - Math.sin(u * Math.PI) * 70; rit(G.ikon(f.typ === 'stj' ? 'stjarna' : f.typ === 'bilj' ? 'biljett' : 'mynt'), x - 14, y - 14); }
}
function ritaOverst(dt){
  ritaFlyg(false);
  // firandet av en ny nivå: en kort paus med banderoll innan rutan kommer
  if(X.fira && !X.modal){ const f = X.fira, a = Math.min(1, f.t * 5) * Math.min(1, (1.6 - f.t) * 4); if(a > 0){ g.globalAlpha = a; const w = V.W - 40, y = V.H * 0.36; skylt(20, y, w, 76, { fyll: C.sammet, kant: C.guld, kantL: C.guldL }); text(L(['Level {0}!', 'Nivå {0}!'], f.niva + 1), V.W / 2, y + 26, { size: 22, bold: true, farg: C.guldL, align: 'center' }); text(L(D.NIVAER[f.niva].namn), V.W / 2, y + 54, { size: 16, bold: true, farg: C.gradde, align: 'center', max: w - 20 }); g.globalAlpha = 1; } }
}

// ---------- tryck ----------
let ned = null;
const punkt = (e) => ({ x: e.clientX, y: e.clientY });
function traff(x, y){
  const gd = guideAktiv() && !X.place, i = (k) => x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h;
  if(gd){
    for(let n = KN.length - 1; n >= 0; n--){ const k = KN[n]; if(i(k) && k.lager === 3) return k; }
    for(let n = KN.length - 1; n >= 0; n--){ const k = KN[n]; if(i(k) && k.id === X.guideMal) return k; }
    if(X.guideFri){ for(let n = KN.length - 1; n >= 0; n--){ const k = KN[n]; if(!i(k)) continue; if(k.lager === 0 && /^(kassa|sal|duk)-/.test(k.id)) return k; if(k.lager > 0) return null; } return null; }
    X.skak = 0.3; ljud('oj'); return null;
  }
  for(let n = KN.length - 1; n >= 0; n--){ const k = KN[n]; if(!i(k)) continue;
    if(X.modal && k.lager < 2) return { utanfor: true };
    if(X.place && k.lager < 2) return null;
    return k; }
  return X.modal ? { utanfor: true } : null;
}
cv.addEventListener('pointerdown', (e) => {
  ljudStart(); musik('lobby'); const p = punkt(e); const k = traff(p.x, p.y);
  ned = { ...p, k, cam: X.cam.y, drag: false, scroll: X.modal ? X.modal.scroll : 0, iScroll: X.scrollRuta && p.x >= X.scrollRuta.x && p.x < X.scrollRuta.x + X.scrollRuta.w && p.y >= X.scrollRuta.y && p.y < X.scrollRuta.y + X.scrollRuta.h, place: X.place && !(k && k.fn) };
  UI.ned = k && k.fn ? k.id : null; X.cam.mal = null;
  if(ned.place) flyttaGhost(p);
  try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ }
});
function flyttaGhost(p){ const pl = X.place, d = D.SAKER[pl.id]; pl.x = Math.max(1, Math.min(10 - d.w, Math.floor((p.x - V.OX) / TS - d.w / 2 + 0.5))); pl.y = Math.max(0, Math.min(VA.lobbyRader() - d.h, Math.floor((p.y + X.cam.y) / TS - d.h - 0.4))); }
cv.addEventListener('pointermove', (e) => {
  if(!ned) return; const p = punkt(e), dy = p.y - ned.y, dx = p.x - ned.x;
  if(ned.place){ flyttaGhost(p); return; }
  if(!ned.drag && Math.hypot(dx, dy) > 9){ ned.drag = true; UI.ned = null; }
  if(!ned.drag) return;
  if(X.modal){ if(ned.iScroll && X.modal.scrollMax > 0) X.modal.scroll = Math.max(0, Math.min(X.modal.scrollMax, ned.scroll - dy)); }
  else if(!guideAktiv() || X.guideFri){ X.cam.y = klampKam(ned.cam - dy); if(S().guide.klar) S().tips.drag = 1; }
});
function slapp(e){
  if(!ned) return; const n = ned; ned = null; UI.ned = null; if(n.drag || n.place) return;
  const k = n.k; if(!k) return;
  if(k.utanfor){ const def = X.modal && RUTOR[X.modal.typ]; if(def && def.kryss !== false && X.modal.a >= 1) A.stang(); return; }
  if(k.fn && !(X.modal && X.modal.ut)){ if(k.lager >= 1 && !k.tyst) ljud('klick'); k.fn(); }
}
cv.addEventListener('pointerup', slapp); cv.addEventListener('pointercancel', () => { ned = null; UI.ned = null; });
cv.addEventListener('wheel', (e) => { if(X.modal){ if(X.modal.scrollMax > 0) X.modal.scroll = Math.max(0, Math.min(X.modal.scrollMax, X.modal.scroll + e.deltaY)); } else X.cam.y = klampKam(X.cam.y + e.deltaY); }, { passive: true });

// ---------- huvudloopen ----------
let sist = performance.now(), sparT = 0; X.t = 0;
function uppdatera(dt){
  X.t += dt;
  const pausad = X.modal && RUTOR[X.modal.typ].paus;
  if(!pausad){ let kvar = dt; while(kvar > 0){ const d = Math.min(0.05, kvar); VA.steg(d); kvar -= d; } }
  guideSteg(); tipsKoll(dt); zoomSteg(dt); X.guideT = (X.guideT || 0) + dt; SC.steg(dt); FE.steg(dt); ST.steg(dt); SA.steg(dt); BE.steg(dt);
  if(X.delBlink > 0) X.delBlink -= dt;
  if(R.premiar && S().premBesok !== VA.idag()){ S().premBesok = VA.idag(); hStat('premiar_besok', { plats: 'n' + (S().niva + 1) }); }   // p1: spelaren är inne under kvällens premiär (en gång per dag)
  // a1: när sista stjärnan har landat står stapeln full och blinkar i 0,6 s, och sedan byter raden till nästa nivå
  if(X.visNiva != null && X.visNiva < S().niva && vantar('stj') === 0){ X.nivaBlink = (X.nivaBlink || 0) + dt; if(X.nivaBlink >= 0.6){ X.nivaBlink = 0; X.visNiva++; } }
  { const mal = nastaVal() || VA.delmal() ? 1 : 0, a = X.nastaA || 0; X.nastaA = mal > a ? Math.min(1, a + dt / 0.25) : Math.max(0, a - dt / 0.25); }   // K16: raden «Nästa» glider in
  // effekterna
  for(let i = X.flyg.length - 1; i >= 0; i--){ const f = X.flyg[i]; f.t += dt; if(f.t >= f.dur){ X.flyg.splice(i, 1); X.studs[f.typ] = 0.25; if(f.typ === 'mynt' && X.t - sistMyntLjud > 0.09){ sistMyntLjud = X.t; ljud('mynt'); } else if(f.typ === 'stj') ljud('pling'); } }
  for(const k of ['mynt', 'stj', 'bilj']) if(X.studs[k] > 0) X.studs[k] -= dt;
  for(let i = X.fx.length - 1; i >= 0; i--){ const e = X.fx[i]; e.t += dt; if(e.t > (e.typ === 'tal' ? 0.9 : 0.6)) X.fx.splice(i, 1); }
  for(let i = X.konf.length - 1; i >= 0; i--){ const k = X.konf[i]; k.t += dt; k.vy += 520 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= 0.985; if(k.t > k.liv) X.konf.splice(i, 1); }
  for(let i = X.prat.length - 1; i >= 0; i--){ X.prat[i].t -= dt; if(X.prat[i].t <= 0 || X.prat[i].g.lage !== 'sitter') X.prat.splice(i, 1); }
  if(X.skak > 0) X.skak -= dt; if(X.toast){ X.toast.t -= dt; if(X.toast.t <= 0) X.toast = null; }
  if(X.cam.mal != null){ const d = X.cam.mal - X.cam.y; if(Math.abs(d) < 1){ X.cam.y = X.cam.mal; X.cam.mal = null; } else X.cam.y += d * Math.min(1, dt * 5); }
  if(X.fira && !X.modal){ X.fira.t += dt; if(X.fira.t > 1.6){ const n = X.fira.niva; X.fira = null; A.ko('niva', { niva: n }); } }
  // kön av rutor: en i taget, aldrig under guiden, firandet eller medan något ställs ut
  if(!X.modal && X.ko.length && !guideAktiv() && !X.place && !X.fira){ X.koT += dt; if(X.koT > 0.35){ X.koT = 0; const k = X.ko.shift(); A.oppna(k.typ, k.data); } } else X.koT = 0;
  // startpaketet: en gång, efter den första fulla salongen, tidigast i pass 3 (aldrig i guiden)
  const s = S(); if(!s.erbj.start && s.fullSal > 0 && s.sessioner >= 3 && !s.kop.startpaket && !VA.kopt('premiar') && !guideAktiv() && X.fullNu && A.farErbjuda('start')){ s.erbj.start = Date.now(); hStat('erbjudande_visat', { plats: 'startpaket' }); A.ko('erbj', { k: 'startpaket' }); }
  X.fullNu = false;
  window.balans8?.tick(dt);
  sparT += dt; if(sparT > 5){ sparT = 0; VA.spara(); if(s.guide.klar && !byggVal().length) window.balans8?.ingetAttKopa(); }
}
const fullForr = UT.full; UT.full = (i) => { fullForr(i); X.fullNu = true; };
function rita(dt){
  g.setTransform(V.DPR, 0, 0, V.DPR, 0, 0); g.imageSmoothingEnabled = false; KN.length = 0; UI.lager = 0; UI.klipp = null;
  X.cam.y = klampKam(X.cam.y);
  const zl = zoomLage(), kn0 = KN.length;
  if(zl){ rekt(0, 0, V.W, V.H, '#241a22'); g.save(); g.translate(zl.cx, zl.cy); g.scale(zl.k, zl.k); g.translate(-zl.px, -zl.py); }
  ritaVarld();
  if(zl){ g.restore(); for(let i = kn0; i < KN.length; i++){ const k = KN[i]; k.x = zl.cx + (k.x - zl.px) * zl.k; k.y = zl.cy + (k.y - zl.py) * zl.k; k.w *= zl.k; k.h *= zl.k; } }
  for(const k of X.konf) rekt(k.x, k.y, k.s, k.s, k.c);   // K5: konfettin ligger över biografen men under räknarna och rutorna
  UI.lager = 1; ritaHud(); IN.hudEfter(); if(!guideAktiv()) ST.sidknapp(hudH() + FE.sidknapp(hudH())); ritaTips(); ritaDragTips(); ritaPlacering();
  ritaFlyg(true); ritaRuta(dt); ritaGuide(); ritaOverst(dt); ritaRubrik();
}
function bild(nu){ const dt = Math.min(0.1, (nu - sist) / 1000); sist = nu; uppdatera(dt); rita(dt); requestAnimationFrame(bild); }

// ---------- start ----------
function start(){
  const s = S(); s.sessioner++; if(s.sistDag !== VA.idag()){ s.sistDag = VA.idag(); s.speldagar++; }
  PL.startaStats(VA.befintlig);
  PL.startaButik(() => VA.layout());
  PL.startaNotiser({ lage: () => ({ kassaFull: s.ips > 0 && s.guide.klar && VA.skapFullt().mynt > 0 ? Date.now() + VA.skapFullt().sek * 1000 : null, kassaSumma: fmt(VA.skapFullt().mynt), premiar: L(D.kvallensPremiar(Date.now() + (new Date().getHours() >= D.PREMIAR_FRAN ? 864e5 : 0)).namn), gava: true }),
    serverInfo: () => ({ namn: S().namn, stjarnor: S().niva + 1, svit: S().dag.svit, idag: S().idagDag === VA.idag() ? S().idagSalda : 0 }) });
  PL.startaUppdatering();
  X.nastaA = nastaVal() || VA.delmal() ? 1 : 0;
  X.cam.y = klampKam(camMax() - 60);
  // kassaskåpet: det biografen tjänat medan spelaren var borta (den enda rutan som öppnas av sig själv vid start)
  const b = VA.bortaMynt(); if(b && b.mynt > 0) A.ko('kassaskap', VA.tomSkap(b));
  if(!s.guide.klar){ if(s.guide.steg === 0){ for(let i = 0; i < 3; i++) VA_slappIn(); } GUIDE[Math.min(s.guide.steg, GUIDE.length - 1)].in?.(); if(s.guide.steg >= 4) visaRum(VA.salRum(0), true); else X.cam.y = klampKam((VA.salRum(0).y0 - 2) * TS - hudH() - 8); }
  if(s.guide.klar && s.visningar > 0) VA.forfyll();   // m9: salongerna spelar vidare när spelaren kommer tillbaka
  for(let i = 0; i < 20; i++) VA.steg(0.1);
  VA.spara();
  document.addEventListener('visibilitychange', () => { if(document.hidden) VA.spara(); else { sist = performance.now(); if(Date.now() - VA.S.sist > 3600e3){ X.erbjudet = null; X.atervand = (X.atervand | 0) + 1; }
    const b2 = VA.bortaMynt(); if(b2 && b2.mynt > 0 && !X.modal && !X.ko.some(k => k.typ === 'kassaskap')) A.ko('kassaskap', VA.tomSkap(b2)); VA.S.sist = Date.now(); } });
  window.addEventListener('pagehide', () => VA.spara());
  requestAnimationFrame(bild);
}
const VA_slappIn = () => { R.spawn = 0; VA.steg(0.01); };
// provkörningarna (spel/testa.cjs, tools/sim.cjs)
window.SPEL = { rubrik: (nr) => { X.rubrik = nr; V.ST = nr == null ? 0 : RUBRIKH; X.cam.y = klampKam(X.cam.y); }, S: () => VA.S, R: () => R, X: () => X, kn: () => KN.map(k => ({ id: k.id, x: k.x, y: k.y, w: k.w, h: k.h, lager: k.lager, fn: !!k.fn })), V: () => ({ ...V, hud: hudH(), bar: barH() }),
  spola: (sek) => { X.snabb = true; for(let t = 0; t < sek; t += 0.1) VA.steg(0.1); X.snabb = false; guideSteg(); }, bot: (o) => { X.snabb = true; VA.bot(o); X.snabb = false; },
  ge: (mynt = 0, bilj = 0, stj = 0) => { VA.S.mynt += mynt; VA.S.bilj += bilj; if(stj) VA.geStj(stj, 5, 0); }, oppna: (t, d) => A.oppna(t, d), stang: () => { X.modal = null; }, guideHoppa: () => A.guideHoppa(), VA, D };
if(document.fonts?.load) Promise.race([document.fonts.load(`700 14px "Pix"`), new Promise(r => setTimeout(r, 1500))]).then(start, start); else start();
