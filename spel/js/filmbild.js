// Idle Cinema – filmerna: motiven, affischerna, rutorna på duken, ridån, projektorn, låset och appikonen.
import { Pix, PAL, mix, hash, F, K, minns, lada, rund, boll, cyl, bm, BP, ljusa, morka, popcorn } from './rita.js';
import { dukMatt } from './rum.js';
const MOTIV = {
  hatt: ['............', '....kkkk....', '....kkkk....', '....kkkk....', '....krrk....', '..kkkkkkkk..', '............', '..wk....kw..', '.kkkk..kkkk.', '..kkkkkkkk..', '............', '............'],
  mane: ['............', '....www.....', '...wwW...k..', '..wwW....kk.', '..wwW...kk..', '..wwW...k...', '..wwwW.kk...', '...wwwwkk...', '....www.....', '.k..........', 'kk..........', 'k...........'],
  sax: ['............', '.k........k.', '.kk......kk.', '..kk....kk..', '...kk..kk...', '....kkkk....', '.....kk.....', '....kkkk....', '..rrk..krr..', '.r..r..r..r.', '.r..r..r..r.', '..rr....rr..'],
  tag: ['............', '..www.......', '.ww.ww..kk..', '.........k..', '..kkkkkkkkk.', '..krrkrrkkk.', '..krrkrrkkk.', '.kkkkkkkkkkk', '.kkkkkkkkkkk', '..ww..ww.ww.', '..ww..ww.ww.', 'kkkkkkkkkkkk'],
  tarta: ['......r.....', '.....rr.....', '....www.....', '...wwwww....', '..wwwwwww...', '.wwrwwrwww..', '.wwwwwwwww..', '.yyyyyyyyy..', '.yyyyyyyyy..', '.wwwwwwwww..', '.yyyyyyyyy..', '............'],
  hund: ['............', '.b......b...', '.bb....bb...', '.bbbbbbbb...', '.bkbbbbkb...', '.bbbbbbbb...', '.bbwkkwbb...', '..bwwwwb....', '..bbrrbb....', '...bbbb.yyy.', '..ggyygg.y..', '............'],
  banan: ['............', '.........k..', '........yy..', '.......yyy..', '......yyy...', '.....yyyy...', '....yyyy....', '..yyyyyy....', '.yyyyyy.....', '.kyyy.......', '............', '............'],
  ring: ['............', '...y....y...', '..yyy..yyy..', '...y....y...', '....wwww....', '...ww..ww...', '..ww....ww..', '..ww....ww..', '...ww..ww...', '....wwww....', '............', '............'],
  kompass: ['....wwww....', '..wwggggww..', '.wgggrggggw.', '.wggrrgggGw.', 'wggggrgggGGw', 'wgggggkggGGw', 'wggggkgggGGw', 'wgggkkgggGGw', '.wggkggGGGw.', '.wgggGGGGGw.', '..wwGGGGww..', '....wwww....'],
  tempel: ['............', '.....yy.....', '....yyyy....', '...gggggg...', '..gggggggg..', '.gggggggggg.', '.gkgkggkgkg.', '.gkgkggkgkg.', '.gkgkkkkgkg.', '.gkgkkkkgkg.', 'gggggggggggg', '............'],
  skepp: ['.....k......', '.....kww....', '.....kwww...', '.....kwwww..', '.....kwww...', '.....k......', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', '..bbbbbbbb..', 'tt.tt.tt.tt.', '.tt.tt.tt.tt', '............'],
  berg: ['............', '......w.....', '.....www....', '....wwwww...', '...eeweeee..', '..eeeeeeeee.', '.eeeeeeeeeee', '.....rrr....', '....rroor...', '..rrrorrr...', '.r..rrrrrr..', '............'],
  hamn: ['.w....w....w', '............', '...w........', '.......eee..', '......eetee.', '.eeeeeeeeee.', '..etetetete.', '..eeeeeeeee.', '.....rrr....', '......o.....', '.w.......w..', '............'],
  planet: ['............', '....tttt....', '...tccttt...', '..tcttttTt..', 'y.ttttttTT.y', '.yyyyyyyyyy.', 'y.ttttTTTT.y', '..ttttTTTT..', '...ttTTTT...', '....TTTT....', '.w........w.', '............'],
  komet: ['............', '.........www', '.......wwyyw', '......wyyyyw', '....wwyyyyw.', '...wyywwww..', '..wyww......', '.wyw....w...', 'www.........', 'w.....w.....', '............', '............'],
  raket: ['.....ww.....', '....wwww....', '....wttw....', '....wttw....', '....wwww....', '...rwwwwr...', '..rrwwwwrr..', '..rr.ww.rr..', '.....yy.....', '....yyyy....', '.....yy.....', '............'],
  vind: ['............', '.....kk.....', '....kkkk....', '...kkkkkk...', '..kkkkkkkk..', '.kkkkkkkkkk.', '..kkyykkkk..', '..kkyykkkk..', '..kkkkkkkk..', '..kkkkkkkk..', '..kkkkkkkk..', '............'],
  spoke: ['............', '....wwww....', '...wwwwww...', '..wwkwwkww..', '..wwkwwkww..', '..wwwwwwww..', '..wwwkkwww..', '..wwwwwwww..', '..wwwwwwww..', '..ww.ww.ww..', '..w..w...w..', '............'],
  dimma: ['............', '..www.......', '.wwwww..y...', '........yy..', '..k.....y...', '.kkk....www.', '..k....wwwww', '.kkk........', '..k..k......', '.wwwwkwww...', 'wwwwwwwwwww.', '............'],
  fladder: ['............', '.......yyy..', '......yyyyy.', '......yyyyy.', '.k.....yyy.k', '.kk.k..k.kk.', '.kkkkkkkkkk.', '..kkkkkkkk..', '...kk..kk...', '............', '............', '............'],
  stjarna: ['.....yy.....', '.....yy.....', '....yyyy....', 'yyyyyyyyyyyy', '.yyyyyyyyyy.', '..yyyyyyyy..', '...yyyyyy...', '..yyyyyyyy..', '..yyy..yyy..', '.yy......yy.', '............', '............'],
  rida: ['rrrrrrrrrrrr', 'rrorrrrrrorr', 'rrr......rrr', 'rr........rr', 'rr...yy...rr', 'rr..yyyy..rr', 'rr...yy...rr', 'rr........rr', 'rrr......rrr', 'rror....rorr', 'rrr......rrr', 'gggggggggggg'],
  lykta: ['............', '.....kk.....', '....yyyy....', '...yyyyyy...', '...yywwyy...', '...yywwyy...', '...yyyyyy...', '....yyyy....', '.....kk.....', '..y......y..', '.yyy....yyy.', '..y......y..'],
  ur: ['....gggg....', '..ggwwwwgg..', '.gwwwkwwwwg.', '.gwwwkwwwwg.', 'gwwwwkwwwwwg', 'gwwwwkkkwwwg', 'gwwwwwwwwwwg', '.gwwwwwwwwg.', '.gwwwwwwwwg.', '..ggwwwwgg..', '....gggg....', '............'],
  plan: ['............', '..........w.', '........www.', '......wwwww.', '....wwwwwW..', '..wwwwwwW...', 'wwwwwwwW....', '...wwwW.....', '....wWW.....', '....wW......', '....W.......', '............'],
  val: ['.w......w...', '....w.......', '........tt..', '..ttttt.tt..', '.ttttttttt..', 'ttkttttttt..', 'tttttttttT..', '.wwwwwtTT...', '..wwwwTT....', '............', '.w...w....w.', '............'],
  fyr: ['.....yy.....', '.y..yyyy..y.', '.....yy.....', '....rrrr....', '....wwww....', '....rrrr....', '....wwww....', '....rrrr....', '...wwwwww...', '..eeeeeeee..', 'tttttttttttt', '.tt.tt.tt.tt'],
  robot: ['.....r......', '.....e......', '...eeeee....', '...etete....', '...eeeee....', '..eeeeeee...', '.e.eeyee.e..', '.e.eeeee.e..', '...ee.ee....', '...ee.ee....', '..eee.eee...', '............'],
  sno: ['.w...w....w.', '............', '...w....w...', '.rrrrrrrrrr.', '.rwrwrwrwrr.', '.rrrrrrrrrr.', '..kkkkkkkk..', '..kyykkyyk..', '..kyykkyyk..', '..kkkkkkkk..', 'wwwwwwwwwwww', '............'],
};
const GENREFARG = {   // [himmel, mark, tredje färgen]
  stum:    [[0xdccdb0, 0x9a9080, 0x4c4442], [0xf0e4cc, 0xb8ae9e, 0x685f58]],
  komedi:  [[0xffd75e, 0xf07858, 0xa4344a], [0x92dce0, 0xf8a0a4, 0x5e3c8c]],
  aventyr: [[0x8ed4c8, 0xd8a040, 0x2f7050], [0xffdc98, 0xd4603c, 0x7a3c34]],
  rymd:    [[0x4a3c8c, 0x241c4c, 0xa85cb8], [0x2c58a0, 0x1c1c48, 0x44b0d8]],
  skrack:  [[0x6a4498, 0x2a1838, 0xa8304a], [0x3c6470, 0x1c2034, 0x5a9a50]],
  premiar: [[0xb83c3c, 0x5a1a28, 0xf0b848], [0x3c94a0, 0x1e4c60, 0xf0b848]],
};
// en film kan ha egna färger (festivalen, säsongspremiärerna); en okänd genre får premiärens
const genreFarg = (film) => film.farg || GENREFARG[film.genre] || GENREFARG.premiar;
const motivPal = (genre) => genre === 'stum' ? { k: 0x2a1c1e, w: 0xfff8ec, r: 0x685f58, y: 0xfff1d6, g: 0xb8ae9e, G: 0x8a8278, b: 0x685f58, t: 0x8a8278, T: 0x5c534e, c: 0xd8d0c0, e: 0xb0a898, o: 0xd8d0c0 }
  : { k: 0x2a1c1e, w: 0xfff8ec, r: 0xe8543c, o: 0xffa07a, y: 0xffe676, g: 0xf0b040, G: 0xc08028, b: 0xb06c3c, t: 0x5cb0bc, T: 0x2c6c80, c: 0xa4e0e0, e: 0xb8b0a4 };
// motivet med ljus kant uppåt vänster, skugga nedåt höger och sel-out-kontur (14×14)
const motivbild = (film) => minns('motiv:' + film.motiv + ':' + (film.genre === 'stum'), () => { const P = Pix(14, 14), m = MOTIV[film.motiv] || MOTIV.stjarna; bm(P, 1, 1, m, motivPal(film.genre)); const d = P.d.slice(), at = (x, y) => x < 0 || y < 0 || x > 13 || y > 13 ? -1 : d[y * 14 + x];
  for(let y = 0; y < 14; y++) for(let x = 0; x < 14; x++){ const c = at(x, y); if(c < 0 || c === 0x2a1c1e) continue; if(at(x - 1, y) < 0 || at(x, y - 1) < 0) P.px(x, y, ljusa(c, 0.34)); else if(at(x + 1, y) < 0 || at(x, y + 1) < 0) P.px(x, y, morka(c, 0.26)); }
  P.kontur(); return P; });
const stampa = (P, x, y, Q) => { for(let j = 0; j < Q.h; j++) for(let i = 0; i < Q.w; i++){ const c = Q.get(i, j); if(c >= 0) P.px(x + i, y + j, c); } };
// affischen (20×28 + kontur): en målad scen i genrens färger med motivet framför, titelfält och textrader
export function affisch(film, guld){
  return minns('aff:' + film.id + (guld ? 'g' : ''), () => { const P = Pix(22, 30), fa = genreFarg(film)[film.nr & 1], g = film.genre, lj = ljusa(fa[0], 0.35), md = mix(fa[0], fa[1], 0.5);
    P.rect(1, 1, 20, 28, F.gradde[0]); P.rect(20, 2, 1, 27, F.gradde[2]); P.rect(1, 28, 20, 1, F.gradde[3]);
    P.rect(2, 2, 18, 18, fa[0]); const px = (x, y, c) => { if(x > 1 && x < 20 && y > 1 && y < 20) P.px(x, y, c); }, cx = 11, cy = 9;
    if(g === 'komedi' || g === 'premiar'){ for(let y = 2; y < 20; y++) for(let x = 2; x < 20; x++){ const v = Math.atan2(y - 10.5, x - 10.5) / Math.PI * 8; if((Math.floor(v + 16) & 1) === 0) px(x, y, g === 'komedi' ? lj : md); } if(g === 'premiar') P.ellips(cx, cy, 7, 7, md); P.rect(2, 17, 18, 3, fa[1]); P.rect(2, 17, 18, 1, ljusa(fa[1], 0.3)); }
    else if(g === 'aventyr'){ P.rect(2, 2, 18, 4, md); P.ellips(6, 8, 4, 4, ljusa(fa[0], 0.6)); for(let x = 2; x < 20; x++){ const h = 4 + Math.round(Math.abs(((x + film.nr * 3) % 10) - 5)); for(let y = 19 - h; y < 20; y++) px(x, y, y === 19 - h ? ljusa(fa[2], 0.3) : fa[2]); } P.rect(2, 17, 18, 3, fa[1]); P.rect(2, 17, 18, 1, ljusa(fa[1], 0.35)); }
    else if(g === 'rymd'){ P.rect(2, 2, 18, 18, fa[1]); P.ellips(9, 9, 8, 5, mix(fa[1], fa[2], 0.3)); P.ellips(10, 9, 5, 3, mix(fa[1], fa[2], 0.5)); for(let i = 0; i < 16; i++) px(2 + (hash(i, film.nr, 4) * 18 | 0), 2 + (hash(i, film.nr, 5) * 17 | 0), i & 3 ? F.gradde[0] : F.guld[0]); P.ellips(11, 25, 14, 7, fa[0]); for(let x = 2; x < 20; x++) for(let y = 16; y < 20; y++) if(P.get(x, y) === fa[0] && P.get(x, y - 1) !== fa[0]){ px(x, y, lj); break; } }
    else if(g === 'skrack'){ P.rect(2, 2, 18, 6, fa[1]); P.rect(2, 8, 18, 5, mix(fa[1], fa[0], 0.5)); P.ellips(15, 6, 3, 3, F.guld[0]); P.px(14, 5, F.gradde[0]); for(let x = 2; x < 20; x++){ const h = 3 + (x % 5 === 2 ? 3 : 0) + (x % 7 === 1 ? 2 : 0); P.rect(x, 20 - h, 1, h, fa[1]); } P.rect(2, 17, 18, 1, mix(fa[1], fa[2], 0.4)); }
    else { P.ellips(cx, cy, 8, 7, lj); P.rect(2, 17, 18, 3, fa[1]); P.rect(2, 17, 18, 1, ljusa(fa[1], 0.4)); for(const [x, y] of [[2, 2], [19, 2], [2, 19], [19, 19], [3, 2], [2, 3], [18, 2], [19, 3]]) px(x, y, fa[2]); }
    P.rect(1, 20, 20, 1, F.gradde[0]); stampa(P, 4, 4, motivbild(film));
    P.rect(3, 22, 16, 3, morka(fa[2], 0.1)); P.rect(3, 22, 16, 1, ljusa(fa[2], 0.2)); for(const [x, w] of [[5, 3], [9, 2], [12, 4]]) P.rect(x, 23, w, 1, F.gradde[0]); P.rect(5, 26, 12, 1, F.gradde[4]); P.rect(8, 27, 6, 1, F.gradde[3]);
    if(guld || g === 'premiar' || film.ram){ P.ram(1, 1, 20, 28, F.guld[2]); P.rect(1, 1, 20, 1, F.guld[0]); P.rect(1, 1, 1, 28, F.guld[1]); P.rect(20, 2, 1, 27, F.guld[3]); P.rect(1, 28, 20, 1, F.guld[4]); for(const [x, y] of [[1, 1], [20, 1], [1, 28], [20, 28]]) P.px(x, y, F.gradde[0]); }
    P.kontur(); return P.canvas(); });
}
export function affischTom(){ return minns('afftom', () => { const P = Pix(22, 30); P.rect(1, 1, 20, 28, F.tra[2]); P.rect(1, 1, 20, 1, F.tra[0]); P.rect(1, 1, 1, 28, F.tra[1]); P.rect(20, 2, 1, 27, F.tra[3]); P.rect(1, 28, 20, 1, F.tra[4]); P.rect(3, 3, 16, 24, F.gradde[2]); P.rect(3, 3, 16, 1, F.gradde[4]); P.rect(3, 3, 1, 24, F.gradde[3]); for(let y = 5; y < 26; y += 3) for(let x = 5 + (y & 1) * 2; x < 18; x += 4) P.px(x, y, F.gradde[3]);
  bm(P, 7, 9, ['..kkkk..', '.kkkkkk.', '.kk..kk.', '....kkk.', '...kkk..', '...kk...', '...kk...', '........', '...kk...', '...kk...'], { k: 0xb09058 }); P.kontur(); return P.canvas(); }); }

const SIFFRA = { 3: ['wwww', '...w', '.www', '...w', '...w', 'wwww'], 2: ['wwww', '...w', 'wwww', 'w...', 'w...', 'wwww'], 1: ['.ww.', 'www.', '.ww.', '.ww.', '.ww.', 'wwww'] };
// En filmruta på duken. fas: -3,-2,-1 = nedräkningen, annars scen × 2 + bild: varje film har sex scener i genrens
// färger (anslaget, resan, mötet, faran, natten och slutet) och varje scen två bilder som växlar.
const HUVUD = ['..kkkk..', '.kkkkkk.', '.kkkkkk.', '.kkkkkk.', '..kkkk..', '.kkkkkk.', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk'];
const scenFarg = (film, sc) => genreFarg(film)[(film.nr + (sc >= 3 ? 1 : 0)) & 1];
// färgen som duken lyser med i en scen (skenet på publiken)
export const filmfarg = (film, sc) => { const fa = scenFarg(film, sc); return sc === 3 ? fa[2] : sc === 5 ? mix(fa[0], fa[1], 0.5) : fa[0]; };
export function filmruta(film, dukNiva, fas){
  return minns('ruta:' + film.id + ':' + dukNiva + ':' + fas, () => { const d = dukMatt(dukNiva), P = Pix(d.w, d.h), cx = d.w >> 1, W = d.w, H = d.h;
    if(fas < 0){ P.rect(0, 0, W, H, 0xe4d6bc); for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const v = Math.atan2(y - H / 2, x - W / 2); if(v > -Math.PI / 2 && v < -Math.PI / 2 + Math.PI * 2 * (4 + fas) / 4) P.px(x, y, 0xcabb9e); } P.rect(cx, 0, 1, H, 0x8a8278); P.rect(0, H >> 1, W, 1, 0x8a8278); P.ellips(cx, H >> 1, 8, 8, 0x685f58); P.ellips(cx, H >> 1, 7, 7, 0xfff8ec); P.ellips(cx, H >> 1, 6, 6, 0xb0a898); P.ellips(cx, H >> 1, 5, 5, 0xfff8ec); bm(P, cx - 2, (H >> 1) - 3, SIFFRA[-fas], { w: 0x2a1c1e }); for(let y = 0; y < H; y += 4){ P.rect(1, y + 1, 2, 2, 0x443e3c); P.rect(W - 3, y + 1, 2, 2, 0x443e3c); } return P.canvas(); }
    const sc = fas >> 1, ph = fas & 1, fa = scenFarg(film, sc), M = motivbild(film), mot = (x, y) => stampa(P, x, y, M), lj = ljusa(fa[0], 0.6), my = Math.max(0, (H - 14) >> 1), hor = Math.round(H * 0.64), md = mix(fa[0], fa[1], 0.35);
    const kulle = (x0, br, hj, c) => { for(let x = Math.max(0, x0 - br); x < Math.min(W, x0 + br); x++){ const h = Math.round(Math.cos((x - x0) / br * Math.PI / 2) * hj); if(h > 0){ P.rect(x, hor - h, 1, h, c); P.px(x, hor - h, ljusa(c, 0.22)); } } };
    const moln = (x, y) => { P.rect(x + 2, y, 5, 1, lj); P.rect(x, y + 1, 10, 1, lj); P.rect(x + 1, y + 2, 7, 1, ljusa(fa[0], 0.35)); };
    const mark = (c) => { P.rect(0, hor, W, H - hor, c); P.rect(0, hor, W, 1, ljusa(c, 0.3)); for(let i = 0; i < W / 7; i++) P.rect(hash(i, film.nr, 61) * W | 0, hor + 2 + (hash(i, film.nr, 62) * (H - hor - 2) | 0), 3, 1, morka(c, 0.2)); };
    if(sc === 0){        // anslaget: motivet mitt i bild, solen bakom, kullar i två lager
      P.rect(0, 0, W, hor, fa[0]); P.rect(0, 0, W, 3, md); P.ellips(cx, hor - 2, 13, 9, ljusa(fa[0], 0.25)); P.ellips(cx, hor - 2, 9, 7, lj); moln(8 + ph, 4); moln(W - 22 - ph, 6); kulle(W * 0.16 | 0, 20, 5, mix(fa[2], fa[0], 0.35)); kulle(W * 0.86 | 0, 24, 6, mix(fa[2], fa[0], 0.35)); mark(fa[1]); mot(cx - 7, my + ph);
    } else if(sc === 1){ // resan: landskapet glider förbi, motivet rör sig från vänster
      P.rect(0, 0, W, hor, fa[0]); P.rect(0, 0, W, 2, md); moln((W * 0.5 | 0) - ph * 2, 2); kulle((W * 0.72 | 0) - ph, 18, 8, mix(fa[2], fa[0], 0.4)); kulle((W * 0.42 | 0) - ph, 24, 5, mix(fa[2], fa[0], 0.4)); kulle((W * 0.92 | 0) - ph * 2, 14, 5, fa[2]); mark(fa[1]);
      for(let x = 2 + (ph ? 0 : 4); x < W; x += 9) P.rect(x, H - 2, 5, 1, morka(fa[1], 0.35)); for(let i = 0; i < 3; i++) P.rect((W * 0.12 | 0) - i * 2 - ph, my + 4 + i * 3, 5, 1, lj);
      mot((W * 0.22 | 0) + ph * 3, my + 1); bm(P, W - 20 - ph, 3, ph ? ['w.w.w', '.w.w.'] : ['.w.w.', 'w.w.w'], { w: 0x2a1c1e });
    } else if(sc === 2){ // mötet: två huvuden mot varandra och motivet i ljuset mellan dem
      P.rect(0, 0, W, H, fa[1]); P.ellips(cx, H >> 1, 24, 13, mix(fa[1], fa[0], 0.4)); P.ellips(cx, H >> 1, 15, 10, mix(fa[1], fa[0], 0.75)); P.rect(0, H - 3, W, 3, morka(fa[2], 0.2)); P.rect(0, H - 3, W, 1, fa[2]);
      const a = H - 11 + ph, b = H - 11 + (1 - ph); bm(P, cx - 26, a, HUVUD, { k: 0x3a2230 }); bm(P, cx + 18, b, HUVUD, { k: 0x3a2230 }); P.rect(cx - 20, a + 1, 1, 4, fa[0]); P.px(cx - 19, a + 7, fa[0]); P.rect(cx + 19, b + 1, 1, 4, fa[0]); P.px(cx + 18, b + 7, fa[0]);
      mot(cx - 7, 1); bm(P, ph ? cx - 15 : cx + 11, 3, ['w..', 'www', '.w.'], { w: 0xfff8ec });
    } else if(sc === 3){ // faran: strålar, fartränder och ett motiv som skakar
      for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const v = Math.atan2((y - H / 2) * 2, x - W / 2) / Math.PI * 9 + ph * 0.5; P.px(x, y, (Math.floor(v + 18) & 1) ? fa[2] : morka(fa[2], 0.3)); }
      for(let i = 0; i < 7; i++){ const y = hash(i, film.nr, 24) * H | 0, x = ((hash(i, film.nr, 25) * W) + ph * 7) % W | 0; P.rect(x, y, 6 + (i & 3) * 2, 1, i & 1 ? fa[0] : lj); }
      P.ellips(cx, H >> 1, 11, 8, ljusa(fa[2], 0.3)); mot(cx - 7 + (ph ? 2 : -1), my + (ph ? 0 : 1)); bm(P, cx + (ph ? -16 : 11), my + 2, ['.w.w.', 'wwww.', '.wwww', '.w.w.'], { w: 0xfff0a0 });
    } else if(sc === 4){ // natten: stjärnhimmel, stor måne och silhuetter
      const n1 = morka(fa[1], 0.25); P.rect(0, 0, W, H, n1); P.rect(0, hor - 5, W, 5, mix(n1, fa[0], 0.25)); for(let i = 0; i < 20; i++) P.px(hash(i, film.nr, 34) * W | 0, hash(i, film.nr, 35) * (hor - 1) | 0, (i + ph) & 3 ? mix(n1, lj, 0.6) : 0xfff8ec);
      P.ellips(W * 0.24 | 0, 7, 6, 6, mix(n1, 0xfff8ec, 0.25)); P.ellips(W * 0.24 | 0, 7, 4, 4, 0xfff1d6); P.px((W * 0.24 | 0) - 1, 6, 0xe0d0b0); P.px((W * 0.24 | 0) + 2, 8, 0xe0d0b0); kulle(W * 0.5 | 0, 30, 4, morka(fa[2], 0.3)); kulle(W * 0.9 | 0, 18, 7, morka(fa[2], 0.3)); mark(morka(fa[2], 0.45)); mot((W * 0.6 | 0) - ph * 2, my + 1);
    } else {             // slutet: solnedgång i band, motivet i solen och glitter runt om
      const b = [ljusa(fa[0], 0.3), fa[0], mix(fa[0], fa[1], 0.33), mix(fa[0], fa[1], 0.66)]; b.forEach((c, i) => P.rect(0, i * hor / 4 | 0, W, (hor / 4 | 0) + 1, c)); P.ellips(cx, hor, 14, 10, ljusa(fa[0], 0.5)); P.ellips(cx, hor, 11, 8, 0xfff1d6); mark(fa[1]); for(let i = 0; i < 4; i++) P.rect(cx - 9 + i * 2 + (ph ? 1 : 0), hor + 1 + i * 2, 18 - i * 4, 1, ljusa(fa[0], 0.3));
      mot(cx - 7, my - 1); for(const [x, y] of [[cx - 18, 3], [cx + 15, 5], [cx - 27, 9], [cx + 25, 2], [cx - 34, 4], [cx + 33, 8]]) bm(P, x + ph, y + (x & 1 ? ph : 0), (x + ph) & 1 ? ['.w.', 'www', '.w.'] : ['...', '.w.', '...'], { w: 0xfff8ec });
    }
    if(film.genre === 'stum'){ const sx = (hash(fas, film.nr, 9) * W) | 0; P.rect(sx, 0, 1, H, 0xfff8ec, 0.5); P.px((sx * 7 + 5) % W, (sx * 3) % H, 0x2a1c1e); P.px((sx * 5 + 11) % W, (sx * 7 + 3) % H, 0x2a1c1e); }
    for(const [x, y] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) P.px(x, y, K);
    return P.canvas(); });
}

