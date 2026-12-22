// Idle Cinema – sakerna i lobbyn, kön och bänkarna, och effekterna.
import { Pix, PAL, F, K, T, minns, mix, hash, lada, rund, boll, cyl, bm, BP, ljusa, morka, popcorn } from './rita.js';
const W4 = F.gradde, ben2 = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[2]); P.rect(x, y, 1, h, r[0]); P.rect(x + w - 1, y, 1, h, r[3]); };
const KRUKA = (P, x, y, w, h, r) => { cyl(P, x + 1, y + 2, w - 2, h - 2, r); P.rect(x, y, w, 3, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y + 2, w, 1, r[3]); };
const STJ = ['.....yy.....', '.....yY.....', '....yyYg....', '....yYYg....', 'yyyyyYYggggG', '.yYYYYYgggG.', '..yYYYgggG..', '...yYYggg...', '..yYYYgggG..', '..yYYgGggG..', '.yYYG..GgGG.', '.gG......GH.'];
const MARKIS = (P, x, y, w, h, a, b) => { for(let i = 0; i < w; i++){ const f = ((i / 4) | 0) & 1, r = f ? a : b, u = i & 3, l = u === 0 || u === 3 ? h - 1 : h; P.rect(x + i, y, 1, l, r[1]); P.px(x + i, y, r[0]); P.px(x + i, y + l - 1, r[2]); } };
const RV = [W4[0], W4[1], W4[3]], RR = [F.sammet[0], F.sammet[1], F.sammet[3]];

