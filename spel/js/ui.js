// Idle Cinema – biografens eget formspråk för allt som ligger ovanpå spelet: rutor i röd sammet med guldlist och
// filmremsa som rubrik, knappar formade som biljetter, kort i gräddvitt papper och skyltar i mörkt trä.
// Allt ritas med rektanglar på jämna 2-pixelsteg, så att menyerna har samma pixelstorlek som grafiken.
import { LANG } from './i18n.js';
import * as G from './grafik.js';

export const cv = document.getElementById('spel'), g = cv.getContext('2d');
// Pixelify Sans slår ihop «fi» och «fl» till ett tecken som ser ut som ett A. En osynlig bindehämmare stoppar det.
const utanLig = s => String(s).replace(/f(?=[fil])/g, 'f\u200c');
// ---------- egna siffror ----------
// I Pixelify Sans liknar 5 och 3 en 8. I ett tycoon är talen kärnan, så alla tal ritas med en egen pixelfont:
// 1 bildpunkt = 2×2 som allt annat, öppen 5 med rak överdel, 3 med platt topp och 8 med två slutna öglor.
// Bokstäver ritas som vanligt med Pixelify Sans. Uppdelningen görs i fillText/measureText, så den gäller all text.
const SIF7 = {   // 7 rader höga (14 punkter), för text i storlek 12 och uppåt
  0: ['.##.', '#..#', '#..#', '#..#', '#..#', '#..#', '.##.'], 1: ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  2: ['.##.', '#..#', '...#', '..#.', '.#..', '#...', '####'], 3: ['####', '...#', '..#.', '.##.', '...#', '#..#', '.##.'],
  4: ['#..#', '#..#', '#..#', '####', '...#', '...#', '...#'], 5: ['####', '#...', '#...', '###.', '...#', '...#', '###.'],
  6: ['.##.', '#...', '#...', '###.', '#..#', '#..#', '.##.'], 7: ['####', '...#', '...#', '..#.', '..#.', '.#..', '.#..'],
  8: ['.##.', '#..#', '#..#', '.##.', '#..#', '#..#', '.##.'], 9: ['.##.', '#..#', '#..#', '.###', '...#', '...#', '.##.'],
  K: ['#..#', '#.#.', '##..', '##..', '#.#.', '#..#', '#..#'], M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  B: ['###.', '#..#', '#..#', '###.', '#..#', '#..#', '###.'],
  ',': ['..', '..', '..', '..', '..', '.#', '#.'], '.': ['.', '.', '.', '.', '.', '.', '#'], ':': ['.', '.', '#', '.', '.', '#', '.'],
  '/': ['..#', '..#', '.#.', '.#.', '.#.', '#..', '#..'], '+': ['...', '...', '.#.', '###', '.#.', '...', '...'], '-': ['...', '...', '...', '###', '...', '...', '...'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '.#.##', '#..##'], ' ': ['..', '..', '..', '..', '..', '..', '..'],
};
const SIF5 = {   // 5 rader höga (10 punkter), för den minsta texten
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], B: ['##.', '#.#', '##.', '#.#', '##.'],
  ',': ['..', '..', '..', '.#', '#.'], '.': ['.', '.', '.', '.', '#'], ':': ['.', '#', '.', '#', '.'], '/': ['..#', '..#', '.#.', '#..', '#..'],
  '+': ['...', '.#.', '###', '.#.', '...'], '-': ['...', '...', '###', '...', '...'], '%': ['##..#', '##.#.', '..#..', '.#.##', '#..##'], ' ': ['.', '.', '.', '.', '.'],
};
const SIFRE = /[+\-−]?\d(?:[\d.,:\/]|[\u00a0\u202f](?=\d))*(?:[KMB](?![A-Za-zÀ-ÿ]))?(?:[\u00a0 ]?%)?/g;
const sifTecken = (ch) => ch === '−' ? '-' : ch === '\u00a0' || ch === '\u202f' ? ' ' : ch;
// typsnittet och bildpunkten för den textstorlek som är satt i g.font
function sifFont(){ const size = +(/(\d+(?:\.\d+)?)px/.exec(g.font) || [0, 14])[1]; return size < 12 ? [SIF5, 2] : size < 26 ? [SIF7, 2] : [SIF7, 4]; }
function sifBredd(s, F, p){ let w = 0; for(const ch of s){ const gl = F[sifTecken(ch)]; if(gl) w += (gl[0].length + 1) * p; } return Math.max(0, w - p); }
function sifRita(s, x, y, F, p){ const hojd = F[0].length * p, y0 = Math.round(y - hojd / 2); x = Math.round(x);
  for(const ch of s){ const gl = F[sifTecken(ch)]; if(!gl) continue; for(let r = 0; r < gl.length; r++){ const rad = gl[r]; for(let c = 0; c < rad.length; c++) if(rad[c] === '#') g.fillRect(x + c * p, y0 + r * p, p, p); } x += (gl[0].length + 1) * p; } }
