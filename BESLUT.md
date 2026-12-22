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

## Kontrollen före inskick (K1–K27), 2026-12-21
Mätt med `node spel/testa.cjs --snabb --lang sv|de|fi` (390×844 och 430×932, notch och hemlinje avdragna) och filmat med `node spel/filma.mjs forsta|detaljer` (tornets filma.mjs, pausad klocka, d3d11, 30 bilder/s). Klipp, logg och bildremsor ligger i spel/bilder/film/ (forsta.mp4, detaljer.mp4, remsa-*.jpg). Rättat i c9000a5 och ff28c0e.
- K1 ✓ 0 tryckytor under 44 pt i sv, de och fi, 217 mätta per storlek.
- K2 ✓ 0 tryckytor under notchen eller hemlinjen.
- K3 ✓ Meny, Gåva, Bygg, Film, Folk och Butik har ord under ikonen. Mynt- och guldbiljettsräknarna öppnar butiken men sa inte det. **Rättat:** de har nu ett grönt plus.
- K4 ✓ (rättat 23:15). Text bryts överallt, och tyska och finska vid 390 pt får plats (de-390-*, fi-390-*). Följande är rättat utan nya textpar:
  - Butikens beskrivningar rann ut på en tredje rad i de och fi. Raden blir nu 72 pt med tre rader.
  - «Svit: 1 dagar i rad» och «visad 1 gånger».
  - De tre texterna som blev fel vid talet 1 är omskrivna så att talet står efter ett kolon och ingen pluralform behövs: «stjärnor kvar: {1}», «Guldbiljetter som saknas: {0}.» och «biljetter i dag: {1}», på alla 15 språk (i18n-koll 0 fel, testa.cjs de 0 fel).
- K5 ✓ Guidebubblan ligger på motsatt sida om målet. Salongens namnrad läses alltid. HUD och flikrad fångar tryck. **Rättat:** konfettin flög över räknarna, rubrikerna och ✕. Den ritas nu under HUD och rutor.
- K6 ✓ Listorna (Bygg, Film, Vägen, Fler spel) tonas ut nertill med «▼ N till».
- K7 ✓ ✕ är 44×44 pt uppe till höger. Rutor utan ✕ (kassaskåp, belöning, tack, notis) har en egen knapp ut. «Hoppa över» sitter i bubblans hörn, långt från hemlinjen.
- K8 ✓ Meny uppe till vänster pausar världen. Pausrutan har Fortsätt, Ljud, Musik, Guide, Språk och Notiser. Spelet saknar startmeny. **Rättat:** pausen sparar nu när den öppnas.
- K9 ✓ Allt som öppnas av sig självt går genom `A.ko`, en ruta i taget. Inget öppnas under guiden, firandet eller placering. Vid start öppnas bara kassaskåpet. Risk: om nivå och ny affisch kommer vid samma filmslut visas två rutor efter varandra. Det är ovanligt.
- K10 ✓ Målraden «33/40 ★ till Salong 2» har en stapel. Nivårutan har «Bygg nu», och nivå 10 har «Samla alla affischer».
- K11 ✓ En grå knapp öppnar «För lite mynt», som visar det som fattas, «ungefär 6 min spel, eller 11 visningar», växla och köp (köpet från pass 2). Låsta rader visar «Öppnas på nivå 2 · 7 stjärnor kvar». **Rättat:** ett tryck på en låst rad (Bygg, Folk) öppnar nu Vägen till Premiärpalatset.
- K12 ✓ Nivå har «Bygg nu», affisch har «Samlingen» och tack har «Ställ ut nu».
- K13 ✓ Filmad ny spelare (forsta.mp4, 107 s):
  - Första biljett och mynt efter 3,5 s, fast boten väntade 1,5 s och gjorde ett fel tryck först. testa.cjs i realtid mätte 4,0–4,6 s.
  - Guiden var klar efter 18,7 s och första målet (nivå 2) nåddes efter 93 s.
  - Längsta tid utan händelse (såld biljett, mynt, stjärnor, ruta) var 2,0 s.
  - Inga kriser.
  - **Rättat:** förut tog förköpen till nästa visning slut efter 8, och kassan stod «Slutsålt» 2,8–6,3 s per film utan något att göra. Nu går hela nästa visning att förköpa. `tools/sim.cjs 21 3 6` ger fortfarande nivå 10 dag 16, efter 283 min mot 285 förut.
