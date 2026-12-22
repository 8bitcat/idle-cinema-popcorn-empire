// Idle Cinema – veckans filmfestival (s3). Varje helg (lördag–söndag, lokal tid) har en festival med ett tema och
// tre tävlingsfilmer. Spelaren går med, salongerna visar tävlingsfilmerna, och juryn sätter poäng på varje visning:
// publiken (hur full salongen var), städningen (om salongen var städad) och popcornen (hur många som köpt).
// Poängen räknas mot spelarens egna mål, brons, silver och guld, helt utan server. Guld ger Festivalpalmen, en dekor
// till lobbyn. Juryn sitter vid ett bord på trottoaren under festivalen, med palmen på bordet.
// spel.js anropar steg(), lobby() och sidknapp(); varld.js frågar UT.valjFilm() och berättar UT.jury().
// p7: samma poäng klättrar också på två stegar, Festivalstegen för alla och Festivalpasset (engångsköpet festivalpass).
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import { R, UT } from './varld.js';
import { RUTOR, tidLang } from './rutor.js';
import { V, C, r2, fmt, text, stycke, rekt, rit, ik, biljett, papper, stapel, knapp, yta, prick, A, X, nedtryckt } from './ui.js';
import * as PL from './plattform.js';

const ARK = window.ARK, F = G.F, DAG = 864e5;
const S = () => VA.S;

// ---------- teman och tävlingsfilmer ----------
// farg = affischens och dukens färger (två par), som genrerna i grafik.js. krav = visningar till affischen.
const TEMAN = [
  { id: 'skrack', namn: ['Horror Week', 'Skräckveckan'], pass: ['The Midnight Palm', 'Midnattspalmen'], farg: [[0x52307c, 0x2a1c1e, 0xe8b04a], [0x364e68, 0x1e1a30, 0xe8b04a]],
    filmer: [['mask', ['The Silent Mask', 'Den tysta masken']], ['spoke', ['Ghost in the Projector', 'Spöket i projektorn']], ['fladder', ['Night of the Ushers', 'Biovärdarnas natt']]] },
  { id: 'rymd', namn: ['Space Week', 'Rymdveckan'], pass: ['Stars on the Carpet', 'Stjärnor på mattan'], farg: [[0x284a88, 0x1e1a30, 0xe8b04a], [0x3c3c68, 0x1e1a30, 0xe8b04a]],
    filmer: [['kamera', ['The Moon Camera', 'Månkameran']], ['planet', ['The Ninth Moon', 'Den nionde månen']], ['raket', ['Rocket Matinee', 'Raketmatiné']]] },
  { id: 'komedi', namn: ['Comedy Week', 'Komediveckan'], pass: ['The Laughing Palm', 'Den skrattande palmen'], farg: [[0xf6d050, 0xe8604c, 0x8a3b2e], [0x9ad0d4, 0xf49aa0, 0x8a3b2e]],
    filmer: [['palmblad', ['The Golden Banana', 'Den gyllene bananen']], ['tarta', ['Cake for the Jury', 'Tårta åt juryn']], ['hund', ['The Dog Who Won', 'Hunden som vann']]] },
];
for(const t of TEMAN){ t.film = t.filmer.map(([motiv, namn], nr) => ({ id: 'fest-' + t.id + nr, genre: 'festival', nr, motiv, namn, krav: 3, ram: 1, farg: t.farg }));
  // p7: passets egen affisch, en guldstatyett på temats färg. Den visas aldrig i salongerna, den finns bara på passtegen.
  const fa = [t.farg[0][1], t.farg[0][0], F.guld[1]]; t.passFilm = { id: 'pass-' + t.id, genre: 'festival', nr: 0, motiv: 'statyett', namn: t.pass, krav: 99, ram: 1, farg: [fa, fa] }; }
D.ALLAFILMER.push(...TEMAN.flatMap(t => [...t.film, t.passFilm]));   // så att affischerna hittas på lobbyns vägg och i rutan «Ny affisch»
G.nyaMotiv({
  mask: ['............', '..gggggggg..', '.gyyyyyyyyG.', '.gykkyykkyG.', '.gyyyyyyyyG.', '.gyyyyyyyyG.', '.gykyyyykyG.', '..gykkkkyG..', '...gyyyyG...', '....gggg....', '.....rr.....', '....r..r....'],
  kamera: ['..kkk..kkk..', '.kwwwk.kwwwk', '.kwkwk.kwkwk', '.kwwwk.kwwwk', '..kkk..kkk..', '.kkkkkkkkk..', '.keeeeeeek..', '.keeeeeeekk.', '.keeeeeeekkk', '.keeeeeeekk.', '.kkkkkkkkk..', '..k.....k...'],
  statyett: ['.....yy.....', '..y..yg..y..', '...g.yg.g...', '.gg.gyggg.g.', '....gyggg...', '.....yg.....', '.....yg.....', '....gggg....', '....yggG....', '...gggggG...', '..GGGGGGGG..', '............'],
  palmblad: ['.....yy.....', '..y..yg..y..', '...g.yg.g...', 'y...gyggg..y', '.gg..ygg.gg.', '...g.yg.g...', '....gyggg...', '.....yg.....', '.....yg.....', '....GGGG....', '...GggggG...', '...GGGGGG...'],
});

