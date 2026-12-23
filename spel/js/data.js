// Idle Cinema: Popcorn Empire – spelets tabeller: nivåerna, rummen, sakerna i lobbyn, personalen, filmerna och priserna.
// All text är par [engelska, svenska] (L() i i18n.js väljer).

// ---------- de tio nivåerna ----------
// stj = stjärnor som krävs totalt. oppnar = det viktigaste som nivån öppnar (står i målraden: «238/300 ★ till Salong 3»).
export const NIVAER = [
  { namn: ['Corner Cinema', 'Kvartersbion'], stj: 0, oppnar: ['Screen 1', 'Salong 1'], ger: [['One screen with twelve creaky seats', 'En salong med tolv knarrande stolar']] },
  { namn: ['Town Cinema', 'Stadsbion'], stj: 40, oppnar: ['Screen 2', 'Salong 2'], ger: [['Screen 2', 'Salong 2'], ['Soda machine', 'Läskautomat'], ['Cleaner', 'Städare'], ['Adventure films', 'Äventyrsfilmer']] },
  { namn: ['Cinema Centre', 'Biocentret'], stj: 300, oppnar: ['Screen 3', 'Salong 3'], ger: [['Screen 3', 'Salong 3'], ['Arcade corner', 'Arkadhörnan'], ['Candy counter', 'Godisdisk'], ['Projectionist', 'Maskinist']] },
  { namn: ['Film House', 'Filmhuset'], stj: 2000, oppnar: ['the Waiting Hall', 'Vänthallen'], ger: [['Waiting hall: a bigger lobby', 'Vänthall: större lobby'], ['A second box office', 'En andra biljettkassa'], ['Usher', 'Biovärd'], ['Space epics', 'Rymdepos']] },
  { namn: ['The Multiplex', 'Multiplexen'], stj: 12000, oppnar: ['Screen 4', 'Salong 4'], ger: [['Screen 4', 'Salong 4'], ['A second popcorn machine', 'En andra popcornmaskin'], ['Palm trees', 'Palmer']] },
  { namn: ['Picture Palace', 'Biopalatset'], stj: 40000, oppnar: ['the Party Room', 'Kalasrummet'], ger: [['Birthday party room', 'Kalasrum för födelsedagar'], ['Scary movie nights', 'Skräckkvällar'], ['Fountain', 'Fontän']] },
  { namn: ['Star Cinema', 'Stjärnbion'], stj: 85000, oppnar: ['Screen 5', 'Salong 5'], ger: [['Screen 5', 'Salong 5'], ['A third box office', 'En tredje biljettkassa']] },
  { namn: ['Gala Cinema', 'Galabiografen'], stj: 140000, oppnar: ['the VIP Lounge', 'VIP-loungen'], ger: [['VIP lounge', 'VIP-lounge'], ['Golden star statue', 'Guldstjärna på sockel']] },
  { namn: ['Rooftop Cinema', 'Takbion'], stj: 250000, oppnar: ['the Rooftop Drive-in', 'Drive-in på taket'], ger: [['Drive-in on the roof', 'Drive-in på taket']] },
  { namn: ['Premiere Palace', 'Premiärpalatset'], stj: 500000, oppnar: ['the Red Carpet', 'Röda mattan'], ger: [['The red carpet at the entrance', 'Röda mattan vid entrén'], ['Double stars at every premiere', 'Dubbla stjärnor på varje premiär']] },
];
// vad varje nyhet i «ger» är, i samma ordning: sal, rum:<typ>, sak:<id>, pers:<id>, film eller - (inget). Nivårutan visar pris och väg dit.
export const NIVANY = ['', 'sal sak:lask pers:stad film', 'sal rum:arkad sak:godis pers:maskin', 'rum:vanthall sak:kassa pers:vakt film', 'sal sak:popcorn sak:palm', 'rum:kalas film sak:fontan', 'sal sak:kassa', 'rum:vip sak:staty', 'rum:tak', '- -'].map(a => a.split(' '));
export const NIVAMULT = [1, 1.3, 1.7, 2.3, 3.1, 4.2, 5.6, 7.5, 10, 13.5];        // biljett- och snackspriser per nivå
export const NIVAIPS = [1.5, 4, 12, 30, 70, 150, 300, 600, 1100, 2000];           // lägsta «intäkt per sekund» när köp räknas om till mynt
// balansen 23 dec 2026 (regler 2): stjärnkraven före ändringen. varld.js räknar om en gammal sparfils stjärnor så att den står lika långt in i nivån.
export const REGLER = 2, GAMLASTJ = [0, 40, 300, 2000, 12000, 28000, 50000, 80000, 118000, 155000];
export function nivaAv(stj){ let n = 0; for(let i = 0; i < NIVAER.length; i++) if(stj >= NIVAER[i].stj) n = i; return n; }

