# Beslut – Idle Cinema: Popcorn Empire

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-21: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

## 2026-12-21 – start
- Startsignalen kom via SendMessage från tornet (start-1797881085355.txt).
- Namnet reserverat i App Store Connect: «Idle Cinema: Popcorn Empire», Apple ID **6850369907**, bundle-id `io.eightbitcat.idlecinemapopcornempire`, primärspråk en-US. App Privacy «samlar inget» (statistik och kompisar läggs till före inskick), DSA = false. Servern blir `cinema.8bitcat.io` (ledig 21 dec).
- Grund: byggkedjan (app/, asc/, ios-linux/, server/, tools/) och klientmodulerna stats8, flerspel8, vanner, plattform, ljud, i18n och kit är kopierade från Fitness Tycoon: Idle Gym (samma dag, Drömgården-stilen). Själva spelet (spellogik, grafik, menyer, texter) skrivs nytt. Konceptets förslag att utgå från Pixel Pizzas motor följs inte: Burger Tycoon fick avslag 4.3 för att den var en kopia av Pixel Pizza.
- Grafikstil: pixel enligt konceptet, alltså Drömgården-stilen (kit.js, 1 bildpunkt = 2×2 överallt). Fable ritar allt i kod.

## 2026-12-21 – spelet
- Uppdelning: `varld.js` (biografen som modell, ingen ritning), `ui.js` (biografens formspråk: sammetsrutor med filmremsa, biljettknappar, papperskort), `rutor.js` (alla rutor), `spel.js` (världen på skärmen, guiden, tryck), `data.js` (tabeller) och `grafik.js` (all grafik i kod). Ingen kod från gymmets spel.js, data.js eller grafik.js är kvar.
- Vyn: biografen ses snett uppifrån som ett hus man bläddrar i. Lobbyn ligger längst ner mot gatan, salongerna och de andra rummen staplas ovanpå och nås genom en korridor till höger. Publiken går ut genom en egen dörr i salongens vänstra vägg.
- De tio nivåerna: Kvartersbion, Stadsbion, Biocentret, Filmhuset, Multiplexen, Biopalatset, Stjärnbion, Galabiografen, Takbion och Premiärpalatset. Nivån styrs av stjärnor (0, 40, 300, 2 000, 12 000, 28 000, 50 000, 80 000, 118 000, 155 000).
- Rum utöver salongerna (nya rumstyper per nivå): Arkadhörnan (nivå 3), Vänthallen som ger två rader golv till i lobbyn (nivå 4), Kalasrummet (nivå 6), VIP-loungen (nivå 8) och Drive-in på taket (nivå 9). Salong 2–5 öppnas på nivå 2, 3, 5 och 7.
- Filmerna är 20 påhittade filmer i fem genrer (stumfilm, komedi, äventyr, rymdepos, skräckkväll) och 10 premiärfilmer. Affischerna ritas i kod ur filmens egna färger och motiv. En affisch kommer efter 2, 6, 14 eller 30 visningar. Fyra affischer i en genre ger en guldduk (+10 % på biljetterna).
- Kvällens premiär är en av de 10 premiärfilmerna, vald av datumet, kl. 18–21 lokal tid: dubbla stjärnor och biljettpriser, och en affisch som bara går att få då.
- Valutor: mynt, stjärnor (ger nivå, går inte att köpa) och guldbiljetter (premium: växlas mot mynt, köper neonskylt och guldpalm, dubblar kassaskåpet).
- Kassaskåpet fylls med 40 % av intäkten per sekund medan spelaren är borta, i högst 8 timmar (16 med Dubbel biljettkassa). Det är den enda rutan som öppnas av sig själv vid start.
- En smutsig salong stoppar inte nästa visning. Den ger färre stjärnor tills den är städad, så att spelet aldrig står still för den som inte hunnit anställa en städare.
- Guiden har sex steg och varje steg väntar på ett riktigt tryck: sälj tre biljetter i kassan, laga popcornmaskinen, tryck Bygg, köp en stolsrad (mynten skänks), starta filmen på duken, städa salongen och hämta dricksen. Den första filmen är kort. Belöningen (100 mynt och 5 guldbiljetter) ges en gång; guiden går att spela om från menyn utan ny belöning.
- Första passet (K13): inga köperbjudanden. Rutan «För lite mynt» visar då bara växling och «Spela vidare», och Röda mattan erbjuds första gången dekorfliken öppnas från och med andra passet. Butiken går ändå att öppna själv hela tiden.
- Premiärpaketet visas en gång, tidigast i tredje passet och direkt efter en fullsatt salong, och gäller i 72 timmar. Regissörens valv står i butiken från nivå 4.
- Biljettsäcken ger mynt för två timmars intäkt, räknat på det högsta av biografens egen takt och nivåns golv. Regissörens valv ger två dygns intäkt på samma sätt (ungefär vad en nivå kostar), en gratis anställning och all dekor från nivå 1–5 i förrådet.
- Pixelify Sans slår ihop «fi» och «fl» till ett tecken som ser ut som ett A («Starta Almen»). All text ritas därför med en osynlig bindehämmare mellan bokstäverna (ui.js). Stjärnan och pilarna finns inte i typsnittet, så de ritas som ikoner.
- Kontraktet mot servern (kompisar): `stjarnor` = biljetter sålda i dag (0–99), `rang` = biografens nivå.
- Ljudnamnen i `spel/audio/manifest.json`: musiken `lobby` och 17 effekter. Saknas en fil är spelet tyst på det stället.
- tools/fp.cjs (gymmets felsökning av salar) är borttagen. tools/storebilder.cjs tar nu biografens fem bilder och granskningsbilden för köpen.