// ---------- vilken festival pågår? ----------
const datum = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// → { id: lördagens datum, slut (ms), tema } under lördag–söndag, annars null
export function festival(t = Date.now()){
  const d = new Date(t), wd = d.getDay(); if(wd !== 6 && wd !== 0) return null;
  const lor = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (wd === 0 ? 1 : 0)), slut = new Date(lor.getFullYear(), lor.getMonth(), lor.getDate() + 2).getTime();
  const vecka = Math.floor(Math.round((lor.getTime() - lor.getTimezoneOffset() * 60000) / DAG) / 7);
  return { id: datum(lor), slut, tema: TEMAN[((vecka % TEMAN.length) + TEMAN.length) % TEMAN.length] };
}
// spelarens festival: { id, med (gått med), sal (salonger när spelaren gick med), p (poäng), n (visningar), tagit (medaljer 0–3),
// sist ([publik, städning, popcorn] för senaste visningen), visad (id för festivalen vars inbjudan visats), palmer,
// stege och pass (p7: hämtade steg som bitar) }
export function lage(){
  const s = S(); if(!s.fest) s.fest = { id: '', med: 0, sal: 1, p: 0, n: 0, tagit: 0, sist: null, visad: '', palmer: 0 };
  const f = festival(); if(f && s.fest.id !== f.id) Object.assign(s.fest, { id: f.id, med: 0, sal: 1, p: 0, n: 0, tagit: 0, sist: null, stege: 0, pass: 0 });
  return s.fest;
}
// festivalen syns för den som är klar med guiden och har nått nivå 2
export const oppen = () => !!festival() && S().guide.klar && S().niva >= 1;
const medNu = () => oppen() && lage().med;
const MAL = [30, 90, 180];                                         // poäng per salong spelaren hade när den gick med
export const mal = (n) => MAL[n] * Math.max(1, lage().sal);
const BELON = [10, 25, 40];                                        // guldbiljetter för brons, silver och guld
const MEDALJ = [['Bronze', 'Brons'], ['Silver', 'Silver'], ['Gold', 'Guld']];
const MEDFARG = [[0xf4b888, 0xd08850, 0xa05c34, 0x6e3c24], [0xfff8ec, 0xdcd6cc, 0xaca49c, 0x767068], [0xfff0a0, 0xfad05c, 0xe8a83c, 0x8a5820]];

// ---------- dekoren: Festivalpalmen på sin sockel ----------
D.SAKER.festpalm = { typ: 'dekor', w: 1, h: 1, pris: 0, niva: 0, triv: 10, kop: 'festival', ikon: 'stjarna', namn: ['Festival Palm', 'Festivalpalm'] };
const FROND = ['.....yy.....', '..y..yg..y..', '...g.yg.g...', 'y...gyggg..y', '.gg..ygg.gg.', '...g.yg.g...', '....gyggg...', '.....yg.....'];
G.nySak('festpalm', 34, (P) => { const gu = F.guld, st = F.sten;
  P.skugga(8, 31, 8, 2); P.rect(2, 21, 12, 10, st[1]); P.rect(2, 21, 1, 10, st[0]); P.rect(13, 21, 1, 10, st[3]); P.rect(1, 19, 14, 3, st[0]); P.rect(1, 21, 14, 1, st[2]); P.rect(1, 30, 14, 2, st[1]); P.rect(1, 30, 14, 1, st[0]); P.rect(1, 31, 14, 1, st[3]); P.rect(4, 24, 8, 4, gu[2]); P.rect(4, 24, 8, 1, gu[0]); P.rect(4, 27, 8, 1, gu[4]); P.rect(6, 25, 4, 1, gu[4]);
  P.rect(5, 16, 6, 3, gu[2]); P.rect(5, 16, 6, 1, gu[0]); P.rect(10, 17, 1, 2, gu[4]); P.rect(7, 9, 2, 7, gu[1]); P.rect(7, 9, 1, 7, gu[0]); P.rect(8, 10, 1, 6, gu[3]);
  G.bm(P, 1, 0, ['......yYg.....', '...y..yYg..Y..', '....yg.Yg.gG..', '.yy..yYYggG.gG', 'y..yYg.Yg.gg.G', '..yy.yYYggG.G.', '.y.gYg.Yg.gG.G', 'y..g.yYYggG..G', '..y.gg.Yg.G.G.', '......yYg.....'], G.BP); P.px(3, 1, F.gradde[0]); P.px(12, 8, F.gradde[0]); });