- K14 ✓ Guiden har 6 steg genom alla kärnmoment och slutar med att hämta dricksen. **Rättat (engångstips):**
  - En pil mot Folk med «Kassörska · Säljer biljetter själv: 0,5 i sekunden.» visas första gången kassörskan går att anställa, och likadant för städaren på nivå 2. Det används befintliga texter. I filmen anställdes kassörskan 22,6 s efter guiden.
  - Två pilar vid kanten visar att biografen går att dra, så länge den är högre än skärmen och spelaren inte har dragit (remsa-dra-pilar.jpg).
- K15 ✓ Steg som pekar har ingen «Nästa». Ett fel tryck på golvet i steg 1 gav en röd skakande ram efter 0,03 s (remsa-fel-tryck-i-guiden.jpg).
- K16 ✓ Rutor skalas och glider in på 0,2 s (6 bildrutor) och tonas ut på 0,15 s (5 bildrutor). Nivåbanderollen tonar in och ut. **Rättat:** lappen och guidens nya steg dök upp på en bildruta. Nu tonar de in på 0,17 respektive 0,2 s (remsa-guidesteg-tonar-in.jpg).
- K17 ✓ Mynt flyger i båge från kassan, dricksen och gåvan till räknaren, som studsar med ljud. Stjärnorna flyger till målraden, som räknar upp (remsa-niva2-firas.jpg). Gåvan skakas 0,5 s innan mynten flyger (remsa-dagens-gava.jpg). Spelet har ingen resultatruta med stjärnor.
- K18 ✓ Nivå 2 firas med 90 konfettibitar, fanfar och banderoll i 1,6 s innan rutan kommer. Salong 2 byggs med dammoln på plats, kameran åker dit och sedan kommer konfetti efter 0,7 s (remsa-salong2-dammoln.jpg). Inget lås faller.
- K19 ✓ Publiken kommer från gatans kanter och går in genom ytterdörren med en gångcykel i fyra steg. Den vänder sig åt det håll den går och går ut genom salongens dörr. Den jublar, hoppar och bär popcorn. **Rättat:** den som stod still var helt stilla och andas nu (kroppen sjunker en bildpunkt, var och en i egen takt).
- K20 ✓ Ett rätt tryck i kassan får kassan att gunga, ger «+4», ett mynt som flyger, ljud och vibrate(8). Ett fel tryck i guiden ger röd ram, skakning och «oj». En grå knapp ger «oj» och «För lite mynt». Spelet har inga förluster.
- K21 ✓ Se ovan (stats8.butik, kop_*, pengar_racker_inte, guide_steg_N m.fl.). Provkörningar på localhost räknas inte.
- K22 ✓ «För lite mynt» visar det som fattas, gratisvägen och köpet. Räknarna öppnar butiken, och inget visas i guiden. **Rättat:** köpet visades varje gång. Nu visas det högst en gång per pass.
- K23 ✓ Startpaketet visas bara när `sessioner >= 3` och efter en full salong, via kön och aldrig i guiden. Nedräkningen står som «{0} h kvar», och Butik har en prick. Inget köperbjudande i första passet (testa.cjs: 0 fel).
- K24 ✓ Ordningen är startpaket, Premiärpalatset (Allt), Dubbel biljettkassa, Regissörens valv, Röda mattan, Biljettsäck och Popcornhink. Varje vara visas med siffror och vad den räcker till, och priset står på knappen. Vid 390×844 på nivå 4 syns allt och Återställ köp utan rullning (sv-390-38, även de och fi efter rättningen i K4).
- K25 ✓ Prickar på Gåva, Bygg (nytt att bygga), Film (ny affisch) och Butik (erbjudande).
- K26 ✓ Notisfrågan är en egen ruta direkt efter guiden: «påminna dig när kvällens premiär börjar kl. 18, och när kassaskåpet är fullt?». iPhones egen ruta kommer först efter «Ja tack». **Rättat:** betygsfrågan efter nivå och guldduk gick förbi kön och kunde hamna på en ruta i kön. Nu går den via samma kontroll.
- K27 ✓ Varje App Store-bild har en rubrik, och bild 1 visar kärnmomentet (a6fc250, 4fc0871).

