// Idle Cinema – rummen, gatan, entrétaket och stolarna.
import { Pix, PAL, mix, hash, T, F, K, minns, krok, lada, rund, boll, cyl, bm, BP, ljusa, morka, popcorn } from './rita.js';

// ---------- golv ----------
// Lobbyn: stora blankpolerade marmorplattor i två toner, med en liten sammetsromb i varje kors. Marken har ingen kontur.
const GL = [[0xfff4dc, 0xf8e8c6, 0xf2ddb6, 0xdcc296], [0xf4deb4, 0xebcfa0, 0xe2c292, 0xcaa878]];
function golvLobby(P, x0, y0, w, h, extra){
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const gx = x0 + x, gy = y0 + y, rx = gx >> 4, ry = gy >> 4, r = extra ? extra[(rx + ry) & 1] : GL[(rx + ry) & 1], ix = gx & 15, iy = gy & 15, v = hash(rx, ry, 21);
    let c = r[1]; const d = ix + iy;
    if(ix === 15 || iy === 15) c = r[3]; else if(ix === 0 || iy === 0) c = r[0]; else if(ix === 14 || iy === 14) c = r[2];
    else if(v < 0.45 && (d === 11 || d === 12 || d === 14) && ix > 1 && iy > 1) c = r[0];                             // glansen i plattan
    else if(v > 0.62 && hash(gx >> 1, gy, 5) > 0.9 && ix > 2 && iy > 2) c = r[2];                                     // ådring
    const ax = (gx + 1) & 15, ay = (gy + 1) & 15, dx = ax > 8 ? ax - 16 : ax, dy = ay > 8 ? ay - 16 : ay, m = Math.abs(dx) + Math.abs(dy);
    if(m <= 2) c = m === 2 ? r[3] : dx + dy < 0 ? F.sammet[1] : m ? F.sammet[3] : F.sammet[2];
    P.px(gx, gy, c); }
}
// Salongens heltäckningsmatta: solfjädrar i art déco, förskjutna varannan rad
function mattaSal(P, x0, y0, w, h, n = 0){
  const bas = [0x74242e, 0x5a3050, 0x1f5266, 0x4c2e6a][n], lj = ljusa(bas, 0.17), lj2 = ljusa(bas, 0.07), mo = morka(bas, 0.22), gu = mix(bas, F.guld[2], 0.5);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const gx = x0 + x, gy = y0 + y, rad = gy >> 3, mx = (gx + (rad & 1) * 8) & 15, my = gy & 7;
    let r = Math.hypot(mx - 7.5, (7.5 - my) * 1.06), c; if(r > 8){ const m2 = (mx + 8) & 15; r = Math.hypot(m2 - 7.5, 15.5 - my); }
    c = r > 7.1 ? mo : r > 6.1 ? lj : r > 4.6 ? bas : r > 3.7 ? lj2 : r > 1.6 ? bas : gu; P.px(gx, gy, c); }
}
// korridoren: ekgolv och en röd löpare med guldkant och medaljonger
const LOPARE = ['...oo...', '..oYYo..', '.oYggGo.', '.oYgGHo.', '..oGHo..', '...oo...'];
function korridor(P, x0, y0, h){ const s = F.sammet;
  for(let y = 0; y < h; y++){ const gy = y0 + y;
    for(const x of [0, 1, 14, 15]){ const fog = ((gy + (x > 8 ? 5 : 0)) % 11) === 10; P.px(x0 + x, gy, fog ? F.tra[4] : x === 0 || x === 14 ? F.tra[1] : F.tra[2]); }
    P.px(x0 + 1, gy, F.tra[3]); P.px(x0 + 15, gy, F.tra[3]);
    P.rect(x0 + 2, gy, 12, 1, s[2]); P.px(x0 + 2, gy, F.guld[1]); P.px(x0 + 13, gy, F.guld[3]); P.px(x0 + 3, gy, s[1]); P.px(x0 + 12, gy, s[3]); P.px(x0 + 4, gy, (gy & 1) ? s[3] : s[2]); P.px(x0 + 11, gy, (gy & 1) ? s[3] : s[2]);
    const i = gy & 15; if(i >= 5 && i < 11) bm(P, x0 + 4, gy, [LOPARE[i - 5]], { o: s[3], Y: F.guld[1], g: F.guld[2], G: F.guld[3], H: F.guld[4] }); else if(i === 0) P.rect(x0 + 7, gy, 2, 1, s[1]); }
}
// ---------- väggar ----------
// ytterväggarna sedda uppifrån: varmt tegel med en ljus krönsten mot rummet
const TG = F.tegel;
function sidovagg(P, x0, y0, h, inat){
  for(let y = 0; y < h; y++){ const gy = y0 + y, rad = gy >> 2, iy = gy & 3; for(let x = 0; x < 16; x++){ const ix = (x + (rad & 1) * 4) & 7, v = hash(((x + (rad & 1) * 4) >> 3) + x0, rad, 13);
    let c = iy === 3 || ix === 7 ? TG[3] : iy === 0 ? TG[v > 0.7 ? 0 : 1] : v < 0.22 ? TG[2] : TG[1]; if(ix === 0 && iy < 3) c = v < 0.22 ? TG[1] : TG[0];
    P.px(x0 + x, gy, c); } }
  // krönet: tre punkter brett, med ljus kant
  const k = inat > 0 ? x0 + 12 : x0; for(let y = 0; y < h; y++){ const fog = ((y0 + y) & 15) === 15; P.px(k, y0 + y, inat > 0 ? K : F.gradde[fog ? 3 : 1]); P.px(k + 1, y0 + y, F.gradde[fog ? 4 : inat > 0 ? 1 : 2]); P.px(k + 2, y0 + y, F.gradde[fog ? 4 : inat > 0 ? 2 : 3]); P.px(k + 3, y0 + y, inat > 0 ? F.gradde[fog ? 4 : 3] : K); }
}
// takkanten överst på varje vägg: gräddvit gips med lister
function vaggtopp(P, x, y, w){ P.rect(x, y, w, 1, K); P.rect(x, y + 1, w, 1, F.gradde[0]); P.rect(x, y + 2, w, 1, F.gradde[2]); P.rect(x, y + 3, w, 1, F.gradde[4]); for(let i = 0; i < w; i++) if(((x + i) & 7) > 4) P.px(x + i, y + 2, F.gradde[3]); }
// vägglampa: en gräddvit snäcka på mässing, med en ljuskägla uppåt och nedåt (två fasta toner)
function lampett(P, cx, y){
  for(let j = -4; j < 13; j++){ if(j > -1 && j < 4) continue; const b = j < 0 ? 2 - (j >> 1) : 2 + (j >> 2); for(let i = -b; i <= b; i++){ const c = P.get(cx + i, y + j); if(c >= 0) P.px(cx + i, y + j, mix(c, 0xfff0a0, Math.abs(i) >= b - 1 ? 0.18 : 0.36)); } }
  bm(P, cx - 3, y, ['Kw.w.wK', 'KwywywK', '.KwywK.', '..KYK..', '..gGH..', '...G...'], { ...BP, K: F.gradde[2] });
}
// lobbyns vägg: petrolfärgad tapet med guldsolfjädrar, guldlist och träpanel med infällda speglar
function vaggLobby(P, x, y, w){ const pe = F.petrol; vaggtopp(P, x, y, w);
  for(let i = 0; i < w; i++){ const gx = x + i, k = gx % 12;
    for(let j = 0; j < 15; j++){ const rad = j >> 3, mx = (gx + (rad & 1) * 6) % 12, my = 7 - (j & 7), r = Math.hypot(mx - 5.5, my); let c = r < 6.2 && r > 5.1 ? pe[1] : r < 3.4 && r > 2.4 ? 0x4c98a8 : r < 1.2 ? F.guld[2] : pe[2]; if(r > 6.4) c = pe[3];
      if(j === 0) c = pe[4]; else if(j === 1) c = morka(c, 0.35); P.px(gx, y + 4 + j, c); }
    P.px(gx, y + 19, F.guld[(gx & 7) === 1 ? 0 : 1]); P.px(gx, y + 20, F.guld[3]); P.px(gx, y + 21, F.tra[4]);
    const kk = gx % 16;
    for(let j = 0; j < 8; j++){ let c = F.tra[2]; if(kk === 15) c = F.tra[4]; else if(kk === 0) c = F.tra[1]; else if(kk >= 2 && kk <= 12 && j >= 1 && j <= 6){ c = F.tra[1]; if(j === 1 || kk === 2) c = F.tra[3]; else if(j === 6 || kk === 12) c = F.tra[0]; else if((gx * 3 + j * 5) % 17 === 0) c = F.tra[2]; } else if(j === 0) c = F.tra[1]; P.px(gx, y + 22 + j, c); }
    P.px(gx, y + 30, F.tra[3]); P.px(gx, y + 31, F.tra[4]); }
}
// salongens vägg: sammetsdraperi i djupa veck, med en svepande kappa, guldfrans och tofsar
const VECK = [1, 0, 0, 1, 2, 3, 4, 3];
function vaggSal(P, x, y, w, r = F.sammet){
  vaggtopp(P, x, y, w);
  for(let i = 0; i < w; i++){ const gx = x + i, t = VECK[gx & 7]; for(let j = 0; j < 26; j++) P.px(gx, y + 4 + j, j === 25 ? r[4] : j >= 23 ? r[Math.min(4, t + 1)] : r[t]); }
  for(let i = 0; i < w; i++){ const gx = x + i, u = gx % 18, b = Math.round(Math.sin((u + .5) / 18 * Math.PI) * 5) + 2, t = u < 3 ? 1 : u < 8 ? 0 : u < 13 ? 1 : 2;
    for(let j = 0; j < b; j++) P.px(gx, y + 4 + j, r[j === (b >> 1) && u > 2 && u < 15 ? Math.min(3, t + 1) : t]);
    P.px(gx, y + 4 + b, F.guld[u < 9 ? 0 : 1]); P.px(gx, y + 5 + b, gx & 1 ? F.guld[2] : F.guld[3]); P.px(gx, y + 6 + b, gx & 1 ? F.guld[3] : r[4]); }
  for(let gx = Math.ceil(x / 18) * 18; gx < x + w; gx += 18) bm(P, gx - 1, y + 5, ['yYg', 'YgG', '.G.', 'yYg', 'YgG', 'gGH'].map(q => q), BP);
  P.rect(x, y + 30, w, 1, F.guld[3]); P.rect(x, y + 31, w, 1, K);
}
// valvet i väggen där korridoren går igenom (kolumn 10)
function valv(P, x, y){ korridor(P, x, y, 32); P.rect(x + 2, y + 3, 12, 4, 0x2a1420, 0.35); P.rect(x + 2, y + 7, 12, 3, 0x2a1420, 0.16);
  for(const [a, b] of [[0, 0], [14, 1]]){ P.rect(x + a, y, 2, 32, F.guld[2]); P.rect(x + a, y, 1, 32, F.guld[b]); P.rect(x + a + 1, y, 1, 32, F.guld[3 + b]); P.rect(x + a, y + 28, 2, 4, F.guld[3]); P.px(x + a, y + 28, F.guld[0]); }
  P.rect(x, y, 16, 3, F.guld[2]); P.rect(x, y, 16, 1, F.guld[0]); P.rect(x, y + 2, 16, 1, F.guld[4]); P.rect(x + 6, y, 4, 4, F.sammet[1]); P.rect(x + 6, y, 4, 1, F.sammet[0]); P.rect(x + 7, y + 1, 2, 2, F.guld[0]); }