// ---------- ikonen och juryns bord ----------
const ikonPalm = () => G.minns('fest:ik', () => { const P = ARK.Pix(14, 14); G.bm(P, 1, 1, [...FROND, '....GggG....', '...GggggG...', '..GGGGGGGG..', '............'], { ...G.BP, y: F.guld[0], g: F.guld[2], G: F.guld[4] }); P.kontur(); return P.canvas(); });
const medalj = (n) => G.minns('fest:med' + n, () => { const P = ARK.Pix(14, 16), c = MEDFARG[n];
  G.bm(P, 2, 0, ['orq....taT', 'orqq..ttaT', '.orq..taT.', '.orrqttaT.', '..orqtaT..'], G.BP); G.boll(P, 7, 9, 5, 5, c); P.ellips(7, 9, 3, 3, c[2]); P.ellips(7, 9, 2, 2, c[1]); G.bm(P, 5, 7, ['..w..', '.www.', 'wwwww', '.w.w.'], { w: c[0] }); P.kontur(); return P.canvas(); });
function bord(){ return G.minns('fest:bord', () => { const P = ARK.Pix(48, 26), s = F.sammet, gu = F.guld;
  P.skugga(24, 23, 23, 3); const VK = [1, 0, 0, 1, 2, 3, 2, 2];
  for(let x = 1; x < 47; x++){ P.rect(x, 10, 1, 12, s[VK[x & 7]]); P.px(x, 20, gu[(x & 7) < 4 ? 0 : 2]); P.px(x, 21, x & 1 ? gu[1] : gu[3]); } P.rect(1, 11, 46, 1, 0x2a1420, 0.3);
  P.rect(0, 7, 48, 4, gu[1]); P.rect(0, 7, 48, 1, gu[0]); P.rect(0, 9, 48, 1, gu[2]); P.rect(0, 10, 48, 1, gu[4]);
  for(const x of [9, 22, 35]){ P.rect(x - 4, 13, 9, 5, F.gradde[1]); P.rect(x - 4, 13, 9, 1, 0xffffff); P.rect(x - 4, 17, 9, 1, F.gradde[3]); P.rect(x - 3, 15, 5, 1, F.mork[1]); P.px(x + 3, 15, 0xe8604c); }   // en namnskylt per jurymedlem
  for(const x of [15, 28]){ P.rect(x, 4, 2, 4, 0xc8ecec); P.px(x, 4, 0xffffff); P.px(x + 1, 6, F.petrol[1]); }                                                     // vattenglas
  P.rect(40, 5, 6, 2, gu[2]); P.rect(40, 5, 6, 1, gu[0]); P.rect(42, 3, 2, 2, gu[2]);                                                                            // palmen längst ut på bordet
  G.bm(P, 38, 0, ['.y..y.g.G.', '..y.yg.g..', 'y..yYgg..G', '.yy.Yg.gG.'], G.BP);
  P.kontur(); return P.canvas(); }); }
// vimplar längs husväggen under festivalen
function vimplar(){ return G.minns('fest:vimpel', () => { const P = ARK.Pix(192, 10), fa = [F.sammet, F.guld, F.petrol, F.gradde]; const linY = (x) => 1 + Math.round(Math.sin(x / 192 * Math.PI * 6) * 0.8 + 0.8);
  for(let i = 0; i < 16; i++){ const x = 3 + i * 12, y = linY(x + 3) + 1, c = fa[i % 4]; G.bm(P, x, y, ['abbbbbc', '.abbbc.', '.abbbc.', '..abc..', '..abc..', '...b...'], { a: c[0], b: c[1], c: c[i % 4 === 3 ? 3 : 2] }); }
  for(let x = 0; x < 192; x++) P.px(x, linY(x), F.mork[x & 3 ? 1 : 0]);
  return P.canvas(); }); }
const mixL = (c) => ARK.mix(c, 0xffffff, 0.45);
// juryns poängkort: ett gräddvitt kort med siffran
function kort(n, x, y){ rekt(x, y, 22, 26, C.mork); rekt(x + 2, y + 2, 18, 22, C.vit); rekt(x + 2, y + 20, 18, 4, C.papper2); text(String(n), x + 11, y + 12, { size: 13, bold: true, farg: n >= 8 ? C.sammet : C.text, align: 'center' }); rekt(x + 10, y + 26, 2, 8, C.mork); }