// delar texten i bokstavsdelar och taldelar
function delar(s){ const ut = []; let i = 0; for(const m of s.matchAll(SIFRE)){ if(m.index > i) ut.push([s.slice(i, m.index), 0]); ut.push([m[0], 1]); i = m.index + m[0].length; } if(i < s.length) ut.push([s.slice(i), 0]); return ut; }
{ const ft = g.fillText.bind(g), mt = g.measureText.bind(g);
  const bredd = (d, F, p) => d.reduce((a, [t, tal]) => a + (tal ? sifBredd(t, F, p) + 2 : mt(t).width), 0);
  g.measureText = (s) => { s = utanLig(s); if(!/\d/.test(s)) return mt(s); const [F, p] = sifFont(); return { width: bredd(delar(s), F, p) }; };
  g.fillText = (s, x, y) => { s = utanLig(s); if(!/\d/.test(s)){ ft(s, x, y); return; }
    const [F, p] = sifFont(), d = delar(s), tot = bredd(d, F, p), al = g.textAlign; let cx = al === 'center' ? x - tot / 2 : al === 'right' ? x - tot : x;
    g.textAlign = 'left'; for(const [t, tal] of d){ if(tal){ sifRita(t, cx + 1, y, F, p); cx += sifBredd(t, F, p) + 2; } else { ft(t, cx, y); cx += mt(t).width; } } g.textAlign = al; }; }
export const FONT = '"Pix", system-ui, sans-serif';
export const Q = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
export const V = { W: 390, H: 844, ST: 0, SB: 0, DPR: 1, OX: 0, t: 0 };
export const r2 = (v) => Math.round(v / 2) * 2;
const saDiv = document.createElement('div');
saDiv.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);pointer-events:none;visibility:hidden';
document.body.appendChild(saDiv);
export function storlek(){
  V.W = window.innerWidth; V.H = window.innerHeight; V.DPR = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(V.W * V.DPR); cv.height = Math.round(V.H * V.DPR); cv.style.width = V.W + 'px'; cv.style.height = V.H + 'px';
  const cs = getComputedStyle(saDiv); V.ST = Math.max(parseFloat(cs.paddingTop) || 0, Q.has('notch') ? 47 : 0) | 0; V.SB = Math.max(parseFloat(cs.paddingBottom) || 0, Q.has('notch') ? 34 : 0) | 0;
  V.OX = r2((V.W - 384) / 2);
}
export const C = { mork: '#2a1c1e', mork2: '#3a2628', mork3: '#4a3436', sammet: '#8a3b2e', sammetL: '#b04c3c', sammetM: '#7c3429', sammetD: '#6a2a24', gradde: '#fff1d6', vit: '#fff8ec', papper2: '#ecd9b0', papper3: '#cdb688',
  guld: '#e8b04a', guldL: '#fff0a0', guldD: '#c08a30', guldDD: '#8f6220', petrol: '#4a8fa0', petrolL: '#9ad0d4', petrolD: '#24505e', text: '#52301e', text2: '#8a6a48', rod: '#e8604c', gron: '#67a63e' };