const DUK_W = [72, 84, 96, 110, 124], DUK_H = [17, 18, 19, 20, 22];   // a3: större bild redan på lakansduken
export const dukMatt = (n) => ({ w: DUK_W[n], h: DUK_H[n], x: 88 - DUK_W[n] / 2, y: 9 + (22 - DUK_H[n]) / 2 | 0 });

// ---------- möbler i de andra rummen ----------
function spelautomat(P, x, y, r, skarm, n){ // 17×40, sedd framifrån
  P.skugga(x + 8, y + 39, 9, 2);
  rund(P, x, y, 17, 9, [r[0], r[1], r[3] ?? r[2]]); P.rect(x + 2, y + 2, 13, 5, F.gradde[0]); P.rect(x + 2, y + 6, 13, 1, F.guld[1]); for(let i = 0; i < 4; i++) P.rect(x + 3 + i * 3, y + 3, 2, 2, [r[1], F.guld[2], r[2], F.petrol[2]][(i + n) % 4]);
  P.rect(x + 1, y + 9, 15, 14, r[2]); P.rect(x + 1, y + 9, 1, 14, r[1]); P.rect(x + 3, y + 10, 11, 11, K); P.rect(x + 4, y + 11, 9, 9, 0x1c1834); P.rect(x + 4, y + 11, 9, 1, ljusa(skarm, 0.2));
  if(n % 5 === 0){ for(let i = 0; i < 3; i++) P.rect(x + 5 + i * 3, y + 13, 2, 1, skarm); P.rect(x + 7, y + 18, 3, 1, F.gradde[0]); P.px(x + 8, y + 16, F.guld[0]); }
  else if(n % 5 === 1){ P.rect(x + 4, y + 17, 9, 3, 0x4c8a36); P.rect(x + 6, y + 15, 2, 2, 0xe8604c); P.rect(x + 10, y + 13, 2, 4, skarm); }
  else if(n % 5 === 2){ boll(P, x + 7, y + 15, 2, 2, [F.guld[0], F.guld[1], F.guld[2]]); P.px(x + 10, y + 15, F.gradde[0]); P.px(x + 12, y + 15, F.gradde[0]); P.px(x + 8, y + 15, K); }
  else if(n % 5 === 3){ P.linje(x + 4, y + 19, x + 8, y + 13, skarm); P.linje(x + 12, y + 19, x + 8, y + 13, skarm); P.rect(x + 7, y + 17, 3, 2, 0xe8604c); }
  else { for(const [a, b] of [[5, 13], [9, 12], [11, 16], [6, 17]]) P.rect(x + a, y + b, 2, 2, [skarm, F.guld[1], F.rosa[1], F.petrol[0]][(a + b) & 3]); }
  P.px(x + 4, y + 12, 0xffffff, 0.35); P.px(x + 5, y + 11, 0xffffff, 0.35);
  P.rect(x, y + 23, 17, 5, r[1]); P.rect(x, y + 23, 17, 1, r[0]); P.rect(x, y + 27, 17, 1, r[3] ?? r[2]); P.rect(x + 4, y + 22, 1, 3, F.sten[1]); P.rect(x + 3, y + 21, 3, 2, 0xe8604c); P.px(x + 3, y + 21, F.sammet[0]); P.rect(x + 9, y + 24, 2, 1, F.guld[0]); P.rect(x + 12, y + 24, 2, 1, F.petrol[0]); P.rect(x + 9, y + 26, 2, 1, F.gradde[0]);
  P.rect(x + 1, y + 28, 15, 11, r[2]); P.rect(x + 1, y + 28, 1, 11, r[1]); P.rect(x + 15, y + 28, 1, 11, r[3] ?? r[2]); P.rect(x + 5, y + 30, 7, 6, F.mork[2]); P.rect(x + 5, y + 30, 7, 1, K); P.rect(x + 7, y + 31, 1, 3, F.guld[2]); P.rect(x + 10, y + 31, 1, 3, F.guld[2]); P.rect(x + 1, y + 38, 15, 1, K);
}
function bil(P, x, y, r){ // 24×26, bakifrån
  P.skugga(x + 12, y + 23, 14, 3); P.rect(x + 2, y + 20, 5, 4, K); P.rect(x + 17, y + 20, 5, 4, K);
  rund(P, x + 4, y, 16, 12, [r[0], r[1], r[2]]); P.rect(x + 5, y, 14, 1, r[0]); P.rect(x + 6, y + 2, 12, 7, 0x2c3e58); P.rect(x + 6, y + 2, 12, 1, 0x4e6e86); P.linje(x + 8, y + 7, x + 12, y + 3, 0x8cb0c0); P.linje(x + 9, y + 7, x + 13, y + 3, 0x6a8ea4); P.rect(x + 7, y + 6, 3, 3, F.mork[1]); P.rect(x + 14, y + 6, 3, 3, F.mork[1]);
  rund(P, x, y + 9, 24, 13, [r[0], r[1], r[3] ?? r[2]]); P.rect(x + 1, y + 10, 22, 1, r[0]); P.rect(x + 1, y + 18, 22, 1, r[2]); P.rect(x + 1, y + 19, 22, 2, F.sten[1]); P.rect(x + 1, y + 19, 22, 1, F.sten[0]);
  P.rect(x + 1, y + 13, 5, 3, 0xe8604c); P.rect(x + 1, y + 13, 5, 1, 0xffb09a); P.rect(x + 18, y + 13, 5, 3, 0xe8604c); P.rect(x + 18, y + 13, 5, 1, 0xffb09a); P.rect(x + 8, y + 14, 8, 3, F.gradde[1]); P.rect(x + 9, y + 15, 6, 1, F.mork[1]);
}
function soffa(P, x, y, w, r){ P.skugga(x + (w >> 1), y + 21, (w >> 1) + 1, 3);
  rund(P, x + 2, y, w - 4, 13, [r[0], r[1], r[2]]); for(let i = 0; i * 9 < w - 14; i++){ P.px(x + 8 + i * 9, y + 5, r[3]); P.px(x + 7 + i * 9, y + 4, r[0]); P.px(x + 8 + i * 9, y + 6, F.guld[1]); }
  rund(P, x + 4, y + 9, (w - 8) >> 1, 10, [r[0], r[1], r[3]]); rund(P, x + 4 + ((w - 8) >> 1), y + 9, (w - 8) >> 1, 10, [r[0], r[1], r[3]]);
  P.rect(x + 3, y + 17, w - 6, 3, r[2]); P.rect(x + 3, y + 19, w - 6, 1, r[4]); rund(P, x, y + 6, 6, 14, [r[0], r[1], r[3]]); rund(P, x + w - 6, y + 6, 6, 14, [r[1], r[2], r[4]]); P.rect(x + 1, y + 20, 2, 2, F.guld[2]); P.rect(x + w - 3, y + 20, 2, 2, F.guld[3]); }