// ---------- ridån och projektorn (a6) ----------
// ena halvan av ridån framför duken, b bildpunkter bred (ritad för vänster sida, vecken räknas från ytterkanten)
const VECK = [1, 0, 0, 1, 2, 3, 4, 3];
export function rida(b, h){ return minns('rida:' + b + ':' + h, () => { const P = Pix(b, h), r = F.sammet;
  for(let x = 0; x < b; x++){ const t = VECK[x & 7]; for(let y = 0; y < h; y++) P.px(x, y, r[y < 2 || y > h - 6 ? Math.min(4, t + 1) : t]); }
  P.rect(b - 1, 0, 1, h, r[4]); if(b > 2) P.rect(b - 2, 0, 1, h - 3, F.guld[2]);
  for(let x = 0; x < b; x++){ P.px(x, h - 3, F.guld[(x & 7) < 4 ? 0 : 1]); P.px(x, h - 2, x & 1 ? F.guld[2] : F.guld[1]); P.px(x, h - 1, x & 1 ? F.guld[4] : F.guld[3]); }
  return P.canvas(); }); }
// projektorn som hänger i taket längst bak i salongen, sedd uppifrån med linsen mot duken (16×14)
export function projektor(lyser){ return minns('proj:' + (lyser | 0), () => { const P = Pix(18, 16), m = F.mork, st = F.sten;
  rund(P, 2, 5, 14, 10, [m[0], m[1], m[3]]); P.rect(3, 6, 12, 1, ljusa(m[0], 0.2)); P.rect(3, 13, 12, 1, m[2]);
  for(const x of [5, 12]){ boll(P, x, 9, 3, 3, [st[0], st[1], st[2], st[3]]); P.px(x, 9, K); for(const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) P.px(x + a, 9 + b, st[4]); }
  P.rect(6, 2, 6, 4, st[2]); P.rect(6, 2, 1, 4, st[0]); P.rect(11, 2, 1, 4, st[4]); P.rect(7, 1, 4, 2, lyser ? F.guld[0] : F.petrol[3]); if(lyser) P.rect(8, 1, 2, 1, 0xffffff); else P.px(7, 1, F.petrol[0]);
  P.px(14, 12, lyser ? 0xa8d65a : F.sammet[1]); P.rect(8, 12, 2, 1, F.guld[1]);
  P.kontur(); return P.canvas(); }); }
