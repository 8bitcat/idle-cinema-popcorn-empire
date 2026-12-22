# Överlämning – Idle Cinema: Popcorn Empire (21 dec 2026)

## Läget
- **1.0 (bygge 2) inskickad till App Review 21 dec**, reviewSubmission `d3718bcd…`, släpps efter godkännande (AFTER_APPROVAL).
  Alla 7 köp ligger som inAppPurchaseVersion i samma inskick. 174 länder utan Kina, gratis, 15 språk.
- TestFlight: bygge 1 och 2 IN_BETA_TESTING i gruppen «Intern», Carl INSTALLED.
- Apple ID 6850369907, bundle `io.eightbitcat.idlecinemapopcornempire`, server `cinema.8bitcat.io` (Cloudflare Worker `cinema`).
- Inskickskoll 0 fel/0 varningar. Likhetskoll högst 19 % (Fitness Tycoon). K1–K27 och APPLE-FEL avbockade i BESLUT.md.
- Konceptfilen `D:/GamesProjects/studio/fabrik/koncept/k-202612211936-1.json`: fas `inskickad`.
- 1.0-rapporten är beställd i tornet (21 dec) och görs i `D:\GamesProjects\kontrolltorn\app\rapporter\idle-cinema-popcorn-empire\`.

## Nästa steg
1. Vänta på Apples beslut (tornet meddelar). Vid avslag: läs skälet, rätta, nytt bygge via BYGGKO (gör det i en git-worktree om någon annan ändrar i spel/), `node asc/asc-app.mjs bygge` + `skicka`.
2. 1.0-rapporten är klar (22 dec): https://kingensdator.taildec823.ts.net/rapport/idle-cinema-popcorn-empire/ – 38 förslag, 34 som självuppdatering. Carl väljer i tornet («Börja med detta»). Störst: «Bygg nu» efter nivå 2 leder till gråa saker, salongsuppgraderingar som ger stjärnor (s2), dagens tre uppdrag (s1). `tools/slapp.mjs` saknas – kopiera från Cafe Tycoon före första självuppdateringen, och publicera ingen självuppdatering medan 1.0 är i granskning.
   Det rapporten hittar byggs i 1.0.1 eller som självuppdatering. Kända förslag redan nu: mer textur och detaljer i grafiken (golv, väggar, figurer) så att den når Drömgårdens detaljnivå; låset som faller när Salong 2 byggs (K18); två rutor efter varandra när nivå och affisch kommer samtidigt (K9).
3. Valfritt: 6,5-tumsbilder (Apple skalar ner 6,9-tum, inget krav).

## Verktyg i repot
- Spelet: `spel/` (index.html, js/spel.js, varld.js, rutor.js, ui.js, data.js, grafik.js, plattform.js, i18n/ med 13 språk + en/sv i koden).
- Test: `node spel/testa.cjs --snabb --lang sv` (guiden i 6 steg, alla rutor, K1/K2, skärmbilder i `spel/bilder/`). Film: `node spel/filma.mjs`.
- Balans: `node tools/sim.cjs <dagar> <pass> <minuter>`. Texter: `node tools/texter.mjs` + `node tools/i18n-koll.mjs`.
- Butiksbilder: `node tools/storebilder.cjs alla`. ASC: `node asc/asc-app.mjs grund|info|version|bilder|granskning|pris|bygge|skicka|koll`, köp: `node asc/asc-iap.mjs allt` (inga symboler som ★ i köpens texter).
- Ljud: `tools/ljud/` (ft_start.cmd gpu:<nr>, ft_valj.py, ft_commit.sh).
- Bygge: `jobb.mjs ny --ko bygg …` och `MSYS_NO_PATHCONV=1 jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/c/GamesProjects/<mapp>/ios-linux/bygg.sh bio <version>`.
- Pages (support/integritet/startsida): `bash tools/push.sh origin master` till 8bitcat/idle-cinema-popcorn-empire.

## Spår A (22 dec, grenen sparA, inte sammanslagen och inte publicerad)
- 16 delar ur rapporten, en commit per del: u1 u2 u3 u5 m7 m1 m2 m3 m5 p2 p5 m6 m9 a1 a2 p1. Besluten står i BESLUT.md under «2026-12-22 – spår A».
- Nytt att känna till i koden: `byggVal()`, `nastaSteg()` och `rackerTill()` i rutor.js (vad går att bygga, nästa steg, vad en summa räcker till), `A.oppnaOver()` (ruta ovanpå ruta), `zoomLage()` i spel.js (första filmen nära), `delmal()`, `forfyll()` och `premiarPublik()` i varld.js, NIVANY och DELMAL i data.js.
- Räknarna överst är högre (`hudH()`): raden «Nästa» och premiärens band. Spår B:s premiärgrafik vid entrén rör inte bandet.
- Nya stats8-händelser: salong_byggd, rum_byggt, kassaskap, premiar_besok, delmal och erbjudande_visat med plats kassaskap.
