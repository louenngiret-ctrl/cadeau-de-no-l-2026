import sys,base64,io,json; sys.path.insert(0,'/home/claude/n45/banc'); sys.argv=['x']
import voir; from PIL import Image
v=voir.Vif(False,.5)
JS="""([nom,clips,clip,q,t,arme,ang,taille])=>{ const N=N44,T=THREE,S=N.S,R=S.R,W=1000,H=1250; const p=SQUELETTE.creer(N.ATL[nom],{clips,arme:arme?N.A.ARMES[arme]:null,taille,souple:clips==='heroine'}); p.armeVisible=!!arme; if(nom==='Violetta'){p.deuxM=true;p.ecart=true;} const sc=new T.Scene(); sc.add(p.objet); Object.assign(p.objet.material,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}); const h=taille*1.55,l=h*W/H,cam=new T.OrthographicCamera(-l/2,l/2,h*.93,-h*.07,.1,60); cam.position.set(Math.sin(ang)*20,0,Math.cos(ang)*20); cam.lookAt(0,0,0); cam.updateMatrixWorld(); const cible={position:new T.Vector3(cam.position.x,1,cam.position.z),matrixWorld:cam.matrixWorld}; p.coupe(); p.jouer(clip,q||{},0); p.vit=clip==='charge'?6:0; for(let i=0;i<t*60;i++) p.maj(1/60,cible); if(clip==='charge'){p.phase=q.ph||1.2;p.fixer();} p.placer(cible); const rt=new T.WebGLRenderTarget(W,H); R.setRenderTarget(rt); R.setClearColor(0,0); R.clear(); R.render(sc,cam); const b=new Uint8Array(W*H*4); R.readRenderTargetPixels(rt,0,0,W,H,b); R.setRenderTarget(null); p.dispose(); const c=document.createElement('canvas'); c.width=W;c.height=H; const g=c.getContext('2d'),im=g.createImageData(W,H); for(let y=0;y<H;y++) for(let x=0;x<W*4;x++) im.data[(H-1-y)*W*4+x]=b[y*W*4+x]; g.putImageData(im,0,0); return c.toDataURL('image/png'); }"""
L={'dosK':['Chevalier','armure','repos',{},1,None,3.14159,1.9],'dosK2':['Chevalier','armure','leve',{},.9,'Chevalier',3.14159,1.9]}
for i in range(1,9): L[f'dos{i}']=[f'Habitant {i}','armure','repos' if i%2 else 'leve',{'bras':'libres'},1,None,3.14159,1.7]
for k,a in L.items():
    try: d=v.p.evaluate(JS,a); Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).save(k+'.png'); print(k)
    except Exception as e: print('KO',k,str(e)[:300])
v.fin()

import numpy as np,cv2
rg=np.random.default_rng(5); W,H=2300,420; P=np.zeros((H,W,4),'f4'); N=list(L)
for rang in range(2):
    for i in range(15):
        k=N[rg.choice(len(N),p=[.22,.14]+[.08]*8)]; a=np.array(Image.open(k+'.png')).astype('f4')/255; ys,xs=np.where(a[...,3]>.3); a=a[max(0,ys.min()-6):ys.min()+int((ys.max()-ys.min())*.55),xs.min()-6:xs.max()+6]; h=int((250 if rang else 200)*a.shape[0]/440*1.35); w=int(a.shape[1]*h/a.shape[0]); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA); al=a[...,3]; b=cv2.GaussianBlur(al,(0,0),3); bord=np.clip(al-np.roll(b,(5,0),(0,1)),0,1)*al; c=np.float32([.020,.010,.045])*(1+rang*0)+bord[...,None]*np.float32([.75,.42,1.0])*(.9 if rang==0 else .7)+a[...,:3]*.05
        x=int((i+.5*rang)*W/14.6-w/2+rg.uniform(-14,14)); y=H-h+int(rg.uniform(0,34))+(0 if rang else -70); X0,X1=max(0,x),min(W,x+w); Y0,Y1=max(0,y),min(H,y+h)
        if X1<=X0: continue
        q=al[Y0-y:Y1-y,X0-x:X1-x,None]; P[Y0:Y1,X0:X1,:3]=P[Y0:Y1,X0:X1,:3]*(1-q)+c[Y0-y:Y1-y,X0-x:X1-x]*q; P[Y0:Y1,X0:X1,3:]=P[Y0:Y1,X0:X1,3:]*(1-q)+q
P[...,:3]/=np.maximum(P[...,3:],.01); Image.fromarray((P.clip(0,1)*255).astype('u1'),'RGBA').save('/home/claude/depot/assets/Le monde des souvenirs/plateau/public.webp',quality=84); im=Image.new('RGB',(W,H),(60,40,100)); q=Image.fromarray((P.clip(0,1)*255).astype('u1'),'RGBA'); im.paste(q,(0,0),q); im.save('/tmp/public.jpg')