// → { c, oy } där oy är hur många bildpunkter bilden sticker upp ovanför sin översta ruta
const SAKRIT = {
  kassa(P, n, v){ // 32×42: biljettlucka med markis, guldpelare och en biljett som skylt
    const g = F.guld, s = F.sammet; P.skugga(16, 39, 16, 2);
    // disken
    P.rect(1, 27, 30, 13, s[2]); P.rect(1, 27, 1, 13, s[1]); P.rect(30, 27, 1, 13, s[4]); for(let i = 0; i < 4; i++){ const x = 3 + i * 7; P.rect(x, 29, 5, 9, s[1]); P.rect(x, 29, 5, 1, s[3]); P.rect(x, 29, 1, 9, s[3]); P.rect(x + 4, 30, 1, 8, s[0]); P.rect(x, 37, 5, 1, s[0]); bm(P, x + 1, 32, ['.y.', 'yYg', '.g.'], BP); }
    P.rect(1, 39, 30, 1, s[4]); P.rect(0, 23, 32, 4, F.tra[1]); P.rect(0, 23, 32, 1, F.tra[0]); P.rect(0, 25, 32, 1, g[1]); P.rect(0, 26, 32, 1, F.tra[4]);
    // luckan
    P.rect(4, 10, 24, 13, 0x4a2c38); P.rect(4, 10, 24, 3, 0x342030); P.rect(6, 13, 20, 10, 0x6a3e40); P.rect(24, 13, 2, 9, F.tra[2]); P.px(24, 15, g[1]); P.px(25, 17, F.petrol[1]); P.px(24, 19, g[1]); P.rect(7, 14, 3, 5, W4[1]); P.rect(7, 15, 3, 1, s[1]); P.rect(7, 17, 2, 1, F.petrol[1]);
    if(v){ const h = PAL.hud[1]; P.rect(12, 14, 8, 6, h[0]); P.rect(19, 15, 1, 5, h[1]); P.rect(12, 12, 8, 3, 0x9a5a38); P.rect(12, 12, 5, 1, 0xc88858); P.rect(12, 15, 1, 3, 0x9a5a38); P.rect(19, 15, 1, 3, 0x6e3c28); P.rect(14, 16, 1, 2, K); P.rect(17, 16, 1, 2, K); P.px(13, 18, F.rosa[1]); P.px(18, 18, F.rosa[1]); P.rect(11, 20, 10, 3, s[1]); P.rect(11, 20, 10, 1, s[0]); P.rect(15, 20, 2, 3, W4[0]); P.px(15, 20, K); P.px(16, 20, K); P.rect(12, 11, 8, 2, s[1]); P.rect(12, 11, 8, 1, s[0]); P.rect(12, 13, 8, 1, g[1]); }
    else { P.rect(13, 18, 6, 4, W4[1]); P.rect(13, 18, 6, 1, W4[0]); P.rect(14, 20, 4, 1, W4[3]); }
    P.linje(6, 20, 12, 13, 0xffffff, 1); for(let i = 0; i < 7; i++){ P.px(6 + i, 20 - i, mix(P.get(6 + i, 21 - i) < 0 ? 0x6a3e40 : P.get(6 + i, 21 - i), 0xffffff, 0.35)); P.px(8 + i, 21 - i, mix(P.get(8 + i, 21 - i), 0xffffff, 0.2)); }
    for(const x of [1, 27]){ cyl(P, x, 9, 4, 14, g); P.rect(x - (x > 2 ? 0 : 1), 21, 5, 2, g[1]); P.rect(x, 9, 4, 1, g[4]); }
    // kvitto och en liten klocka på disken
    P.rect(21, 20, 5, 3, W4[0]); P.rect(21, 22, 5, 1, W4[3]); P.rect(6, 21, 4, 2, g[1]); P.rect(7, 20, 2, 1, g[0]); P.px(9, 22, g[3]);
    MARKIS(P, 0, 4, 32, 7, RR, RV); if(n > 4) P.rect(0, 4, 32, 1, g[0]);
    // skylten: en guldbiljett
    P.rect(8, 0, 16, 8, K); P.rect(9, 0, 14, 8, g[1]); P.rect(9, 0, 14, 1, g[0]); P.rect(9, 7, 14, 1, g[3]); P.px(9, 3, K); P.px(22, 3, K); P.px(9, 4, K); P.px(22, 4, K); P.rect(12, 1, 1, 1, g[3]); P.rect(12, 3, 1, 1, g[3]); P.rect(12, 5, 1, 1, g[3]); bm(P, 14, 1, ['..r..', '.rrq.', 'rrrqq', '.rqq.', '.q.q.'], BP);
    if(n > 1){ P.px(3, 3, g[0]); P.px(28, 3, g[0]); P.rect(3, 4, 1, 1, g[3]); P.rect(28, 4, 1, 1, g[3]); } if(n > 2) for(const x of [5, 26]){ P.px(x, 2, g[0]); P.px(x, 3, g[2]); } if(n > 3) for(let i = 2; i < 31; i += 4) P.px(i, 24, g[0]); },
  popcorn(P, n, v){ // 16×38, en gammaldags popcornvagn. v: 0/1 poppar, 2 trasig, +10 guld
    const guld = v >= 10, tras = (v % 10) === 2, fas = v % 10, b = guld ? F.guld : F.sammet, g = F.guld; P.skugga(8, 35, 8, 2);
    // hjulen och vagnen
    P.rect(1, 21, 14, 12, b[2]); P.rect(1, 21, 14, 1, b[0]); P.rect(1, 21, 1, 12, b[1]); P.rect(14, 21, 1, 12, b[4]); P.rect(3, 23, 10, 6, b[1]); P.rect(3, 23, 10, 1, b[3]); P.rect(3, 23, 1, 6, b[3]); P.rect(3, 28, 10, 1, b[0]); bm(P, 6, 24, guld ? ['.rr.', 'rrqq', '.qq.', 'q..q'] : ['.yy.', 'yYgg', '.gg.', 'g..g'], BP); P.rect(1, 32, 14, 1, b[4]);
    for(const x of [4, 11]){ P.ellips(x, 33, 3, 3, K); P.ellips(x, 33, 2, 2, g[2]); P.px(x, 33, K); P.px(x - 1, 32, g[0]); P.px(x, 31, g[1]); P.px(x + 1, 34, g[3]); }
    P.rect(0, 19, 16, 2, g[1]); P.rect(0, 19, 16, 1, g[0]); P.rect(0, 20, 16, 1, g[3]);
    // glasskåpet
    P.rect(1, 7, 14, 12, tras ? 0x8c9490 : 0xb8e4e4); P.rect(2, 8, 12, 11, tras ? 0xa4aca6 : 0xe0f6f0);
    if(tras){ P.rect(2, 16, 12, 3, 0x8c7a5a); P.px(5, 15, W4[2]); P.px(10, 15, g[3]); P.linje(4, 8, 8, 13, 0x5c645e); P.linje(8, 13, 6, 17, 0x5c645e); P.linje(8, 13, 12, 11, 0x5c645e); P.rect(6, 8, 4, 2, F.sten[3]); }
    else { const topp = 15 - Math.min(3, n - 1); P.rect(2, topp + 1, 12, 18 - topp, 0xf6dc94); for(let i = 0; i < 9; i++){ const x = 1 + (i % 3) * 4 + (i > 2 && i < 6 ? 2 : 0), y = topp - 1 + ((i / 3) | 0) * 3; if(y < 16) popcorn(P, Math.min(9, x), y, i); } P.rect(2, 18, 12, 1, 0xe0b868);
      P.rect(5, 7, 6, 4, F.sten[2]); P.rect(5, 7, 6, 1, F.sten[4]); P.rect(5, 8, 2, 2, F.sten[0]); P.rect(6, 11, 4, 1, F.sten[4]); for(const [x, y] of fas ? [[3, 10], [12, 9], [7, 12]] : [[4, 12], [11, 12], [12, 10]]){ P.px(x, y, W4[0]); P.px(x + 1, y, g[1]); } P.rect(2, 8, 1, 7, 0xffffff); P.px(12, 13, 0xffffff); }
    P.rect(0, 7, 1, 12, g[2]); P.rect(15, 7, 1, 12, g[3]);
    MARKIS(P, 0, 2, 16, 6, guld ? [g[0], g[1], g[3]] : RR, guld ? RR : RV); P.rect(5, 0, 6, 2, b[1]); P.rect(5, 0, 6, 1, b[0]); if(n > 2) P.rect(0, 2, 16, 1, g[0]); if(n > 4) boll(P, 8, 0, 1, 1, g); },
  lask(P, n){ // 16×38, rundad läskautomat i femtiotalsstil
    const t = F.petrol; P.skugga(8, 35, 8, 2); P.rect(2, 34, 3, 2, K); P.rect(11, 34, 3, 2, K);
    P.rect(1, 3, 14, 32, t[2]); P.rect(2, 1, 12, 2, t[1]); P.rect(3, 0, 10, 1, t[0]); P.rect(1, 3, 1, 32, t[0]); P.rect(2, 2, 1, 32, t[1]); P.rect(14, 3, 1, 32, t[4]); P.rect(13, 3, 1, 31, t[3]); P.rect(1, 34, 14, 1, t[4]);
    boll(P, 8, 7, 5, 5, [W4[0], W4[0], W4[1], W4[3]]); bm(P, 5, 4, ['...o..', '..rr..', '.orrq.', '.orrq.', '.rrqq.', '..qq..'], BP); P.px(6, 7, W4[0]);
    P.rect(1, 13, 14, 1, F.sten[0]); P.rect(1, 14, 14, 1, F.sten[2]);
    P.rect(3, 16, 7, 11, 0x1a2c44); P.rect(3, 16, 7, 1, K); for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ const c = [F.sammet, F.guld, F.gron, F.lila][i + j * 2]; P.rect(4 + i * 3, 18 + j * 5, 2, 4, c[1]); P.px(4 + i * 3, 18 + j * 5, c[0]); P.px(5 + i * 3, 21 + j * 5, c[2]); P.rect(3, 22 + j * 5, 7, 1, 0x3e5a78); } P.px(3, 17, 0x5a7c9c); P.px(9, 17, 0x5a7c9c);
    for(let i = 0; i < 3; i++){ P.rect(11, 16 + i * 3, 2, 2, [0xe8604c, F.guld[1], 0x86c04a][i]); P.px(11, 16 + i * 3, W4[0]); } P.rect(11, 25, 2, 2, F.sten[0]); P.rect(11, 26, 2, 1, K);
    P.rect(3, 29, 10, 4, K); P.rect(4, 30, 8, 2, F.mork[1]); P.rect(6, 29, 2, 3, 0xe8604c); P.px(6, 29, F.sten[0]); if(n > 1) P.rect(1, 13, 14, 1, F.guld[0]); if(n > 1) P.rect(1, 14, 14, 1, F.guld[2]); if(n > 3){ P.px(2, 3, F.guld[0]); P.px(13, 3, F.guld[1]); P.rect(2, 33, 12, 1, F.guld[1]); } },
  godis(P, n){ // 32×32 godisdisk: glasmonter med hyllor och burkar ovanpå
    P.skugga(16, 29, 16, 2); P.rect(1, 13, 30, 17, F.tra[2]); P.rect(1, 13, 1, 17, F.tra[1]); P.rect(30, 13, 1, 17, F.tra[4]); P.rect(1, 29, 30, 1, F.tra[4]);
    P.rect(3, 15, 26, 9, 0xf8d8d8); P.rect(3, 15, 26, 1, F.tra[4]); P.rect(3, 19, 26, 1, W4[3]); P.rect(3, 23, 26, 1, W4[3]);
    const fa = [F.sammet, F.guld, F.petrol, F.rosa.concat(0x9c4058), [0xc2e07a, 0x86c04a, 0x4c8a36, 0x386c2e], F.lila];
    for(let i = 0; i < 6; i++){ const r = fa[i], x = 4 + i * 4 + (i > 2 ? 1 : 0); P.rect(x, 17, 3, 2, r[1]); P.px(x, 17, r[0]); P.px(x + 2, 18, r[2]); const q = fa[(i + 3) % 6]; P.rect(x, 21, 2, 2, q[1]); P.px(x, 21, q[0]); P.px(x + 2, 22, q[2]); }
    P.linje(5, 22, 11, 16, 0xffffff); P.linje(24, 22, 28, 18, 0xffffff);
    for(let i = 0; i < 30; i++){ const b = (i >> 1) & 1; P.rect(1 + i, 25, 1, 4, b ? F.rosa[1] : W4[0]); P.px(1 + i, 28, b ? F.rosa[2] : W4[3]); } P.rect(1, 24, 30, 1, F.guld[2]);
    P.rect(0, 11, 32, 3, W4[1]); P.rect(0, 11, 32, 1, 0xffffff); P.rect(0, 13, 32, 1, W4[3]);
    for(let i = 0; i < 4; i++){ const x = 1 + i * 8, r = fa[(i * 2 + (i > 2 ? 1 : 0)) % 6], l = n > 2 ? F.guld : F.sammet; P.rect(x, 4, 6, 7, 0xc8ecec); P.rect(x, 5, 6, 6, 0xe4faf4); P.rect(x + 1, 6, 4, 5, r[1]); P.px(x + 1, 6, r[0]); P.px(x + 3, 7, r[0]); P.px(x + 2, 9, r[2]); P.px(x + 4, 9, r[2]); P.px(x + 1, 8, W4[0]); P.rect(x + 5, 5, 1, 6, 0x8cb8c0); P.rect(x, 5, 1, 5, 0xffffff); P.rect(x, 2, 6, 2, l[1]); P.rect(x, 2, 6, 1, l[0]); P.rect(x + 2, 1, 2, 1, l[2]); }
    if(n > 1) bm(P, 12, 24, ['yYYYYYYg', 'YggrrggG', '.GGGGGG.'], BP); if(n > 3) P.rect(0, 13, 32, 1, F.guld[1]); },
  vaxt(P){ P.skugga(8, 26, 7, 2); KRUKA(P, 3, 17, 10, 10, PAL.tak); P.rect(4, 22, 8, 1, PAL.tak[0]);
    bm(P, 0, 0, ['......mm........', '..mm.mmnn..mm...', '.mmnmmnnMmmnnM..', 'mmnMnmnnMnnnMMN.', 'mnM.nnnMnnMnnMN.', 'nM.mmnnMnnMM.nMN', 'M.mmnMnMnMnmm.MN', '.mmnnMMnMnnnnm.N', '.mnnM.nnM.MnnnM.', 'mnnM.mnnMm.MnnMN', 'nMN.mnMnnMm.NnMN', 'MN..nM.nM.nM.NMN', '.N..M..bM..M..N.', '....N..lb..N....', '.......lb.......', '.......lB.......', '.......lB.......'], BP); },
  bank(P){ const s = F.sammet; P.skugga(16, 17, 16, 2); for(const x of [2, 27]){ P.rect(x, 14, 3, 4, F.guld[2]); P.rect(x, 14, 1, 4, F.guld[0]); P.px(x + 2, 17, F.guld[4]); }
    rund(P, 1, 0, 30, 9, [s[0], s[1], s[2]]); for(let i = 0; i < 5; i++){ const x = 5 + i * 5 + (i > 2 ? 1 : 0); P.px(x, 4, s[3]); P.px(x - 1, 3, s[0]); P.px(x, 5, F.guld[1]); P.rect(x + 2, 1, 1, 6, s[2]); }
    rund(P, 0, 8, 32, 6, [s[0], s[1], s[3]]); P.rect(1, 9, 30, 1, s[0]); P.rect(1, 12, 30, 1, s[2]); P.rect(15, 9, 1, 4, s[3]); P.rect(16, 9, 1, 4, s[0]); P.rect(1, 13, 30, 1, F.guld[3]); P.rect(0, 4, 3, 9, s[1]); P.rect(0, 4, 3, 1, s[0]); P.rect(29, 4, 3, 9, s[2]); P.rect(29, 4, 3, 1, s[1]); P.rect(31, 5, 1, 8, s[4]); },
  affisch(P){ const g = F.guld; P.skugga(8, 29, 7, 2); P.rect(7, 22, 2, 7, g[2]); P.rect(7, 22, 1, 7, g[0]); P.rect(3, 28, 10, 2, g[2]); P.rect(3, 28, 10, 1, g[0]); rund(P, 1, 0, 14, 22, [g[0], g[1], g[3]]); P.rect(3, 2, 10, 18, F.natt[2]); P.rect(3, 2, 10, 5, F.natt[1]); P.px(4, 4, W4[0]); P.px(11, 3, W4[0]); P.px(10, 7, g[0]); boll(P, 8, 7, 3, 3, [g[0], g[1], g[2], g[3]]); P.rect(3, 11, 10, 3, F.sammet[2]); P.linje(3, 11, 8, 9, F.sammet[1]); P.linje(8, 9, 12, 11, F.sammet[1]); P.rect(4, 15, 8, 2, W4[0]); P.rect(5, 18, 6, 1, W4[3]); },
  lampa(P){ const g = F.guld; P.skugga(8, 33, 6, 2); P.rect(7, 12, 2, 20, g[2]); P.rect(7, 12, 1, 20, g[0]); P.rect(6, 20, 4, 2, g[1]); P.px(9, 21, g[3]); P.ellips(8, 32, 5, 1, g[3]); P.ellips(8, 31, 5, 1, g[1]); P.rect(4, 31, 4, 1, g[0]);
    bm(P, 1, 0, ['.....yYYg.....', '....wwwwWx....', '....wyywWx....', '...wwyywwWx...', '...wyyywwWx...', '..wwyyyywwWx..', '..wyyyyywwWx..', '.wwyyyyyywwWx.', '.wyyyyyyywwWx.', 'wwyyyyyyyywwWx', 'gGgGgGgGgGgGgH', '.G.G.G.G.G.G..'], BP); P.px(12, 13, g[1]); P.px(12, 14, g[1]); P.px(12, 15, g[0]); },
  matta(P){ const t = F.petrol, g = F.guld; P.rect(0, 1, 32, 30, t[3]); for(let i = 0; i < 32; i += 2){ P.px(i, 0, W4[1]); P.px(i, 31, W4[3]); } P.ram(1, 2, 30, 28, g[1]); P.ram(2, 3, 28, 26, t[4]); P.rect(3, 4, 26, 24, t[2]);
    for(let i = 0; i < 26; i++) for(let j = 0; j < 24; j++){ const d = Math.abs(i - 12.5) + Math.abs(j - 11.5); if(d > 21) P.px(3 + i, 4 + j, F.sammet[2]); else if(d > 20) P.px(3 + i, 4 + j, g[1]); else if(d < 4) P.px(3 + i, 4 + j, g[1]); else if(d < 5) P.px(3 + i, 4 + j, F.sammet[2]); else if(d < 10 && d >= 9) P.px(3 + i, 4 + j, t[0]); else if(d < 9) P.px(3 + i, 4 + j, t[1]); else if(((i + j) & 3) === 0 && ((i - j) & 3) === 0) P.px(3 + i, 4 + j, t[1]); }
    bm(P, 14, 14, ['.rr.', 'rooq', 'roqq', '.qq.'], BP); },
  palm(P, n, v){ const m = v ? { ...BP, m: F.guld[0], n: F.guld[1], M: F.guld[2], N: F.guld[4], l: F.guld[1], b: F.guld[2], B: F.guld[4] } : BP; P.skugga(8, 36, 7, 2); KRUKA(P, 3, 27, 10, 10, v ? F.sammet : [W4[0], W4[1], W4[2], W4[4]]); P.rect(4, 32, 8, 1, v ? F.guld[1] : F.petrol[1]);
    bm(P, 0, 0, ['...mmm....mmm...', '..mnnnm..mnnnM..', '.mnMMnnmmnnMMnM.', 'mnM..MnnnnM..MnM', 'nM.mmmnnnnmmm.MN', 'M.mnnnMnnMnnnm.N', '.mnMMnMlbMnMMnM.', 'mnM..nMlB.nM.MnM', 'nM..mnM.b.MnM.MN', 'M...nMN.b..nM..N', '....nM..b..MN...', '....M...bB..N...', '.......lbB......', '.......lb.......', '.......bB.......', '......lbB.......', '......lb........', '......bB........', '......lbB.......', '......lb........', '......bB........', '......lbB.......', '.......lb.......', '.......bB.......', '.......lbB......', '......llbB......', '......llbB......'], m); },
  fontan(P){ const s = [0xf4ece0, 0xdcd4c8, 0xb4aca4, 0x8a8278, 0x645e58], v = PAL.vatten; P.skugga(16, 37, 17, 2); P.ellips(16, 30, 15, 8, s[3]); P.ellips(16, 28, 15, 8, s[2]); P.ellips(16, 27, 15, 8, s[0]); P.ellips(16, 27, 13, 6, s[2]); P.ellips(16, 28, 12, 5, v[2]); P.ellips(15, 27, 9, 3, v[1]); for(let i = 2; i < 31; i += 5) P.rect(i, 33 - Math.abs(i - 16) / 4 | 0, 1, 2, s[3]);
    for(const [x, y, w] of [[7, 27, 4], [21, 29, 5], [12, 31, 5], [22, 25, 3]]) P.rect(x, y, w, 1, v[0]);
    cyl(P, 13, 15, 6, 13, s); P.ellips(16, 15, 9, 3, s[2]); P.ellips(16, 14, 9, 3, s[0]); P.ellips(16, 14, 7, 2, v[1]); P.rect(11, 13, 4, 1, v[0]); cyl(P, 14, 7, 4, 7, s); P.ellips(16, 7, 4, 1, s[0]);
    P.rect(15, 1, 2, 6, v[0]); P.px(15, 0, 0xffffff); for(const [x, y] of [[13, 2], [12, 4], [12, 6], [18, 2], [19, 4], [20, 6]]) P.px(x, y, v[0]); for(const x of [7, 25]){ for(let y = 15; y < 26; y++) P.px(x + (x < 16 ? -((y - 15) >> 3) : (y - 15) >> 3), y, y & 1 ? v[0] : v[1]); P.rect(x - 2, 26, 4, 1, 0xffffff); } P.rect(10, 16, 1, 9, v[1]); P.rect(21, 16, 1, 9, v[1]); },
  staty(P){ const s = F.sten; P.skugga(8, 36, 8, 2); P.rect(1, 25, 14, 11, s[1]); P.rect(1, 25, 1, 11, s[0]); P.rect(14, 25, 1, 11, s[3]); P.rect(0, 23, 16, 3, s[0]); P.rect(0, 25, 16, 1, s[2]); P.rect(0, 34, 16, 3, s[1]); P.rect(0, 34, 16, 1, s[0]); P.rect(0, 36, 16, 1, s[3]); lada(P, 4, 28, 8, 4, [F.guld[0], F.guld[1], F.guld[3]]); P.rect(6, 30, 4, 1, F.guld[4]);
    P.rect(5, 21, 6, 2, F.guld[2]); P.rect(5, 21, 6, 1, F.guld[0]); P.rect(7, 13, 2, 8, F.guld[2]); P.rect(7, 13, 1, 8, F.guld[0]); bm(P, 2, 2, STJ, BP); P.px(6, 6, W4[0]); P.px(7, 5, W4[0]); P.px(1, 2, W4[0]); P.px(14, 11, W4[0]); },
  neon(P){ P.skugga(8, 33, 7, 2); P.rect(7, 23, 2, 10, F.mork[1]); P.rect(7, 23, 1, 10, F.mork[0]); P.rect(3, 32, 10, 2, F.mork[2]); P.rect(3, 32, 10, 1, F.mork[0]); rund(P, 0, 0, 16, 24, [F.natt[0], F.natt[2], K]); P.rect(1, 1, 14, 22, F.natt[3]); P.ellips(8, 10, 6, 8, F.natt[2]);
    bm(P, 2, 2, ['....yyy.....', '..yyywyyy...', '.yywyyyywyy.', '.ywyywyyyyy.', '.oo.cc.oo...', '.ow.cw.ow.o.', '..o.cc.o....', '..o.cc.o....', '..o.cc.o....', '...oooo.....', '............', '.p.p.p.p.p..', 'ppppppppppp.', '.c.c.c.c.c..', '............', '.yyyyyyyyy..'].map(r => r.slice(0, 12)), { ...BP, o: 0xff8a78, p: 0xff9ac0, y: F.guld[0] }); },
  rodmatta(P){ const s = F.sammet, g = F.guld; P.rect(0, 1, 32, 30, s[2]); for(let i = 0; i < 32; i += 2){ P.px(i, 0, g[0]); P.px(i, 31, g[3]); } P.ram(1, 2, 30, 28, g[1]); P.ram(2, 3, 28, 26, s[4]); P.ram(4, 5, 24, 22, s[1]); for(let j = 7; j < 26; j += 4) for(let i = 6; i < 27; i += 4) P.px(i + ((j >> 2) & 1) * 2, j, s[1]); for(const [x, y] of [[3, 4], [27, 4], [3, 26], [27, 26]]) P.rect(x, y, 2, 2, g[1]); P.ellips(16, 16, 9, 9, s[1]); P.ellips(16, 16, 8, 8, s[2]); bm(P, 10, 10, STJ, BP); },
  guldrep(P){ const g = F.guld; P.skugga(16, 17, 15, 2); for(let i = 5; i < 27; i++){ const y = 5 + Math.round(Math.sin((i - 5) / 21 * Math.PI) * 6); P.px(i, y, F.sammet[(i & 3) ? 1 : 0]); P.px(i, y + 1, F.sammet[2]); P.px(i, y + 2, F.sammet[4]); } for(const x of [2, 26]){ P.rect(x + 1, 4, 2, 12, g[2]); P.rect(x + 1, 4, 1, 12, g[0]); boll(P, x + 1, 2, 2, 2, g); P.rect(x, 5, 4, 2, g[1]); P.rect(x, 6, 4, 1, g[3]); P.rect(x - 1, 15, 6, 3, g[2]); P.rect(x - 1, 15, 6, 1, g[0]); P.rect(x - 1, 17, 6, 1, g[4]); } },
  stralkastare(P){ const s = F.sten; P.skugga(8, 31, 7, 2); for(const x of [2, 13]){ P.linje(8, 18, x, 31, F.mork[1]); P.linje(7, 18, x - 1, 31, F.mork[0]); } P.rect(7, 16, 2, 14, F.mork[1]); P.rect(6, 21, 4, 1, F.mork[0]); P.rect(1, 6, 2, 9, F.mork[1]); P.rect(13, 6, 2, 9, F.mork[2]); boll(P, 8, 8, 6, 6, [s[0], s[1], s[2], s[4]]); P.ellips(8, 8, 4, 4, F.guld[2]); P.ellips(8, 8, 3, 3, F.guld[0]); P.ellips(7, 7, 1, 1, 0xffffff); P.rect(3, 0, 10, 2, F.mork[1]); P.rect(3, 0, 10, 1, F.mork[0]); P.px(2, 1, F.mork[1]); P.px(13, 1, F.mork[2]); },
  fotovagg(P){ P.skugga(16, 40, 16, 2); P.rect(2, 36, 3, 5, F.mork[1]); P.rect(27, 36, 3, 5, F.mork[1]); P.rect(0, 1, 32, 36, F.guld[2]); P.rect(0, 1, 32, 1, F.guld[0]); P.rect(0, 1, 1, 36, F.guld[1]); P.rect(31, 1, 1, 36, F.guld[4]); P.rect(0, 36, 32, 1, F.guld[4]); P.rect(2, 3, 28, 32, W4[1]); P.rect(2, 3, 28, 1, W4[3]);
    for(let j = 0; j < 4; j++) for(let i = 0; i < 3; i++){ const x = 4 + i * 9 + (j & 1) * 4, y = 6 + j * 7; if(x > 26) continue; if((i + j) & 1) bm(P, x, y, ['.wYw.', 'owrwq', '.orq.', '.orq.', '.RRR.'], { ...BP, w: F.guld[0] }); else bm(P, x, y, ['..y..', 'yyYgg', '.Ygg.', '.g.G.'], BP); } for(let i = 0; i < 6; i++){ P.rect(3 + i * 5, 0, 2, 1, F.mork[1]); P.px(3 + i * 5, 1, W4[0]); } },
};
SAKRIT.guldpop = (P, n, v) => SAKRIT.popcorn(P, n, 10 + (v || 0));
SAKRIT.guldpalm = (P) => SAKRIT.palm(P, 1, 1);
const SAKH = { kassa: 41, popcorn: 37, guldpop: 37, lask: 37, godis: 31, vaxt: 28, bank: 19, affisch: 31, lampa: 35, matta: 32, palm: 38, guldpalm: 38, fontan: 39, staty: 38, neon: 35, rodmatta: 32, guldrep: 19, stralkastare: 33, fotovagg: 42 };
export const PLATT = { matta: 1, rodmatta: 1 };
export function nySak(id, h, rita, platt){ SAKRIT[id] = rita; SAKH[id] = h; if(platt) PLATT[id] = 1; }
export function sak(id, w, h, niva = 1, variant = 0){
  return minns(`sak:${id}:${niva}:${variant}`, () => { const hh = SAKH[id] || h * T, P = Pix(w * T + 2, hh + 2), Q = Pix(w * T, hh);
    SAKRIT[id](Q, niva, variant);
    for(let y = 0; y < hh; y++) for(let x = 0; x < w * T; x++){ const c = Q.get(x, y); if(c >= 0) P.px(x + 1, y + 1, c, Q.d[y * Q.w + x] === 0x1e1a14 && !PLATT[id] ? 0.28 : 1); }
    if(!PLATT[id]) P.kontur();
    return { c: P.canvas(), oy: hh - h * T + 1, ox: 1 }; });
}

