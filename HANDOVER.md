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
2. 1.0-rapporten är klar (22 dec): https://kingensdator.taildec823.ts.net/rapport/idle-cinema-popcorn-empire/. Carl valde alla 38 förslag 22 dec (planen står i BESLUT.md under «Carls val»).
   - Spår A klart och mergat 22 dec (3e3ec56): u1 u2 u3 u5 m7 m1 m2 m3 m5 p2 p5 m6 m9 a1 a2 p1.
   - Spår B klart och mergat 22 dec (8d62b99): u4+a4 u6 a3 a6 a7 a8+m8 a9. Filmskript `spel/filmab.mjs`.
   - Spår C1 klart och mergat 22 dec (5727b05): s2+m10 s1 s4 s5 p8 («Titta på en trailer», utan reklam) och p4 (Premiärkväll) i koden.
   - Spår C2 klart och mergat 22 dec (0508f40): s3 p7 s6 s7 s8. Servern deployad (df0f48af). p7 skapad i ASC (6850625901).
   - **Bygge 1.0.1 (bygge 3)** startat 22 dec under byggkön (jobb bygg:308, PID 93076, logg `bygg-1.0.1.log`). När det är VALID: `asc-testflight.mjs`, Carl ACCEPTED/INSTALLED, p4:s och p7:s granskningsbilder och Review Notes är redan satta. Bygge 3 saknar att Festivalpasset också finns i Butiken (52ebb22). **När 1.0 är godkänd:** bygg 1.0.1 bygge 4 från master, skapa version 1.0.1 i ASC, koppla bygge 4, lägg premiarkvall och festivalpass som inAppPurchaseVersion i samma inskick, skicka in (AFTER_APPROVAL). Samtidigt självuppdatering för 1.0-spelarna: `node tools/slapp.mjs 1.0.1 "…"` (köpen syns inte förrän Apple godkänt dem).
   - p4 och p7 är nya köp och kräver bygge 1.0.1 + inskick. p4 «premiarkvall» ($1.99) är skapad i ASC 22 dec (READY_TO_SUBMIT, id 6850510774) med butiksbilden som granskningsbild: byt till en bild av köpet (`asc-iap.mjs bild <fil> premiarkvall`) när koden finns, och lägg det i Review Notes. p6 väntar på READY_FOR_SALE. p8 byggs utan reklam i spår C.
   - **Läge 22 dec 13:00:** 36 av 38 klara, allt mergat i master (7c1d635). Tester gröna på sv/de/fr, sim nivå 10 dag 14. Kvar: p6 och s7:s App Store-event, som väntar på READY_FOR_SALE. Servern med s8 är deployad (df0f48af).
   - Framsteg: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport idle-cinema-popcorn-empire --klar <id>`.
3. Självuppdatering: `node tools/slapp.mjs 1.0.1 "Vad som är nytt"` (finns sedan 22 dec, paketet testkört). **Kör den inte förrän 1.0 är READY_FOR_SALE.**
4. Efter 01:00 svensk tid 23 dec (Cloudflares gräns nollställd), nästa gång sessionen ändå är väckt: kolla EN gång att POST /reg och /dag svarar 200 mot cinema.8bitcat.io (en testinstallation, städa med /bort). Ingen vänteloop. Servern skriver sedan 22 dec bara vid ändring (506b854).
5. Valfritt: 6,5-tumsbilder (Apple skalar ner 6,9-tum, inget krav).

## Verktyg i repot
- Spelet: `spel/` (index.html, js/spel.js, varld.js, rutor.js, ui.js, data.js, grafik.js, plattform.js, i18n/ med 13 språk + en/sv i koden).
- Test: `node spel/testa.cjs --snabb --lang sv` (guiden i 6 steg, alla rutor, K1/K2, skärmbilder i `spel/bilder/`). Film: `node spel/filma.mjs`.
- Balans: `node tools/sim.cjs <dagar> <pass> <minuter>`. Texter: `node tools/texter.mjs` + `node tools/i18n-koll.mjs`.
- Butiksbilder: `node tools/storebilder.cjs alla`. ASC: `node asc/asc-app.mjs grund|info|version|bilder|granskning|pris|bygge|skicka|koll`, köp: `node asc/asc-iap.mjs allt` (inga symboler som ★ i köpens texter).
- Ljud: `tools/ljud/` (ft_start.cmd gpu:<nr>, ft_valj.py, ft_commit.sh).
- Bygge: `jobb.mjs ny --ko bygg …` och `MSYS_NO_PATHCONV=1 jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/c/GamesProjects/<mapp>/ios-linux/bygg.sh bio <version>`.
- Pages (support/integritet/startsida): `bash tools/push.sh origin master` till 8bitcat/idle-cinema-popcorn-empire.

## Spår A (22 dec, mergat i master 3e3ec56, inte publicerat)
- 16 delar ur rapporten, en commit per del: u1 u2 u3 u5 m7 m1 m2 m3 m5 p2 p5 m6 m9 a1 a2 p1. Besluten står i BESLUT.md under «2026-12-22 – spår A».
- Nytt att känna till i koden: `byggVal()`, `nastaSteg()` och `rackerTill()` i rutor.js (vad går att bygga, nästa steg, vad en summa räcker till), `A.oppnaOver()` (ruta ovanpå ruta), `zoomLage()` i spel.js (första filmen nära), `delmal()`, `forfyll()` och `premiarPublik()` i varld.js, NIVANY och DELMAL i data.js.
- Räknarna överst är högre (`hudH()`): raden «Nästa» och premiärens band. Spår B:s premiärgrafik vid entrén rör inte bandet.
- Nya stats8-händelser: salong_byggd, rum_byggt, kassaskap, premiar_besok, delmal och erbjudande_visat med plats kassaskap.
