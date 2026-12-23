// Idle Cinema – publiken och personalen: 20×30 bildpunkter, fötterna på rad 26, mitten mellan kolumn 9 och 10.
// Stort runt huvud med tre hårtoner, åtta frisyrer och hattar, ögon med glimt, kläder med veck och olika snitt.
import { Pix, PAL, F, K, bm, minns, ljusa, morka, mix } from './rita.js';
const HAR = [[0x9a6a40, 0x6e4428, 0x4a2c1c], [0x5c4650, 0x3c2c34, 0x261a22], [0xfadc80, 0xe4b04c, 0xb47c30], [0xe88a50, 0xc45c34, 0x8a3a26], [0xd8d0c8, 0xaca49c, 0x807870], [0xb87a50, 0x8c5838, 0x603a26]];
const TROJA = [0x46a4d8, 0xf0b83c, 0x78b84a, 0xa874d0, 0xe8604c, 0xf4e4c4, 0x3c9490, 0xe87c98];
const BYXA = [0x4c64a0, 0x845632, 0x5c5660, 0x44708c];
const SKO = [[0xfff1d6, 0xcdb688], [0x7c4a2a, 0x4a2a1e], [0x523840, 0x2a1c1e], [0xcf4e40, 0x762430]];
export const nyttUtseende = (r = Math.random) => ({ hud: r() * 5 | 0, har: r() * 6 | 0, fris: r() * 8 | 0, troja: r() * 8 | 0, byxa: r() * 4 | 0 });
export const FIG = { w: 20, h: 30, cx: 10, fot: 27 };     // ritas med (cx, fot) på figurens plats i världen
// huvudets översta rad och kroppens översta rad för en figur (stjärngästernas pynt i innehall.js använder samma tal)
export const figY = (f, o = {}) => { const sitt = o.sitt ? 3 : 0, gar = !sitt && (f === 1 || f === 3), y0 = 3 + sitt + (gar || o.andas ? 1 : 0) - (o.jubel ? 1 : 0); return [y0, y0 + 9]; };