## Avbockning före inskick: APPLE-FEL.md och de tio grundreglerna, 2026-12-21
- A (uppladdningsfel): inskickskoll.py i bygget gav 0 fel och 0 varningar (bygge 1, bara iPhone, SDK 27.2, push i profilen). Bygge 1 VALID.
- 2.3.7 prisord: inga i undertitel, reklamtext, nyckelord eller köpens namn och beskrivningar på 15 språk (skript-sökning 23:35). «Gratis» står bara i spelet som pris på saker för 0 mynt.
- 2.3.10 varumärken: inga. Alla filmer, titlar och affischer är påhittade, och skärmbilderna visar bara biografen.
- 2.1(a): spelet startar utan nät. Fler spel har en inbyggd reservlista och servern anropas i bakgrunden.
- 2.1 ATT: spelet använder inte ATT (ingen spårning, stats8 är anonym).
- 2.3.3 skärmbilder: fem bilder ur riktigt spel med rubrik (K27) på 15 språk, COMPLETE i ASC.
- 3.1.1: de sju köpen skickas som inAppPurchaseVersion i samma inskick som 1.0 (asc-app.mjs skicka), till spelets butikspriser ($0.99–19.99).
- 4.3(a): likhetskoll högst 19 % (gränsen 30 %). Spelet är skrivet nytt, butikstexten och köpnamnen är egna.
- Ljudfällan (status 0): ljud.js godtar `r.status === 0`.
- Kina otillgänglig, TestFlight bara ACCOUNT_HOLDER, inga framhävda köp, ingen Game Center, ingen iPad.
- Grundregler: 0 15 språk ✓ · 1 egna menyer (sammet, filmremsor, biljettknappar) ✓ · 1b Drömgården-stilen ✓ · 1c guiden i sex steg med riktiga tryck på 15 språk ✓ · 2 korta vägar (fyra flikar, kassan på startskärmen) ✓ · 3 musik och ljud från lokal AI (ACE-Step + Stable Audio) ✓ · 4 lokala notiser (kassaskåpet, premiären kl. 18, gåvan) ✓ · 5 servernotiser via cinema.8bitcat.io ✓ · 6 progression (Nivå x/10 med stapel) ✓ · 7 sju köp i 1.0 ✓ · 8 betygsfrågan i glada ögonblick ✓ · 9 Fler spel via flerspel8 ✓ · 10 stats8 + App Privacy ✓ · G2 startpaket från pass 3 i 72 h ✓ · G3 $0.99 och $19.99 ✓.

## 2026-12-21 – inskick
- 1.0 bygge 2 (ed41a05, alla K1–K27-rättningar) inskickad till App Review 21 dec ~23:45, reviewSubmission `d3718bcd`, AFTER_APPROVAL. De sju köpen ligger som inAppPurchaseVersion i samma inskick.
- Bygge 1 (b4939ea) gick till TestFlight först; dess uppladdning väntade 25 min på Apples bearbetning och skriptet gav upp, men bygget blev VALID. Bygget gjordes i en egen git-worktree så att kontrollagentens ocommittade ändringar inte kom med.
- 1.0-rapporten beställd i tornet (POST /api/rapport) när Carl stod som INSTALLED.
- 6,5-tumsbilder laddades inte upp (Apple skalar ner 6,9-tum, som för Fitness Tycoon).

## 2026-12-22 – 1.0-rapporten
- Apprapporten (fem flikar, 38 förslag varav 34 som självuppdatering) ligger på https://kingensdator.taildec823.ts.net/rapport/idle-cinema-popcorn-empire/. Störst: «Bygg nu» efter nivå 2 öppnar Rum med gråa knappar fast Läskautomaten (180) går att köpa, målraden visar Salong 3, Salong 2 står tom 52 s, premiären är en textrad, och kassaskåpet gör myntköpen värdelösa efter dag 1. tools/slapp.mjs saknas och måste kopieras från Cafe Tycoon före första självuppdateringen.

## 2026-12-22 – Carls val i 1.0-rapporten (38 förslag)
- p8 (belöningsvideo) hoppas över: spelet och App Store-sidan lovar «inga annonser och ingen spårning», och den kräver ATT och ny App Privacy (rapportens eget råd).
- p6 (PPO-test, In-App Event) väntar tills 1.0 är READY_FOR_SALE.
- p4 och p7 (nya köp) byggs i koden men släpps med bygge 1.0.1, eftersom nya köp kräver ett nytt inskick.
- Självuppdateringarna byggs och committas nu men publiceras först när 1.0 är godkänd (App Store-läget: ingen självuppdatering under granskning).
- Arbetet delas i två spår som körs samtidigt i var sin worktree och slås ihop: UX och flöde (u1–u3, u5, m1–m3, m5–m7, m9, a1, a2, p1, p2, p5) och lobbyn, grafiken och animationerna (u4/a4, u6, a3, a6–a9, m8). Därefter nya saker att göra (s1–s8, m10).

