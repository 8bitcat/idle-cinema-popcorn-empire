// Idle Cinema – scenen: det som händer i biografen utöver publiken och sakerna. Guldrepen som kön följer,
// väggbänkarna och bubblan «+14 väntar ute» vid dörren. spel.js anropar härifrån på några få ställen i ritaVarld.
// K = { sx, sy } räknar om rutor i världen till punkter på skärmen.
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as VA from './varld.js';
import { R } from './varld.js';
import { g, C, X, r2, rit, rekt, text, textBredd, ikL } from './ui.js';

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
