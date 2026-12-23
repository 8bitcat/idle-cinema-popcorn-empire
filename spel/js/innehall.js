// Idle Cinema – nytt innehåll (spår C1, rapporten 22 dec): salongsuppgraderingar som ger stjärnor (s2, m10) och
// dagens tre uppdrag (s1).
// Allt nytt ligger här. varld.js anropar KROK, och spel.js och rutor.js har några få anrop hit.
// Grafiken ritas i kod i Drömgården-stilen: 1 bildpunkt = 2×2, ljus uppifrån vänster, sel-out-kontur, varma färger.
import { L, LANG } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import * as PL from './plattform.js';
import { R, KROK, UT } from './varld.js';
import { g, V, C, r2, fmt, text, textIk, stycke, rit, rekt, ik, ikL, biljett, papper, stapel, prick, knapp, yta, nedtryckt, A, X } from './ui.js';
import { rad, lista, prisKnapp, lasText, tidLang } from './rutor.js';

const S = () => VA.S;
const { Pix, mix } = window.ARK, F = G.F;
const MINNE = new Map();
const minns = (k, f) => { let c = MINNE.get(k); if(!c){ c = f(); MINNE.set(k, c); } return c; };
function bm(P, x, y, rader, pal){ for(let j = 0; j < rader.length; j++) for(let i = 0; i < rader[j].length; i++){ const c = pal[rader[j][i]]; if(c != null) P.px(x + i, y + j, c); } }
const mjuk = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// ======================= s2 + m10: salongsuppgraderingar =======================
// Varje salong får fem nivåer i tur och ordning. Varje nivå öppnas på en spelnivå (0-räknad) och ger fler stjärnor
// från varje gäst i just den salongen. Varje nivå byggs i fyra delar (balansen 23 dec 2026), så att det alltid finns
// något att köpa inom några minuter. sal.upp = hela nivåer (syns i salongen), sal.uppDel = delar klara på nästa (0–3).
export const UPPG = [
  { id: 'stolar', niva: 1, stj: 4, namn: ['Plush seats', 'Mjuka stolar'] },
  { id: 'ljud', niva: 2, stj: 4, namn: ['Surround sound', 'Bättre ljud'] },
  { id: '3d', niva: 4, stj: 8, namn: ['3D glasses', '3D-glasögon'] },
  { id: 'tak', niva: 6, stj: 8, namn: ['Starry ceiling', 'Stjärntak'] },
  { id: 'rida', niva: 8, stj: 12, namn: ['Golden curtains', 'Guldridå'] },
];
export const DELAR = 4;
const UBAS = [1000, 37500, 3e5, 1.8e6, 8e6], USAL = [1, 1.2, 1.4, 1.7, 2], UDEL = [0.8, 0.95, 1.05, 1.2];
export const uppNiva = (i) => (S().sal[i] && S().sal[i].upp) | 0;
export const uppDel = (i) => uppNiva(i) < UPPG.length ? (S().sal[i] && S().sal[i].uppDel) | 0 : 0;
export const uppPris = (i, u = uppNiva(i), n = uppDel(i)) => Math.round(UBAS[u] * USAL[i] * UDEL[n] / 100) * 100;
export const uppStj = (i) => { let m = 1; for(let u = 0; u < uppNiva(i); u++) m += UPPG[u].stj / 100; const d = uppDel(i); if(d) m += UPPG[uppNiva(i)].stj * d / DELAR / 100; return m; };
const procent = (i) => Math.round((uppStj(i) - 1) * 100);
export function kopUpp(i){
  const u = uppNiva(i), n = uppDel(i), d = UPPG[u]; if(!d) return { ok: false }; if(S().niva < d.niva) return { ok: false, las: d.niva };
  const pris = uppPris(i, u, n); if(S().mynt < pris) return { ok: false, saknas: Math.ceil(pris - S().mynt), pris };
  S().mynt -= pris; if(n + 1 < DELAR) S().sal[i].uppDel = n + 1; else { S().sal[i].uppDel = 0; S().sal[i].upp = u + 1; } return { ok: true, pris };
}
function efterUpp(i){
  const rum = VA.salRum(i), u = uppNiva(i); if(rum) UT.damm(5.5, rum.y0 - 0.6, 8);
  if(uppDel(i)) return; if(rum) R.sal[i].uppT = R.t;   // hela nivån är klar: nu syns den i salongen
  A.hStat('salong_uppg', { plats: 's' + (i + 1) + '_' + UPPG[u - 1].id, niva: S().niva + 1, pris: UBAS[u - 1] * USAL[i] * DELAR });
}
const salNamn = (i) => L(['Screen {0}', 'Salong {0}'], i + 1);
const uppNamn = (i, d) => L(d.namn) + ' ' + (uppDel(i) + 1) + '/' + DELAR;
const uppText = (i, d) => L(['+{0} % stars from every guest here.', '+{0} % stjärnor från varje gäst här.'], d.stj / DELAR) + (uppNiva(i) || uppDel(i) ? ' ' + L(['Now: {0}.', 'Nu: {0}.'], '+' + procent(i) + ' %') : '');
// raderna i Bygg · Rum (nästa nivå för varje salong). De räknas också i «Nästa», nivårutan och «räcker till».
export function byggRader(i, ut){
  const d = UPPG[uppNiva(i)]; if(!d) return;
  ut.push({ pris: uppPris(i), las: S().niva < d.niva ? d.niva : null, ik: 'stjarna', namn: salNamn(i) + ': ' + uppNamn(i, d), text: uppText(i, d), id: 'upp-sal-' + i, kop: () => kopUpp(i), efter: () => efterUpp(i) });
}
// raden i salongens egen ruta
export function salongRad(i, x, y, w){
  const d = UPPG[uppNiva(i)];
  if(!d) rad(x, y, w, { h: 64, ik: 'stjarna', namn: L(['Fully upgraded', 'Fullt uppgraderad']), text: L(['Stars from every guest: {0}', 'Stjärnor från varje gäst: {0}'], '+' + procent(i) + ' %') });
  else if(S().niva < d.niva) rad(x, y, w, { h: 64, las: true, ik: 'las', namn: L(d.namn), text: lasText(d.niva) });
  else rad(x, y, w, { h: 64, ik: 'stjarna', namn: uppNamn(i, d), text: uppText(i, d), kn: prisKnapp('upp-sal-' + i, uppPris(i), () => kopUpp(i), () => efterUpp(i)) });
}
KROK.salStj = (i) => uppStj(i) * (rattGenre(i) ? PROG_STJ : 1);   // s2 och s5
// provspelaren köper nästa nivå när den är billigast (lite dyrare räknat, så att rader och dukar kommer först)
KROK.bot = (val) => { taAlla(); botProgram(); for(let i = 0; i < S().sal.length; i++){ const d = UPPG[uppNiva(i)]; if(d && S().niva >= d.niva) val.push([uppPris(i) * 1.3, () => kopUpp(i)]); } };