// ---------- tal och tid ----------
export function fmt(n){ n = Math.floor(n); if(n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B'; if(n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'; if(n >= 1e4) return Math.floor(n / 1e3) + 'K';
  return n.toLocaleString(LANG === 'en' ? 'en-US' : 'sv-SE').replace(/[\u202f ]/g, '\u00a0'); }

// ---------- text ----------
export function text(s, x, y, o = {}){
  let size = o.size || 14; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`;
  if(o.max){ while(size > 9 && g.measureText(s).width > o.max){ size--; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`; } }
  g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
  if(o.kant){ g.fillStyle = o.kant; for(const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.fillText(s, Math.round(x + dx), Math.round(y + dy)); }
  g.fillStyle = o.farg || C.text; g.fillText(s, Math.round(x), Math.round(y));
}
export const textBredd = (s, size = 14, bold) => { g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; return g.measureText(String(s)).width; };
// bryter texten i rader som får plats (tal med hårt mellanslag bryts aldrig)
export function rader(s, max, size = 14, bold){ g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; const ut = [];
  for(const stycke of String(s).split('\n')){ let r = ''; for(const w of stycke.split(' ')){ const t = r ? r + ' ' + w : w; if(g.measureText(t).width > max && r){ ut.push(r); r = w; } else r = t; } ut.push(r); }
  return ut; }
// ritar texten på flera rader, centrerad kring y om o.mitt. → höjden
export function stycke(s, x, y, max, o = {}){ const size = o.size || 14, lh = o.lh || Math.round(size * 1.25); let l = rader(s, max, size, o.bold); if(o.maxRader && l.length > o.maxRader && size > 10){ return stycke(s, x, y, max, { ...o, size: size - 1, lh: 0 }); }
  const y0 = o.mitt ? y - (l.length - 1) * lh / 2 : y; l.forEach((r, i) => text(r, x, y0 + i * lh, o)); return l.length * lh; }

// ---------- bilder ----------
export function rekt(x, y, w, h, c){ g.fillStyle = c; g.fillRect(r2(x), r2(y), r2(w), r2(h)); }
export function rit(c, x, y, spegel){ if(!c) return; x = r2(x); y = r2(y); if(spegel){ g.save(); g.translate(x + c.width * 2, y); g.scale(-1, 1); g.drawImage(c, 0, 0, c.width * 2, c.height * 2); g.restore(); } else g.drawImage(c, x, y, c.width * 2, c.height * 2); }
export const ik = (namn, x, y) => rit(G.ikon(namn), x, y);                    // 28×28 skärmpixlar

