// Idle Cinema – alla rutor som öppnas ovanpå biografen: Bygg, Film, Folk, Butik, pausmenyn, dagens gåva, vägen till
// Premiärpalatset, kassaskåpet och belöningarna. Varje ruta är { h, titel, rita } och ritas i sammetsramen (ui.js).
// spel.js sköter kön, in- och uttoningen och trycken.
import { L, LANG, LANGS, langName, setLang } from './i18n.js';
import { installning, harMusik, satt as sattLjud } from './ljud.js';
import { VERSION } from './config.js';
import * as G from './grafik.js';
import * as D from './data.js';
import * as VA from './varld.js';
import { R } from './varld.js';
import * as PL from './plattform.js';
import { g, V, C, r2, fmt, text, textIk, textBredd, stycke, rader, rekt, rit, ik, ikL, biljett, papper, skylt, stapel, prick, knapp, yta, UI, A, X, nedtryckt } from './ui.js';
import * as IN from './innehall.js';

const S = () => VA.S;
const nivaNamn = (n) => L(['Level {0}', 'Nivå {0}'], n + 1) + ' · ' + L(D.NIVAER[n].namn);
const kvarTill = (n) => Math.max(0, D.NIVAER[n].stj - S().stj);
export const tidLang = (sek) => { const h = Math.floor(sek / 3600), m = Math.floor(sek % 3600 / 60); return h > 0 ? L(['{0} h {1} min', '{0} h {1} min'], h, m) : L(['{0} min', '{0} min'], Math.max(1, m)); };

// en lista som går att dra i. Tonas ut nertill och säger hur många rader som är kvar.
function lista(m, x, y, w, h, radH, n, ritaRad){
  m.scrollMax = Math.max(0, n * radH - h); m.scroll = Math.max(0, Math.min(m.scrollMax, m.scroll || 0)); const sc = r2(m.scroll);
  g.save(); g.beginPath(); g.rect(x - 2, y, w + 4, h); g.clip(); UI.klipp = { x, y, w, h };
  for(let i = Math.max(0, Math.floor(sc / radH)); i < n && i * radH - sc < h; i++) ritaRad(i, x, y + i * radH - sc, w);
  g.restore(); UI.klipp = null; X.scrollRuta = { x, y, w, h };
  const kvar = Math.ceil((m.scrollMax - sc) / radH - 0.2);
  if(kvar > 0){ rekt(x - 2, y + h - 26, w + 4, 26, 'rgba(106,42,36,.92)'); rekt(x - 2, y + h - 28, w + 4, 2, 'rgba(106,42,36,.5)'); g.save(); g.translate(0, (y + h - 20) * 2 + 14); g.scale(1, -1); rit(G.ikonLiten('pil'), x + w / 2 - 58, y + h - 22); g.restore(); text(L(['{0} more', '{0} till'], kvar), x + w / 2 - 34, y + h - 12, { size: 12, bold: true, farg: C.gradde }); }
}
// en rad: ikon eller bild, namn, en eller två rader text och en knapp till höger
function rad(x, y, w, o){
  const h = o.h || 60, knW = o.kn ? (o.knW || 108) : 0; papper(x, y, w, h - 4, { las: o.las, vald: o.vald });
  if(o.bild) rit(o.bild, x + 8 + (o.bildX || 0), y + r2((h - 4 - o.bild.height * 2) / 2)); else if(o.ik) ik(o.ik, x + 8, y + r2((h - 4) / 2) - 14);
  const tx = x + (o.tx || 44), tw = w - (o.tx || 44) - knW - 12;
  text(o.namn, tx, y + 15, { size: 14, bold: true, max: tw, farg: o.las ? '#6c5c4c' : C.text });
  if(o.text) stycke(o.text, tx, y + 31, tw, { size: 11, farg: o.las ? '#7c6c5c' : C.text2, ...(h >= 72 ? { maxRader: 3, lh: 12 } : { maxRader: 2, lh: 13 }) });   // K4: en högre rad får tre rader text i stället för att texten rinner ut
  if(o.marke){ const mw = Math.min(110, textBredd(o.marke, 10, true) + 12); rekt(x + w - mw - 8, y - 4, mw, 14, C.mork); rekt(x + w - mw - 6, y - 2, mw - 4, 10, C.rod); text(o.marke, x + w - mw / 2 - 8, y + 3, { size: 10, bold: true, farg: C.vit, align: 'center', max: mw - 6 }); }
  if(o.kn) knapp(o.kn.id, x + w - knW - 6, y + r2((h - 4 - 44) / 2), knW, 44, o.kn.etikett, o.kn.fn, { farg: o.kn.farg || 'guld', ik: o.kn.ik, size: 13 });
  else if(o.hoger) text(o.hoger, x + w - 10, y + (h - 4) / 2, { size: 12, bold: true, align: 'right', farg: C.text2 });
}
// knappen för något som kostar mynt: grå om pengarna inte räcker, och då säger ett tryck vad som fattas
const prisKnapp = (id, pris, kop, efter) => ({ id, etikett: pris === 0 ? L(['Free', 'Gratis']) : fmt(pris), ik: pris === 0 ? null : 'mynt', farg: VA.har(pris) ? 'guld' : 'gra', fn: () => { const r = kop();
  if(r.ok){ A.ljud('kop'); A.spara(); efter?.(r); } else if(r.saknas) A.saknas(r, id); else if(r.las != null) A.toast(L(['Opens at level {0}', 'Öppnas på nivå {0}'], r.las + 1)); else A.nejSkak(); } });
const lasText = (n) => L(['Opens at level {0} · stars left: {1}', 'Öppnas på nivå {0} · stjärnor kvar: {1}'], n + 1, fmt(kvarTill(n)));
function flikar(m, x, y, w, lst){ const bw = r2((w - (lst.length - 1) * 6) / lst.length); lst.forEach(([id, namn, ikon, pr], i) => { const vald = m.flik === id, bx = x + i * (bw + 6);
  knapp('tab-' + id, bx, y, bw, 44, namn, () => { m.flik = id; m.scroll = 0; m.bytt?.(id); }, { farg: vald ? 'guld' : 'mork', ik: ikon, size: 13 }); if(pr) prick(bx + bw - 12, y - 4); }); }

