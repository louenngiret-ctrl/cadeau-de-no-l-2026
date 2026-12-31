# stills.py sortie colonnes scene:t1,t2 scene:t…  : images pleine définition aux instants voulus
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from banc import *
from PIL import Image
import io
out,n=sys.argv[1],int(sys.argv[2]); L=[]
for a in sys.argv[3:]:
    sc,ts=a.split(':'); b=Banc('index.html',q='?scene='+sc,qualite=0.75); b.attendre('window.jeuPret||window.jeuErreur',180); b.js("()=>{N44.S.lissage=4;N44.S.dim(1920,1080);}")
    b.js("""()=>{window.auto=(n)=>{for(let i=0;i<n;i++){const D=N44.dialogue,L=D&&D.ligne; if(L&&L.fin&&!L.voix&&!D.o.auto){L.att=(L.att||0)+1; if(L.att>50){N44.suivante();}} jeu.pas(1);}}}"""); t=0
    for x in map(float,ts.split(',')): b.js(f'()=>auto({int((x-t)*60)})'); t=x; d=b.js('()=>jeu.image(0.92)'); L.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))))
    b.fin()
w,h=(960,540) if n>1 else (1280,720); c=Image.new('RGB',(w*n,h*((len(L)+n-1)//n)))
for i,m in enumerate(L): c.paste(m.resize((w,h)),((i%n)*w,(i//n)*h))
c.save(out,quality=88)
