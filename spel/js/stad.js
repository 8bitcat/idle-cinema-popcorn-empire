// Idle Cinema – en ny stad efter Premiärpalatset (s6). På nivå 10 kan spelaren öppna en ny biograf i en ny stad:
// spelet börjar om på nivå 1, men stjärnorna blir för alltid ×1,5 för varje stad (S.stad). Guldbiljetter, affischer,
// gulddukar, köp, festivalen och dekoren från köp och festivaler följer med. Mynt, salonger, rum, personal och dekor
// som köpts för mynt blir kvar i den gamla staden.
// Varje stad har sitt utseende: trottoar, gräsremsa, gata, ytterväggar, lobbyns tapet och entrétakets randiga markis
// färgas om (grafik.js krok), och på gatan står en skylt med stadens namn och något som hör till staden.
// spel.js anropar steg(), lobby() och sidknapp(); varld.js räknar S.stad i stjMult().
import { L, LANG } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import { R } from './varld.js';
import { RUTOR } from './rutor.js';
import { V, C, r2, g, text, stycke, rekt, rit, ik, biljett, papper, knapp, yta, A, X, nedtryckt } from './ui.js';

const ARK = window.ARK, F = G.F, PAL = ARK.PAL;
const S = () => VA.S;

// ---------- städerna ----------
// sten = trottoaren (5 toner), gron = gräsremsan och buskarna (5), asfalt (6, ljus till mörk), tapet = lobbyns tapet (5),
// fasad = ytterväggarna och husväggens topp (4), markis = entrétakets ränder [färg, mörk, ljus rand, ljusast]
const STADER = [
  { id: 'hem', namn: ['Hometown', 'Hemstaden'] },
  { id: 'kust', namn: ['Coast Town', 'Kuststaden'],
    sten: [0xfff1d6, 0xecd9b0, 0xd8c098, 0xb89c74, 0x8a7458], gron: [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48, 0x7c5c34],
    asfalt: [0x7c8c98, 0x6a7a88, 0x5a6a78, 0x526270, 0x46545e, 0x3a4650], tapet: [0x9ad0d4, 0x6cc4e4, 0x5ab4d8, 0x3e9ad0, 0x2a70b0],
    fasad: [0xd8e4e8, 0xb4c8d0, 0x8ca8b4, 0x6a8494], markis: [0x3e9ad0, 0x2a70b0, 0xfff1d6, 0xfff8ec] },
  { id: 'gamla', namn: ['Old Town', 'Gamla stan'],
    sten: [0xc8b8a0, 0xa89478, 0x86735a, 0x645440, 0x463a2c], gron: [0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e, 0x2a5424],
    asfalt: [0x8a7c6c, 0x766a5c, 0x6a5e50, 0x5e5446, 0x52483c, 0x443a30], tapet: [0x8cb07a, 0x6a9a5c, 0x5a8a4e, 0x4a7840, 0x2e5428],
    fasad: [0xf2d48a, 0xe2b868, 0xc8984c, 0xa07434], markis: [0x4c8a36, 0x2e5428, 0xfff1d6, 0xfff8ec] },
  { id: 'neon', namn: ['Neon City', 'Neonstaden'],
    sten: [0x8c86a8, 0x6c6890, 0x5a5682, 0x464470, 0x323058], gron: [0xffc8c0, 0xf49aa0, 0xd06a80, 0xa874d0, 0x7a4ca8],
    asfalt: [0x4a4468, 0x3e3a5c, 0x343050, 0x2e2a48, 0x28243e, 0x201c34], tapet: [0xe0b8f0, 0xa874d0, 0x9464c4, 0x7a4ca8, 0x52307c],
    fasad: [0x5a5a8c, 0x46467a, 0x3c3c68, 0x2a2848], markis: [0xd06a80, 0x7a4ca8, 0xffc8c0, 0xfff8ec] },
  { id: 'berg', namn: ['Mountain Village', 'Bergsbyn'],
    sten: [0xe8e0d0, 0xc8c0b0, 0xa8a090, 0x847c70, 0x605850], gron: [0xfff8ec, 0xf0ecf0, 0xd8d8e4, 0xb8bccc, 0x9ca4b8],
    asfalt: [0xa8a4b0, 0x9894a0, 0x88848e, 0x7c7884, 0x6c6874, 0x5a5662], tapet: [0xe8b878, 0xc98e52, 0xb47c46, 0xa46a3a, 0x7c4a2a],
    fasad: [0xa46a3a, 0x8a5634, 0x7c4a2a, 0x56321e], markis: [0xc23e3a, 0x8c2636, 0xfff8ec, 0xffffff] },
];
// stad n:s utseende: 0 är hemstaden, sedan går de fyra nya runt
export const utseende = (n = S().stad | 0) => n <= 0 ? STADER[0] : STADER[1 + (n - 1) % 4];
export const stadNamn = (n = S().stad | 0) => L(utseende(n).namn);
export const bonus = (n = S().stad | 0) => 1 + 0.5 * n;
const DEC = LANG === 'en' || LANG === 'ms' ? '.' : ',';
const gangerText = (n) => '×' + (Math.round(bonus(n) * 10) / 10).toFixed(1).replace('.', DEC).replace(/[.,]0$/, '');
// spelaren kan flytta på nivå 10, efter guiden
export const kan = () => S().niva >= 9 && S().guide.klar;