// ---------- så syns uppgraderingarna i salongen ----------
// 1 mjuka stolar: armstöd i guld · 2 högtalare vid duken · 3 en «3D»-skylt över duken · 4 stjärnor längs väggen och i
// taket när ljuset släcks · 5 ridån framför duken i guld
export const guldStol = (i) => uppNiva(i) >= 1;
const TR = F.tra, ST = F.sten;
// högtalaren (8×13): trälåda med en liten och en stor högtalare. puls = membranet rör sig med ljudet
function hogtalare(puls){ return minns('hogt:' + puls, () => { const P = Pix(10, 15);
  P.rect(1, 1, 8, 13, TR[3]); P.rect(1, 1, 8, 1, TR[1]); P.rect(1, 1, 1, 13, TR[1]); P.rect(1, 13, 8, 1, TR[4]); P.rect(8, 1, 1, 13, TR[4]); P.rect(2, 2, 6, 11, F.mork[2]);
  P.ellips(5, 4, 1, 1, ST[2]); P.px(5, 4, F.mork[3]); P.px(4, 3, ST[0]);
  P.ellips(5, 9, 2, 2, ST[3]); P.ellips(5, 9, 1, 1, puls ? ST[1] : ST[2]); P.px(5, 9, puls ? F.gradde[0] : F.mork[3]); P.px(4, 7, ST[0]); P.px(3, 8, ST[1]);
  P.px(2, 12, F.guld[2]); P.px(7, 12, F.guld[2]);
  P.kontur(); return P.canvas(); }); }
// «3D»-skylten (15×9): en mörk platta med guldkant, 3 i rött och D i petrol som i gamla 3D-glasögon. tand = lyser
function skylt3d(tand){ return minns('3d:' + tand, () => { const P = Pix(17, 11), r = tand ? 0xff9a84 : 0xe8604c, c = tand ? F.petrol[0] : F.petrol[1];
  P.rect(1, 1, 15, 9, F.guld[2]); P.rect(1, 1, 15, 1, F.guld[0]); P.rect(1, 1, 1, 9, F.guld[0]); P.rect(1, 9, 15, 1, F.guld[4]); P.rect(15, 2, 1, 8, F.guld[3]); P.rect(2, 2, 13, 7, F.mork[2]);
  bm(P, 4, 3, ['xxx', '..x', '.xx', '..x', 'xxx'], { x: r }); bm(P, 9, 3, ['xx.', 'x.x', 'x.x', 'x.x', 'xx.'], { x: c });
  if(tand){ P.px(3, 3, mix(r, 0xfff8ec, 0.4)); P.px(8, 3, mix(c, 0xfff8ec, 0.4)); }
  P.kontur(); return P.canvas(); }); }
const stjarnaLiten = () => minns('stjl', () => { const P = Pix(5, 5); bm(P, 1, 1, ['.y.', 'yGy', '.y.'], { y: F.guld[1], G: F.guld[0] }); return P.canvas(); });
// ridån i guld (samma form som den röda i grafik.js, b bildpunkter bred)
const VECK = [1, 0, 0, 1, 2, 3, 4, 3];
function guldRida(b, h){ return minns('grida:' + b + ':' + h, () => { const P = Pix(b, h), r = F.guld;
  for(let x = 0; x < b; x++){ const t = VECK[x & 7]; for(let y = 0; y < h; y++) P.px(x, y, r[y < 2 || y > h - 6 ? Math.min(4, t + 1) : t]); }
  P.rect(b - 1, 0, 1, h, r[4]); if(b > 2) P.rect(b - 2, 0, 1, h, r[3]);
  for(let x = 0; x < b; x++){ P.px(x, h - 3, F.sammet[(x & 7) < 4 ? 0 : 1]); P.px(x, h - 2, x & 1 ? F.sammet[1] : F.sammet[2]); P.px(x, h - 1, x & 1 ? F.sammet[4] : F.sammet[3]); }
  return P.canvas(); }); }
const NEDR = 3;
const oppning = (r) => r.lage === 'film' ? mjuk(r.t / 0.8) : r.visning > 1 ? 1 - mjuk(r.t / 0.7) : 0;
const slackt = (r) => r.lage === 'film' ? Math.min(1, r.t / 0.7) : r.visning > 1 ? Math.max(0, 1 - r.t / 0.6) : 0;
// väggen och duken: anropas direkt efter att duken och ridån har ritats (spel.js)
export function salDekor(rum, K){
  const i = rum.i, u = uppNiva(i); if(!u) return; const r = R.sal[i], d = G.dukMatt(S().sal[i].duk), x0 = K.sx(0), y0 = K.sy(rum.y0 - 2), film = r.lage === 'film' && r.t > NEDR;
  // nyss köpt: det nya blinkar till ett par gånger (K18)
  const ny = r.uppT != null && R.t - r.uppT < 1.2, syns = !ny || (Math.floor((R.t - r.uppT) * 8) & 1) === 0, sist = (n) => u === n && !syns;
  if(u >= 5 && !sist(5)){ const hb = Math.round(d.w / 2 - (d.w / 2 - 5) * oppning(r)), c = guldRida(hb, d.h), x = x0 + d.x * 2, y = y0 + d.y * 2; rit(c, x, y); rit(c, x + (d.w - hb) * 2, y, true); }
  if(u >= 4 && !sist(4)) for(let n = 0, px = 22; px < 156; px += 12, n++) if(((n + Math.floor(X.t * 2)) % 5) !== 0) rit(stjarnaLiten(), x0 + px * 2 - 4, y0);
  if(u >= 2 && !sist(2)){ const puls = film && (Math.floor(X.t * 6) & 1) ? 1 : 0, c = hogtalare(puls), xl = Math.max(16, d.x - 11), xr = Math.min(151, d.x + d.w + 2);
    rit(c, x0 + xl * 2 - 2, y0 + 22); rit(c, x0 + xr * 2 - 2, y0 + 22); }
  if(u >= 3 && !sist(3)) rit(skylt3d(film && (Math.floor(X.t * 2) & 1) ? 1 : 0), x0 + 80 * 2 - 2, y0 + Math.max(0, d.y - 10) * 2);
}
// stjärntaket: när ljuset släcks tänds små stjärnor över publiken (anropas efter mörkret i salongen)
export function salEfter(rum, K){
  const i = rum.i; if(uppNiva(i) < 4) return; const r = R.sal[i], a = slackt(r); if(a <= 0) return;
  const x0 = K.sx(0), y0 = K.sy(rum.y0); g.globalAlpha = a;
  for(let n = 0; n < 16; n++){ const px = 20 + ((n * 53 + i * 17) % 136), py = 3 + ((n * 37 + i * 11) % 88), f = (Math.floor(X.t * 3 + n * 0.7)) % 4;
    if(f === 3) continue; if(f === 0) rit(stjarnaLiten(), x0 + px * 2 - 4, y0 + py * 2 - 4); else rekt(x0 + px * 2, y0 + py * 2, 2, 2, C.guldL); }
  g.globalAlpha = 1;
}