// Ett rums bakgrund (192 bildpunkter bred): vägg 2 rutor + golv `rader` rutor. Marken har ingen kontur.
export function rumBild(typ, o = {}){
  const rader = o.rader || 6, k = `rum:${typ}:${rader}:${o.duk | 0}:${o.guld | 0}:${o.matta | 0}` + krok.nyckel();
  return minns(k, () => {
    const H = (2 + rader) * T, P = Pix(192, H), skugg = (a) => { P.rect(16, 32, 144, 2, 0x2a1420, a); P.rect(16, 34, 144, 2, 0x2a1420, a * 0.45); P.rect(16, 36, 2, H - 36, 0x2a1420, a * 0.45); };
    sidovagg(P, 0, 0, H, 1); sidovagg(P, 176, 0, H, -1);
    korridor(P, 160, 32, rader * T);
    if(typ === 'lobby'){
      vaggLobby(P, 16, 0, 144); golvLobby(P, 16, 32, 144, rader * T);
      // ljusskylten: en popcornbägare mellan två stjärnor, med lampor runt om
      rund(P, 71, 4, 34, 15, [F.guld[0], F.guld[2], F.guld[4]]); P.rect(73, 6, 30, 11, F.mork[2]); P.rect(73, 6, 30, 1, K); for(let i = 0; i < 8; i++){ P.px(74 + i * 4, 5, F.gradde[0]); P.px(74 + i * 4, 17, F.guld[0]); }
      bm(P, 75, 7, ['.....y...ww...y......', '....yYg.wwww.yYg.....', '.t.yyYggrwrwyyYgg.t..', '....yYg.rwrw.yYg.....', '...t.g..rwrw..g.t....', '........rwr..........'], { ...BP, r: 0xff8a70 });
      for(const cx of [44, 132]) lampett(P, cx, 9);
      skugg(0.24);
    } else if(typ === 'sal'){
      vaggSal(P, 16, 0, 144); mattaSal(P, 16, 32, 144, rader * T, 0);
      // gången längst ner och längs sidorna: en ljusare löpare med guldkant och trappljus
      for(let y = 32; y < H; y++) for(let x = 16; x < 160; x++) if(x < 30 || x >= 130 || y >= H - 16){ const kant = x === 29 || x === 130 || (y === H - 16 && x > 29 && x < 130); P.px(x, y, kant ? F.guld[4] : mix(P.get(x, y), 0xf08a6a, 0.13)); }
      for(let y = 44; y < H - 18; y += 16){ P.px(28, y, F.guld[0]); P.px(28, y + 1, F.guld[2]); P.px(131, y, F.guld[0]); P.px(131, y + 1, F.guld[2]); }
      skugg(0.3); lampett(P, 21, 14); lampett(P, 154, 14);
      // filmduken med ram
      const d = dukMatt(o.duk | 0), ram = o.guld ? F.guld : [F.mork[0], F.mork[1], F.mork[2], K, K];
      P.rect(d.x - 4, d.y - 3, d.w + 8, d.h + 6, K); P.rect(d.x - 3, d.y - 2, d.w + 6, d.h + 4, ram[2]); P.rect(d.x - 3, d.y - 2, d.w + 6, 1, ram[0]); P.rect(d.x - 3, d.y - 2, 1, d.h + 4, ram[0]); P.rect(d.x - 3, d.y + d.h + 1, d.w + 6, 1, ram[4]); P.rect(d.x + d.w + 2, d.y - 2, 1, d.h + 4, ram[4]);
      P.rect(d.x, d.y, d.w, d.h, 0x342434); P.rect(d.x, d.y, d.w, 1, K); P.rect(d.x - 1, d.y - 1, d.w + 2, 1, ram[3]);
      for(let i = 0; i < 7; i++){ P.rect(d.x + 6 + i, d.y + 9 - i, 2, 1, 0x4a3448); P.px(d.x + 11 + i, d.y + 9 - i, 0x4a3448); }
      for(let x = d.x + 1; x < d.x + d.w; x += 8) P.px(x, d.y - 2, o.guld ? F.gradde[0] : F.guld[2]);
      // nödutgången i vänsterväggen vid gången
      const ey = H - 16; P.rect(1, ey - 2, 15, 16, K); P.rect(3, ey, 13, 13, F.tra[2]); P.rect(3, ey, 13, 1, F.tra[0]); P.rect(3, ey, 1, 13, F.tra[1]); P.rect(5, ey + 2, 8, 9, F.tra[3]); P.rect(6, ey + 3, 7, 8, F.tra[2]); P.rect(13, ey + 6, 2, 2, F.guld[0]); P.px(14, ey + 7, F.guld[3]);
      P.rect(1, ey - 10, 14, 8, F.gron[4]); P.rect(2, ey - 9, 12, 6, F.gron[2]); P.rect(2, ey - 9, 12, 1, F.gron[1]); bm(P, 3, ey - 8, ['..w...w..', '.www.wwww', 'w.w...w..', '.w.w.....'], BP);
    } else if(typ === 'arkad'){
      vaggSal(P, 16, 0, 144, F.natt.concat(0x120e24)); mattaSal(P, 16, 32, 144, rader * T, 2);
      for(let i = 0; i < 12; i++){ const x = 22 + i * 12; bm(P, x, 14 + (i & 1) * 3, ['.c.', 'cwc', '.c.'], { c: [0xff9a84, F.guld[1], F.petrol[0], 0xe0b8f0][i % 4], w: F.gradde[0] }); }
      skugg(0.3);
      const fa = [F.sammet, F.petrol, F.guld, [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c], F.gron];
      for(let i = 0; i < 5; i++){ const sk = [0x6cc4e4, 0xa8d65a, 0xff9a84, 0xfff0a0, 0xe0b8f0][i]; spelautomat(P, 21 + i * 22, 20, fa[i], sk, i); P.rect(24 + i * 22, 62, 11, 2, sk, 0.22); P.rect(22 + i * 22, 64, 15, 2, sk, 0.12); }
      // airhockeybordet
      P.skugga(141, 86, 15, 3); P.rect(129, 80, 3, 7, F.mork[2]); P.rect(150, 80, 3, 7, F.mork[2]); rund(P, 127, 58, 28, 25, [F.gradde[0], F.petrol[1], F.petrol[4]]); P.rect(128, 79, 26, 3, F.petrol[3]); P.rect(130, 61, 22, 17, F.gradde[0]); P.rect(130, 77, 22, 1, F.gradde[2]); P.rect(130, 69, 22, 1, 0xe8604c); boll(P, 141, 69, 3, 3, [0xffb09a, 0xe8604c, 0xc23e3a, 0x8c2636]); P.rect(141, 69, 1, 1, F.gradde[0]); P.rect(138, 60, 6, 1, K); P.rect(138, 78, 6, 1, K); boll(P, 134, 65, 2, 2, F.guld); P.rect(146, 73, 3, 2, F.natt[1]);
      // klomaskinen
      P.skugga(34, 113, 12, 3); rund(P, 23, 74, 22, 39, [F.rosa[0], F.rosa[1], F.rosa[2]]); P.rect(23, 74, 22, 4, F.rosa[2]); P.rect(24, 74, 20, 1, F.rosa[1]); for(let i = 0; i < 5; i++) P.rect(25 + i * 4, 75, 2, 2, i & 1 ? F.guld[0] : F.gradde[0]);
      P.rect(25, 79, 18, 19, 0x9ad8e4); P.rect(25, 79, 18, 1, K); P.rect(25, 80, 1, 18, 0xe4fafc); P.linje(28, 88, 34, 82, 0xe4fafc); P.rect(34, 80, 1, 5, F.sten[3]); bm(P, 32, 85, ['.eEe.', 'e.E.E', 'e...E'], BP);
      for(const [x, y, r] of [[28, 95, F.guld], [33, 96, [0xc2e07a, 0x86c04a, 0x4c8a36]], [38, 95, F.sammet], [41, 97, F.lila], [30, 98, [F.rosa[0], F.rosa[1], F.rosa[2]]], [36, 98, F.petrol]]) boll(P, x, y, 2, 2, r); P.rect(23, 98, 22, 3, F.rosa[1]); P.rect(23, 98, 22, 1, F.rosa[0]); P.rect(26, 99, 1, 2, F.sten[3]); P.rect(25, 97, 3, 2, 0xe8604c); P.rect(30, 103, 9, 7, K); P.rect(31, 104, 7, 1, F.mork[1]);
    } else if(typ === 'kalas'){
      vaggLobby(P, 16, 0, 144);
      for(let i = 0; i < 144; i++) for(let j = 0; j < 15; j++){ const b = (i >> 3) & 1; P.px(16 + i, 4 + j, j === 0 ? F.rosa[2] : b ? F.rosa[0] : F.gradde[1]); if(b && (i & 7) === 3 && (j % 5) === 2) P.px(16 + i, 4 + j, F.rosa[1]); }
      for(let i = 0; i < 144; i++) P.px(16 + i, 5 + Math.round(Math.sin((i % 48) / 48 * Math.PI) * 3), F.mork[0]);
      for(let i = 0; i < 12; i++){ const x = 19 + i * 12, r = [F.sammet, F.guld, F.petrol, F.gron][i % 4], y = 6 + Math.round(Math.sin(((x - 14) % 48) / 48 * Math.PI) * 3); bm(P, x, y, ['ooccccC', '.occcC.', '.occcC.', '..ocC..', '...C...'], { o: r[0], c: r[1], C: r[2] }); }
      golvLobby(P, 16, 32, 144, rader * T, [[0xfff0e0, 0xffe2d0, 0xf8d2c0, 0xe0a898], [0xffd8cc, 0xf8beb4, 0xeeaea6, 0xcc8c88]]); skugg(0.2);
      for(let i = 0; i < 46; i++){ const x = 18 + (hash(i, 1, 71) * 140 | 0), y = 38 + (hash(i, 2, 71) * (H - 42) | 0), c = [0xe8604c, F.guld[1], F.petrol[1], 0x86c04a, 0xa874d0][i % 5]; P.px(x, y, c); if(i & 1) P.px(x + 1, y, c); }
      for(const [x, y, r] of [[25, 33, F.sammet], [33, 28, F.guld], [147, 33, F.petrol], [139, 28, F.lila]]){ P.linje(x, y + 14, x + (x < 88 ? 2 : -2), y + 34, F.sten[2]); boll(P, x, y + 7, 5, 6, r); P.px(x, y + 14, r[2]); P.rect(x - 3, y + 3, 2, 2, F.gradde[0]); }
      // långbordet med tårta, presenter och muggar
      P.skugga(88, 93, 47, 4); P.rect(45, 60, 86, 26, F.gradde[0]); P.rect(45, 76, 86, 1, F.gradde[2]); P.rect(45, 77, 86, 12, F.gradde[1]); P.rect(45, 60, 86, 1, 0xffffff); P.rect(130, 61, 1, 28, F.gradde[3]); for(let i = 0; i < 86; i++){ const u = i % 12, b = Math.round(Math.sin((u + .5) / 12 * Math.PI) * 4); P.rect(45 + i, 77, 1, 2 + b, F.rosa[1]); P.px(45 + i, 78 + b, F.rosa[2]); P.px(45 + i, 77, F.rosa[0]); P.px(45 + i, 88, F.gradde[3]); }
      cyl(P, 78, 60, 20, 9, [F.gradde[0], F.rosa[0], F.rosa[1], F.rosa[2]]); P.ellips(88, 60, 9, 2, F.gradde[0]); cyl(P, 82, 53, 12, 7, [0xffffff, F.gradde[0], F.gradde[2], F.gradde[3]]); P.ellips(88, 53, 5, 1, F.rosa[1]); for(let i = 0; i < 20; i += 3){ P.px(78 + i, 62, 0xe8604c); P.px(79 + i, 63, 0xe8604c); } P.rect(77, 69, 22, 1, F.sten[1]);
      for(const [x, c] of [[84, F.petrol[1]], [88, F.guld[1]], [92, F.petrol[1]]]){ P.rect(x, 48, 1, 4, c); P.px(x, 47, F.guld[0]); P.px(x, 46, 0xff9a50); }
      for(const [x, r, b] of [[52, F.petrol, F.gradde], [63, F.guld, F.sammet], [105, F.sammet, F.guld], [117, F.lila, F.gradde]]){ rund(P, x, 64, 9, 9, [r[0], r[1], r[3] ?? r[2]]); P.rect(x, 66, 9, 1, r[2]); P.rect(x + 4, 64, 2, 9, b[0]); P.px(x + 5, 70, b[2]); bm(P, x + 2, 61, ['bb.bb', 'b.b.b', '.bbb.'], { b: b[1] }); }
      for(const x of [49, 72, 101, 126]){ P.rect(x, 71, 4, 5, 0xe8604c); P.rect(x, 71, 4, 1, F.gradde[0]); P.rect(x + 1, 72, 1, 4, 0xffb09a); P.px(x + 2, 69, F.gradde[0]); P.px(x + 2, 70, F.petrol[1]); }
    } else if(typ === 'vip'){
      vaggSal(P, 16, 0, 144, [F.guld[0], F.guld[1], F.guld[2], F.guld[3], F.guld[4]]); mattaSal(P, 16, 32, 144, rader * T, 3); skugg(0.32);
      // bardisken med hyllan bakom
      P.rect(86, 13, 68, 18, F.tra[4]); P.rect(87, 14, 66, 16, 0x2c2030); P.rect(86, 12, 68, 2, F.guld[2]); P.rect(86, 12, 68, 1, F.guld[0]); P.rect(87, 22, 66, 1, F.guld[3]); for(let i = 0; i < 13; i++){ const x = 89 + i * 5, r = [F.gron, F.guld, F.sammet, F.petrol, F.lila][i % 5]; P.rect(x, 17, 3, 5, r[1]); P.px(x, 17, r[0]); P.px(x + 1, 15, r[2]); P.px(x + 1, 16, r[2]); if(i & 1){ P.rect(x, 26, 3, 3, F.gradde[1]); P.px(x + 1, 29, F.gradde[3]); } else { P.rect(x, 25, 2, 5, r[2]); P.px(x, 24, r[1]); } }
      P.skugga(120, 66, 36, 3); P.rect(87, 44, 66, 21, F.tra[2]); P.rect(87, 44, 66, 2, F.tra[3]); for(let i = 0; i < 6; i++){ lada(P, 89 + i * 11, 47, 9, 14, [F.tra[3], F.tra[1], F.tra[0]]); P.rect(91 + i * 11, 49, 5, 10, F.tra[2]); P.px(93 + i * 11, 53, F.guld[1]); } P.rect(87, 62, 66, 1, F.guld[2]); P.rect(87, 64, 66, 1, F.tra[4]);
      P.rect(85, 39, 70, 5, F.gradde[1]); P.rect(85, 39, 70, 1, 0xffffff); P.rect(85, 43, 70, 1, F.gradde[3]); for(const x of [95, 118, 141]){ P.px(x, 41, F.gradde[3]); P.px(x + 1, 42, F.gradde[3]); }
      for(const [x, r] of [[92, F.sammet], [112, F.petrol], [146, F.guld]]){ bm(P, x, 33, ['ccccc', '.ccc.', '..w..', '..w..', '.www.'], { c: r[1], w: F.gradde[2] }); }
      soffa(P, 22, 44, 46, F.petrol); soffa(P, 22, 86, 46, F.petrol);
      P.skugga(45, 81, 11, 3); P.rect(44, 73, 3, 7, F.guld[3]); P.ellips(45, 72, 10, 4, F.guld[3]); P.ellips(45, 71, 10, 4, F.guld[1]); P.ellips(44, 70, 7, 2, F.guld[0]); bm(P, 40, 65, ['ww..r', 'w...r', 'w..rr'], { w: F.gradde[0], r: 0xe8604c }); P.rect(47, 68, 3, 2, F.gradde[0]);
      for(const [x, y] of [[148, 74]]){ P.skugga(x + 4, y + 32, 6, 2); cyl(P, x, y + 23, 9, 9, F.guld); P.rect(x - 1, y + 22, 11, 2, F.guld[1]); P.rect(x + 4, y + 11, 2, 11, F.tra[2]); bm(P, x - 3, y, ['....mm..mm....', '..mmnnmmnnm...', '.mnnNnnnNnnm..', 'mnN.nnnnn.NnN.', 'nN.mnnMnnm.NN.', 'N.mnnMbMnnm.N.', '..nnM.b.MnN...', '..nM..b..MN...', '..N...B...N...'], BP); }
      // ljuskronans sken på mattan
      P.ellips(108, 92, 24, 11, 0xfff0a0, 0.09); P.ellips(108, 92, 15, 6, 0xfff0a0, 0.1);
      bm(P, 97, 82, ['...........yY..........', '..........yYgG.........', '..w...w....gG...w...w..', '..y...y.yYYggG..y...y..', '.yYg.yYgYggggGyYg..yYg.', '..gYYgGggYyygGgGgYYgG..', '...gGGgcgcgcgcgcgGGG...', '....c.c.c.c.c.c.c.c....', '.....c.c.w.c.w.c.c.....', '........c.c.c.c........', '..........w.w..........'], { ...BP, c: 0xe4fafc });
    } else if(typ === 'tak'){
      // drive-in på taket: kvällshimmel i band, stadens siluett och asfalt med parkeringsrutor
      [0x1c1834, 0x2c2a54, 0x44447c, 0x7a5a94].forEach((c, i) => P.rect(16, i * 8, 144, 8, c)); for(let i = 0; i < 44; i++){ const x = 16 + (hash(i, 3, 7) * 144 | 0), y = hash(i, 5, 9) * 18 | 0; P.px(x, y, hash(i, 1, 1) > 0.7 ? F.guld[0] : F.gradde[1]); }
      for(let i = 0; i < 13; i++){ const h = 9 + (hash(i, 2, 4) * 14 | 0), x = 16 + i * 11, w = 11; P.rect(x, 32 - h, w, h, i & 1 ? 0x241e40 : 0x1a1630); P.rect(x, 32 - h, 1, h, 0x3a3460); for(let a = 0; a < 3; a++) for(let b = 0; b < (h - 4) >> 2; b++) if(hash(i * 5 + a, b, 8) > 0.45) P.px(x + 3 + a * 3, 32 - h + 3 + b * 4, F.guld[hash(a, b, i) > 0.5 ? 1 : 2]); }
      boll(P, 28, 8, 5, 5, [F.gradde[0], F.gradde[1], F.gradde[2], F.gradde[3]]); P.px(27, 7, F.gradde[2]); P.px(30, 10, F.gradde[3]);
      for(let y = 32; y < H; y++) for(let x = 16; x < 160; x++){ const q = hash(x, y, 6), p = hash(x >> 3, y >> 2, 5); P.px(x, y, q > 0.985 ? 0x6e6680 : q < 0.02 ? 0x342e44 : p > 0.8 ? 0x4e4860 : 0x484258); }
      P.rect(16, 32, 144, 4, F.tegel[1]); P.rect(16, 32, 144, 1, F.tegel[0]); P.rect(16, 35, 144, 1, F.tegel[3]); for(let x = 20; x < 160; x += 8) P.px(x, 34, F.tegel[2]); P.rect(16, 36, 144, 2, 0x2a1420, 0.3);
      for(let i = 0; i <= 4; i++) for(const y of [68, 103]){ P.rect(28 + i * 30, y, 1, 28, F.gradde[2]); P.rect(29 + i * 30, y, 1, 28, 0x342e44); }
      // duken på sin ställning
      for(const x of [54, 118]){ P.rect(x, 34, 4, 15, F.mork[1]); P.rect(x, 34, 1, 15, F.mork[0]); P.linje(x + 2, 48, x - 5, 52, F.mork[1]); P.linje(x + 2, 48, x + 8, 52, F.mork[1]); }
      P.rect(42, 3, 92, 34, K); P.rect(43, 4, 90, 32, F.mork[1]); P.rect(43, 4, 90, 1, F.mork[0]); P.rect(46, 7, 84, 26, F.petrol[1]); P.rect(46, 7, 84, 9, F.petrol[0]); boll(P, 108, 15, 5, 5, [F.gradde[0], F.guld[0], F.guld[1]]); for(let x = 46; x < 130; x++) for(const [cx, br, hj, a, b] of [[62, 26, 9, 2, 3], [102, 34, 7, 0, 1]]){ const h = Math.round(Math.cos(Math.max(-1, Math.min(1, (x - cx) / br)) * Math.PI / 2) * hj); if(h > 0){ P.rect(x, 33 - h, 1, h, F.gron[b]); P.px(x, 33 - h, F.gron[a]); } } for(const x of [52, 58, 71, 92, 106, 119]) bm(P, x, 27, ['.n.', 'nNN', '.B.'], BP); for(const [x, y] of [[50, 9], [80, 11]]){ P.rect(x + 2, y, 5, 1, F.gradde[0]); P.rect(x, y + 1, 10, 1, F.gradde[0]); } P.rect(46, 33, 84, 3, F.mork[1]); P.rect(46, 36, 84, 1, K); bm(P, 74, 17, ['...w....', '..www...', '.wwwww..', '...B....', 'bbbbbbbb', '.bBBBBb.'], BP); P.rect(43, 35, 90, 1, K);
      for(let i = 0; i < 16; i++) P.px(45 + i * 6, 5, i & 1 ? F.guld[0] : F.guld[2]);
      P.rect(44, 38, 88, 10, 0xa4dcd8, 0.1); P.rect(36, 48, 104, 10, 0xa4dcd8, 0.05);
      const gr = [F.gradde[0], F.gradde[1], F.gradde[2], F.gradde[3]];
      bil(P, 32, 69, F.sammet); bil(P, 62, 69, F.petrol); bil(P, 92, 69, F.guld); bil(P, 122, 69, gr); bil(P, 32, 104, F.lila); bil(P, 92, 104, F.gron); bil(P, 122, 104, F.sammet);
      // popcornkiosken
      P.skugga(74, 128, 14, 3); rund(P, 62, 108, 25, 20, [F.sammet[0], F.sammet[1], F.sammet[3]]); for(let i = 0; i < 25; i += 6) P.rect(63 + i, 116, 3, 11, F.gradde[1]); P.rect(64, 108, 21, 7, F.guld[0]); P.rect(64, 108, 21, 1, F.tra[4]); popcorn(P, 66, 110, 0); popcorn(P, 73, 110, 1); popcorn(P, 79, 110, 2); P.rect(61, 115, 27, 2, F.tra[1]); P.rect(61, 115, 27, 1, F.tra[0]);
      for(let i = 0; i < 28; i++){ const b = (i >> 2) & 1, d = (i & 3) === 0 || (i & 3) === 3 ? 6 : 7; P.rect(60 + i, 101, 1, d, b ? F.sammet[1] : F.gradde[0]); P.px(60 + i, 101 + d, b ? F.sammet[3] : F.gradde[3]); P.px(60 + i, 101, b ? F.sammet[0] : 0xffffff); }
    }
    if(typ !== 'tak') valv(P, 160, 0); else { [0x1c1834, 0x2c2a54, 0x44447c].forEach((c, i) => P.rect(160, i * 6, 16, 6, c)); korridor(P, 160, 20, 12); P.rect(160, 17, 16, 3, F.guld[2]); P.rect(160, 17, 16, 1, F.guld[0]); P.rect(160, 19, 16, 1, F.guld[4]); }
    krok.rum?.(P, typ); return P.canvas();
  });
}
// ---------- gatan ----------
// husväggens topp med dörröppning, trottoar, gräsremsa och asfalt. matta = röda mattan (nivå 10 eller köpet)
export function gata(dorrX, matta){
  return minns('gata:' + dorrX + ':' + (matta | 0) + krok.nyckel(), () => {
    const H = 72, P = Pix(192, H), dx = dorrX * T, st = F.sten, gr = F.gron;
    for(let y = 0; y < 8; y++) for(let x = 0; x < 192; x++){ const rad = y >> 2, ix = (x + (rad & 1) * 4) & 7, iy = y & 3, v = hash((x + (rad & 1) * 4) >> 3, rad, 43); P.px(x, y, y === 0 ? F.gradde[1] : y === 1 ? F.gradde[3] : iy === 3 || ix === 7 ? TG[3] : v < 0.25 ? TG[2] : ix === 0 ? TG[0] : TG[1]); }
    golvLobby(P, dx - 2, 0, 20, 8); P.rect(dx - 5, 0, 3, 8, F.guld[2]); P.rect(dx - 5, 0, 1, 8, F.guld[0]); P.rect(dx - 3, 0, 1, 8, F.guld[4]); P.rect(dx + 18, 0, 3, 8, F.guld[2]); P.rect(dx + 18, 0, 1, 8, F.guld[1]); P.rect(dx + 20, 0, 1, 8, F.guld[4]);
    // trottoaren: stora ljusa plattor i förband
    const sl = [mix(st[0], st[1], 0.35), mix(st[0], st[1], 0.55), mix(st[0], st[1], 0.2)];
    for(let y = 8; y < 36; y++) for(let x = 0; x < 192; x++){ const u = y - 8, ry = u / 9 | 0, iy = u % 9, ox = (ry & 1) * 9, rx = (x + ox) / 18 | 0, ix = (x + ox) % 18, v = hash(rx, ry, 3), q = hash(x, y, 7);
      P.px(x, y, ix === 17 || iy === 8 ? (hash(x, y, 9) > 0.96 ? gr[3] : st[2]) : ix === 0 || iy === 0 ? st[0] : ix === 16 || iy === 7 ? st[1] : v < 0.16 && ix === iy + 4 && iy > 1 ? st[2] : q > 0.985 ? st[1] : sl[v * 3 | 0]); }
    P.rect(0, 8, 192, 2, 0x2a1420, 0.28); P.rect(0, 10, 192, 2, 0x2a1420, 0.12);
    // gräsremsan med tuvor, buskar och blommor
    P.rect(0, 36, 192, 1, st[3]);
    for(let y = 37; y < 43; y++) for(let x = 0; x < 192; x++) P.px(x, y, y === 37 ? gr[2] : gr[1]);
    for(let i = 0; i < 40; i++){ const x = hash(i, 1, 17) * 188 | 0, y = 39 + (hash(i, 2, 17) * 3 | 0); P.px(x, y, gr[0]); P.px(x + 1, y - 1, gr[0]); P.px(x + 2, y, gr[0]); P.px(x + 1, y, gr[3]); }
    for(let i = 0; i < 12; i++){ const x = 4 + (hash(i, 1, 19) * 184 | 0), y = 39 + (i % 3), c = [F.gradde[0], F.guld[1], F.rosa[1]][i % 3]; P.px(x, y - 1, c); P.px(x - 1, y, c); P.px(x + 1, y, c); P.px(x, y, F.guld[2]); P.px(x, y + 1, gr[3]); }
    for(const x of [13, 53, 137, 177]){ P.skugga(x, 42, 8, 1, 0.24); boll(P, x + 3, 37, 5, 4, [gr[1], gr[2], gr[3], gr[4]]); boll(P, x - 2, 36, 6, 5, [gr[0], gr[1], gr[2], gr[3]]); for(const [a, b] of [[-4, -3], [1, -1], [-2, 2], [5, 0]]){ P.px(x + a, 36 + b, F.rosa[1]); P.px(x + a + 1, 36 + b, F.rosa[0]); } }
    // kantstenen
    P.rect(0, 43, 192, 2, st[0]); P.rect(0, 45, 192, 1, st[1]); P.rect(0, 46, 192, 1, st[3]); for(let x = 15; x < 192; x += 16){ P.rect(x, 43, 1, 3, st[2]); P.px(x + 1, 43, F.gradde[0]); }
    // asfalten med mittlinje, brunnslock och galler
    for(let y = 47; y < H; y++) for(let x = 0; x < 192; x++){ const q = hash(x, y, 12), p = hash(x >> 4, y >> 2, 11); P.px(x, y, q > 0.988 ? 0x6a6470 : q < 0.014 ? 0x3a3440 : p > 0.82 ? 0x524c57 : 0x4a444e); }
    P.rect(0, 47, 192, 2, 0x3a3440);
    for(let x = 6; x < 192; x += 32){ P.rect(x, 59, 16, 2, F.gradde[1]); P.rect(x, 61, 16, 1, 0x3a3440); P.px(x + 11, 60, 0x5a5460); }
    P.ellips(150, 54, 7, 3, 0x2e2832); P.ellips(150, 53, 6, 3, 0x6a6470); P.ellips(150, 53, 5, 2, 0x5a5460); for(let i = -4; i <= 4; i += 2) P.px(150 + i, 53, 0x3a3440); P.px(148, 52, 0x3a3440); P.px(152, 54, 0x3a3440);
    P.rect(25, 48, 12, 4, 0x2e2832); for(let i = 0; i < 5; i++) P.rect(26 + i * 2, 48, 1, 4, 0x6a6470);
    // mattan från dörren ut till gatan
    const ma = matta ? F.sammet : F.petrol;
    P.rect(dx - 2, 8, 20, 38, ma[2]); P.rect(dx - 2, 8, 1, 38, F.guld[1]); P.rect(dx - 1, 8, 1, 38, ma[4]); P.rect(dx, 8, 1, 38, ma[1]); P.rect(dx + 17, 8, 1, 38, F.guld[3]); P.rect(dx + 16, 8, 1, 38, ma[4]); P.rect(dx + 15, 8, 1, 38, ma[3]);
    for(let y = 13; y < 42; y += 10) bm(P, dx + 4, y, ['...oo...', '..oYYo..', '.oYggGo.', '.oYgGHo.', '..oGHo..', '...oo...'], { ...BP, o: ma[3] });
    P.rect(dx - 2, 8, 20, 3, 0x2a1420, 0.25); P.rect(dx - 2, 45, 20, 1, F.guld[3]); P.rect(dx - 2, 46, 20, 1, ma[4]);
    if(matta) for(const x of [dx - 9, dx + 20]){ for(let y = 17; y < 36; y++){ const b = y < 26 ? (y - 17) >> 3 : (35 - y) >> 3; P.rect(x + 2 - b, y, 2, 1, F.sammet[1]); P.px(x + 3 - b, y, F.sammet[3]); } for(const y of [14, 34]){ P.skugga(x + 3, y + 10, 4, 1); P.rect(x + 2, y + 2, 2, 8, F.guld[2]); P.rect(x + 2, y + 2, 1, 8, F.guld[0]); boll(P, x + 2, y, 2, 1, F.guld); P.rect(x, y + 9, 6, 2, F.guld[3]); P.rect(x, y + 9, 6, 1, F.guld[1]); } }
    // buxbomsklot i krukor vid entrén
    for(const x of [dx - 31, dx + 34]){ P.skugga(x + 6, 24, 7, 2); cyl(P, x + 1, 15, 10, 9, PAL.tak); P.rect(x, 14, 12, 2, PAL.tak[0]); P.rect(x, 16, 12, 1, PAL.tak[3]); P.rect(x + 1, 20, 10, 1, F.guld[2]); P.rect(x + 5, 11, 2, 3, F.tra[3]); boll(P, x + 5, 6, 6, 6, [gr[0], gr[1], gr[2], gr[3]]); for(const [a, b] of [[2, 4], [7, 3], [4, 9], [9, 8], [6, 6]]){ P.px(x + a, b, gr[3]); P.px(x + a - 1, b - 1, gr[0]); } P.px(x + 8, 5, F.rosa[1]); P.px(x + 3, 7, F.rosa[0]); P.px(x + 6, 11, F.rosa[1]); }
    krok.gata?.(P, dx); return P.canvas();
  });
}
// entrétaket (ritas över folk som går in): randig markis med uddar och en lamprad som blinkar
export function entretak(fas){
  return minns('entre:' + (fas & 1) + krok.nyckel(), () => { const P = Pix(64, 14);
    for(let i = 0; i < 62; i++){ const b = ((i + 1) >> 2) & 1, u = (i + 1) & 3, r = b ? [F.sammet[1], F.sammet[3]] : [F.gradde[1], F.gradde[3]]; P.rect(1 + i, 1, 1, u === 0 || u === 3 ? 7 : 8, r[0]); P.px(1 + i, u === 0 || u === 3 ? 7 : 8, r[1]); }
    P.rect(1, 1, 62, 1, F.gradde[0]);
    P.rect(1, 9, 62, 4, F.mork[2]); P.rect(1, 9, 62, 1, F.guld[1]); P.rect(1, 12, 62, 1, F.guld[3]); for(let i = 0; i < 12; i++){ const pa = (i + fas) & 1; P.rect(3 + i * 5, 10, 2, 2, pa ? F.guld[0] : F.guld[4]); if(pa) P.px(3 + i * 5, 10, F.gradde[0]); }
    krok.entre?.(P); P.kontur(); return P.canvas(); });
}

