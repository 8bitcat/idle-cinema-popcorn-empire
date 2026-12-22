// Idle Cinema – säsongspremiärerna (s7). Jul (20–26 december), nyår (30 december–1 januari) och alla hjärtans dag
// (12–14 februari) har en egen premiär i stället för den vanliga turordningen, med egen affisch (premiärgenren:
// guldram och dubbla eller tredubbla stjärnor kl. 18–21) och egen dekor under premiärkvällen: en girlang över
// lobbyns vägg och något på gatan (granen, fyrverkeripjäsen, hjärtballongerna). Allt styrs av telefonens datum.
// data.js frågar PREMIARKROK.sasong(t); spel.js anropar lobby() och steg().
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import { R } from './varld.js';
import { r2, rekt, rit, A, X } from './ui.js';

const ARK = window.ARK, F = G.F;
const S = () => VA.S;

// ---------- säsongerna ----------
// fran/till = [månad (0–11), dag], till räknas med. Nyår går över årsskiftet.
const SASONGER = [
  { id: 'jul', fran: [11, 20], till: [11, 26], motiv: 'gran', namn: ['The Christmas Projector', 'Julprojektorn'], farg: [0xb04c3c, 0x2e5428, 0xe8b04a] },
  { id: 'nyar', fran: [11, 30], till: [0, 1], motiv: 'fyrverkeri', namn: ['Midnight Fireworks', 'Midnattsfyrverkeriet'], farg: [0x1e1a30, 0x3c3c68, 0xe8b04a] },
  { id: 'valentin', fran: [1, 12], till: [1, 14], motiv: 'hjarta', namn: ['Popcorn for Two', 'Popcorn för två'], farg: [0xffc8c0, 0xf49aa0, 0x8a3b2e] },
];
for(const s of SASONGER) s.film = { id: 'sasong-' + s.id, genre: 'premiar', nr: 0, motiv: s.motiv, namn: s.namn, krav: 1, farg: [s.farg, s.farg] };
D.ALLAFILMER.push(...SASONGER.map(s => s.film));
G.nyaMotiv({
  gran: ['.....y......', '....yyy.....', '.....T......', '....TtT.....', '...TTrTT....', '....TtT.....', '...TtTTT....', '..TyTTTtT...', '...TTTTrT...', '..TtTTTTTT..', '.TTrTTTyTtT.', '.....bb.....'],
  fyrverkeri: ['..y.....c...', 'y.y.y..c.c..', '.yyy..c.c.c.', 'yyyyy..ccc..', '.yyy..c.c.c.', 'y.y.y..c.c..', '..y.....c...', '.....o......', '....o.o.....', '...o.w.o....', '....o.o.....', '.....o......'],
  hjarta: ['............', '..rr....rr..', '.rorr..rrrr.', 'rowrrrrrrrrr', 'rorrrrrrrrrr', 'rrrrrrrrrrrr', '.rrrrrrrrrr.', '..rrrrrrrr..', '...rrrrrr...', '....rrrr....', '.....rr.....', '............'],
});
const efter = (d, [m, dag]) => d.getMonth() > m || (d.getMonth() === m && d.getDate() >= dag);
const fore = (d, [m, dag]) => d.getMonth() < m || (d.getMonth() === m && d.getDate() <= dag);
// säsongen som gäller datumet t, eller null
export function sasongAv(t = Date.now()){
  const d = new Date(t);
  return SASONGER.find(s => s.fran[0] <= s.till[0] ? efter(d, s.fran) && fore(d, s.till) : efter(d, s.fran) || fore(d, s.till)) || null;
}
D.PREMIARKROK.sasong = (t) => sasongAv(t)?.film || null;

// ---------- statistik: en gång per säsongskväll ----------
let koll = 0;
export function steg(dt){
  koll -= dt; if(koll > 0) return; koll = 2;
  const s = S(), sa = R.premiar && sasongAv(); if(!sa || s.sasongSedd === VA.idag()) return;
  s.sasongSedd = VA.idag(); A.hStat?.('sasong_premiar', { plats: sa.id }); A.spara();
}

// ---------- dekoren under premiärkvällen ----------
// girlangen över lobbyns bakvägg: en båge per ruta med prydnader
const GIRL = {
  jul: { band: [F.gron[2], F.gron[3], F.gron[4]], prydnad: [F.sammet[1], F.guld[1], F.sammet[0]] },
  nyar: { band: [F.guld[0], F.guld[2], F.guld[3]], prydnad: [F.gradde[0], F.petrol[0], F.guld[0]] },
  valentin: { band: [F.rosa[0], F.rosa[1], F.rosa[2]], prydnad: [F.sammet[1], F.sammet[0], F.rosa[2]] },
};
function girlang(id){ return G.minns('sas:girl:' + id, () => { const P = ARK.Pix(144, 12), p = GIRL[id];
  for(let x = 0; x < 144; x++){ const y = 1 + Math.round(Math.sin((x % 24) / 24 * Math.PI) * 5); P.px(x, y, p.band[0]); P.px(x, y + 1, p.band[1]); if(x & 1) P.px(x, y + 2, p.band[2]); }
  for(let i = 0; i < 6; i++){ const x = 12 + i * 24, c = p.prydnad[i % 3];
    if(id === 'valentin') G.bm(P, x - 2, 6, ['cc.cc', 'ccccc', '.ccc.', '..c..'], { c }); else { P.rect(x - 1, 7, 3, 3, c); P.px(x - 1, 7, ARK.mix(c, 0xffffff, 0.5)); P.px(x, 6, F.guld[3]); } }
  for(let i = 0; i <= 6; i++) P.rect(i * 24 - 1, 0, 2, 2, F.guld[2]);
  P.kontur(); return P.canvas(); }); }