// ======================= s1: dagens tre uppdrag =======================
// Tre korta uppdrag om dagen. Vart och ett ger guldbiljetter, och när alla tre är hämtade kommer en stjärnbonus.
// Uppdragen väljs ur datumet (samma för alla den dagen) och byts vid midnatt i telefonens tid. Målen räknas ut när
// dagens uppdrag skapas, efter hur stor biografen är. varld.js räknar med KROK.hand(typ).
const tio = (n) => Math.max(10, Math.round(n / 10) * 10);
const UTYP = {
  film: { text: D.DELTEXT.film, ik: 'film', mal: () => 4 + 4 * VA.antalSal() },
  bilj: { text: D.DELTEXT.bilj, ik: 'kassa', mal: () => tio(VA.allaPlatser() * 3) },
  popcorn: { text: ['Sell popcorn: {0}/{1}', 'Sälj popcorn: {0}/{1}'], ik: 'popcorn', mal: () => tio(VA.allaPlatser() * 1.6) },
  lask: { text: ['Sell sodas: {0}/{1}', 'Sälj läsk: {0}/{1}'], ik: 'lask', mal: () => tio(VA.allaPlatser() * 1.2), finns: () => VA.antal('lask') > 0 },
  godis: { text: ['Sell candy: {0}/{1}', 'Sälj godis: {0}/{1}'], ik: 'godis', mal: () => tio(VA.allaPlatser() * 0.8), finns: () => VA.antal('godis') > 0 },
  dricks: { text: ['Collect tips: {0}/{1}', 'Hämta dricks: {0}/{1}'], ik: 'kvast', mal: () => 5, finns: () => VA.pers('stad') < 2 },
  full: { text: D.DELTEXT.full, ik: 'stol', mal: () => 2 + (VA.antalSal() >> 1) },
};
const ALIAS = { guldpop: 'popcorn' };
export const UBEL = [3, 4, 5];
const strHash = (t) => { let h = 2166136261; for(let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h | 0; };
function nya(dag, fro){
  const r = window.ARK.rng(strHash(fro)), pool = Object.keys(UTYP).filter(k => !UTYP[k].finns || UTYP[k].finns()), l = [];
  while(l.length < 3 && pool.length){ const k = pool.splice(Math.floor(r() * pool.length), 1)[0]; l.push({ typ: k, mal: UTYP[k].mal(), nu: 0, tagen: 0 }); }
  const n = S().niva, nv = D.NIVAER, span = n + 1 < nv.length ? nv[n + 1].stj - nv[n].stj : 20000;
  return { dag, l, stj: Math.max(5, Math.round(span * 0.015 / 5) * 5), bonus: 0 };
}
export function uppd(){ const s = S(), d = VA.idag(); if(!s.uppd || s.uppd.dag !== d) s.uppd = nya(d, d); return s.uppd; }
let simDag = 0;
// provspelaren (tools/sim.cjs) spelar många dagar på samma datum: varje ny speldag får nya uppdrag
export function nyDag(){ S().uppd = nya(VA.idag(), VA.idag() + '#' + (++simDag)); }
const kanTa = () => S().guide.klar && uppd().l.some(a => !a.tagen && a.nu >= a.mal);
const sekKvar = () => { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return Math.max(60, (m - n) / 1000); };
KROK.hand = (typ) => {
  if(!S().guide.klar) return; typ = ALIAS[typ] || typ;
  for(const a of uppd().l) if(a.typ === typ && !a.tagen && a.nu < a.mal){ a.nu++;
    if(a.nu >= a.mal && !X.snabb){ X.uppdBlink = 1.2; A.ljud?.('pling'); if(!X.modal) A.toast(L(['Task done! Collect it under Tasks.', 'Uppdraget är klart! Hämta det under Uppdrag.'])); } }
};
// stjärnor utan att de flyger från världen (rutan låter dem flyga från sig själv)
function geStjHar(n){ const sn = X.snabb; X.snabb = true; VA.geStj(n, 5, 0); X.snabb = sn; }
function ta(k){
  const u = uppd(), a = u.l[k]; if(!a || a.tagen || a.nu < a.mal) return false;
  a.tagen = 1; S().bilj += UBEL[k]; A.flyg?.('bilj', V.W / 2, V.H / 2, UBEL[k], 4); A.hStat?.('uppdrag', { plats: a.typ, niva: S().niva + 1 });
  if(u.l.every(b => b.tagen) && !u.bonus){ u.bonus = 1; geStjHar(u.stj); A.flyg?.('stj', V.W / 2, V.H / 2 + 80, u.stj, 8); A.konfetti?.(V.W / 2, V.H * 0.45, 50); A.ljud?.('fanfar'); A.hStat?.('uppdrag_alla', { niva: S().niva + 1, stj: u.stj }); }
  else A.ljud?.('pling');
  A.spara?.(); return true;
}
function taAlla(){ if(!S().guide.klar) return; uppd().l.forEach((a, k) => ta(k)); }
// uppdragsikonen: en skrivplatta med bockar (12×12 + kontur, ritas ×2 som spelets andra ikoner)
const ikUppd = () => minns('ikUppd', () => { const P = Pix(14, 14);
  bm(P, 1, 1, ['....eeee....', '..bbeEEebb..', '.blwwwwwwbB.', '.bwnwnkkwbB.', '.bwwnwwwwbB.', '.bwwwwwwwbB.', '.bwnwnkkwbB.', '.bwwnwwwwbB.', '.bwwwwwwwbB.', '.bwkkkkwwbB.', '.bWWWWWWWbB.', '.BBBBBBBBBB.'],
    { b: F.tra[2], B: F.tra[4], l: F.tra[0], e: F.sten[1], E: F.sten[3], w: F.gradde[0], W: F.gradde[2], n: F.gron[1], k: F.mork[2] });
  P.kontur(); return P.canvas(); });
// i räknarna överst: knappen Uppdrag mellan guldbiljetterna och gåvan. Sviten (eld + dagar i rad) blir ett märke på gåvan.
export function hud(gx, y0){
  const s = S();
  if(s.guide.klar){ const w = V.W >= 388 ? 50 : 44, x = gx - 4 - w, kan = kanTa(), ner = nedtryckt('uppdrag');
    if(X.uppdBlink > 0) X.uppdBlink -= 1 / 60;
    const bl = X.uppdBlink > 0 && Math.floor(X.uppdBlink * 8) & 1;
    biljett(x, y0, w, 52, bl ? 'guld' : kan ? 'gron' : 'mork', { ner });
    rit(ikUppd(), x + r2(w / 2) - 14, y0 + 4 + (ner ? 2 : 0) + (kan ? -Math.abs(Math.round(Math.sin(X.t * 4) * 2)) * 2 : 0));
    text(L(['Tasks', 'Uppdrag']), x + w / 2, y0 + 40 + (ner ? 2 : 0), { size: 11, bold: true, farg: C.gradde, align: 'center', max: w - 6 });
    yta('uppdrag', x - 2, y0, w + 2, 54, () => A.oppna('uppdrag')); }
  if(s.dag.svit > 1){ const t = String(s.dag.svit), bx = gx - 2, by = y0 - 6, bw = 22 + t.length * 8;
    rekt(bx + 2, by, bw - 4, 18, C.mork); rekt(bx, by + 2, bw, 14, C.mork); rekt(bx + 2, by + 2, bw - 4, 14, C.mork2);
    ikL('eld', bx + 1, by); text(t, bx + 19, by + 9, { size: 11, bold: true, farg: C.guldL }); }
}

export const RUTOR = {
  uppdrag: { h: () => 58 + 3 * 86 + 86 + 34, titel: () => L(['Today\'s tasks', 'Dagens uppdrag']), paus: true,
    rita(m, x, y, w){
      const u = uppd(), kw = 106;
      u.l.forEach((a, k) => { const ry = y + k * 86, d = UTYP[a.typ], klar = a.nu >= a.mal, tw = w - 44 - kw - 8;
        papper(x, ry, w, 80, { vald: klar && !a.tagen, las: !!a.tagen }); ik(a.tagen ? 'bock' : d.ik, x + 8, ry + 14);
        text(L(d.text, fmt(Math.min(a.nu, a.mal)), fmt(a.mal)), x + 44, ry + 18, { size: 14, bold: true, max: tw, farg: a.tagen ? '#6c5c4c' : C.text });
        stapel(x + 44, ry + 32, tw, 12, a.nu / a.mal, klar ? '#78b446' : C.guld);
        textIk([L(['Reward:', 'Belöning:']) + ' +' + UBEL[k], { ik: 'biljett' }], x + 44, ry + 60, { size: 12, bold: true, farg: C.text2 });
        if(a.tagen) text(L(['Collected', 'Hämtad']), x + w - 12, ry + 38, { size: 13, bold: true, farg: '#6c5c4c', align: 'right', max: kw });
        else if(klar) knapp('uppd-' + k, x + w - kw - 6, ry + 16, kw, 46, L(['Collect', 'Hämta']), () => ta(k), { farg: 'gron', size: 14 });
        else text(Math.floor(a.nu / a.mal * 100) + ' %', x + w - 12, ry + 38, { size: 13, bold: true, farg: C.text2, align: 'right' }); });
      const by = y + 3 * 86, alla = !!u.bonus;
      papper(x, by, w, 80, { vald: alla }); ik('stjarna', x + 8, by + 14);
      textIk([L(['All three: {0}', 'Alla tre: {0}'], '+' + fmt(u.stj)), { ik: 'stjarna' }], x + 44, by + 18, { size: 14, bold: true, farg: C.text });
      for(let k = 0; k < 3; k++){ const px = x + w - 84 + k * 26, t = u.l[k] && u.l[k].tagen; rekt(px, by + 8, 22, 22, C.mork); rekt(px + 2, by + 10, 18, 18, t ? '#78b446' : C.papper2); if(t) ikL('bock', px + 2, by + 10); }
      stycke(alla ? L(['Bonus collected! New tasks tomorrow.', 'Bonusen är hämtad! Nya uppdrag i morgon.']) : L(['Collect all three tasks and the bonus stars are yours.', 'Hämta alla tre uppdragen så får du bonusstjärnorna.']), x + 44, by + 44, w - 52, { size: 11, farg: C.text2, maxRader: 2, lh: 13 });
      text(L(['New tasks in {0}', 'Nya uppdrag om {0}'], tidLang(sekKvar())), x + w / 2, by + 100, { size: 12, bold: true, farg: C.gradde, align: 'center', max: w });
    } },
};
window.SPEL_IN = { nyDag, uppd, ta };

// ======================= s4: stjärngäster och kritiker =======================
// Då och då (var 5:e–9:e minut i spelet, från nivå 2) kommer en filmkritiker eller en filmstjärna. De köar och köper
// biljett som alla andra, men vill alltid ha popcorn. Är salongen städad och har de fått sina popcorn när filmen tar
// slut blir det en stor stjärnbonus och en fin recension. Annars en liten bonus och en recension som säger vad som fattades.
const VIP = {
  kritik: { look: { hud: 0, har: 4, fris: 0, troja: 5, byxa: 2 }, namn: ['Vera Lind', 'Greta Ray', 'Ingrid Noir', 'Ada Frame'], roll: ['film critic', 'filmkritiker'], tidning: ['The Evening Reel', 'Kvällsrullen'],
    kom: ['A film critic is here! Tidy the screen and have the popcorn ready.', 'En filmkritiker har kommit! Städa salongen och ha popcornen redo.'],
    bra: ['Spotless seats, fresh popcorn and a film that sparkles.', 'Skinande rena stolar, färska popcorn och en film som gnistrar.'] },
  stjarna: { look: { hud: 2, har: 2, fris: 1, troja: 7, byxa: 0 }, namn: ['Lola Glitter', 'Mona Starr', 'Stella Velvet', 'Ruby Sterling'], roll: ['film star', 'filmstjärna'], tidning: ['Star Weekly', 'Stjärnveckan'],
    kom: ['A film star is here! Tidy the screen and have the popcorn ready.', 'En filmstjärna har kommit! Städa salongen och ha popcornen redo.'],
    bra: ['I felt like the guest of honour. I will be back!', 'Jag kände mig som hedersgäst. Jag kommer tillbaka!'] },
};
const OMDOME = {
  smuts: [2, ['Popcorn on the floor from the last showing.', 'Popcorn på golvet från förra visningen.']],
  utan: [3, ['A film without popcorn? I missed it the whole time.', 'Film utan popcorn? Jag saknade det hela tiden.']],
  bada: [1, ['Messy seats and no popcorn. What a pity.', 'Stökiga stolar och inga popcorn. Synd.']],
};
let vipT = 150 + Math.random() * 60;
KROK.steg = (dt) => {
  const s = S(); if(!s.guide.klar || s.niva < 1 || R.folk.some(g => g.vip)) return;
  vipT -= dt; if(vipT > 0) return;
  const g = VA.slappIn(true); if(!g){ vipT = 8; return; }
  vipT = 360 + Math.random() * 240; const typ = Math.random() < 0.5 ? 'kritik' : 'stjarna', d = VIP[typ];
  g.vip = { typ, namn: d.namn[Math.random() * d.namn.length | 0] }; g.look = d.look;
  if(!X.snabb){ A.toast?.(L(d.kom)); A.ljud?.('pling'); }
};
// stjärngästen vill alltid ha popcorn, och ställer sig i popcornkön även om den är lång
KROK.vill = (g) => {
  if(!g.vip) return; const s = VA.S.saker.filter(a => (a.id === 'popcorn' || a.id === 'guldpop') && !a.trasig).sort((a, b) => (b.id === 'guldpop') - (a.id === 'guldpop'))[0];
  if(s && R.disk.get(s.u)) g.vill = [s.u, ...g.vill.filter(u => { const a = VA.S.saker.find(b => b.u === u); return a && a.id !== 'popcorn' && a.id !== 'guldpop'; })].slice(0, 2);
};
// när filmen är slut: hur var besöket?
KROK.slut = (i, r, s) => {
  for(const rad of r.plats) for(const g of rad){ if(!g || !g.vip || g.lage !== 'ut' || g.vip.klar) continue; g.vip.klar = 1;
    const ren = !s.smuts, pop = !!g.bar, nyckel = ren && pop ? 'bra' : !ren && !pop ? 'bada' : !ren ? 'smuts' : 'utan';
    const bas = VA.platser(i) * D.DUKSTJ[s.duk] * VA.stjMult() * uppStj(i), n = Math.max(5, Math.round(bas * (nyckel === 'bra' ? 3 : nyckel === 'bada' ? 0.5 : 1)));
    const rum = VA.salRum(i); VA.geStj(n, 5.5, rum.y0 + 1); R.vipN = (R.vipN | 0) + 1;
    A.hStat?.('vip', { plats: g.vip.typ + '_' + nyckel, niva: S().niva + 1, stj: n });
    if(!X.snabb) A.ko?.('recension', { vt: g.vip.typ, namn: g.vip.namn, nyckel, stj: n }); }
};
// ---------- så ser de ut: en vanlig figur med hatt, glasögon och block (kritikern) eller solglasögon och boa (stjärnan)
// Pyntet ritas ovanpå figuren med samma mått (16×24 bildpunkter, huvudet överst) och följer hur figuren står.
function pynt(typ, dir, y0, yb){ return minns('vip:' + typ + dir + ':' + y0 + ':' + yb, () => { const P = Pix(20, 30), M = F.mork[2];
  if(typ === 'kritik'){
    const t = F.petrol; P.rect(5, y0 - 2, 10, 4, t[3]); P.rect(4, y0 - 1, 12, 2, t[3]); P.rect(5, y0 - 2, 7, 1, t[1]); P.rect(4, y0 - 1, 4, 1, t[2]); P.rect(9, y0 - 3, 2, 1, t[3]); P.rect(5, y0 + 2, 10, 1, t[4]);   // baskern
    if(dir !== 1){ const x = dir === 2 ? 12 : 13; P.rect(x, yb + 2, 5, 5, F.gradde[0]); P.rect(x, yb + 2, 5, 1, F.sammet[1]); P.rect(x + 1, yb + 4, 3, 1, F.gradde[3]); P.rect(x + 1, yb + 6, 2, 1, F.gradde[3]); }   // anteckningsblocket
  } else {
    for(let i = 0; i < 10; i++){ P.px(5 + i, yb - (i & 1 ? 1 : 0), F.guld[0]); P.px(5 + i, yb + 1 - (i & 1 ? 1 : 0), F.guld[1]); P.px(5 + i, yb + 2 - (i & 1 ? 1 : 0), F.guld[2]); } if(dir !== 1){ P.rect(12, yb + 2, 2, 4, F.guld[1]); P.rect(13, yb + 2, 1, 4, F.guld[3]); }   // boan i guld
  }
  P.kontur();
  // glasögonen läggs sist, så att de inte får någon egen kontur över ögonen
  const gl = typ === 'kritik' ? { g: F.guld[3], i: 0xe4faf4, K: M } : { g: M, i: F.lila[2], K: M };
  if(dir === 0) G.bm(P, 5, y0 + 4, ['.ggg..ggg.', '.giKggKig.', '.giK..Kig.', '.ggg..ggg.'], gl);
  else if(dir === 2) G.bm(P, 8, y0 + 4, ['...ggg', 'ggggKi', '...gKi', '...ggg'], gl);
  return P.canvas(); }); }
// anropas från spel.js direkt efter att figuren ritats (samma ordning i djupet)
export function vipPynt(a, K){
  if(!a.vip || a.ute) return;
  const sitter = a.lage === 'sitter', sitt = !sitter && VA.sitter(a), dir0 = sitter ? 1 : sitt ? a.sdir : a.dir, dir = dir0 === 3 ? 2 : dir0, gar = !sitter && a.gar, f = gar ? Math.floor(a.gt) % 4 : 0;
  const jubel = sitter && a.jubel > 0, lyft = sitter && a.hopp > 0 ? Math.round(Math.sin(a.hopp * Math.PI) * 4) * 2 : 0;
  const andas = !gar && !jubel && !lyft && (Math.floor(X.t * 1.6 + a.x * 2.3 + a.y * 1.1) & 3) === 0;
  const [y0, yb] = G.figY(f, { sitt, andas, jubel });
  const x = K.sx(a.x) - 20, y = K.sy(a.y) - 54 - lyft; rit(pynt(a.vip.typ, dir, y0, yb), x, y, dir0 === 3);
  // en guldstjärna svävar över huvudet så att gästen syns i vimlet. Stjärnan har också små glimtar runt sig.
  const bob = Math.round(Math.sin(X.t * 3 + a.x) * 2) * 2; ikL('stjarna', x + 11, y - 28 + y0 * 2 + bob);
  if(a.vip.typ === 'stjarna' && (Math.floor(X.t * 3 + a.x) % 3) === 0) rit(G.glimt(), x + (Math.floor(X.t * 3) & 1 ? -4 : 22), y + 6 + y0 * 2);
}

RUTOR.recension = { h: () => 58 + 290, titel: () => L(['The review is in!', 'Recensionen är här!']),
  oppnad(m){ A.ljud?.(m.nyckel === 'bra' ? 'fanfar' : 'oj'); if(m.nyckel === 'bra') A.konfetti?.(V.W / 2, V.H * 0.4, 40); },
  rita(m, x, y, w){
    const d = VIP[m.vt], bra = m.nyckel === 'bra', betyg = bra ? 5 : OMDOME[m.nyckel][0];
    papper(x, y, w, 200, { fyll: '#f6ecd6' }); rekt(x + 10, y + 34, w - 20, 2, C.text); rekt(x + 10, y + 38, w - 20, 2, C.text2);
    text(L(d.tidning), x + w / 2, y + 20, { size: 18, bold: true, align: 'center', farg: C.text, max: w - 20 });
    for(let k = 0; k < 5; k++) ik(k < betyg ? 'stjarna' : 'stjarnaGra', x + w / 2 - 80 + k * 32, y + 48);
    stycke('«' + L(bra ? d.bra : OMDOME[m.nyckel][1]) + '»', x + w / 2, y + 112, w - 28, { size: 14, bold: true, align: 'center', mitt: true, maxRader: 3, lh: 17 });
    text('– ' + m.namn + ', ' + L(d.roll), x + w / 2, y + 152, { size: 12, align: 'center', farg: C.text2, max: w - 20 });
    if(!bra) stycke(L(['Next time: tidy the screen and keep the popcorn machine running.', 'Nästa gång: städa salongen och se till att popcornmaskinen går.']), x + w / 2, y + 180, w - 24, { size: 11, align: 'center', mitt: true, farg: C.sammet, maxRader: 2, lh: 13 });
    textIk([L(['Bonus: {0}', 'Bonus: {0}'], '+' + fmt(m.stj)), { ik: 'stjarna' }], x + w / 2, y + 220, { size: 16, bold: true, farg: C.guldL, align: 'center' });
    knapp('belonOk', x + r2(w / 2) - 100, y + 240, 200, 48, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 });
  } };