// ---------- världen: valet av film och juryns poäng ----------
let juryT = -99;
UT.valjFilm = (i) => {
  if(!medNu()) return null; const f = festival().tema.film, andra = new Set(R.sal.filter((r, j) => j !== i && r.film).map(r => r.film.id));
  let l = f.filter(a => !andra.has(a.id)); if(!l.length) l = f;
  return l.reduce((a, b) => (S().filmer[b.id] | 0) < (S().filmer[a.id] | 0) ? b : a, l[0]);
};
UT.jury = (i, film, n, cap, smuts0, pop) => {
  if(film.genre !== 'festival' || !medNu()) return; const st = lage();
  const pub = Math.round(10 * n / Math.max(1, cap)), ren = smuts0 <= 0 ? 10 : smuts0 === 1 ? 5 : 0, pc = n ? Math.round(10 * pop / n) : 0, p = Math.round(pub * 0.5 + ren * 0.25 + pc * 0.25);
  st.p += p; st.n++; st.sist = [pub, ren, pc]; juryT = X.t;
  const rum = VA.salRum(i); if(rum && !X.snabb && X.fx.length < 60) X.fx.push({ typ: 'tal', t: 0, wx: 5.5, wy: rum.y0 + 1.6, s: L(['Jury +{0}', 'Juryn +{0}'], p), c: '#9ad0d4', stor: 1 });
  while(st.tagit < 3 && st.p >= mal(st.tagit)) belona(st.tagit++);
};
function belona(n){
  const s = S(), b = BELON[n]; s.bilj += b; A.hStat?.('festival_medalj', { plats: ['brons', 'silver', 'guld'][n] });
  if(n === 2){ s.lager.festpalm = (s.lager.festpalm | 0) + 1; lage().palmer++; }
  if(X.snabb) return;
  A.ljud?.(n === 2 ? 'fanfar' : 'pling');
  A.ko('belon', n === 2 ? { rubrik: L(['The Festival Palm is yours!', 'Festivalpalmen är din!']), ik: 'premiar', text: L(['Place it in your lobby. Golden tickets: +{0}', 'Ställ den i lobbyn. Guldbiljetter: +{0}'], b), knapp: L(['Place it now', 'Ställ ut nu']), fn: () => A.placera('festpalm') }
    : { rubrik: L(n ? ['Silver from the jury!', 'Silver från juryn!'] : ['Bronze from the jury!', 'Brons från juryn!']), ik: 'stjarna', text: L(['The jury loved your showings. Golden tickets: +{0}', 'Juryn älskade dina visningar. Guldbiljetter: +{0}'], b) });
}
export function ga(){
  const st = lage(); if(st.med) return; st.med = 1; st.sal = S().sal.length; A.hStat?.('festival_med', { niva: S().niva + 1 });
  for(let i = 0; i < R.sal.length; i++) if(R.sal[i].lage === 'in' && !R.sal[i].plats.some(r => r.some(g => g && g.lage === 'sitter'))) R.sal[i].film = VA.valjFilm(i);
  A.spara();
}

// ---------- varje bildruta: inbjudan en gång per festival ----------
let koll = 0;
export function steg(dt){
  koll -= dt; if(koll > 0) return; koll = 1;
  if(!oppen() || X.forstaPass || X.modal || X.ko.length || X.place || X.fira) return;
  const st = lage(); if(st.visad === st.id) return;
  st.visad = st.id; A.ko('festival', { inbjudan: 1 }); A.hStat?.('festival_visad'); A.spara();
}

// ---------- ritning: juryn på trottoaren och knappen vid kanten ----------
const JURY = [{ hud: 1, har: 4, fris: 1, troja: 5, byxa: 2 }, { hud: 3, har: 1, fris: 2, troja: 6, byxa: 0 }, { hud: 0, har: 2, fris: 0, troja: 7, byxa: 1 }];
export function lobby(lista, K){
  if(!oppen()) return; const { sx, sy } = K, LR = VA.lobbyRader();
  rit(vimplar(), sx(0), sy(LR) + 2);
  if(R.premiar) return;                                             // under premiären står strålkastarna där juryn sitter
  const st = lage(), visa = X.t - juryT < 4 && st.sist;
  JURY.forEach((l, n) => { const wx = 0.95 + n * 0.8, wy = LR + 0.95;
    lista.push([wy, () => { K.figur(l, wx, wy, 0, 0, false, { jubel: visa && st.sist[n] >= 8 && Math.floor(X.t * 3) & 1 });
      if(visa) kort(st.sist[n], sx(wx) - 11, sy(wy) - 84 + Math.round(Math.abs(Math.sin((X.t - juryT) * 3 + n)) * 4) * 2); }]); });
  lista.push([LR + 1.45, () => rit(bord(), sx(0.4), sy(LR + 1.45) - 46)]);
}
// knappen «Festival» vid högerkanten, under räknarna → höjden den tog
export function sidknapp(y0){
  if(!oppen() || X.place) return 0; const st = lage(), x = V.W - 56, y = y0 + 8, w = 50, h = 62, ner = nedtryckt('festival') ? 2 : 0;
  biljett(x, y, w, h, 'guld', { ner: !!ner }); rit(ikonPalm(), x + 11, y + 4 + ner);
  text(L(['Festival', 'Festival']), x + w / 2, y + 40 + ner, { size: 10, bold: true, farg: C.text, align: 'center', max: w - 8 });
  for(let n = 0; n < 3; n++){ const c = MEDFARG[n]; rekt(x + 9 + n * 12, y + 49 + ner, 8, 6, C.mork); rekt(x + 11 + n * 12, y + 49 + ner, 4, 6, st.tagit > n ? '#' + c[1].toString(16).padStart(6, '0') : C.mork3); }
  if(!st.med || kanHamta()){ rekt(x + w - 12, y - 4, 12, 12, C.mork); rekt(x + w - 10, y - 2, 8, 8, C.rod); }
  yta('festival', x - 2, y, w + 4, h, () => A.oppna('festival'));
  return h + 8;
}