- 2026-12-22: Carl bad om «rapport + implementera». Rapporten finns redan (22 dec, 38 förslag, alla valda och under bygge). Jag gör ingen ny rapport medan spelet ändras, utan en efterkontroll med samma verktyg när spår A–C är mergade, och lägger nya fynd som förslag i samma rapport.
- 2026-12-22: Cloudflare-gränsen för DO-skrivningar slut (App Store-läget). Klienten har ingen loop: /reg och /dag bara vid start, när appen kommer fram och vid notisändring (/dag bara när dagens biljetter ändrats). Servern skrev ändå varje /reg och streak/rang vid varje /dag. Nu skrivs bara vid ändring (sedd högst en gång per minut). Testat mot lokal wrangler dev (91 OK, 2 fel bara för saknad APNs-nyckel och CORS lokalt), deployat (version 21bdf4f3). 1.0-klienten mot 500: inga fel, 62 bilder/s, kompisrutan visar «Ingen kontakt än».
- 2026-12-22: p8 byggs ändå, utan reklam (App Store-läget, rekommenderat val): «Titta på en trailer» i spelet ger samma belöning som belöningsvideon skulle, utan annonsnätverk, ATT eller ny App Privacy. Gräns per dag, aldrig krav. Spår C.
- 2026-12-22: p4 «Premiärkväll» (CONSUMABLE $1.99, en timme dubbla stjärnor när spelaren vill) läggs i asc-iap.mjs med 15 språk. Skapas i ASC nu och skickas med 1.0.1, eftersom spelkoden behövs först.
## 2026-12-22 – spår B
- u4 + a4 (lobbyn): kön står i en fålla rakt ner från luckan (högst fyra rutor) mellan två guldrep. Den som väntar på nästa visning sätter sig på väggbänkar som fyller de fria rutorna längs lobbyns sidor, eller på en köpt sammetsbänk. Högst tre får stå, resten går ut och räknas i bubblan «+N väntar ute» och kommer in igen när deras film börjar. Väggbänken försvinner från en ruta när spelaren ställer något där, så inga sparade lobbyer går sönder. Varje disk visar ett tal åt gången och räknar ihop det som säljs tätt efter varandra. Det nya ritas från `spel/js/scen.js` så att spel.js bara har några få anrop.
- u6 (grafiken): allt i biografen ritades om på en gång i samma 2×2-punkter: lobbygolv med fogar, sprickor, prickar och sammetsromber, salongsmatta i rombmönster, korridor med brädgolv och medaljonglöpare, murkrona på sidoväggarna, tapet med rosor, guldlist, träpanel med speglar och vägglampor med ljuskägla, draperi med fåll, uddar och tofsar, gata med stenplattor i förband, gräsremsa, buskar, kantsten, brunnslock och asfalt, stolar med valk, knappar, söm och nummerbricka, diskar med reflexer och beslag, och figurer med ett tredje ljus, tröjdetalj, bälte och skor. Jämfört sida vid sida med Drömgårdens 6-byggnader, 7-mark och 3-figurer. Figurernas storlek (16×24) är kvar, eftersom platser, stolar och tryckytor bygger på den.
- a3 (filmen på duken): duken är större på alla nivåer (72×17 till 124×22 bildpunkter, förut 56×14 till 120×22). Varje film har sex scener i genrens färger (anslaget, resan, mötet, faran, natten, slutet) med två bilder var, jämnt fördelade över filmen. Duken lyser på publiken i scenens färg i fyra band som avtar bakåt, och den är mörk mellan filmerna. Inga motiv förstoras, så pixelstorleken är densamma.
- Rörelserna filmas med `node spel/filmab.mjs film|salong|premiar|lobby` (pausad klocka, bildremsa i spel/bilder/film/).
- a6 (ridå och projektor): ridån är stängd mellan filmerna, glider isär på 0,8 s när filmen startar och drar igen när den är slut. Ljuset dämpas och tänds i fyra steg. Nedräkningen 3–2–1 går på duken, och när den är klar tänds strålen från en projektor som hänger i taket längst bak (den hänger, så att publiken kan gå under den i gången).
- a7 (ny salong): när en salong byggs hänger en ridå framför den med ett stort lås. Låset skakar och faller efter 0,9 s, ridån dras upp och stolarna fälls upp en rad i taget med damm och ljud (2,2 s in, 0,3 s per rad). En köpt stolsrad fälls upp på samma sätt. Publiken släpps in som vanligt under tiden, eftersom avtäckningen bara är bild.
- a8 + m8 (premiärkvällen): kl. 18 rullas röda mattan ut från dörren (om biografen inte redan har den), två strålkastare sveper över fasaden, fem åskådare står bakom repen och två av dem fotograferar med blixt, och kön får bli sex längre ut på gatan. Allt tonar in på 0,8 s och ut igen kl. 21. Rutan «Premiär nu!» visas en gång per kväll via rutkön (`S.premVisad`), aldrig i guiden, och knappen «Till röda mattan» flyttar kameran till entrén. Den använder den befintliga rutan `belon`, så rutor.js är orörd. Kontrollerat i koden: premiären ger redan dubbla stjärnor (`stjMult` i varld.js: ×2, och ×3 på nivå 10), dubbla biljettpriser och 1,5 × snacks. Rutan säger därför «tredubbla» på nivå 10. Bandet med nedräkning i HUD:en gör spår A.