window.SPEL_IN.vip = (typ = 'kritik') => { vipT = 0; KROK.steg(0); const g = R.folk.find(a => a.vip); if(g){ g.vip.typ = typ; g.look = VIP[typ].look; } return !!g; };

// ======================= s5: kvällens program =======================
// Varje dag vill publiken helst se en viss genre (ur datumet, bland de genrer spelaren har öppnat). Spelaren väljer
// film för varje salong i salongens ruta. Rätt genre ger dyrare biljetter och lite fler stjärnor. Utan val visar
// salongen som förut den film som är närmast en ny affisch. Affischstället vid entrén visar vad Salong 1 visar.
const PROG_BILJ = 1.25, PROG_STJ = 1.05;
const dec = (n) => String(n).replace('.', LANG === 'en' || LANG === 'ms' ? '.' : ',');
export function dagensGenre(){
  const l = D.GENRER.filter(g => g.niva <= S().niva); return l[(Math.abs(strHash('genre' + VA.idag())) >>> 0) % l.length];
}
const progFilm = (i) => { const id = S().sal[i] && S().sal[i].prog; if(!id) return null; const f = D.filmMed(id); return f && VA.oppnaFilmer().includes(f) ? f : null; };
export const rattGenre = (i) => { const f = R.sal[i] && R.sal[i].film; return !!f && !R.premiar && f.genre === dagensGenre().id; };
KROK.film = (i) => progFilm(i);
KROK.bilj = (i) => rattGenre(i) ? PROG_BILJ : 1;
export function valjProgram(i, id){
  const s = S().sal[i]; if(!s) return; s.prog = id || null; const r = R.sal[i];
  if(r && r.lage === 'in' && !R.premiar) r.film = VA.valjFilm(i);
  const f = id && D.filmMed(id); A.hStat?.('program', { plats: f ? f.genre : 'auto', ratt: f && f.genre === dagensGenre().id ? 1 : 0, niva: S().niva + 1 });
}
// provspelaren väljer dagens genre i varje salong (den film i genren som är närmast en ny affisch)
function botProgram(){
  const gen = dagensGenre().id, l = VA.oppnaFilmer().filter(f => f.genre === gen); if(!l.length) return;
  for(let i = 0; i < S().sal.length; i++){ const p = progFilm(i); if(p && p.genre === gen) continue; const f = l.slice().sort((a, b) => ((S().filmer[a.id] | 0) - a.krav) - ((S().filmer[b.id] | 0) - b.krav))[0]; valjProgram(i, f.id); }
}
const genreNamn = () => L(dagensGenre().namn);
// raden i salongens ruta
export function progRad(i, x, y, w){
  const f = progFilm(i), ratt = rattGenre(i);
  rad(x, y, w, { h: 64, ik: 'film', namn: f ? L(['Program: {0}', 'Program: {0}'], L(f.namn)) : L(['Program: automatic', 'Program: automatiskt']),
    text: ratt ? L(['Right genre: tickets ×{0}, stars ×{1}.', 'Rätt genre: biljetterna ×{0}, stjärnorna ×{1}.'], dec(PROG_BILJ), dec(PROG_STJ)) : L(['Today\'s crowd wants: {0}', 'Dagens publik vill se: {0}'], genreNamn()),
    kn: { id: 'prog-' + i, etikett: L(['Choose', 'Välj']), fn: () => A.oppnaOver('filmval', { i }), farg: 'petrol', ik: 'film' } });
}
RUTOR.filmval = { h: () => 660, titel: () => L(['Tonight\'s program', 'Kvällens program']),
  rita(m, x, y, w, h){
    const i = m.i, gen = dagensGenre(), val = progFilm(i), l = VA.oppnaFilmer().slice().sort((a, b) => (b.genre === gen.id) - (a.genre === gen.id));
    textIk([{ ik: 'stjarna' }, L(['Today\'s crowd wants: {0}', 'Dagens publik vill se: {0}'], L(gen.namn))], x + w / 2, y + 12, { size: 13, bold: true, farg: C.guldL, align: 'center' });
    text(L(['Tickets ×{0} and stars ×{1} in the right genre.', 'Biljetterna ×{0} och stjärnorna ×{1} i rätt genre.'], dec(PROG_BILJ), dec(PROG_STJ)), x + w / 2, y + 32, { size: 11, farg: C.gradde, align: 'center', max: w });
    lista(m, x, y + 48, w, h - 48, 76, l.length + 1, (n, rx, ry, rw) => {
      if(n === 0){ rad(rx, ry, rw, { h: 72, ik: 'aterstall', vald: !val, namn: L(['Automatic', 'Automatiskt']), text: L(['Shows the film that is closest to a new poster.', 'Visar filmen som är närmast en ny affisch.']) });
        yta('val-auto', rx, ry, rw, 72, () => { valjProgram(i, null); A.stang(); }); return; }
      const f = l[n - 1], ratt = f.genre === gen.id, k = S().filmer[f.id] | 0, har = !!S().affischer[f.id];
      rad(rx, ry, rw, { h: 72, bild: G.affisch(f), bildX: 0, tx: 64, vald: val === f, namn: L(f.namn), marke: ratt ? L(['Right genre!', 'Rätt genre!']) : null,
        text: L(D.GENRER.find(g => g.id === f.genre).namn) + ' · ' + (har ? L(['Poster collected', 'Affischen är din']) : L(['Poster: {0}', 'Affisch: {0}'], Math.min(k, f.krav) + '/' + f.krav)) });
      yta('val-' + f.id, rx, ry, rw, 72, () => { valjProgram(i, f.id); A.stang(); }); });
  } };