// ---------- rutan ----------
const KAT = [['Audience', 'Publik'], ['Cleaning', 'Städning'], ['Popcorn', 'Popcorn']], KATIK = ['folk', 'kvast', 'popcorn'];
Object.assign(RUTOR, {
  festival: { h: () => 58 + 616, titel: () => L(['Film Festival', 'Filmfestival']), paus: true,
    oppnad(m){ const st = lage(); st.visad = st.id; m.flik = m.flik || 'jury'; },   // inbjudan visas inte igen för den som redan öppnat rutan
    rita(m, x, y, w, h){
      const f = festival(); if(f){ flikar(m, x, y, w); y += 52; h -= 52; if(m.flik === 'stege') return stegVy(m, x, y, w, h); }
      if(!f){ stycke(L(['The festival is over. A new one starts on Saturday.', 'Festivalen är slut. En ny börjar på lördag.']), x + w / 2, y + 60, w - 20, { size: 14, bold: true, farg: C.gradde, align: 'center', mitt: true }); knapp('festOk', x + r2(w / 2) - 100, y + h - 56, 200, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 }); return; }
      const st = lage(), s = S();
      text(L(f.tema.namn), x + w / 2, y + 10, { size: 18, bold: true, farg: C.guldL, align: 'center', max: w });
      text(L(['Ends in {0}', 'Slutar om {0}'], tidLang((f.slut - Date.now()) / 1000)), x + w / 2, y + 32, { size: 12, farg: C.gradde, align: 'center', max: w });
      // tävlingsfilmerna
      papper(x, y + 46, w, 118); const sw = r2((w - 16) / 3);
      f.tema.film.forEach((fi, i) => { const cx = x + 8 + i * sw + sw / 2, n = s.filmer[fi.id] | 0;
        rit(G.affisch(fi), cx - 22, y + 54); if(s.affischer[fi.id]) rit(G.ikonLiten('bock'), cx + 10, y + 98);
        text(L(fi.namn), cx, y + 124, { size: 11, bold: true, align: 'center', max: sw - 6 });
        text(L(['Shown: {0}', 'Visad: {0}'], n), cx, y + 142, { size: 10, farg: C.text2, align: 'center', max: sw - 6 }); });
      // juryn
      let ry = y + 174; stycke(L(['The jury scores every showing of the competition films.', 'Juryn sätter poäng på varje visning av tävlingsfilmerna.']), x + w / 2, ry + 8, w - 8, { size: 12, farg: C.gradde, align: 'center', maxRader: 2, lh: 14 });
      ry += 34; const kw = r2((w - 12) / 3);
      KAT.forEach((k, i) => { const kx = x + i * (kw + 6); papper(kx, ry, kw, 62, { vald: st.sist && st.sist[i] >= 8 }); ik(KATIK[i], kx + 6, ry + 8);
        text(L(k), kx + 38, ry + 18, { size: 12, bold: true, max: kw - 42 }); text(st.sist ? st.sist[i] + '/10' : '–', kx + 38, ry + 40, { size: 15, bold: true, farg: C.sammet, max: kw - 42 }); });
      text(L(['Last showing', 'Senaste visningen']), x + w / 2, ry + 74, { size: 11, farg: C.papper3, align: 'center', max: w });
      // poängen och medaljerna
      ry += 90; const tot = mal(2);
      text(L(['Points: {0}', 'Poäng: {0}'], fmt(st.p)), x + 2, ry + 8, { size: 14, bold: true, farg: C.gradde, max: w / 2 });
      text(st.tagit >= 3 ? L(['All medals won!', 'Alla medaljer klara!']) : L(['Next: {0} · points: {1}', 'Nästa: {0} · poäng: {1}'], L(MEDALJ[st.tagit]), fmt(mal(st.tagit))), x + w - 2, ry + 8, { size: 12, bold: true, farg: C.guldL, align: 'right', max: w / 2 });
      stapel(x, ry + 20, w, 14, st.p / tot); for(let n = 0; n < 2; n++){ const mx = x + r2(w * mal(n) / tot); rekt(mx - 2, ry + 16, 4, 22, C.mork); }
      ry += 44;
      const vad = [L(['Golden tickets: {0}', 'Guldbiljetter: {0}'], BELON[0]), L(['Golden tickets: {0}', 'Guldbiljetter: {0}'], BELON[1]), L(['The Festival Palm for your lobby', 'Festivalpalmen till lobbyn'])];
      for(let n = 0; n < 3; n++){ const by = ry + n * 40; papper(x, by, w, 36, { vald: st.tagit > n }); rit(medalj(n), x + 8, by + 2);
        text(L(MEDALJ[n]) + ' · ' + fmt(mal(n)), x + 42, by + 17, { size: 12, bold: true, max: w * 0.38 }); text(vad[n], x + w - (st.tagit > n ? 40 : 10), by + 17, { size: 11, farg: C.text2, align: 'right', max: w * 0.5 });
        if(st.tagit > n) rit(G.ikonLiten('bock'), x + w - 30, by + 9); }
      ry += 124;
      if(!st.med){ stycke(L(['Your screens show the competition films all weekend.', 'Dina salonger visar tävlingsfilmerna hela helgen.']), x + w / 2, ry + 6, w - 8, { size: 11, farg: C.gradde, align: 'center', maxRader: 2, lh: 13 });
        knapp('festGa', x + r2(w / 2) - 130, y + h - 54, 260, 50, L(['Join the festival', 'Gå med i festivalen']), () => { ga(); A.ljud('fanfar'); A.konfetti(V.W / 2, V.H * 0.4, 40); A.stang(); }, { farg: 'gron', size: 15 }); }
      else knapp('festOk', x + r2(w / 2) - 100, y + h - 54, 200, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 });
    } },
});