// ---------- formerna ----------
// rutan: röd sammet i veck, guldlist runt om och en filmremsa som rubrik
export function sammet(x, y, w, h, titel){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h);
  rekt(x, y + 4, w, h, 'rgba(30,26,20,.35)');
  rekt(x, y, w, h, C.mork); rekt(x + 2, y + 2, w - 4, h - 4, C.guld); rekt(x + 2, y + 2, w - 4, 2, C.guldL); rekt(x + 2, y + h - 4, w - 4, 2, C.guldDD); rekt(x + 4, y + 4, w - 8, h - 8, C.guldDD);
  rekt(x + 6, y + 6, w - 12, h - 12, C.sammet); for(let i = 10; i < w - 14; i += 16) rekt(x + 6 + i, y + 6, 4, h - 12, C.sammetM); rekt(x + 6, y + 6, w - 12, 2, C.sammetL);
  for(const [cx, cy] of [[x + 2, y + 2], [x + w - 8, y + 2], [x + 2, y + h - 8], [x + w - 8, y + h - 8]]){ rekt(cx, cy, 6, 6, C.guldL); rekt(cx + 2, cy + 2, 4, 4, C.guld); }
  if(titel != null){ rekt(x + 6, y + 6, w - 12, 44, C.mork); for(let i = 6; i < w - 22; i += 12){ rekt(x + 8 + i, y + 10, 6, 4, C.papper2); rekt(x + 8 + i, y + 42, 6, 4, C.papper2); } rekt(x + 6, y + 50, w - 12, 2, C.guldD);
    text(titel, x + w / 2, y + 29, { size: 18, bold: true, farg: C.gradde, align: 'center', max: w - 120 }); }
}
// ett kort i gräddvitt papper med nagg i hörnen
export function papper(x, y, w, h, o = {}){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h); const kant = o.vald ? C.guld : o.las ? '#9c8a78' : '#9c7a48', fyll = o.las ? '#d8ccb8' : o.fyll || C.gradde;
  rekt(x + 2, y, w - 4, h, kant); rekt(x, y + 2, w, h - 4, kant); rekt(x + 2, y + 2, w - 4, h - 4, fyll); rekt(x + 2, y + 2, w - 4, 2, o.las ? '#e4dac8' : C.vit); rekt(x + 2, y + h - 4, w - 4, 2, o.las ? '#c0b29c' : C.papper2);
  if(o.vald){ rekt(x + 2, y, w - 4, 2, C.guldL); }
}
const BILJ = { guld: ['#fff0a0', '#f6cc62', '#c08a30', '#52301e'], rod: ['#ff9a84', '#d2523e', '#8a3b2e', '#fff8ec'], petrol: ['#9ad0d4', '#4a8fa0', '#24505e', '#fff8ec'], gron: ['#c2e07a', '#78b446', '#386c2e', '#fff8ec'],
  gra: ['#d8d0c0', '#b0a898', '#645e58', '#443e3c'], gradde: ['#fff8ec', '#fff1d6', '#cdb688', '#52301e'], mork: ['#6a4c4e', '#4a3436', '#2a1c1e', '#fff1d6'] };
export const biljFarg = (f) => BILJ[f] || BILJ.guld;
// en knapp formad som en biljett: hack i sidorna, perforering och en läpp nertill som trycks in
export function biljett(x, y, w, h, farg = 'guld', o = {}){
  x = r2(x); y = r2(y); w = r2(w); h = r2(h); const f = BILJ[farg] || BILJ.guld, ner = o.ner ? 2 : 0, my = r2(y + h / 2 - 4);
  rekt(x + 2, y, w - 4, h, C.mork); rekt(x, y + 2, w, h - 4, C.mork);
  rekt(x + 2, y + 2 + ner, w - 4, h - 4 - ner, f[2]); rekt(x + 2, y + 2 + ner, w - 4, h - 8, f[1]); rekt(x + 4, y + 2 + ner, w - 8, 2, f[0]); rekt(x + 2, y + 4 + ner, 2, h - 12, f[0]);
  rekt(x, my, 4, 8, C.mork); rekt(x + w - 4, my, 4, 8, C.mork); rekt(x, my + 2, 2, 4, 'rgba(255,241,214,.25)');
  if(o.perf){ for(let j = 6; j < h - 8; j += 6) rekt(x + o.perf, y + j + ner, 2, 2, f[2]); }
}
// en mörk skylt med guldkant (räknare och etiketter)
export function skylt(x, y, w, h, o = {}){ x = r2(x); y = r2(y); w = r2(w); h = r2(h); rekt(x + 2, y, w - 4, h, C.mork); rekt(x, y + 2, w, h - 4, C.mork); rekt(x + 2, y + 2, w - 4, h - 4, o.kant || C.guldD); rekt(x + 2, y + 2, w - 4, 2, o.kantL || C.guld); rekt(x + 4, y + 4, w - 8, h - 8, o.fyll || C.mork2); }
// stapel mot nästa mål
export function stapel(x, y, w, h, andel, farg = C.guld){ x = r2(x); y = r2(y); w = r2(w); h = r2(h); rekt(x, y, w, h, C.mork); rekt(x + 2, y + 2, w - 4, h - 4, '#5a4244'); const b = r2(Math.max(0, Math.min(1, andel)) * (w - 4)); if(b > 0){ rekt(x + 2, y + 2, b, h - 4, farg); rekt(x + 2, y + 2, b, 2, 'rgba(255,255,255,.35)'); } }
export function prick(x, y){ x = r2(x); y = r2(y); rekt(x + 2, y, 8, 12, C.mork); rekt(x, y + 2, 12, 8, C.mork); rekt(x + 2, y + 2, 8, 8, C.rod); rekt(x + 2, y + 2, 4, 2, '#ff9a84'); }

