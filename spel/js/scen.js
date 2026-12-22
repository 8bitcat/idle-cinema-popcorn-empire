// Idle Cinema – scenen: det som händer i biografen utöver publiken och sakerna. Guldrepen som kön följer,
// väggbänkarna och bubblan «+14 väntar ute» vid dörren. spel.js anropar härifrån på några få ställen i ritaVarld.
// K = { sx, sy } räknar om rutor i världen till punkter på skärmen.
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as VA from './varld.js';
import { R } from './varld.js';
import { g, C, X, A, r2, rit, rekt, text, textBredd, ikL } from './ui.js';

// ---------- ett tal per disk åt gången (u4/a4) ----------
// Säljer samma disk igen medan talet syns räknas summan ihop i samma tal, i stället för att talen staplas på varandra.
export function sammaTal(nk, n){
  const e = nk && X.fx.find(a => a.typ === 'tal' && a.nk === nk); if(!e) return false;
  e.n += n; e.s = '+' + fmtTal(e.n); e.t = 0.25; return true;
}
import { fmt as fmtTal } from './ui.js';

// ---------- lobbyn: väggbänkar och guldrep ----------
export function lobby(lista, K){
  const { sx, sy } = K;
  for(const b of R.vbank) rit(G.vaggbank(b.n), sx(b.x) - 2, sy(b.y) - 2, b.dir === 3);   // ligger på golvet, under alla figurer
  for(const r of R.rep) for(const x of [r.x0, r.x1]){
    const ys = []; for(let y = r.y0; y < r.y1 - 0.3; y++) ys.push(y); ys.push(r.y1);
    ys.forEach((y, i) => { lista.push([y, () => rit(G.repstolpe(), sx(x) - 8, sy(y) - 32)]);
      if(i){ const y0 = ys[i - 1]; lista.push([y0 + 0.01, () => rit(G.rep(Math.round((y - y0) * 16)), sx(x) - 2, sy(y0) - 24)]); } });
  }
}

// ---------- salongen: filmen på duken och ljuset (a3) ----------
const NEDR = 3, TS = 32;                             // nedräkningen på duken tar tre sekunder
// scenen som visas just nu: 0–5, jämnt fördelade över filmen
const scenNu = (i) => { const r = R.sal[i]; return Math.max(0, Math.min(5, Math.floor((r.t - NEDR) / (VA.filmTid(i) - NEDR) * 6))); };
const filmFas = (i) => { const r = R.sal[i]; return r.t < NEDR ? -(NEDR - Math.floor(r.t)) : scenNu(i) * 2 + (Math.floor(r.t * 3) & 1); };
// hur öppen ridån är (0–1) och hur släckt salongen är (0–1), i fyra steg så att inget klipper (K16)
const mjuk = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const oppning = (i) => { const r = R.sal[i]; return r.lage === 'film' ? mjuk(r.t / 0.8) : r.visning > 1 ? 1 - mjuk(r.t / 0.7) : 0; };
const slackt = (i) => { const r = R.sal[i], u = r.lage === 'film' ? r.t / 0.7 : r.visning > 1 ? 1 - r.t / 0.6 : 0; return Math.round(Math.max(0, Math.min(1, u)) * 4) / 4; };
const rgba = (c, a) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;
export function duk(rum, K){
  const i = rum.i, r = R.sal[i], d = G.dukMatt(VA.S.sal[i].duk), x = K.sx(0) + d.x * 2, y = K.sy(rum.y0 - 2) + d.y * 2;
  const op = oppning(i), hb = Math.round(d.w / 2 - (d.w / 2 - 5) * op), c = G.rida(hb, d.h);
  if(r.lage === 'film'){ const fas = filmFas(i); rit(G.filmruta(r.film, VA.S.sal[i].duk, fas), x, y);
    if((Math.floor(X.t * 12) % 9) === 0) rekt(x, y, d.w * 2, d.h * 2, 'rgba(255,248,236,.14)'); }   // projektorn flimrar
  // ridån: stängd mellan filmerna, glider isär när filmen startar och drar igen när den är slut
  rit(c, x, y); rit(c, x + (d.w - hb) * 2, y, true);
}
// mörkret i salongen medan filmen går, och dukens sken på publiken: fyra band i scenens färg, starkast närmast duken
export function morker(rum, K){
  const i = rum.i, r = R.sal[i], x = K.sx(1), y = K.sy(rum.y0), sl = slackt(i), film = r.lage === 'film', px = K.sx(5.5), py = K.sy(rum.y0 + 4.92);
  if(sl > 0) rekt(x, y, 9 * TS, 6 * TS, rgba(0x180c22, 0.42 * sl));                               // ljuset dämpas och tänds stegvis
  if(film){
    const c = r.t < NEDR ? 0xf0e4cc : G.filmfarg(r.film, scenNu(i)), fl = (Math.floor(X.t * 12) % 9) === 0 ? 1.4 : 1, op = oppning(i);
    [0.2, 0.13, 0.08, 0.04].forEach((a, b) => rekt(x + b * 12, y + 28 + b * 30, 9 * TS - b * 24, 30, rgba(c, a * fl * op)));
    rekt(x, y, 9 * TS, 10, rgba(c, 0.22 * op));
    // strålen från projektorn till duken tänds när nedräkningen är klar: en kägla i fyra punkter höga skivor
    const st = Math.round(Math.max(0, Math.min(1, (r.t - NEDR) / 0.3)) * 3) / 3;
    if(st > 0){ const d = G.dukMatt(VA.S.sal[i].duk), y1 = K.sy(rum.y0 - 2) + (d.y + d.h) * 2 + 4, n = Math.floor((py + 6 - y1) / 4), a = (fl > 1 ? 0.13 : 0.09) * st;
      for(let k = 0; k < n; k++){ const u = 1 - k / n, w = r2(10 + (d.w * 2 - 10) * u); rekt(px - w / 2, py + 2 - (n - k) * 4 + 4, w, 4, rgba(0xfff8ec, a)); if((k & 3) === (Math.floor(X.t * 8) & 3)) rekt(px - w / 2, py + 2 - (n - k) * 4 + 4, w, 2, rgba(0xfff8ec, a * 0.6)); } }
  }
  rit(G.projektor(film && r.t >= NEDR), px - 18, py);
  avtackning(rum, K);
}