// ---------- salongerna ----------
export const SAL_NIVA = [0, 1, 2, 4, 6];                       // nivån (0-räknad) då salong 1–5 får byggas
export const SAL_PRIS = [0, 500, 8000, 300000, 3000000];
const SALF = [1, 6, 60];
export const MAXRADER = 4, PLATSER = 6, MAXDUK = 4;
const RADP = [null, null, null, [90000, 200000], [1500000, 2500000]];
const DUKP = [[250, 1000, 4000, 16000], [1500, 6000, 24000, 96000], [15000, 60000, 200000, 450000], [300000, 700000, 1500000, 3000000], [3000000, 5000000, 8000000, 12000000]];
export const radPris = (sal, rader) => RADP[sal] ? RADP[sal][rader - 2] : Math.round(60 * Math.pow(2.6, rader - 2) * SALF[sal]);
export const dukPris = (sal, duk) => DUKP[sal][duk];
export const DUKMULT = [1, 1.5, 2.2, 3.2, 4.6];                // biljettpriset
export const DUKSTJ = [1, 1.15, 1.3, 1.5, 1.75];               // stjärnorna
export const DUKNAMN = [['Bedsheet screen', 'Lakansduk'], ['Silver screen', 'Silverduk'], ['Wide screen', 'Bredduk'], ['Giant screen', 'Jätteduk'], ['Premiere screen', 'Premiärduk']];
export const BILJETT = 4;                                      // grundpris för en biljett

// ---------- de andra rummen ----------
// ink = mynt per sekund (× nivåns faktor), stj = extra stjärnor i procent. niva är 0-räknad.
export const RUM = {
  arkad: { niva: 2, pris: 3500, rader: 5, ink: 3, stj: 6, ikon: 'fler', namn: ['Arcade Corner', 'Arkadhörnan'], text: ['Guests play while they wait. Earns coins by itself.', 'Publiken spelar medan den väntar. Tjänar mynt av sig själv.'] },
  vanthall: { niva: 3, pris: 60000, rader: 0, ink: 0, stj: 8, ikon: 'rum', namn: ['Waiting Hall', 'Vänthallen'], text: ['Two more rows of floor in the lobby for counters and decor.', 'Två rader golv till i lobbyn för diskar och dekor.'] },
  kalas: { niva: 5, pris: 600000, rader: 5, ink: 30, stj: 8, ikon: 'gava', namn: ['Party Room', 'Kalasrummet'], text: ['Birthday parties with cake. Earns coins by itself.', 'Födelsedagskalas med tårta. Tjänar mynt av sig själv.'] },
  vip: { niva: 7, pris: 4000000, rader: 5, ink: 160, stj: 10, ikon: 'premiar', namn: ['VIP Lounge', 'VIP-loungen'], text: ['Velvet sofas and a bar for the stars of the town.', 'Sammetssoffor och bar för stadens stjärnor.'] },
  tak: { niva: 8, pris: 8000000, rader: 6, ink: 600, stj: 12, ikon: 'duk', namn: ['Rooftop Drive-in', 'Drive-in på taket'], text: ['Cars, night sky and a giant screen on the roof.', 'Bilar, natthimmel och en jätteduk på taket.'] },
};
// figurer som står i rummen (x, y i rutor från rummets golv, riktning)
export const RUMFOLK = { arkad: [[1.8, 0.9, 1], [3.2, 0.9, 1], [5.9, 0.9, 1], [7.6, 2.6, 2], [1.4, 4.1, 1]], kalas: [[2.4, 2.2, 2], [4.3, 3.9, 1], [6.2, 3.9, 1], [8.3, 2.2, 3], [5.2, 1.2, 0]], vip: [[2.2, 1.5, 0], [3.3, 1.5, 0], [6.6, 2.2, 1], [8.2, 2.2, 1], [2.8, 4.0, 0]], tak: [[4.3, 4.3, 1], [3.2, 2.2, 1], [8.6, 4.6, 1]] };

