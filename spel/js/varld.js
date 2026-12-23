// Idle Cinema: Popcorn Empire – biografens värld utan ritning: sparad data, rummen på höjden, publiken som köar,
// handlar och sätter sig, visningarna, personalen, priserna och köpen. spel.js ritar och tar emot trycken.
// Rutnätet: 12 rutor brett. Kolumn 0 och 11 är väggar, 1–9 är rummens golv och kolumn 10 är korridoren som går
// genom alla rum. Lobbyn ligger på y = 0 … och rummen byggs uppåt (negativa y). Gatan ligger nedanför lobbyn.
import { NIVAER, NIVAMULT, NIVAIPS, nivaAv, SAL_NIVA, SAL_PRIS, MAXRADER, PLATSER, MAXDUK, radPris, dukPris, DUKMULT, DUKSTJ, BILJETT, RUM, SAKER, MAXDEKOR, DISKMULT,
  sakPris, diskUppPris, kassaUppPris, KASSAMULT, PERSONAL, personalPris, GENRER, FILMER, FORSTA, kvallensPremiar, arPremiar, DAGKORT, FILMTID, INSLAPP, KASSASKAP_TIM,
  SKAP_FULLT, MAXDISK, REGLER, GAMLASTJ, BORTA_ANDEL, GANGFART, FOLKTAK, NAMN_A, NAMN_B, DELMAL, DELMAL_SEK } from './data.js';

export const KEY = 'idlecinema.spel';
export const DORR = 5, KORR = 10;
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function nyttSpel(){
  return { v: 1, regler: REGLER, spelat: 0, mynt: 20, bilj: 5, stj: 0, niva: 0, tjanat: 0, salda: 0, visningar: 0,
    rum: ['sal'], sal: [{ rader: 2, duk: 0, smuts: 0, dricks: 0 }], vanthall: 0,
    saker: [{ u: 1, id: 'kassa', x: 2, y: 0, n: 1 }, { u: 2, id: 'popcorn', x: 6, y: 0, n: 1, trasig: 1 }], nid: 3, lager: {},
    personal: {}, gratisAnst: 0, filmer: {}, affischer: {}, guldduk: {},
    guide: { steg: 0, klar: false, salda: 0 }, dag: { senast: '', kort: 0, svit: 0 }, sist: Date.now(), ips: 0, kop: {}, tx: [],
    sessioner: 0, speldagar: 0, sistDag: '', forstaDag: idag(), erbj: { start: 0, roda: 0 }, fullSal: 0, notisFragad: false, tips: {}, nytt: {},
    namn: NAMN_A[Math.random() * 10 | 0] + ' ' + NAMN_B[Math.random() * 10 | 0], idagSalda: 0, idagDag: '' };
}
export const befintlig = (() => { try { return !!localStorage.getItem(KEY); } catch { return false; } })();
export let S;
try { const f = JSON.parse(localStorage.getItem(KEY) || 'null'); S = Object.assign(nyttSpel(), f || {}); if(f && (f.regler | 0) < REGLER) nyaRegler(); } catch { S = nyttSpel(); }
// balansen 23 dec 2026: en sparfil från före ändringen (1.0–1.1.0) räknas om en gång. Ingen förlorar något:
// nivån och hur långt spelaren har kommit in i den är desamma, det första kassaskåpet är lika stort som det gamla, och den som
// redan har köpt Dubbel biljettkassa (eller Premiärpalatset) behåller sitt gamla kassaskåp för alltid.
function nyaRegler(){
  const n = Math.max(0, Math.min(NIVAER.length - 1, S.niva | 0)), g0 = GAMLASTJ[n], g1 = GAMLASTJ[n + 1], y0 = NIVAER[n].stj;
  S.stj = g1 == null ? y0 + Math.max(0, S.stj - g0) : Math.max(S.stj, Math.ceil(y0 + (NIVAER[n + 1].stj - y0) * Math.max(0, Math.min(0.999, (S.stj - g0) / (g1 - g0)))));
  S.spelat = Math.round((S.ips || 0) * KASSASKAP_TIM * 3600 * BORTA_ANDEL); S.skapForst = 1;
  if(S.kop && (S.kop.dubbelkassa || S.kop.premiar)) S.skapGammalt = 1;
  if(S.dag) S.dag.svit = Math.max(S.dag.svit | 0, S.dag.kort | 0);   // gåvorna räknas, inte dagarna i rad
  S.regler = REGLER;
}
export function spara(){ S.sist = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* fullt */ } }
export function nollstall(){ try { localStorage.removeItem(KEY); } catch { /* ok */ } S = nyttSpel(); }

// körtid (sparas inte)
export const R = { folk: [], rum: [], sal: [], koer: new Map(), disk: new Map(), block: new Set(), topp: -10, spawn: 0.3, t: 0, inkAcc: 0, inkAccB: 0, inkT: 0,
  stadare: null, pott: {}, nid: 1, premiar: false, premT: 0,
  sitt: [], vbank: [], rep: [], mjuk: new Set(), block2: new Set(), uteN: 0 };   // bänkplatser, väggbänkar, guldrep, rutor man helst går runt, och hur många som väntar ute
// spel.js hänger på ljud, flygande mynt och rutor här
export const UT = { delmal(){}, ljud(){}, mynt(){}, stj(){}, prat(){}, affisch(){}, guldduk(){}, niva(){}, full(){}, damm(){}, glimt(){}, filmstart(){}, filmslut(){}, salt(){}, fullsatt(){},
  valjFilm(){ return null; }, jury(){} };   // valjFilm och jury: festivalen (festival.js)
// spår C1: innehall.js hänger på det nya innehållet här (salongsuppgraderingar m.m.)
export const KROK = { salStj: () => 1, stj: () => 1, bilj: () => 1, film: () => null, hand(){}, vill(){}, slut(){}, steg(){}, bot(){} };

// ---------- mått ----------
export const lobbyRader = () => 6 + (S.vanthall ? 2 : 0);
export const niva = () => S.niva;
export const kopt = (k) => !!S.kop[k] || ((k === 'dubbelkassa' || k === 'rodamattan' || k === 'valv') && !!S.kop.premiar);
export const antalSal = () => S.sal.length;
export const platser = (i) => S.sal[i].rader * PLATSER;
export const allaPlatser = () => S.sal.reduce((a, s) => a + s.rader * PLATSER, 0);
export const antal = (id) => S.saker.filter(s => s.id === id).length;
export const pers = (id) => S.personal[id] | 0;
export const turbo = () => S.turbo > Date.now();
export function trivsel(){ let t = 0; for(const s of S.saker) t += SAKER[s.id].triv || 0; return Math.min(60, t); }
export function stjMult(){
  let m = 1 + trivsel() / 100; for(const r of S.rum) if(RUM[r]) m += RUM[r].stj / 100; if(S.vanthall) m += RUM.vanthall.stj / 100;
  m *= 1 + PERSONAL.vakt.stj[pers('vakt')] / 100; if(kopt('rodamattan')) m *= 1.1; if(R.premiar) m *= S.niva >= 9 ? 3 : 2;
  if(S.stad) m *= 1 + 0.5 * S.stad;   // s6: varje ny stad ger ×1,5, ×2 … för alltid (stad.js)
  return m * KROK.stj();   // spår C1: Premiärkväll (p4)
}
const gulddukar = () => Object.keys(S.guldduk).length;
export function biljettPris(i, kassaN = 1){
  return Math.max(1, Math.round(BILJETT * DUKMULT[S.sal[i].duk] * NIVAMULT[S.niva] * KASSAMULT[kassaN] * (1 + 0.1 * gulddukar()) * (kopt('dubbelkassa') ? 2 : 1) * (R.premiar ? 2 : 1) * (turbo() ? 2 : 1) * KROK.bilj(i)));
}
export const diskPris = (s) => Math.max(1, Math.round(SAKER[s.id].sal * DISKMULT[s.n] * NIVAMULT[S.niva] * (R.premiar ? 1.5 : 1) * (turbo() ? 2 : 1)));
export const kassaTim = () => KASSASKAP_TIM * (kopt('dubbelkassa') ? 2 : 1);
export const ipsNu = () => Math.max(S.ips || 0, 0.4);
export const ipsKop = () => Math.max(S.ips || 0, NIVAIPS[S.niva]);

