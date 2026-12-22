// Idle Cinema – nytt innehåll (spår C1, rapporten 22 dec): salongsuppgraderingar som ger stjärnor (s2, m10).
// Allt nytt ligger här. varld.js anropar KROK, och spel.js och rutor.js har några få anrop hit.
// Grafiken ritas i kod i Drömgården-stilen: 1 bildpunkt = 2×2, ljus uppifrån vänster, sel-out-kontur, varma färger.
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as VA from './varld.js';
import { R, KROK, UT } from './varld.js';
import { g, C, rit, rekt, A, X } from './ui.js';
import { rad, prisKnapp, lasText } from './rutor.js';

const S = () => VA.S;
const { Pix, mix } = window.ARK, F = G.F;
const MINNE = new Map();
const minns = (k, f) => { let c = MINNE.get(k); if(!c){ c = f(); MINNE.set(k, c); } return c; };
function bm(P, x, y, rader, pal){ for(let j = 0; j < rader.length; j++) for(let i = 0; i < rader[j].length; i++){ const c = pal[rader[j][i]]; if(c != null) P.px(x + i, y + j, c); } }
const mjuk = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// ======================= s2 + m10: salongsuppgraderingar =======================
// Varje salong får fem nivåer i tur och ordning. Varje nivå öppnas på en spelnivå (0-räknad) och ger fler stjärnor
// från varje gäst i just den salongen. Priserna går från tusental till miljarder, så att mynten alltid har något att
// spara till, även efter Premiärpalatset.
export const UPPG = [
  { id: 'stolar', niva: 1, stj: 5, namn: ['Plush seats', 'Mjuka stolar'] },
  { id: 'ljud', niva: 2, stj: 7, namn: ['Surround sound', 'Bättre ljud'] },
  { id: '3d', niva: 4, stj: 9, namn: ['3D glasses', '3D-glasögon'] },
  { id: 'tak', niva: 6, stj: 11, namn: ['Starry ceiling', 'Stjärntak'] },
  { id: 'rida', niva: 8, stj: 14, namn: ['Golden curtains', 'Guldridå'] },
];
const UBAS = [4000, 150000, 5e6, 8e7, 1.2e9], USAL = [1, 1.5, 2.5, 4, 6];
export const uppNiva = (i) => (S().sal[i] && S().sal[i].upp) | 0;
export const uppPris = (i, u = uppNiva(i)) => Math.round(UBAS[u] * USAL[i] / 100) * 100;
export const uppStj = (i) => { let m = 1; for(let u = 0; u < uppNiva(i); u++) m += UPPG[u].stj / 100; return m; };
const procent = (i) => Math.round((uppStj(i) - 1) * 100);
export function kopUpp(i){
  const u = uppNiva(i), d = UPPG[u]; if(!d) return { ok: false }; if(S().niva < d.niva) return { ok: false, las: d.niva };
  const pris = uppPris(i, u); if(S().mynt < pris) return { ok: false, saknas: Math.ceil(pris - S().mynt), pris };
  S().mynt -= pris; S().sal[i].upp = u + 1; return { ok: true, pris };
}
function efterUpp(i){
  const rum = VA.salRum(i), u = uppNiva(i); if(rum){ UT.damm(5.5, rum.y0 - 0.6, 8); R.sal[i].uppT = R.t; }
  A.hStat('salong_uppg', { plats: 's' + (i + 1) + '_' + UPPG[u - 1].id, niva: S().niva + 1, pris: uppPris(i, u - 1) });
}
const salNamn = (i) => L(['Screen {0}', 'Salong {0}'], i + 1);
const uppText = (i, d) => L(['+{0} % stars from every guest here.', '+{0} % stjärnor från varje gäst här.'], d.stj) + (uppNiva(i) ? ' ' + L(['Now: {0}.', 'Nu: {0}.'], '+' + procent(i) + ' %') : '');
// raderna i Bygg · Rum (nästa nivå för varje salong). De räknas också i «Nästa», nivårutan och «räcker till».
export function byggRader(i, ut){
  const d = UPPG[uppNiva(i)]; if(!d) return;
  ut.push({ pris: uppPris(i), las: S().niva < d.niva ? d.niva : null, ik: 'stjarna', namn: salNamn(i) + ': ' + L(d.namn), text: uppText(i, d), id: 'upp-sal-' + i, kop: () => kopUpp(i), efter: () => efterUpp(i) });
}
// raden i salongens egen ruta
export function salongRad(i, x, y, w){
  const d = UPPG[uppNiva(i)];
  if(!d) rad(x, y, w, { h: 64, ik: 'stjarna', namn: L(['Fully upgraded', 'Fullt uppgraderad']), text: L(['Stars from every guest: {0}', 'Stjärnor från varje gäst: {0}'], '+' + procent(i) + ' %') });
  else if(S().niva < d.niva) rad(x, y, w, { h: 64, las: true, ik: 'las', namn: L(d.namn), text: lasText(d.niva) });
  else rad(x, y, w, { h: 64, ik: 'stjarna', namn: L(d.namn), text: uppText(i, d), kn: prisKnapp('upp-sal-' + i, uppPris(i), () => kopUpp(i), () => efterUpp(i)) });
}
KROK.salStj = (i) => uppStj(i);
// provspelaren köper nästa nivå när den är billigast (lite dyrare räknat, så att rader och dukar kommer först)
KROK.bot = (val) => { for(let i = 0; i < S().sal.length; i++){ const d = UPPG[uppNiva(i)]; if(d && S().niva >= d.niva) val.push([uppPris(i) * 1.3, () => kopUpp(i)]); } };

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
  P.rect(1, 1, 15, 9, F.guld[3]); P.rect(1, 1, 15, 1, F.guld[1]); P.rect(2, 2, 13, 7, F.mork[2]);
  bm(P, 4, 3, ['xxx', '..x', '.xx', '..x', 'xxx'], { x: r }); bm(P, 9, 3, ['xx.', 'x.x', 'x.x', 'x.x', 'xx.'], { x: c });
  if(tand){ P.px(3, 3, mix(r, 0xfff8ec, 0.4)); P.px(8, 3, mix(c, 0xfff8ec, 0.4)); }
  P.kontur(); return P.canvas(); }); }
const stjarnaLiten = () => minns('stjl', () => { const P = Pix(5, 5); bm(P, 1, 1, ['.y.', 'yGy', '.y.'], { y: F.guld[1], G: F.guld[0] }); return P.canvas(); });
// ridån i guld (samma form som den röda i grafik.js, b bildpunkter bred)
const VECK = [1, 0, 1, 2, 2, 3, 4, 3];
function guldRida(b, h){ return minns('grida:' + b + ':' + h, () => { const P = Pix(b, h), r = F.guld;
  for(let x = 0; x < b; x++){ const t = VECK[x & 7]; for(let y = 0; y < h; y++) P.px(x, y, r[y === 0 ? Math.min(4, t + 1) : t]); if((x & 7) === 4) P.px(x, (h >> 1) + (x & 3), r[3]); }
  P.rect(b - 1, 0, 1, h, r[4]); if(b > 2) P.rect(b - 2, 0, 1, h, r[3]);
  for(let x = 0; x < b; x++){ P.px(x, h - 2, x & 1 ? F.sammet[1] : F.sammet[2]); P.px(x, h - 1, F.sammet[4]); }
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