// ---------- sakerna i lobbyn ----------
// typ: 'disk' säljer något, 'dekor' ger trivsel. w×h i rutor. niva (0-räknad) = när den går att köpa.
// max(niva) = hur många man får ha. sal = mynt per såld vara på nivå 1. gar = publiken kan gå på den.
export const SAKER = {
  kassa:   { typ: 'disk', w: 2, h: 1, pris: 2500, niva: 0, max: (n) => n >= 6 ? 3 : n >= 3 ? 2 : 1, ikon: 'kassa', namn: ['Box Office', 'Biljettkassa'], text: ['Sells tickets. Tap it, or hire a cashier.', 'Säljer biljetter. Tryck på den eller anställ en kassörska.'] },
  popcorn: { typ: 'disk', w: 1, h: 1, pris: 900, niva: 0, max: (n) => n >= 4 ? 2 : 1, sal: 3, andel: 0.7, ikon: 'popcorn', namn: ['Popcorn Machine', 'Popcornmaskin'], text: ['Most guests want popcorn.', 'De flesta vill ha popcorn.'] },
  lask:    { typ: 'disk', w: 1, h: 1, pris: 180, niva: 1, max: (n) => n >= 5 ? 2 : 1, sal: 2, andel: 0.55, ikon: 'lask', namn: ['Soda Machine', 'Läskautomat'], text: ['A cold drink for the film.', 'Något kallt att dricka till filmen.'] },
  godis:   { typ: 'disk', w: 2, h: 1, pris: 1200, niva: 2, max: () => 1, sal: 5, andel: 0.4, ikon: 'godis', namn: ['Candy Counter', 'Godisdisk'], text: ['Glass jars full of sweets.', 'Glasburkar fulla med godis.'] },
  guldpop: { typ: 'disk', w: 1, h: 1, pris: 0, niva: 0, max: () => 1, sal: 9, andel: 0.7, kop: 'startpaket', ikon: 'popcorn', namn: ['Golden Popcorn Machine', 'Guldpopcornmaskin'], text: ['From the Premiere Pack. Sells popcorn for three times the price.', 'Från Premiärpaketet. Säljer popcorn för tre gånger priset.'] },
  vaxt:    { typ: 'dekor', w: 1, h: 1, pris: 40, niva: 0, triv: 1, ikon: 'dekor', namn: ['Potted Plant', 'Krukväxt'] },
  bank:    { typ: 'dekor', w: 2, h: 1, pris: 90, niva: 0, triv: 2, ikon: 'stol', namn: ['Velvet Bench', 'Sammetsbänk'] },
  affisch: { typ: 'dekor', w: 1, h: 1, pris: 160, niva: 1, triv: 2, ikon: 'film', namn: ['Poster Stand', 'Affischställ'] },
  lampa:   { typ: 'dekor', w: 1, h: 1, pris: 400, niva: 2, triv: 3, ikon: 'premiar', namn: ['Floor Lamp', 'Golvlampa'] },
  matta:   { typ: 'dekor', w: 2, h: 2, pris: 900, niva: 3, triv: 4, gar: 1, ikon: 'rum', namn: ['Lobby Rug', 'Lobbymatta'] },
  palm:    { typ: 'dekor', w: 1, h: 1, pris: 3000, niva: 4, triv: 5, ikon: 'dekor', namn: ['Palm Tree', 'Palm'] },
  fontan:  { typ: 'dekor', w: 2, h: 2, pris: 20000, niva: 5, triv: 10, ikon: 'lask', namn: ['Fountain', 'Fontän'] },
  staty:   { typ: 'dekor', w: 1, h: 1, pris: 150000, niva: 7, triv: 15, ikon: 'stjarna', namn: ['Golden Star', 'Guldstjärna'] },
  neon:    { typ: 'dekor', w: 1, h: 1, bilj: 25, niva: 0, triv: 8, ikon: 'popcorn', namn: ['Neon Sign', 'Neonskylt'] },
  guldpalm:{ typ: 'dekor', w: 1, h: 1, bilj: 60, niva: 0, triv: 15, ikon: 'dekor', namn: ['Golden Palm', 'Guldpalm'] },
  rodmatta:    { typ: 'dekor', w: 2, h: 2, pris: 0, niva: 0, triv: 6, gar: 1, kop: 'rodamattan', ikon: 'premiar', namn: ['Red Carpet', 'Röd matta'] },
  guldrep:     { typ: 'dekor', w: 2, h: 1, pris: 0, niva: 0, triv: 6, kop: 'rodamattan', ikon: 'premiar', namn: ['Golden Rope', 'Guldrep'] },
  stralkastare:{ typ: 'dekor', w: 1, h: 1, pris: 0, niva: 0, triv: 6, kop: 'rodamattan', ikon: 'premiar', namn: ['Spotlight', 'Strålkastare'] },
  fotovagg:    { typ: 'dekor', w: 2, h: 1, pris: 0, niva: 0, triv: 6, kop: 'rodamattan', ikon: 'premiar', namn: ['Photo Wall', 'Fotovägg'] },
  // festivalens saker (festival.js). De måste finnas här: varld.js läser sparfilen och bygger lobbyn innan festival.js har laddats,
  // och en sparfil med en utställd festivalpalm stoppade annars hela spelet vid start (fel i 1.1.0).
  festpalm: { typ: 'dekor', w: 1, h: 1, pris: 0, niva: 0, triv: 10, kop: 'festival', ikon: 'stjarna', namn: ['Festival Palm', 'Festivalpalm'] },
  festskylt: { typ: 'dekor', w: 1, h: 1, pris: 0, niva: 0, triv: 6, kop: 'festivalpass', ikon: 'premiar', namn: ['Festival Sign', 'Festivalskylt'] },
  festmatta: { typ: 'dekor', w: 2, h: 2, pris: 0, niva: 0, triv: 6, gar: 1, kop: 'festivalpass', ikon: 'premiar', namn: ['Festival Carpet', 'Festivalmatta'] },
};
export const MAXDEKOR = 4;                                      // högst fyra av varje dekor
export const MAXDISK = 15;                                      // diskarnas högsta nivå (utseendet ändras till nivå 5)
export const DISKMULT = [0, 1, 1.8, 3, 5, 8, 9, 10, 11, 12, 13.5, 14.5, 15.5, 16.5, 17.5, 19];   // vad en disk tar betalt på nivå 1–15
export const sakPris = (id, antal) => Math.round(SAKER[id].pris * Math.pow(SAKER[id].typ === 'dekor' ? 1.6 : 12, antal));
export const diskUppPris = (id, niva) => Math.round(Math.max(120, SAKER[id].pris || 900) * 1.6 * Math.pow(8, Math.min(niva, 3) - 1) * Math.pow(3, Math.max(0, Math.min(niva, 5) - 3)) * Math.pow(1.5, Math.max(0, Math.min(niva, 10) - 5)) * Math.pow(1.3, Math.max(0, niva - 10)));
export const kassaUppPris = (niva) => Math.round(400 * Math.pow(10, Math.min(niva, 3) - 1) * Math.pow(5, Math.max(0, Math.min(niva, 5) - 3)) * Math.pow(1.5, Math.max(0, Math.min(niva, 10) - 5)) * Math.pow(1.3, Math.max(0, niva - 10)));
export const KASSAMULT = [0, 1, 1.15, 1.3, 1.5, 1.75, 1.8, 1.85, 1.9, 1.95, 2, 2.05, 2.1, 2.15, 2.2, 2.25];          // en finare kassa tar lite mer betalt per biljett