// granen på gatan (två bilder: ljusen blinkar)
function gran(fas){ return G.minns('sas:gran' + fas, () => { const P = ARK.Pix(30, 46), gr = F.gron, ljus = [F.guld[0], F.sammet[0], F.petrol[0], F.rosa[0]];
  P.skugga(15, 43, 11, 2); P.rect(13, 37, 4, 6, F.tra[3]); P.rect(13, 37, 1, 6, F.tra[1]); G.lada(P, 9, 40, 12, 5, [F.sammet[0], F.sammet[1], F.sammet[3]]);
  for(let i = 0; i < 4; i++){ const w = 4 + i * 3, y = 6 + i * 8; for(let j = 0; j < 9; j++){ const ww = Math.round(w * (j + 2) / 10); P.rect(15 - ww, y + j, ww * 2, 1, j < 2 ? gr[2] : gr[3]); P.px(15 - ww, y + j, gr[1]); } }
  for(let i = 0; i < 12; i++){ const y = 10 + (i * 7) % 28, x = 15 + Math.round(Math.sin(i * 2.3) * (2 + (y - 6) / 3)); P.px(x, y, ljus[(i + fas) % 4]); }
  G.bm(P, 12, 0, ['..y..', '.yyy.', 'yyyyy', '.y.y.'], { y: F.guld[0] }); P.px(14, 1, F.gradde[0]);
  P.kontur(); return P.canvas(); }); }
// fyrverkeripjäsen: en låda med tre rör (gnistorna ritas för sig)
function pjas(){ return G.minns('sas:pjas', () => { const P = ARK.Pix(24, 22), s = F.sammet, n = F.natt;
  P.skugga(12, 20, 10, 2); G.lada(P, 2, 8, 20, 11, [s[0], s[1], s[3]]); P.rect(2, 12, 20, 2, F.guld[1]);
  for(const x of [5, 11, 17]){ G.lada(P, x - 1, 2, 4, 7, [n[0], n[1], n[3]]); P.rect(x, 1, 2, 1, F.mork[3]); }
  P.kontur(); return P.canvas(); }); }
// hjärtballongerna: tre ballonger i snören från en tyngd
function ballonger(){ return G.minns('sas:ball', () => { const P = ARK.Pix(28, 46), r = F.sammet, ro = F.rosa;
  P.skugga(14, 43, 6, 2); P.rect(11, 38, 6, 5, F.guld[2]); P.rect(11, 38, 6, 1, F.guld[0]);
  for(const [x, y, c] of [[6, 4, [ro[0], ro[1], ro[2]]], [16, 1, [r[0], r[1], r[3]]], [12, 13, [ro[1], ro[2], r[3]]]]){
    P.linje(x + 4, y + 9, 14, 38, F.gradde[3]); G.bm(P, x, y, ['.aa.aa.', 'abbabbb', 'abbbbbc', '.bbbbc.', '..bbc..', '...c...'], { a: c[0], b: c[1], c: c[2] }); }
  P.kontur(); return P.canvas(); }); }
// gnistorna från pjäsen: tre bloss i taget som slår ut och slocknar
const GNIST = [F.guld[0], F.petrol[0], F.rosa[0], F.gradde[0]];
function gnistor(x, y){
  for(let k = 0; k < 3; k++){ const t = (X.t * 0.9 + k / 3) % 1, n = Math.floor(X.t * 0.9 + k / 3), bx = x + ((n * 37 + k * 23) % 40) - 20, by = y - 26 - ((n * 53 + k * 11) % 24), rad = r2(4 + t * 14), c = GNIST[(n + k) % 4];
    if(t > 0.75) continue;
    for(let i = 0; i < 8; i++){ const v = i / 8 * Math.PI * 2; rekt(r2(bx + Math.cos(v) * rad) - 2, r2(by + Math.sin(v) * rad) - 2, 4, 4, '#' + c.toString(16).padStart(6, '0')); } }
}
export function lobby(lista, K){
  const sa = R.premiar && sasongAv(); if(!sa) return; const { sx, sy } = K, LR = VA.lobbyRader();
  lista.push([-1.9, () => rit(girlang(sa.id), sx(1), sy(-2))]);
  const wx = 0.35, wy = LR + 1.35;
  if(sa.id === 'jul') lista.push([wy, () => rit(gran(Math.floor(X.t * 2) & 3), sx(wx), sy(wy) - 90)]);
  else if(sa.id === 'nyar') lista.push([wy, () => { rit(pjas(), sx(wx), sy(wy) - 42); gnistor(sx(wx) + 24, sy(wy) - 40); }]);
  else lista.push([wy, () => rit(ballonger(), sx(wx), sy(wy) - 90)]);
}