// ---------- Bygg ----------
function byggRader(flik){
  const s = S(), ut = [], guide = !s.guide.klar;
  if(flik === 'rum'){
    for(let i = 0; i < s.sal.length; i++){ const ss = s.sal[i], namn = L(['Screen {0}', 'Salong {0}'], i + 1);
      if(ss.rader < D.MAXRADER) ut.push({ pris: D.radPris(i, ss.rader), ik: 'stol', namn: namn + ': ' + L(['seat row {0}', 'stolsrad {0}'], ss.rader + 1), text: L(['+6 seats. More guests at every showing.', '+6 platser. Fler i publiken på varje visning.']), id: 'kop-rad-' + i, kop: () => VA.kopRad(i), efter: () => { if(guide){ A.stang(); A.visaRum(VA.salRum(i)); } } });
      if(ss.duk < D.MAXDUK) ut.push({ pris: D.dukPris(i, ss.duk), ik: 'duk', namn: namn + ': ' + L(D.DUKNAMN[ss.duk + 1]), text: L(['Tickets ×{0} and more stars.', 'Biljetterna ×{0} och fler stjärnor.'], (D.DUKMULT[ss.duk + 1] / D.DUKMULT[ss.duk]).toFixed(1).replace('.', LANG === 'en' ? '.' : ',')), id: 'kop-duk-' + i, kop: () => VA.kopDuk(i) });
      IN.byggRader(i, ut); }   // s2: salongens nästa uppgradering
    const ns = VA.nastaSalong(); if(ns) ut.push({ pris: ns.pris, las: s.niva < ns.niva ? ns.niva : null, ik: 'rum', namn: L(['Screen {0}', 'Salong {0}'], ns.i + 1), text: L(['A new screen room with 12 seats.', 'En ny salong med 12 platser.']), id: 'kop-sal', ny: 2, kop: () => VA.kopSalong(), efter: (r) => { A.hStat('salong_byggd', { plats: 's' + (ns.i + 1), niva: s.niva + 1, pris: ns.pris }); A.avtack(r.rum); } });   // p1
    for(const [typ, d] of Object.entries(D.RUM)) if(!VA.harRum(typ)) ut.push({ pris: d.pris, las: s.niva < d.niva ? d.niva : null, ik: d.ikon, namn: L(d.namn), text: L(d.text), id: 'kop-rum-' + typ, ny: 2, kop: () => VA.kopRum(typ), efter: (r) => { A.hStat('rum_byggt', { plats: typ, niva: s.niva + 1, pris: d.pris }); A.avtack(r.rum); } });   // p1
  } else if(flik === 'disk'){
    for(const [id, d] of Object.entries(D.SAKER)){ if(d.typ !== 'disk') continue; const egna = s.saker.filter(a => a.id === id);
      for(const a of egna){ if(a.trasig){ ut.push({ pris: -1, ik: d.ikon, namn: L(d.namn), text: L(['Broken. Tap it in the lobby to fix it.', 'Trasig. Tryck på den i lobbyn så lagas den.']) }); continue; }
        if(a.n < D.MAXDISK) ut.push({ pris: VA.uppPris(a), ik: 'uppgr', namn: L(d.namn) + ' · ' + L(['level {0}', 'nivå {0}'], a.n + 1), text: id === 'kassa' ? L(['A finer box office: +{0} % per ticket.', 'En finare kassa: +{0} % per biljett.'], Math.round((D.KASSAMULT[a.n + 1] / D.KASSAMULT[a.n] - 1) * 100)) : L(['Sells for {0} coins instead of {1}.', 'Säljer för {0} mynt i stället för {1}.'], fmt(VA.diskPris({ ...a, n: a.n + 1 })), fmt(VA.diskPris(a))), id: 'upp-' + a.u, kop: () => VA.uppSak(a.u) }); }
      const k = VA.sakKostar(id);
      if(d.kop){ if(k.gratis) ut.push({ pris: 0, ik: d.ikon, namn: L(d.namn), text: L(d.text), id: 'ny-' + id, stall: id }); continue; }
      if(s.niva < d.niva) ut.push({ pris: d.pris, las: d.niva, ik: d.ikon, namn: L(d.namn), text: L(d.text) });
      else if(egna.length < d.max(s.niva)) ut.push({ pris: k.pris, ik: d.ikon, namn: L(d.namn), text: L(d.text), id: 'ny-' + id, stall: id, ny: 1 });
    }
  } else {
    for(const [id, d] of Object.entries(D.SAKER)){ if(d.typ !== 'dekor') continue; const k = VA.sakKostar(id), n = VA.antal(id), txt = L(['+{0} charm · {1}/{2}', '+{0} trivsel · {1}/{2}'], d.triv, n, d.kop ? Math.max(1, VA.sakMax(id)) : D.MAXDEKOR);
      if(d.kop && !k.gratis) continue;
      if(k.gratis) ut.push({ pris: 0, ik: d.ikon, bild: sakBild(id), namn: L(d.namn), text: L(['In storage: {0}', 'I förrådet: {0}'], s.lager[id]) + ' · ' + txt, id: 'ny-' + id, stall: id, forst: 1 });
      else if(!k.bilj && s.niva < d.niva) ut.push({ pris: d.pris, las: d.niva, ik: d.ikon, bild: sakBild(id), namn: L(d.namn), text: txt });
      else if(n < D.MAXDEKOR) ut.push({ pris: k.pris, bilj: k.bilj, ik: d.ikon, bild: sakBild(id), namn: L(d.namn), text: txt, id: 'ny-' + id, stall: id });
    }
  }
  // u5: förrådet först, sedan det spelaren har råd med (mynt eller guldbiljetter), sedan det öppna och sist det låsta
  const kan = (r) => r.las == null && (r.bilj ? s.bilj >= r.bilj : VA.har(r.pris)) ? 1 : 0;
  return ut.sort((a, b) => (b.forst | 0) - (a.forst | 0) || (a.las != null) - (b.las != null) || kan(b) - kan(a) || (a.las ?? 0) - (b.las ?? 0) || a.pris - b.pris);
}
// u5: en tom lista säger att allt är byggt och visar vägen vidare (nästa nivå och personalen)
function tomLista(flik){
  const s = S(), nv = D.NIVAER[s.niva + 1], ut = [{ klart: flik }];
  if(nv) ut.push({ vag: 'mal', namn: L(nv.oppnar), text: lasText(s.niva + 1) });
  if(Object.entries(D.PERSONAL).some(([id, d]) => s.niva >= d.niva && VA.pers(id) < d.max)) ut.push({ vag: 'folk' });
  return ut;
}
// ---------- vad går att bygga nu? (målradens «Nästa», nivårutan, kassaskåpet och butikens «räcker till») ----------
// allt upplåst som kostar mynt, utom dekor: nya rum först (ny: 2), sedan nya diskar och ny personal (1), sist uppgraderingarna
export function byggVal(){
  const s = S(), ut = [];
  for(const flik of ['rum', 'disk']) for(const r of byggRader(flik)){ if(r.las != null || !(r.pris > 0) || !(r.kop || r.stall)) continue; ut.push({ namn: r.namn, pris: r.pris, ruta: 'bygg', flik, ny: r.ny | 0 }); }
  for(const [id, d] of Object.entries(D.PERSONAL)){ const n = VA.pers(id), pris = VA.anstPris(id); if(s.niva < d.niva || n >= d.max || !(pris > 0)) continue; ut.push({ namn: L(d.namn), pris, ruta: 'folk', ny: n ? 0 : 1, pers: 1 }); }
  return ut.sort((a, b) => b.ny - a.ny || a.pris - b.pris);
}
// nästa steg: det finaste nya som pengarna räcker till, annars det billigaste att spara till ({ rad: false })
export function nastaSteg(){
  const l = byggVal(); if(!l.length) return null;
  const rad = l.find(a => VA.har(a.pris)); if(rad) return { ...rad, rad: true };
  return { ...l.reduce((a, b) => b.pris < a.pris ? b : a), rad: false };
}
// nyheterna på en nivå med pris och väg dit (det som redan är byggt eller inte kostar något får bara sitt namn)
function nivaNytt(niva){
  const s = S(); return D.NIVAER[niva].ger.map((a, i) => { const k = D.NIVANY[niva][i], o = { namn: L(a) }; if(!k || k === '-') return o; const [t, id] = k.split(':');
    if(t === 'film') return { ...o, info: L(['Coming to your screens', 'Kommer i salongerna']) };
    if(t === 'sal'){ const ns = VA.nastaSalong(); return ns && s.niva >= ns.niva ? { ...o, pris: ns.pris, ruta: 'bygg', flik: 'rum' } : o; }
    if(t === 'rum') return !VA.harRum(id) && s.niva >= D.RUM[id].niva ? { ...o, pris: D.RUM[id].pris, ruta: 'bygg', flik: 'rum' } : o;
    if(t === 'sak'){ const d = D.SAKER[id]; return s.niva >= d.niva && VA.antal(id) < VA.sakMax(id) ? { ...o, pris: VA.sakKostar(id).pris, ruta: 'bygg', flik: d.typ === 'disk' ? 'disk' : 'dekor' } : o; }
    const d = D.PERSONAL[id]; return s.niva >= d.niva && VA.pers(id) < d.max ? { ...o, pris: VA.anstPris(id), ruta: 'folk' } : o; });
}
// pricken på Bygg: bara när något under Bygg går att köpa
export const kanBygga = () => byggVal().some(a => a.ruta === 'bygg' && VA.har(a.pris));
export const oppnaSteg = (v) => A.oppna(v.ruta, v.ruta === 'bygg' ? { flik: v.flik } : {});
const sakBild = (id) => { const d = D.SAKER[id], b = G.sak(id, d.w, d.h, 1, 0).c; return b.height <= 24 && b.width <= 20 ? b : null; };
function byggRad(r, x, y, w){
  if(r.klart){ rad(x, y, w, { h: 64, ik: 'bock', namn: L(['Everything here is built', 'Allt här är byggt']), text: r.klart === 'disk' ? L(['Every counter is at its highest level.', 'Varje disk är på högsta nivån.']) : r.klart === 'rum' ? L(['Every room is built and fully upgraded.', 'Alla rum är byggda och fullt utbyggda.']) : '' }); return; }
  if(r.vag === 'mal'){ rad(x, y, w, { h: 64, las: true, ik: 'las', namn: r.namn, text: r.text }); yta('las-' + r.namn, x, y, w, 60, () => A.oppna('mal')); return; }
  if(r.vag === 'folk'){ rad(x, y, w, { h: 64, ik: 'folk', namn: L(['Staff', 'Folk']), text: L(['The staff works faster with every level.', 'Personalen blir snabbare för varje nivå.']), kn: { id: 'tillFolk', etikett: L(['Go to', 'Gå till']), farg: 'petrol', fn: () => A.oppna('folk') } }); return; }
  if(r.las != null){ rad(x, y, w, { h: 64, las: true, ik: 'las', namn: r.namn, text: lasText(r.las) }); yta('las-' + r.namn, x, y, w, 60, () => A.oppna('mal')); return; }   // K11: det låsta leder till vägen dit
  let kn = null;
  if(r.stall){ const bil = r.bilj; kn = bil ? { id: r.id, etikett: String(bil), ik: 'biljett', farg: S().bilj >= bil ? 'petrol' : 'gra', fn: () => { if(S().bilj < bil){ window.balans8?.valutaSlut(); A.toast(L(['Golden tickets missing: {0}.', 'Guldbiljetter som saknas: {0}.'], bil - S().bilj)); A.nejSkak(); } else A.placera(r.stall); } }
    : { id: r.id, etikett: r.pris === 0 ? L(['Place', 'Ställ ut']) : fmt(r.pris), ik: r.pris === 0 ? null : 'mynt', farg: r.pris === 0 ? 'gron' : VA.har(r.pris) ? 'guld' : 'gra', fn: () => { if(!VA.har(r.pris)) A.saknas({ saknas: Math.ceil(r.pris - S().mynt) }, r.id); else A.placera(r.stall); } }; }
  else if(r.kop) kn = prisKnapp(r.id, r.pris, r.kop, r.efter);
  rad(x, y, w, { h: 64, ik: r.ik, namn: r.namn, text: r.text, kn });
}