// ---------- personalen ----------
// niva = när rollen öppnas (0-räknad). Varje steg kostar pris × faktor^steg.
export const PERSONAL = {
  kassa:  { niva: 0, pris: 150, faktor: 7, max: 6, ikon: 'kassa', namn: ['Cashier', 'Kassörska'], text: ['Sells tickets by herself: {0} per second.', 'Säljer biljetter själv: {0} i sekunden.'], takt: [0, 0.5, 0.9, 1.5, 2.4, 3.6, 5.5] },
  stad:   { niva: 1, pris: 400, faktor: 10, max: 4, ikon: 'kvast', namn: ['Cleaner', 'Städare'], text: ['Cleans the screens and collects the tips: {0} s per screen.', 'Städar salongerna och hämtar dricksen: {0} s per salong.'], tid: [0, 8, 5, 3, 1.5] },
  maskin: { niva: 2, pris: 2500, faktor: 10, max: 4, ikon: 'film', namn: ['Projectionist', 'Maskinist'], text: ['Shorter breaks: {0} % more showings.', 'Kortare pauser: {0} % fler visningar.'], fler: [0, 12, 25, 40, 60] },
  vakt:   { niva: 3, pris: 9000, faktor: 9, max: 4, ikon: 'folk', namn: ['Usher', 'Biovärd'], text: ['Shows guests to their seats: {0} % more stars.', 'Visar publiken till platserna: {0} % fler stjärnor.'], stj: [0, 6, 12, 20, 30] },
};
export const personalPris = (id, steg) => Math.round(PERSONAL[id].pris * Math.pow(PERSONAL[id].faktor, steg));

