# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Idle Cinema: Popcorn Empire har bara en variant.
#   . ios-linux/variant.sh [bio]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-bio}
case "$VARIANT" in
  bio) APPNAMN=IdleCinema; BUNDLE=io.eightbitcat.idlecinemapopcornempire; APPID=6850369907; NAMN="Idle Cinema: Popcorn Empire"; SCHEMA=idlecinema ;;
  *) echo "okänd variant «$VARIANT» (bio)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
