// Idle Cinema – veckans filmfestival (s3). Varje helg (lördag–söndag, lokal tid) har en festival med ett tema och
// tre tävlingsfilmer. Spelaren går med, salongerna visar tävlingsfilmerna, och juryn sätter poäng på varje visning:
// publiken (hur full salongen var), städningen (om salongen var städad) och popcornen (hur många som köpt).
// Poängen räknas mot spelarens egna mål, brons, silver och guld, helt utan server. Guld ger Festivalpalmen, en dekor
// till lobbyn. Juryn sitter vid ett bord på trottoaren under festivalen, med palmen på bordet.
// spel.js anropar steg(), lobby() och sidknapp(); varld.js frågar UT.valjFilm() och berättar UT.jury().
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import { R, UT } from './varld.js';
import { RUTOR, tidLang } from './rutor.js';
import { V, C, r2, fmt, text, stycke, rekt, rit, ik, biljett, papper, stapel, knapp, yta, A, X, nedtryckt } from './ui.js';

const ARK = window.ARK, F = G.F, DAG = 864e5;
const S = () => VA.S;

// ---------- teman och tävlingsfilmer ----------
// farg = affischens och dukens färger (två par), som genrerna i grafik.js. krav = visningar till affischen.
const TEMAN = [
  { id: 'skrack', namn: ['Horror Week', 'Skräckveckan'], farg: [[0x52307c, 0x2a1c1e, 0xe8b04a], [0x364e68, 0x1e1a30, 0xe8b04a]],
    filmer: [['mask', ['The Silent Mask', 'Den tysta masken']], ['spoke', ['Ghost in the Projector', 'Spöket i projektorn']], ['fladder', ['Night of the Ushers', 'Biovärdarnas natt']]] },
  { id: 'rymd', namn: ['Space Week', 'Rymdveckan'], farg: [[0x284a88, 0x1e1a30, 0xe8b04a], [0x3c3c68, 0x1e1a30, 0xe8b04a]],
    filmer: [['kamera', ['The Moon Camera', 'Månkameran']], ['planet', ['The Ninth Moon', 'Den nionde månen']], ['raket', ['Rocket Matinee', 'Raketmatiné']]] },
  { id: 'komedi', namn: ['Comedy Week', 'Komediveckan'], farg: [[0xf6d050, 0xe8604c, 0x8a3b2e], [0x9ad0d4, 0xf49aa0, 0x8a3b2e]],
    filmer: [['palmblad', ['The Golden Banana', 'Den gyllene bananen']], ['tarta', ['Cake for the Jury', 'Tårta åt juryn']], ['hund', ['The Dog Who Won', 'Hunden som vann']]] },
];
for(const t of TEMAN) t.film = t.filmer.map(([motiv, namn], nr) => ({ id: 'fest-' + t.id + nr, genre: 'festival', nr, motiv, namn, krav: 3, ram: 1, farg: t.farg }));
D.ALLAFILMER.push(...TEMAN.flatMap(t => t.film));   // så att affischerna hittas på lobbyns vägg och i rutan «Ny affisch»
G.nyaMotiv({
  mask: ['............', '..gggggggg..', '.gyyyyyyyyG.', '.gykkyykkyG.', '.gyyyyyyyyG.', '.gyyyyyyyyG.', '.gykyyyykyG.', '..gykkkkyG..', '...gyyyyG...', '....gggg....', '.....rr.....', '....r..r....'],
  kamera: ['..kkk..kkk..', '.kwwwk.kwwwk', '.kwkwk.kwkwk', '.kwwwk.kwwwk', '..kkk..kkk..', '.kkkkkkkkk..', '.keeeeeeek..', '.keeeeeeekk.', '.keeeeeeekkk', '.keeeeeeekk.', '.kkkkkkkkk..', '..k.....k...'],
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
// sist ([publik, städning, popcorn] för senaste visningen), visad (id för festivalen vars inbjudan visats), palmer }
export function lage(){
  const s = S(); if(!s.fest) s.fest = { id: '', med: 0, sal: 1, p: 0, n: 0, tagit: 0, sist: null, visad: '', palmer: 0 };
  const f = festival(); if(f && s.fest.id !== f.id) Object.assign(s.fest, { id: f.id, med: 0, sal: 1, p: 0, n: 0, tagit: 0, sist: null });
  return s.fest;
}
// festivalen syns för den som är klar med guiden och har nått nivå 2
export const oppen = () => !!festival() && S().guide.klar && S().niva >= 1;
const medNu = () => oppen() && lage().med;
const MAL = [30, 90, 180];                                         // poäng per salong spelaren hade när den gick med
export const mal = (n) => MAL[n] * Math.max(1, lage().sal);
const BELON = [10, 25, 40];                                        // guldbiljetter för brons, silver och guld
const MEDALJ = [['Bronze', 'Brons'], ['Silver', 'Silver'], ['Gold', 'Guld']];
const MEDFARG = [[0xe8a070, 0xb06a3c, 0x7c4a2a], [0xfff8ec, 0xc8c0b0, 0x8a8278], [0xfff0a0, 0xe8b04a, 0x8f6220]];

// ---------- dekoren: Festivalpalmen på sin sockel ----------
D.SAKER.festpalm = { typ: 'dekor', w: 1, h: 1, pris: 0, niva: 0, triv: 10, kop: 'festival', ikon: 'stjarna', namn: ['Festival Palm', 'Festivalpalm'] };
const FROND = ['.....yy.....', '..y..yg..y..', '...g.yg.g...', 'y...gyggg..y', '.gg..ygg.gg.', '...g.yg.g...', '....gyggg...', '.....yg.....'];
G.nySak('festpalm', 34, (P) => { const gu = F.guld, st = F.sten;
  P.skugga(8, 31, 7, 2); G.lada(P, 2, 21, 12, 11, [st[0], st[1], st[3]]); P.rect(1, 20, 14, 2, st[0]); P.rect(1, 21, 14, 1, st[2]); P.rect(5, 25, 6, 3, gu[2]); P.rect(5, 25, 6, 1, gu[0]); P.px(10, 27, gu[4]);
  P.rect(5, 17, 6, 3, gu[3]); P.rect(5, 17, 6, 1, gu[1]); P.rect(7, 9, 2, 8, gu[2]); P.px(7, 10, gu[0]);
  G.bm(P, 2, 1, FROND, { y: gu[0], g: gu[2], G: gu[4] }); P.px(4, 3, F.gradde[0]); });

// ---------- ikonen och juryns bord ----------
const ikonPalm = () => G.minns('fest:ik', () => { const P = ARK.Pix(14, 14); G.bm(P, 1, 1, [...FROND, '....GggG....', '...GggggG...', '..GGGGGGGG..', '............'], { ...G.BP, y: F.guld[0], g: F.guld[2], G: F.guld[4] }); P.kontur(); return P.canvas(); });
const medalj = (n) => G.minns('fest:med' + n, () => { const P = ARK.Pix(14, 16), c = MEDFARG[n];
  P.rect(4, 0, 2, 6, F.sammet[1]); P.rect(8, 0, 2, 6, F.petrol[2]); P.ellips(7, 9, 5, 5, c[1]); P.ellips(6, 8, 3, 3, c[0]); P.px(9, 12, c[2]); P.px(10, 11, c[2]); P.px(7, 9, c[2]); P.kontur(); return P.canvas(); });
function bord(){ return G.minns('fest:bord', () => { const P = ARK.Pix(48, 26), s = F.sammet, gu = F.guld;
  P.skugga(24, 23, 23, 3);
  G.lada(P, 1, 10, 46, 12, [s[0], s[1], s[3]]); for(let i = 4; i < 46; i += 8){ P.rect(i, 12, 1, 9, s[2]); P.px(i + 1, 12, s[0]); }
  P.rect(0, 8, 48, 3, gu[1]); P.rect(0, 8, 48, 1, gu[0]); P.rect(0, 10, 48, 1, gu[3]); for(let i = 2; i < 47; i += 5) P.rect(i, 21, 2, 2, gu[2]);
  for(const x of [9, 22, 35]){ P.rect(x - 3, 14, 7, 4, F.gradde[1]); P.rect(x - 3, 14, 7, 1, F.gradde[0]); P.rect(x - 2, 16, 5, 1, F.gradde[3]); }   // en namnskylt per jurymedlem
  P.rect(40, 6, 6, 2, gu[3]); P.rect(40, 6, 6, 1, gu[1]); P.rect(42, 3, 2, 3, gu[2]);                                                         // palmen längst ut på bordet
  G.bm(P, 38, 0, ['.y..y.y.y.', '..y.yy.y..', 'y..yyyy..y', '.yy.yy.yy.'], { y: gu[0] }); P.px(43, 2, gu[2]); P.px(42, 1, gu[2]);
  P.kontur(); return P.canvas(); }); }
// vimplar längs husväggen under festivalen
function vimplar(){ return G.minns('fest:vimpel', () => { const P = ARK.Pix(192, 9), fa = [F.sammet[1], F.guld[1], F.petrol[1], F.gradde[1]];
  for(let x = 0; x < 192; x++) P.px(x, 1 + Math.round(Math.sin(x / 192 * Math.PI * 6) * 0.8 + 0.8), F.mork[0]);
  for(let i = 0; i < 16; i++){ const x = 4 + i * 12, y = 2 + Math.round(Math.sin((x + 3) / 192 * Math.PI * 6) * 0.8 + 0.8); G.bm(P, x, y, ['ccccc', '.ccc.', '..c..'], { c: fa[i % 4] }); P.px(x, y, mixL(fa[i % 4])); }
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
  if(!st.med){ rekt(x + w - 12, y - 4, 12, 12, C.mork); rekt(x + w - 10, y - 2, 8, 8, C.rod); }
  yta('festival', x - 2, y, w + 4, h, () => A.oppna('festival'));
  return h + 8;
}

// ---------- rutan ----------
const KAT = [['Audience', 'Publik'], ['Cleaning', 'Städning'], ['Popcorn', 'Popcorn']], KATIK = ['folk', 'kvast', 'popcorn'];
Object.assign(RUTOR, {
  festival: { h: () => 58 + 564, titel: () => L(['Film Festival', 'Filmfestival']), paus: true,
    oppnad(){ const st = lage(); st.visad = st.id; },   // inbjudan visas inte igen för den som redan öppnat rutan
    rita(m, x, y, w, h){
      const f = festival(); if(!f){ stycke(L(['The festival is over. A new one starts on Saturday.', 'Festivalen är slut. En ny börjar på lördag.']), x + w / 2, y + 60, w - 20, { size: 14, bold: true, farg: C.gradde, align: 'center', mitt: true }); knapp('festOk', x + r2(w / 2) - 100, y + h - 56, 200, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 }); return; }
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
