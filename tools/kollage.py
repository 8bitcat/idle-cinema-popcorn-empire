# python tools/kollage.py ut.png <fore|efter|båda> scen scen …   (halv skala → 390 bred)
import sys
from PIL import Image
ut, lage, *sc = sys.argv[1:]; L = ['fore', 'efter'] if lage == 'båda' else [lage]
im = [Image.open(f'tools/out/omritning/{s}-{l}.png').convert('RGB').resize((390, 844), Image.NEAREST) for s in sc for l in L]
S = Image.new('RGB', (394 * len(im), 844), 'white')
for i, a in enumerate(im): S.paste(a, (i * 394, 0))
S.save(ut)
