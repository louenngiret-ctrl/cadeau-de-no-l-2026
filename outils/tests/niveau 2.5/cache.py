"""rayon : ray.py scene t x y (0..1) → objets et points touchés"""
import sys; sys.path.insert(0,'/home/claude/cadeau-de-no-l-2026/outils/tests/niveau 2.5')
from outil import *; import json,urllib.parse
scene,t=sys.argv[1],float(sys.argv[2]); pts=[tuple(map(float,a.split(','))) for a in sys.argv[3:]]; port=int(__import__('os').environ.get('PORT','8790'))
h=serveur(port)
with sync_playwright() as p:
    b,pg=nav(p,1920,1080); pg.add_init_script('window.TEST25={qualite:.3}'); pg.goto(f'http://127.0.0.1:{port}/'+urllib.parse.quote('niveaux/2.5 Le miroir de la Lune/index.html')+f'?scene={scene}'); pg.wait_for_function('window.jeuPret',timeout=90000)
    n=round(t*60)
    while n>0: k=min(n,120); pg.evaluate('n=>{for(let i=0;i<n;i++)jeu.pas(1)}',k); n-=k
    pg.evaluate('()=>jeu.image(.5)&&0')
    for x,y in pts:
        print(x,y,pg.evaluate("""([x,y])=>{const N=jeu.N,S=N.S,g=S.rendu||S.R; const rd=g||Object.values(S).find(v=>v&&v.isWebGLRenderer); const cv=document.createElement('canvas'); cv.width=cv.height=1; const c=cv.getContext('2d',{willReadFrequently:true}); const lire=()=>{ rd.render(S.scene,S.cam); const d=rd.domElement; c.drawImage(d,x*d.width|0,y*d.height|0,1,1,0,0,1,1); return [...c.getImageData(0,0,1,1).data].slice(0,3); }; { rd.render(S.scene,S.cam); const w=rd.domElement.width,hh=rd.domElement.height,k=document.createElement('canvas'); k.width=w;k.height=hh;const q=k.getContext('2d');q.drawImage(rd.domElement,0,0);const D=q.getImageData(0,y*hh|0,w,1).data;let b=[];for(let i=0;i<w*.06;i++)if(D[i*4]>D[i*4+2]+8)b.push(i);window.B=b; x=(b.length&&!x)?(b[b.length>>1]+.5)/w:x; } const ref=lire(), o=['réf '+ref+' x='+x+' n='+B.length+' '+B.slice(0,40)]; S.scene.children.forEach((m,i)=>{ if(!m.visible) return; m.visible=false; const v=lire(); m.visible=true; const e=Math.abs(v[0]-ref[0])+Math.abs(v[1]-ref[1])+Math.abs(v[2]-ref[2]); if(e>6) o.push(i+' '+m.type+' '+(m.geometry?m.geometry.type:m.children.length+' enfants')+' pos '+m.position.toArray().map(q=>q.toFixed(2))+' → '+v); }); return o.join('\\n'); }""",[x,y]))
    b.close()
h.shutdown()
