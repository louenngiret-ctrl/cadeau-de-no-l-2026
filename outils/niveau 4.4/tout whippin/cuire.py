"""Cuit les marionnettes du dépôt en petites planches de 8 poses (abattu -> émerveillé) pour les foules du royaume"""
import base64,urllib.parse,json,io
from playwright.sync_api import sync_playwright
from PIL import Image
D=['habitant %d'%i for i in range(1,9)]+['cerf','biche','faon','lapin','renard','herisson','ours','passeur-debout','squelette-cuisinier','squelette-mineur','zombie','roi-cerf']
H={'Habitant 1':'leve','Habitant 2':'coeur','Habitant 3':'tete','Habitant 4':'etonne','Habitant 5':'coeur','Habitant 6':'leve','Habitant 7':'etonne','Habitant 8':'tete','Zombie':'z'}
with sync_playwright() as pw:
    b=pw.chromium.connect_over_cdp('http://127.0.0.1:9333'); p=b.contexts[0].new_page(); p.on('pageerror',lambda e:print('ERR',str(e)[:200])); p.on('console',lambda m:print(m.text[:300])); p.goto('http://127.0.0.1:8745/marionnettes/'); p.set_content('<canvas id=c></canvas>')
    for s in ['/moteur/marionnette.js','/commun/clips.js','/commun/clips foret.js','/commun/clips betes.js','/commun/clips 3.3.js','/commun/clips fresque.js']+['/marionnettes/%s/paquet leger.js'%d for d in D]:
        try: p.add_script_tag(url='http://127.0.0.1:8745'+urllib.parse.quote(s))
        except Exception as e: print(s,str(e)[:80])
    d=p.evaluate('''async(H)=>{ const CW=200,CH=264,NF=8, L=Object.keys(MARIONNETTES); const c=document.getElementById('c'); c.width=CW*NF; c.height=CH*L.length; const g=c.getContext('2d'); g.imageSmoothingQuality='high'; const ordre=[];
      const charge=(u)=>new Promise(r=>{const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=u;});
      for(let li=0;li<L.length;li++){ const k=L[li], M=MARIONNETTES[k]; ordre.push(k);
        for(let f=0;f<NF;f++){ const u=f/(NF-1), e=u*u*(3-2*u), x=f*CW+CW/2, y=li*CH+CH-8; g.save(); g.beginPath(); g.rect(f*CW+1,li*CH+1,CW-2,CH-2); g.clip();
          if(H[k]){ const V=M.rig.vues.face, P={}; for(const q of V.parties){ P[q.id]=q; if(!q.im) q.im=await charge(M.images[q.image]); }
            const G=H[k], a={}, R=Math.PI/180, m=(i,v0,v1)=>{a[i]=(v0+(v1-v0)*e)*R;}; m('tete',13,G==='z'?-16:-9); m('torse',4,-3);
            const B={leve:[158,18],coeur:[28,-118],tete:[118,-128],etonne:[62,-52],z:[34,-20]}[G]; m('bras haut G',5,B[0]*.98); m('avant bras G',4,B[1]*-1*(-1)); m('bras haut D',-5,-B[0]*1.04); m('avant bras D',-4,-B[1]);
            const T=V.sol, s=(CH-34)/((V.haut||0)?T:T*.62), sc=(CH-88)/Math.max(560,T-Math.min(...V.parties.map(q=>q.y))); 
            const mat=(id)=>{ const q=P[id]; if(!q) return new DOMMatrix(); const pa=id==='bassin'?null:id==='torse'?'bassin':id.startsWith('avant bras')?id.replace('avant bras','bras haut'):id.startsWith('main')?id.replace('main','avant bras'):id.startsWith('tibia')?id.replace('tibia','cuisse'):id.startsWith('pied')?id.replace('pied','tibia'):q.parent; let M0=pa&&P[pa]?mat(pa):new DOMMatrix(); return M0.translate(q.pivot[0],q.pivot[1]).rotate((a[id]||0)/R).translate(-q.pivot[0],-q.pivot[1]); };
            const base=new DOMMatrix().translate(x,y).scale(sc).translate(-V.centre,-V.sol);
            for(const q of [...V.parties].sort((A,B)=>(A.z||0)-(B.z||0))){ if(!q.im) continue; const t=base.multiply(mat(q.id)); g.setTransform(t); g.drawImage(q.im,q.x,q.y,q.w,q.h); } g.setTransform(1,0,0,1,0,0);
          } else { const R=M.rig, V=Object.keys(R.vues), v=R.vues.face?'face':V[0], m=(M._m||(M._m=await Marionnette.charger(M))).creer(); 
            const bete=/Cerf|Biche|Faon|Lapin|Renard|Herisson|Ours|cerf/.test(k); try{ if(bete) m.jouer('bete repos',{tete:24*(1-e),broute:1-e,alerte:e}); }catch(er){console.log(k+' '+er);} for(let n=0;n<40;n++) m.maj(1/30); 
            if(!M._t){ M._t=document.createElement('canvas'); M._t.width=900; M._t.height=700; } const tg=M._t.getContext('2d',{willReadFrequently:true}); const sc0=420/R.vues[v].sol; if(!M._b){ M._b=[1e9,1e9,-1e9,-1e9]; for(const e2 of [0,1]){ const m2=M._m.creer(); try{ if(bete) m2.jouer('bete repos',{tete:24*(1-e2),broute:1-e2,alerte:e2}); }catch(er){} for(let n=0;n<40;n++) m2.maj(1/30); tg.setTransform(1,0,0,1,0,0); tg.clearRect(0,0,900,700); m2.dessiner(tg,450,660,sc0,{base:[1,0,0,1,0,0]}); const dd=tg.getImageData(0,0,900,700).data; for(let yy=0;yy<700;yy+=3) for(let xx=0;xx<900;xx+=3) if(dd[(yy*900+xx)*4+3]>40){ M._b[0]=Math.min(M._b[0],xx); M._b[1]=Math.min(M._b[1],yy); M._b[2]=Math.max(M._b[2],xx); M._b[3]=Math.max(M._b[3],yy); } } }
            tg.setTransform(1,0,0,1,0,0); tg.clearRect(0,0,900,700); m.dessiner(tg,450,660,sc0,{base:[1,0,0,1,0,0]}); tg.setTransform(1,0,0,1,0,0); const q=M._b, bw=q[2]-q[0]+8, bh=q[3]-q[1]+8, z=Math.min((CW-6)/bw,(CH-14)/bh); g.setTransform(1,0,0,1,0,0); g.drawImage(M._t,q[0]-4,q[1]-4,bw,bh,x-bw*z/2,y+4-bh*z,bw*z,bh*z); g.setTransform(1,0,0,1,0,0); }
          g.restore(); } }
      return [ordre,c.toDataURL('image/png')]; }''',H)
    print(d[0]); im=Image.open(io.BytesIO(base64.b64decode(d[1].split(',')[1]))); im.save('/home/claude/n46/src/peuple.png'); bg=Image.new('RGB',im.size,(110,110,115)); bg.paste(im,(0,0),im); w,h=im.size; n=len(d[0]); half=(n+1)//2; o=Image.new('RGB',(w*2,264*half)); o.paste(bg.crop((0,0,w,264*half)),(0,0)); o.paste(bg.crop((0,264*half,w,h)),(w,0)); o.resize((w*2*6//10,264*half*6//10)).save('/tmp/peuple.jpg'); json.dump(d[0],open('/home/claude/n46/src/peuple.json','w')); p.close()