// ---------- färgerna i varje stad: grafik.js frågar krok ----------
const GAMMAL = {
  sten: F.sten, gron: F.gron, asfalt: [0x6a6470, 0x5a5460, 0x4a444e, 0x403a46, 0x3a3440, 0x2e2832],
  tapet: [0x5c9cae, F.petrol[2], 0x44869a, 0x3a7888, F.petrol[4]],
  fasad: [F.mork[0], ARK.mix(F.mork[1], F.mork[0], 0.35), F.mork[1], F.mork[2]],
  markis: [F.sammet[1], F.sammet[3], F.gradde[1], F.gradde[0]],
};
let forhand = -1;                                                  // rutan ritar nästa stad i förväg
const visad = () => forhand >= 0 ? utseende(forhand) : utseende();
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
// varje punkt i rutan som ligger nära en färg i `fran` får motsvarande färg i `till`, med samma ljus och skugga
function farga(P, x0, y0, w, h, fran, till, utom){
  const f = fran.map(rgb), t = till.map(rgb);
  for(let y = y0; y < y0 + h; y++) for(let x = x0; x < x0 + w; x++){ if(utom?.(x, y)) continue; const c = P.get(x, y); if(c < 0) continue;
    const p = rgb(c); let b = -1, bd = 46 * 46;
    for(let i = 0; i < f.length; i++){ const d = (p[0] - f[i][0]) ** 2 + (p[1] - f[i][1]) ** 2 + (p[2] - f[i][2]) ** 2; if(d < bd){ bd = d; b = i; } }
    if(b < 0) continue; const o = f[b], n = t[Math.min(b, t.length - 1)], ny = [0, 1, 2].map(k => Math.max(0, Math.min(255, Math.round(n[k] * (p[k] + 8) / (o[k] + 8)))));
    P.d[y * P.w + x] = (ny[0] << 16) | (ny[1] << 8) | ny[2]; }
}
G.krok.nyckel = () => { const u = visad(); return u.id === 'hem' ? '' : ':' + u.id; };
G.krok.gata = (P, dx) => { const u = visad(); if(!u.sten) return;
  const mattan = (x, y) => y < 47 && x >= dx - 8 && x < dx + 26;   // mattan och repen vid dörren behåller sina färger
  farga(P, 0, 0, 192, 8, GAMMAL.fasad, u.fasad, (x) => x >= dx - 4 && x < dx + 20);
  farga(P, 0, 8, 192, 39, [...GAMMAL.sten, ...GAMMAL.gron], [...u.sten, ...u.gron], mattan);
  farga(P, 0, 47, 192, 25, GAMMAL.asfalt, u.asfalt);
};
G.krok.rum = (P, typ) => { const u = visad(); if(!u.sten) return;
  farga(P, 0, 0, 16, P.h, GAMMAL.fasad, u.fasad); farga(P, 176, 0, 16, P.h, GAMMAL.fasad, u.fasad);
  if(typ === 'lobby') farga(P, 16, 0, 144, 32, GAMMAL.tapet, u.tapet, (x, y) => x >= 74 && x < 102 && y >= 6 && y < 18);
};
G.krok.entre = (P) => { const u = visad(); if(u.markis) farga(P, 0, 0, 64, 10, GAMMAL.markis, u.markis); };