// ---------- kön och bänkarna i lobbyn ----------
// en stolpe till guldrepet (8×18, foten på rad 16) och repet mellan två stolpar som står bakom varandra
export function repstolpe(){ return minns('repstolpe', () => { const P = Pix(8, 18), g = F.guld; P.skugga(4, 16, 3, 1, 0.3);
  P.rect(1, 14, 6, 2, g[2]); P.rect(1, 14, 6, 1, g[0]); P.rect(5, 15, 2, 1, g[4]); P.rect(3, 4, 2, 10, g[1]); P.rect(3, 4, 1, 10, g[0]); P.rect(4, 5, 1, 9, g[3]);
  P.rect(2, 1, 4, 3, g[1]); P.rect(3, 0, 2, 1, g[0]); P.px(2, 1, g[0]); P.px(3, 1, F.gradde[0]); P.px(5, 3, g[3]); P.px(5, 2, g[2]); P.rect(2, 4, 4, 1, g[3]); P.rect(2, 7, 4, 1, g[2]);
  P.kontur(); return P.canvas(); }); }
export function rep(langd){ return minns('rep:' + langd, () => { const P = Pix(3, langd), s = F.sammet; for(let y = 0; y < langd; y++){ const t = y & 3; P.px(0, y, t === 0 ? s[1] : s[0]); P.px(1, y, t === 3 ? s[2] : s[1]); P.px(2, y, t === 2 ? s[4] : s[3]); } return P.canvas(); }); }
// väggbänken: stoppad sammet längs lobbyns vägg, n rutor lång. Ritad för vänsterväggen (ryggstödet mot väggen).
export function vaggbank(n){ return minns('vbank:' + n, () => { const H = n * 16, P = Pix(18, H + 2), r = F.sammet;
  P.rect(1, 1, 5, H - 3, r[2]); P.rect(1, 1, 1, H - 3, r[1]); P.rect(5, 1, 1, H - 3, r[4]);                                             // ryggstödet
  P.rect(6, 1, 9, H - 3, r[1]); P.rect(6, 1, 1, H - 3, r[0]); P.rect(15, 1, 2, H - 3, r[3]); P.rect(16, 1, 1, H - 3, r[4]); P.rect(14, 1, 1, H - 3, r[2]);
  for(let y = 1; y < H - 3; y++){ const k = (y - 1) & 15; if(k === 15){ P.rect(6, y, 9, 1, r[3]); P.rect(1, y, 5, 1, r[3]); } else if(k === 0){ P.rect(6, y, 8, 1, r[0]); P.rect(2, y, 3, 1, r[1]); } if(k === 7){ P.px(3, y, F.guld[0]); P.px(3, y + 1, F.guld[3]); P.px(10, y, r[3]); P.px(9, y - 1, r[0]); P.px(10, y + 1, F.guld[1]); } }
  for(const y of [1, H - 5]){ P.rect(1, y, 16, 3, F.tra[1]); P.rect(1, y, 16, 1, F.tra[0]); P.rect(1, y + 2, 16, 1, F.tra[3]); P.px(3, y + 1, F.guld[0]); P.px(14, y + 1, F.guld[1]); } P.rect(1, H - 2, 16, 2, F.tra[3]); P.rect(1, H - 1, 16, 1, F.tra[4]);
  P.kontur(); return P.canvas(); }); }
