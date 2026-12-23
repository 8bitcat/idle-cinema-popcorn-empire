# Ljud som väntar på Carls godkännande

Musiken `lobby` och de 17 effekterna i `audio/` är gjorda med lokal AI (ACE-Step och Stable Audio). De får inte ligga i
appen eller i en självuppdatering förrän Carl har godkänt dem. Mappen packas aldrig (app/build.mjs tar bara `spel/`).

När Carl har godkänt: skriv det i BESLUT.md med datum, flytta de godkända filerna till `spel/audio/` och lägg in dem i
`spel/audio/manifest.json` (hela listan ligger i `audio/manifest.json` här). Musikknappen i pausmenyn kommer tillbaka
av sig själv när manifestet har musik.