// ---------- affischstället vid entrén: en träställning på trottoaren med affischen för det Salong 1 visar ----------
const stall = () => minns('stall', () => { const P = Pix(30, 42), T = F.tra;
  for(const x of [3, 25]){ P.rect(x, 33, 2, 8, T[2]); P.rect(x, 33, 1, 8, T[0]); P.px(x + 1, 40, T[4]); } P.rect(5, 37, 20, 1, T[3]);   // benen
  P.rect(1, 1, 28, 33, T[2]); P.rect(1, 1, 28, 1, T[0]); P.rect(1, 1, 1, 33, T[0]); P.rect(28, 1, 1, 33, T[4]); P.rect(1, 33, 28, 1, T[4]); for(const x of [6, 19]) P.rect(x, 1, 1, 1, T[3]); P.rect(2, 12, 1, 6, T[3]); P.rect(27, 20, 1, 6, T[3]);
  P.ram(2, 2, 26, 31, F.guld[3]); P.rect(2, 2, 26, 1, F.guld[1]); P.rect(3, 3, 24, 29, F.mork[2]); for(const [x, y] of [[1, 1], [28, 1], [1, 33], [28, 33]]) P.px(x, y, F.guld[0]); G.bm(P, 12, 0, ['.yYYg.', 'YggggG'], G.BP);
  P.kontur(); return P.canvas(); });