// ---------- Butiken ----------
const KOPIKON = { popcorn: 'biljett', startpaket: 'gava', biljettsack: 'mynt', rodamattan: 'premiar', dubbelkassa: 'kassa', valv: 'kassaskap', premiar: 'stjarna', festivalpass: 'premiar' };
KOPIKON.premiarkvall = 'klocka';   // p4: Premiärkväll (innehall.js)
function butikRader(){ const s = S(), l = [];
  if(A.erbjAktivt()) l.push('startpaket');
  // u3: erbjudandet först, sedan det populäraste, myntköpen med vad de räcker till, och allt-köpet sist
  l.push('dubbelkassa', 'biljettsack', 'rodamattan', 'popcorn'); if(s.niva >= 3 || VA.kopt('valv')) l.push('valv'); if(IN.visaPremKv()) l.push('premiarkvall'); if(s.guide.klar && !VA.kopt('festivalpass') && PL.laddad('festivalpass')) l.push('festivalpass'); l.push('premiar'); return l; }
// vad en summa mynt räcker till, i spelets egna saker: «Salong 2, Silverduk och mer» (tomt om inget går att bygga för den)
const rtMinne = new Map();
export function rackerTill(mynt){
  const nyckel = Math.round(mynt), m = rtMinne.get(nyckel); if(m && Math.abs(X.t - m.t) < 0.5) return m.v;
  let kvar = mynt, fler = 0; const namn = [];
  for(const a of byggVal()) if(a.pris <= kvar){ kvar -= a.pris; if(namn.length < 2) namn.push(a.namn); else fler++; }
  const v = !namn.length ? '' : fler ? L(['{0} and more', '{0} och mer'], namn.join(' · ')) : namn.join(' · ');   // inte komma: sifferfonten tar «2,» som ett tal
  if(rtMinne.size > 20) rtMinne.clear(); rtMinne.set(nyckel, { t: X.t, v }); return v;
}
// kassaskåpet: summan, vad den räcker till tillsammans med det spelaren redan har, och första steget att bygga för den
function skapInfo(m){ const n = m.mynt * (m.dubbel ? 2 : 1), tot = S().mynt + n; return { n, rt: rackerTill(tot), steg: byggVal().find(a => a.pris <= tot) || null }; }
const myntText = (mynt, annars) => { const rt = rackerTill(mynt); return rt ? L(['{0} coins: {1}.', '{0} mynt: {1}.'], fmt(mynt), rt) : annars; };
const kopText = (k) => k === 'premiarkvall' ? IN.radText() : k === 'biljettsack' ? myntText(VA.sackMynt(), L(['{0} coins: about two hours of income.', '{0} mynt: ungefär två timmars intäkter.'], fmt(VA.sackMynt()))) // p5: Premiärpaketet säger också vad dess mynt räcker till
  : k === 'startpaket' && rackerTill(15000) ? L(['15,000 coins: {0}. Plus 50 golden tickets, a golden popcorn machine and a poster.', '15 000 mynt: {0}. Dessutom 50 guldbiljetter, en guldpopcornmaskin och en affisch.'], rackerTill(15000)) : L(PL.PRODUKTER[k].text);
// raden blir högre när texten behöver tre rader (tyska och finska)
const butikRadH = (k, w) => k === 'premiar' || k === 'startpaket' || rader(kopText(k), w - 152, 11).length > 2 ? 72 : 64;
const agt = (k) => PL.PRODUKTER[k].once && (VA.kopt(k) || !!S().kop[k]);
function butikRad(k, x, y, w, h, plats){
  if(k === 'premiarkvall') return IN.butikRad(x, y, w, h, plats);   // p4: köpet sparas och startas när spelaren vill
  const p = PL.PRODUKTER[k], ager = agt(k); let marke = p.marke ? L(p.marke) : null;
  if(k === 'startpaket'){ const kvar = Math.max(1, Math.ceil((72 * 3600e3 - (Date.now() - S().erbj.start)) / 3600e3)); marke = L(['{0} h left', '{0} h kvar'], kvar); }
  rad(x, y, w, { h, ik: KOPIKON[k], namn: L(p.namn), text: kopText(k), marke, vald: k === 'premiar' || k === 'startpaket', knW: 96,
    kn: ager ? null : { id: 'kop-' + k, etikett: PL.prisText(k), farg: k === 'premiar' || k === 'startpaket' ? 'rod' : 'gron', fn: () => A.kop(k, plats) }, hoger: ager ? L(['Owned', 'Ägs']) : null });
  if(ager) ik('bock', x + w - 92, y + (h - 4) / 2 - 14);
}

// ---------- knappsatsen för kompiskoden ----------
function knappsats(m, x, y, w){
  const bw = r2((w - 12) / 3), tangenter = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'ok'];
  tangenter.forEach((t, i) => { const bx = x + (i % 3) * (bw + 6), by = y + Math.floor(i / 3) * 48;
    if(t === 'x') knapp('sif-x', bx, by, bw, 44, L(['Erase', 'Sudda']), () => { m.kod = (m.kod || '').slice(0, -1); }, { farg: 'gradde', size: 13 });
    else if(t === 'ok') knapp('sif-ok', bx, by, bw, 44, L(['Add', 'Lägg till']), async () => { if((m.kod || '').length !== 6){ A.nejSkak(); return; } const r = await PL.vanner.laggTill(m.kod);
      A.toast(r.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : r.fel === 'egen' ? L(['That is your own code.', 'Det där är din egen kod.']) : r.fel === 'nat' ? L(['No connection. Try again later.', 'Ingen kontakt. Försök igen senare.']) : r.fel === 'full' ? L(['Your friend list is full.', 'Din kompislista är full.']) : L(['No one has that code.', 'Ingen har den koden.'])); if(r.ok){ m.kod = ''; m.lista = PL.vanner.cachad(); } }, { farg: (m.kod || '').length === 6 ? 'gron' : 'gra', size: 13 });
    else knapp('sif-' + t, bx, by, bw, 44, t, () => { if((m.kod || '').length < 6) m.kod = (m.kod || '') + t; }, { farg: 'gradde', size: 18, tyst: false }); });
}

