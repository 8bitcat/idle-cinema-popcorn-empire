// Idle Cinema – besök en väns biograf (s8). Spelaren trycker på en kompis i rutan Kompisar och ser kompisens lobby
// (ögonblicksbilden från servern), väljer en färdig recension (ingen fritext) och båda får guldbiljetter: besökaren
// direkt, kompisen nästa gång spelet hämtar sina recensioner.
// Servern (server/README.md): POST /bild, GET /bild, POST /recension, GET /recensioner. Cloudflares skrivna rader är
// dyra, så ögonblicksbilden skickas högst en gång per 10 minuter och bara när den har ändrats, och läsningarna skriver
// aldrig. Utan svar (nät, 500, tidsgräns) visar rutan «Ingen kontakt» och spelet går vidare som vanligt.
// spel.js anropar steg(); rutor.js ritar raden i kompislistan via KROK.kompisRad.
import { L } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import * as PL from './plattform.js';
import { anropa } from './vanner.js';
import { RUTOR, KROK } from './rutor.js';
import { V, C, r2, g, text, stycke, rekt, rit, papper, knapp, yta, A } from './ui.js';
import * as ST from './stad.js';

const S = () => VA.S;
const BILJ = 5;                                                     // guldbiljetter till båda för en recension
const SKICKA_MIN = 10 * 60e3, HAMTA_MIN = 15 * 60e3;
const FRASER = [['Best popcorn in town!', 'Bästa popcornen i stan!'], ['Lovely lobby!', 'Vilken fin lobby!'], ['Comfy seats!', 'Sköna stolar!'],
  ['Great posters!', 'Snygga affischer!'], ['Five stars!', 'Fem stjärnor!'], ['I will be back!', 'Jag kommer igen!']];
// S.besok = { sist: senast skickade bilden (JSON), sistT, sedan: t för senaste recensionen spelaren fått, dag: {kod: datum} }
const lage = () => { const s = S(); if(!s.besok) s.besok = { sist: '', sistT: 0, sedan: 0, dag: {} }; return s.besok; };
const harVanner = () => (PL.vanner.cachad()?.vanner || []).length > 0;

// ---------- ögonblicksbilden av den egna bion ----------
export function bild(){
  const s = S();
  return { niva: s.niva + 1, stad: s.stad | 0, sal: s.sal.map(a => [a.rader, a.duk]), rum: s.rum.slice(0, 12), vh: s.vanthall ? 1 : 0,
    dekor: s.saker.slice(0, 60).map(a => [a.id, a.x, a.y]), aff: Object.keys(s.affischer).slice(-4) };
}
let upptagen = false;
export async function skickaBild(){
  const b = lage(), j = JSON.stringify(bild()); if(j === b.sist || Date.now() - b.sistT < SKICKA_MIN || upptagen) return;
  upptagen = true;
  try { const r = await anropa('POST', '/bild', { id: PL.vanner.id(), bild: JSON.parse(j) }); if(r && r.ok){ b.sist = j; b.sistT = Date.now(); VA.spara(); } }
  finally { upptagen = false; }
}
// recensionerna som kompisarna har skrivit: guldbiljetter och en ruta
let hamtadT = 0;
export async function hamtaRecensioner(tvinga){
  if(!PL.vanner.kod() || (!tvinga && Date.now() - hamtadT < HAMTA_MIN)) return; hamtadT = Date.now();
  const b = lage(), r = await anropa('GET', `/recensioner?id=${encodeURIComponent(PL.vanner.id())}&sedan=${b.sedan | 0}`);
  if(!r || !r.ok || !Array.isArray(r.recensioner)) return;
  const nya = r.recensioner.filter(x => x && x.t > (b.sedan | 0) && FRASER[x.fras]); if(!nya.length) return;
  b.sedan = Math.max(...nya.map(x => x.t)); const n = nya.length * BILJ; S().bilj += n; A.hStat?.('recension_fick', { niva: nya.length }); VA.spara();
  const f = nya[nya.length - 1];
  A.ko('belon', nya.length === 1
    ? { rubrik: L(['{0} visited your cinema!', '{0} besökte din bio!'], f.namn || f.kod), ik: 'kompis', text: '«' + L(FRASER[f.fras]) + '» · ' + L(['Golden tickets: {0}', 'Guldbiljetter: {0}'], '+' + n) }
    : { rubrik: L(['Reviews: {0}', 'Recensioner: {0}'], nya.length), ik: 'kompis', text: L(['Your friends visited your cinema. Golden tickets: +{0}', 'Dina kompisar besökte din bio. Guldbiljetter: +{0}'], n) });
}

// ---------- varje bildruta: skicka bilden och hämta recensioner då och då ----------
let koll = 5;
export function steg(dt){
  koll -= dt; if(koll > 0) return; koll = 60;
  if(!S().guide.klar) return;
  if(harVanner()) skickaBild().catch(() => {});
  hamtaRecensioner().catch(() => {});
}

// ---------- raden i kompislistan: hela raden är en knapp till besöket ----------
KROK.kompisRad = (v, rx, ry, rw) => {
  for(let i = 0; i < 4; i++) rekt(rx + rw - 12 + i * 2, ry + 15 + i * 2, 2, 14 - i * 4, C.text2);   // ▶ finns inte i typsnittet
  yta('besok-' + v.kod, rx, ry, rw, 44, () => A.oppna('besok', { kod: v.kod, namn: v.namn || v.kod }));
};