// det stora låset som sitter på en nybyggd salong tills den avtäcks (a7), 26×30
export function storLas(){ return minns('storlas', () => { const P = Pix(26, 30), gu = F.guld, st = F.sten;
  for(let y = 1; y < 14; y++) for(let x = 5; x < 21; x++){ const dx = x - 12.5, dy = y - 9, d = Math.hypot(dx, dy * 0.95); if(y < 9 ? d <= 8 && d > 4.2 : (x < 9 || x > 16)){ const l = y < 9 ? (d > 7 ? (dx + dy < -2 ? 0 : 2) : d < 5 ? 3 : 1) : [0, 1, 1, 3][(x - (x < 9 ? 5 : 17)) & 3]; P.px(x, y, st[l]); } }
  rund(P, 2, 12, 22, 17, [gu[0], gu[1], gu[3]]); P.rect(3, 13, 20, 1, gu[0]); P.rect(3, 26, 20, 2, gu[2]); P.rect(20, 14, 3, 13, gu[2]); P.ram(5, 15, 16, 11, gu[3]); P.rect(6, 25, 15, 1, gu[0]); P.rect(20, 16, 1, 10, gu[0]);
  for(const [x, y] of [[4, 14], [21, 14], [4, 26], [21, 26]]){ P.px(x, y, gu[0]); P.px(x + 1, y + 1, gu[4]); }
  P.ellips(13, 19, 2, 2, K); P.rect(12, 20, 2, 4, K); P.px(12, 18, F.mork[0]); P.rect(5, 15, 1, 5, gu[0]);
  P.kontur(); return P.canvas(); }); }