// ---------- flytten ----------
export function nyStad(){
  const s = S(), fore = s.stad | 0;
  // dekor från köp, guldbiljetter och festivaler följer med i förrådet
  for(const sak of s.saker){ const d = D.SAKER[sak.id]; if(d && (d.kop || d.bilj)) s.lager[sak.id] = (s.lager[sak.id] | 0) + 1; }
  Object.assign(s, { stad: fore + 1, mynt: 200, stj: 0, niva: 0, rum: ['sal'], sal: [{ rader: 2, duk: 0, smuts: 0, dricks: 0 }], vanthall: 0, personal: {}, gratisAnst: 0, ips: 0,
    saker: [{ u: s.nid++, id: 'kassa', x: 2, y: 0, n: 1 }, { u: s.nid++, id: 'popcorn', x: 6, y: 0, n: 1 }], stadVisad: fore + 1 });
  delete s.ipsB;
  R.folk.length = 0; R.sal.length = 0; R.koer = new Map(); R.disk = new Map(); R.stadare = null; R.pott = {}; R.uteN = 0; R.inkAcc = 0; R.inkAccB = 0; R.inkT = 0;
  VA.layout(); VA.spara();
  A.hStat?.('ny_stad', { niva: fore + 1 });
  X.visNiva = null; X.cam.y = 99999;
}

function flyttad(){ nyStad(); A.ljud?.('fanfar'); A.konfetti?.(V.W / 2, V.H * 0.4, 50);
  A.ko('belon', { rubrik: L(['Welcome to {0}!', 'Välkommen till {0}!'], stadNamn()), ik: 'stjarna', text: L(['Stars forever: {0}', 'Stjärnor för alltid: {0}'], gangerText(S().stad | 0)) }); }

// ---------- varje bildruta: rutan visas av sig själv en gång när nivå 10 nås ----------
let koll = 0;
export function steg(dt){
  koll -= dt; if(koll > 0) return; koll = 1;
  const s = S(); if(!kan() || X.forstaPass || X.modal || X.ko.length || X.place || X.fira) return;
  if((s.stadVisad | 0) > (s.stad | 0)) return;
  s.stadVisad = (s.stad | 0) + 1; A.ko('stad'); A.hStat?.('ny_stad_visad', { niva: (s.stad | 0) + 1 }); A.spara();
}

// ---------- ritning: skylten på gatan och knappen vid kanten ----------
// gatuskylten sitter på husväggen längst till höger, så att gatan är fri och premiärens strålkastare inte skymmer den
function skylt(){ return G.minns('stad:skylt:' + utseende().id, () => { const P = ARK.Pix(46, 13), u = utseende(), gu = F.guld;
  G.lada(P, 1, 1, 44, 11, [gu[1], gu[2], gu[4]]); P.rect(3, 3, 40, 7, u.markis[0]); P.rect(3, 3, 40, 1, u.markis[2]); P.rect(3, 9, 40, 1, u.markis[1]);
  P.kontur(); return P.canvas(); }); }
