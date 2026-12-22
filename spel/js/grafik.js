// Idle Cinema: Popcorn Empire – all grafik, ritad i kod med window.ARK (kit.js) i Drömgården-stilen:
// 1 bildpunkt = 2×2 skärmpixlar överallt, ljus uppifrån vänster, ramper med 3–5 toner, platta ytor,
// sel-out-kontur (aldrig svart), varma färger och gräddvitt i stället för vitt. Inga bildfiler.
// Biografens egen palett (KONCEPT.md): #2a1c1e, #8a3b2e (sammet), #fff1d6 (grädde), #e8b04a (guld), #4a8fa0 (petrol).
const A = window.ARK, { Pix, PAL, mix, mul, hash } = A;
export const T = 16;                                   // en ruta i bildpunkter
export const F = {
  sammet: [0xd46a54, 0xb04c3c, 0x8a3b2e, 0x6a2a24, 0x4a1c1c],
  gradde: [0xfff8ec, 0xfff1d6, 0xecd9b0, 0xcdb688, 0x9c8458],
  guld:   [0xfff0a0, 0xf6cc62, 0xe8b04a, 0xc08a30, 0x8f6220],
  petrol: [0x9ad0d4, 0x6aaab6, 0x4a8fa0, 0x356e80, 0x24505e],
  mork:   [0x6a4c4e, 0x4a3436, 0x3a2628, 0x2a1c1e],
  natt:   [0x5a5a8c, 0x3c3c68, 0x2a2848, 0x1e1a30],
  rosa:   [0xffc8c0, 0xf49aa0, 0xd06a80],
  gron:   PAL.gras, tra: PAL.tra, sten: PAL.sten, lila: PAL.lila, bla: PAL.bla,
};
const K = F.mork[3];
const CACHE = new Map();
const minns = (k, f) => { let c = CACHE.get(k); if(!c){ c = f(); CACHE.set(k, c); } return c; };

// ---------- hjälpare ----------
// en låda med ljus över- och vänsterkant och mörk under- och högerkant (ramp: ljus, bas, skugga)
function lada(P, x, y, w, h, r){ P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y, 1, h, r[2]); }
// en bild ur textrader: varje tecken slås upp i pal, '.' är tomt
function bm(P, x, y, rader, pal){ for(let j = 0; j < rader.length; j++){ const r = rader[j]; for(let i = 0; i < r.length; i++){ const c = pal[r[i]]; if(c != null) P.px(x + i, y + j, c); } } }
const BP = { k: F.mork[2], K, w: F.gradde[0], W: F.gradde[2], g: F.guld[2], y: F.guld[0], G: F.guld[3], H: F.guld[4], r: F.sammet[1], R: F.sammet[3], o: F.sammet[0],
  t: F.petrol[1], T: F.petrol[3], c: F.petrol[0], b: F.tra[2], B: F.tra[4], l: F.tra[0], e: F.sten[1], E: F.sten[3], p: F.rosa[1], P: F.rosa[2],
  n: F.gron[1], N: F.gron[3], m: F.gron[0], v: F.lila[1], V: F.lila[2], u: F.bla[1], U: F.bla[2], s: 0xf4c098, S: 0xd8986e, d: F.mork[1] };

// ---------- ikoner (12×12 + kontur = 14×14, ritas ×2) ----------
const IK = {
  mynt: ['...gggggg...', '..gyyyyyyG..', '.gyyggggggG.', 'gyygyyGgggGH', 'gyggyGggggGH', 'gyggyGggggGH', 'gyggyGggggGH', 'gyggyGggggGH', 'gyggGGggggGH', '.ggggggggGH.', '..GGGGGGGH..', '...HHHHHH...'],
  stjarna: ['.....yy.....', '.....yy.....', '....yygg....', '....yygg....', 'yyyyyyggggGG', '.yyyggggggG.', '..yggggggG..', '...gggggG...', '..yggggggG..', '..ygggGgGG..', '.yggG..GgGG.', '.gG......GG.'],
  stjarnaGra: ['.....WW.....', '.....WW.....', '....WWee....', '....WWee....', 'WWWWWWeeeeEE', '.WWWeeeeeeE.', '..WeeeeeeE..', '...eeeeeE...', '..WeeeeeeE..', '..WeeeEeEE..', '.WeeE..EeEE.', '.eE......EE.'],
  biljett: ['............', '.yyyyyyyyyy.', 'yygggGgggggG', 'ygggggGggggG', '.gggyyGgyggG', '.ggyyyGgyggG', '.gggyyGgyggG', 'ygggggGggggG', 'ygggGgGggggG', '.GGGGGGGGGG.', '............', '............'],
  bygg: ['.......eee..', '......eeeeE.', '.....eeeeeE.', '....lbeeeE..', '...lbBeeE...', '..lbB..E....', '.lbB........', 'lbB.........', 'bB..........', 'B...........', '............', '............'],
  film: ['kkkkkkkkkkkk', 'kwkwkwkwkwkk', 'kkkkkkkkkkkk', 'kttttttttttk', 'ktcctttttttk', 'ktcttttttTtk', 'kttttttTTTtk', 'ktttTTTTTTtk', 'kttttttttttk', 'kkkkkkkkkkkk', 'kwkwkwkwkwkk', 'kkkkkkkkkkkk'],
  folk: ['....bbbb....', '...bbbbbb...', '...bssssb...', '...sksskS...', '...sssssS...', '....sssS....', '..rrwwwwrR..', '.rrrwwwwrrR.', '.rrrrwwrrrR.', '.srrrrrrrRs.', '..rrrrrrRR..', '..RRRRRRRR..'],
  butik: ['..wr.wr.wr..', '.wwrwwrwwrW.', '.wrrwrrwrrW.', '.yyyyyyyyyy.', '..wrwrwrwr..', '..wrwrwrwR..', '..wrwrwrwR..', '..wrwrwrwR..', '...rwrwrR...', '...rwrwrR...', '...rwrwrR...', '...RRRRRR...'],
  popcorn: ['...ww.ww....', '..wwwywww...', '.wwywwwyww..', '.wwwwywwwW..', '.rrwwrrwwr..', '.rrwwrrwwR..', '.rrwwrrwwR..', '..rwwrrwR...', '..rwwrrwR...', '..rwwrrwR...', '..RWWRRWR...', '............'],
  lask: ['.......kk...', '......kk....', '..wwwwkwww..', '.wwwwwwwwwW.', '..tttttttT..', '..tcttttTT..', '..tcttttTT..', '..tcwwwtTT..', '...tcttTT...', '...tcttTT...', '...ttttTT...', '...TTTTTT...'],
  godis: ['............', '..p......p..', '.pPp.rr.pPp.', '.pPprrorpPp.', '..prroorrp..', '..rrorroRr..', '..rroroRRr..', '..prrrRRrp..', '.pPprRRrpPp.', '.pPp.RR.pPp.', '..P......P..', '............'],
  gava: ['...rr..rr...', '..rRrrrrRr..', '...rrrrrr...', '.gggggrggggG', '.gyyygrgyygG', '.GGGGGrGGGGH', '..tctTrtttT.', '..tcttrtttT.', '..ttttrtttT.', '..ttttrtttT.', '..tTTTrTTTT.', '..TTTTRTTTT.'],
  meny: ['............', '..www..www..', '..wwW..wwW..', '..wwW..wwW..', '..wwW..wwW..', '..wwW..wwW..', '..wwW..wwW..', '..wwW..wwW..', '..wwW..wwW..', '..WWW..WWW..', '............', '............'],
  las: ['....eeee....', '...eEEEEe...', '..eE....Ee..', '..eE....Ee..', '.gggggggggG.', '.gyyyyyyygG.', '.gyggkkgggG.', '.gyggkkgggG.', '.gygggkgggG.', '.gyggggggGG.', '.gGGGGGGGGH.', '..HHHHHHHH..'],
  bock: ['............', '..........n.', '.........nnN', '........nnN.', '.......nnN..', '.n....nnN...', '.nn..nnN....', '..nnnnN.....', '...nnN......', '....N.......', '............', '............'],
  kryss: ['............', '.ww......ww.', '.wwW....wwW.', '..wwW..wwW..', '...wwWwwW...', '....wwwW....', '....wwwW....', '...wwWwwW...', '..wwW..wwW..', '.wwW....wwW.', '.WW......WW.', '............'],
  kugg: ['....eeee....', '.ee.eeeE.ee.', '.eeeeeeeeeE.', '..eeeEEeeE..', 'eeeeE..EeeeE', 'eeeE....eeeE', 'eeeE....eeeE', 'eeeeE..eeeEE', '..eeeeeeeE..', '.eeeEeeEeeE.', '.EE.eeeE.EE.', '....EEEE....'],
  ljud: ['......e.....', '.....ee..t..', '....eee...t.', 'eeeeeee.t.t.', 'eeeeeee..tt.', 'eeeeeee..tt.', 'eeeeeee..tt.', 'EEEEeee.t.t.', '....Eee...t.', '.....Ee..t..', '......E.....', '............'],
  musik: ['....pppppppp', '....pppppppP', '....pP....pP', '....pP....pP', '....pP....pP', '....pP....pP', '....pP....pP', '..pppP..pppP', '.ppppP.ppppP', '.ppppP.ppppP', '..PPP...PPP.', '............'],
  guide: ['...tttttt...', '..tccttttT..', '.tcttwwtttT.', '.ttttwwtttT.', '.tttttttttT.', '.tttwwwtttT.', '.ttttwwtttT.', '.ttttwwtttT.', '.tttwwwwttT.', '..ttttttTT..', '...TTTTTT...', '............'],
  sprak: ['...tttttt...', '..tcntttnT..', '.tcnnnttnnT.', '.tnnnnttttT.', '.ttnnttttnT.', '.tttntttnnT.', '.ttttttnnnT.', '.tnttttnnTT.', '.tnnttttTT..', '..tttttTT...', '...TTTTT....', '............'],
  fler: ['............', '..eeeeeeee..', '.eeeeeeeeeE.', 'eekeeeeereeE', 'ekkkeeeeeeeE', 'eekeeeereueE', 'eeeeeeeeeeeE', 'eeEEEEEEeeeE', 'eeE....EeeeE', '.EE.....EEE.', '............', '............'],
  kompis: ['..bbb...lll.', '.bbbbb.lllll', '.bsssb.lsssl', '.sksks.sksks', '.sssss.sssss', '..sss...sss.', '.ttttt.rrrrr', 'tttttttrrrrr', 'tttttTTrrrrR', 'tttttTTrrrrR', 'TTTTTT.RRRRR', '............'],
  betyg: ['............', '..rr....rr..', '.roor..rrrR.', 'rooorrrrrrrR', 'roorrrrrrrrR', 'rrrrrrrrrrrR', '.rrrrrrrrrR.', '..rrrrrrrR..', '...rrrrrR...', '....rrrR....', '.....rR.....', '............'],
  aterstall: ['....tttt....', '..ttttttt.t.', '.ttT....tttT', '.tT......ttT', 'ttT....ttttT', 'ttT.....TTT.', 'ttT.........', '.tt......tT.', '.ttt....ttT.', '..ttttttTT..', '....TTTT....', '............'],
  skold: ['.tttttttttT.', '.tccttttttT.', '.tcttwwtttT.', '.tttwwwwttT.', '.tttwwwwttT.', '.ttttwwtttT.', '.tttttttttT.', '..tttttttT..', '..tttttttT..', '...tttttT...', '....tttT....', '.....TT.....'],
  kassa: ['..gggggggg..', '.gyyyyyyyyG.', '.gkkkkkkkkG.', '.gkwkwkwkkG.', '.gkkkkkkkkG.', 'rrrrrrrrrrrR', 'roowwrwwrrrR', 'rrrwwrwwrrrR', 'rrrrrrrrrrrR', 'rrrggggggrrR', 'rRRGGGGGGRRR', '............'],
  stol: ['..rrrrrrrr..', '.rooorrrrrR.', '.roorrrrrrR.', '.rrrrrrrrrR.', '.rrrrrrrrrR.', '.rrrrrrrrRR.', 'bbrrrrrrRRbB', 'bbrrrrrrrrbB', 'bbrooorrrRbB', 'bbRRRRRRRRbB', '.bB......bB.', '.BB......BB.'],
  duk: ['gggggggggggG', 'gwwwwwwwwwwG', 'gwwwwwcccwwG', 'gwwwwccccwwG', 'gwwyywccwwwG', 'gwyyyywwwWwG', 'gwwyywwWWWwG', 'gwwwwWWWWWwG', 'gGGGGGGGGGGH', '.....bB.....', '....bbBB....', '...BBBBBB...'],
  kvast: ['.........lb.', '........lbB.', '.......lbB..', '......lbB...', '.....lbB....', '....lbB.....', '...yyyG.....', '..yyyyyG....', '.yyygygG....', '.ygygygG....', '.gGgGgG.....', '............'],
  klocka: ['...wwwwww...', '..wwwwwwwW..', '.wwwwkwwwwW.', 'wwwwwkwwwwwW', 'wwwwwkwwwwwW', 'wwwwwkkkkwwW', 'wwwwwwwwwwwW', 'wwwwwwwwwwwW', '.wwwwwwwwwW.', '..wwwwwwwW..', '...WWWWWW...', '............'],
  premiar: ['y....yy....y', '.y...yy...y.', '..y.yyyy.y..', '....yggy....', '.yyyyggyyyy.', 'yyggggggggyy', '.yyggggggyy.', '...yggggy...', '..yyggggyy..', '.y.ygyygy.y.', 'y..yy..yy..y', '............'],
  kassaskap: ['eeeeeeeeeeeE', 'eEEEEEEEEEeE', 'eEeeeeeeeEeE', 'eEeegggeeEeE', 'eEeggyggeEeE', 'eEegykkgeEeE', 'eEeggkggeEeE', 'eEeegggeeEeE', 'eEeeeeeeeEeE', 'eEEEEEEEEEeE', 'eeeeeeeeeeeE', '.EE......EE.'],
  eld: ['.....r......', '....rr......', '....rrr..r..', '...rrorr.rr.', '..rroorrrrr.', '..rooyorrrR.', '.rrooyyorrR.', '.rroyyyoorR.', '.rroyyyyorR.', '..rroyyorR..', '...rrrrRR...', '............'],
  pil: ['.....ww.....', '....wwwW....', '...wwwwwW...', '..wwwwwwwW..', '.wwwwwwwwwW.', '.WWWwwwWWWW.', '....wwwW....', '....wwwW....', '....wwwW....', '....wwwW....', '....WWWW....', '............'],
  uppgr: ['.....nn.....', '....nnnN....', '...nnnnnN...', '..nnnnnnnN..', '.nnnnnnnnnN.', '.NNNnnnNNNN.', '....nnnN....', '....nnnN....', '....nnnN....', '....nnnN....', '....NNNN....', '............'],
  flytta: ['.....ww.....', '....wwww....', '.....ww.....', '..w..ww..w..', '.ww..ww..ww.', 'wwwwwwwwwwww', 'wwwwwwwwwwww', '.ww..ww..ww.', '..w..ww..w..', '.....ww.....', '....wwww....', '.....ww.....'],
  lada: ['............', '.bbbbbbbbbb.', '.blllllllbB.', '.bllllllbbB.', '.bBBBBBBBBB.', '.blllbblllB.', '.blllggllbB.', '.bllllllbbB.', '.bllllllbbB.', '.bbbbbbbbbB.', '.BBBBBBBBBB.', '............'],
  dekor: ['....mmn.....', '..mmnmnnm...', '.mnnnmnnnmN.', '.mnnnnnnnnN.', '..nnnNnnnN..', '...nNnNnN...', '....NbN.....', '...rrrrrr...', '...roorrR...', '...rrrrrR...', '....rrrR....', '....RRRR....'],
  rum: ['.....rr.....', '....rrrr....', '...rrrrrr...', '..rrrrrrrR..', '.rrrrrrrrrR.', 'wwwwwwwwwwwW', 'wwttwwwwttwW', 'wwtcwbbwtcwW', 'wwwwwblwwwwW', 'wwwwwbbwwwwW', 'WWWWWbBWWWWW', '............'],
  notis: ['.....gg.....', '....gyyg....', '...gyyggG...', '...gyggGG...', '..gyygggGG..', '..gygggggG..', '..gygggggG..', '.gyyggggggG.', '.gggggggggG.', '.GGGGGGGGGG.', '....gggG....', '.....GG.....'],
  info: ['...wwwwww...', '..wwwwwwwW..', '.wwwwkkwwwW.', '.wwwwkkwwwW.', '.wwwwwwwwwW.', '.wwwkkkwwwW.', '.wwwwkkwwwW.', '.wwwwkkwwwW.', '.wwwkkkkwwW.', '..wwwwwwWW..', '...WWWWWW...', '............'],
  dela: ['........tt..', '.......tttT.', '.......tttT.', '.....ww.TT..', '..tt.w......', '.tttTw......', '.tttT.w.....', '..TT...ww...', '.......tttT.', '.......tttT.', '........TT..', '............'],
  smuts: ['............', '....W.......', '...wWW..b...', '..wwwWW.bB..', '..wWwWW.....', '...WWW..p...', '.b.....pPp..', 'bbB.....p...', '.B..e.......', '...eeE..W...', '....E..WwW..', '............'],
  turbo: ['......yyy...', '.....yygG...', '....yygG....', '...yygG.....', '..yyggggg...', '.yyyyyggG...', '....yygG....', '...yygG.....', '..yygG......', '..ygG.......', '.yG.........', '............'],
};
export const harIkon = (n) => !!IK[n];
export function ikon(n){ return minns('ik:' + n, () => { const P = Pix(14, 14); bm(P, 1, 1, IK[n] || IK.info, BP); P.kontur(); return P.canvas(); }); }