const HUVUD = {
  0: ['..aabbbb..', '.aabbbbbb.', 'aabbbbbbbc', 'abbhbbhbbc', 'abhhhhhhbc', 'bhKhhhhKhc', 'hhKhhhhKhi', '.hrhhhhri.', '..hhiihh..'],
  1: ['..aabbbb..', '.aabbbbbb.', 'aabbbbbbbc', 'abbbbbbbbc', 'abbbbbbbcc', 'abbbbbbbcc', '.bbbbbbcc.', '.ccbcbccc.', '...ihhi...'],
  2: ['..aabbbb..', '.aabbbbbb.', 'aabbbbbbbb', 'abbbbbbhhb', 'abbbbhhhhh', 'bbbihhhKhh', 'bbchihhKhh', '.cchhhhrh.', '..iihhhh..'],
};
const KROPP = {
  0: ['..tTTTTu..', '.tTTTTTTu.', 'tTuTTTTuTu', 'tTuTTTTuTu', 'tTuTTTTuTu', 'hiuTTTTuhi', '..uTTTuu..'],
  1: ['..tTTTTu..', '.tTTTTTTu.', 'tTuTTTTuTu', 'tTuTTTTuTu', 'tTuTTTTuTu', 'hiuTTTTuhi', '..uuTTuu..'],
  2: ['..tTTTTu..', '..tTTTTu..', '..TtTuTu..', '..TtTuTu..', '..TtTuTu..', '..ThiTTu..', '..uTTTuu..'],
};
// frisyrerna läggs ovanpå huvudet: [dx, dy, rader] per håll. m/n/N = hattens färg
const FRIS = {
  1: { 0: [[-1, 4, ['b........c', 'b........c', 'bb......cc', 'b........c', 'b........c']]], 1: [[0, 6, ['abbbbbbbcc', 'abbbbbbbcc', '.bbbbbbcc.', '.cbcbcbcc.']]], 2: [[-1, 3, ['.abbbb', 'aabbb.', 'aabbc.', 'abbcc.', 'abbc..', '.bcc..', '.cc...']]] },                 // långt
  2: { 0: [[-0, -1, ['..mmmmmm..', '.mmnnnnnN.', 'mmnnnnnnnN', 'mnnnnnnnnN', 'NNNNNNNNNN']]], 1: [[0, -1, ['..mmmmmm..', '.mmnnnnnN.', 'mmnnnnnnnN', 'mnnnnnnnNN', '.NNN..NNN.']]], 2: [[0, -1, ['..mmmmmm..', '.mmnnnnnN.', 'mmnnnnnnnN', 'mnnnnnnnnNNN', '......NNNNNN']]] },   // keps
  3: { 0: [[3, -3, ['.ab.', 'abbc', 'abbc']]], 1: [[3, -3, ['.ab.', 'abbc', 'abbc', '.cc.']]], 2: [[0, -2, ['.ab..', 'abbc.', 'abbc.', '.cc..']]] },                                                                                                                                                                      // knut
  4: { 0: [[9, 3, ['.b', 'ab', 'bc', 'bc', '.c']]], 1: [[3, 3, ['.mn.', 'abbc', 'abbc', 'abbc', 'abbc', '.bc.', '.cc.']]], 2: [[-3, 2, ['..mn', '.abb', 'abb.', 'abc.', 'bbc.', '.c..']]] },                                                                                                                                       // hästsvans
  5: { 0: [[-1, -1, ['...ab.ab....', '.aabbabbbb..', '.abbbbbbbbc.', 'abbbabbbabbc', 'abbbbbbbbbbc', 'bb........cc', 'bb........cc', '.b........c.']]], 1: [[-1, -1, ['...ab.ab....', '.aabbabbbb..', '.abbbbbbbbc.', 'abbbabbbabbc', 'abbbbbbbbbbc', 'bbabbabbabcc', 'bbbbbbbbbbcc', '.bbbabbbbcc.', '..cc.cc.cc..']]], 2: [[-1, -1, ['...ab.ab....', '.aabbabbbb..', '.abbbbbbbbc.', 'abbbabbbabb.', 'abbbbbbbbc..', 'bbabbb......', 'bbbbbc......', '.bbcc.......']]] },   // lockigt
  6: { 0: [[0, -3, ['....ww....', '...wwww...', '..mmnnnn..', '.mnmnnnnN.', 'mnnmnnnnnN', 'wWwWwWwWwW']]], 1: [[0, -3, ['....ww....', '...wwww...', '..mmnnnn..', '.mnmnnnnN.', 'mnnmnnnnnN', 'wWwWwWwWwW']]], 2: [[0, -3, ['....ww....', '...wwww...', '..mmnnnn..', '.mnmnnnnN.', 'mnnmnnnnnN', 'wWwWwWwWwW']]] },      // mössa med boll
  7: { 0: [[0, 4, ['.ggg..ggg.', 'gg.gGGg.gg', '.gGg..gGg.']]], 2: [[4, 4, ['..ggg.', 'gGg.g.', '..gGg.']]] },                                                                                                                                                                                         // glasögon
};
// dir: 0 mot oss, 1 bortåt, 2 åt höger (vänster = spegelvänd). f: gångruta 0–3. o: { pers, bar, jubel, andas, sitt }
export function figur(l, dir, f, o = {}){
  if(dir === 3) dir = 2;                              // åt vänster: samma bild, spegelvänd av den som ritar
  const k = `f:${l.hud}${l.har}${l.fris}${l.troja}${l.byxa}:${dir}:${f}:${o.pers | 0}${o.bar | 0 || +!!o.bar}${o.jubel | 0}${o.andas | 0}${o.sitt | 0}`;
  return minns(k, () => {
    const P = Pix(20, 30), hu = PAL.hud[l.hud], ha = HAR[l.har], pers = o.pers, sitt = !!o.sitt, gar = !sitt && (f === 1 || f === 3), [y0, yb] = figY(f, o), yl = yb + 7;
    const tc = pers ? 0xfff1d6 : TROJA[l.troja], bc = pers ? F.mork[1] : BYXA[l.byxa], sk = pers ? SKO[2] : SKO[(l.byxa + l.troja) & 3];
    const kl = !pers && ((l.fris === 1 || l.fris === 3 || l.fris === 4) && ((l.troja + l.byxa) & 1));   // kjol
    const hatt = pers ? F.sammet[1] : TROJA[(l.troja + 3) % 8];
    const p = { a: ha[0], b: ha[1], c: ha[2], h: hu[0], i: hu[1], K, r: mix(hu[1], 0xf08080, 0.45), t: ljusa(tc, 0.38), T: tc, u: morka(tc, 0.28), m: ljusa(hatt, 0.35), n: hatt, N: morka(hatt, 0.35), w: F.gradde[0], W: F.gradde[2], g: F.mork[1], G: F.mork[0] };
    const b0 = ljusa(bc, 0.16), b1 = bc, b2 = morka(bc, 0.34);
    // ben och skor
    const sko = (x, y, w, fram) => { P.rect(x, y, w, 2, sk[1]); P.rect(x, y, w - (fram ? 0 : 1), 1, sk[0]); };
    const ben = (x, y, h, a, b, c) => { P.rect(x, y, 3, h, b); P.rect(x, y, 1, h, a); P.rect(x + 2, y, 1, h, c); };
    if(sitt){
      if(dir === 2){ P.rect(8, yl, 7, 2, b0); P.rect(8, yl + 2, 7, 1, b2); ben(12, yl + 2, 3, b0, b1, b2); sko(12, 25, 4, 1); }
      else { P.rect(7, yl, 6, 2, b0); ben(7, yl + 1, 4, b0, b1, b2); ben(10, yl + 1, 4, b1, b1, b2); sko(7, 25, 3); sko(10, 25, 3); }
    } else if(dir === 2){
      if(gar){ const fr = f === 1, [n, m] = fr ? [[b1, b1, b2], [b0, b1, b2]] : [[b0, b1, b2], [b1, b1, b2]];
        ben(6, yl, 3, ...n); ben(5, yl + 2, 3, ...n); sko(4, 24, 3); ben(9, yl, 3, ...m); ben(10, yl + 2, 25 - yl - 2, ...m); sko(10, 25, 4, 1); }
      else { ben(8, yl, 25 - yl, b1, b1, b2); ben(7, yl, 25 - yl, b0, b1, b1); sko(7, 25, 5, 1); }
    } else {
      const v = f === 1 ? 2 : 0, h = f === 3 ? 2 : 0; ben(7, yl, 25 - yl - v, b0, b1, b2); ben(10, yl, 25 - yl - h, b1, b1, b2); sko(7, 25 - v, 3); sko(10, 25 - h, 3);
    }
    // kropp och armar
    let kr = KROPP[dir]; const kx = 5;
    if(o.jubel && dir !== 2) kr = kr.map((r, j) => j === 0 ? r : '..' + r.slice(2, 8) + '..');
    bm(P, kx, yb, kr, p);
    if(kl && !sitt){ P.rect(6, yl - 1, 8, 1, p.T); P.rect(5, yl, 10, 3, p.T); P.rect(5, yl, 1, 3, p.t); P.rect(14, yl, 1, 3, p.u); P.rect(8, yl, 1, 3, p.u); P.rect(11, yl, 1, 3, p.u); P.rect(5, yl + 3, 10, 1, p.u); }
    else if(!sitt){ P.rect(7, yl, 6, 1, b2); if(dir === 0) P.px(9, yl, F.guld[1]); }
    if(!pers){ const d = l.troja & 3, vit = l.troja === 5 ? F.sammet[1] : F.gradde[0];
      if(d === 0 && dir !== 1){ if(dir === 0){ P.px(8, yb, hu[1]); P.px(9, yb, hu[0]); P.px(10, yb, hu[0]); P.px(11, yb, hu[1]); P.px(9, yb + 1, hu[1]); P.px(10, yb + 1, hu[1]); } }        // v-ringning
      else if(d === 1){ const [a, b] = dir === 2 ? [7, 6] : [7, 6]; for(const j of [2, 4]) P.rect(a, yb + j, b, 1, vit); if(dir === 2){ P.px(8, yb + 2, p.u); P.px(9, yb + 4, p.u); } }   // randig
      else if(d === 2 && dir === 0){ P.rect(9, yb, 1, 7, p.u); P.rect(10, yb, 1, 7, p.t); P.px(8, yb, F.gradde[0]); P.px(11, yb, F.gradde[2]); }                                        // jacka
      else if(d === 3 && dir === 0){ P.rect(8, yb + 3, 4, 2, p.u); P.rect(8, yb + 3, 4, 1, p.t); P.px(8, yb, F.gradde[0]); P.px(11, yb + 1, F.gradde[0]); }                           // luvtröja
      else if(d === 3 && dir === 1){ P.rect(7, yb, 6, 2, p.u); P.rect(8, yb + 2, 4, 1, p.u); P.rect(8, yb, 4, 1, p.t); } }
    else { const v = F.sammet; if(dir === 1){ P.rect(7, yb + 1, 6, 5, v[1]); P.rect(7, yb + 1, 1, 5, v[0]); P.rect(12, yb + 1, 1, 5, v[3]); P.rect(9, yb + 4, 2, 1, F.guld[1]); }
      else if(dir === 0){ P.rect(7, yb + 1, 2, 5, v[1]); P.rect(7, yb + 1, 1, 5, v[0]); P.rect(11, yb + 1, 2, 5, v[2]); P.px(8, yb, v[1]); P.px(11, yb, v[2]); P.px(9, yb, K); P.px(10, yb, K); P.px(9, yb + 3, F.guld[1]); P.px(9, yb + 5, F.guld[1]); P.px(12, yb + 2, F.guld[0]); }
      else { P.rect(7, yb + 1, 6, 5, v[1]); P.rect(7, yb + 1, 1, 5, v[0]); P.rect(9, yb + 1, 2, 4, p.T); P.rect(11, yb + 1, 1, 4, p.u); P.rect(9, yb + 5, 2, 1, hu[1]); P.px(12, yb, K); } }
    if(o.jubel){ if(dir === 2){ P.rect(12, y0 + 5, 2, 5, p.T); P.rect(13, y0 + 3, 2, 2, hu[0]); } else { P.rect(3, y0 + 4, 2, 6, p.t); P.px(5, yb, p.T); P.rect(15, y0 + 4, 2, 6, p.u); P.px(14, yb, p.T); P.rect(3, y0 + 2, 2, 2, hu[0]); P.rect(15, y0 + 2, 2, 2, hu[1]); } }
    else if(gar && !o.bar){ // armarna svänger i takt med benen
      if(dir === 2){ const s = f === 1 ? 1 : -1; P.rect(8, yb + 4, 3, 2, p.T); P.rect(9 + s, yb + 4, 2, 1, p.t); P.rect(9 + s * 2, yb + 5, 2, 1, hu[0]); }
      else { const v = f === 1 ? 14 : 5; P.rect(v - (v > 9 ? 1 : 0), yb + 5, 2, 1, p.u); P.rect(v - (v > 9 ? 1 : 0), yb + 4, 2, 1, hu[0]); } }
    // huvud, frisyr och hatt
    bm(P, 5, y0, HUVUD[dir], p);
    const fr = pers ? (l.fris === 1 ? 1 : 0) : l.fris; for(const [dx, dy, r] of (FRIS[fr]?.[dir] || [])) bm(P, 5 + dx + (fr === 1 && dir === 0 ? 1 : 0), y0 + dy, r, p);
    if(pers){ P.rect(6, y0 - 2, 8, 1, F.sammet[0]); P.rect(5, y0 - 1, 10, 2, F.sammet[1]); P.rect(13, y0 - 1, 2, 2, F.sammet[3]); P.rect(5, y0 + 1, 10, 1, F.guld[2]); P.rect(5, y0 + 1, 5, 1, F.guld[0]); if(dir === 0){ P.rect(9, y0 - 1, 2, 2, F.guld[1]); P.px(9, y0 - 1, F.guld[0]); } }
    // popcornbägaren
    if(o.bar && !o.jubel){ const x = dir === 1 ? 2 : dir === 2 ? 12 : 13, y = yb + 1; P.rect(x, y + 1, 5, 4, F.sammet[1]); P.rect(x + 1, y + 1, 1, 4, F.gradde[0]); P.rect(x + 3, y + 1, 1, 4, F.gradde[2]); P.rect(x, y - 1, 5, 2, F.gradde[0]); P.px(x + 1, y - 2, F.gradde[0]); P.px(x + 3, y - 2, F.guld[0]); P.px(x + 2, y, F.guld[1]); P.px(x + 4, y, 0xf0cc80); if(dir !== 1) P.px(x + 1, y + 4, hu[0]); }
    P.kontur(); return P.canvas();
  });
}
