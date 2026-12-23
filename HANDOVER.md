# Överlämning – Idle Cinema: Popcorn Empire (23 dec 2026)

## Läget nu (23 dec 2026)
- **1.0 är ute** på App Store (READY_FOR_SALE). Självuppdateringen **1.0.2** ligger på Pages: 1.0-koden med den nya grafiken, utan AI-ljud.
- **AI-ljudet väntar på Carl.** Inget godkännande finns nedskrivet. 1.0 (bygge 2) och självuppdateringen 1.0.1 hade med musiken och 17 effekter. Från 1.0.2 och 1.1 ligger filerna i `ljud-vantar/`, som aldrig packas, och spelet kör syntljud utan musik. Säger Carl ja: följ `ljud-vantar/README.md` och släpp som självuppdatering.
- **1.1 (bygge 5)**, spelversion 1.1.0: festival, uppdrag, ny stad, kritiker, salongsuppgraderingar, besök hos vänner, köpen Premiärkväll och Festivalpasset. Inskicket: se raden INSKICK nedan.
- INSKICK: 1.1 bygge 5 skickades in 23 dec 11:02, reviewSubmission `50cc92fe…`, WAITING_FOR_REVIEW, AFTER_APPROVAL, med premiarkvall och festivalpass som inAppPurchaseVersion. CHN avstängt. TestFlight: IN_BETA_TESTING, Carl INSTALLED. **Ingen självuppdatering medan den granskas.**
- **App Store-bilderna och ikonen byts med 1.1** (bilderna laddades upp 23 dec). Siffror före och efter släppet går inte att jämföra rakt av.
- **Pusha inte master till origin förrän 1.1 är godkänd.** Pages ska inte få det nya innehållet före granskningen. Origin/master följer grenen `sjalv-1.0.1` (ingen worktree kvar).
- Typsnittet: 5, 2, B, Z (`tools/femman.py`, får inte köras igen) och C (`tools/cet.py`) är omritade för att gå att läsa.
- Appen har inget Game Center, så inga sådana bilder ska bytas.
- Apples timkvot delas av alla spel: `node tools/kvot.mjs` visar vad som är kvar. Slut 23 dec 09:25–10:00.
- **Balansen är klar på grenen `balans`** (23 dec, se BESLUT.md). Släpps som självuppdatering 1.1.1 så fort 1.1 är godkänd: `node C:/GamesProjects/balansagenten/slapp-gren.mjs C:/GamesProjects/_balans/idlecinemapopcornempire 1.1.1 master "Better balance"`. Viktig: 1.1.0 startar inte igen för den som har ställt ut en Festivalpalm, och 1.1.1 rättar det.

### Bakgrund
- **1.0.1 bygge 4 är VALID och IN_BETA_TESTING** (22 dec 20:41), Carl INSTALLED. Bygget har hela omritningen och Festivalpasset i Butiken. Inskickskoll 0 fel, likhetskoll högst 10 % (kör den mot `spel/`, inte repots rot), logg `bygg-1.0.1-b4.log`.
- **Omritningen är klar** (gren `omritning`, mergad i 3c7ad1f). Före och efter: https://kingensdator.taildec823.ts.net/rapport/idle-cinema-popcorn-empire-omritning/
  - Grafiken ligger i rita.js, ikoner.js, figurer.js, rum.js, saker.js och filmbild.js. grafik.js exporterar dem vidare.
  - Ny appikon och startbild ligger i bygge 4. Nya App Store-bilder på 15 språk och köpens granskningsbild ligger i `app/store/`, **inte uppladdade än**: de laddas upp med 1.0.1.
  - Bilder: `node tools/omritning.cjs fore|efter [regex]`. «fore» kräver `git archive 3d09eb2 spel | tar -x -C .tmp-fore`.
- **Rapportvalet: 36 av 38 klara**, allt mergat i master och committat (senast b39447e):
  - Spår A 3e3ec56: UX, flöde och butik.
  - Spår B 8d62b99: lobby, grafik och animationer.
  - Spår C1 5727b05: uppgraderingar, uppdrag, kritiker, program, trailer utan reklam och Premiärkväll.
  - Spår C2 0508f40: festival, festivalpass, ny stad, säsonger och besök hos en vän.
  - Tester: sv/de/fr/en fel 0, K1 0, K2 0. i18n 0 fel. Sim: nivå 10 dag 14 utan köp.
- **Nya köp i ASC, READY_TO_SUBMIT, med granskningsbild och Review Notes:**
  - premiarkvall: $1.99 CONSUMABLE, id 6850510774
  - festivalpass: $4.99 NON_CONSUMABLE, id 6850625901
- **Servern** cinema.8bitcat.io, version df0f48af:
  - skriver bara vid ändring (506b854)
  - s8-vägarna /bild och /recension(er)
  - bakåtkompatibel med 1.0

## Väntar på
- **Apple, beslutet om 1.1.** Tornet väcker. Efter godkännandet: merga och pusha master (Pages får 1.1.0), kontrollera POST /reg och /dag mot cinema.8bitcat.io en gång.
- **Carl:** ja eller nej till AI-ljudet.
- **p6** (PPO-test och In-App Event «Nyårspremiären») och **s7:s In-App Event** kräver READY_FOR_SALE. De står som `--vantar` i tornet.