// en sak per stad: parasoll vid kusten, gaslykta i gamla stan, neonpalm i neonstaden och en snögran i bergsbyn
function sak(){ return G.minns('stad:sak:' + utseende().id, () => { const P = ARK.Pix(24, 40), u = utseende();
  if(u.id === 'kust'){ P.skugga(12, 37, 8, 2); P.rect(11, 8, 2, 30, F.gradde[3]); P.rect(11, 8, 1, 30, F.gradde[1]);
    for(let i = 0; i < 11; i++){ const c = (i >> 1) & 1 ? F.gradde[0] : u.markis[0]; P.rect(1 + i * 2, 9 - Math.round(Math.sin(i / 10 * Math.PI) * 6), 2, 2 + Math.round(Math.sin(i / 10 * Math.PI) * 6), c); }
    P.rect(1, 9, 22, 1, u.markis[1]); P.ellips(5, 35, 2, 1, F.gradde[0]); P.px(18, 36, F.rosa[1]); }
  else if(u.id === 'gamla'){ P.skugga(12, 37, 6, 2); P.rect(11, 12, 2, 26, F.mork[2]); P.rect(11, 12, 1, 26, F.mork[0]); P.rect(9, 35, 6, 3, F.mork[1]);
    G.lada(P, 7, 2, 10, 10, [F.mork[0], F.mork[1], F.mork[3]]); P.rect(9, 4, 6, 6, F.guld[0]); P.rect(9, 4, 6, 1, F.gradde[0]); P.rect(11, 0, 2, 2, F.mork[1]); }
  else if(u.id === 'neon'){ P.skugga(12, 37, 6, 2); P.rect(11, 14, 2, 24, u.markis[1]); P.rect(11, 14, 1, 24, u.markis[2]);
    G.bm(P, 5, 2, ['...y.....y...', '..y.y...y.y..', '.y...y.y...y.', 'y.....y.....y', '.....yyy.....', '....y.y.y....', '...y..y..y...', '......y......', '......y......', '......y......', '......y......', '......y......'], { y: u.markis[2] }); }
  else { P.skugga(12, 37, 9, 2); P.rect(11, 32, 3, 6, F.tra[3]);
    for(let i = 0; i < 4; i++){ const w = 3 + i * 3, y = 2 + i * 8; P.rect(12 - w, y + 6, w * 2 + 1, 3, F.gron[3]); P.rect(12 - w + 2, y + 3, w * 2 - 3, 3, F.gron[2]); P.rect(12 - w + 1, y + 6, w * 2 - 1, 1, F.gradde[0]); P.rect(12 - w + 3, y + 3, w * 2 - 5, 1, F.gradde[0]); }
    P.rect(11, 0, 3, 3, F.guld[1]); P.px(12, 1, F.guld[0]); }
  P.kontur(); return P.canvas(); }); }
export function lobby(lista, K){
  if(!(S().stad | 0)) return; const { sx, sy } = K, LR = VA.lobbyRader();
  lista.push([LR - 0.02, () => { const x = sx(9.1), y = sy(LR) - 6; rit(skylt(), x, y); text(stadNamn(), x + 46, y + 13, { size: 10, bold: true, farg: C.vit, align: 'center', max: 78 }); }]);
  lista.push([LR + 1.2, () => rit(sak(), sx(10.3), sy(LR + 1.2) - 76)]);
}
// knappen «Ny stad» vid högerkanten (under festivalens) → höjden den tog
export function sidknapp(y0){
  if(!kan() || X.place) return 0; const x = V.W - 56, y = y0 + 8, w = 50, h = 62, ner = nedtryckt('stad') ? 2 : 0;
  biljett(x, y, w, h, 'petrol', { ner: !!ner }); ik('rum', x + 11, y + 6 + ner);
  stycke(L(['New City', 'Ny stad']), x + w / 2, y + 44 + ner, w - 6, { size: 10, bold: true, farg: C.vit, align: 'center', maxRader: 2, lh: 11, mitt: true });
  yta('stad', x - 2, y, w + 4, h, () => A.oppna('stad'));
  return h + 8;
}