// rummen uppifrån och ner räknas om när något byggs. y0 = första golvraden, väggen ligger på y0-2 … y0.
export function layout(){
  const L = [{ typ: 'lobby', i: -1, y0: 0, rader: lobbyRader() }]; let topp = -2, si = 0;
  const ordn = S.rum.filter(r => r !== 'tak'); if(S.rum.includes('tak')) ordn.push('tak');
  for(const typ of ordn){ const rader = typ === 'sal' ? 6 : RUM[typ].rader; const y0 = topp - rader; L.push({ typ, i: typ === 'sal' ? si++ : -1, y0, rader }); topp = y0 - 2; }
  R.rum = L; R.topp = topp;
  while(R.sal.length < S.sal.length) R.sal.push({ lage: 'in', t: 0, tin: 0, visning: 1, plats: [], res: 0, nasta: 0, film: null, reak: 3, int: 0, ruta: 0 });
  for(let i = 0; i < S.sal.length; i++){ const r = R.sal[i]; while(r.plats.length < S.sal[i].rader) r.plats.push(new Array(PLATSER).fill(null)); if(!r.film) r.film = valjFilm(i); }
  byggBlock(); byggKoer(); byggSitt();
}
export const salRum = (i) => R.rum.find(r => r.typ === 'sal' && r.i === i);

// ---------- lobbyns rutnät ----------
const nyckel = (x, y) => x + ',' + y;
function byggBlock(){
  const b = new Set(); for(const s of S.saker){ const d = SAKER[s.id]; if(d.gar) continue; for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++) b.add(nyckel(s.x + i, s.y + j)); }
  R.block = b;
}
const iLobby = (x, y) => x >= 1 && x <= KORR && y >= 0 && y < lobbyRader();
// kortaste vägen mellan två rutor i lobbyn → rutornas mittpunkter (utan startrutan). Hittas ingen väg går man rakt.
export function stig(fx, fy, tx, ty, block){ return block ? stig0(fx, fy, tx, ty, block) : stig0(fx, fy, tx, ty, R.block2) || stig0(fx, fy, tx, ty, R.block); }
function stig0(fx, fy, tx, ty, block){
  fx = Math.max(1, Math.min(KORR, Math.floor(fx))); fy = Math.max(0, Math.min(lobbyRader() - 1, Math.floor(fy)));
  if(fx === tx && fy === ty) return [];
  const fore = new Map([[nyckel(fx, fy), null]]), ko = [[fx, fy]];
  for(let n = 0; n < ko.length; n++){ const [x, y] = ko[n]; if(x === tx && y === ty) break;
    for(const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]){ const a = x + dx, c = y + dy, k = nyckel(a, c); if(!iLobby(a, c) || fore.has(k) || (block.has(k) && !(a === tx && c === ty))) continue; fore.set(k, [x, y]); ko.push([a, c]); } }
  if(!fore.has(nyckel(tx, ty))) return null;
  const ut = []; let p = [tx, ty]; while(p && !(p[0] === fx && p[1] === fy)){ ut.unshift([p[0] + 0.5, p[1] + 0.5]); p = fore.get(nyckel(p[0], p[1])); }
  return ut;
}
const framfor = (s) => { const d = SAKER[s.id]; return [s.x + ((d.w - 1) >> 1), s.y + d.h]; };          // rutan där kunden står
const stallplats = (s) => { const d = SAKER[s.id]; return [s.x + d.w / 2, s.y + d.h + 0.45]; };
// rutor som inte får bebyggas: dörren, korridoren och rutan framför varje disk
function reserverade(utanU){ const r = new Set([nyckel(DORR, lobbyRader() - 1)]); for(const s of S.saker) if(s.u !== utanU && SAKER[s.id].typ === 'disk'){ const d = SAKER[s.id]; for(let i = 0; i < d.w; i++) r.add(nyckel(s.x + i, s.y + d.h)); } return r; }
export function kanStalla(id, x, y, utanU = 0){
  const d = SAKER[id], LR = lobbyRader(), res = reserverade(utanU), upp = new Set();
  for(const s of S.saker){ if(s.u === utanU) continue; const e = SAKER[s.id]; for(let j = 0; j < e.h; j++) for(let i = 0; i < e.w; i++) upp.add(nyckel(s.x + i, s.y + j)); }
  for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++){ const a = x + i, c = y + j; if(a < 1 || a > 9 || c < 0 || c >= LR || upp.has(nyckel(a, c)) || res.has(nyckel(a, c))) return false; }
  const block = new Set(); for(const s of S.saker){ if(s.u === utanU || SAKER[s.id].gar) continue; const e = SAKER[s.id]; for(let j = 0; j < e.h; j++) for(let i = 0; i < e.w; i++) block.add(nyckel(s.x + i, s.y + j)); }
  if(!d.gar) for(let j = 0; j < d.h; j++) for(let i = 0; i < d.w; i++) block.add(nyckel(x + i, y + j));
  if(d.typ === 'disk'){ if(y + d.h >= LR) return false; for(let i = 0; i < d.w; i++) if(upp.has(nyckel(x + i, y + d.h))) return false; }
  // alla diskar och korridoren ska gå att nå från dörren
  const mal = [[KORR, 0]]; for(const s of S.saker) if(s.u !== utanU && SAKER[s.id].typ === 'disk') mal.push(framfor(s)); if(d.typ === 'disk') mal.push([x + ((d.w - 1) >> 1), y + d.h]);
  for(const [a, c] of mal) if(stig(DORR, LR - 1, a, c, block) === null) return false;
  return true;
}
export function forstaPlats(id, utanU = 0){ const LR = lobbyRader(), d = SAKER[id];
  const ordn = []; for(let y = 0; y < LR; y++) for(let x = 1; x <= 9; x++) ordn.push([x, y]);
  if(d.typ === 'dekor') ordn.sort((a, b) => (Math.abs(a[0] - 5) < Math.abs(b[0] - 5) ? 1 : -1) - (a[1] === 0 ? 2 : 0) + (b[1] === 0 ? 2 : 0));
  for(const [x, y] of ordn) if(kanStalla(id, x, y, utanU)) return [x, y]; return null; }

