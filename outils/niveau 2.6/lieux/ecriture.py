import base64
from fontTools import subset
from fontTools.ttLib import TTFont
src="/home/claude/louenn/Carnet de cassie/Ecriture manuscrite du carnet.ttf"; f=TTFont(src)
o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; s=subset.Subsetter(o); s.populate(unicodes=list(range(32,384))+[0x2018,0x2019,0x201c,0x201d,0x2026,0x2013,0x2014,0xab,0xbb,0x153,0x152,0x2190,0x2192,0x2191,0x2193]); s.subset(f); f.flavor='woff2'; f.save('/tmp/ec.woff2')
b=open('/tmp/ec.woff2','rb').read(); print(len(b)//1024,'ko')
open('/home/claude/depot/assets/La chambre de la reine/ecriture.js','w').write('/* Écriture du carnet de Cassie : police Kalam (Indian Type Foundry, licence OFL), choisie par Louenn */\n(function(){ const f = new FontFace("Kalam", "url(data:font/woff2;base64,'+base64.b64encode(b).decode()+')"); document.fonts.add(f); window.POLICE26 = f.load(); })();\n')