// ---------- rutan ----------
Object.assign(RUTOR, {
  stad: { h: () => 58 + 520, titel: () => L(['A New City', 'En ny stad']), paus: true,
    rita(m, x, y, w, h){
      const s = S(), nasta = (s.stad | 0) + 1;
      // gatan i nästa stad, ritad i förväg
      forhand = nasta; const gata = G.gata(VA.DORR, false), tak = G.entretak(0); forhand = -1;
      const bw = Math.min(192, r2(w / 2)), sx0 = Math.max(0, VA.DORR * 16 + 8 - bw / 2); papper(x, y, w, 104);
      g.imageSmoothingEnabled = false; g.drawImage(gata, sx0, 0, bw, 47, x + r2((w - bw * 2) / 2), y + 6, bw * 2, 94);
      g.drawImage(tak, x + r2((w - bw * 2) / 2) + (VA.DORR * 16 - 24 - sx0) * 2, y + 6, 128, 28);
      text(stadNamn(nasta), x + w / 2, y + 122, { size: 20, bold: true, farg: C.guldL, align: 'center', max: w });
      let ry = y + 142; papper(x, ry, w, 50, { vald: true }); ik('stjarna', x + 8, ry + 11);
      text(L(['Stars forever: {0}', 'Stjärnor för alltid: {0}'], gangerText(nasta)), x + 44, ry + 25, { size: 14, bold: true, max: w - 52 });
      ry += 60;
      text(L(['You keep', 'Du behåller']), x + 2, ry + 8, { size: 13, bold: true, farg: C.guldL, max: w });
      stycke(L(['Golden tickets, posters, golden screens, purchases, the festival, and decor from purchases and festivals.', 'Guldbiljetter, affischer, gulddukar, köp, festivalen och dekor från köp och festivaler.']), x + 2, ry + 24, w - 4, { size: 12, farg: C.gradde, maxRader: 3, lh: 15 });
      ry += 76;
      text(L(['You start over with', 'Du börjar om med']), x + 2, ry + 8, { size: 13, bold: true, farg: C.guldL, max: w });
      stycke(L(['Coins, screens, rooms, staff and decor bought with coins. They stay in the old city.', 'Mynt, salonger, rum, personal och dekor som köpts för mynt. De blir kvar i den gamla staden.']), x + 2, ry + 24, w - 4, { size: 12, farg: C.gradde, maxRader: 3, lh: 15 });
      if(!kan()){ text(L(['Reach level 10 first.', 'Nå nivå 10 först.']), x + w / 2, y + h - 30, { size: 13, bold: true, farg: C.gradde, align: 'center', max: w }); return; }
      const bh = 50, by = y + h - bh - 4;
      if(!m.saker) knapp('stadFlytta', x + r2(w / 2) - 140, by, 280, bh, L(['Open a cinema in {0}', 'Öppna en bio i {0}'], stadNamn(nasta)), () => { m.saker = 1; }, { farg: 'gron', ik: 'rum', size: 14 });
      else { text(L(['Are you sure? You start at level 1.', 'Säker? Du börjar på nivå 1.']), x + w / 2, by - 14, { size: 12, bold: true, farg: C.gradde, align: 'center', max: w });
        const hw = r2((w - 8) / 2);
        knapp('stadNej', x, by, hw, bh, L(['Not yet', 'Inte än']), () => A.stang(), { farg: 'mork', size: 14 });
        knapp('stadJa', x + hw + 8, by, hw, bh, L(['Yes, move', 'Ja, flytta']), () => { m.efter = flyttad; A.stang(); }, { farg: 'gron', size: 14 }); }
    } },
});