// små ikoner (7×7 + kontur = 9×9) som får plats i en textrad
const IKL = {
  stjarna: ['...y...', '..yyg..', 'yyyyggG', '.yyggG.', '.yygGG.', '.yg.gG.', '.g...G.'],
  mynt: ['..ggg..', '.gyyyG.', 'gyygggG', 'gygyggG', 'gygGggG', '.gggGG.', '..GGG..'],
  biljett: ['.......', 'yyyyyyy', 'gggGggG', '.gyGgy.', 'gggGggG', 'GGGGGGG', '.......'],
  bock: ['.......', '......n', '.....nN', 'n...nN.', 'nn.nN..', '.nnN...', '..N....'],
  pil: ['...w...', '..wwW..', '.wwwwW.', 'wwwwwwW', '..wwW..', '..wwW..', '..WWW..'],
  film: ['kkkkkkk', 'kwkwkwk', 'ktttttk', 'ktcttTk', 'ktttTTk', 'kwkwkwk', 'kkkkkkk'],
  eld: ['...r...', '..rr.r.', '.rror..', '.royor.', 'rryyorR', '.ryyrR.', '..rRR..'],
  folk: ['..bbb..', '.bbbbb.', '.sksks.', '..sss..', '.rrrrr.', 'rrwwwrR', 'rrrrrrR'],
};
export function ikonLiten(n){ return minns('ikl:' + n, () => { const P = Pix(9, 9); bm(P, 1, 1, IKL[n] || IKL.stjarna, BP); P.kontur(); return P.canvas(); }); }

// ---------- golv och väggar ----------
// Lobbyns golv: schackrutor i gräddvit sten med fogar, en ljus kant uppåt vänster, prickar i stenen, någon spricka
// och något skrapmärke, och en liten sammetsromb i vartannat kryss. Marken har ingen kontur.
const GL = [[0xfdf0d0, 0xf4e2ba, 0xecd6a8, 0xdcc292], [0xf0daac, 0xe4ca98, 0xdabe8a, 0xc8a874]];   // kant, bas, variant, fog
function golvLobby(P, x0, y0, w, h){
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const gx = x0 + x, gy = y0 + y, rx = gx >> 3, ry = gy >> 3, r = GL[(rx + ry) & 1 ? 0 : 1], ix = gx & 7, iy = gy & 7, v = hash(rx, ry, 21), p = hash(gx, gy, 5);
    let c = v > 0.72 ? r[2] : r[1];
    if(ix === 7 || iy === 7) c = r[3]; else if(ix === 0 || iy === 0) c = r[0];
    else if(v < 0.07 && (ix === iy + 1 || (ix === iy && iy > 3)) && ix > 1 && ix < 7) c = r[3];
    else if(v > 0.9 && iy === 4 && ix > 1 && ix < 5) c = r[3];
    else if(p < 0.03) c = r[0]; else if(p > 0.965) c = r[3];
    const ax = (gx + 1) & 15, ay = (gy + 1) & 15, dx = ax === 15 ? -1 : ax, dy = ay === 15 ? -1 : ay;
    if(dx <= 1 && dy <= 1 && Math.abs(dx) + Math.abs(dy) <= 1) c = dx === 0 && dy === 0 ? F.sammet[1] : F.sammet[2];
    P.px(gx, gy, c); }
}
// Salongens heltäckningsmatta: ett rombnät med en liten stjärna i varje romb och en guldprick i varje kryss
function mattaSal(P, x0, y0, w, h, ton = 0){
  const bas = [0x6a2a24, 0x54304a, 0x24505e, 0x4a2c5c][ton], lj = mix(bas, 0xffe0c0, 0.2), lj2 = mix(bas, 0xffe0c0, 0.08), mo = mul(bas, 0.8), gu = mix(bas, F.guld[2], 0.45);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const gx = x0 + x, gy = y0 + y, mx = gx & 15, my = gy & 15, d = Math.abs(mx - 8) + Math.abs(my - 8), p = hash(gx, gy, 9);
    let c = bas;
    if(d === 8) c = mo; else if(d >= 15) c = gu; else if(d === 0) c = gu; else if(d === 1) c = lj; else if(d === 4 && (mx === 8 || my === 8)) c = lj2;
    else if(p < 0.05) c = lj2; else if(p > 0.955) c = mo;
    P.px(gx, gy, c); }
}
// korridoren: brädgolv med fogar och en röd löpare med guldkant och medaljonger
const LOPARE = { 5: '..oo..', 6: '.oyyo.', 7: '.oyGo.', 8: '..oo..', 13: '.d..d.' };
function korridor(P, x0, y0, h){
  for(let y = 0; y < h; y++){ const gy = y0 + y;
    for(const x of [0, 1, 2, 13, 14, 15]){ const fog = ((gy + (x > 8 ? 4 : 0)) & 7) === 7; P.px(x0 + x, gy, fog ? F.tra[3] : hash(x0 + x, gy >> 1, 3) > 0.78 ? F.tra[1] : F.tra[2]); }
    P.px(x0, gy, F.tra[1]); P.px(x0 + 15, gy, F.tra[4]); if((gy & 7) === 3){ P.px(x0 + 1, gy, F.tra[4]); P.px(x0 + 14, gy, F.tra[0]); }
    P.rect(x0 + 3, gy, 10, 1, F.sammet[2]); P.px(x0 + 3, gy, F.guld[(gy & 3) === 1 ? 0 : 2]); P.px(x0 + 12, gy, F.guld[3]); P.px(x0 + 4, gy, F.sammet[1]); P.px(x0 + 11, gy, F.sammet[3]);
    const m = LOPARE[gy & 15]; if(m) bm(P, x0 + 5, gy, [m], { o: F.sammet[1], y: F.guld[2], G: F.guld[4], d: F.sammet[3] });
    else if(hash(x0, gy, 19) > 0.7) P.px(x0 + 5 + (hash(x0, gy, 23) * 6 | 0), gy, F.sammet[3]); }
}
// sidoväggar sedda uppifrån: en murkrona av stenblock med fogar
function sidovagg(P, x0, y0, h){ const m = F.mork, mid = mix(m[1], m[0], 0.35);
  for(let y = 0; y < h; y++){ const gy = y0 + y, k = gy & 15;
    for(let x = 0; x < 16; x++){ let c = x === 0 || x === 3 ? m[0] : x === 15 || x === 12 ? m[2] : x < 3 || x > 12 ? m[1] : mid;
      if(k === 15 && x > 0 && x < 15) c = m[2]; else if(k === 0 && x > 3 && x < 12) c = m[0];
      else if(x > 3 && x < 12){ const p = hash(x0 + x, gy, 13); if(p < 0.05) c = m[0]; else if(p > 0.94) c = m[1]; }
      P.px(x0 + x, gy, c); } }
}
function vaggtopp(P, x, y, w){ const m = F.mork; P.rect(x, y, w, 4, m[1]); P.rect(x, y, w, 1, m[0]); P.rect(x, y + 1, w, 1, mix(m[1], m[0], 0.35)); P.rect(x, y + 3, w, 1, m[2]);
  for(let i = 0; i < w; i++) if(((x + i) & 15) === 15) P.rect(x + i, y + 1, 1, 2, m[2]); else if(hash(x + i, y, 27) > 0.9) P.px(x + i, y + 2, m[0]); }
// vägglampa: gräddvit skärm på en mässingsarm och en ljuskägla på väggen under den (två fasta toner, ingen toning)
function lampett(P, cx, y){
  for(let j = 0; j < 12; j++){ const b = 1 + (j >> 2); for(let i = -b; i <= b; i++){ const c = P.get(cx + i, y + 4 + j); if(c >= 0) P.px(cx + i, y + 4 + j, mix(c, 0xfff0a0, Math.abs(i) === b ? 0.14 : 0.3)); } }
  P.rect(cx - 1, y, 3, 2, F.gradde[1]); P.px(cx - 1, y, F.gradde[0]); P.px(cx, y, F.gradde[0]); P.rect(cx - 2, y + 2, 5, 1, F.gradde[2]); P.px(cx - 2, y + 2, F.gradde[0]); P.px(cx + 2, y + 2, F.gradde[4]); P.rect(cx - 2, y + 3, 5, 1, K);
  P.px(cx, y + 3, F.guld[0]); P.px(cx, y + 4, F.guld[2]); P.px(cx, y + 5, F.guld[4]); P.px(cx - 1, y + 5, F.guld[3]); P.px(cx + 1, y + 5, F.guld[3]);
}
// lobbyns vägg: petrolrandig tapet med små rosor, guldlist och träpanel med infällda speglar
function vaggLobby(P, x, y, w){
  vaggtopp(P, x, y, w); const pe = F.petrol, t1 = pe[2], t2 = 0x44869a, tl = 0x5c9cae, td = 0x3a7888;
  for(let i = 0; i < w; i++){ const gx = x + i, k = gx & 7;
    for(let j = 0; j < 15; j++){ let c = k < 4 ? t1 : t2; if(k === 0) c = tl; else if(k === 4) c = td;
      const jj = (j + (((gx >> 3) & 1) ? 4 : 0)) & 7;
      if(k === 2 && jj === 3) c = F.guld[3]; else if((k === 2 && (jj === 2 || jj === 4)) || ((k === 1 || k === 3) && jj === 3)) c = tl; else if(k === 6 && (j & 3) === 1) c = td;
      if(j === 0) c = pe[4]; else if(j === 1) c = mix(c, pe[4], 0.4);
      P.px(gx, y + 4 + j, c); }
    P.px(gx, y + 19, (gx & 3) === 0 ? F.guld[0] : F.guld[2]); P.px(gx, y + 20, F.guld[4]);
    const kk = gx % 12;
    for(let j = 0; j < 9; j++){ let c = F.tra[1];
      if(kk === 0) c = F.tra[3]; else if(kk === 1) c = F.tra[0];
      else if(kk >= 3 && kk <= 9 && j >= 2 && j <= 6){ c = F.tra[2]; if(j === 2 || kk === 3) c = F.tra[3]; else if(j === 6 || kk === 9) c = F.tra[0]; else if(hash(gx, j, 31) > 0.8) c = F.tra[1]; }
      else if(j === 0) c = F.tra[0]; else if(hash(gx, j, 33) > 0.9) c = F.tra[2];
      P.px(gx, y + 21 + j, c); }
    P.px(gx, y + 30, (gx & 15) === 8 ? F.tra[2] : F.tra[3]); P.px(gx, y + 31, F.tra[4]); }
}
// salongens vägg: sammetsdraperi i veck med fåll, guldkappa med uddar och tofsar
const VECK = [1, 0, 1, 2, 2, 3, 4, 3];
function vaggSal(P, x, y, w, ramp = F.sammet){
  vaggtopp(P, x, y, w);
  for(let i = 0; i < w; i++){ const gx = x + i, k = gx & 7, t = VECK[k];
    for(let j = 0; j < 26; j++){ let c = ramp[t]; if(j > 21 && (k === 1 || k === 2)) c = ramp[Math.min(4, t + 1)]; if(k === 4 && (j % 9) === 4) c = ramp[3]; if(j === 25) c = ramp[4]; else if(j === 24 && (k & 1)) c = F.guld[3];
      P.px(gx, y + 4 + j, c); }
    const u = gx % 8; P.px(gx, y + 4, F.guld[0]); P.px(gx, y + 5, (gx & 3) === 1 ? F.guld[1] : F.guld[2]); P.px(gx, y + 6, F.guld[4]);
    if(u >= 1 && u <= 6) P.px(gx, y + 7, F.guld[u === 1 ? 1 : 2]); if(u >= 2 && u <= 5) P.px(gx, y + 8, F.guld[3]); if(u === 3 || u === 4) P.px(gx, y + 9, F.guld[4]);
    if(u === 0){ P.px(gx, y + 7, F.guld[2]); P.px(gx, y + 8, F.guld[0]); P.px(gx, y + 9, F.guld[3]); } }
  P.rect(x, y + 30, w, 2, F.mork[2]); P.rect(x, y + 30, w, 1, F.mork[1]);
}
// valvet i väggen där korridoren går igenom (kolumn 10)
function valv(P, x, y){ korridor(P, x, y, 32); P.rect(x, y, 2, 32, F.guld[3]); P.rect(x, y, 1, 32, F.guld[1]); P.rect(x + 14, y, 2, 32, F.guld[4]); P.rect(x + 14, y, 1, 32, F.guld[2]); P.rect(x + 2, y, 12, 2, F.guld[2]); P.rect(x + 2, y + 2, 12, 1, F.guld[4]); P.rect(x + 2, y + 3, 12, 3, 0x1e1a14, 0.3); }