let stallFilm = null, stallT = -9;
export function lobby(lista, K){
  const r = R.sal[0]; if(!r || !r.film || !S().guide.klar) return; const LR = VA.lobbyRader(), wx = 8.4, wy = LR + 2.05;   // höger om entrén: till vänster står festivalens jury och säsongens pynt (spår C2)
  if(stallFilm !== r.film.id){ if(stallFilm) { stallT = R.t; UT.damm(wx, wy - 0.6, 4); } stallFilm = r.film.id; }
  lista.push([wy, () => { const x = K.sx(wx) - 30, y = K.sy(wy) - 82, ny = R.t - stallT < 0.6;
    rit(G.skugga(), x + 16, y + 76); rit(stall(), x, y);
    if(!ny || (Math.floor((R.t - stallT) * 10) & 1)) rit(G.affisch(r.film, S().guldduk[r.film.genre]), x + 8, y + 6);
    if(rattGenre(0) && (Math.floor(X.t * 2) & 1)) rit(stjarnaLiten(), x + 46, y - 2); }]);
}

// ======================= p8: titta på en trailer (utan reklam) =======================
// Ingen reklamleverantör, ingen spårning: «trailern» är en kort film ritad i spelet (filmrutorna från grafik.js) med
// nedräkning och tre filmer, ungefär 11 sekunder. Den ger en belöning där den erbjuds (dubbla kassaskåpet, eller mynt
// när pengarna inte räcker), högst tre gånger om dagen. Den behövs aldrig, och «Hoppa ur» kostar ingenting.
const PUBLIK = [{ hud: 1, har: 0, fris: 0, troja: 0, byxa: 0 }, null, { hud: 3, har: 2, fris: 1, troja: 4, byxa: 1 }, { hud: 0, har: 3, fris: 2, troja: 6, byxa: 0 }, null, { hud: 4, har: 1, fris: 3, troja: 2, byxa: 3 }];
const TR_MAX = 3, TR_NEDR = 1.8, TR_FILM = 3.2, TR_N = 3, TR_TID = TR_NEDR + TR_N * TR_FILM;
const trDag = () => { const s = S(); if(!s.trailer || s.trailer.dag !== VA.idag()) s.trailer = { dag: VA.idag(), n: 0 }; return s.trailer; };
export const trailerKvar = () => Math.max(0, TR_MAX - trDag().n);
export const trailerH = (m, plats) => S().guide.klar && trailerKvar() > 0 && !(plats === 'kassaskap' && m.dubbel) ? 54 : 0;
// knappen i kassaskåpet och i «För lite mynt» (rutor.js). → nästa lediga y
export function trailerKnapp(m, x, by, w, plats){
  if(!trailerH(m, plats)) return by;
  let etikett, belon, ge;
  if(plats === 'kassaskap'){ etikett = L(['Watch a trailer: double it', 'Se en trailer: dubbla']); belon = L(['Reward: double coins from the safe', 'Belöning: dubbla mynt ur kassaskåpet']); ge = () => { m.dubbel = true; }; }
  else { const n = Math.max(20, Math.round(VA.ipsNu() * 300));   // fem minuters intäkt
    etikett = L(['Watch a trailer: +{0} coins', 'Se en trailer: +{0} mynt'], fmt(n)); belon = L(['Reward: {0} coins', 'Belöning: {0} mynt'], fmt(n));
    ge = (t) => { S().mynt += n; A.flyg?.('mynt', V.W / 2, V.H / 2, n, 8); if(n >= m.saknas) t.allt = 1; else m.saknas -= n; }; }
  knapp('trailer-' + plats, x + 6, by, w - 12, 46, etikett, () => A.oppnaOver('trailer', { plats, ge, belon }), { farg: 'petrol', ik: 'film', size: 12 });
  return by + 54;
}
RUTOR.trailer = { h: () => 58 + 322, titel: () => L(['Trailer', 'Trailer']), paus: true, kryss: false,
  oppnad(m){ m.t0 = X.t; const l = VA.oppnaFilmer().slice(), ut = [D.kvallensPremiar()]; while(ut.length < TR_N && l.length) ut.push(l.splice(Math.random() * l.length | 0, 1)[0]); m.filmer = ut; A.ljud?.('projektor'); },
  rita(m, x, y, w){
    const t = X.t - m.t0, klar = t >= TR_TID, ph = 196;
    if(klar && !m.klar){ m.klar = 1; trDag().n++; m.ge?.(m); A.ljud?.('fanfar'); A.hStat?.('trailer', { plats: m.plats, niva: S().niva + 1 }); A.spara?.(); }
    // en liten salong: ridå, duk och stolsrader
    rekt(x, y, w, ph, '#241a22'); const d = G.dukMatt(4), sw = d.w * 2, sh = d.h * 2, dx = r2(x + (w - sw) / 2), dy = y + 22;
    rekt(dx - 6, dy - 6, sw + 12, sh + 12, C.mork3); rekt(dx - 4, dy - 4, sw + 8, sh + 8, C.mork);
    const k = Math.max(0, Math.min(TR_N - 1, Math.floor((t - TR_NEDR) / TR_FILM))), f = m.filmer[k], u = ((t - TR_NEDR) - k * TR_FILM) / TR_FILM;
    const fas = t < TR_NEDR ? -(3 - Math.min(2, Math.floor(t / 0.6))) : klar ? 10 : Math.min(5, Math.floor(u * 6)) * 2 + (Math.floor(t * 3) & 1);
    rit(G.filmruta(f, 4, fas), dx, dy);
    const rb = 12, rida = G.rida(rb, d.h + 8); rit(rida, dx - rb * 2 - 4, dy - 8); rit(rida, dx + sw + 4, dy - 8, true);
    const sr = G.stolsrad(false, 2), sx0 = r2(x + (w - sr.width * 2) / 2), sy0 = y + ph - 34;
    for(const [n, l] of PUBLIK.entries()) if(l) rit(G.figur(l, 1, 0, { jubel: klar && ((Math.floor(X.t * 4) + n) & 1) }), sx0 + n * 32 - 4, sy0 - 26);   // publiken bakifrån
    rit(sr, sx0, sy0);
    const rub = t < TR_NEDR ? L(['Coming soon', 'Snart på bio']) : klar ? L(['Thanks for watching!', 'Tack för att du tittade!']) : L(f.namn);
    text(rub, x + w / 2, dy + sh + 26, { size: 16, bold: true, farg: C.guldL, align: 'center', max: w - 16 });
    if(t >= TR_NEDR && !klar) text(f.genre === 'premiar' ? L(['Tonight\'s premiere', 'Kvällens premiär']) : L(D.GENRER.find(g => g.id === f.genre).namn), x + w / 2, dy + sh + 48, { size: 12, farg: C.papper3, align: 'center', max: w - 16 });
    stapel(x, y + ph + 8, w, 12, Math.min(1, t / TR_TID), klar ? '#78b446' : C.guld);
    text(m.belon || '', x + w / 2, y + ph + 34, { size: 13, bold: true, farg: C.gradde, align: 'center', max: w });
    text(L(['Trailers left today: {0}', 'Trailers kvar i dag: {0}'], trailerKvar()), x + w / 2, y + ph + 54, { size: 11, farg: C.papper2, align: 'center', max: w });
    if(!klar) knapp('trailerHoppa', x + r2(w / 2) - 90, y + ph + 70, 180, 44, L(['Skip', 'Hoppa ur']), () => { A.hStat?.('trailer_hoppa', { plats: m.plats }); A.stang(); }, { farg: 'gradde', size: 14 });
    else knapp('belonOk', x + r2(w / 2) - 100, y + ph + 68, 200, 48, L(['Continue', 'Fortsätt']), () => { if(m.allt) m.under = null; A.stang(); }, { farg: 'gron', size: 15 });
  } };

