// Idle Cinema – ritverktygen: paletten, penslarna och cachen som all grafik i spelet använder (omritningen 2026-12-22).
// 1 bildpunkt = 2×2 skärmpixlar överallt, ljus uppifrån vänster, ramper med 4–5 toner, sel-out-kontur (aldrig svart),
// varma skuggor och gräddvitt i stället för vitt. Inga bildfiler.
const A = window.ARK, { Pix, PAL, mix, mul, hash } = A;
export { Pix, PAL, mix, mul, hash };
export const T = 16;                                   // en ruta i bildpunkter
export const F = {
  sammet: [0xf08a6a, 0xcf4e40, 0xa43434, 0x762430, 0x4a1626],
  gradde: [0xfff8ec, 0xfff1d6, 0xecd9b0, 0xcdb688, 0x9c8458],
  guld:   [0xfff0a0, 0xfad05c, 0xe8a83c, 0xb87a28, 0x80501e],
  petrol: [0xa4dcd8, 0x62b0b8, 0x3c8a9c, 0x28647a, 0x1a4258],
  mork:   [0x7a5458, 0x523840, 0x3c2630, 0x2a1c1e],
  natt:   [0x6a6aa8, 0x44447c, 0x2c2a54, 0x1c1834],
  rosa:   [0xffd0c8, 0xf8a0a4, 0xd4687e],
  tegel:  [0xd08a68, 0xac6450, 0x8a4a44, 0x643338],
  gron:   PAL.gras, tra: PAL.tra, sten: PAL.sten, lila: PAL.lila, bla: PAL.bla,
};
export const K = F.mork[3];
const CACHE = new Map();
export const minns = (k, f) => { let c = CACHE.get(k); if(!c){ c = f(); CACHE.set(k, c); } return c; };
// s6: stad.js färgar om gatan, rummens ytterväggar, lobbyns tapet och entrétaket i varje ny stad.
// krok.nyckel() ingår i cachenycklarna, så varje stad får egna bilder.
export const krok = { nyckel: () => '', gata: null, rum: null, entre: null };

// ---------- penslar ----------
const ton = (r, i) => r[Math.max(0, Math.min(r.length - 1, i))];
export const ljusa = (c, t = 0.3) => mix(c, 0xfff8ec, t);
export const morka = (c, t = 0.3) => mix(c, 0x2a1420, t);
export const ramp = (c) => [ljusa(c, 0.45), c, morka(c, 0.28), morka(c, 0.55)];     // en ramp ur en enda färg
// en låda med ljus över- och vänsterkant och mörk under- och högerkant (ramp: ljus, bas, skugga)
export function lada(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y, 1, h, r[2]); }
// en låda med rundade hörn
export function rund(P, x, y, w, h, r){ P.rect(x + 1, y, w - 2, h, r[1]); P.rect(x, y + 1, w, h - 2, r[1]); P.rect(x + 1, y, w - 2, 1, r[0]); P.rect(x, y + 1, 1, h - 2, r[0]); P.px(x + 1, y + 1, r[0]); P.rect(x + 1, y + h - 1, w - 2, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 2, r[2]); P.px(x + w - 2, y + h - 2, r[2]); }
// en rund form: fyra toner efter hur ytan är vänd mot ljuset
export function boll(P, cx, cy, rx, ry, r){ for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){ const d = (x * x) / (rx * rx + .5) + (y * y) / (ry * ry + .5); if(d > 1) continue;
  const l = -(x / (rx + .5)) * 0.62 - (y / (ry + .5)) * 0.78; P.px(cx + x, cy + y, ton(r, l > 0.52 ? 0 : l > -0.12 ? 1 : l > -0.62 ? 2 : 3)); } }
// en stående cylinder: ljus strimma till vänster, mörk höger sida
export function cyl(P, x, y, w, h, r){ for(let i = 0; i < w; i++){ const u = (i + .5) / w; P.rect(x + i, y, 1, h, ton(r, u < 0.14 ? 1 : u < 0.36 ? 0 : u < 0.64 ? 1 : u < 0.86 ? 2 : 3)); } }
// en bild ur textrader: varje tecken slås upp i pal, '.' är tomt
export function bm(P, x, y, rader, pal){ for(let j = 0; j < rader.length; j++){ const r = rader[j]; for(let i = 0; i < r.length; i++){ const c = pal[r[i]]; if(c != null) P.px(x + i, y + j, c); } } }
export const BP = { k: F.mork[2], K, d: F.mork[1], D: F.mork[0], w: F.gradde[0], W: F.gradde[2], x: F.gradde[3], X: F.gradde[4], g: F.guld[2], y: F.guld[0], Y: F.guld[1], G: F.guld[3], H: F.guld[4],
  r: F.sammet[1], q: F.sammet[2], R: F.sammet[3], o: F.sammet[0], Q: F.sammet[4], t: F.petrol[1], a: F.petrol[2], T: F.petrol[3], c: F.petrol[0], A: F.petrol[4], b: F.tra[2], B: F.tra[4], l: F.tra[0], L: F.tra[1],
  e: F.sten[1], i: F.sten[0], I: F.sten[2], E: F.sten[3], p: F.rosa[1], P: F.rosa[2], O: F.rosa[0], n: F.gron[1], N: F.gron[3], m: F.gron[0], M: F.gron[2], v: F.lila[1], V: F.lila[2], u: F.bla[1], U: F.bla[2], s: 0xf4c098, S: 0xd8986e };
export const krans = (P, cx, y, r) => { bm(P, cx - 2, y, ['..y..', '.yYg.', 'yYggG', '.gGg.', '.G.G.'], BP); };
// popcornen: tre olika flagor (6×5) som läggs i högar
const FLAGA = [['.ww.w.', 'wwYwww', 'wYwwwx', '.wwYx.', '..xx..'], ['..ww..', '.wwwww', 'wwYYwx', 'xwwwx.', '.x.x..'], ['.w.ww.', 'wwwwYw', 'wYwwwx', '.xwwx.', '...x..']];
export const popcorn = (P, x, y, n = 0) => bm(P, x, y, FLAGA[n % 3], { w: F.gradde[0], Y: F.guld[1], x: 0xf0cc80 });