// s8: besok.js ritar och gör raden i kompislistan tryckbar (besök kompisens bio)
export const KROK = { kompisRad: null };
export const RUTOR = {
  bygg: { h: () => 660, titel: () => L(['Build', 'Bygg']), oppnad(m){ m.flik = m.flik || 'rum'; },
    rita(m, x, y, w, h){
      const s = S(), lager = Object.values(s.lager).some(n => n > 0);
      m.bytt = (id) => { if(id === 'dekor' && !s.erbj.roda && s.guide.klar && !VA.kopt('rodamattan') && A.farErbjuda('permanent')){ s.erbj.roda = Date.now(); A.oppnaOver('erbj', { k: 'rodamattan' }); } };   // m7: ovanpå Bygg, som ligger kvar på Dekor när erbjudandet stängs
      flikar(m, x, y, w, [['rum', L(['Rooms', 'Rum']), 'rum'], ['disk', L(['Counters', 'Diskar']), 'popcorn'], ['dekor', L(['Decor', 'Dekor']), 'dekor', lager]]);
      let ly = y + 52;
      if(m.flik === 'dekor'){ text(L(['Charm {0}/60: +{0} % stars from every guest', 'Trivsel {0}/60: +{0} % stjärnor från varje gäst'], VA.trivsel()), x + w / 2, ly + 8, { size: 12, bold: true, farg: C.gradde, align: 'center', max: w }); ly += 22; }
      let l = byggRader(m.flik); if(!l.length) l = tomLista(m.flik); lista(m, x, ly, w, y + h - ly, 64, l.length, (i, rx, ry, rw) => byggRad(l[i], rx, ry, rw));
    } },
  film: { h: () => 660, titel: () => L(['Films', 'Film']),
    rita(m, x, y, w, h){
      const s = S(), efter = !R.premiar && new Date().getHours() >= D.PREMIAR_TILL, prem = D.kvallensPremiar(Date.now() + (efter ? 864e5 : 0)), radH = 112;   // u5: efter kl. 21 gäller morgondagens premiär
      const rd = [{ typ: 'info' }, ...D.GENRER.map(ge => ({ typ: 'genre', ge })), { typ: 'prem', fran: 0 }, { typ: 'prem', fran: 5 }];
      const visas = new Set(R.sal.map(r => r.film && r.film.id));
      const affRad = (filmer, rx, ry, rw) => { const steg = r2((rw - 16) / filmer.length); filmer.forEach((f, i) => { const har = !!s.affischer[f.id], px = rx + 8 + i * steg + r2((steg - 44) / 2), n = s.filmer[f.id] | 0;
        rit(har ? G.affisch(f, false) : G.affischTom(), px, ry + 24); if(visas.has(f.id)) rit(G.ikonLiten('film'), px + 30, ry + 70);   // u5: «visas nu» i affischens hörn, inte över genrens rubrik
        if(har) rit(G.ikonLiten('bock'), px + 13, ry + 86); else text(Math.min(n, f.krav) + '/' + f.krav, px + 22, ry + 96, { size: 11, bold: true, align: 'center', farg: C.text2 });
        yta('aff-' + f.id, px - 4, ry + 22, 52, 82, () => A.toast(n >= 2 ? L(f.namn) + ' · ' + L(['shown {0} times', 'visad {0} gånger'], n) : har ? L(f.namn) : n ? L(f.namn) + ' · ' + n + '/' + f.krav : f.genre === 'premiar' ? L(['A premiere poster: be here between 18 and 21.', 'En premiäraffisch: var här mellan kl. 18 och 21.']) : L(['Not shown yet.', 'Inte visad än.']))); }); };
      lista(m, x, y, w, h, radH, rd.length, (i, rx, ry, rw) => { const r = rd[i];
        if(r.typ === 'info'){ papper(rx, ry, rw, radH - 4, { vald: R.premiar }); rit(G.affisch(prem), rx + 10, ry + 22);
          text(R.premiar ? L(['Premiere now!', 'Premiär nu!']) : efter ? L(['Next premiere tomorrow at 18', 'Nästa premiär i morgon kl. 18']) : L(['Tonight\'s premiere at 18–21', 'Kvällens premiär kl. 18–21']), rx + 64, ry + 16, { size: 13, bold: true, max: rw - 74 }); text(L(prem.namn), rx + 64, ry + 34, { size: 13, bold: true, farg: C.sammet, max: rw - 74 });
          stycke(efter ? L(['Double stars, double ticket prices and a poster you can only get that evening.', 'Dubbla stjärnor, dubbla biljettpriser och en affisch som bara går att få den kvällen.']) : L(['Double stars, double ticket prices and a poster you can only get tonight.', 'Dubbla stjärnor, dubbla biljettpriser och en affisch som bara går att få i kväll.']), rx + 64, ry + 52, rw - 74, { size: 11, farg: C.text2, maxRader: 4, lh: 13 }); }
        else if(r.typ === 'genre'){ const ge = r.ge, las = s.niva < ge.niva, fl = D.FILMER.filter(f => f.genre === ge.id), n = fl.filter(f => s.affischer[f.id]).length;
          papper(rx, ry, rw, radH - 4, { las, vald: n === 4 });
          text(L(ge.namn) + (las ? '' : ' · ' + n + '/4'), rx + 10, ry + 13, { size: 13, bold: true, max: rw - 150, farg: las ? '#6c5c4c' : C.text });
          if(las){ ik('las', rx + 10, ry + 44); stycke(lasText(ge.niva), rx + 46, ry + 58, rw - 60, { size: 12, farg: '#6c5c4c', mitt: true }); }
          else { text(n === 4 ? L(['Golden screen: tickets +10 %', 'Guldduk: biljetterna +10 %']) : L(['All four give a golden screen', 'Alla fyra ger en guldduk']), rx + rw - 10, ry + 13, { size: 11, bold: n === 4, align: 'right', farg: n === 4 ? C.guldD : C.text2, max: 150 }); affRad(fl, rx, ry, rw); } }
        else { const fl = D.PREMIARER.slice(r.fran, r.fran + 5); papper(rx, ry, rw, radH - 4); text(L(['Premieres', 'Premiärer']) + ' · ' + D.PREMIARER.filter(f => s.affischer[f.id]).length + '/' + D.PREMIARER.length, rx + 10, ry + 13, { size: 13, bold: true }); if(r.fran === 0 && s.affischer[D.FORSTA.id]) rit(G.ikonLiten('stjarna'), rx + rw - 28, ry + 4); affRad(fl, rx, ry, rw); } });
    } },
  folk: { h: () => 58 + 4 * 96 + 18, titel: () => L(['Staff', 'Folk']),
    rita(m, x, y, w){
      const s = S(); Object.entries(D.PERSONAL).forEach(([id, d], i) => { const ry = y + i * 96, n = VA.pers(id), las = s.niva < d.niva;
        if(las){ rad(x, ry, w, { h: 92, las: true, ik: 'las', namn: L(d.namn), text: lasText(d.niva) }); yta('las-' + id, x, ry, w, 88, () => A.oppna('mal')); return; }
        const varde = (steg) => id === 'kassa' ? String(d.takt[steg]).replace('.', LANG === 'en' ? '.' : ',') : id === 'stad' ? String(d.tid[steg]).replace('.', LANG === 'en' ? '.' : ',') : id === 'maskin' ? d.fler[steg] : d.stj[steg];
        const full = n >= d.max, pris = VA.anstPris(id);
        rad(x, ry, w, { h: 92, ik: d.ikon, namn: L(d.namn) + ' · ' + (n ? L(['level {0}/{1}', 'nivå {0}/{1}'], n, d.max) : L(['not hired', 'inte anställd'])), text: L(d.text, varde(Math.min(d.max, n + (full ? 0 : 1)))) + (n && !full ? ' ' + L(['Now: {0}.', 'Nu: {0}.'], varde(n)) : ''),
          kn: full ? null : prisKnapp('anst-' + id, pris, () => VA.anstall(id), () => A.hStat('anstallt', { plats: id })), hoger: full ? L(['Max level', 'Högsta nivån']) : null });
        rit(G.figur({ hud: (i + 1) % 5, har: (i * 2 + 1) % 6, fris: i % 2, troja: 0, byxa: 0 }, 0, 0, { pers: 1 }), x + 2, ry + 14); });
    } },
  butik: { h: (m, w) => 58 + butikRader().reduce((a, k) => a + butikRadH(k, w), 0) + 92, titel: () => L(['Shop', 'Butik']), paus: true,
    rita(m, x, y, w, h){
      let ry = y + 4; for(const k of butikRader()){ const rh = butikRadH(k, w); butikRad(k, x, ry, w, rh, m.fran || 'flik'); ry += rh; }
      knapp('aterstall', x + r2(w / 2) - 100, ry + 2, 200, 44, L(['Restore purchases', 'Återställ köp']), () => A.aterstall(), { farg: 'gradde', ik: 'aterstall', size: 13 });
      stycke(L(['One-time purchases, no subscriptions and no ads. Everything can be reached for free.', 'Engångsköp, inga prenumerationer och ingen reklam. Allt går att nå gratis.']), x + w / 2, ry + 62, w - 8, { size: 10, farg: C.papper2, align: 'center', lh: 12 });
    } },
  meny: { h: () => 58 + 6 * 52 + 40, titel: () => L(['Paused', 'Paus']), paus: true, oppnad(){ A.spara(); },   // K8: pausen sparar
    rita(m, x, y, w){
      const bw = r2((w - 8) / 2), I = installning();
      knapp('fortsatt', x, y, w, 46, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 16 });
      const kn = [
        ['ljud', L(['Sound: {0}', 'Ljud: {0}'], I.effekter ? L(['On', 'På']) : L(['Off', 'Av'])), 'ljud', () => sattLjud('effekter', !I.effekter), I.effekter ? 'guld' : 'gra'],
        ['musik', L(['Music: {0}', 'Musik: {0}'], I.musik ? L(['On', 'På']) : L(['Off', 'Av'])), 'musik', () => sattLjud('musik', !I.musik), I.musik ? 'guld' : 'gra'],
        ['guide', L(['Guide', 'Guide']), 'guide', () => A.guideIgen(), 'gradde'],
        ['sprak', L(['Language', 'Språk']), 'sprak', () => A.oppna('sprak'), 'gradde'],
        ['notiser', L(['Reminders: {0}', 'Notiser: {0}'], PL.notisPa() ? L(['On', 'På']) : L(['Off', 'Av'])), 'notis', () => { PL.satNotis(!PL.notisPa()); S().notisFragad = true; }, PL.notisPa() ? 'guld' : 'gra'],
        ['kompisar', L(['Friends', 'Kompisar']), 'kompis', () => A.oppna('kompisar'), 'gradde'],
        ['fler', L(['More games', 'Fler spel']), 'fler', () => A.oppna('fler'), 'petrol'],
        ['betyg', L(['Rate the game', 'Betygsätt']), 'betyg', () => PL.betygKnapp(), 'petrol'],
        ['aterstall', L(['Restore purchases', 'Återställ köp']), 'aterstall', () => A.aterstall(), 'gradde'],
        ['integritet', L(['Privacy', 'Integritet']), 'skold', () => PL.oppna(PL.integritetUrl()), 'gradde'],
      ].filter(([id]) => id !== 'musik' || harMusik());
      kn.forEach(([id, namn, ikon, fn, farg], i) => knapp('m-' + id, x + (i % 2) * (bw + 8), y + 54 + Math.floor(i / 2) * 52, bw, 46, namn, fn, { farg, ik: ikon, size: 12 }));
      text(S().namn + ' · v' + VERSION, x + w / 2, y + 54 + 5 * 52 + 14, { size: 11, farg: C.papper2, align: 'center' });
    } },
  sprak: { h: () => 58 + 5 * 52 + 14, titel: () => L(['Language', 'Språk']), paus: true,
    rita(m, x, y, w){ const bw = r2((w - 12) / 3); LANGS.forEach(([id, namn], i) => knapp('lang-' + id, x + (i % 3) * (bw + 6), y + Math.floor(i / 3) * 52, bw, 46, namn, () => setLang(id), { farg: id === LANG ? 'guld' : 'gradde', size: 12 })); } },
  fler: { h: () => 620, titel: () => L(['More games from 8bitcat', 'Fler spel från 8bitcat']), paus: true,
    rita(m, x, y, w, h){ const l = PL.flerSpel();
      lista(m, x, y, w, h, 64, l.length, (i, rx, ry, rw) => { const a = l[i], bild = PL.flerIkon(a, 44); papper(rx, ry, rw, 60);
        if(bild) g.drawImage(bild, rx + 8, ry + 8, 44, 44); else { rekt(rx + 8, ry + 8, 44, 44, C.sammet); ik('fler', rx + 16, ry + 16); }
        stycke(a.namn, rx + 62, ry + 30, rw - 62 - 112, { size: 13, bold: true, mitt: true, maxRader: 2, lh: 15 });
        knapp('spel-' + a.id, rx + rw - 106, ry + 8, 100, 44, 'App Store', () => PL.oppnaSpel(a), { farg: 'petrol', size: 12 }); });
    } },
  kompisar: { h: () => 668, titel: () => L(['Friends', 'Kompisar']), paus: true,
    oppnad(m){ m.kod = ''; m.lista = PL.vanner.cachad(); PL.vanner.lista().then(l => { if(l) m.lista = l; }).catch(() => {}); },
    rita(m, x, y, w, h){
      const kod = PL.vanner.kod();
      papper(x, y, w, 60); text(L(['Your friend code', 'Din kompiskod']), x + 12, y + 16, { size: 12, farg: C.text2 }); text(kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : L(['No connection yet', 'Ingen kontakt än']), x + 12, y + 38, { size: kod ? 22 : 13, bold: true, max: w - 150 });
      knapp('bjudin', x + w - 126, y + 8, 120, 44, L(['Invite', 'Bjud in']), async () => { const r = await PL.dela(); if(r === 'kopierad') A.toast(L(['The link is copied.', 'Länken är kopierad.'])); }, { farg: 'gron', ik: 'dela', size: 13 });
      text(L(['Add a friend with their code:', 'Lägg till en kompis med koden:']), x + 4, y + 78, { size: 12, bold: true, farg: C.gradde });
      const visad = (m.kod || '').padEnd(6, '_').split('').join(' '); skylt(x + r2(w / 2) - 90, y + 90, 180, 40); text(visad, x + w / 2, y + 110, { size: 20, bold: true, farg: C.guldL, align: 'center' });
      knappsats(m, x, y + 138, w);
      const l = (m.lista && m.lista.vanner) || [], ly = y + 138 + 4 * 48 + 6;
      if(!l.length) stycke(L(['No friends yet. Invite someone and compare your cinemas!', 'Inga kompisar än. Bjud in någon och jämför era biografer!']), x + w / 2, ly + 30, w - 20, { size: 12, farg: C.gradde, align: 'center', mitt: true });
      else lista(m, x, ly, w, y + h - ly - 46, 48, l.length, (i, rx, ry, rw) => { const v = l[i]; papper(rx, ry, rw, 44, { vald: v.inne }); ik(v.inne ? 'premiar' : 'kompis', rx + 6, ry + 8);
        text(v.namn || v.kod, rx + 40, ry + 15, { size: 13, bold: true, max: rw - 150 }); text(v.inne ? L(['Running the cinema right now', 'Driver sin bio just nu']) : L(['Level {0} · tickets today: {1}', 'Nivå {0} · biljetter i dag: {1}'], v.rang || 1, v.idag | 0), rx + 40, ry + 31, { size: 11, farg: C.text2, max: rw - 100 });
        if(v.streak > 1){ rit(G.ikonLiten('eld'), rx + rw - 50, ry + 12); text(String(v.streak), rx + rw - 28, ry + 22, { size: 13, bold: true }); } KROK.kompisRad?.(v, rx, ry, rw); });
      knapp('nykod', x + r2(w / 2) - 110, y + h - 42, 220, 36, L(['Reset my friend code', 'Nollställ min kompiskod']), async () => { const r = await PL.vanner.nollstall(); A.toast(r.ok ? L(['Done. You have a new code.', 'Klart. Du har en ny kod.']) : L(['No connection. Try again later.', 'Ingen kontakt. Försök igen senare.'])); m.lista = PL.vanner.cachad(); }, { farg: 'mork', size: 11 });
    } },
  gava: { h: () => 58 + 30 + 2 * 96 + 70, titel: () => L(['Daily gift', 'Dagens gåva']), paus: true,
    rita(m, x, y, w){
      const s = S(), klar = VA.gavaKlar(), nu = s.dag.kort % 7, cw = r2((w - 18) / 4), svit = s.dag.svit;
      ik('eld', x + 2, y - 4); text(svit > 1 ? L(['Gifts collected: {0} · +{1} % coins', 'Hämtade gåvor: {0} · +{1} % mynt'], svit, VA.svitBonus(klar ? svit + 1 : svit)) : L(['Every gift you collect: +10 % coins in the next one', 'Varje gåva du hämtar: +10 % mynt i nästa']), x + 34, y + 10, { size: 12, bold: true, farg: C.gradde, max: w - 36 });
      for(let i = 0; i < 7; i++){ const k = VA.dagensKort(i), cx = x + (i < 4 ? i * (cw + 6) : r2((w - 3 * cw - 12) / 2) + (i - 4) * (cw + 6)), cy = y + 30 + (i < 4 ? 0 : 96), tagen = i < (klar ? nu : (nu === 0 && s.dag.kort > 0 ? 7 : nu)), idagK = klar && i === nu;
        const dx = idagK && m.skak > 0 ? (Math.floor(X.t * 30) & 1 ? 4 : -4) : 0;
        papper(cx + dx, cy, cw, 90, { vald: idagK, las: tagen }); text(L(['Day {0}', 'Dag {0}'], i + 1), cx + cw / 2 + dx, cy + 13, { size: 11, bold: true, align: 'center', farg: tagen ? '#6c5c4c' : C.text });
        if(tagen) ik('bock', cx + cw / 2 - 14, cy + 30); else { ik(k.bilj && !k.mynt ? 'biljett' : i === 6 ? 'gava' : 'mynt', cx + cw / 2 - 14 + dx, cy + 26); text(k.mynt ? fmt(k.mynt) : '', cx + cw / 2 + dx, cy + 64, { size: 12, bold: true, align: 'center', max: cw - 6 }); if(k.bilj) textIk([{ ik: 'biljett' }, '+' + k.bilj], cx + cw / 2 + dx, cy + (k.mynt ? 79 : 66), { size: 11, bold: true, align: 'center' }); } }
      const by = y + 30 + 2 * 96 + 6;
      if(m.skak > 0){ m.skak -= 1 / 60; if(m.skak <= 0){ const k = VA.taGava(); if(k){ A.ljud('gava'); A.konfetti(V.W / 2, V.H / 2, 40); if(k.mynt) A.flyg('mynt', V.W / 2, V.H / 2, k.mynt, 8); if(k.bilj) A.flyg('bilj', V.W / 2, V.H / 2 + 20, k.bilj, 4); A.hStat('gava', { plats: 'd' + (((s.dag.kort - 1) % 7) + 1) }); setTimeout(() => A.stang(), 900); } } }
      if(klar) knapp('gavaTa', x + r2(w / 2) - 100, by, 200, 50, L(['Collect', 'Hämta']), () => { if(!(m.skak > 0)){ m.skak = 0.5; A.ljud('pling'); } }, { farg: 'gron', ik: 'gava', size: 16 });
      else stycke(L(['Collected! The next gift is waiting tomorrow.', 'Hämtad! Nästa gåva väntar i morgon.']), x + w / 2, by + 24, w - 20, { size: 13, bold: true, farg: C.gradde, align: 'center', mitt: true });
    } },
  mal: { h: () => 660, titel: () => L(['The road to the Premiere Palace', 'Vägen till Premiärpalatset']),
    oppnad(m){ m.scroll = Math.max(0, (S().niva - 1) * 84); },
    rita(m, x, y, w, h){ const s = S();
      lista(m, x, y, w, h, 84, D.NIVAER.length, (i, rx, ry, rw) => { const nv = D.NIVAER[i], nadd = s.niva >= i, nu = s.niva === i, nasta = s.niva + 1 === i;
        papper(rx, ry, rw, 80, { vald: nu, las: !nadd && !nasta }); ik(nadd ? (nu ? 'premiar' : 'bock') : 'las', rx + 8, ry + 8);
        text(nivaNamn(i), rx + 44, ry + 15, { size: 14, bold: true, max: rw - 150, farg: !nadd && !nasta ? '#6c5c4c' : C.text });
        textIk([fmt(nv.stj), { ik: 'stjarna' }], rx + rw - 10, ry + 15, { size: 12, bold: true, align: 'right', farg: C.text2 });
        stycke(nv.ger.map(a => L(a)).join(' · '), rx + 44, ry + 33, rw - 54, { size: 11, farg: !nadd && !nasta ? '#7c6c5c' : C.text2, maxRader: 2, lh: 13 });
        if(nasta){ stapel(rx + 44, ry + 60, rw - 54, 12, s.stj / nv.stj); }
        else if(nu) text(L(['You are here', 'Du är här']), rx + 44, ry + 66, { size: 11, bold: true, farg: C.sammet }); });
    } },
  niva: { h: (m) => 58 + 150 + D.NIVAER[m.niva].ger.length * 36 + 76, titel: (m) => L(['Level {0}!', 'Nivå {0}!'], m.niva + 1),
    oppnad(m){ const n = 5 + m.niva * 3; S().bilj += n; m.bilj = n; A.flyg('bilj', V.W / 2, V.H / 2, n, 5); m.efter = () => A.glad('niva'); },
    rita(m, x, y, w, h){ const nv = D.NIVAER[m.niva];
      ik('premiar', x + w / 2 - 14, y + 2); text(L(nv.namn), x + w / 2, y + 46, { size: 22, bold: true, farg: C.guldL, align: 'center', max: w });
      text(L(['Level {0} of 10', 'Nivå {0} av 10'], m.niva + 1), x + w / 2, y + 72, { size: 13, farg: C.gradde, align: 'center' });
      textIk([L(['Reward:', 'Belöning:']) + ' +' + m.bilj, { ik: 'biljett' }], x + w / 2, y + 96, { size: 13, bold: true, farg: C.gradde, align: 'center' });
      text(L(['New:', 'Nytt:']), x + 8, y + 128, { size: 13, bold: true, farg: C.guldL });
      // u2: priset vid varje nyhet, och knappen leder till det första som pengarna räcker till
      const ny = nivaNytt(m.niva), rad = ny.find(a => a.pris != null && VA.har(a.pris)), spar = ny.filter(a => a.pris != null).sort((a, c) => a.pris - c.pris)[0];
      ny.forEach((a, i) => { const ry = y + 140 + i * 36, kan = a.pris != null && VA.har(a.pris), under = a.info || (kan ? L(['You can afford it now', 'Du har råd nu']) : a.pris != null ? fmt(Math.min(S().mynt, a.pris - 1)) + '/' + fmt(a.pris) : null);
        rit(G.ikonLiten('stjarna'), x + 8, ry + (under ? 2 : 8)); const pw = a.pris != null ? textIk([{ ik: 'mynt' }, fmt(a.pris)], x + w - 6, ry + 16, { size: 13, bold: true, farg: kan ? C.guldL : C.papper3, align: 'right' }) : 0;
        text(a.namn, x + 34, ry + (under ? 10 : 16), { size: 13, bold: true, farg: C.gradde, max: w - 46 - pw });
        if(under) text(under, x + 34, ry + 25, { size: 11, bold: kan, farg: kan ? '#c2e07a' : C.papper3, max: w - 46 - pw }); });
      if(rad) knapp('nivaBygg', x + 4, y + h - 56, w - 8, 50, rad.namn + ' · ' + fmt(rad.pris), () => oppnaSteg(rad), { farg: 'gron', ik: rad.ruta === 'folk' ? 'folk' : 'bygg', size: 15 });
      else if(spar) knapp('nivaBygg', x + 4, y + h - 56, w - 8, 50, L(['Save up for {0}', 'Spara till {0}'], spar.namn) + ' · ' + fmt(Math.min(S().mynt, spar.pris - 1)) + '/' + fmt(spar.pris), () => A.stang(), { farg: 'guld', size: 14 });
      else knapp('nivaBygg', x + r2(w / 2) - 110, y + h - 56, 220, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 16 });
    } },
  kassaskap: { h: (m) => { const i = skapInfo(m); return 58 + 236 + (i.rt ? 24 : 0) + (i.steg ? 54 : 0) + (S().bilj >= 15 && !m.dubbel ? 52 : 0) + IN.trailerH(m, 'kassaskap') + (m.erbj ? 76 : 0); }, titel: () => L(['The safe', 'Kassaskåpet']), kryss: false,
    // p2: raden om Dubbel biljettkassa visas aldrig i guiden eller första passet (K22, K23), och inte för den som äger köpet
    oppnad(m){ m.erbj = m.extra > 0 && S().guide.klar && !VA.kopt('dubbelkassa') && A.farErbjuda('permanent', true); if(m.erbj) A.hStat('erbjudande_visat', { plats: 'kassaskap' }); },
    rita(m, x, y, w, h){
      const info = skapInfo(m);
      ik('kassaskap', x + w / 2 - 14, y + 2);
      stycke(L(['Welcome back! You were away for {0}. The staff put the takings in the safe.', 'Välkommen tillbaka! Du var borta i {0}. Personalen lade intäkterna i kassaskåpet.'], tidLang(m.sek)), x + w / 2, y + 62, w - 16, { size: 13, farg: C.gradde, align: 'center', mitt: true, lh: 16 });
      textIk([{ ik: 'mynt', stor: 1 }, '+' + fmt(m.mynt * (m.dubbel ? 2 : 1))], x + w / 2, y + 116, { size: 26, bold: true, farg: C.guldL, align: 'center' });
      // balansen 23 dec 2026: skåpet rymmer det spelaren tjänar medan den spelar. Det gamla skåpet (timmar) finns kvar hos den som köpte Dubbel biljettkassa före ändringen
      text(m.gammalt ? L(['The safe holds {0} hours.', 'Kassaskåpet rymmer {0} timmar.'], VA.kassaTim()) : VA.kopt('dubbelkassa') ? L(['The safe holds twice what you earn while playing.', 'Kassaskåpet rymmer dubbelt så mycket som du tjänar när du spelar.']) : L(['The safe holds as much as you earn while playing.', 'Kassaskåpet rymmer lika mycket som du tjänar när du spelar.']), x + w / 2, y + 150, { size: 11, farg: C.papper2, align: 'center', max: w });
      const ta = (sedan) => { const n = m.mynt * (m.dubbel ? 2 : 1); S().mynt += n; m.mynt = 0; A.hStat('kassaskap', { plats: sedan ? 'bygg' : 'hamta', mynt: n, dubblat: m.dubbel ? 1 : 0, timmar: Math.round((m.sek || 0) / 360) / 10 }); A.flyg('mynt', V.W / 2, V.H / 2 - 40, n, 10); A.ljud('kassa'); A.spara(); if(sedan) m.efter = sedan; A.stang(); };
      // m5: vad mynten räcker till, och en knapp som hämtar dem och öppnar rätt flik
      let by = y + 172;
      if(info.rt){ text(L(['Enough for: {0}', 'Räcker till: {0}'], info.rt), x + w / 2, by + 4, { size: 12, bold: true, farg: C.gradde, align: 'center', max: w - 8 }); by += 24; }
      if(info.steg){ knapp('skapBygg', x + r2(w / 2) - 130, by, 260, 50, L(['Collect and build', 'Hämta och bygg']), () => ta(() => oppnaSteg(info.steg)), { farg: 'gron', ik: 'bygg', size: 16 }); by += 54;
        knapp('skapTa', x + r2(w / 2) - 110, by + 2, 220, 44, L(['Collect', 'Hämta']), () => ta(), { farg: 'gradde', ik: 'mynt', size: 14 }); by += 54; }
      else { knapp('skapTa', x + r2(w / 2) - 110, by, 220, 50, L(['Collect', 'Hämta']), () => ta(), { farg: 'gron', ik: 'mynt', size: 16 }); by += 58; }
      if(S().bilj >= 15 && !m.dubbel) knapp('skapDubbel', x + r2(w / 2) - 110, by, 220, 44, L(['Double it for 15', 'Dubbla för 15']), () => { S().bilj -= 15; m.dubbel = true; A.ljud('kop'); }, { farg: 'petrol', ik: 'biljett', size: 13 });
      if(S().bilj >= 15 && !m.dubbel) by += 52;
      by = IN.trailerKnapp(m, x, by, w, 'kassaskap');   // p8
      if(m.erbj && !VA.kopt('dubbelkassa')){ const ex = m.extra * (m.dubbel ? 2 : 1); by += 6; papper(x, by, w, 64); ik('kassa', x + 8, by + 18);
        stycke(L(['With Double Box Office: +{0} more', 'Med Dubbel biljettkassa: +{0} till'], fmt(ex)), x + 44, by + 32, w - 44 - 112, { size: 12, bold: true, mitt: true, maxRader: 3, lh: 14 });
        knapp('kop-dubbelkassa', x + w - 106, by + 10, 100, 44, PL.prisText('dubbelkassa'), async () => { const r = await A.kop('dubbelkassa', 'kassaskap');
          if(r === 'ok'){ const n = m.mynt * (m.dubbel ? 2 : 1) + ex; m.mynt = 0; m.extra = 0; A.hStat('kassaskap', { plats: 'kop', mynt: n, dubblat: m.dubbel ? 1 : 0, timmar: Math.round((m.sek || 0) / 360) / 10 }); S().mynt += n; A.flyg('mynt', V.W / 2, V.H / 2 - 40, n, 10); A.spara(); } }, { farg: 'gron', size: 14 }); }   // köpet ger också det som stod i raden
    } },
  saknas: { h: (m) => 58 + 132 + (S().bilj >= 10 ? 54 : 0) + IN.trailerH(m, 'saknas') + (m.kop ? 54 : 0) + 62, titel: () => L(['Not enough coins', 'För lite mynt']), paus: true,
    oppnad(m){ m.kop = A.farErbjuda('valuta'); if(m.kop) A.hStat('erbjudande_visat', { plats: 'biljettsack' }); },   // K22: högst ett erbjudande per pass, aldrig i första passet
    rita(m, x, y, w, h){
      const s = S(), min = Math.max(1, Math.ceil(m.saknas / VA.ipsNu() / 60)), vis = Math.max(1, Math.ceil(min * 60 / (D.FILMTID + D.INSLAPP)));
      textIk([L(['You are {0} short', 'Det fattas {0}'], fmt(m.saknas)), { ik: 'mynt' }], x + w / 2, y + 22, { size: 18, bold: true, farg: C.guldL, align: 'center' });
      stycke(min > 600 ? L(['Build more seats and bigger screens first, then this comes within reach.', 'Bygg fler platser och större dukar först, så kommer det här inom räckhåll.']) : L(['That is about {0} of play, or {1} showings. The safe also fills up while you are away.', 'Det är ungefär {0} spel, eller {1} visningar. Kassaskåpet fylls också medan du är borta.'], tidLang(min * 60), vis), x + w / 2, y + 74, w - 16, { size: 13, farg: C.gradde, align: 'center', mitt: true, lh: 16 });
      let by = y + 122;
      if(s.bilj >= 10){ const n = Math.round(VA.ipsKop() * 600); knapp('vaxla', x + 6, by, w - 12, 46, L(['Swap 10 golden tickets for {0} coins', 'Växla 10 guldbiljetter mot {0} mynt'], fmt(n)), () => { s.bilj -= 10; s.mynt += n; A.flyg('mynt', V.W / 2, V.H / 2, n, 8); A.ljud('kop'); A.spara(); if(n >= m.saknas) A.stang(); else m.saknas -= n; }, { farg: 'petrol', size: 12 }); by += 54; }
      by = IN.trailerKnapp(m, x, by, w, 'saknas');   // p8
      if(m.kop){ knapp('kop-biljettsack', x + 6, by, w - 12, 46, L(['Ticket Sack: +{0} coins · {1}', 'Biljettsäck: +{0} mynt · {1}'], fmt(VA.sackMynt()), PL.prisText('biljettsack')), () => A.kop('biljettsack', 'saknas_' + (m.plats || '')), { farg: 'gron', size: 12 }); by += 54; }
      knapp('saknasOk', x + r2(w / 2) - 100, by + 4, 200, 46, L(['Keep playing', 'Spela vidare']), () => A.stang(), { farg: 'guld', size: 14 });
    } },
  notis: { h: () => 58 + 216, titel: () => L(['Tonight\'s premiere', 'Kvällens premiär']), kryss: false, paus: true,
    rita(m, x, y, w, h){
      ik('notis', x + w / 2 - 14, y + 2);
      stycke(L(['Shall I remind you when tonight\'s premiere starts at 18, and when the safe is full?', 'Ska jag påminna dig när kvällens premiär börjar kl. 18, och när kassaskåpet är fullt?']), x + w / 2, y + 76, w - 16, { size: 15, bold: true, farg: C.gradde, align: 'center', mitt: true, lh: 19 });
      const bw = r2((w - 20) / 2);
      knapp('notisNej', x + 4, y + 146, bw, 50, L(['Not now', 'Inte nu']), () => { PL.nejNotis(); A.stang(); }, { farg: 'gradde', size: 14 });
      knapp('notisJa', x + w - bw - 4, y + 146, bw, 50, L(['Yes, please', 'Ja tack']), () => { A.stang(); PL.fragaNotis(); }, { farg: 'gron', size: 14 });
    } },
  erbj: { h: (m) => 58 + 300, titel: (m) => L(PL.PRODUKTER[m.k].namn), paus: true,
    oppnad(m){ if(m.k !== 'startpaket') A.hStat('erbjudande_visat', { plats: m.k }); },
    rita(m, x, y, w, h){
      const p = PL.PRODUKTER[m.k], start = m.k === 'startpaket';
      papper(x, y, w, 196); ik(KOPIKON[m.k], x + w / 2 - 14, y + 8);
      const inneh = start ? [L(['15,000 coins', '15 000 mynt']), L(['50 golden tickets', '50 guldbiljetter']), L(['A golden popcorn machine (popcorn ×3)', 'En guldpopcornmaskin (popcorn ×3)']), L(['The poster «First Premiere»', 'Affischen «Första premiären»'])]
        : [L(['A red carpet for the lobby', 'En röd matta till lobbyn']), L(['Golden ropes and a spotlight', 'Guldrep och en strålkastare']), L(['A photo wall for the guests', 'En fotovägg för publiken']), L(['+10 % stars from every guest, forever', '+10 % stjärnor från varje gäst, för alltid'])];
      inneh.forEach((t, i) => { rit(G.ikonLiten('bock'), x + 14, y + 46 + i * 26); text(t, x + 40, y + 55 + i * 26, { size: 13, bold: true, max: w - 54 }); });
      if(start && rackerTill(15000)) text(L(['Enough for: {0}', 'Räcker till: {0}'], rackerTill(15000)), x + w / 2, y + 150, { size: 11, bold: true, farg: C.text2, align: 'center', max: w - 16 });   // p5
      text(start ? L(['One time only · {0} h left', 'Bara en gång · {0} h kvar'], Math.max(1, Math.ceil((72 * 3600e3 - (Date.now() - S().erbj.start)) / 3600e3))) : L(['One-time purchase. Stays with your Apple account.', 'Engångsköp. Följer ditt Apple-konto.']), x + w / 2, y + 170, { size: 11, bold: true, farg: C.sammet, align: 'center', max: w - 16 });
      knapp('kop-' + m.k, x + r2(w / 2) - 120, y + 212, 240, 54, PL.prisText(m.k), () => A.kop(m.k, 'erbjudande'), { farg: 'gron', size: 18 });
    } },
  sak: { h: (m) => 58 + 220, titel: (m) => { const s = S().saker.find(a => a.u === m.u); return s ? L(D.SAKER[s.id].namn) : ''; },
    rita(m, x, y, w, h){
      const s = S().saker.find(a => a.u === m.u); if(!s){ A.stang(); return; } const d = D.SAKER[s.id], b = G.sak(s.id, d.w, d.h, s.n, 0).c, bw = r2((w - 8) / 2);
      papper(x, y, w, 96); rit(b, x + 14 + (b.width < 30 ? 16 : 0), y + r2((92 - b.height * 2) / 2));
      if(d.typ === 'disk'){ text(L(['Level {0} of 15', 'Nivå {0} av 15'], s.n), x + 96, y + 18, { size: 14, bold: true });
        stycke(s.id === 'kassa' ? (VA.pers('kassa') ? L(['The cashier sells {0} tickets per second.', 'Kassörskan säljer {0} biljetter i sekunden.'], String(D.PERSONAL.kassa.takt[VA.pers('kassa')]).replace('.', LANG === 'en' ? '.' : ',')) : L(['Tap the box office to sell a ticket. A cashier does it for you.', 'Tryck på kassan för att sälja en biljett. En kassörska gör det åt dig.'])) : L(['Sells for {0} coins each.', 'Säljer för {0} mynt styck.'], fmt(VA.diskPris(s))), x + 96, y + 40, w - 108, { size: 12, farg: C.text2, maxRader: 3, lh: 14 }); }
      else { text(L(['+{0} charm', '+{0} trivsel'], d.triv), x + 96, y + 18, { size: 14, bold: true }); stycke(L(['Charm gives more stars from every guest.', 'Trivsel ger fler stjärnor från varje gäst.']), x + 96, y + 40, w - 108, { size: 12, farg: C.text2, lh: 14 }); }
      if(d.typ === 'disk' && s.n < D.MAXDISK){ const k = prisKnapp('sakUpp', VA.uppPris(s), () => VA.uppSak(s.u)); knapp(k.id, x, y + 106, w, 48, L(['Upgrade', 'Uppgradera']) + ' · ' + k.etikett, k.fn, { farg: k.farg, ik: 'uppgr', size: 14 }); }
      else if(s.id === 'kassa' || d.typ === 'disk') text(L(['Highest level', 'Högsta nivån']), x + w / 2, y + 130, { size: 13, bold: true, farg: C.gradde, align: 'center' });
      knapp('sakFlytta', x, y + 162, d.typ === 'dekor' || s.id === 'kassa' ? bw : w, 46, L(['Move', 'Flytta']), () => A.placera(s.id, s.u), { farg: 'gradde', ik: 'flytta', size: 13 });
      if(d.typ === 'dekor') knapp('sakLager', x + bw + 8, y + 162, bw, 46, L(['Store away', 'Till förrådet']), () => { VA.tillLager(s.u); A.spara(); A.stang(); }, { farg: 'gradde', ik: 'lada', size: 12 });
      else if(s.id === 'kassa') knapp('sakFolk', x + bw + 8, y + 162, bw, 46, L(['Hire cashier', 'Anställ']), () => A.oppna('folk'), { farg: 'petrol', ik: 'folk', size: 12 });
    } },
  salong: { h: () => 58 + 432, titel: (m) => L(['Screen {0}', 'Salong {0}'], m.i + 1),
    rita(m, x, y, w, h){
      const i = m.i, ss = S().sal[i], r = R.sal[i], f = r.film, n = S().filmer[f.id] | 0;
      papper(x, y, w, 96); rit(G.affisch(f), x + 12, y + 16);
      text(L(f.namn), x + 68, y + 18, { size: 14, bold: true, max: w - 78 });
      text(r.lage === 'film' ? L(['Showing now', 'Visas nu']) : L(['Doors open', 'Insläpp pågår']), x + 68, y + 38, { size: 12, bold: true, farg: C.sammet });
      text(S().affischer[f.id] ? L(['The poster is in your collection.', 'Affischen finns i samlingen.']) : L(['Poster after {0} showings ({1} so far)', 'Affisch efter {0} visningar ({1} hittills)'], f.krav, n), x + 68, y + 56, { size: 11, farg: C.text2, max: w - 78 });
      textIk([L(['{0} seats · ticket {1}', '{0} platser · biljett {1}'], VA.platser(i), fmt(VA.biljettPris(i))), { ik: 'mynt' }], x + 68, y + 76, { size: 11, bold: true, farg: C.text2 });
      let ry = y + 104;
      if(ss.rader < D.MAXRADER) rad(x, ry, w, { h: 64, ik: 'stol', namn: L(['Seat row {0}', 'Stolsrad {0}'], ss.rader + 1), text: L(['+6 seats. More guests at every showing.', '+6 platser. Fler i publiken på varje visning.']), kn: prisKnapp('kop-rad-' + i, D.radPris(i, ss.rader), () => VA.kopRad(i)) });
      else rad(x, ry, w, { h: 64, ik: 'stol', namn: L(['All four rows are built', 'Alla fyra raderna är byggda']), hoger: '' });
      ry += 64;
      if(ss.duk < D.MAXDUK) rad(x, ry, w, { h: 64, ik: 'duk', namn: L(D.DUKNAMN[ss.duk + 1]), text: L(['Tickets ×{0} and more stars.', 'Biljetterna ×{0} och fler stjärnor.'], (D.DUKMULT[ss.duk + 1] / D.DUKMULT[ss.duk]).toFixed(1).replace('.', LANG === 'en' ? '.' : ',')), kn: prisKnapp('kop-duk-' + i, D.dukPris(i, ss.duk), () => VA.kopDuk(i)) });
      else rad(x, ry, w, { h: 64, ik: 'duk', namn: L(D.DUKNAMN[ss.duk]), text: L(['The biggest screen there is.', 'Den största duken som finns.']) });
      ry += 64; IN.salongRad(i, x, ry, w);   // s2
      ry += 64; IN.progRad(i, x, ry, w);   // s5
      ry += 68;
      knapp('salAlbum', x + r2(w / 2) - 110, ry, 220, 46, L(['Poster collection', 'Affischsamlingen']), () => A.oppna('film'), { farg: 'petrol', ik: 'film', size: 13 });
    } },
  affisch: { h: () => 58 + 250, titel: () => L(['New poster!', 'Ny affisch!']),
    oppnad(m){ S().bilj += 2; A.flyg('bilj', V.W / 2, V.H / 2, 2, 2); A.ljud('gava'); A.konfetti(V.W / 2, V.H * 0.4, 30); },
    rita(m, x, y, w, h){ const f = D.filmMed(m.film), bw = r2((w - 8) / 2);
      for(let i = 0; i < 6; i++) if(Math.floor(X.t * 4 + i) % 3 === 0) rit(G.glimt(), x + w / 2 - 60 + (i % 3) * 52, y + 6 + Math.floor(i / 3) * 62);
      rit(G.affisch(f), x + w / 2 - 22, y + 14); text(L(f.namn), x + w / 2, y + 96, { size: 18, bold: true, farg: C.guldL, align: 'center', max: w });
      textIk([L(['It is on the wall in your lobby.', 'Den hänger på väggen i lobbyn.']) + ' +2', { ik: 'biljett' }], x + w / 2, y + 124, { size: 12, farg: C.gradde, align: 'center' });
      knapp('affAlbum', x, y + 176, bw, 48, L(['Collection', 'Samlingen']), () => A.oppna('film'), { farg: 'petrol', ik: 'film', size: 13 });
      knapp('belonOk', x + bw + 8, y + 176, bw, 48, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 14 });
    } },
  guldduk: { h: () => 58 + 230, titel: () => L(['Golden screen!', 'Guldduk!']),
    oppnad(m){ S().bilj += 10; A.flyg('bilj', V.W / 2, V.H / 2, 10, 5); A.ljud('fanfar'); A.konfetti(V.W / 2, V.H * 0.4, 60); m.efter = () => A.glad('guldduk'); },
    rita(m, x, y, w, h){ const ge = D.GENRER.find(a => a.id === m.genre);
      ik('duk', x + w / 2 - 14, y + 4); text(L(ge.namn), x + w / 2, y + 54, { size: 20, bold: true, farg: C.guldL, align: 'center', max: w });
      stycke(L(['You have all four posters in the genre. Every ticket is now worth 10 % more.', 'Du har alla fyra affischerna i genren. Varje biljett är nu värd 10 % mer.']), x + w / 2, y + 100, w - 16, { size: 13, farg: C.gradde, align: 'center', mitt: true, lh: 16 });
      knapp('belonOk', x + r2(w / 2) - 100, y + 154, 200, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 });
    } },
  belon: { h: () => 58 + 220, titel: (m) => m.rubrik, kryss: false,
    rita(m, x, y, w, h){ ik(m.ik || 'gava', x + w / 2 - 14, y + 4);
      stycke(m.text, x + w / 2, y + 84, w - 16, { size: 14, bold: true, farg: C.gradde, align: 'center', mitt: true, lh: 18 });
      knapp('belonOk', x + r2(w / 2) - 100, y + 146, 200, 50, m.knapp || L(['Continue', 'Fortsätt']), () => { A.stang(); m.fn?.(); }, { farg: 'gron', size: 15 });
    } },
  tack: { h: () => 58 + 230, titel: () => L(['Thank you!', 'Tack!']), kryss: false,
    rita(m, x, y, w, h){ if(m.k === 'premiarkvall') return IN.tackRita(m, x, y, w, h);   // p4
      const p = PL.PRODUKTER[m.k], lager = Object.entries(S().lager).find(([, n]) => n > 0);
      ik(KOPIKON[m.k], x + w / 2 - 14, y + 4); text(L(p.namn), x + w / 2, y + 52, { size: 18, bold: true, farg: C.guldL, align: 'center', max: w });
      stycke(kopText(m.k), x + w / 2, y + 100, w - 16, { size: 13, farg: C.gradde, align: 'center', mitt: true, lh: 16 });
      if(lager) knapp('tackStall', x + r2(w / 2) - 110, y + 150, 220, 50, L(['Place it now', 'Ställ ut nu']), () => A.placera(lager[0]), { farg: 'gron', ik: 'dekor', size: 15 });
      else knapp('belonOk', x + r2(w / 2) - 100, y + 150, 200, 50, L(['Continue', 'Fortsätt']), () => A.stang(), { farg: 'gron', size: 15 });
    } },
};

// spår C1: innehall.js ritar sina rutor med samma delar
export { lista, rad, prisKnapp, lasText, flikar };
