# Idle Cinema: Popcorn Empire

*Tycoon (biograf och nöjescenter)* · koncept k-202612211936-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 20:24:45

> Bygg en liten kvartersbio med en salong till ett premiärpalats med röda mattan, rum för rum, och se publiken köa, äta popcorn och jubla.

Du ärver en sliten enkelsalong i stadens gamla kvarter, med en trasig popcornmaskin och tolv knarrande stolar. Du ställer själv ut kassan, godisdisken, stolsraderna och affischerna, anställer personal och visar egna påhittade filmer. Steg för steg blir biografen stadens största nöjescenter.

## Namn och sökord
Undertitel: **Idle movie theater & popcorn**. Hette tidigare Cinema Tycoon: Pixel Movies. «Idle Cinema: Popcorn Empire» innehåller sökordet «idle cinema»: de tio första träffarna i App Store har 53 k betyg tillsammans, och 0 av dem har över 100 000. Det ger 47 poäng, mot 34 för «Movie Theater Tycoon: Idle».

Sökord: cinema tycoon, movie theater, idle cinema, movie tycoon, popcorn, tycoon, idle tycoon, cinema game

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 3, sticker ut 5, bygga 5 = **17** – En biograf snett ovanifrån med många små besökare, stolsrader och en popcornmaskin passar kit.js bra, och ingen av de tio största ser ut så.
- low poly: genre 5, målgrupp 5, sticker ut 1, bygga 3 = **14** – Det är vad målgruppen känner igen från Idle Cinema Empire, Cinema Tycoon och My Cinema World, men spelet skulle smälta in bland dem och varje rum och figur kräver en egen Blender-modell.
- vektor/platt: genre 3, målgrupp 3, sticker ut 3, bygga 4 = **13** – Den går snabbt att bygga och syns tydligt, men den saknar den varma, levande känslan som en tycoon med köande publik behöver.

## Så spelas det
- Öppna dörrarna: publiken går in genom ytterdörren och ställer sig i kön till kassan
- Tryck på kassan för att sälja biljetter och se mynten flyga till räknaren
- Publiken går vidare till popcorn- och godisdisken och sedan till salongen
- Filmen startar: duken flimrar, nedräkningen rullar och publiken skrattar eller hoppar till
- Efter filmen ger publiken stjärnor och tips, och smutsiga salonger städas
- Lägg mynten på en ny stolsrad, en större duk eller ett nytt rum
- Stapeln mot nästa nivå fylls, och vid 300 stjärnor öppnas Salong 3

## Kärnloop
- Publiken köper biljett i kassan
- Publiken handlar popcorn, läsk och godis
- Filmen visas och publiken ger stjärnor
- Mynten byggs om till fler platser, rum och personal

## Huvudskärmen (skiss)
```
$12 400   * Niva 3     [Meny]
Nasta: Salong 3 [####--] 238
+----------------------------+
| [KASSA] [GODIS] [POPCORN]  |
|   o o o -> o o -> o        |
|                            |
| [SALONG 1]     [SALONG 2]  |
|  ######  >0:42  ##  BYGG   |
|                            |
| [WC]  [VANTHALL] [ARKAD]   |
|  o     o  o bank   (last)  |
+----------------------------+
 [Bygg] [Film] [Folk] [Butik]
```

## Progression
TIO nivåer, från Kvartersbion (1 salong, 12 platser) via Stadsbion, Biocentret och Multiplexen till Premiärpalatset med röda mattan. Varje nivå ger större salonger, fler stolsrader, nya rumstyper (vänthall, arkadhörna, födelsedagsrum, VIP-lounge, drive-in på taket) och nya filmgenrer (stumfilm, komedi, äventyr, rymdepos, skräckkväll). Startskärmen visar alltid nästa mål med stapel, till exempel «238/300 stjärnor till Salong 3».

## Skäl att komma tillbaka
- Kvällens premiär: varje dag kommer en ny påhittad film med en extra stor publik mellan kl. 18 och 21
- Biljettkassan tjänar medan du är borta, och personalen lägger undan intäkterna i ett kassaskåp som fylls upp till 8 timmar
- Affischsamlingen: varje film som visas ger en affisch till väggen i vänthallen, och en komplett genre ger en guldduk

## Notiser
- Lokal: «Kassaskåpet är fullt – 4 200 mynt väntar i biljettkassan»
- Lokal: «Kvällens premiär börjar kl. 18 – publiken köar redan»
- Server: «Din vän Elsa har just öppnat sitt Premiärpalats – kika in på hennes röda matta!»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Den första sekunden går en liten publik in genom dörren till en mörk enkelsalong. Spelaren trycker på kassan, mynten flyger till räknaren och duken tänds med en flimrande film. Efter 30 sekunder kommer de första stjärnorna och en ny stolsrad blir möjlig att köpa.

**Loopen** (kärnloopen och varför man spelar en runda till): Sälja biljetter, sälja popcorn, visa film, få stjärnor och bygga ut. Nästa salong eller dekor kostar alltid bara lite mer än man nyss tjänat, och stapeln mot nästa nivå syns överst hela tiden.