### Mätt 2026-12-21
- `node spel/testa.cjs --snabb --lang sv`: 390×844 och 430×932, 39 bilder per storlek, 203 mätta tryckytor per storlek. K1 (under 44 pt): 0. K2 (under notch eller hemlinje): 0. Fel i konsolen: 0. «Hoppa över» och Guide i menyn: 0 fel.
- K13 i riktig tid (`node spel/testa.cjs --lang sv`): första handlingen och första belöningen (en såld biljett, mynten flyger in) 4,0–4,6 s efter start. Hela guiden klar efter 23 s med snabba tryck.
- Balansen (`node tools/sim.cjs 21 3 6`, provspelare utan köp, 3 pass om 6 minuter per dag): nivå 2 efter 1,5 minuter, nivå 3 efter 7 minuter, nivå 4 efter 18 minuter (dag 1), nivå 5 dag 3, nivå 6 dag 6, nivå 7 dag 8, nivå 8 dag 10, nivå 9 dag 13 och nivå 10 dag 16 (4,8 timmars spel). Med 2 pass om 5 minuter per dag nås nivå 10 dag 29.
- Första passet minut för minut: 170 mynt efter minut 1, 260 efter minut 2, salong 2 (500 mynt) byggd under minut 4. Nästa bygge kostar hela tiden ungefär en minuts intäkt.
- Före ombalanseringen nådde provspelaren nivå 10 redan dag 10 och hade inget kvar att köpa efter dag 5. Priserna på salong 4–5, rummen och personalen höjdes och stjärnkraven räknades om.
- Texter att översätta: 322 par (`node tools/texter.mjs` → tools/texter.json).
- 2026-12-21: Köpen skapade i ASC (READY_TO_SUBMIT): popcorn $0.99, startpaket $1.99, biljettsack $2.99, rodamattan $3.99, dubbelkassa $4.99, valv $9.99, premiar $19.99. Röda mattans svenska text utan ★ (Apple tar inte emot symboler i köpens beskrivning).
- 2026-12-21: Likhetskoll (4.3) mot elva spel: högst 19 % (Fitness Tycoon; Hotel och Hospital 18 %), annars 1–5 %. Det som liknar är de gemensamma modulerna i18n, ljud, plattform och vanner. Gränsen är 30 %.