// ---------- filmerna (alla påhittade) ----------
// krav = så många visningar som behövs för att affischen ska hamna i samlingen
export const GENRER = [
  { id: 'stum', niva: 0, ljud: 'skratt', prat: 'ha', namn: ['Silent films', 'Stumfilm'] },
  { id: 'komedi', niva: 0, ljud: 'skratt', prat: 'ha', namn: ['Comedies', 'Komedi'] },
  { id: 'aventyr', niva: 1, ljud: 'jubel', prat: 'st', namn: ['Adventures', 'Äventyr'] },
  { id: 'rymd', niva: 3, ljud: 'jubel', prat: 'st', namn: ['Space epics', 'Rymdepos'] },
  { id: 'skrack', niva: 5, ljud: 'flamt', prat: 'ut', namn: ['Scary nights', 'Skräckkväll'] },
];
const film = (genre, nr, motiv, namn) => ({ id: genre + nr, genre, nr, motiv, namn, krav: [2, 6, 14, 30][nr] });
export const FILMER = [
  film('stum', 0, 'hatt', ['The Runaway Hat', 'Hatten som rymde']), film('stum', 1, 'mane', ['Moonlight Waltz', 'Månskensvalsen']),
  film('stum', 2, 'sax', ['The Clumsy Barber', 'Den fumlige barberaren']), film('stum', 3, 'tag', ['Train to Nowhere', 'Tåget till Ingenstans']),
  film('komedi', 0, 'tarta', ['The Great Pie Party', 'Det stora tårtkalaset']), film('komedi', 1, 'hund', ['My Dog the Mayor', 'Min hund är borgmästare']),
  film('komedi', 2, 'banan', ['Banana Bandits', 'Bananligan']), film('komedi', 3, 'ring', ['Oops, Wrong Wedding', 'Hoppsan, fel bröllop']),
  film('aventyr', 0, 'kompass', ['The Lost Compass', 'Den försvunna kompassen']), film('aventyr', 1, 'tempel', ['Temple of Sand', 'Sandtemplet']),
  film('aventyr', 2, 'skepp', ['Captain Saltspray', 'Kapten Saltstänk']), film('aventyr', 3, 'berg', ['Dragon Peak', 'Draktoppen']),
  film('rymd', 0, 'hamn', ['Star Harbor', 'Stjärnhamnen']), film('rymd', 1, 'planet', ['Orbit Nine', 'Omlopp nio']),
  film('rymd', 2, 'komet', ['The Last Comet', 'Den sista kometen']), film('rymd', 3, 'raket', ['Nebula Riders', 'Nebulosaryttarna']),
  film('skrack', 0, 'vind', ['The Creaking Attic', 'Den knarrande vinden']), film('skrack', 1, 'spoke', ['Midnight Popcorn', 'Midnattspopcorn']),
  film('skrack', 2, 'dimma', ['Fog over Hollow Hill', 'Dimma över Ihåliga kullen']), film('skrack', 3, 'fladder', ['The Bat on the Stairs', 'Fladdermusen i trappan']),
];
const prem = (nr, motiv, namn) => ({ id: 'premiar' + nr, genre: 'premiar', nr, motiv, namn, krav: 1 });
// kvällens premiär: en per dag i tur och ordning (kl. 18–21 lokal tid)
export const PREMIARER = [
  prem(0, 'stjarna', ['The Golden Reel', 'Den gyllene filmrullen']), prem(1, 'rida', ['The Velvet Curtain', 'Sammetsridån']), prem(2, 'lykta', ['City of Lanterns', 'Lyktornas stad']),
  prem(3, 'ur', ['The Clockmaker\'s Secret', 'Urmakarens hemlighet']), prem(4, 'plan', ['Paper Planes', 'Pappersflygplan']), prem(5, 'val', ['A Whale in the Sky', 'En val i skyn']),
  prem(6, 'fyr', ['The Seventh Lighthouse', 'Den sjunde fyren']), prem(7, 'robot', ['Robot Tango', 'Robottango']), prem(8, 'sno', ['Snow over the Cinema', 'Snö över biografen']), prem(9, 'raket', ['Popcorn to the Moon', 'Popcorn till månen']),
];
export const FORSTA = { id: 'forsta', genre: 'premiar', nr: 1, motiv: 'rida', namn: ['First Premiere', 'Första premiären'], krav: 0 };
export const ALLAFILMER = [...FILMER, ...PREMIARER, FORSTA];
export const filmMed = (id) => ALLAFILMER.find(f => f.id === id);
export const PREMIAR_FRAN = 18, PREMIAR_TILL = 21;
// s7: säsongspremiärerna (jul, nyår, alla hjärtans dag) går före den vanliga turordningen. sasong.js sätter kroken.
export const PREMIARKROK = { sasong: null };
export function kvallensPremiar(t = Date.now()){ const sp = PREMIARKROK.sasong?.(t); if(sp) return sp; const d = new Date(t), dag = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); return PREMIARER[((dag % PREMIARER.length) + PREMIARER.length) % PREMIARER.length]; }
export const arPremiar = (t = Date.now()) => { const h = new Date(t).getHours(); return h >= PREMIAR_FRAN && h < PREMIAR_TILL; };