## Nästa steg när du väcks
1. **1.1 avslagen:** läs skälet (`node asc/asc-app.mjs inskick`), rätta på master, nytt bygge, `bygge` + `skicka`.
2. **1.1 godkänd:** pusha master, släpp nästa självuppdatering från master, gör p6 (PPO-test, In-App Event) och s7.

## Äldre plan (före 1.0-godkännandet, bara för historik)
1. **1.0 avslagen:** läs skälet och rätta på master. Bygg sedan som nedan och kör `node asc/asc-app.mjs bygge` + `skicka`.
2. **1.0 godkänd (READY_FOR_SALE), i denna ordning:**
   1. Bygge 4 är redan byggt. Bygg nytt bara om koden har ändrats sedan dess.
   2. Skapa version 1.0.1 i ASC (`asc/asc-ny-version.mjs`, sedan `asc-app.mjs`).
      - Skriv nyhetstexten på 15 språk: festival, uppdrag, ny stad, kritiker, salongsuppgraderingar.
      - Ladda upp de nya App Store-bilderna: `node asc/asc-app.mjs bilder` (15 språk). Nämn den nya grafiken i nyhetstexten.
      - Koppla bygge 4. Lägg premiarkvall och festivalpass som inAppPurchaseVersion i samma reviewSubmission och skicka med AFTER_APPROVAL.
   3. Självuppdatering till 1.0-spelarna: `node tools/slapp.mjs 1.0.1 "Ny grafik, festival, uppdrag och ny stad"`. Den pushar till Pages. De nya köpen syns först när Apple har godkänt dem, eftersom spelet visar dem bara när priset har laddats.
   4. p6: PPO-test med premiären eller en full salong som första bild, och ett gratis In-App Event «Nyårspremiären». s7: In-App Events för säsongerna. Kör sedan `framsteg.mjs --klar p6,s7`.
   5. `klart.mjs` och ett meddelande till App Store-läget: version, bygge, inskicks-id.
3. **En gång, nästa gång du ändå är väckt efter 23 dec 01:00:** kolla att POST /reg och /dag svarar 200 mot cinema.8bitcat.io, med en testinstallation som städas med /bort. Cloudflares gräns tog slut 21 dec. Ingen vänteloop.

## Öppna frågor
- Inga till Carl. Valen står i BESLUT.md:
  - p8 är byggd som «Titta på en trailer» utan reklam, med en gräns per dag.
  - Festivalpasset är ett engångsköp som gäller alla festivaler.
- Ej testat på riktigt: riktiga köp och Återställ köp, och midnattsbytet av uppdrag i verklig tid. Det testas i TestFlight.

## Bevis
- Rapporten: https://kingensdator.taildec823.ts.net/rapport/idle-cinema-popcorn-empire/
- Beslut rad för rad: BESLUT.md, med avsnitt per spår A/B/C1/C2.
- Testbilder: `spel/bilder/`, regenereras med `node spel/testa.cjs [--snabb] --lang <sv|de|fr|en>`.
- Byggloggar: `bygg-1.0.log`, `bygg-1.0-b2.log`, `bygg-1.0.1.log`.
- Framsteg: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport idle-cinema-popcorn-empire` (36/38).

## Verktyg i repot
- **Spelet:** `spel/`. Koden ligger i js/: spel.js, varld.js, rutor.js, ui.js, data.js, grafik.js och plattform.js. Nytt i 1.0.1: scen.js (B), innehall.js (C1), festival.js m.fl. (C2). i18n/ har 13 språk; en/sv ligger i koden.
- **Test:** `node spel/testa.cjs --snabb --lang sv`, och `--bara c2` för C2:s del.
- **Film:** `node spel/filma.mjs`, `spel/filmab.mjs`.
- **Balans:** `node tools/sim.cjs 21 3 6`.
- **Texter:** `node tools/texter.mjs` + `node tools/i18n-koll.mjs`.
- **Butiksbilder:** `node tools/storebilder.cjs alla`.
- **ASC:**
  - `node asc/asc-app.mjs grund|info|version|bilder|granskning|pris|bygge|skicka|koll`
  - köp: `node asc/asc-iap.mjs allt|lista|bild <fil> <id-del>|not "<text>" <id-del>`. `not` utan id-del ändrar alla köp, också de som ligger hos App Review.
- **Självuppdatering:** `node tools/slapp.mjs <version> "<titel>"` (paketet byggs av `app/paket.mjs`). Kör aldrig medan en version ligger hos App Review.
- **Servern:** `bash tools/server-deploy.sh`.
  - Testa bara lokalt: `npx wrangler dev --port 8799 --var TEST_NYCKEL:<x>`, sedan `QM_SERVER=http://127.0.0.1:8799 QM_TEST_NYCKEL=<x> node server/test.mjs`. Två fel är väntade lokalt: APNs och CORS.
- **Pages:** `bash tools/push.sh origin master` till 8bitcat/idle-cinema-popcorn-empire. Master är 40+ commits före origin och har inte pushats sedan 1.0, men Pages har bara support, integritet och startsidan, så det behövs inte före självuppdateringen.