const DUK_W = [72, 84, 96, 110, 124], DUK_H = [17, 18, 19, 20, 22];   // a3: större bild redan på lakansduken
export const dukMatt = (n) => ({ w: DUK_W[n], h: DUK_H[n], x: 88 - DUK_W[n] / 2, y: 9 + (22 - DUK_H[n]) / 2 | 0 });

// Ett rums bakgrund (192 bildpunkter bred): vägg 2 rutor + golv `rader` rutor. Marken har ingen kontur.
export function rumBild(typ, o = {}){
  const rader = o.rader || 6, k = `rum:${typ}:${rader}:${o.duk | 0}:${o.guld | 0}:${o.matta | 0}` + krok.nyckel();
  return minns(k, () => {
    const H = (2 + rader) * T, P = Pix(192, H);
    sidovagg(P, 0, 0, H); sidovagg(P, 176, 0, H);
    korridor(P, 160, 32, rader * T);
    if(typ === 'lobby'){
      vaggLobby(P, 16, 0, 144); golvLobby(P, 16, 32, 144, rader * T);
      // neonskylten: en popcornbägare mellan två stjärnor
      lada(P, 74, 6, 28, 12, [F.mork[0], F.mork[2], K]);
      bm(P, 77, 8, ['.y....ww....y.', 'yyy..wwww..yyy', '.y...rwrw...y.', '.....rwrw.....', '......rw......'].map(r => r), { y: F.guld[0], w: F.gradde[0], r: 0xff9a84 });
      for(const cx of [44, 71, 105, 132]) lampett(P, cx, 8);
      P.rect(16, 32, 144, 2, 0x1e1a14, 0.22); P.rect(16, 34, 144, 1, 0x1e1a14, 0.1);
    } else if(typ === 'sal'){
      vaggSal(P, 16, 0, 144); mattaSal(P, 16, 32, 144, rader * T, 0);
      P.rect(16, 32, 144, 2, 0x1e1a14, 0.3);
      // gången längst ner och längs sidorna är lite ljusare
      for(let y = 32; y < H; y++) for(let x = 16; x < 160; x++) if(x < 30 || x >= 130 || y >= H - 16){ const kant = x === 29 || x === 130 || (y === H - 16 && x > 29 && x < 130); P.px(x, y, kant ? F.guld[4] : mix(P.get(x, y), 0xffe0c0, 0.1)); }
      P.rect(16, 34, 144, 1, 0x1e1a14, 0.14); lampett(P, 20, 12); lampett(P, 155, 12);
      // filmduken med ram
      const d = dukMatt(o.duk | 0), ram = o.guld ? F.guld : [F.mork[0], F.mork[1], F.mork[2], K, K];
      P.rect(d.x - 2, d.y - 2, d.w + 4, d.h + 4, ram[2]); P.rect(d.x - 2, d.y - 2, d.w + 4, 1, ram[0]); P.rect(d.x - 2, d.y - 2, 1, d.h + 4, ram[0]); P.rect(d.x - 2, d.y + d.h + 1, d.w + 4, 1, ram[4]); P.rect(d.x + d.w + 1, d.y - 2, 1, d.h + 4, ram[4]);
      P.rect(d.x, d.y, d.w, d.h, 0x322428); P.rect(d.x, d.y, d.w, 1, F.mork[1]); P.rect(d.x, d.y + d.h - 1, d.w, 1, K); P.rect(d.x + d.w - 1, d.y, 1, d.h, K);   // duken är mörk mellan filmerna
      for(let i = 0; i < 5; i++){ P.px(d.x + 6 + i, d.y + 7 - i, F.mork[1]); P.px(d.x + 10 + i, d.y + 8 - i, F.mork[1]); }
      for(const [a, b] of [[d.x - 2, d.y - 2], [d.x + d.w + 1, d.y - 2], [d.x - 2, d.y + d.h + 1], [d.x + d.w + 1, d.y + d.h + 1]]) P.px(a, b, o.guld ? F.gradde[0] : F.mork[0]);
      for(let x = d.x + 4; x < d.x + d.w - 2; x += 8) P.px(x, d.y - 2, o.guld ? F.guld[1] : F.mork[1]);
      // nödutgången i vänsterväggen vid gången
      const ey = H - 16; P.rect(0, ey - 2, 16, 16, F.mork[2]); P.rect(4, ey, 12, 12, F.tra[3]); P.rect(4, ey, 12, 1, F.tra[1]); P.rect(13, ey + 6, 2, 2, F.guld[1]);
      P.rect(2, ey - 8, 12, 6, F.gron[3]); P.rect(3, ey - 7, 10, 4, F.gron[1]); P.rect(5, ey - 6, 2, 2, F.gradde[0]); P.rect(8, ey - 6, 4, 1, F.gradde[0]); P.rect(8, ey - 5, 3, 1, F.gradde[0]);
    } else if(typ === 'arkad'){
      vaggSal(P, 16, 0, 144, [0x8c7ad0, 0x5a4a9c, 0x3c3c68, 0x2a2848, 0x1e1a30]); mattaSal(P, 16, 32, 144, rader * T, 2);
      for(let i = 0; i < 9; i++){ const x = 22 + i * 16; bm(P, x, 12, ['.c.', 'ccc', '.c.'], { c: [0xff9a84, F.guld[0], F.petrol[0]][i % 3] }); }
      // spelautomater längs väggen
      for(let i = 0; i < 5; i++){ const x = 22 + i * 22, fa = [F.sammet, F.petrol, F.guld, F.lila, F.gron][i];
        P.skugga(x + 8, 60, 9, 3); lada(P, x, 22, 16, 36, [fa[0], fa[2] ?? fa[1], fa[3] ?? fa[2]]); P.rect(x + 2, 25, 12, 10, K); P.rect(x + 3, 26, 10, 8, [0x6cc4e4, 0xa8d65a, 0xff9a84, 0xfff0a0, 0xe0b8f0][i]);
        P.px(x + 5, 28, F.gradde[0]); P.px(x + 9, 31, K); P.px(x + 6, 31, K); P.rect(x + 1, 37, 14, 4, F.mork[1]); P.px(x + 4, 38, 0xe8604c); P.px(x + 10, 38, F.guld[0]); P.px(x + 12, 38, F.petrol[0]); P.rect(x + 5, 46, 6, 6, K); }
      // airhockeybord
      P.skugga(140, 84, 14, 4); lada(P, 128, 60, 26, 22, [F.gradde[0], F.petrol[0], F.petrol[2]]); P.rect(131, 63, 20, 16, F.gradde[1]); P.rect(131, 70, 20, 1, 0xe8604c); P.rect(139, 68, 4, 4, 0xe8604c); P.rect(134, 65, 3, 3, F.guld[2]);
      // klomaskin
      P.skugga(34, 112, 10, 3); lada(P, 24, 76, 20, 34, [F.rosa[0], F.rosa[1], F.rosa[2]]); P.rect(26, 79, 16, 16, 0xc8ecf0); P.rect(26, 79, 16, 1, F.gradde[0]); P.rect(33, 80, 1, 5, F.sten[3]); P.rect(32, 85, 3, 2, F.sten[2]);
      P.rect(27, 90, 4, 4, F.guld[1]); P.rect(32, 91, 4, 3, 0x86c04a); P.rect(37, 90, 4, 4, 0xe8604c); P.rect(30, 99, 8, 6, K);
    } else if(typ === 'kalas'){
      vaggLobby(P, 16, 0, 144);
      for(let i = 0; i < 144; i++) P.rect(16 + i, 4, 1, 15, ((i >> 3) & 1) ? F.rosa[0] : F.gradde[1]);
      for(let i = 0; i < 12; i++){ const x = 20 + i * 12, c = [0xe8604c, F.guld[1], F.petrol[1], 0x86c04a][i % 4]; bm(P, x, 6, ['ccccc', '.ccc.', '..c..'], { c }); }
      P.rect(16, 5, 144, 1, F.mork[1]);
      golvLobby(P, 16, 32, 144, rader * T); for(let y = 32; y < H; y++) for(let x = 16; x < 160; x++) if(((x >> 3) + (y >> 3)) & 1) P.px(x, y, mix(P.get(x, y), 0xf49aa0, 0.35));
      P.rect(16, 32, 144, 2, 0x1e1a14, 0.22);
      // ballonger
      for(const [x, y, c] of [[26, 34, 0xe8604c], [34, 30, F.guld[1]], [146, 34, F.petrol[1]], [138, 30, 0xa874d0]]){ P.ellips(x, y + 6, 4, 5, c); P.px(x - 2, y + 3, mix(c, 0xffffff, 0.6)); P.rect(x, y + 12, 1, 14, F.sten[2]); }
      // långbordet med tårta, presenter och muggar
      P.skugga(88, 92, 44, 5); lada(P, 46, 60, 84, 28, [F.gradde[0], F.gradde[1], F.gradde[3]]); for(let i = 0; i < 84; i += 6) P.rect(46 + i, 86, 3, 2, F.rosa[1]);
      lada(P, 80, 58, 16, 12, [F.gradde[0], F.rosa[0], F.rosa[2]]); P.rect(80, 62, 16, 2, 0xe8604c); P.rect(84, 54, 1, 4, F.guld[1]); P.rect(88, 54, 1, 4, F.petrol[1]); P.rect(92, 54, 1, 4, F.guld[1]); P.px(84, 53, 0xff9a84); P.px(88, 53, 0xff9a84); P.px(92, 53, 0xff9a84);
      for(const [x, c] of [[54, F.petrol], [64, F.guld], [106, F.sammet], [118, F.lila]]){ lada(P, x, 66, 8, 8, [c[0], c[1], c[3] ?? c[2]]); P.rect(x + 3, 66, 2, 8, F.gradde[0]); P.rect(x, 69, 8, 1, F.gradde[0]); }
      for(const x of [50, 72, 100, 124]){ P.rect(x, 78, 3, 4, 0xe8604c); P.px(x, 78, F.gradde[0]); }
    } else if(typ === 'vip'){
      vaggSal(P, 16, 0, 144, [F.guld[1], F.guld[2], F.guld[3], F.guld[4], 0x6a4818]); mattaSal(P, 16, 32, 144, rader * T, 3);
      for(let i = 0; i < 5; i++) bm(P, 30 + i * 28, 12, ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'], { y: F.gradde[0] });
      P.rect(16, 32, 144, 2, 0x1e1a14, 0.3);
      // bardisk
      P.skugga(118, 64, 34, 4); lada(P, 88, 40, 64, 22, [F.tra[0], F.tra[2], F.tra[4]]); P.rect(86, 38, 68, 4, F.gradde[1]); P.rect(86, 38, 68, 1, F.gradde[0]); P.rect(86, 41, 68, 1, F.gradde[3]);
      for(let i = 0; i < 6; i++){ const x = 92 + i * 10; P.rect(x, 30, 3, 8, [0x86c04a, F.guld[1], 0xe8604c, F.petrol[1]][i % 4]); P.px(x + 1, 29, F.gradde[0]); }
      // soffor i petrolsammet runt ett bord
      for(const [x, y] of [[24, 46], [24, 86]]){ P.skugga(x + 22, y + 22, 24, 4); lada(P, x, y, 44, 10, [F.petrol[0], F.petrol[1], F.petrol[3]]); lada(P, x, y + 9, 44, 10, [F.petrol[1], F.petrol[2], F.petrol[4]]); P.rect(x, y + 4, 4, 15, F.petrol[1]); P.rect(x + 40, y + 4, 4, 15, F.petrol[3]); for(let i = 0; i < 3; i++) P.px(x + 10 + i * 12, y + 4, F.guld[1]); }
      P.skugga(46, 80, 10, 3); lada(P, 38, 68, 16, 10, [F.guld[0], F.guld[2], F.guld[4]]); P.rect(43, 66, 2, 3, F.gradde[0]); P.rect(48, 67, 2, 2, 0xe8604c);
      for(const [x, y] of [[150, 80], [18, 30]]){ P.skugga(x + 4, y + 26, 6, 2); P.rect(x + 1, y + 18, 6, 8, F.guld[3]); P.rect(x + 1, y + 18, 6, 1, F.guld[1]); bm(P, x - 3, y, ['..mm..nn...', '.mnnmnnnn..', 'mnn.nnn.nnN', 'n..nnnNn..N', '..nn.n.nN..', '.nN..n..nN.', '.N...n...N.', '.....N.....'], BP); P.rect(x + 3, y + 8, 2, 10, F.tra[3]); }
      // ljuskrona (sedd snett uppifrån, hänger över mattan)
      bm(P, 96, 84, ['....yyyy....', '..yygyygyy..', '.ygy.gg.ygy.', 'ygg..yy..ggy', '.y..yggy..y.', '....yggy....', '.....yy.....'], BP);
    } else if(typ === 'tak'){
      // drive-in på taket: natthimmel med stadens siluett, asfalt med parkeringsrutor
      P.rect(16, 0, 144, 32, F.natt[2]); for(let i = 0; i < 40; i++){ const x = 16 + (hash(i, 3, 7) * 144 | 0), y = hash(i, 5, 9) * 20 | 0; P.px(x, y, hash(i, 1, 1) > 0.7 ? F.guld[0] : F.gradde[2]); }
      for(let i = 0; i < 18; i++){ const h = 6 + (hash(i, 2, 4) * 12 | 0), x = 16 + i * 8; P.rect(x, 32 - h, 8, h, F.natt[3]); if(hash(i, 8, 8) > 0.4) P.px(x + 2, 32 - h + 2, F.guld[2]); if(hash(i, 9, 3) > 0.5) P.px(x + 5, 32 - h + 4, F.guld[2]); }
      P.rect(132, 4, 8, 8, F.gradde[0]); P.rect(134, 4, 6, 6, F.natt[2]);
      for(let y = 32; y < H; y++) for(let x = 16; x < 160; x++) { const p = hash(x >> 1, y >> 1, 5), q = hash(x, y, 6); P.px(x, y, q > 0.985 ? 0x6a6470 : p > 0.9 ? 0x524c58 : p < 0.07 ? 0x3a3442 : 0x443e4c); }
      P.rect(16, 32, 144, 3, F.sten[3]); P.rect(16, 32, 144, 1, F.sten[1]);
      for(let i = 0; i <= 4; i++) for(const y of [70, 104]) P.rect(28 + i * 30, y, 1, 26, F.gradde[2]);
      // duken på en ställning
      lada(P, 44, 6, 88, 30, [F.mork[0], F.mork[1], K]); P.rect(47, 9, 82, 24, F.gradde[2]); P.rect(52, 36, 3, 12, F.mork[1]); P.rect(121, 36, 3, 12, F.mork[1]);
      // bilar sedda bakifrån
      const bil = (x, y, c) => { P.skugga(x + 12, y + 20, 13, 3); lada(P, x + 1, y + 6, 22, 14, [c[0], c[1], c[3] ?? c[2]]); lada(P, x + 4, y, 16, 9, [c[0], c[1], c[2]]); P.rect(x + 6, y + 2, 12, 5, 0x364e68); P.rect(x + 6, y + 2, 12, 1, 0x6a8ea4); P.rect(x + 2, y + 14, 4, 2, 0xff9a84); P.rect(x + 18, y + 14, 4, 2, 0xff9a84); P.rect(x + 9, y + 15, 6, 2, F.gradde[1]); P.rect(x + 2, y + 19, 4, 3, K); P.rect(x + 18, y + 19, 4, 3, K); };
      bil(31, 72, F.sammet); bil(61, 72, F.petrol); bil(91, 72, F.guld); bil(121, 72, F.gradde); bil(31, 106, F.lila); bil(91, 106, F.gron); bil(121, 106, F.sammet);
      // popcornkiosk
      P.skugga(72, 128, 11, 3); lada(P, 62, 108, 20, 18, [F.sammet[0], F.sammet[1], F.sammet[3]]); for(let i = 0; i < 24; i += 4) P.rect(60 + i, 104, 2, 4, (i & 4) ? F.gradde[0] : F.sammet[1]); P.rect(66, 112, 12, 6, F.guld[0]); P.rect(66, 112, 12, 1, F.gradde[0]);
    }
    if(typ !== 'tak') valv(P, 160, 0); else { P.rect(160, 0, 16, 32, F.natt[2]); korridor(P, 160, 20, 12); P.rect(160, 18, 16, 2, F.sten[2]); }
    krok.rum?.(P, typ); return P.canvas();
  });
}
// gatan utanför: husväggens topp med dörröppning, trottoar, entrétak med lampor och asfalt. guld = röda mattan (nivå 10 eller köpet)
export function gata(dorrX, matta){
  return minns('gata:' + dorrX + ':' + (matta | 0) + krok.nyckel(), () => {
    const H = 72, P = Pix(192, H), dx = dorrX * T, st = F.sten, gr = F.gron;
    // husväggens topp och tröskeln
    P.rect(0, 0, 192, 8, F.mork[1]); P.rect(0, 0, 192, 1, F.mork[0]); P.rect(0, 7, 192, 1, K);
    for(let x = 0; x < 192; x++){ if((x & 15) === 15) P.rect(x, 1, 1, 6, F.mork[2]); else if(hash(x, 2, 41) > 0.88) P.px(x, 2 + (x & 3), F.mork[0]); }
    golvLobby(P, dx - 2, 0, 20, 8); P.rect(dx - 4, 0, 2, 8, F.guld[2]); P.rect(dx - 4, 0, 1, 8, F.guld[0]); P.rect(dx + 18, 0, 2, 8, F.guld[3]);
    // trottoaren: stenplattor i förband, var och en i egen ton, med mossa i någon fog
    const sl = [st[1], mix(st[1], st[0], 0.45), mix(st[1], st[2], 0.3)];
    for(let y = 8; y < 36; y++) for(let x = 0; x < 192; x++){ const ry = (y - 8) >> 3, ox = (ry & 1) * 8, rx = (x + ox) >> 4, ix = (x + ox) & 15, iy = (y - 8) & 7, v = hash(rx, ry, 3), p = hash(x, y, 7), fog = ix === 15 || iy === 7;
      let c = sl[Math.min(2, v * 3 | 0)]; if(fog) c = hash(x, y, 9) > 0.93 ? gr[3] : st[2]; else if(ix === 0 || iy === 0) c = st[0]; else if(v < 0.1 && ix === iy + 4) c = st[2]; else if(p < 0.04) c = st[0]; else if(p > 0.96) c = st[2];
      P.px(x, y, c); }
    P.rect(0, 8, 192, 2, 0x1e1a14, 0.25); P.rect(0, 10, 192, 1, 0x1e1a14, 0.12);
    // gräsremsan med tuvor och blommor
    P.rect(0, 36, 192, 1, st[3]);
    for(let y = 37; y < 43; y++) for(let x = 0; x < 192; x++){ const p = hash(x, y, 15); P.px(x, y, p < 0.1 ? gr[0] : p > 0.86 ? gr[2] : gr[1]); }
    for(let i = 0; i < 44; i++){ const x = hash(i, 1, 17) * 189 | 0, y = 38 + (hash(i, 2, 17) * 4 | 0); if(i % 5 === 0) P.px(x, y, i % 10 ? F.gradde[0] : F.guld[1]); else { P.px(x, y, gr[0]); P.px(x + 1, y - 1, gr[0]); P.px(x + 1, y, gr[3]); } }
    for(const x of [12, 52, 136, 178]){ P.skugga(x + 1, 41, 6, 1, 0.22); P.ellips(x, 38, 5, 3, gr[3]); P.ellips(x - 1, 37, 4, 2, gr[2]); P.px(x - 3, 36, gr[0]); P.px(x - 2, 36, gr[0]); P.px(x, 37, gr[1]); P.px(x + 2, 38, gr[4]); P.px(x - 1, 38, F.rosa[1]); P.px(x + 3, 37, F.rosa[0]); }
    // kantstenen
    P.rect(0, 43, 192, 2, st[0]); P.rect(0, 45, 192, 1, st[2]); P.rect(0, 46, 192, 1, st[4]); for(let x = 11; x < 192; x += 12){ P.rect(x, 43, 1, 3, st[2]); P.px(x + 1, 43, F.gradde[0]); }
    // asfalten med mittlinje, brunnslock och galler
    for(let y = 47; y < H; y++) for(let x = 0; x < 192; x++){ const p = hash(x >> 1, y >> 1, 11), q = hash(x, y, 12); P.px(x, y, q > 0.985 ? 0x6a6470 : p > 0.9 ? 0x5a5460 : p < 0.08 ? 0x403a46 : 0x4a444e); }
    P.rect(0, 47, 192, 1, 0x3a3440);
    for(let x = 8; x < 192; x += 32){ P.rect(x, 60, 14, 2, F.gradde[3]); P.rect(x, 60, 14, 1, F.gradde[2]); P.px(x + 9, 61, 0x4a444e); P.px(x + 3, 60, 0x5a5460); }
    P.ellips(150, 54, 5, 3, 0x3a3440); P.ellips(150, 54, 4, 2, 0x5a5460); P.rect(147, 54, 7, 1, 0x3a3440); P.px(150, 53, 0x3a3440); P.px(150, 55, 0x3a3440);
    P.rect(26, 48, 8, 3, 0x2e2832); for(let i = 0; i < 4; i++) P.rect(27 + i * 2, 48, 1, 3, 0x6a6470);
    // mattan från dörren ut till gatan
    const ma = matta ? F.sammet : [F.petrol[1], F.petrol[2], F.petrol[3], F.petrol[4], F.petrol[4]];
    P.rect(dx - 2, 8, 20, 38, ma[2]); P.rect(dx - 2, 8, 1, 38, matta ? F.guld[1] : ma[0]); P.rect(dx + 17, 8, 1, 38, matta ? F.guld[3] : ma[3]); P.rect(dx - 1, 8, 1, 38, ma[1]); P.rect(dx + 16, 8, 1, 38, ma[3]);
    for(let y = 12; y < 44; y += 8) bm(P, dx + 5, y, ['..oo..', '.oyyo.', '.oyyo.', '..oo..'], { o: ma[1], y: matta ? F.guld[3] : ma[0] });
    for(let y = 9; y < 46; y++) if(hash(dx, y, 29) > 0.6) P.px(dx + 1 + (hash(dx, y, 30) * 14 | 0), y, ma[3]);
    P.rect(dx - 2, 8, 20, 2, 0x1e1a14, 0.25); P.rect(dx - 2, 45, 20, 1, ma[4]);
    if(matta) for(const x of [dx - 8, dx + 20]) for(const y of [14, 34]){ P.skugga(x + 2, y + 9, 3, 1); P.rect(x + 1, y + 2, 2, 7, F.guld[2]); P.px(x + 1, y + 3, F.guld[0]); P.rect(x, y, 4, 2, F.guld[0]); P.px(x + 3, y + 1, F.guld[3]); P.px(x + 1, y + 2, F.guld[0]); P.rect(x, y + 9, 4, 1, F.guld[4]); }
    if(matta) for(const x of [dx - 6, dx + 22]){ P.rect(x, 17, 1, 17, F.sammet[1]); P.rect(x + 1, 17, 1, 17, F.sammet[3]); }
    // krukväxter vid entrén
    for(const x of [dx - 30, dx + 34]){ P.skugga(x + 5, 21, 6, 2); P.rect(x + 1, 13, 8, 8, PAL.tak[1]); P.rect(x + 1, 13, 8, 1, PAL.tak[0]); P.rect(x + 1, 13, 1, 8, PAL.tak[0]); P.rect(x + 8, 13, 1, 8, PAL.tak[2]); P.rect(x + 1, 20, 8, 1, PAL.tak[3]); P.rect(x + 2, 16, 6, 1, PAL.tak[2]);
      P.ellips(x + 5, 8, 5, 5, gr[3]); P.ellips(x + 5, 8, 4, 4, gr[2]); P.ellips(x + 4, 7, 3, 3, gr[1]); P.px(x + 3, 5, gr[0]); P.px(x + 4, 5, gr[0]); P.px(x + 2, 7, gr[0]); P.px(x + 7, 10, gr[4]); P.px(x + 6, 6, F.rosa[1]); P.px(x + 3, 9, F.rosa[0]); }
    krok.gata?.(P, dx); return P.canvas();
  });
}
// entrétaket (ritas över folk som går in): randig markis med blinkande lampor, två rutor
export function entretak(fas){
  return minns('entre:' + (fas & 1) + krok.nyckel(), () => { const P = Pix(64, 14);
    for(let i = 0; i < 62; i++) P.rect(1 + i, 1, 1, 9, ((i >> 2) & 1) ? F.sammet[1] : F.gradde[1]); P.rect(1, 1, 62, 1, F.gradde[0]); P.rect(1, 9, 62, 1, F.sammet[3]);
    P.rect(1, 10, 62, 3, F.mork[1]); for(let i = 0; i < 10; i++) P.rect(4 + i * 6, 11, 2, 1, ((i + fas) & 1) ? F.guld[0] : F.guld[4]);
    krok.entre?.(P); P.kontur(); return P.canvas(); });
}

// ---------- stolar ----------
// en rad med sex sammetsstolar sedda bakifrån (ryggstöden skymmer publiken från axlarna och ner)
export function stolsrad(guld, fas = 2){
  return minns('rad:' + (guld | 0) + fas, () => { const P = Pix(98, 16), r = F.sammet, t = [11, 8, 4][fas];
    for(let i = 0; i < 6; i++){ const x = 1 + i * 16;
      P.rect(x + 2, t + 2, 12, 13 - t, r[2]); P.rect(x + 4, t, 8, 1, r[0]); P.rect(x + 3, t + 1, 10, 1, r[1]); P.px(x + 4, t + 1, r[0]); P.rect(x + 2, t + 2, 12, 1, r[1]); P.rect(x + 2, t + 2, 1, 12 - t, r[1]); P.rect(x + 13, t + 3, 1, 12 - t, r[3]); P.rect(x + 3, 13, 10, 2, r[3]); P.rect(x + 3, 14, 10, 1, r[4]);
      if(fas === 2){ P.rect(x + 8, 7, 1, 6, r[3]); P.rect(x + 7, 7, 1, 6, r[1]); P.px(x + 5, 9, r[4]); P.px(x + 4, 8, r[0]); P.px(x + 10, 9, r[4]); P.px(x + 11, 8, r[1]); P.px(x + 5, 12, r[3]); P.px(x + 10, 12, r[3]); P.rect(x + 7, 5, 2, 1, F.guld[1]); P.px(x + 3, 4, r[0]); }
      const a = guld ? F.guld : F.tra; P.rect(x, 9, 2, 6, a[2]); P.rect(x, 9, 2, 1, a[0]); P.px(x, 10, a[1]); P.px(x + 1, 14, a[4]); P.rect(x + 14, 9, 2, 6, a[3]); P.rect(x + 14, 9, 2, 1, a[1]); P.px(x + 15, 14, a[4]); P.px(x + 14, 10, K); }
    P.kontur(); return P.canvas(); });
}
// en tom plats där nästa rad kan byggas (streckad ram direkt på mattan)
export function radTom(){ return minns('radtom', () => { const P = Pix(96, 16); for(let i = 0; i < 96; i += 4){ P.rect(i, 3, 2, 1, F.guld[3]); P.rect(i, 14, 2, 1, F.guld[3]); } for(let j = 3; j < 15; j += 4){ P.rect(0, j, 1, 2, F.guld[3]); P.rect(95, j, 1, 2, F.guld[3]); } return P.canvas(); }); }

// ---------- figurer (16×24, fötterna i mitten nertill) ----------
const HAR = [[0x6a4428, 0x4a2c1c], [0x3a2a2a, 0x241a1c], [0xe8c060, 0xc09438], [0xc8603c, 0x98402c], [0xb0a8a0, 0x8a8278], [0x8a5a3c, 0x643e28]];
const TROJA = [[0x6cc4e4, 0x3e9ad0], [0xf6d050, 0xd8a030], [0xa8d65a, 0x67a63e], [0xe0b8f0, 0xa874d0], [0xff9a84, 0xe8604c], [0xfff1d6, 0xd8c8ac], [0x9ad0d4, 0x4a8fa0], [0xf49aa0, 0xd06a80]];
const BYXA = [[0x5a6c9c, 0x3c4a74], [0x74482c, 0x52301e], [0x645e58, 0x443e3c], [0x4e6e86, 0x364e68]];
export const nyttUtseende = (r = Math.random) => ({ hud: r() * 5 | 0, har: r() * 6 | 0, fris: r() * 4 | 0, troja: r() * 8 | 0, byxa: r() * 4 | 0 });
// dir: 0 mot oss, 1 bortåt, 2 åt höger (vänster = spegelvänd). f: gångruta 0–3. o: { pers, bar, jubel, andas }
// andas: kroppen sjunker en bildpunkt medan fötterna står kvar (tomgångsrörelsen för den som står still, K19)
export function figur(l, dir, f, o = {}){
  const k = `f:${l.hud}${l.har}${l.fris}${l.troja}${l.byxa}:${dir}:${f}:${o.pers | 0}${o.bar | 0}${o.jubel | 0}${o.andas | 0}${o.sitt | 0}`;
  return minns(k, () => {
    const P = Pix(16, 24), hud = PAL.hud[l.hud], har = HAR[l.har], pers = o.pers;
    const tr = pers ? [F.gradde[0], F.gradde[2]] : TROJA[l.troja], bx = pers ? [F.mork[0], F.mork[1]] : BYXA[l.byxa];
    const sitt = o.sitt ? 3 : 0, gar = !sitt && (f === 1 || f === 3), y0 = 2 + sitt + (gar || o.andas ? 1 : 0) - (o.jubel ? 1 : 0), yb = y0 + 8, yl = yb + 6;
    // ben
    const lang = (h, lyft) => 21 - yl + 1 - (lyft ? 2 : 0);
    if(sitt){   // sitter på en bänk: korta ben med fötterna i golvet (från sidan pekar låren framåt)
      if(dir === 2){ P.rect(7, 19, 5, 2, bx[0]); P.rect(7, 20, 4, 1, bx[1]); P.rect(10, 21, 2, 1, bx[1]); P.rect(10, 22, 3, 1, K); }
      else { P.rect(5, 19, 3, 3, bx[0]); P.rect(8, 19, 3, 3, bx[1]); P.rect(5, 22, 3, 1, K); P.rect(8, 22, 3, 1, K); }
    } else if(dir === 2){
      if(gar){ const fr = f === 1; P.rect(fr ? 8 : 5, yl, 3, lang(0, 0), bx[0]); P.rect(fr ? 5 : 8, yl, 3, lang(0, 1), bx[1]); P.rect(fr ? 8 : 5, 21, 4, 1, K); P.rect(fr ? 4 : 8, 19, 3, 1, K); }
      else { P.rect(6, yl, 4, 22 - yl, bx[0]); P.rect(6, 21, 5, 1, K); }
    } else {
      P.rect(5, yl, 3, lang(0, f === 1), bx[0]); P.rect(8, yl, 3, lang(0, f === 3), bx[1]);
      P.rect(5, f === 1 ? 19 : 21, 3, 1, K); P.rect(8, f === 3 ? 19 : 21, 3, 1, K);
    }
    // kropp och armar
    const trL = mix(tr[0], 0xfff8ec, 0.38), harL = mix(har[0], 0xfff8ec, 0.3), skoL = F.mork[0];
    P.rect(5, yb, 6, 6, tr[0]); P.rect(10, yb, 1, 6, tr[1]); P.rect(5, yb + 5, 6, 1, tr[1]); P.px(5, yb, trL); P.px(5, yb + 1, trL); if(dir !== 2) P.px(6, yb, trL);
    if(!pers){ const d = l.troja & 3;
      if(dir === 0){ if(d === 0){ P.px(7, yb, hud[1]); P.px(8, yb, hud[1]); P.px(7, yb + 1, F.gradde[0]); } else if(d === 1) P.rect(5, yb + 2, 6, 1, tr[1]); else if(d === 2){ P.px(8, yb + 1, trL); P.px(8, yb + 3, trL); } else { P.rect(6, yb + 2, 2, 2, tr[1]); P.px(6, yb + 2, trL); } }
      else if(dir === 1){ if(d === 1) P.rect(5, yb + 2, 6, 1, tr[1]); else P.rect(8, yb + 1, 1, 4, tr[1]); }
      else if(d === 1) P.rect(5, yb + 2, 6, 1, tr[1]); }
    if(!sitt){ P.rect(5, yl, 6, 1, mul(bx[1], 0.8)); if(dir === 0) P.px(8, yl, F.guld[3]); }
    if(pers){ const v = F.sammet; if(dir === 1) P.rect(5, yb, 6, 5, v[1]); else if(dir === 0){ P.rect(5, yb, 2, 5, v[1]); P.rect(9, yb, 2, 5, v[2]); P.px(7, yb, F.guld[1]); P.px(8, yb, F.guld[1]); } else { P.rect(5, yb, 4, 5, v[1]); P.px(9, yb + 2, F.guld[1]); } }
    if(o.jubel){ P.rect(3, y0 + 4, 2, 5, tr[0]); P.rect(11, y0 + 4, 2, 5, tr[1]); P.rect(3, y0 + 2, 2, 2, hud[1]); P.rect(11, y0 + 2, 2, 2, hud[1]); }
    else if(dir === 2){ P.rect(7, yb + 1, 2, 4, tr[1]); P.rect(7 + (gar ? (f === 1 ? 1 : -1) : 0), yb + 5, 2, 1, hud[1]); }
    else { P.rect(4, yb, 1, 4, tr[0]); P.rect(11, yb, 1, 4, tr[1]); P.px(4, yb + 4, hud[1]); P.px(11, yb + 4, hud[1]); }
    // huvud
    P.rect(5, y0, 6, 1, hud[0]); P.rect(4, y0 + 1, 8, 6, hud[0]); P.rect(5, y0 + 7, 6, 1, hud[1]); P.rect(11, y0 + 2, 1, 5, hud[1]);
    if(dir === 0){
      P.rect(5, y0, 6, 1, har[0]); P.rect(4, y0 + 1, 8, 2, har[0]); P.px(4, y0 + 3, har[0]); P.px(11, y0 + 3, har[1]); P.px(11, y0 + 1, har[1]); P.px(11, y0 + 2, har[1]);
      P.rect(6, y0 + 4, 1, 2, K); P.rect(9, y0 + 4, 1, 2, K); P.px(5, y0 + 6, F.rosa[1]); P.px(10, y0 + 6, F.rosa[1]);
      if(l.fris === 1){ P.rect(4, y0 + 3, 1, 5, har[0]); P.rect(11, y0 + 3, 1, 5, har[1]); }
    } else if(dir === 1){
      P.rect(5, y0, 6, 1, har[0]); P.rect(4, y0 + 1, 8, 5, har[0]); P.rect(11, y0 + 1, 1, 5, har[1]); P.rect(5, y0 + 6, 6, 1, har[1]); P.px(5, y0 + 2, mix(har[0], 0xffffff, 0.25));
      if(l.fris === 1){ P.rect(4, y0 + 6, 8, 3, har[0]); P.rect(11, y0 + 6, 1, 3, har[1]); }
    } else {
      P.rect(5, y0, 6, 1, har[0]); P.rect(4, y0 + 1, 8, 2, har[0]); P.rect(4, y0 + 3, 4, 3, har[0]); P.px(4, y0 + 6, har[1]); P.rect(10, y0 + 4, 1, 2, K); P.px(9, y0 + 6, F.rosa[1]);
      if(l.fris === 1) P.rect(4, y0 + 6, 3, 3, har[0]);
    }
    P.px(5, y0, harL); P.px(6, y0, harL); if(dir !== 0) P.px(5, y0 + 1, harL); else { P.px(4, y0 + 1, harL); P.px(6, y0 + 4, F.mork[1]); P.px(9, y0 + 4, F.mork[1]); P.px(7, y0 + 7, hud[2]); P.px(8, y0 + 7, hud[2]); }
    for(let x = 0; x < 16; x++) if(P.get(x, 21) === K && P.get(x - 1, 21) !== K && P.get(x - 1, 21) !== skoL) P.px(x, 21, skoL);
    if(l.fris === 2 && !pers){ const m = TROJA[(l.troja + 3) % 8]; P.rect(5, y0 - 1, 6, 1, m[0]); P.rect(4, y0, 8, 2, m[0]); P.rect(11, y0, 1, 2, m[1]); if(dir === 0) P.rect(4, y0 + 2, 8, 1, m[1]); else if(dir === 2) P.rect(9, y0 + 2, 5, 1, m[1]); }
    if(l.fris === 3) P.rect(dir === 2 ? 4 : 7, y0 - 1, 2, 1, har[0]);
    if(pers){ P.rect(5, y0 - 1, 6, 1, F.sammet[1]); P.rect(4, y0, 8, 1, F.sammet[2]); if(dir === 0) P.rect(7, y0 - 1, 2, 1, F.guld[1]); }
    // popcornbägaren
    if(o.bar && !o.jubel){ const x = dir === 1 ? 2 : 11; P.rect(x, yb + 2, 3, 4, F.sammet[1]); P.rect(x + 1, yb + 2, 1, 4, F.gradde[0]); P.rect(x, yb + 1, 3, 1, F.guld[0]); P.px(x + 1, yb, F.gradde[0]); }
    P.kontur(); return P.canvas();
  });
}
// ---------- kön och bänkarna i lobbyn ----------
// en stolpe till guldrepet (8×18, foten på rad 16) och repet mellan två stolpar som står bakom varandra
export function repstolpe(){ return minns('repstolpe', () => { const P = Pix(8, 18); P.skugga(4, 16, 3, 1, 0.3);
  P.rect(2, 14, 4, 2, F.guld[3]); P.rect(2, 14, 4, 1, F.guld[1]); P.px(5, 15, F.guld[4]);
  P.rect(3, 4, 2, 10, F.guld[2]); P.rect(3, 4, 1, 10, F.guld[0]); P.px(4, 8, F.guld[3]); P.px(4, 12, F.guld[4]);
  P.rect(2, 1, 4, 3, F.guld[1]); P.rect(3, 1, 2, 1, F.guld[0]); P.px(2, 1, F.guld[0]); P.px(5, 3, F.guld[3]); P.px(5, 2, F.guld[2]); P.rect(2, 4, 4, 1, F.guld[4]);
  P.kontur(); return P.canvas(); }); }
export function rep(langd){ return minns('rep:' + langd, () => { const P = Pix(3, langd);
  for(let y = 0; y < langd; y++){ P.px(0, y, F.sammet[(y & 3) === 1 ? 1 : 0]); P.px(1, y, F.sammet[(y & 3) === 3 ? 3 : 2]); P.px(2, y, F.sammet[4]); }
  return P.canvas(); }); }
// väggbänken: sammet med knappar längs lobbyns vägg, n rutor lång. Ritad för vänsterväggen (ryggstödet mot väggen).
export function vaggbank(n){ return minns('vbank:' + n, () => { const H = n * 16, P = Pix(18, H + 2), r = F.sammet;
  P.rect(1, 1, 16, H - 3, r[2]);
  P.rect(1, 1, 4, H - 3, r[1]); P.rect(1, 1, 1, H - 3, r[0]); P.rect(4, 2, 1, H - 4, r[3]);          // ryggstödet
  P.rect(5, 1, 10, H - 3, r[2]); P.rect(5, 1, 1, H - 3, r[1]); P.rect(15, 1, 2, H - 3, r[3]); P.rect(16, 1, 1, H - 3, r[4]);   // sitsen och framkanten
  for(let y = 1; y < H - 3; y++){ const k = (y - 1) % 16; if(k === 15){ P.rect(5, y, 10, 1, r[3]); P.rect(1, y, 4, 1, r[2]); } else if(k === 0 && y > 1) P.rect(5, y, 9, 1, r[1]);
    if(k === 7){ P.px(2, y, F.guld[1]); P.px(9, y, F.guld[1]); P.px(10, y + 1, r[4]); P.px(9, y + 1, r[3]); P.px(3, y + 1, r[3]); }
    if(k === 3 || k === 11){ P.px(7, y, r[1]); P.px(12, y + 1, r[3]); } }
  P.rect(1, 1, 16, 2, F.tra[1]); P.rect(1, 1, 16, 1, F.tra[0]); P.px(16, 2, F.tra[3]);                 // gavlarna i trä
  P.rect(1, H - 4, 16, 2, F.tra[2]); P.rect(1, H - 4, 16, 1, F.tra[0]); P.rect(1, H - 2, 16, 2, F.tra[3]); P.rect(1, H - 1, 16, 1, F.tra[4]); P.rect(3, H, 2, 1, F.tra[4]); P.rect(13, H, 2, 1, F.tra[4]);
  P.kontur(); return P.canvas(); }); }

export function skugga(){ return minns('skugga', () => { const P = Pix(14, 6); P.skugga(7, 3, 6, 2, 0.26); return P.canvas(); }); }

// ---------- sakerna i lobbyn ----------
// → { c, oy } där oy är hur många bildpunkter bilden sticker upp ovanför sin översta ruta
const SAKRIT = {
  kassa(P, n, v){ // 32×38: biljettlucka med skylt
    P.skugga(16, 35, 15, 3); lada(P, 1, 22, 30, 14, [F.sammet[0], F.sammet[2], F.sammet[4]]); for(let i = 0; i < 5; i++){ P.rect(4 + i * 6, 25, 3, 8, F.sammet[1]); P.rect(4 + i * 6, 25, 3, 1, F.sammet[0]); }
    P.rect(0, 20, 32, 3, F.guld[2]); P.rect(0, 20, 32, 1, F.guld[0]); P.rect(0, 22, 32, 1, F.guld[4]);
    lada(P, 2, 8, 28, 12, [F.petrol[0], F.petrol[2], F.petrol[4]]); P.rect(4, 10, 24, 10, 0x2e4450); P.rect(4, 10, 24, 1, 0x1e2c38);
    if(v){ P.rect(13, 12, 6, 5, PAL.hud[1][0]); P.rect(13, 11, 6, 2, HAR[0][0]); P.px(14, 14, K); P.px(17, 14, K); P.rect(12, 17, 8, 3, F.sammet[1]); P.rect(15, 17, 2, 3, F.gradde[0]); P.rect(13, 10, 6, 1, F.sammet[2]); }
    P.px(6, 12, 0x8cb0c0); P.px(7, 11, 0x8cb0c0); P.rect(12, 18, 8, 2, 0x1e1a14);
    lada(P, 3, 1, 26, 8, [F.gradde[0], F.gradde[1], F.gradde[3]]); bm(P, 10, 3, ['rrrrGrrrrrrr', 'rooorGroorrR', 'rrrrrGrrrrRR'], BP);
    P.rect(1, 34, 30, 1, F.sammet[4]); P.rect(2, 35, 28, 1, F.mork[2]); for(let i = 0; i < 5; i++){ P.px(5 + i * 6, 27, F.sammet[0]); P.px(6 + i * 6, 31, F.sammet[3]); P.px(4 + i * 6, 33, F.sammet[3]); }
    for(let i = 3; i < 32; i += 5) P.px(i, 21, F.guld[4]); P.linje(22, 11, 25, 14, 0x4a6878); P.linje(24, 11, 26, 13, 0x4a6878); P.px(5, 13, 0x8cb0c0);
    P.rect(22, 18, 4, 2, F.gradde[0]); P.px(25, 19, F.gradde[3]); P.px(22, 18, F.guld[1]); P.rect(3, 8, 26, 1, F.petrol[0]); P.px(3, 9, F.petrol[0]);
    for(let i = 0; i < 6; i++) P.px(5 + i * 4 + (i > 2 ? 2 : 0), 1, n > 1 ? F.guld[0] : F.guld[2]); if(n > 2){ P.rect(3, 0, 26, 1, F.guld[1]); } if(n > 3){ P.px(1, 21, F.gradde[0]); P.px(30, 21, F.gradde[0]); P.rect(14, 26, 4, 4, F.guld[1]); } },
  popcorn(P, n, v){ // 16×34. v: 0/1 poppar, 2 trasig, +10 guld
    const guld = v >= 10, tras = (v % 10) === 2, fas = v % 10, b = guld ? F.guld : F.sammet;
    P.skugga(8, 31, 8, 3); lada(P, 1, 18, 14, 14, [b[0], b[2], b[4]]); P.rect(3, 21, 10, 1, guld ? F.gradde[0] : F.guld[1]); P.rect(3, 27, 10, 3, b[3]); P.rect(6, 23, 4, 2, guld ? F.sammet[1] : F.guld[2]);
    P.rect(1, 5, 14, 13, tras ? 0xb0b8b0 : 0xd8f0ec); P.rect(1, 5, 14, 1, F.gradde[0]); P.rect(1, 5, 1, 13, F.gradde[0]); P.rect(14, 5, 1, 13, tras ? F.sten[3] : 0x8cb0c0);
    if(tras){ P.linje(4, 7, 9, 13, F.sten[3]); P.linje(9, 13, 7, 16, F.sten[3]); P.rect(3, 16, 4, 1, F.guld[3]); P.px(10, 16, F.guld[3]); }
    else { P.rect(2, 12 - Math.min(3, n - 1), 12, 6 + Math.min(3, n - 1), F.guld[0]); for(let i = 0; i < 9; i++){ const x = 2 + (hash(i, n, 1) * 12 | 0), y = 12 - Math.min(3, n - 1) + (hash(i, n, 2) * 5 | 0); P.px(x, y, F.gradde[0]); P.px(x + 1, y + 1, F.guld[2]); }
      P.rect(6, 6, 4, 3, F.sten[3]); P.rect(6, 6, 4, 1, F.sten[1]); for(const [x, y] of fas ? [[4, 9], [11, 8], [8, 10]] : [[5, 8], [10, 10], [12, 7]]) P.px(x, y, F.gradde[0]); }
    P.rect(0, 2, 16, 3, b[1]); P.rect(0, 2, 16, 1, b[0]); P.rect(0, 4, 16, 1, b[3]); for(let i = 0; i < 16; i += 4) P.rect(i, 3, 2, 1, guld ? F.sammet[1] : F.gradde[0]); P.rect(5, 0, 6, 2, b[2]); P.rect(5, 0, 6, 1, b[0]);
    if(!tras){ P.linje(11, 7, 13, 9, F.gradde[0]); P.px(3, 7, F.gradde[0]); P.px(3, 8, F.gradde[0]); }
    for(let i = 0; i < 4; i++) P.px(4 + i * 2, 28, b[4]); P.px(2, 19, b[0]); P.px(2, 20, b[0]); P.rect(2, 31, 2, 1, K); P.rect(12, 31, 2, 1, K); P.px(13, 25, b[4]); P.px(12, 22, guld ? F.gradde[0] : F.guld[0]);
    if(n > 2) P.rect(0, 17, 16, 1, F.guld[1]); if(n > 4) P.rect(7, 0, 2, 1, F.gradde[0]); },
  lask(P, n){ // 16×34 läskautomat
    P.skugga(8, 31, 8, 3); lada(P, 1, 2, 14, 30, [F.petrol[0], F.petrol[2], F.petrol[4]]); lada(P, 3, 4, 10, 8, [F.gradde[0], F.gradde[1], F.gradde[3]]); bm(P, 5, 5, ['.rrrr.', 'rroorr', 'rrrrrr', '.rrrr.', '..ww..', '..ww..'], BP);
    P.rect(3, 14, 10, 9, 0x24384a); for(let i = 0; i < 3; i++){ P.rect(4 + i * 3, 15, 2, 3, [0xe8604c, F.guld[1], 0x86c04a][i]); P.rect(4 + i * 3, 19, 2, 3, F.gradde[0]); P.px(4 + i * 3, 19, [0xe8604c, F.guld[1], 0x86c04a][i]); }
    P.rect(3, 25, 10, 4, K); P.rect(4, 26, 8, 2, F.sten[3]); P.px(5, 26, F.sten[1]); P.px(4, 14, 0x3e5a70); P.px(5, 14, 0x3e5a70); P.px(4, 15, 0x3e5a70); P.rect(12, 14, 1, 9, 0x1a2836);
    P.px(13, 12, F.guld[1]); P.px(13, 13, K); P.px(2, 3, F.gradde[0]); P.px(2, 4, F.petrol[0]); for(let i = 0; i < 4; i++) P.px(4 + i * 2, 30, F.petrol[4]); P.rect(2, 31, 12, 1, F.petrol[4]); if(n > 1) P.rect(1, 1, 14, 1, F.guld[1]); if(n > 3){ P.px(2, 13, F.guld[0]); P.px(13, 13, F.guld[0]); } },
  godis(P, n){ // 32×28 godisdisk med glasburkar
    P.skugga(16, 25, 15, 3); lada(P, 1, 12, 30, 14, [F.tra[0], F.tra[2], F.tra[4]]); for(let i = 0; i < 4; i++) lada(P, 3 + i * 7, 15, 6, 8, [F.tra[1], F.tra[2], F.tra[3]]);
    P.rect(0, 10, 32, 3, F.gradde[1]); P.rect(0, 10, 32, 1, F.gradde[0]); P.rect(0, 12, 32, 1, F.gradde[3]);
    const fa = [0xe8604c, F.petrol[1], F.guld[1], F.rosa[1], 0x86c04a];
    for(let i = 0; i < 4; i++){ const x = 2 + i * 7 + (i > 1 ? 1 : 0); P.rect(x, 3, 6, 7, 0xd8f0ec); P.rect(x, 3, 1, 7, F.gradde[0]); P.rect(x + 5, 3, 1, 7, 0x8cb0c0); P.rect(x + 1, 5, 4, 5, fa[i]); P.px(x + 2, 6, mix(fa[i], 0xffffff, 0.5)); P.px(x + 3, 8, mul(fa[i], 0.75)); P.rect(x, 1, 6, 2, n > 2 ? F.guld[1] : F.sammet[1]); P.px(x + 2, 0, n > 2 ? F.guld[0] : F.sammet[0]); P.px(x + 3, 0, n > 2 ? F.guld[2] : F.sammet[2]); }
    for(let i = 0; i < 4; i++){ P.px(5 + i * 7, 19, F.guld[1]); P.px(6 + i * 7, 19, F.guld[3]); P.px(4 + i * 7, 17, F.tra[0]); P.px(7 + i * 7, 21, F.tra[3]); } P.rect(1, 25, 30, 1, F.tra[4]); for(let i = 2; i < 30; i += 4) P.px(i, 11, F.gradde[2]);
    if(n > 1) P.rect(14, 18, 4, 3, F.guld[1]); if(n > 3){ P.rect(1, 24, 30, 1, F.guld[2]); } },
  vaxt(P){ P.skugga(8, 21, 6, 2); P.rect(4, 14, 8, 8, PAL.tak[1]); P.rect(4, 14, 8, 1, PAL.tak[0]); P.rect(11, 14, 1, 8, PAL.tak[2]); P.rect(3, 13, 10, 2, PAL.tak[0]); P.rect(3, 14, 10, 1, PAL.tak[2]);
    bm(P, 1, 1, ['.....mm.......', '..mm.mnn..mm..', '.mnnmmnnnmnnN.', '.mnnnnnnnnnnN.', 'mnnnmnnnmnnnnN', 'mnnNnnnNnnnNnN', '.nN.nnnN.nnN..', '..N.nnNN..N...', '....nnN.......', '.....bB.......', '.....bB.......', '.....bB.......'], BP); },
  bank(P){ P.skugga(16, 15, 15, 2); lada(P, 1, 2, 30, 6, [F.sammet[0], F.sammet[1], F.sammet[3]]); lada(P, 1, 7, 30, 6, [F.sammet[1], F.sammet[2], F.sammet[4]]); for(let i = 0; i < 4; i++){ P.px(5 + i * 7, 4, F.guld[1]); P.px(6 + i * 7, 5, F.sammet[3]); P.px(4 + i * 7, 3, F.sammet[0]); } for(const x of [9, 16, 23]){ P.rect(x, 8, 1, 4, F.sammet[3]); P.px(x - 1, 8, F.sammet[0]); } P.rect(2, 11, 28, 1, F.sammet[3]); P.rect(2, 13, 2, 3, F.tra[3]); P.rect(28, 13, 2, 3, F.tra[4]); P.rect(0, 5, 2, 9, F.tra[1]); P.rect(30, 5, 2, 9, F.tra[3]); },
  affisch(P){ P.skugga(8, 27, 6, 2); P.rect(7, 20, 2, 8, F.guld[3]); P.rect(4, 27, 8, 1, F.guld[4]); lada(P, 2, 1, 12, 19, [F.guld[0], F.guld[2], F.guld[4]]); P.rect(4, 3, 8, 15, F.petrol[3]); P.rect(4, 3, 8, 6, F.petrol[1]); bm(P, 5, 5, ['..yy..', '.yyyy.', 'yyggyy', '.yggy.', '.y..y.'], BP); P.rect(5, 13, 6, 1, F.gradde[0]); P.rect(6, 15, 4, 1, F.gradde[2]); },
  lampa(P){ P.skugga(8, 31, 5, 2); P.rect(7, 12, 2, 19, F.guld[2]); P.rect(7, 12, 1, 19, F.guld[0]); P.rect(4, 30, 8, 2, F.guld[3]); P.rect(4, 30, 8, 1, F.guld[1]); bm(P, 3, 2, ['...wwww...', '..wwwwwW..', '..wwwwwW..', '.wwwwwwwW.', '.wwyywwwW.', '.wyyyywWW.', 'wwyyyywwWW', 'wWWWWWWWWW'], BP); P.rect(6, 10, 4, 2, F.guld[0]); },
  matta(P){ lada(P, 0, 0, 32, 32, [F.petrol[1], F.petrol[2], F.petrol[4]]); P.ram(2, 2, 28, 28, F.guld[2]); P.ram(3, 3, 26, 26, F.petrol[3]); for(let i = 1; i < 31; i += 2){ P.px(i, 0, F.gradde[1]); P.px(i, 31, F.gradde[3]); } for(let i = 0; i < 30; i++){ const x = 4 + (hash(i, 1, 51) * 24 | 0), y = 4 + (hash(i, 2, 51) * 24 | 0); P.px(x, y, F.petrol[3]); } P.px(2, 2, F.guld[0]); P.px(29, 29, F.guld[4]); for(let i = 0; i < 4; i++) for(let j = 0; j < 4; j++) bm(P, 5 + i * 6, 5 + j * 6, ['.c.', 'cgc', '.c.'], { c: F.petrol[0], g: F.guld[1] }); },
  palm(P, n, v){ const g = v ? { m: F.guld[0], n: F.guld[2], N: F.guld[4], b: F.guld[3], B: F.guld[4] } : BP; P.skugga(8, 33, 6, 2); P.rect(4, 27, 8, 7, v ? F.sammet[1] : F.gradde[2]); P.rect(4, 27, 8, 1, v ? F.sammet[0] : F.gradde[0]); P.rect(11, 27, 1, 7, v ? F.sammet[3] : F.gradde[3]);
    bm(P, 0, 0, ['...mm....mmm....', '..mnnm..mnnnn...', '.mn..nmmn...nN..', 'mn.mmmnnnmm..nN.', 'n.mnnnnnnnnm..N.', '.mn..nnNn..nm...', 'mn..nnNbnN..nN..', 'n..nN.bB.nN..N..', '..nN..bB..nN....', '..N...bb...N....', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........', '......bb........', '......bB........'], g); },
  fontan(P){ P.skugga(16, 33, 15, 3); P.ellips(16, 25, 14, 7, F.sten[2]); P.ellips(16, 24, 14, 7, F.sten[0]); P.ellips(16, 24, 11, 5, PAL.vatten[2]); P.ellips(15, 23, 9, 3, PAL.vatten[1]); P.rect(9, 22, 3, 1, PAL.vatten[0]); P.rect(19, 25, 4, 1, PAL.vatten[0]);
    P.rect(14, 10, 4, 14, F.sten[1]); P.rect(14, 10, 1, 14, F.sten[0]); P.rect(17, 10, 1, 14, F.sten[3]); P.ellips(16, 10, 6, 2, F.sten[0]); P.rect(11, 11, 10, 1, F.sten[2]); P.rect(15, 3, 2, 6, PAL.vatten[0]); P.px(13, 5, PAL.vatten[0]); P.px(18, 5, PAL.vatten[0]); P.px(12, 7, PAL.vatten[1]); P.px(19, 7, PAL.vatten[1]); P.px(15, 2, F.gradde[0]); },
  staty(P){ P.skugga(8, 33, 7, 2); lada(P, 2, 24, 12, 9, [F.sten[0], F.sten[1], F.sten[3]]); P.rect(1, 23, 14, 2, F.sten[0]); P.rect(1, 24, 14, 1, F.sten[2]); P.rect(5, 27, 6, 3, F.guld[2]); P.rect(7, 16, 2, 8, F.guld[3]);
    bm(P, 2, 2, ['.....yy.....', '.....yy.....', '....yygg....', '....yygg....', 'yyyyyyggggGG', '.yyyggggggG.', '..yggggggG..', '...gggggG...', '..yggggggG..', '..ygggGgGG..', '.yggG..GgGG.', '.gG......GG.'], BP); P.px(4, 4, F.gradde[0]); P.px(12, 3, F.gradde[0]); },
  neon(P){ P.skugga(8, 31, 6, 2); P.rect(7, 22, 2, 9, F.mork[1]); P.rect(4, 30, 8, 2, F.mork[2]); lada(P, 0, 1, 16, 22, [F.mork[0], F.natt[2], F.natt[3]]);
    bm(P, 2, 3, ['...ww.ww....', '..wwwwwww...', '.wwwwwwwww..', '.wwwwwwwww..', '.pp.cc.pp...', '.pp.cc.pp...', '.pp.cc.pp...', '..p.cc.p....', '..p.cc.p....', '..pppppp....', '............', '.yyyyyyyyy..', '............', '.c.c.c.c.c..', '............'], { w: F.guld[0], p: 0xff9a84, c: F.petrol[0], y: F.guld[1] }); },
  rodmatta(P){ lada(P, 0, 0, 32, 32, [F.sammet[0], F.sammet[1], F.sammet[3]]); for(let i = 0; i < 40; i++) P.px(3 + (hash(i, 1, 53) * 26 | 0), 3 + (hash(i, 2, 53) * 26 | 0), i & 1 ? F.sammet[0] : F.sammet[2]); P.ram(1, 1, 30, 30, F.guld[2]); for(let i = 1; i < 31; i += 2){ P.px(i, 0, F.guld[0]); P.px(i, 31, F.guld[4]); } P.rect(1, 1, 30, 1, F.guld[0]); P.rect(1, 1, 1, 30, F.guld[0]); for(let j = 5; j < 28; j += 4) for(let i = 5; i < 28; i += 4) P.px(i + ((j >> 2) & 1) * 2, j, F.sammet[2]); bm(P, 10, 10, ['.....yy.....', '.....yy.....', '....yygg....', 'yyyyyyggggGG', '.yyggggggG..', '..yggggG....', '..ygggggG...', '.yggG.GgG...', '.gG....GG...'], BP); },
  guldrep(P){ P.skugga(16, 15, 14, 2); for(const x of [3, 27]){ P.rect(x, 3, 2, 12, F.guld[2]); P.rect(x, 3, 1, 12, F.guld[0]); P.rect(x - 1, 1, 4, 3, F.guld[1]); P.rect(x - 1, 1, 4, 1, F.guld[0]); P.rect(x - 1, 14, 4, 2, F.guld[4]); }
    for(let i = 5; i < 27; i++){ const y = 5 + Math.round(Math.sin((i - 5) / 22 * Math.PI) * 4); P.px(i, y, F.sammet[0]); P.px(i, y + 1, F.sammet[2]); } },
  stralkastare(P){ P.skugga(8, 29, 6, 2); P.linje(8, 16, 3, 29, F.mork[1]); P.linje(8, 16, 13, 29, F.mork[1]); P.rect(7, 14, 2, 15, F.mork[0]); lada(P, 3, 3, 11, 11, [F.sten[0], F.sten[2], F.sten[4]]); P.ellips(8, 8, 3, 3, F.guld[0]); P.px(7, 7, F.gradde[0]); P.rect(2, 1, 13, 2, F.mork[1]); P.rect(1, 6, 2, 5, F.mork[1]); P.rect(14, 6, 2, 5, F.mork[2]); },
  fotovagg(P){ P.skugga(16, 37, 15, 2); lada(P, 0, 1, 32, 34, [F.gradde[0], F.gradde[1], F.gradde[3]]); P.rect(0, 1, 32, 3, F.guld[2]); P.rect(0, 1, 32, 1, F.guld[0]); P.rect(2, 35, 2, 3, F.mork[1]); P.rect(28, 35, 2, 3, F.mork[1]);
    for(let j = 0; j < 4; j++) for(let i = 0; i < 4; i++){ const x = 2 + i * 8 + (j & 1) * 3, y = 6 + j * 7; if(x < 27) bm(P, x, y, ['..y..', 'yyggG', '.ygG.', '.g.G.'], (i + j) & 1 ? BP : { y: F.sammet[0], g: F.sammet[1], G: F.sammet[3] }); } },
};
SAKRIT.guldpop = (P, n, v) => SAKRIT.popcorn(P, n, 10 + (v || 0));
SAKRIT.guldpalm = (P) => SAKRIT.palm(P, 1, 1);
const SAKH = { kassa: 38, popcorn: 34, guldpop: 34, lask: 34, godis: 28, vaxt: 23, bank: 16, affisch: 29, lampa: 33, matta: 32, palm: 35, guldpalm: 35, fontan: 36, staty: 35, neon: 33, rodmatta: 32, guldrep: 16, stralkastare: 31, fotovagg: 39 };
export const PLATT = { matta: 1, rodmatta: 1 };
export function sak(id, w, h, niva = 1, variant = 0){
  return minns(`sak:${id}:${niva}:${variant}`, () => { const hh = SAKH[id] || h * T, P = Pix(w * T + 2, hh + 2), Q = Pix(w * T, hh);
    SAKRIT[id](Q, niva, variant);
    for(let y = 0; y < hh; y++) for(let x = 0; x < w * T; x++){ const c = Q.get(x, y); if(c >= 0) P.px(x + 1, y + 1, c, Q.d[y * Q.w + x] === 0x1e1a14 && !PLATT[id] ? 0.28 : 1); }
    if(!PLATT[id]) P.kontur();
    return { c: P.canvas(), oy: hh - h * T + 1, ox: 1 }; });
}

// ---------- filmer: motiv, affischer och rutor på duken ----------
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
const GENREFARG = {
  stum:    [[0xd8c8ac, 0x8a8278, 0x443e3c], [0xf0e4cc, 0xb0a898, 0x645e58]],
  komedi:  [[0xf6d050, 0xe8604c, 0x8c2636], [0x9ad0d4, 0xf49aa0, 0x52307c]],
  aventyr: [[0x86c04a, 0xd8a030, 0x386c2e], [0xf2dca0, 0xc8503e, 0x74482c]],
  rymd:    [[0x3c3c68, 0x1e1a30, 0x7a4ca8], [0x284a88, 0x1e1a30, 0x3e9ad0]],
  skrack:  [[0x52307c, 0x2a1c1e, 0x8c2636], [0x364e68, 0x1e1a30, 0x386c2e]],
  premiar: [[0x8a3b2e, 0x4a1c1c, 0xe8b04a], [0x4a8fa0, 0x24505e, 0xe8b04a]],
};
// en film kan ha egna färger (festivalen, säsongspremiärerna); en okänd genre får premiärens
const genreFarg = (film) => film.farg || GENREFARG[film.genre] || GENREFARG.premiar;
const motivPal = (genre) => genre === 'stum' ? { k: 0x2a1c1e, w: 0xfff8ec, r: 0x645e58, y: 0xf0e4cc, g: 0xb0a898, G: 0x8a8278, b: 0x645e58, t: 0x8a8278, T: 0x645e58, c: 0xd8d0c0, e: 0xb0a898, o: 0xd8d0c0 }
  : { k: 0x2a1c1e, w: 0xfff8ec, r: 0xe8604c, o: 0xff9a84, y: 0xfff0a0, g: 0xe8b04a, G: 0xc08a30, b: 0xa46a3a, t: 0x6aaab6, T: 0x356e80, c: 0x9ad0d4, e: 0xb0a898 };
// affischen (20×28 + kontur): motivet på en färgplatta, med «titelrader» under
export function affisch(film, guld){
  return minns('aff:' + film.id + (guld ? 'g' : ''), () => { const P = Pix(22, 30), fa = genreFarg(film)[film.nr & 1];
    P.rect(1, 1, 20, 28, F.gradde[1]); P.rect(2, 2, 18, 17, fa[0]); P.rect(2, 13, 18, 6, fa[1]); if(film.nr & 2) for(let i = 0; i < 18; i += 3) P.px(2 + i, 3 + (i % 5), mix(fa[0], 0xffffff, 0.4));
    bm(P, 5, 4, MOTIV[film.motiv] || MOTIV.stjarna, motivPal(film.genre));
    P.rect(4, 21, 14, 2, fa[2]); P.rect(6, 24, 10, 1, F.gradde[4]); P.rect(8, 26, 6, 1, F.gradde[3]);
    if(guld || film.genre === 'premiar' || film.ram){ P.ram(1, 1, 20, 28, F.guld[2]); P.rect(1, 1, 20, 1, F.guld[0]); P.rect(1, 1, 1, 28, F.guld[0]); }
    P.kontur(); return P.canvas(); });
}
export function affischTom(){ return minns('afftom', () => { const P = Pix(22, 30); P.rect(1, 1, 20, 28, 0xcdb688); P.rect(2, 2, 18, 26, 0xdcc89c); bm(P, 7, 9, ['..kkkk..', '.kk..kk.', '.....kk.', '....kk..', '...kk...', '...kk...', '........', '...kk...'], { k: 0xb89c68 }); P.kontur(); return P.canvas(); }); }
const SIFFRA = { 3: ['www', '..w', 'www', '..w', 'www'], 2: ['www', '..w', 'www', 'w..', 'www'], 1: ['.w.', 'ww.', '.w.', '.w.', 'www'] };
// En filmruta på duken. fas: -3,-2,-1 = nedräkningen, annars scen × 2 + bild: varje film har sex scener i genrens
// färger (anslaget, resan, mötet, faran, natten och slutet) och varje scen två bilder som växlar.
const HUVUD = ['.kkkk.', 'kkkkkk', 'kkkkkk', '.kkkk.', '..kk..', '.kkkk.', 'kkkkkk', 'kkkkkk'];
const scenFarg = (film, sc) => genreFarg(film)[(film.nr + (sc >= 3 ? 1 : 0)) & 1];
// färgen som duken lyser med i en scen (skenet på publiken)
export const filmfarg = (film, sc) => { const fa = scenFarg(film, sc); return sc === 3 ? fa[2] : sc === 5 ? mix(fa[0], fa[1], 0.5) : fa[0]; };
export function filmruta(film, dukNiva, fas){
  return minns('ruta:' + film.id + ':' + dukNiva + ':' + fas, () => { const d = dukMatt(dukNiva), P = Pix(d.w, d.h), cx = d.w >> 1, W = d.w, H = d.h;
    if(fas < 0){ P.rect(0, 0, W, H, 0xd8c8ac); P.rect(cx, 0, 1, H, 0x8a8278); P.rect(0, H >> 1, W, 1, 0x8a8278); P.ellips(cx, H >> 1, 6, 6, 0x645e58); P.ellips(cx, H >> 1, 5, 5, 0xf0e4cc); bm(P, cx - 1, (H >> 1) - 2, SIFFRA[-fas], { w: 0x2a1c1e }); for(let y = 0; y < H; y += 4){ P.rect(1, y + 1, 2, 2, 0x443e3c); P.rect(W - 3, y + 1, 2, 2, 0x443e3c); } return P.canvas(); }
    const sc = fas >> 1, ph = fas & 1, fa = scenFarg(film, sc), mp = motivPal(film.genre), mot = MOTIV[film.motiv] || MOTIV.stjarna, lj = mix(fa[0], 0xfff8ec, 0.55), my = Math.max(0, (H - 12) >> 1), hor = Math.round(H * 0.62);
    const prick = (n, s) => { for(let i = 0; i < n; i++) P.px((hash(i, film.nr, s) * W + ph * 2) % W | 0, hash(i, film.nr, s + 1) * (hor - 2) | 0, lj); };
    if(sc === 0){        // anslaget: motivet mitt i bild, sol eller måne till vänster
      P.rect(0, 0, W, hor, fa[0]); P.rect(0, hor, W, H - hor, fa[1]); P.rect(0, hor, W, 1, mix(fa[1], 0xfff8ec, 0.25)); prick(6, 4);
      P.ellips(12, 5, 3, 3, lj); P.px(11, 4, 0xfff8ec); bm(P, cx - 6, my + ph, mot, mp);
    } else if(sc === 1){ // resan: kullar vid horisonten, motivet rör sig från vänster
      P.rect(0, 0, W, hor, fa[0]); P.ellips(W * 0.72 | 0, hor + 2, 16, 6, fa[2]); P.ellips(W * 0.3 | 0, hor + 3, 20, 5, mix(fa[2], fa[1], 0.5)); P.rect(0, hor, W, H - hor, fa[1]); P.rect(0, hor, W, 1, mix(fa[1], 0xfff8ec, 0.25)); prick(4, 14);
      for(let x = 2 + ph * 3; x < W; x += 9) P.rect(x, H - 3, 4, 1, mix(fa[1], 0x2a1c1e, 0.3));
      bm(P, (W * 0.22 | 0) + ph * 3, my + 1, mot, mp); bm(P, W - 20 - ph, 3, ['.w.w.', 'w.w.w'], { w: lj });
    } else if(sc === 2){ // mötet: två huvuden mot varandra och motivet mellan dem
      P.rect(0, 0, W, H, fa[1]); P.rect(0, 0, W, 3, fa[0]); P.rect(0, H - 4, W, 4, fa[2]); P.rect(0, H - 4, W, 1, mix(fa[2], 0xfff8ec, 0.2));
      bm(P, cx - 22, H - 12 + ph, HUVUD, { k: 0x2a1c1e }); bm(P, cx + 16, H - 12 + (1 - ph), HUVUD, { k: 0x3a2628 }); P.px(cx - 20, H - 10 + ph, lj); P.px(cx + 20, H - 10 + (1 - ph), lj);
      bm(P, cx - 6, 1, mot, mp); if(ph) bm(P, cx - 13, 4, ['w.w'], { w: 0xfff8ec }); else bm(P, cx + 10, 4, ['w.w'], { w: 0xfff8ec });
    } else if(sc === 3){ // faran: mörk bild med fartränder, motivet skakar
      P.rect(0, 0, W, H, fa[2]); for(let i = 0; i < 9; i++){ const y = (hash(i, film.nr, 24) * H) | 0, x = ((hash(i, film.nr, 25) * W) + ph * 7) % W | 0; P.rect(x, y, 6 + (i & 3) * 2, 1, i & 1 ? fa[0] : lj); }
      P.rect(0, H - 2, W, 2, 0x2a1c1e); bm(P, cx - 6 + (ph ? 2 : -1), my + (ph ? 0 : 1), mot, mp); bm(P, cx + (ph ? -14 : 10), my + 2, ['w..w', '.ww.', '.ww.', 'w..w'], { w: 0xfff0a0 });
    } else if(sc === 4){ // natten: stjärnhimmel och måne, motivet till höger
      P.rect(0, 0, W, hor, fa[1]); P.rect(0, hor, W, H - hor, fa[2]); P.rect(0, hor, W, 1, fa[0]); for(let i = 0; i < 14; i++) P.px(hash(i, film.nr, 34) * W | 0, hash(i, film.nr, 35) * (hor - 1) | 0, (i + ph) & 3 ? lj : 0xfff8ec);
      P.ellips(W - 12, 5, 3, 3, 0xfff8ec); P.ellips(W - 11 + ph, 4, 2, 2, fa[1]); bm(P, (W * 0.6 | 0) - ph * 2, my + 1, mot, mp);
    } else {             // slutet: solnedgång i tre band, motivet mitt i och glitter runt om
      const b = H / 3 | 0; P.rect(0, 0, W, b, fa[0]); P.rect(0, b, W, b, mix(fa[0], fa[1], 0.5)); P.rect(0, b * 2, W, H - b * 2, fa[1]); P.ellips(cx, b * 2, 9, 5, lj); P.rect(0, b * 2, W, H - b * 2, fa[1]); P.rect(0, b * 2, W, 1, mix(fa[1], 0xfff8ec, 0.3));
      bm(P, cx - 6, my, mot, mp); for(const [x, y] of [[cx - 16, 3], [cx + 13, 5], [cx - 24, 9], [cx + 22, 2]]) bm(P, x + ph, y + (x & 1 ? ph : 0), ['.w.', 'www', '.w.'], { w: 0xfff8ec });
      for(const [x, y] of [[0, 0], [W - 3, 0], [0, H - 3], [W - 3, H - 3]]) P.rect(x, y, 3, 3, 0x2a1c1e, 0.35);
    }
    if(film.genre === 'stum'){ const sx = (hash(fas, film.nr, 9) * W) | 0; P.rect(sx, 0, 1, H, 0xfff8ec, 0.5); P.px((sx * 7 + 5) % W, (sx * 3) % H, 0x2a1c1e); }
    return P.canvas(); });
}

// ---------- ridån och projektorn (a6) ----------
// ena halvan av ridån framför duken, b bildpunkter bred (ritad för vänster sida, vecken räknas från ytterkanten)
export function rida(b, h){ return minns('rida:' + b + ':' + h, () => { const P = Pix(b, h), r = F.sammet;
  for(let x = 0; x < b; x++){ const t = VECK[x & 7]; for(let y = 0; y < h; y++) P.px(x, y, r[y === 0 ? Math.min(4, t + 1) : t]); if((x & 7) === 4) P.px(x, (h >> 1) + (x & 3), r[3]); }
  P.rect(b - 1, 0, 1, h, r[4]); if(b > 2) P.rect(b - 2, 0, 1, h, r[3]);
  for(let x = 0; x < b; x++){ P.px(x, h - 2, x & 1 ? F.guld[0] : F.guld[2]); P.px(x, h - 1, F.guld[4]); }
  return P.canvas(); }); }
// projektorn som hänger i taket längst bak i salongen, sedd uppifrån med linsen mot duken (16×14)
export function projektor(lyser){ return minns('proj:' + (lyser | 0), () => { const P = Pix(18, 16), m = F.mork, st = F.sten;
  P.rect(8, 1, 2, 3, st[3]); P.px(8, 1, st[1]);                                                   // takfästet
  lada(P, 3, 6, 12, 8, [m[0], m[1], m[3]]); P.rect(4, 7, 10, 1, mix(m[0], 0xfff8ec, 0.2)); P.rect(4, 12, 10, 1, m[2]);
  P.ellips(5, 9, 2, 2, st[2]); P.px(5, 9, st[4]); P.px(4, 8, st[0]); P.ellips(12, 9, 2, 2, st[3]); P.px(12, 9, st[4]); P.px(11, 8, st[1]);   // filmrullarna
  P.rect(7, 3, 4, 3, st[3]); P.rect(7, 3, 1, 3, st[1]); P.rect(8, 2, 2, 1, lyser ? F.gradde[0] : F.petrol[3]); if(lyser){ P.px(8, 3, F.guld[0]); P.px(9, 3, F.guld[0]); }
  P.px(13, 11, lyser ? 0x86c04a : F.sammet[1]); P.px(8, 11, F.guld[2]); P.px(9, 11, F.guld[3]);
  P.kontur(); return P.canvas(); }); }

// det stora låset som sitter på en nybyggd salong tills den avtäcks (a7), 26×30
export function storLas(){ return minns('storlas', () => { const P = Pix(26, 30), gu = F.guld, st = F.sten;
  for(let y = 1; y < 14; y++) for(let x = 5; x < 21; x++){ const dx = x - 12.5, dy = y - 9, d = Math.hypot(dx, dy * 0.95); if(y < 9 ? d <= 8 && d > 4.2 : (x < 9 || x > 16)) P.px(x, y, x < 8 ? st[0] : x > 17 ? st[3] : y < 3 ? st[0] : st[1]); }
  lada(P, 2, 13, 22, 16, [gu[0], gu[2], gu[4]]); P.rect(3, 14, 20, 1, gu[1]); P.rect(3, 15, 1, 13, gu[1]); P.rect(4, 26, 19, 1, gu[3]); P.rect(22, 15, 1, 12, gu[3]);
  for(const [x, y] of [[4, 15], [21, 15], [4, 26], [21, 26]]){ P.px(x, y, gu[0]); P.px(x, y + 1, gu[4]); }
  P.ellips(13, 19, 2, 2, K); P.rect(12, 20, 2, 5, K); P.px(12, 18, F.mork[0]); P.rect(6, 17, 1, 6, gu[0]); P.px(7, 17, gu[0]);
  P.kontur(); return P.canvas(); }); }

// ---------- effekter ----------
export function damm(f){ return minns('damm:' + f, () => { const P = Pix(20, 16), r = 2 + f * 2; for(const [x, y, s] of [[6, 10, r], [13, 9, r - 1], [10, 5, Math.max(1, r - 2)]]){ P.ellips(x + (f - 1) * (x < 10 ? -1 : 1), y - f, s, s, F.gradde[2]); P.ellips(x + (f - 1) * (x < 10 ? -1 : 1) - 1, y - f - 1, Math.max(1, s - 1), Math.max(1, s - 1), F.gradde[0]); } return P.canvas(); }); }
export function skrap(n){ return minns('skrap:' + n, () => { const P = Pix(16, 12); bm(P, 0, 0, [['....ww......', '...wwy..r...', '...ww..rr...', '.........w..', '..y.....wwy.', '.........w..'], ['..rr........', '.rwwr....y..', '.rwwr.......', '..rr....ww..', '.......wyw..', '....y...w...'], ['.....t......', '....ttT.....', '....ttT..w..', '.w...T..wyw.', 'wyw......w..', '.w....y.....']][n % 3], BP); P.kontur(); return P.canvas(); }); }
export function glimt(){ return minns('glimt', () => { const P = Pix(7, 7); bm(P, 0, 0, ['...y...', '...y...', '..ywy..', 'yywwwyy', '..ywy..', '...y...', '...y...'], { y: F.guld[0], w: F.gradde[0] }); return P.canvas(); }); }
export function pratbubbla(tecken){ return minns('prat:' + tecken, () => { const P = Pix(13, 13); P.rect(2, 1, 9, 8, F.gradde[0]); P.rect(1, 2, 11, 6, F.gradde[0]); P.rect(5, 9, 3, 1, F.gradde[0]); P.px(6, 10, F.gradde[0]);
    const M = { ha: ['r.r.rr.', 'rrr.r.r', 'r.r.rrr', 'r.r.r.r'], ut: ['..rr...', '..rr...', '..rr...', '.......', '..rr...'], hj: ['.r.r...', 'rrrrr..', '.rrr...', '..r....'], st: ['..y....', 'yyyyy..', '.yyy...', '.y.y...'], zz: ['ttt....', '..t....', '.t.....', 'ttt....'], no: ['..kk...', '..k.k..', '..k....', 'kkk....', 'kkk....'] }[tecken] || [];
    bm(P, 3, 3, M, { r: 0xe8604c, y: F.guld[2], t: F.petrol[2], k: F.mork[1] }); P.kontur(); return P.canvas(); }); }

// ---------- appikonen (64×64, förstoras ×16): en popcornbägare framför en röd ridå och en lysande duk ----------
export function appikon(){
  return minns('appikon', () => { const P = Pix(64, 64);
    for(let x = 0; x < 64; x++){ const k = x & 7; P.rect(x, 0, 1, 64, F.sammet[k < 2 ? 1 : k < 5 ? 2 : k < 7 ? 3 : 4]); }
    P.rect(12, 8, 40, 30, F.mork[2]); P.rect(14, 10, 36, 26, F.petrol[3]); P.rect(14, 10, 36, 2, F.petrol[2]); P.rect(14, 34, 36, 2, F.petrol[4]);
    for(const [x, y] of [[18, 14], [44, 16], [22, 28], [46, 30]]) bm(P, x, y, ['.y.', 'yyy', '.y.'], { y: F.guld[0] });
    P.rect(0, 0, 64, 7, F.guld[2]); P.rect(0, 0, 64, 2, F.guld[0]); P.rect(0, 6, 64, 1, F.guld[4]); for(let x = 0; x < 64; x++){ const k = x % 8; if(k >= 2 && k <= 5) P.px(x, 7, F.guld[3]); if(k === 3 || k === 4) P.px(x, 8, F.guld[3]); }
    for(let y = 7; y < 64; y++){ const w = 6 + Math.round(Math.sin(y / 9) * 2); for(let x = 0; x < w; x++){ const k = x & 3; P.px(x, y, F.sammet[k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 3]); P.px(63 - x, y, F.sammet[k === 0 ? 3 : k === 1 ? 2 : k === 2 ? 1 : 1]); } }
    P.rect(0, 56, 64, 8, F.mork[2]); P.rect(0, 56, 64, 1, F.mork[0]);
    // bägaren
    const bx = 20, by = 30; P.skugga(32, 60, 16, 3, 0.4);
    for(let y = 0; y < 28; y++){ const ins = Math.round(y / 28 * 4); for(let x = ins; x < 24 - ins; x++){ const rand = ((x + 1) >> 2) & 1; let c = rand ? F.gradde[0] : 0xe8604c; if(x >= 24 - ins - 3) c = rand ? F.gradde[2] : F.sammet[2]; else if(x <= ins) c = rand ? F.gradde[0] : 0xff9a84; P.px(bx + x, by + y, c); } }
    P.rect(bx - 1, by - 2, 26, 3, F.gradde[0]); P.rect(bx - 1, by, 26, 1, F.gradde[3]);
    for(const [x, y, r] of [[24, 24, 4], [32, 22, 5], [40, 24, 4], [28, 19, 4], [37, 18, 4], [32, 14, 4], [22, 27, 3], [42, 27, 3]]){ P.ellips(x, y, r, r, F.guld[0]); P.ellips(x - 1, y - 1, r - 1, r - 1, F.gradde[0]); P.px(x + r - 2, y + r - 2, F.guld[2]); P.px(x + r - 1, y + 1, F.guld[2]); }
    P.rect(bx - 1, by - 2, 26, 3, F.gradde[0]); P.rect(bx - 1, by, 26, 1, F.gradde[3]);
    bm(P, 27, 40, ['....yy....', '....yy....', '...yygg...', 'yyyyyggggG', '.yyggggGG.', '..yggggG..', '..ygggggG.', '.yggG.GgG.', '.gG....GG.'], BP);
    // kontur runt bägaren och popcornen
    for(let y = 10; y < 60; y++) for(let x = 14; x < 50; x++){ /* lämnas: bakgrunden täcker hela ikonen, ingen alfa */ }
    return P.canvas(); });
}

// ---------- för nya moduler (festival.js, stad.js, sasong.js): ritverktygen och nya motiv och saker ----------
export { bm, BP, lada, minns };
export const nyaMotiv = (m) => Object.assign(MOTIV, m);
// s6: stad.js färgar om gatan, rummens ytterväggar, lobbyns tapet och entrétaket i varje ny stad.
// krok.nyckel() ingår i cachenycklarna, så varje stad får egna bilder.
export const krok = { nyckel: () => '', gata: null, rum: null, entre: null };
export function nySak(id, h, rita, platt){ SAKRIT[id] = rita; SAKH[id] = h; if(platt) PLATT[id] = 1; }