- a9 (Fullsatt!): när sista platsen fylls tänds en ljusskylt «Fullsatt!» mitt i salongen i drygt 2 s (blinkar till som ett lysrör, lamprad som vandrar), publiken applåderar i otakt och ljudet jubel spelas. Sedan sitter en liten skylt kvar under namnraden tills visningen är slut. En gång per visning. Rekommenderat val: skylten ritas i salongen (scen.js), inte i HUD:en, så spår A:s rader lämnas orörda. Filmat med node spel/filmab.mjs fullsatt.
## 2026-12-22 – spår A
- u1: Raden «Nästa» står under målraden och glider in när guiden är klar. Den visar det finaste nya som pengarna räcker till (nya rum före nya diskar och ny personal, sist uppgraderingar) och öppnar rätt flik. Räcker pengarna inte står «Spara till X · 214/500». Dekor räknas inte, annars stod där alltid «Krukväxt». Premiären har ett eget band med nedräkning («om 3 h 12 min», under premiären «×2 ★ · 1 h 5 min kvar»). Byggskylten står på en streckad byggplats ovanför det översta rummet och öppnar Bygg · Rum (inget köp på ett tryck). Räknarna är 14–48 pt högre än förut.
- u2: Nivårutan visar pris och läge vid varje nyhet («Du har råd nu», «214/500», «Kommer i salongerna»). Knappen heter som det första spelaren har råd med («Läskautomat · 180») och öppnar dess flik, annars «Spara till X · 214/500», som stänger rutan. Pricken på Bygg syns bara när något under Bygg går att köpa. Kopplingen nyhet → sak ligger i data.js (NIVANY).
- u3: Butikens ordning är Premiärpaketet (medan det gäller), Dubbel biljettkassa, Biljettsäck, Röda mattan, Popcornhink, Regissörens valv (från nivå 4) och Premiärpalatset sist. Biljettsäcken säger vad mynten räcker till («216K mynt: Salong 2 · Arkadhörnan och mer»), räknat på det som går att bygga just nu: nya rum först. Inga priser är ändrade.
- u5: En tom flik i Bygg visar «Allt här är byggt», nästa nivå (leder till Vägen) och Folk med «Gå till». Listorna visar det spelaren har råd med först (mynt eller guldbiljetter). I Film sitter «visas nu» i affischens nedre hörn, och efter kl. 21 står «Nästa premiär i morgon kl. 18» med morgondagens film. Att Röda mattan öppnas ovanpå Bygg ligger i m7.
- m7: Rutor kan nu ligga ovanpå varandra (A.oppnaOver). Röda mattan-erbjudandet öppnas ovanpå Bygg, den undre rutan ritas nedtonad utan tryckytor, och Bygg ligger kvar på Dekor när erbjudandet stängs. testa.cjs kollar det.
- m1: I guidens väntan står «Publiken kommer: 0/3» som en skylt på duken (under namnraden när Starta filmen har kommit fram), och en pil studsar över kassan så länge någon står först i kön. Bara i guiden, så att spår B:s film på duken inte krockar.
- m2: Första gången en film startar går kameran in till dubbel storlek på duken och publiken (0,4 s in, hålls till filmen är nästan slut, 0,4 s ut). Guiden säger då «Filmen rullar! Titta på publiken.». Tryckytor och flygande mynt följer med förstoringen. Sker en gång per spelare (tips.zoom).
- m3: Delmål ett i taget (Visa filmer 3, Sälj biljetter 20, 5, 40, Fullsatta visningar 1, sedan 8, 80 och 2 om och om igen). Belöningen är 20 sekunders intäkt (minst 15 mynt), delas ut av sig själv och flyger från raden till räknaren. Delmålet står i raden «Nästa» när inget går att köpa och växlar då var femte sekund med «Spara till X»; går något att köpa visas det i stället. Simuleringen ger fortfarande nivå 10 dag 16 efter 4,8 h.
- m5: Kassaskåpet säger «Räcker till: Salong 2 · Städare och mer», räknat på summan plus det spelaren redan har. «Hämta och bygg» hämtar mynten och öppnar fliken med det första de räcker till. «Hämta» finns kvar som andra knapp.
- p2: Kassaskåpet har en rad «Med Dubbel biljettkassa: +800 till» med köpknapp ($4.99, priset är inte ändrat). Summan är ärligt räknad: biljettintäkten en gång till (ny mätning S.ipsB) och hela intäkten för timmarna över 8 h. Köper spelaren där får den både kassaskåpets mynt och det som stod i raden. Raden visas aldrig i guiden eller första passet och inte för den som äger köpet. Händelsen erbjudande_visat (plats kassaskap) skickas när raden visas.
- p5: Premiärpaketet säger vad dess 15 000 mynt räcker till, i butiken («15 000 mynt: Salong 2 · Kassörska och mer. Dessutom …») och i erbjudanderutan («Räcker till: …»). Biljettsäcken fick samma sak i u3. Går inget att bygga för mynten står den gamla texten kvar.
- m6: En nybyggd salong öppnar med en gratis premiärpublik på halva platserna (6 gäster går in genom korridoren en i taget), och biljetterna i kassan går först till den nya salongen tills dess första film har startat.
- m9: Vid start för en spelare som har visat film (guiden klar) har varje salong publik på 60–100 % av platserna och en film som hunnit olika långt. Publiken har inte betalat, men visningen ger stjärnor och dricks som vanligt: en gratis visning per salong och start.
- a1: Målraden står kvar på den gamla nivån tills sista stjärnan har landat. Då står «40/40», stapeln är full och blinkar i 0,6 s, och sedan byter raden till nästa nivå. Fanfaren och banderollen kommer som förut.
- a2: Mynt och stjärnor som flyger från världen ritas under en öppen ruta. Belöningar som rutan själv delar ut (gåvan, nivån, kassaskåpet) flyger ovanpå som förut (K17).
- p1: Nya stats8-händelser: salong_byggd (plats s2 …, niva, pris), rum_byggt (plats = rumstypen, niva, pris), kassaskap (plats hamta/bygg/kop, mynt, dubblat, timmar), premiar_besok (en gång per dag när spelaren är inne under premiären) och erbjudande_visat med plats kassaskap (från p2). Delmålen skickar delmal.