// ---------- kompisens lobby, ritad ur bilden ----------
const POS = [20, 46, 108, 134];
function lobbyn(b, x, y, w, h){
  const vw = Math.min(w, 384), ox = r2((384 - vw) / 2), x0 = x + r2((w - vw) / 2), rader = 6 + (b.vh ? 2 : 0);
  g.save(); g.beginPath(); g.rect(x0, y, vw, h); g.clip();
  const X0 = x0 - ox, Y0 = y, sx = (tx) => X0 + tx * 32, sy = (ty) => Y0 + (ty + 2) * 32;
  rit(G.rumBild('lobby', { rader }), X0, Y0);
  POS.forEach((px, i) => { const f = b.aff[i] && D.filmMed(b.aff[i]); rit(f ? G.affisch(f) : G.affischTom(), X0 + px * 2, Y0 + 2); });
  const saker = b.dekor.map(([id, tx, ty]) => ({ id, tx, ty, d: D.SAKER[id] })).filter(a => a.d).sort((a, c) => (G.PLATT[c.id] ? 1 : 0) - (G.PLATT[a.id] ? 1 : 0) || (a.ty + a.d.h) - (c.ty + c.d.h));
  for(const a of saker){ const s = G.sak(a.id, a.d.w, a.d.h, 1, 0); rit(s.c, sx(a.tx) - s.ox * 2, sy(a.ty) - s.oy * 2); }
  g.restore();
}

// ---------- rutan ----------
const fel = (f) => f === 'grans' ? L(['You have already reviewed this cinema today.', 'Du har redan recenserat den här bion i dag.'])
  : f === 'ingen' ? L(['Your friend\'s cinema has not opened its doors yet.', 'Kompisens bio har inte öppnat dörrarna än.'])
  : L(['No connection. Try again later.', 'Ingen kontakt. Försök igen senare.']);
Object.assign(RUTOR, {
  besok: { h: () => 58 + 560, titel: (m) => m.namn, paus: true,
    async oppnad(m){
      m.lage = 'laddar'; A.hStat?.('besok_oppnat');
      const r = await anropa('GET', `/bild?id=${encodeURIComponent(PL.vanner.id())}&kod=${m.kod}`);
      if(!r) m.lage = 'nat'; else if(r.ok && r.bild && Array.isArray(r.bild.sal)){ m.bild = { aff: [], dekor: [], ...r.bild }; m.lage = 'ok'; } else m.lage = r.fel === 'ingen' ? 'ingen' : 'nat';
    },
    rita(m, x, y, w, h){
      const b = lage(), idag = VA.idag(), gjord = b.dag[m.kod] === idag;
      if(m.lage !== 'ok'){
        stycke(m.lage === 'laddar' ? L(['Opening the doors…', 'Öppnar dörrarna …']) : fel(m.lage), x + w / 2, y + 120, w - 20, { size: 14, bold: true, farg: C.gradde, align: 'center', mitt: true });
        knapp('besokOk', x + r2(w / 2) - 100, y + h - 54, 200, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 }); return; }
      const bi = m.bild; papper(x, y, w, 266); lobbyn(bi, x + 4, y + 4, w - 8, 258);
      text(L(['Level {0}', 'Nivå {0}'], bi.niva) + ' · ' + ST.stadNamn(bi.stad) + ' · ' + L(['Screens: {0}', 'Salonger: {0}'], bi.sal.length), x + w / 2, y + 282, { size: 12, bold: true, farg: C.gradde, align: 'center', max: w });
      text(gjord || m.skickad != null ? L(['Your review today:', 'Din recension i dag:']) : L(['Leave a review. You both get golden tickets: +{0}', 'Lämna en recension. Ni får båda guldbiljetter: +{0}'], BILJ), x + w / 2, y + 306, { size: 12, farg: C.guldL, align: 'center', max: w });
      const bw = r2((w - 8) / 2);
      FRASER.forEach((f, i) => { const bx = x + (i & 1) * (bw + 8), by = y + 320 + (i >> 1) * 54, vald = m.skickad === i;
        if(gjord || m.skickad != null || m.vantar != null){ papper(bx, by, bw, 48, { vald }); text(L(f), bx + bw / 2, by + 24, { size: 12, bold: vald, farg: vald ? C.text : C.text2, align: 'center', max: bw - 12 }); return; }
        knapp('fras' + i, bx, by, bw, 48, L(f), () => skicka(m, i), { farg: 'petrol', size: 12 }); });
      if(m.svar) text(m.svar, x + w / 2, y + 486, { size: 12, bold: true, farg: C.gradde, align: 'center', max: w });
      knapp('besokOk', x + r2(w / 2) - 100, y + h - 50, 200, 46, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 14 });
    } },
});
async function skicka(m, i){
  m.vantar = i; const r = await anropa('POST', '/recension', { id: PL.vanner.id(), kod: m.kod, fras: i }); m.vantar = null;
  const b = lage();
  if(r && r.ok){ m.skickad = i; b.dag = { [m.kod]: VA.idag(), ...Object.fromEntries(Object.entries(b.dag).filter(([, d]) => d === VA.idag())) };
    S().bilj += BILJ; A.flyg?.('bilj', V.W / 2, V.H / 2, BILJ, 5); A.ljud?.('pling'); A.hStat?.('recension_skickad', { plats: 'fras' + i }); VA.spara();
    m.svar = L(['Review sent! Golden tickets: +{0}', 'Recensionen är skickad! Guldbiljetter: +{0}'], BILJ); return; }
  if(r && r.fel === 'grans'){ b.dag[m.kod] = VA.idag(); VA.spara(); }
  m.svar = fel(r ? r.fel : 'nat');
}
