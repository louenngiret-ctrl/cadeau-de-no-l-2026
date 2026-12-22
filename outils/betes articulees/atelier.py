# Atelier : poses d'une marionnette sur une planche. usage : atelier.py sortie.jpg "Nom:dossier" ... -- "clip|params|phase" ...
import sys, json, base64, subprocess, time, urllib.parse; sys.path.insert(0,'/home/claude/tests')
from playwright.sync_api import sync_playwright
a=sys.argv[1:]; out=a[0]; i=a.index('--'); bs=[x.split(':') for x in a[1:i]]; cs=[x.split('|') for x in a[i+1:]]
DEP='/home/claude/depot'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); err=[]; pg.on('pageerror',lambda e:err.append(str(e))); pg.goto('about:blank')
    for f in ['moteur/marionnette.js','commun/clips.js','commun/clips foret.js','commun/clips 3.3.js','commun/clips betes.js']+[f'marionnettes/{d}/paquet leger.js' for _,d,*_r in bs]: pg.add_script_tag(path=f'{DEP}/{f}')
    d=pg.evaluate('''async ([bs,cs])=>{ const nc=Math.min(4,cs.length), nl=Math.ceil(cs.length/nc), cw=480, ch=400; const c=document.createElement('canvas'); c.width=nc*cw; c.height=nl*ch*bs.length; const g=c.getContext('2d'); g.fillStyle='#93a18c'; g.fillRect(0,0,c.width,c.height);
      for(let bi=0;bi<bs.length;bi++){ const M=await Marionnette.charger(MARIONNETTES[bs[bi][0]]); 
        cs.forEach(([clip,par,ph,tt],i)=>{ const m=M.creer({vue:'profil',regard:-1}); m.tourner('profil',-1); m._gr=0; m.jouer(clip,Object.assign({},JSON.parse(par||'{}')),0); m.phase=(+ph||0)*Math.PI*2; m.clip.t=+tt||0; m.t=+tt||0; m.maj(1e-6); m.flip.t=1; const X=(i%nc)*cw+cw*0.52, Y=(bi*nl+Math.floor(i/nc))*ch+ch-24; g.setTransform(1,0,0,1,0,0); g.fillStyle='rgba(40,50,30,.35)'; g.fillRect(X-cw*0.5,Y,cw*0.96,3);
          m.dessiner(g,X,Y,(bs[bi][2]?+bs[bi][2]:340)/M.hauteur); g.setTransform(1,0,0,1,0,0); g.fillStyle='#000'; g.font='18px sans-serif'; g.fillText(clip+' '+(ph||'')+' '+(par||''),(i%nc)*cw+8,(bi*nl+Math.floor(i/nc))*ch+20); }); }
      return c.toDataURL('image/jpeg',0.9); }''',[bs,cs])
    open(out,'wb').write(base64.b64decode(d.split(',')[1])); print(err); b.close()
