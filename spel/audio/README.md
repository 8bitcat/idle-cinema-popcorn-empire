# Ljud i Idle Cinema: Popcorn Empire

Effekterna och musiken görs med vår lokala AI på grafikkortet (ljudkedjan i `tools/ljud/`): **Stable Audio Open 1.0** för
effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

`manifest.json` listar filerna (relativa sökvägar). Spelet läser manifestet vid start (`js/ljud.js`). Saknas en fil är
spelet bara tyst på det stället, inget annat händer.

## Musik (music/)

| Fil | Spelas |
|---|---|
| music/lobby.m4a | hela tiden, som slinga (går att stänga av i menyn) |

## Effekter (sfx/)

| Fil | Spelas när |
|---|---|
| sfx/biljett.m4a | en biljett säljs i kassan |
| sfx/pling.m4a | ett guidesteg är klart, något nytt låses upp |
| sfx/oj.m4a | något går inte: för lite mynt, fel tryck, fullt i salongen |
| sfx/popcorn.m4a | popcornmaskinen säljer, och när den lagas |
| sfx/gong.m4a | filmen startar |
| sfx/projektor.m4a | projektorn rullar igång efter gongen |
| sfx/skratt.m4a | publiken skrattar (komedi, stumfilm) |
| sfx/jubel.m4a | publiken jublar (äventyr, premiär) och när salongen är full |
| sfx/flamt.m4a | publiken flämtar (skräck, rymdepos) |
| sfx/bygg.m4a | en stolsrad, en disk eller en dekor byggs |
| sfx/stad.m4a | salongen städas |
| sfx/mynt.m4a | mynt flyger in i räknaren |
| sfx/kassa.m4a | kassaskåpet töms, dricksen hämtas |
| sfx/kop.m4a | ett köp i butiken är klart |
| sfx/gava.m4a | dagens gåva, ny affisch |
| sfx/klick.m4a | en knapp eller en ruta |
| sfx/fanfar.m4a | ny nivå, guiden klar, guldduk |

Promptar, längder och mått för varje fil skrivs av ljudkedjan (`tools/ljud/`) när filerna är gjorda.