// ======================= p4: köpet «Premiärkväll» =======================
// Ett förbrukningsköp ($1.99) som läggs i ett lager. Spelaren startar timmen med dubbla stjärnor när hen vill, från
// butiken eller direkt i tack-rutan. Raden syns först när App Store har svarat med priset (eller ?testkop=1), eller när
// spelaren redan har ett i lager eller en timme igång. Fler köp läggs på varandra: en ny start förlänger med en timme.
const PK_TID = 3600e3;
const pk = () => { const s = S(); if(!s.premKv) s.premKv = { lager: 0, slut: 0 }; return s.premKv; };
export const premKvKvar = () => Math.max(0, pk().slut - Date.now());
export const premKvAktiv = () => premKvKvar() > 0;
KROK.stj = () => premKvAktiv() ? 2 : 1;
export const visaPremKv = () => S().guide.klar && (PL.laddad('premiarkvall') || pk().lager > 0 || premKvAktiv());
export function geKop(k){ if(k !== 'premiarkvall') return false; pk().lager++; VA.spara(); return true; }
export function startaPremKv(){
  const p = pk(); if(p.lager <= 0) return false;
  p.lager--; p.slut = Math.max(Date.now(), p.slut) + PK_TID; VA.spara();
  A.ljud?.('fanfar'); A.konfetti?.(V.W / 2, V.H * 0.4, 50); A.toast(L(['Double stars for one hour!', 'Dubbla stjärnor i en timme!']));
  A.hStat?.('premiarkvall_start', { niva: S().niva + 1, plats: p.lager > 0 ? 'fler' : 'sista' }); return true;
}
// texten i butiksraden (rutor.js räknar radens höjd på samma text)
export const radText = () => premKvAktiv() ? L(['Double stars now: {0} left. In stock: {1}', 'Dubbla stjärnor nu: {0} kvar. I lager: {1}'], tidLang(premKvKvar() / 1000), pk().lager)
  : pk().lager > 0 ? L(['Ready to start: one hour of double stars. In stock: {0}', 'Redo att starta: en timme med dubbla stjärnor. I lager: {0}'], pk().lager) : L(PL.PRODUKTER.premiarkvall.text);