export function skugga(){ return minns('skugga', () => { const P = Pix(14, 6); P.skugga(7, 3, 6, 2, 0.28); return P.canvas(); }); }

// ---------- effekter ----------
export function damm(f){ return minns('damm:' + f, () => { const P = Pix(20, 16), r = 2 + f; for(const [x, y, s, d] of [[6, 10, r, -1], [14, 10, r - 1, 1], [10, 6, r - 1, 0]]){ const cx = x + d * f, cy = y - f; boll(P, cx, cy, Math.max(1, s), Math.max(1, s), [F.gradde[0], F.gradde[1], F.gradde[2], F.gradde[3]]); } return P.canvas(); }); }
export function skrap(n){ return minns('skrap:' + n, () => { const P = Pix(16, 12); if(n % 3 === 0){ popcorn(P, 1, 0, 0); popcorn(P, 7, 5, 1); P.px(13, 3, F.guld[1]); P.px(3, 8, F.gradde[0]); }
  else bm(P, 0, 0, n % 3 === 1 ? ['..ww........', '.wYww..rr...', '.wwwx.rwwr..', '..xx..rwwq..', '......RqqR..', '.........ww.', '...y....wYwx', '........xxx.'] : ['....i.......', '...ctt......', '..cttta.ww..', '..cwwta.wYw.', '..cttTT.xwx.', '...tTT......', '.w......w...', 'wYw..y..'], BP); P.kontur(); return P.canvas(); }); }
