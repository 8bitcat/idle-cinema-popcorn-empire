"""Idle Cinema: Popcorn Empire: promptarna till effekterna (Stable Audio Open). Används av gen_ft_sfx.py och ft_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- entrén och kassan ----
    "biljett": ("A paper cinema ticket being torn off a roll with a quick crisp rip and a tiny stamp thunk, short, "
                "close up foley, isolated", 1, NEG_FOLEY),
    "pling": ("A single soft notification ping, one bright clear glockenspiel note with a short gentle ring, cute "
              "mobile game, isolated", 2, NEG_MUS),
    "oj": ("A tiny sad oh no blip, two short soft descending chiptune bloops, cute and harmless, not a voice, "
           "cozy video game, isolated", 1, NEG_MUS),
    # ---- godisdisken och salongen ----
    "popcorn": ("Popcorn kernels popping in a hot popcorn machine kettle, a quick burst of crisp light pops, short, "
                "close up foley, isolated", 2, NEG_FOLEY),
    "gong": ("A warm soft gong struck once with a gentle shimmering ring, the show is about to start in an old "
             "cinema, short, isolated", 3, NEG_MUS),
    "projektor": ("An old film projector starting to run: a soft mechanical whirr with a gentle rhythmic clicking "
                  "of the film reel, short, close up foley", 2, NEG_FOLEY),
    "skratt": ("A small friendly cinema audience laughing together warmly at a funny scene, short burst of happy "
               "laughter, indoor, not too loud", 2, NEG_DJUR),
    "jubel": ("A small cinema audience cheering and applauding happily after a movie ends, short warm applause "
              "with a few cheers, indoor", 3, NEG_DJUR),
    "flamt": ("A small cinema audience gasping together in surprise, a short soft ooh gasp, harmless and playful, "
              "indoor", 1, NEG_ROST),
    # ---- bygge och städning ----
    "bygg": ("Placing a heavy cushioned cinema seat row on a carpeted floor: a soft padded thud followed by a small "
             "wooden knock, short, cheerful, close up foley, isolated", 2, NEG_FOLEY),
    "stad": ("A soft broom sweeping popcorn off a carpet with a quick dustpan scrape, light and short, close up "
             "foley, isolated", 2, NEG_FOLEY),
    # ---- pengarna ----
    "mynt": ("A single gold coin picked up with a bright metallic clink and short jingle, close up foley", 1,
             NEG_FOLEY),
    "kassa": ("A vintage brass cash register at a cinema box office ringing: a bright bell ding, the drawer sliding "
              "open with coins jingling, close up foley", 2, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    "klick": ("A single soft short tap, a fingertip clicking a small rounded button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    # ---- nivåer ----
    "fanfar": ("Short cheerful level up fanfare jingle, bright jazzy trumpets and vibraphone playing a quick "
               "rising happy melody ending on a major chord, a grand cinema opening, video game", 3, NEG_MUS),
}