// ---------- tryckytor ----------
// Varje bildruta fylls listan på nytt. Den som ritas sist ligger överst. lager: 0 världen, 1 HUD, 2 ruta, 3 guiden.
// A = det spel.js erbjuder rutorna (öppna, stäng, flyg …). X = det som visas just nu.
export const A = {};
export const X = { modal: null, ko: [], koT: 0, cam: { y: 0, mal: null }, flyg: [], fx: [], konf: [], toast: null, place: null, skak: 0, studs: { mynt: 0, stj: 0, bilj: 0 }, snabb: false, fira: null, scrollRuta: null, forstaPass: false, prat: [] };
export const KN = [];
export const UI = { lager: 0, klipp: null, ned: null };
export function yta(id, x, y, w, h, fn, o = {}){
  if(UI.klipp){ const k = UI.klipp; if(y + h / 2 < k.y || y + h / 2 > k.y + k.h) return null; }
  const k = { id, x, y, w, h, fn, lager: o.lager ?? UI.lager, ...o }; KN.push(k); return k;
}
export const nedtryckt = (id) => UI.ned === id;
// biljettknapp med text och (valfritt) ikon. Minst 44 pt hög tryckyta även om knappen ritas lägre.
export function knapp(id, x, y, w, h, etikett, fn, o = {}){
  const ner = nedtryckt(id); biljett(x, y, w, h, o.farg || 'guld', { ner, perf: o.perf });
  const f = biljFarg(o.farg || 'guld'), cy = y + h / 2 + (ner ? 2 : 0) - 1;
  if(o.ik){ const tw = Math.min(w - 44, textBredd(etikett, o.size || 15, true)), x0 = x + (w - tw - 32) / 2; ik(o.ik, x0, cy - 14); text(etikett, x0 + 32, cy, { size: o.size || 15, bold: true, farg: f[3], max: w - 46 }); }
  else text(etikett, x + w / 2, cy, { size: o.size || 15, bold: true, farg: f[3], align: 'center', max: w - 14 });
  const hh = Math.max(44, h); return yta(id, x, y - (hh - h) / 2, w, hh, fn, o);
}
// stäng-krysset: 44×44 i rutans övre högra hörn
export function kryss(id, x, y, fn){ biljett(x + 6, y + 6, 32, 32, 'rod', { ner: nedtryckt(id) }); ik('kryss', x + 8, y + 7 + (nedtryckt(id) ? 2 : 0)); return yta(id, x, y, 44, 44, fn); }
export const ikL = (namn, x, y) => rit(G.ikonLiten(namn), x, y);              // 18×18 skärmpixlar, för text
// text med små ikoner i raden: delar = ['238/300', { ik: 'stjarna' }, 'till Salong 3']. stor: 1 = stor ikon (28)
export function textIk(delar, x, y, o = {}){
  const size = o.size || 14; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`;
  const br = delar.map(d => typeof d === 'string' ? g.measureText(d).width : (d.stor ? 32 : 22)); const tot = br.reduce((a, b) => a + b, 0);
  let cx = o.align === 'right' ? x - tot : o.align === 'center' ? x - tot / 2 : x;
  delar.forEach((d, i) => { if(typeof d === 'string') text(d, cx, y, { ...o, align: 'left', max: 0 }); else if(d.stor) ik(d.ik, cx + 2, y - 15); else ikL(d.ik, cx + 2, y - 10); cx += br[i]; });
  return tot;
}