// ---------- dagens gåva: sju kort, ett per dag man spelar ----------
// mynt = minuter av biografens intäkt, bilj = guldbiljetter
export const DAGKORT = [{ mynt: 4 }, { mynt: 6 }, { bilj: 5 }, { mynt: 10 }, { bilj: 12 }, { mynt: 15 }, { mynt: 30, bilj: 25 }];

// ---------- m3: små mål mellan nivåerna ----------
// typ (film = visningar, bilj = sålda biljetter, full = fullsatta visningar) och antal. Efter listan går de tre sista runt.
export const DELMAL = [{ typ: 'film', n: 3 }, { typ: 'bilj', n: 20 }, { typ: 'film', n: 5 }, { typ: 'bilj', n: 40 }, { typ: 'full', n: 1 }, { typ: 'film', n: 8 }, { typ: 'bilj', n: 80 }, { typ: 'full', n: 2 }];
export const DELTEXT = { film: ['Show films: {0}/{1}', 'Visa filmer: {0}/{1}'], bilj: ['Sell tickets: {0}/{1}', 'Sälj biljetter: {0}/{1}'], full: ['Full houses: {0}/{1}', 'Fullsatta visningar: {0}/{1}'] };
export const DELMAL_SEK = 20;                                   // belöningen: så många sekunders intäkt (minst 15 mynt)

// ---------- tider ----------
export const FILMTID = 20, INSLAPP = 14, KASSASKAP_TIM = 8, BORTA_ANDEL = 0.4, SKAP_FULLT = 4 * 3600, GANGFART = 2.7, FOLKTAK = 34;
export const NAMN_A = ['Velvet', 'Golden', 'Midnight', 'Starry', 'Happy', 'Grand', 'Royal', 'Sunny', 'Lucky', 'Cosy'], NAMN_B = ['Reel', 'Popcorn', 'Matinee', 'Curtain', 'Ticket', 'Projector', 'Balcony', 'Premiere', 'Marquee', 'Usher'];