// ---------- stolar ----------
// en rad med sex sammetsstolar sedda bakifrån: rundad rygg med tre stoppade fält, guldlist och nummerbricka
export function stolsrad(guld, fas = 2){
  return minns('rad:' + (guld | 0) + fas, () => { const P = Pix(98, 16), r = F.sammet, t = [11, 7, 2][fas], a = guld ? F.guld : F.tra;
    for(let i = 0; i < 6; i++){ const x = 1 + i * 16, h = 15 - t;
      for(let u = 0; u < 12; u++){ const in0 = u === 0 || u === 11 ? 2 : u === 1 || u === 10 ? 1 : 0, c = u < 1 ? 1 : u < 3 ? 0 : u === 4 ? 3 : u < 8 ? 1 : u === 8 ? 3 : u < 10 ? 1 : u < 11 ? 2 : 3; if(h > in0) P.rect(x + 2 + u, t + in0, 1, h - in0, r[fas === 2 ? c : Math.min(3, c + 1)]); if(u === 5 && fas === 2) P.rect(x + 2 + u, t + 1, 1, h - 1, r[0]); if(u === 9 && fas === 2) P.rect(x + 2 + u, t + 1, 1, h - 1, r[1]); }
      P.rect(x + 4, t, 8, 1, guld ? F.guld[0] : r[0]); P.px(x + 3, t + 1, guld ? F.guld[1] : r[0]); P.px(x + 12, t + 1, guld ? F.guld[2] : r[1]);
      P.rect(x + 2, 13, 12, 1, r[3]); P.rect(x + 2, 14, 12, 1, r[4]);
      if(fas === 2){ P.rect(x + 7, 4, 2, 2, F.guld[1]); P.px(x + 8, 5, F.guld[3]); }
      P.rect(x - (i ? 1 : 0), 8, i ? 4 : 3, 2, a[1]); P.rect(x - (i ? 1 : 0), 8, i ? 4 : 3, 1, a[0]); P.rect(x, 10, 2, 5, a[2]); P.px(x + 1, 10, a[4] ?? a[3]); P.rect(x, 14, 2, 1, a[4]);
      if(i === 5){ P.rect(x + 13, 8, 3, 2, a[1]); P.rect(x + 13, 8, 3, 1, a[0]); P.rect(x + 14, 10, 2, 5, a[3]); P.rect(x + 14, 14, 2, 1, a[4]); } }
    P.kontur(); return P.canvas(); });
}
// en tom plats där nästa rad kan byggas (streckad ram direkt på mattan)
export function radTom(){ return minns('radtom', () => { const P = Pix(96, 16); P.rect(1, 3, 94, 12, 0x2a1420, 0.18); for(let i = 0; i < 96; i += 6){ P.rect(i, 2, 4, 1, F.guld[2]); P.rect(i, 15, 4, 1, F.guld[3]); } for(let j = 2; j < 15; j += 6){ P.rect(0, j, 1, 4, F.guld[2]); P.rect(95, j, 1, 4, F.guld[3]); } for(let i = 0; i < 6; i++){ const x = 7 + i * 16; P.rect(x, 6, 3, 1, F.guld[3], 0.6); P.rect(x + 1, 5, 1, 3, F.guld[3], 0.6); } return P.canvas(); }); }