// köerna: en rad platser från luckan mot dörren och ut på gatan
function byggKoer(){
  const LR = lobbyRader(), gamla = R.koer; R.koer = new Map(); R.rep = []; R.mjukRep = new Set(); R.disk = new Map([...R.disk].filter(([u]) => S.saker.some(s => s.u === u)));
  for(const s of S.saker){ const d = SAKER[s.id]; if(d.typ !== 'disk') continue;
    if(s.id !== 'kassa'){ if(!R.disk.has(s.u)) R.disk.set(s.u, { q: [], t: 0, pop: 0 }); continue; }
    // fållan: kön står rakt ner från luckan (högst fyra rutor) mellan två guldrep, och går sedan mot dörren
    const [fx, fy] = framfor(s), cx = s.x + d.w / 2; let n = 1;
    while(n < 4 && fy + n <= LR - 2 && !(fx === DORR && fy + n >= LR - 1) && [...Array(d.w)].every((_, i) => !R.block.has(nyckel(s.x + i, fy + n)))) n++;
    if(n >= 2){ R.rep.push({ x0: cx - 0.5, x1: cx + 0.5, y0: fy + 1, y1: fy + n - 0.12 }); for(let j = 1; j < n; j++) for(let i = 0; i < d.w; i++) R.mjukRep.add(nyckel(s.x + i, fy + j)); }
    const v = stig(fx, fy + n - 1, DORR, LR - 1, R.block) || [], pkt = [stallplats(s), [cx, fy + n - 0.5], ...v, [DORR + 0.5, LR + 0.9]];
    // platser var 0,72:a ruta längs linjen
    const slots = [pkt[0]]; let kvar = 0.72;
    for(let i = 1; i < pkt.length; i++){ let [ax, ay] = pkt[i - 1]; const [bx, by] = pkt[i]; let l = Math.hypot(bx - ax, by - ay);
      while(l >= kvar && l > 0){ ax += (bx - ax) * kvar / l; ay += (by - ay) * kvar / l; l -= kvar; kvar = 0.72; slots.push([ax, ay]); } kvar -= l; }
    const inne = slots.length; for(let k = 1; k <= 12; k++) slots.push([DORR + 0.5 + 0.75 * k, LR + 1.6 + (k & 1) * 0.12]);
    const q = gamla.get(s.u); R.koer.set(s.u, { s, slots, inne, folk: q ? q.folk : [], acc: q ? q.acc : 0, skak: 0 });
    for(const g of R.koer.get(s.u).folk) g.vag = [slots[Math.min(slots.length - 1, R.koer.get(s.u).folk.indexOf(g))]];
  }
  for(const [u, q] of gamla) if(!R.koer.has(u)) for(const g of q.folk) g.bort = true;
}

// bänkplatserna: väggbänkar på de fria rutorna längs lobbyns sidor och två platser på varje sammetsbänk.
// Den som väntar på nästa visning sätter sig där. Bänkarna och fållan är rutor som publiken helst går runt.
const VBANK = [[1, 2, 1.44, 1], [9, 3, 9.56, 2]];   // kolumn, åt vilket håll man sitter, x, första raden
function byggSitt(){
  const LR = lobbyRader(), upp = new Set(), res = reserverade(0), mjuk = new Set(R.mjukRep), ny = [];
  for(const s of S.saker){ const e = SAKER[s.id]; for(let j = 0; j < e.h; j++) for(let i = 0; i < e.w; i++) upp.add(nyckel(s.x + i, s.y + j)); }
  R.vbank = [];
  for(const [kol, dir, px, y0] of VBANK){ let start = -1;
    for(let y = y0; y <= LR - 1; y++){ const k = nyckel(kol, y), fri = y <= LR - 2 && !upp.has(k) && !res.has(k) && !mjuk.has(k);
      if(fri){ if(start < 0) start = y; ny.push({ k: 'v' + k, x: px, y: y + 0.8, dir, tx: kol, ty: y, g: null }); mjuk.add(k); }
      else if(start >= 0){ R.vbank.push({ x: kol, y: start, n: y - start, dir }); start = -1; } } }
  for(const s of S.saker) if(s.id === 'bank') for(const i of [0, 1]) ny.push({ k: 'b' + nyckel(s.x + i, s.y), x: s.x + 0.5 + i * 0.94 + 0.03, y: s.y + 0.92, dir: 0, tx: s.x + i, ty: s.y, g: null });
  R.sitt = ny; R.mjuk = mjuk; R.block2 = new Set([...R.block, ...mjuk]);
  // de som redan sitter behåller sin plats om den finns kvar, annars letar de upp en ny
  for(const g of R.folk) if(g.sits){ const p = ny.find(a => a.k === g.sits); if(p && !p.g) p.g = g; else { g.sits = null; if(g.lage === 'vantar') vanta(g); } }
}
const platsFri = (p) => !p.g || p.g.bort || p.g.lage !== 'vantar' || p.g.sits !== p.k;
export const sitter = (g) => g.lage === 'vantar' && !!g.sits && !g.vag.length;
const STATAK = 3;                                   // så många får stå och vänta i lobbyn, resten väntar ute

// ---------- filmerna ----------
export const oppnaFilmer = () => FILMER.filter(f => GENRER.find(g => g.id === f.genre).niva <= S.niva);
export function valjFilm(i){
  if(R.premiar) return kvallensPremiar();
  const fest = UT.valjFilm(i); if(fest) return fest;   // s3: festivalens tävlingsfilmer
  const prog = KROK.film(i); if(prog) return prog;   // s5: spelarens program för salongen
  const andra = new Set(R.sal.filter((r, j) => j !== i && r.film).map(r => r.film.id));
  let l = oppnaFilmer().filter(f => !andra.has(f.id)); if(!l.length) l = oppnaFilmer();
  const kvot = (f) => (S.filmer[f.id] | 0) >= f.krav ? 1 + (S.filmer[f.id] | 0) / 1000 : (S.filmer[f.id] | 0) / f.krav;
  return l.reduce((a, f) => kvot(f) < kvot(a) ? f : a, l[0]);
}
export const genreKlar = (id) => FILMER.filter(f => f.genre === id).every(f => S.affischer[f.id]);

// ---------- pengar och stjärnor ----------
// nk = nyckeln för talet som visas: en disk visar ett tal åt gången och räknar ihop det som säljs tätt efter varandra
export function tjana(n, x, y, tyst, nk){ n = Math.round(n); if(n <= 0) return; S.mynt += n; S.tjanat += n; S.spelat += n; R.inkAcc += n; if(x != null) UT.mynt(x, y, n, tyst, nk); }
export function geStj(n, x, y){
  n = Math.round(n); if(n <= 0) return; S.stj += n; UT.stj(x, y, n);
  const ny = nivaAv(S.stj); if(ny > S.niva){ S.niva = ny; UT.niva(ny); for(let i = 0; i < R.sal.length; i++) if(R.sal[i].lage === 'in' && !sittande(i)) R.sal[i].film = valjFilm(i); }
}
export const har = (pris) => S.mynt >= pris;
function betala(pris){ if(S.mynt < pris) return false; S.mynt -= pris; return true; }