// ---------- ny salong: låset faller, ridån går upp och stolarna fälls ner en rad i taget (a7, K18) ----------
const LAS_T = 0.9, RIDA_T = 1.4, RAD_T = 2.2, RAD_STEG = 0.3;
const puff = (wx, wy, n = 3) => { if(X.snabb) return; for(let k = 0; k < n; k++) X.fx.push({ typ: 'damm', wx: wx + (k - (n - 1) / 2) * 2.6, wy, t: -k * 0.04 }); };
// hur långt ryggstöden på rad a är uppfällda: 0 nere, 1 halvvägs, 2 uppe
export function radFas(i, a){
  const r = R.sal[i];
  if(r.nyT != null){ const u = R.t - r.nyT - RAD_T - a * RAD_STEG; if(u >= 0 && r.nyRad !== a && (r.nyRad == null || a > r.nyRad)){ r.nyRad = a; A.ljud('bygg'); puff(5.5, VA.salRum(i).y0 + 1.9 + a); } return u < 0 ? 0 : u < 0.12 ? 1 : 2; }
  if(r.radT != null && a === r.radNy){ const u = R.t - r.radT; if(u > 0.6) r.radT = null; return u < 0.12 ? 0 : u < 0.26 ? 1 : 2; }
  return 2;
}
function avtackning(rum, K){
  const i = rum.i, r = R.sal[i]; if(r.nyT == null) return;
  const u = R.t - r.nyT, x = K.sx(1), y = K.sy(rum.y0), W = 9 * TS, H = 6 * TS;
  if(u > RAD_T + VA.S.sal[i].rader * RAD_STEG + 0.4){ r.nyT = null; r.nyRad = null; r.nyLas = 0; return; }
  // ridån framför hela salongen: hänger still, och dras sedan upp bakom väggen
  if(u < RIDA_T + 0.8){ const e = Math.max(0, (u - RIDA_T) / 0.8), upp = r2(e * e * (3 - 2 * e) * H), c = G.rida(72, 96);
    g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); rit(c, x, y - upp); rit(c, x + W / 2, y - upp, true); rekt(x, y, W, 6, 'rgba(30,26,20,.3)'); g.restore(); }
  // låset: skakar, lossnar och faller
  if(u < LAS_T + 0.7){ const c = G.storLas(), f = Math.max(0, u - LAS_T), sk = u > 0.45 && u < LAS_T ? (Math.floor(X.t * 30) & 1 ? 4 : -4) : 0;
    if(f > 0 && !r.nyLas){ r.nyLas = 1; A.ljud('pling'); puff(5.5, rum.y0 + 3, 4); }
    g.globalAlpha = Math.max(0, Math.min(1, u / 0.15, 1 - (f - 0.4) / 0.3)); rit(c, K.sx(5.5) - 26 + sk, K.sy(rum.y0 + 2.2) + f * f * 520); g.globalAlpha = 1; }
}

// ---------- det som ligger över publiken ----------
let uteT = 0, uteN = 0, uteSyns = false;
export function efter(K){
  const { sx, sy } = K, LR = VA.lobbyRader();
  // bubblan vid dörren: så många har biljett till nästa visning och väntar ute på gatan
  const syns = R.uteN > 0; if(syns !== uteSyns){ uteSyns = syns; uteT = X.t; } if(syns) uteN = R.uteN;
  const a = Math.max(0, Math.min(1, (X.t - uteT) / 0.2)), alfa = syns ? a : 1 - a;   // K16: tonar in och ut
  if(alfa > 0 && uteN > 0){
    const s = L(['+{0} waiting outside', '+{0} väntar ute'], uteN), w = r2(Math.min(134, textBredd(s, 11, true) + 36)), h = 26, x = r2(sx(7.62)), y = r2(sy(LR) + 16);
    g.globalAlpha = alfa;
    rekt(x + 2, y + 4, w, h, 'rgba(30,26,20,.3)');
    rekt(x + 2, y, w - 4, h, C.mork); rekt(x, y + 2, w, h - 4, C.mork); rekt(x - 4, y + 10, 4, 6, C.mork); rekt(x - 6, y + 12, 2, 2, C.mork);
    rekt(x + 2, y + 2, w - 4, h - 4, C.gradde); rekt(x + 2, y + 2, w - 4, 2, C.vit); rekt(x + 2, y + h - 4, w - 4, 2, C.papper2); rekt(x - 2, y + 12, 4, 2, C.gradde);
    ikL('folk', x + 4, y + 4); text(s, x + 26, y + 13, { size: 11, bold: true, farg: C.text, max: w - 32 });
    g.globalAlpha = 1;
  }
}