// ---------- p7: Festivalstegen och Festivalpasset ----------
// Fem steg på varje stege, på samma poäng som juryn ger. Festivalstegen är för alla. Festivalpasset (engångsköpet
// festivalpass, säljs bara här) öppnar passtegen på varje festival: temats egen affisch, Festivalskylten,
// Festivalmattan och guldbiljetter. Stegarna börjar om på varje festival, köpet gäller för alltid.
const STEG = [10, 40, 80, 130, 180];                               // poäng per salong, som medaljerna
export const stegMal = (i) => STEG[i] * Math.max(1, lage().sal);
const FRI = [{ bilj: 5 }, { min: 10 }, { bilj: 10 }, { min: 20 }, { bilj: 15 }];
const PASS = [{ aff: 1 }, { bilj: 20 }, { sak: 'festskylt' }, { bilj: 30 }, { sak: 'festmatta' }];
export const harPass = () => VA.kopt('festivalpass');
const myntFor = (min) => Math.max(100, Math.round(VA.ipsKop() * 60 * min / 10) * 10);   // min minuters intäkt
const passFilm = () => festival()?.tema.passFilm;
// hur många steg som går att hämta just nu (pricken på knappen och fliken)
export function kanHamta(){
  if(!oppen()) return 0; const st = lage(), pass = harPass(); let n = 0;
  for(let i = 0; i < STEG.length; i++) if(st.p >= stegMal(i)){ if(!((st.stege | 0) >> i & 1)) n++; if(pass && !((st.pass | 0) >> i & 1)) n++; }
  return n;
}
function hamta(betald, i){
  const st = lage(), s = S(), bit = 1 << i, b = (betald ? PASS : FRI)[i];
  if(st.p < stegMal(i) || ((betald ? st.pass : st.stege) & bit) || (betald && !harPass())) return;
  if(betald) st.pass = (st.pass | 0) | bit; else st.stege = (st.stege | 0) | bit;
  A.hStat?.('festival_steg', { plats: (betald ? 'pass' : 'fri') + (i + 1) });
  const fx = V.W / 2, fy = V.H / 2;
  if(b.aff && !s.affischer[passFilm().id]){ s.affischer[passFilm().id] = 1; A.spara(); A.oppnaOver('affisch', { film: passFilm().id }); return; }
  if(b.aff || b.bilj){ const n = b.bilj || 15; s.bilj += n; A.flyg('bilj', fx, fy, n, 5); }
  else if(b.min){ const n = myntFor(b.min); s.mynt += n; A.flyg('mynt', fx, fy, n, 6); }
  else if(b.sak){ s.lager[b.sak] = (s.lager[b.sak] | 0) + 1; A.toast(L(D.SAKER[b.sak].namn) + ' · ' + L(['In storage: {0}', 'I förrådet: {0}'], s.lager[b.sak])); }
  A.ljud?.('pling'); A.spara();
}
// → [ikon, etikett] för ett steg
function vad(b){
  const biljIk = 'biljett';
  if(b.aff) return S().affischer[passFilm().id] && !(lage().pass & 1) ? [biljIk, '+15'] : ['film', L(['Poster', 'Affisch'])];
  if(b.bilj) return [biljIk, '+' + b.bilj];
  if(b.min) return ['mynt', '+' + fmt(myntFor(b.min))];
  return ['dekor', L(D.SAKER[b.sak].namn)];
}