// ---------- m3: små mål mellan nivåerna. Ett i taget, räknat från när det började. Belöningen delas ut av sig själv. ----------
const delDef = (nr) => DELMAL[nr < DELMAL.length ? nr : DELMAL.length - 3 + (nr - DELMAL.length) % 3];
const delVarde = (typ) => typ === 'film' ? S.visningar : typ === 'bilj' ? S.salda : S.fullSal;
export function delmal(){
  if(!S.guide.klar) return null; if(!S.del) S.del = { nr: 0, bas: delVarde(delDef(0).typ) };
  const d = delDef(S.del.nr); return { typ: d.typ, mal: d.n, nu: Math.max(0, Math.min(d.n, delVarde(d.typ) - S.del.bas)), mynt: Math.max(15, Math.round(ipsNu() * DELMAL_SEK / 5) * 5) };
}
function delKoll(){ const d = delmal(); if(!d || d.nu < d.mal) return; S.mynt += d.mynt; S.tjanat += d.mynt; S.spelat += d.mynt; S.del = { nr: S.del.nr + 1, bas: delVarde(delDef(S.del.nr + 1).typ) }; UT.delmal(d); }

// ---------- publiken ----------
function nyGast(x, y){ const r = Math.random; return { id: R.nid++, x, y, dir: 0, gt: r() * 4, lage: 'in', vag: [], look: { hud: r() * 5 | 0, har: r() * 6 | 0, fris: r() * 4 | 0, troja: r() * 8 | 0, byxa: r() * 4 | 0 }, sal: -1, rad: -1, plats: -1, show: 0, vill: [], bar: 0, t: 0, hopp: 0, jubel: 0 }; }
// flyttar figuren längs sin väg. → true när den är framme
function ga(g, dt, fart){
  let kvar = fart * dt;
  while(kvar > 0 && g.vag.length){ const [tx, ty] = g.vag[0], dx = tx - g.x, dy = ty - g.y, l = Math.hypot(dx, dy);
    if(l <= kvar){ g.x = tx; g.y = ty; g.vag.shift(); kvar -= l; }
    else { g.x += dx / l * kvar; g.y += dy / l * kvar; kvar = 0; if(Math.abs(dx) > Math.abs(dy)) g.dir = dx > 0 ? 2 : 3; else g.dir = dy > 0 ? 0 : 1; g.gar = true; g.gt += dt * 9; return false; } }
  g.gar = false; return !g.vag.length;
}
const gangfart = () => GANGFART * (1 + 0.08 * pers('vakt')) * (R.premiar ? 1.15 : 1);
function kortastKo(){ let b = null; for(const q of R.koer.values()) if(q.folk.length < q.slots.length && (!b || q.folk.length < b.folk.length)) b = q; return b; }
export function slappIn(naraDorren){   // → gästen (spår C1: stjärngästerna släpps in här)
  const q = kortastKo(); if(!q) return null;
  const LR = lobbyRader(), hoger = Math.random() < 0.5, g = nyGast(naraDorren ? DORR + 0.5 + (Math.random() * 2 - 1) : (hoger ? 12.8 : -0.8), LR + 1.7 + (naraDorren ? Math.random() : 0));
  const idx = q.folk.length; q.folk.push(g); g.ko = q.s.u;
  g.vag = idx >= q.inne ? [q.slots[idx]] : [[DORR + 0.5, LR + 1.6], ...q.slots.slice(idx, q.inne).reverse()];
  R.folk.push(g); return g;
}
const sittande = (i) => R.sal[i].plats.reduce((a, r) => a + r.filter(g => g && g.lage === 'sitter').length, 0);
function ledigPlats(i){ const r = R.sal[i], l = []; for(let a = 0; a < S.sal[i].rader; a++) for(let b = 0; b < PLATSER; b++) if(!r.plats[a][b]) l.push([a, b]); return l.length ? l[Math.random() * l.length | 0] : null; }
// m6: en nybyggd salong fylls först, annars den som är närmast full
const fyllFor = (i) => (R.sal[i].ny && R.sal[i].lage === 'in' ? 10 : 0) + R.sal[i].res / platser(i);
// m6: premiärpubliken i en ny salong: halva platserna, gratis. De kommer genom korridoren en i taget.
function premiarPublik(i){
  const r = R.sal[i]; r.ny = true;
  for(let k = 0; k < platser(i) / 2; k++){ const p = ledigPlats(i); if(!p) break; const g = nyGast(KORR + 0.5, 0.4); g.sal = i; g.show = r.visning; g.rad = p[0]; g.plats = p[1]; r.plats[p[0]][p[1]] = g; r.res++; g.dir = 1; g.t = 0.3 + k * 0.35; g.lage = 'vantarGa'; R.folk.push(g); }
}
// säljer en biljett till den som står först i kön. → 'ok' | 'tom' | 'kommer' | 'fullt'
export function saljBiljett(q, manuell){
  const g = q.folk[0]; if(!g) return 'tom';
  if(g.vag.length || Math.hypot(g.x - q.slots[0][0], g.y - q.slots[0][1]) > 0.2) return 'kommer';
  // först en salong med insläpp och lediga platser, annars en biljett till nästa visning
  let val = -1, nasta = false;
  for(let i = 0; i < S.sal.length; i++){ const r = R.sal[i]; if(r.res < platser(i) && (r.lage === 'in' || (r.lage === 'film' && r.t < FILMTID * 0.3)) && (val < 0 || fyllFor(i) > fyllFor(val))) val = i; }
  if(val < 0){ nasta = true; for(let i = 0; i < S.sal.length; i++){ const r = R.sal[i]; if(r.nasta < platser(i) && (val < 0 || r.nasta < R.sal[val].nasta)) val = i; } }
  if(val < 0) return 'fullt';
  const r = R.sal[val], pris = biljettPris(val, q.s.n);
  q.folk.shift(); q.folk.forEach((f, k) => f.vag.push(q.slots[k])); g.ko = 0;
  g.sal = val; r.int += pris;
  if(nasta){ g.show = r.visning + 1; r.nasta++; } else { g.show = r.visning; const p = ledigPlats(val); g.rad = p[0]; g.plats = p[1]; r.plats[p[0]][p[1]] = g; r.res++; }
  S.salda++; S.guide.salda++; KROK.hand('bilj'); if(S.idagDag !== idag()){ S.idagDag = idag(); S.idagSalda = 0; } S.idagSalda++;
  tjana(pris, q.s.x + SAKER[q.s.id].w / 2, q.s.y - 0.55, false, 'k' + q.s.u); R.inkAccB += pris; UT.salt(q, manuell);
  // vad vill gästen ha? högst två diskar, den närmaste av varje sort
  g.vill = []; const sorter = {};
  for(const s of S.saker){ const d = SAKER[s.id]; if(d.typ !== 'disk' || !d.sal || s.trasig) continue; const sort = s.id === 'guldpop' ? 'popcorn' : s.id; const k = R.disk.get(s.u); if(!k || k.q.length >= 3) continue; if(!sorter[sort] || k.q.length < R.disk.get(sorter[sort].u).q.length || s.id === 'guldpop') sorter[sort] = s; }
  for(const s of Object.values(sorter)) if(Math.random() < SAKER[s.id].andel && g.vill.length < 2) g.vill.push(s.u);
  KROK.vill(g);
  vidare(g); return 'ok';
}
function vidare(g){
  while(g.vill.length){ const s = S.saker.find(a => a.u === g.vill[0]); if(!s || s.trasig){ g.vill.shift(); continue; }
    const [fx, fy] = framfor(s), v = stig(g.x, g.y, fx, fy); g.vag = [...(v || []), stallplats(s)]; g.lage = 'tilldisk'; return; }
  const r = R.sal[g.sal];
  if(g.show <= r.visning){ if(g.rad < 0){ const p = ledigPlats(g.sal); if(!p){ g.show = r.visning + 1; r.nasta++; return vanta(g); } g.rad = p[0]; g.plats = p[1]; r.plats[p[0]][p[1]] = g; r.res++; } gaTillPlats(g); }
  else vanta(g);
}
// den som väntar på nästa visning sätter sig på närmaste lediga bänk. Är bänkarna fulla får några stå, och resten
// går ut och väntar på gatan (de räknas i bubblan «+14 väntar ute» och kommer in igen när deras film börjar)
function vanta(g){
  const LR = lobbyRader(), res = reserverade(0); let mal = null, p = null, staende = 0;
  g.lage = 'vantar'; g.sits = null; g.t = 0; g.utat = 0; g.ute = false;
  for(const a of R.sitt) if(platsFri(a) && (!p || Math.hypot(a.x - g.x, a.y - g.y) < Math.hypot(p.x - g.x, p.y - g.y))) p = a;
  if(p){ p.g = g; g.sits = p.k; g.sdir = p.dir; const v = stig(g.x, g.y, p.tx, p.ty); g.vag = [...(v ? v.slice(0, -1) : []), [p.x, p.y]]; return; }
  for(const a of R.folk) if(a !== g && a.lage === 'vantar' && !a.sits && !a.utat) staende++;
  if(staende >= STATAK){ const v = g.y < LR ? stig(g.x, g.y, DORR, LR - 1) || [] : []; g.utat = Math.random() < 0.5 ? -1 : 1; g.vag = [...v, [DORR + 0.5, LR + 0.9], [DORR + 0.5 + g.utat * 1.2, LR + 1.9], [g.utat > 0 ? 12.8 : -0.8, LR + 1.9 + Math.random() * 0.4]]; return; }
  for(let n = 0; n < 12 && !mal; n++){ const x = 1 + (Math.random() * 9 | 0), y = Math.random() * LR | 0; if(!R.block2.has(nyckel(x, y)) && !res.has(nyckel(x, y)) && !(x === DORR && y >= LR - 2)) mal = [x, y]; } const v = mal && stig(g.x, g.y, mal[0], mal[1]); g.vag = v ? v.slice(0, -1).concat([[mal[0] + 0.25 + Math.random() * 0.5, mal[1] + 0.3 + Math.random() * 0.5]]) : [];
}
export const platsXY = (i, rad, plats) => { const y0 = salRum(i).y0; return [2.5 + plats, y0 + 1 + rad + 0.94]; };
function gaTillPlats(g){
  const rum = salRum(g.sal), ya = rum.y0 + 5.5, [sx, sy] = platsXY(g.sal, g.rad, g.plats), gang = sy - 0.8, LR = lobbyRader();
  g.sits = null; g.ute = false; g.utat = 0;
  let v = g.x > KORR - 0.2 && g.y < 0.6 ? [] : (g.y >= 0 ? stig(g.x, g.y, KORR, 0) || [] : []);
  if(g.y >= LR) v = [[DORR + 0.5, LR + 1.6], [DORR + 0.5, LR - 0.5], ...(stig(DORR, LR - 1, KORR, 0) || [])];   // den som väntat ute går in genom dörren
  g.vag = [...v, [KORR + 0.5, ya], [8.6 + (g.plats > 2 ? 0 : 0.3), ya], [8.6 + (g.plats > 2 ? 0 : 0.3), gang], [sx, gang], [sx, sy]]; g.lage = 'tillsal';
}
function gaUt(g, forsening){
  const rum = salRum(g.sal), ya = rum.y0 + 5.5, gang = g.y - 0.8;
  g.vag = [[g.x, gang], [1.5 + Math.random() * 0.3, gang], [1.5, ya], [0.3, ya]]; g.lage = 'ut'; g.t = forsening; g.jubel = 0;
}

