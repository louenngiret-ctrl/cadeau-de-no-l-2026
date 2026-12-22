# planche de poses d'une marionnette dans le niveau : python3 tPoses.py sortie.jpg Nom vue regard clip '{"p":1}' t0 t1 n
import sys, json, base64; sys.path.insert(0,'/home/claude/tests')
from t33lib import *
out,nom=sys.argv[1:3]; J=json.loads(sys.argv[3])   # liste de [vue, regard, clip, params, durée]
with session() as (pg, err):
    pg.evaluate('jeu.figer(true)')
    d=pg.evaluate('''([nom,J])=>{ const c=document.createElement('canvas'); const n=J.length, cw=300,ch=420; c.width=cw*Math.min(n,8); c.height=ch*Math.ceil(n/8); const g=c.getContext('2d'); g.fillStyle='#6f7f78'; g.fillRect(0,0,c.width,c.height);
      J.forEach((q,i)=>{ const m=N33.MOD[nom].creer({vue:q[0],regard:q[1]}); m.tourner(q[0],q[1]); if(m.flip) m.flip.t=1; m.jouer(q[2],q[3],0); let t=0; while(t<q[4]){ m.maj(1/60); t+=1/60; } const x=(i%8)*cw+cw/2, y=Math.floor(i/8)*ch+390; g.strokeStyle='#222'; g.beginPath(); g.moveTo(x-140,y); g.lineTo(x+140,y); g.stroke(); m.dessiner(g,x,y,340/m.m.hauteur,{}); });
      return c.toDataURL('image/jpeg',0.9)}''',[nom,J])
    open(out,'wb').write(base64.b64decode(d.split(',')[1])); print(err)