// ---------- dekoren i passet: Festivalskylten och Festivalmattan ----------
D.SAKER.festskylt = { typ: 'dekor', w: 1, h: 1, pris: 0, niva: 0, triv: 6, kop: 'festivalpass', ikon: 'premiar', namn: ['Festival Sign', 'Festivalskylt'] };
D.SAKER.festmatta = { typ: 'dekor', w: 2, h: 2, pris: 0, niva: 0, triv: 6, gar: 1, kop: 'festivalpass', ikon: 'premiar', namn: ['Festival Carpet', 'Festivalmatta'] };
const STATY = ['.....yy.....', '..y..yg..y..', '...g.yg.g...', '.gg.gyggg.g.', '....gyggg...', '.....yg.....', '.....yg.....', '....gggg....', '....yggG....', '...gggggG...', '..GGGGGGGG..'];
G.nySak('festskylt', 34, (P) => { const gu = F.guld, pe = F.petrol, tr = F.tra;
  P.skugga(8, 32, 7, 2);
  P.rect(7, 22, 2, 9, tr[4]); P.rect(3, 20, 2, 12, tr[2]); P.rect(3, 20, 1, 12, tr[0]); P.rect(11, 20, 2, 12, tr[3]); P.rect(11, 20, 1, 12, tr[1]); P.rect(4, 26, 8, 1, tr[3]);   // stafflibenen
  G.rund(P, 0, 2, 16, 20, [gu[0], gu[2], gu[4]]); P.rect(1, 3, 14, 18, gu[1]); P.rect(2, 4, 12, 16, pe[3]); P.rect(2, 4, 12, 1, pe[4]); P.rect(2, 4, 1, 16, pe[4]); for(let i = 0; i < 6; i++) P.px(3 + (i * 5) % 11, 6 + (i * 7) % 9, pe[1]);
  G.bm(P, 3, 5, ['....yg....', '.y..yg..G.', '..y.yg.g..', 'y.gyYgg.G.', '.yg.Yg.gG.', '..gyYggG..', '....Yg....', '...yYgG...', '..gggGGG..'], G.BP);
  P.rect(3, 15, 10, 3, F.sammet[1]); P.rect(3, 15, 10, 1, F.sammet[0]); P.rect(5, 16, 6, 1, F.gradde[0]); P.rect(5, 19, 6, 1, F.gradde[2]);
  G.bm(P, 4, 0, ['.rrqqrr.', 'orrYYrqR', '.oq..qR.'], G.BP); });
G.nySak('festmatta', 32, (P) => { const pe = F.petrol, gu = F.guld;
  P.rect(0, 0, 32, 32, pe[3]); P.rect(0, 0, 32, 1, pe[1]); P.rect(0, 31, 32, 1, pe[4]);
  P.rect(0, 1, 32, 5, F.mork[2]); P.rect(0, 26, 32, 5, F.mork[2]);                              // filmremsan upptill och nertill
  for(let i = 1; i < 32; i += 4){ P.rect(i, 2, 2, 3, F.gradde[1]); P.px(i + 1, 4, F.gradde[3]); P.rect(i, 27, 2, 3, F.gradde[1]); P.px(i + 1, 29, F.gradde[3]); }
  P.rect(0, 6, 32, 1, gu[1]); P.rect(0, 25, 32, 1, gu[2]);
  for(let i = 0; i < 32; i++) for(let j = 7; j < 25; j++){ const d = Math.hypot(i - 15.5, j - 15.5); if(d < 8.6) P.px(i, j, d > 7.6 ? gu[2] : pe[2]); else if(((i + j) & 3) === 0 && ((i - j) & 3) === 0) P.px(i, j, pe[2]); }
  G.bm(P, 10, 9, ['.....yg.....', '..y..Yg..g..', '...y.Yg.g...', '.yg.yYgg.gG.', '..gg.Yg.gG..', '.....Yg.....', '.....Yg.....', '....gYgG....', '....yYgG....', '...yYYggG...', '..GGGGGGGG..'], G.BP); });