// ---------- visningarna ----------
export function startaFilm(i, manuell){
  const r = R.sal[i]; if(r.lage !== 'in') return false; if(!sittande(i)) return false;
  r.lage = 'film'; r.t = 0; r.reak = 2.5; r.ny = false; r.kort = !S.guide.klar; if(R.premiar) r.film = kvallensPremiar(); UT.filmstart(i, manuell); return true;
}
export const filmTid = (i) => R.sal[i].kort ? 8 : FILMTID;
function slutaFilm(i){
  const r = R.sal[i], s = S.sal[i], rum = salRum(i), film = r.film; let n = 0, full = true;
  let pop = 0; const smuts0 = s.smuts;   // s3: juryn räknar publiken, städningen och popcornen
  for(let a = 0; a < s.rader; a++) for(let b = 0; b < PLATSER; b++){ const g = r.plats[a][b]; if(g && g.lage === 'sitter'){ n++; if(g.bar) pop++; gaUt(g, (s.rader - 1 - a) * 0.5 + Math.abs(b - 0) * 0.12); } else full = false; }
  const stj = n * DUKSTJ[s.duk] * stjMult() * (s.smuts ? 0.6 : 1) * KROK.salStj(i);
  geStj(Math.max(1, stj), 5.5, rum.y0 - 1); KROK.slut(i, r, s);
  s.dricks += Math.round(r.int * 0.15) + 1; s.smuts = Math.min(3, s.smuts + 1); r.int = 0; S.visningar++;
  S.filmer[film.id] = (S.filmer[film.id] | 0) + 1;
  if(!S.affischer[film.id] && S.filmer[film.id] >= film.krav){ S.affischer[film.id] = 1; UT.affisch(film);
    if(film.genre !== 'premiar' && GENRER.some(g => g.id === film.genre) && genreKlar(film.genre) && !S.guldduk[film.genre]){ S.guldduk[film.genre] = 1; UT.guldduk(film.genre); } }
  KROK.hand('film'); if(full){ S.fullSal++; KROK.hand('full'); UT.full(i); }
  UT.filmslut(i, n, full); UT.jury(i, film, n, platser(i), smuts0, pop);
  // nästa visning: de som kom för sent och de som väntar får platser
  r.visning++; r.lage = 'in'; r.t = 0; r.tin = 0; r.res = 0; r.nasta = 0; r.kort = false;
  const sena = []; for(let a = 0; a < r.plats.length; a++) for(let b = 0; b < PLATSER; b++){ const g = r.plats[a][b]; if(g && g.lage !== 'ut' && g.lage !== 'sitter') sena.push(g); r.plats[a][b] = null; }
  for(const g of sena){ g.show = r.visning; r.plats[g.rad][g.plats] = g; r.res++; }
  r.film = valjFilm(i);
  for(const g of R.folk) if(g.sal === i && g.show === r.visning && g.rad < 0 && g.lage === 'vantar'){ const p = ledigPlats(i); if(!p) { g.show++; r.nasta++; continue; } g.rad = p[0]; g.plats = p[1]; r.plats[p[0]][p[1]] = g; r.res++; g.t = Math.random() * 1.5; g.lage = 'vantarGa'; }
  for(const g of R.folk) if(g.sal === i && g.show === r.visning && g.rad < 0 && g.lage !== 'vantar' && g.lage !== 'ut'){ r.res++; const p = ledigPlats(i); if(p){ g.rad = p[0]; g.plats = p[1]; r.plats[p[0]][p[1]] = g; } else { r.res--; g.show++; r.nasta++; } }
}
// m9: när spelaren kommer tillbaka spelar salongerna redan: publik på 60–100 % av platserna och en film som har hunnit olika långt
export function forfyll(){
  for(let i = 0; i < S.sal.length; i++){ const r = R.sal[i]; if(r.lage !== 'in' || sittande(i)) continue; const n = Math.round(platser(i) * (0.6 + Math.random() * 0.4));
    for(let k = 0; k < n; k++){ const p = ledigPlats(i); if(!p) break; const [x, y] = platsXY(i, p[0], p[1]), g = nyGast(x, y); g.sal = i; g.show = r.visning; g.rad = p[0]; g.plats = p[1]; g.lage = 'sitter'; g.dir = 1; r.plats[p[0]][p[1]] = g; r.res++; R.folk.push(g); }
    r.film = arPremiar() ? kvallensPremiar() : r.film || valjFilm(i); r.lage = 'film'; r.kort = false; r.ny = false; r.tin = 0; r.t = 3.5 + Math.random() * FILMTID * 0.45 + i * 1.3; r.reak = 0.5 + Math.random() * 2; }
}
export function stada(i, x, y){
  const s = S.sal[i]; if(!s.smuts && !s.dricks) return false; const rum = salRum(i);
  if(s.dricks) KROK.hand(x == null ? 'dricks' : 'stad'); tjana(s.dricks, x ?? 5.5, y ?? rum.y0 + 3); s.dricks = 0; s.smuts = 0; UT.glimt(i); UT.ljud('stad'); return true;
}