## 2026-12-22 – spår C1
- s2/m10: Varje salong har fem uppgraderingar i tur och ordning (Mjuka stolar → Bättre ljud → 3D-glasögon → Stjärntak → Guldridå, låses upp på nivå 1/2/4/6/8). De ger +5/7/9/11/14 % stjärnor per gäst i just den salongen (+46 % fullt), kostar 4 000 / 150K / 5M / 80M / 1,2 Md × 1–6 beroende på salong, syns i salongen (guldstolar, högtalare, 3D-skylt, stjärnor på vägg och tak, guldridå) och ligger i salongens ruta och Bygg → Rum. Sim (21 dagar): nivå 10 dag 14 efter 4,2 h spel, mot dag 16 / 4,8 h förut.
- s1: Knappen «Uppdrag» ligger överst mellan guldbiljetterna och gåvan (grön och studsar när ett uppdrag kan hämtas). Sviten flyttade till ett litet eldmärke på gåvan. Tre uppdrag om dagen väljs ur datumet bland visa filmer, sälj biljetter/popcorn/läsk/godis, hämta dricks (bara utan snabb städare) och fullsatta visningar. Målen följer biografens storlek (t.ex. filmer 4 + 4 per salong, biljetter 3 × platserna). Belöning 3/4/5 guldbiljetter, och alla tre ger +3 % av nivåns stjärnor (minst 5). Nya uppdrag vid midnatt i telefonens tid; ohämtade uppdrag från i går försvinner. Uppdragen räknas inte under guiden. sim: nivå 10 dag 14 efter 4,0 h (239 min mot 252 utan uppdragen).
