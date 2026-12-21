# Ljud i Idle Cinema: Popcorn Empire

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/lobby.m4a | 66.0 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art cinema tycoon game, high quality, warm jazzy lounge swing, 96 bpm, upright double bass walking line, soft brushed drums, gentle piano chords and a mellow muted trumpet melody with soft clarinet, old movie theater lobby, cozy, playful and nostalgic, seamless loop, F major |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/biljett.m4a | 0.23 s | A paper cinema ticket being torn off a roll with a quick crisp rip and a tiny stamp thunk, short, close up foley, isolated |
| sfx/pling.m4a | 0.78 s | A single soft notification ping, one bright clear glockenspiel note with a short gentle ring, cute mobile game, isolated |
| sfx/oj.m4a | 0.17 s | A tiny sad oh no blip, two short soft descending chiptune bloops, cute and harmless, not a voice, cozy video game, isolated |
| sfx/popcorn.m4a | 0.42 s | Popcorn kernels popping in a hot popcorn machine kettle, a quick burst of crisp light pops, short, close up foley, isolated |
| sfx/gong.m4a | 1.06 s | A warm soft gong struck once with a gentle shimmering ring, the show is about to start in an old cinema, short, isolated |
| sfx/projektor.m4a | 1.60 s | An old film projector starting to run: a soft mechanical whirr with a gentle rhythmic clicking of the film reel, short, close up foley |
| sfx/skratt.m4a | 1.04 s | A small friendly cinema audience laughing together warmly at a funny scene, short burst of happy laughter, indoor, not too loud |
| sfx/jubel.m4a | 2.60 s | A small cinema audience cheering and applauding happily after a movie ends, short warm applause with a few cheers, indoor |
| sfx/flamt.m4a | 0.30 s | A small cinema audience gasping together in surprise, a short soft ooh gasp, harmless and playful, indoor |
| sfx/bygg.m4a | 0.48 s | Placing a heavy cushioned cinema seat row on a carpeted floor: a soft padded thud followed by a small wooden knock, short, cheerful, close up foley, isolated |
| sfx/stad.m4a | 0.86 s | A soft broom sweeping popcorn off a carpet with a quick dustpan scrape, light and short, close up foley, isolated |
| sfx/mynt.m4a | 0.60 s | A single gold coin picked up with a bright metallic clink and short jingle, close up foley |
| sfx/kassa.m4a | 1.20 s | A vintage brass cash register at a cinema box office ringing: a bright bell ding, the drawer sliding open with coins jingling, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/klick.m4a | 0.04 s | A single soft short tap, a fingertip clicking a small rounded button, crisp tiny click, close up, isolated |
| sfx/fanfar.m4a | 2.36 s | Short cheerful level up fanfare jingle, bright jazzy trumpets and vibraphone playing a quick rising happy melody ending on a major chord, a grand cinema opening, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