// ---------- ett steg i världen ----------
export function steg(dt){
  R.t += dt;
  // kvällens premiär kl. 18–21
  R.premT -= dt; if(R.premT <= 0){ R.premT = 5; R.premiar = arPremiar() && S.guide.klar; }
  const fart = gangfart(), LR = lobbyRader();
  // nya gäster: så många som det finns biljetter att sälja
  R.spawn -= dt;
  if(R.spawn <= 0){
    let behov = 0; for(let i = 0; i < S.sal.length; i++) behov += platser(i) - R.sal[i].res + platser(i) - R.sal[i].nasta;
    let iKo = 0, ute = 0; for(const g of R.folk){ if(g.ko) iKo++; if(g.lage !== 'sitter') ute++; }
    const tot = allaPlatser();
    if(iKo < Math.min(behov, 6 + R.koer.size * 4 + (R.premiar ? 6 : 0)) && ute < FOLKTAK + 12 * (S.sal.length - 1) && slappIn(false)) R.spawn = Math.max(0.2, Math.min(2.6, 30 / tot)) / (R.premiar ? 1.6 : 1) * (0.7 + Math.random() * 0.6);
    else R.spawn = 0.4;
  }
  // kassörskan
  const takt = PERSONAL.kassa.takt[pers('kassa')];
  for(const q of R.koer.values()){ if(q.skak > 0) q.skak -= dt; if(!takt) continue; q.acc = Math.min(1.5, q.acc + takt * dt); while(q.acc >= 1){ if(saljBiljett(q, false) === 'ok') q.acc -= 1; else break; } }
  // diskarna
  for(const [u, k] of R.disk){ k.pop = Math.max(0, k.pop - dt); if(!k.q.length){ k.t = 0; continue; } k.t += dt;
    if(k.t >= 0.9){ k.t = 0; const g = k.q.shift(), s = S.saker.find(a => a.u === u); k.q.forEach((f, j) => { f.vag = [[f.x, f.y0 + j * 0.5]]; }); if(s){ tjana(diskPris(s), s.x + SAKER[s.id].w / 2, s.y - 0.55, true, 'd' + u); KROK.hand(s.id); k.pop = 0.6; if(s.id === 'popcorn' || s.id === 'guldpop'){ g.bar = 1; UT.ljud('popcorn'); } else UT.ljud('mynt'); } g.vill.shift(); vidare(g); } }
  // publiken
  for(let n = R.folk.length - 1; n >= 0; n--){ const g = R.folk[n];
    if(g.hopp > 0) g.hopp = Math.max(0, g.hopp - dt * 3); if(g.jubel > 0) g.jubel -= dt;
    if(g.bort){ if(g.sal >= 0 && g.rad >= 0) R.sal[g.sal].plats[g.rad][g.plats] = null; R.folk.splice(n, 1); continue; }
    switch(g.lage){
      case 'in': ga(g, dt, fart); if(!g.vag.length) g.dir = 1; break;
      case 'tilldisk': if(ga(g, dt, fart)){ g.dir = 1; const k = R.disk.get(g.vill[0]); if(k){ g.y0 = g.y; if(k.q.length) g.vag = [[g.x, g.y + k.q.length * 0.5]]; k.q.push(g); g.lage = 'viddisk'; } else { g.vill.shift(); vidare(g); } } break;
      case 'viddisk': if(g.vag.length && ga(g, dt, fart)) g.dir = 1; break;
      case 'vantar': if(g.ute) break; if(ga(g, dt, fart)){ if(g.utat) g.ute = true; else if(g.sits) g.dir = g.sdir; else { g.t += dt; if(g.t > 3){ g.t = 0; g.dir = Math.random() * 4 | 0; } } } break;
      case 'vantarGa': g.t -= dt; if(g.t <= 0) gaTillPlats(g); break;
      case 'tillsal': if(ga(g, dt, fart)){ g.lage = 'sitter'; g.dir = 1; const r = R.sal[g.sal]; if(r.tin === 0) r.tin = 0.01;
        // sista platsen fylls: skylten «Fullsatt!» tänds och publiken applåderar (en gång per visning)
        if(r.fullV !== r.visning && sittande(g.sal) >= platser(g.sal)){ r.fullV = r.visning; r.fullT = R.t; for(const rad of r.plats) for(const a of rad) if(a && a.lage === 'sitter') a.jubel = 0.8 + Math.random() * 0.9; UT.fullsatt(g.sal); } } break;
      case 'ut': if(g.t > 0){ g.t -= dt; break; } if(ga(g, dt, fart * 1.15)) R.folk.splice(n, 1); break;
    }
  }
  let uteN = 0; for(const g of R.folk) if(g.ute) uteN++; R.uteN = uteN;
  // salongerna
  for(let i = 0; i < S.sal.length; i++){ const r = R.sal[i], cap = platser(i); r.t += dt; r.ruta += dt;
    if(r.lage === 'in'){ const n = sittande(i); if(r.tin > 0) r.tin += dt;
      if(S.guide.klar && n > 0 && (n >= cap || r.tin >= INSLAPP / (1 + PERSONAL.maskin.fler[pers('maskin')] / 100))) startaFilm(i, false); }
    else { r.reak -= dt; if(r.reak <= 0 && r.t > 3.2){ r.reak = 3 + Math.random() * 3; reaktion(i); }
      if(r.t >= filmTid(i)) slutaFilm(i); }
  }
  // städaren
  const st = PERSONAL.stad.tid[pers('stad')];
  if(st){ if(!R.stadare) R.stadare = { x: KORR + 0.5, y: 1.5, dir: 0, gt: 0, vag: [], mal: -1, t: 0, lage: 'vila' };
    const a = R.stadare;
    if(a.lage === 'vila'){ let m = -1; for(let i = 0; i < S.sal.length; i++) if(S.sal[i].smuts && R.sal[i].lage === 'in') { m = i; break; } if(m < 0) for(let i = 0; i < S.sal.length; i++) if(S.sal[i].smuts){ m = i; break; }
      if(m >= 0){ a.mal = m; const ya = salRum(m).y0 + 5.5; a.vag = [[KORR + 0.5, ya], [5.5 + Math.random() * 2, ya - 0.3]]; a.lage = 'gar'; }
      else if(Math.hypot(a.x - KORR - 0.5, a.y - 1.5) > 0.1 && !a.vag.length) a.vag = [[KORR + 0.5, a.y], [KORR + 0.5, 1.5]];
      ga(a, dt, fart); }
    else if(a.lage === 'gar'){ if(ga(a, dt, fart * 1.2)){ a.lage = 'stadar'; a.t = st; } }
    else { a.t -= dt; a.gt += dt * 8; if(a.t <= 0){ stada(a.mal, a.x, a.y - 1); a.lage = 'vila'; } }
  }
  // rummen som tjänar själva
  for(const typ of S.rum){ const d = RUM[typ]; if(!d || !d.ink) continue; const per = d.ink * NIVAMULT[S.niva] * (turbo() ? 2 : 1); R.pott[typ] = (R.pott[typ] || 0) + per * dt;
    if(R.pott[typ] >= per * 20){ const rum = R.rum.find(r => r.typ === typ); tjana(R.pott[typ], 3 + Math.random() * 5, rum.y0 + 2, true); R.pott[typ] = 0; } }
  delKoll(); KROK.steg(dt);
  // intäkten per sekund (för kassaskåpet)
  R.inkT += dt; if(R.inkT >= 10){ const takt = R.inkAcc / R.inkT; S.ips = S.ips ? S.ips * 0.75 + takt * 0.25 : takt;
    const taktB = R.inkAccB / R.inkT; S.ipsB = S.ipsB != null ? S.ipsB * 0.75 + taktB * 0.25 : taktB; R.inkAcc = 0; R.inkAccB = 0; R.inkT = 0; }   // p2: biljetternas del av intäkten
}
function reaktion(i){
  const r = R.sal[i], gen = GENRER.find(g => g.id === r.film.genre) || { ljud: 'jubel', prat: 'st' }; let n = 0;
  for(const rad of r.plats) for(const g of rad) if(g && g.lage === 'sitter'){ if(gen.prat === 'ut') g.hopp = 1; else g.jubel = 0.9; if(Math.random() < 0.3 && n < 4){ n++; UT.prat(g, gen.prat); } }
  if(n || sittande(i)) UT.ljud(gen.ljud);
}