export function butikRad(x, y, w, h, plats){
  const p = pk(), start = p.lager > 0;
  rad(x, y, w, { h, ik: 'klocka', namn: L(PL.PRODUKTER.premiarkvall.namn), text: radText(), vald: premKvAktiv(), knW: 96,
    marke: premKvAktiv() ? L(['On now', 'Pågår']) : null,
    kn: start ? { id: 'premkv-start', etikett: L(['Start', 'Starta']), farg: 'gron', fn: () => startaPremKv() } : { id: 'kop-premiarkvall', etikett: PL.prisText('premiarkvall'), farg: 'gron', fn: () => A.kop('premiarkvall', plats) } });
}
export function tackRita(m, x, y, w){
  ik('klocka', x + w / 2 - 14, y + 4); text(L(PL.PRODUKTER.premiarkvall.namn), x + w / 2, y + 52, { size: 18, bold: true, farg: C.guldL, align: 'center', max: w });
  stycke(L(['Your hour of double stars is waiting. Start it now, or later from the shop.', 'Din timme med dubbla stjärnor väntar. Starta den nu, eller senare från butiken.']), x + w / 2, y + 100, w - 16, { size: 13, farg: C.gradde, align: 'center', mitt: true, lh: 16 });
  const bw = r2((w - 12) / 2);
  knapp('premkv-sen', x, y + 150, bw, 50, L(['Later', 'Senare']), () => A.stang(), { farg: 'gradde', size: 15 });
  knapp('premkv-nu', x + bw + 12, y + 150, bw, 50, L(['Start now', 'Starta nu']), () => { startaPremKv(); A.stang(); }, { farg: 'gron', size: 15 });
}
// bandet under målraden: ligger över premiärbandet medan timmen pågår (växlar med det när kvällens premiär också pågår)
export function hudEfter(){
  if(!premKvAktiv() || !S().guide.klar || (R.premiar && X.t % 8 < 4)) return;
  const py = V.ST + 4 + 58 + 46 + r2(34 * (X.nastaA || 0));
  const sk = (bx, by, bw, bh) => { rekt(bx + 2, by, bw - 4, bh, C.mork); rekt(bx, by + 2, bw, bh - 4, C.mork); rekt(bx + 2, by + 2, bw - 4, bh - 4, C.guld); rekt(bx + 2, by + 2, bw - 4, 2, C.guldL); rekt(bx + 4, by + 4, bw - 8, bh - 8, C.sammet); };
  sk(6, py, V.W - 12, 22); ikL('stjarna', 12, py + 2);
  const pw = textIk(['×2', { ik: 'stjarna' }, ' · ' + L(['{0} left', '{0} kvar'], tidLang(premKvKvar() / 1000))], V.W - 14, py + 11, { size: 11, bold: true, farg: C.guldL, align: 'right' });
  text(L(PL.PRODUKTER.premiarkvall.namn), 36, py + 11, { size: 11, bold: true, farg: C.guldL, max: V.W - 58 - pw });
}
window.SPEL_IN.premKv = () => ({ ...pk(), aktiv: premKvAktiv(), kvar: premKvKvar() });
