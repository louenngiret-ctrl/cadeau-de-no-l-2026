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
        print(x,y,pg.evaluate('''([x,y])=>{const N=jeu.N,S=N.S,T=window.THREE; const r=new T.Raycaster(); S.scene.updateMatrixWorld(); r.setFromCamera(new T.Vector2(x*2-1,1-y*2),S.cam); const o=[]; S.scene.traverseVisible(m=>{ if(m.isMesh||m.isSprite||m.isPoints){ const s=m.material.side; m.material.side=2; let L=[]; try{ L=r.intersectObject(m,false);}catch(e){} m.material.side=s; for(const i of L) o.push([+i.distance.toFixed(2),(m.isInstancedMesh?"INST ":"")+(m.name||m.parent.name||m.geometry.type)+" "+m.parent.children.indexOf(m)+'/'+(m.material.name||m.material.type)+'/s'+s, i.point.toArray().map(v=>+v.toFixed(2)).join(' '), i.face?i.face.normal.clone().transformDirection(m.matrixWorld).dot(r.ray.direction).toFixed(2):'']); } }); o.sort((a,b)=>a[0]-b[0]); return 'cam '+S.cam.position.toArray().map(v=>v.toFixed(2)).join(' ')+' coupe '+N.GA.coupe.toFixed(2)+'\\n'+o.slice(0,14).map(e=>e.join(' | ')).join('\\n'); }''',[x,y]))
    b.close()
h.shutdown()