// ---------- bygga, köpa, anställa ----------
// varje funktion svarar { ok } eller { ok:false, saknas: mynt som fattas } eller { ok:false, las: nivå }
const nej = (pris) => ({ ok: false, saknas: Math.ceil(pris - S.mynt), pris });
export function kopRad(i){ const s = S.sal[i]; if(s.rader >= MAXRADER) return { ok: false }; const pris = radPris(i, s.rader); if(!betala(pris)) return nej(pris); s.rader++; layout(); R.sal[i].radT = R.t; R.sal[i].radNy = s.rader - 1; const rum = salRum(i); UT.damm(5.5, rum.y0 + s.rader + 0.5, 6); return { ok: true }; }
export function kopDuk(i){ const s = S.sal[i]; if(s.duk >= MAXDUK) return { ok: false }; const pris = dukPris(i, s.duk); if(!betala(pris)) return nej(pris); s.duk++; UT.damm(5.5, salRum(i).y0 - 0.5, 6); return { ok: true }; }
export const nastaSalong = () => S.sal.length < SAL_NIVA.length ? { i: S.sal.length, niva: SAL_NIVA[S.sal.length], pris: SAL_PRIS[S.sal.length] } : null;
export function kopSalong(){ const n = nastaSalong(); if(!n) return { ok: false }; if(S.niva < n.niva) return { ok: false, las: n.niva }; if(!betala(n.pris)) return nej(n.pris);
  S.sal.push({ rader: 2, duk: 0, smuts: 0, dricks: 0 }); S.rum.push('sal'); layout(); R.sal[n.i].nyT = R.t; const rum = salRum(n.i); UT.damm(5.5, rum.y0 + 2.5, 10); premiarPublik(n.i); return { ok: true, rum }; }
export const harRum = (typ) => typ === 'vanthall' ? !!S.vanthall : S.rum.includes(typ);
export function kopRum(typ){ const d = RUM[typ]; if(harRum(typ)) return { ok: false }; if(S.niva < d.niva) return { ok: false, las: d.niva }; if(!betala(d.pris)) return nej(d.pris);
  if(typ === 'vanthall'){ S.vanthall = 1; for(const g of R.folk) if(g.y > 5.9 && g.lage === 'in'){ g.y += 2; g.vag = g.vag.map(([x, y]) => [x, y > 5.9 ? y + 2 : y]); } layout(); UT.damm(5.5, 7, 10); return { ok: true, rum: R.rum[0] }; }
  S.rum.push(typ); layout(); const rum = R.rum.find(r => r.typ === typ); UT.damm(5.5, rum.y0 + 2.5, 10); return { ok: true, rum }; }
export function sakKostar(id){ const d = SAKER[id]; if((S.lager[id] | 0) > 0) return { gratis: true, pris: 0 }; if(d.bilj) return { bilj: d.bilj, pris: 0 }; return { pris: sakPris(id, antal(id)) }; }
export const sakMax = (id) => { const d = SAKER[id]; return d.kop ? (S.lager[id] | 0) + antal(id) : d.typ === 'disk' ? d.max(S.niva) : MAXDEKOR; };
export function stallSak(id, x, y){
  const d = SAKER[id], k = sakKostar(id); if(!kanStalla(id, x, y)) return { ok: false, plats: true };
  if(d.kop && !k.gratis) return { ok: false };
  if(k.gratis) S.lager[id]--; else if(k.bilj){ if(S.bilj < k.bilj) return { ok: false, bilj: k.bilj - S.bilj }; S.bilj -= k.bilj; } else { if(S.niva < d.niva) return { ok: false, las: d.niva }; if(antal(id) >= sakMax(id)) return { ok: false }; if(!betala(k.pris)) return nej(k.pris); }
  const s = { u: S.nid++, id, x, y, n: 1 }; S.saker.push(s); layout(); UT.damm(x + d.w / 2, y + d.h - 0.2, 5); return { ok: true, s };
}
export function flyttaSak(u, x, y){ const s = S.saker.find(a => a.u === u); if(!s || !kanStalla(s.id, x, y, u)) return false; s.x = x; s.y = y; layout(); UT.damm(x + SAKER[s.id].w / 2, y + SAKER[s.id].h - 0.2, 4); return true; }
export function tillLager(u){ const s = S.saker.find(a => a.u === u); if(!s || SAKER[s.id].typ === 'disk') return false; S.saker = S.saker.filter(a => a.u !== u); S.lager[s.id] = (S.lager[s.id] | 0) + 1; layout(); return true; }
export const uppPris = (s) => s.id === 'kassa' ? kassaUppPris(s.n) : diskUppPris(s.id, s.n);
export function uppSak(u){ const s = S.saker.find(a => a.u === u); if(!s || s.n >= MAXDISK || SAKER[s.id].typ !== 'disk') return { ok: false }; const pris = uppPris(s); if(!betala(pris)) return nej(pris); s.n++; UT.damm(s.x + SAKER[s.id].w / 2, s.y + 0.6, 5); return { ok: true }; }
export function laga(u){ const s = S.saker.find(a => a.u === u); if(!s || !s.trasig) return false; delete s.trasig; UT.damm(s.x + 0.5, s.y + 0.4, 6); UT.ljud('bygg'); return true; }
export const anstPris = (id) => S.gratisAnst > 0 ? 0 : personalPris(id, pers(id));
export function anstall(id){ const d = PERSONAL[id], n = pers(id); if(n >= d.max) return { ok: false }; if(S.niva < d.niva) return { ok: false, las: d.niva }; const pris = anstPris(id);
  if(pris === 0 && S.gratisAnst > 0) S.gratisAnst--; else if(!betala(pris)) return nej(pris); S.personal[id] = n + 1; return { ok: true }; }

