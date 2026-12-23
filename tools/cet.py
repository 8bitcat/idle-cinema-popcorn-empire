# Öppnar versalen C i PixelifySans: originalets öppning är 1 bildpunkt och läses som O. Nu är den 3. Går att köra flera gånger.
# OBS: tools/femman.py får bara köras en gång på originalfilen. Ç, Ć m.fl. är sammansatta av C och följer med.
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
import os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','spel','fonts','PixelifySans.ttf'); t=TTFont(F); g=t['glyf']['C']; c=list(g.coordinates)
assert len(c)==20 and c[9][0]==525 and c[14][0]==423
c[9]=(525,440); c[10]=(423,440); c[14]=(423,179); c[15]=(525,179)
g.coordinates=GlyphCoordinates(c); g.recalcBounds(t['glyf']); t.save(F); print('ok')