**Återkomsten** (varför man kommer tillbaka i morgon): Kassaskåpet fylls medan spelaren är borta, kvällens premiär kommer varje dag med en ny film och affischsamlingen växer. Veckans filmfestival ger ett tema (skräckvecka, rymdvecka) med egna affischer.

**Så tjänar vi pengar** (köpen, priserna och modellen): Premiärpaket 19 kr, Biljettsäck 29 kr, Röda mattan-dekor 39 kr, Dubbel biljettkassa 49 kr och Regissörens valv 99 kr. Inga annonser och ingen spårning.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Köpet visas när en ny salong syns bakom ett lås med «Saknas 2 300 mynt · ungefär 1 pass», när kassaskåpet är fullt och spelaren vill ha mer, och när vännens bio har röda mattan. Startpaketet visas en gång efter första fulla salongen.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Dubbel biljettkassa och mynt gör vägen till nästa nivå kortare, och dekoren ger stil och lite fler stjärnor. Spelet har inga tävlingar mot andra som pengar kan avgöra, och varje nivå går att nå gratis med vanligt spelande.

## Så får vi folk att betala
Köpen gör bion större fortare och lägger till dekor. Allt går att bygga gratis. Spelaren betalar när en ny salong eller nivå syns men inte riktigt nås, eller för att få bion att se ut precis som hen vill.

- Premiärpaket (19 kr): 15 000 mynt, en guldpopcornmaskin och affischen «Första premiären» – erbjuds: En gång efter första fulla salongen, från pass 3, och gäller i 72 timmar
- Dubbel biljettkassa (49 kr): Dubbla intäkter från kassan för alltid – erbjuds: I butiken och när kassaskåpet visar «För lite mynt» till nästa salong
- Biljettsäck (29 kr): Mynt motsvarande cirka två timmars intäkter på nuvarande nivå – erbjuds: När ett bygge är grått och saknar mynt
- Röda mattan-dekor (39 kr): Röd matta, guldrep, strålkastare och en fotovägg som ger +10 % stjärnor – erbjuds: När spelaren öppnar dekorfliken första gången
- Regissörens valv (99 kr): Mynt för en hel nivå, en extra anställd och alla dekorer från nivå 1–5 – erbjuds: I butiken som «Bäst värde» från nivå 4

Första erbjudandet: Startpaketet visas tidigast i pass 3, efter första fulla salongen, aldrig under guiden eller efter ett dåligt betyg.. Inga annonser och ingen spårning. Alla tio nivåer, rum och filmer går att nå utan att betala, och köpen gör bara vägen kortare eller vackrare.

## Stil
Grafikstil: **pixel** – Pixel får högst summa (17 mot 14 för low poly) eftersom nästan alla de stora biografspelen är 3D-tecknade och en varm pixelbio därför syns direkt i sökresultatet. Den är också snabbast att bygga med många små figurer, och vi kan kopiera Drömgårdens figurer och ritverktyg rakt in i spelet. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen med 2×2-pixlar, ljus uppifrån vänster och sel-out-kontur. Sett snett ovanifrån. Röda sammetsstolar i rader, flimrande filmduk, popcornmaskin som spottar kärnor, godisdisk med glasburkar, biljettkassa med lucka, filmaffischer på väggarna och små besökare med popcornbägare. Personalen har röda västar.

Palett: #2a1c1e, #8a3b2e, #fff1d6, #e8b04a, #4a8fa0

## Ljud
Varm jazzig biomusik (ACE-Step): kontrabas, piano och mjuka blås i lobbyn. Projektorn surrar, popcorn poppar, kassan plingar, publiken skrattar och jublar, och en gonggong låter när filmen börjar. Allt görs med lokal AI.

## Motor
Tycoon-motorn i Pixel Pizza (D:/GamesProjects/pizzeria) med rumslogiken från Hospital Tycoon, plus kit.js och figur.js från dromgarden-app

## Konkurrensen i App Store (App Store-data)
- Cinema Tycoon 3D (Kwalee Ltd): 29119 betyg, 4.7★, Free
- Idle Cinema Empire: Idle Games (书涛 刘): 17773 betyg, 4.7★, Free
- My Cinema World (CRAZY LABS BY TABTALE , G.P.): 14302 betyg, 4.8★, Free
- Cinema Tycoon (Voodoo): 13229 betyg, 4.6★, Free
- Box Office Tycoon - Idle Game (Fresh Build Games Inc.): 4705 betyg, 4.5★, Free

## Risker
- Biospel finns redan i idle-genren (till exempel Idle Cinema Empire), så namnet och de första skärmbilderna måste visa den mysiga pixelstilen tydligt
- Filmerna måste vara helt påhittade, med egna titlar och affischer, och får inte likna riktiga filmer
- Många salonger och köer samtidigt kan bli tungt i canvas på äldre iPhones, så antalet figurer på skärmen behöver ett tak

## Varför
Upplägget är exakt det Carl har godkänt fyra gånger (rum, köer, utställda saker, tio nivåer från litet till stort) i ett tema som söks, inte finns i fabriken och ger naturliga köp (popcorn, dekor, salonger).

Konceptsidan med bilder: tornet → Studio → Öppna sidan