// ---------- köpen i App Store: vad varje köp ger ----------
export function geKop(k){
  const lager = (id, n = 1) => { S.lager[id] = (S.lager[id] | 0) + n; };
  const roda = () => { if(S.kop.rodamattan || S.kop._roda) return; S.kop._roda = 1; for(const id of ['rodmatta', 'guldrep', 'stralkastare', 'fotovagg']) lager(id); };
  const valv = () => { if(S.kop._valv) return; S.kop._valv = 1; S.mynt += Math.round(ipsKop() * 3600 * 48);   // två dygns intäkt = ungefär vad en nivå kostar
    S.gratisAnst++; for(const [id, d] of Object.entries(SAKER)) if(d.typ === 'dekor' && d.pris > 0 && d.niva <= 4) lager(id); };
  switch(k){
    case 'popcorn': S.bilj += 40; break;
    case 'startpaket': if(S.kop.startpaket) return false; S.mynt += 15000; S.bilj += 50; lager('guldpop'); S.affischer[FORSTA.id] = 1; break;
    case 'biljettsack': S.mynt += Math.round(ipsKop() * 7200); break;
    case 'rodamattan': roda(); break;
    case 'dubbelkassa': break;
    case 'valv': valv(); break;
    case 'premiar': if(S.kop.premiar) return false; roda(); valv(); S.bilj += 500; break;
    case 'festivalpass': break;   // p7: passtegen på varje festival (festival.js)
    default: return false;
  }
  if(k !== 'popcorn' && k !== 'biljettsack') S.kop[k] = 1;
  spara(); return true;
}
export const sackMynt = () => Math.round(ipsKop() * 7200);

// ---------- dagens gåva ----------
export const gavaKlar = () => S.dag.senast !== idag();
export function dagensKort(nr = S.dag.kort % 7){ const k = DAGKORT[nr], bonus = 1; return { mynt: k.mynt ? Math.round(ipsKop() * 60 * k.mynt * bonus / 10) * 10 : 0, bilj: k.bilj || 0 }; }
export const svitBonus = (svit = S.dag.svit) => Math.min(100, Math.max(0, svit - 1) * 10);
export function taGava(){
  if(!gavaKlar()) return null;
  S.dag.svit++;   // gåvorna räknas, inte dagarna i rad: en missad dag kostar ingenting
  const k = dagensKort(); k.mynt = Math.round(k.mynt * (1 + svitBonus() / 100));
  S.dag.senast = idag(); S.dag.kort++; S.mynt += k.mynt; S.bilj += k.bilj; spara(); return k;
}
// kassaskåpet: vad biografen tjänat medan spelaren var borta. Skåpet rymmer lika mycket som spelaren har tjänat genom att spela sedan det
// senast tömdes (S.spelat), dubbelt med Dubbel biljettkassa, och blir fullt på fyra timmar. Det som inte hann in ligger kvar till nästa gång.
// extra = vad Dubbel biljettkassa hade lagt till: biljettintäkten en gång till och ett dubbelt så stort skåp (p2)
const skapGanger = () => kopt('dubbelkassa') ? 2 : 1;
const skapSumma = (sek) => S.skapGammalt ? Math.round(S.ips * Math.min(sek, kassaTim() * 3600) * BORTA_ANDEL)
  : Math.round(Math.min(S.ips * Math.min(sek, KASSASKAP_TIM * 3600) * BORTA_ANDEL, S.skapForst ? Infinity : S.spelat * skapGanger() * Math.min(1, sek / SKAP_FULLT)));
export const skapFullt = () => { const sek = S.skapGammalt || S.skapForst ? kassaTim() * 3600 : SKAP_FULLT; return { sek, mynt: skapSumma(sek) }; };
export function bortaMynt(){ const sek = (Date.now() - (S.sist || Date.now())) / 1000; if(sek < 90 || !S.guide.klar || !S.ips) return null;
  const mynt = skapSumma(sek), ipsB = Math.min(S.ips, S.ipsB ?? S.ips * 0.6);
  const extra = kopt('dubbelkassa') ? 0 : Math.max(0, Math.round(mynt * (1 + 2 * ipsB / S.ips)));
  return { sek, full: sek >= skapFullt().sek, mynt, extra, gammalt: !!(S.skapGammalt || S.skapForst) }; }
// skåpet visas: det som ligger i det räknas av från det spelaren har spelat ihop
export function tomSkap(b){ if(!b) return b; if(!S.skapGammalt) S.spelat = S.skapForst ? 0 : Math.max(0, S.spelat - b.mynt / skapGanger()); S.skapForst = 0; return b; }

// ---------- provspelaren (tools/sim.cjs): trycker i kassan, städar och köper det billigaste som går ----------
export function bot(o = {}){
  if(o.tryck){ for(const q of R.koer.values()) for(let n = 0; n < (o.tryckAntal || 9); n++) if(saljBiljett(q, true) !== 'ok') break; for(let i = 0; i < S.sal.length; i++) if(S.sal[i].smuts) stada(i); }
  for(const s of S.saker) if(s.trasig) laga(s.u);
  for(let varv = 0; varv < 4; varv++){
    const val = [];
    for(let i = 0; i < S.sal.length; i++){ if(S.sal[i].rader < MAXRADER) val.push([radPris(i, S.sal[i].rader), () => kopRad(i)]); if(S.sal[i].duk < MAXDUK) val.push([dukPris(i, S.sal[i].duk) * 1.2, () => kopDuk(i)]); }
    const ns = nastaSalong(); if(ns && S.niva >= ns.niva) val.push([ns.pris * 0.6, () => kopSalong()]);
    for(const [typ, d] of Object.entries(RUM)) if(!harRum(typ) && S.niva >= d.niva) val.push([d.pris, () => kopRum(typ)]);
    for(const [id, d] of Object.entries(PERSONAL)) if(S.niva >= d.niva && pers(id) < d.max) val.push([anstPris(id), () => anstall(id)]);
    for(const [id, d] of Object.entries(SAKER)){ if(d.kop || d.bilj || S.niva < d.niva) continue; if(antal(id) < (d.typ === 'disk' ? d.max(S.niva) : 2)){ const p = forstaPlats(id); if(p) val.push([sakPris(id, antal(id)) * (d.typ === 'dekor' ? 3 : 1), () => stallSak(id, p[0], p[1])]); } }
    for(const s of S.saker) if(SAKER[s.id].typ === 'disk' && s.n < MAXDISK) val.push([uppPris(s), () => uppSak(s.u)]);
    KROK.bot(val);
    val.sort((a, b) => a[0] - b[0]);
    if(!val.length || val[0][0] > S.mynt || !val[0][1]().ok) break;
  }
}
layout();