export function glimt(){ return minns('glimt', () => { const P = Pix(7, 7); bm(P, 0, 0, ['...y...', '...y...', '..ywy..', 'yywwwyy', '..ywy..', '...y...', '...y...'], { y: F.guld[0], w: F.gradde[0] }); return P.canvas(); }); }
export function pratbubbla(tecken){ return minns('prat:' + tecken, () => { const P = Pix(15, 14); rund(P, 1, 1, 13, 9, [0xffffff, F.gradde[0], F.gradde[2]]); P.rect(5, 10, 4, 1, F.gradde[1]); P.rect(6, 11, 2, 1, F.gradde[2]);
  const M = { ha: ['r.r..r..', 'r.r.r.r.', 'rrr.rrr.', 'r.r.r.r.', 'r.r.r.r.'], ut: ['...rr...', '...rr...', '...rr...', '........', '...rr...'], hj: ['.or.rr..', 'orrrrrq.', '.rrrrq..', '..rrq...', '...q....'], st: ['...y....', '..yYg...', 'yyYYggg.', '.yYgg...', '.g..G...'], zz: ['tttt....', '..t.....', '.t..ttt.', 'tttt.t..', '....ttt.'], no: ['...kkkk.', '...k..k.', '...k..k.', '.kkk.kk.', '.kk..kk.'] }[tecken] || [];
  bm(P, 3, 3, M, { ...BP, y: F.guld[1], Y: F.guld[2], g: F.guld[3], k: F.mork[1] }); P.kontur(); return P.canvas(); }); }