// ---------- appikonen (64×64, förstoras ×16): en bägare popcorn i strålkastarljus framför ridån och duken ----------
const KORN = [['..wwww...', '.wwwwwww.', 'wwwYYwwwx', 'wwYggYwwx', 'wwwYwwwxx', '.wwwwxxwx', '..xwwxwx.', '...xx.x..'], ['...www...', '.wwwwwww.', 'wwwwwYYwx', 'wwwwYggYx', '.xwwwYYwx', 'xwwwwwwxx', '.xxwwwxx.', '...xxx...'], ['.www.ww..', 'wwwwwwwwx', 'wYYwwwwwx', 'YggYwwwxx', 'wYYwwwwx.', 'xwwwwwwwx', '.xxwwxxx.', '..xx.x...']];
export function appikon(){
  return minns('appikon', () => { const P = Pix(64, 64), s = F.sammet, g = F.guld;
    P.rect(0, 0, 64, 64, s[4]);
    // duken lyser bakom bägaren, med strålar
    P.rect(8, 8, 48, 42, K); P.rect(10, 10, 44, 38, F.petrol[2]); for(let y = 10; y < 48; y++) for(let x = 10; x < 54; x++){ const v = Math.atan2(y - 34, x - 32) / Math.PI * 9; if((Math.floor(v + 18) & 1) === 0) P.px(x, y, F.petrol[1]); if(Math.hypot(x - 32, (y - 28) * 1.1) < 17) P.px(x, y, F.petrol[(Math.floor(v + 18) & 1) ? 1 : 0]); }
    // ridån på sidorna, uppknuten, och kappan överst
    const VK = [1, 0, 0, 1, 2, 3, 4, 3]; for(let y = 6; y < 56; y++){ const w = y < 34 ? 17 - Math.round(Math.pow((y - 6) / 28, 1.5) * 8) : 9 + Math.round(Math.min(1, (y - 34) / 16) * 4); for(let x = 0; x < w; x++){ const t = VK[Math.floor(x / w * 16) & 7]; P.px(x, y, s[t]); P.px(63 - x, y, s[Math.min(4, t + ((x / w * 16) & 7 ? 0 : 1))]); } P.px(w, y, s[4]); P.px(63 - w, y, s[4]); }
    for(const x of [0, 54]){ P.rect(x, 33, 10, 3, g[1]); P.rect(x, 33, 10, 1, g[0]); P.rect(x, 35, 10, 1, g[3]); } bm(P, 8, 36, ['yYg', 'YgG', 'gGH', 'g.G'], BP); bm(P, 53, 36, ['yYg', 'YgG', 'gGH', 'g.G'], BP);
    for(let x = 0; x < 64; x++){ const u = x % 16, b = Math.round(Math.sin((u + .5) / 16 * Math.PI) * 6) + 5, t = u < 3 ? 1 : u < 7 ? 0 : u < 12 ? 1 : 2; P.rect(x, 0, 1, b, s[t]); if(u > 2 && u < 13) P.px(x, b - 4, s[2]); P.px(x, b, g[u < 8 ? 0 : 1]); P.px(x, b + 1, x & 1 ? g[2] : g[1]); P.px(x, b + 2, x & 1 ? g[4] : g[3]); }
    // scengolvet
    P.rect(0, 54, 64, 10, F.tra[2]); P.rect(0, 54, 64, 1, F.tra[0]); P.rect(0, 55, 64, 1, F.tra[1]); for(let x = 5; x < 64; x += 11) P.linje(32 + (x - 32) * 0.86, 56, x, 63, F.tra[3]); P.rect(0, 62, 64, 2, F.tra[3]); P.ellips(32, 60, 18, 3, F.tra[3]); P.ellips(33, 61, 15, 2, F.tra[4]);
    // bägaren med popcorn i ett eget lager, så att den får kontur
    const Q = Pix(64, 64), bx = 17, by = 31, bw = 30, bh = 29;
    for(let y = 0; y < bh; y++){ const ins = Math.round(y / bh * 5); for(let x = ins; x < bw - ins; x++){ const u = (x - ins) / (bw - 2 * ins), f = Math.floor(u * 7), vit = f & 1, r = vit ? F.gradde : [0xff9a7c, 0xe8503c, 0xc43834, 0x962a32]; Q.px(bx + x, by + y, r[u < 0.1 ? 0 : u < 0.62 ? (vit ? 0 : 1) : u < 0.84 ? (vit ? 1 : 2) : vit ? 3 : 3]); } }
    Q.rect(bx + 5, by + bh - 1, bw - 10, 1, F.sammet[3]);
    for(const [x, y, n] of [[27, 6, 0], [21, 10, 1], [33, 10, 2], [27, 13, 2], [16, 16, 0], [38, 16, 1], [22, 18, 1], [33, 18, 0], [12, 23, 2], [42, 23, 0], [18, 24, 0], [27, 23, 1], [36, 24, 2]]){ const Z = Pix(11, 10); bm(Z, 1, 1, KORN[n], { w: F.gradde[0], Y: g[0], g: g[1], x: 0xf2cc78 }); for(let j = 0; j < 10; j++) for(let i = 0; i < 11; i++){ if(Z.get(i, j) >= 0) Q.px(x + i, y + j, Z.get(i, j)); else if(Z.get(i, j - 1) >= 0 || Z.get(i - 1, j) >= 0) if(Q.get(x + i, y + j) >= 0) Q.px(x + i, y + j, 0xd8a050); } }
    Q.rect(bx - 1, by - 1, bw + 2, 3, F.gradde[0]); Q.rect(bx - 1, by + 1, bw + 2, 1, F.gradde[2]); Q.rect(bx, by + 2, bw, 1, 0x962a32, 0.5); Q.rect(bx + bw - 5, by - 1, 6, 2, F.gradde[2]);
    // guldstjärnan på bägaren
    Q.ellips(32, 46, 8, 8, g[3]); Q.ellips(32, 46, 7, 7, F.gradde[0]); bm(Q, 26, 40, ['.....yy......', '.....yY......', '....yyYg.....', '....yYYg.....', 'yyyyyYYggggG.', '.yYYYYYgggG..', '..yYYYgggG...', '...yYYgggG...', '..yYYYggggG..', '..yYYG.GggG..', '.yYG.....GG..'], BP);
    Q.kontur(); stampa(P, 0, 0, Q);
    // popcorn i luften och glitter
    for(const [x, y, n] of [[11, 14, 1], [46, 11, 0], [50, 27, 2]]){ const Z = Pix(8, 7); popcorn(Z, 1, 1, n); Z.kontur(); stampa(P, x, y, Z); } for(const [x, y] of [[15, 25], [49, 20], [20, 13]]) bm(P, x - 1, y - 1, ['.w.', 'www', '.w.'], { w: 0xfffbe0 });
    return P.canvas(); });
}
export const nyaMotiv = (m) => Object.assign(MOTIV, m);
