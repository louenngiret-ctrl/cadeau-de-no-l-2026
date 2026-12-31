import sys,base64,io,json; sys.path.insert(0,'/home/claude/n45/banc'); sys.argv=['x']
import voir; from PIL import Image
v=voir.Vif(False,.5)
JS="""([nom,clips,clip,q,t,arme,ang,taille])=>{ const N=N44,T=THREE,S=N.S,R=S.R,W=1000,H=1250; const p=SQUELETTE.creer(N.ATL[nom],{clips,arme:arme?N.A.ARMES[arme]:null,taille,souple:clips==='heroine'}); p.armeVisible=!!arme; if(nom==='Violetta'){p.deuxM=true;p.ecart=true;} const sc=new T.Scene(); sc.add(p.objet); Object.assign(p.objet.material,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}); const h=taille*1.55,l=h*W/H,cam=new T.OrthographicCamera(-l/2,l/2,h*.93,-h*.07,.1,60); cam.position.set(Math.sin(ang)*20,0,Math.cos(ang)*20); cam.lookAt(0,0,0); cam.updateMatrixWorld(); const cible={position:new T.Vector3(cam.position.x,1,cam.position.z),matrixWorld:cam.matrixWorld}; p.coupe(); p.jouer(clip,q||{},0); p.vit=clip==='charge'?6:0; for(let i=0;i<t*60;i++) p.maj(1/60,cible); if(clip==='charge'){p.phase=q.ph||1.2;p.fixer();} p.placer(cible); const rt=new T.WebGLRenderTarget(W,H); R.setRenderTarget(rt); R.setClearColor(0,0); R.clear(); R.render(sc,cam); const b=new Uint8Array(W*H*4); R.readRenderTargetPixels(rt,0,0,W,H,b); R.setRenderTarget(null); p.dispose(); const c=document.createElement('canvas'); c.width=W;c.height=H; const g=c.getContext('2d'),im=g.createImageData(W,H); for(let y=0;y<H;y++) for(let x=0;x<W*4;x++) im.data[(H-1-y)*W*4+x]=b[y*W*4+x]; g.putImageData(im,0,0); return c.toDataURL('image/png'); }"""
L={'violetta':['Violetta','armure','epaule',{},1,'Violetta',.35,1.95],'sandrina':['Sandrina','geante','veille',{},1,'Sandrina',.0,16.0],'tanya':['Chevalier','armure','repos',{'plantee':1},1,'Chevalier',.3,1.9],'cavalier':['Chevalier','armure','salut',{},.9,'Chevalier',-.5,1.9]}
for i in range(1,9): L[f'hab{i}']=[f'Habitant {i}','armure','charge',{'ph':1.2},.5,None,1.5,1.7]
for k,a in L.items():
    try: d=v.p.evaluate(JS,a); Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).save(k+'.png'); print(k)
    except Exception as e: print('KO',k,str(e)[:300])
v.fin()
W=Image.new('RGB',(6*300,2*375),(140,140,150))
for i,k in enumerate(L):
    im=Image.open(k+'.png'); im.thumbnail((300,375)); W.paste(im,((i%6)*300,(i//6)*375),im)
W.save('/tmp/ti.jpg')