// ---------- rutan: flikarna och stegarna ----------
function flikar(m, x, y, w){
  const bw = r2((w - 6) / 2), kan = kanHamta();
  [['jury', L(['Jury', 'Juryn']), 'stjarna'], ['stege', L(['Ladders', 'Stegar']), 'uppgr']].forEach(([id, namn, ikon], i) => { const bx = x + i * (bw + 6);
    knapp('festFlik-' + id, bx, y, bw, 44, namn, () => { m.flik = id; }, { farg: m.flik === id ? 'guld' : 'mork', ik: ikon, size: 13 });
    if(id === 'stege' && kan && m.flik !== 'stege') prick(bx + bw - 12, y - 4); });
}
function cell(id, cx, cy, cw, ch, b, i, betald){
  const st = lage(), tagen = ((betald ? st.pass : st.stege) | 0) >> i & 1, last = betald && !harPass(), [ikn, etikett] = vad(b);
  if(!tagen && !last && st.p >= stegMal(i)){ knapp(id, cx, cy, cw, ch, etikett, () => hamta(betald, i), { farg: betald ? 'guld' : 'gron', ik: ikn, size: 12 }); return; }
  papper(cx, cy, cw, ch, { vald: !!tagen }); ik(ikn, cx + 6, cy + r2((ch - 28) / 2));
  text(etikett, cx + 38, cy + ch / 2, { size: 12, bold: true, farg: tagen ? C.text2 : C.text, max: cw - 72 });
  if(tagen) rit(G.ikonLiten('bock'), cx + cw - 24, cy + r2(ch / 2) - 9);
  else if(last) ik('las', cx + cw - 30, cy + r2((ch - 28) / 2));
}
function stegVy(m, x, y, w, h){
  const st = lage(), pass = harPass(), visaPass = pass || PL.laddad('festivalpass'), mw = 58, rh = 62;
  const cw = visaPass ? r2((w - mw - 12) / 2) : w - mw - 6, mx = x + cw + 6;
  text(L(['Points: {0}', 'Poäng: {0}'], fmt(st.p)), x + 2, y + 8, { size: 14, bold: true, farg: C.gradde, max: w / 2 });
  text(L(['Same points as the jury', 'Samma poäng som juryn']), x + w - 2, y + 8, { size: 11, farg: C.papper3, align: 'right', max: w / 2 });
  text(L(['Festival Ladder', 'Festivalstegen']), x + cw / 2, y + 34, { size: 13, bold: true, farg: C.gradde, align: 'center', max: cw });
  if(visaPass) text(L(['Festival Pass', 'Festivalpasset']), x + w - cw / 2, y + 34, { size: 13, bold: true, farg: C.guldL, align: 'center', max: cw });
  const ry0 = y + 50;
  rekt(mx + mw / 2 - 3, ry0 + 20, 6, (STEG.length - 1) * rh, C.mork);                                   // stegens stång
  const nadda = STEG.filter((v, i) => st.p >= stegMal(i)).length; if(nadda > 1) rekt(mx + mw / 2 - 1, ry0 + 20, 2, (nadda - 1) * rh, C.guldL);
  for(let i = 0; i < STEG.length; i++){ const ry = ry0 + i * rh, natt = st.p >= stegMal(i);
    cell('festFri' + i, x, ry, cw, rh - 6, FRI[i], i, false);
    papper(mx, ry + 8, mw, rh - 22, { vald: natt }); text(fmt(stegMal(i)), mx + mw / 2, ry + rh / 2 - 3, { size: 12, bold: true, farg: natt ? C.sammet : C.text2, align: 'center', max: mw - 6 });
    if(visaPass) cell('festPass' + i, x + w - cw, ry, cw, rh - 6, PASS[i], i, true); }
  // vad passet ger, och köpet (bara när App Store har svarat med produkten)
  let by = ry0 + STEG.length * rh + 4;
  if(!visaPass) return;
  const f = passFilm(); papper(x, by, w, 80); const bx = x + r2(w / 2) - 104;
  rit(G.affisch(f), bx, by + 10); rit(G.sak('festskylt', 1, 1, 1, 0).c, bx + 70, by + 4); rit(G.sak('festmatta', 2, 2, 1, 0).c, bx + 128, by + 6);
  text(L(f.namn), bx + 22, by + 74, { size: 10, bold: true, farg: C.text2, align: 'center', max: 100 });
  by += 88;
  stycke(pass ? L(['Your Festival Pass works at every festival.', 'Ditt festivalpass gäller på varje festival.']) : L(['Opens the pass ladder at every festival, not just this one.', 'Öppnar passtegen på varje festival, inte bara den här.']), x + w / 2, by + 6, w - 8, { size: 12, farg: C.gradde, align: 'center', maxRader: 2, lh: 14 });
  if(!pass) knapp('kop-festivalpass', x + r2(w / 2) - 130, y + h - 54, 260, 50, L(['Festival Pass · {0}', 'Festivalpasset · {0}'], PL.prisText('festivalpass')),
    async () => { const r = await A.kop('festivalpass', 'festival'); if(r === 'ok') A.ko('festival', { flik: 'stege' }); }, { farg: 'rod', size: 15 });
}
