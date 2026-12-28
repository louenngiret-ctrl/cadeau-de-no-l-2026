"""Squelette cuisinier : la marionnette « Squelette mineur » dont seule la tête change (toque), avec la spatule de la fiche de Louenn"""
from PIL import Image
import numpy as np,cv2,json,base64,io,os,shutil
A='/home/claude/depot/marionnettes/squelette-mineur/'; B='/home/claude/depot/marionnettes/squelette-cuisinier/'; os.makedirs(B+'pieces/profil',exist_ok=True)
S=Image.open('/home/claude/louenn/Les asset donné par Louenn/Asset marionette squelette Cuisinier.png').convert('RGBA')
def une(im):
    a=np.array(im); n,l,s,_=cv2.connectedComponentsWithStats((a[:,:,3]>50).astype(np.uint8)); k=1+np.argmax(s[1:,4]); m=cv2.dilate((l==k).astype(np.uint8),np.ones((5,5))); a[:,:,3]*=m; y,x=np.nonzero(a[:,:,3]>20); return Image.fromarray(a).crop((x.min(),y.min(),x.max()+1,y.max()+1))
T=une(S.crop((200,870,870,2140))); P=une(S.crop((4930,980,5390,2650)))
R=json.load(open(A+'rig.json')); V=R['vues']['profil']; p=next(q for q in V['parties'] if q['id']=='tete')
o=Image.open(A+p['image']).convert('RGBA'); k=p['w']/o.width; og=np.array(o.resize((p['w'],p['h']),Image.LANCZOS)).astype(np.float32)
# recaler la mâchoire et le cou de l'ancienne tête sur la nouvelle : la même photo, à une autre échelle
g=lambda a:(a[:,:,:3].mean(2)*a[:,:,3]/255).astype(np.float32); y0=190; t=g(og)[y0:,30:]; best=(-1,)
for s in np.arange(.36,.52,.004):
    n=np.array(T.resize((round(T.width*s),round(T.height*s)),Image.LANCZOS)); q=cv2.copyMakeBorder(g(n),60,60,60,60,cv2.BORDER_CONSTANT); r=cv2.matchTemplate(q,t,cv2.TM_CCOEFF_NORMED); _,v,_,loc=cv2.minMaxLoc(r)
    if v>best[0]: best=(v,s,loc[0]-60,loc[1]-60)
v,s,lx,ly=best; x=p['x']+30-lx; y=p['y']+y0-ly; print('calage',best,'→',x,y)
def ecrit(im,nom,q=88): im.save(B+'pieces/profil/'+nom+'.webp',quality=q,method=6)
for q in V['parties']: shutil.copy(A+q['image'],B+q['image'])
ecrit(T.resize((round(T.width*s*.75),round(T.height*s*.75)),Image.LANCZOS),'tete'); p.update(x=x,y=y,w=round(T.width*s),h=round(T.height*s))
# la spatule : lame vers l'avant quand le bras pend (donc vers le haut quand il le tend)
L=980; e=L/P.height; w,h=round(P.width*e),L; Q=P.rotate(90,expand=True,resample=Image.BICUBIC); iw,ih=Q.size; ecrit(Q.resize((round(iw*e*.6),round(ih*e*.6)),Image.LANCZOS),'arme')
gx,gy=122,1200; pr=.86*L   # la main tient le manche
V['parties'].append({'id':'arme','image':'pieces/profil/arme.webp','x':round(gx-pr),'y':round(gy-w/2),'w':L,'h':w,'pivot':[gx,gy],'parent':'main','z':41.5})
R['nom']='Cuisinier'; json.dump(R,open(B+'rig.json','w'),ensure_ascii=False,indent=1)
im={q['image']:'data:image/webp;base64,'+base64.b64encode(open(B+q['image'],'rb').read()).decode() for q in V['parties']}
src=open(A+'paquet leger.js').read(); i=src.index('"images"') if '"images"' in src else -1; print(src[src.index('"mains"'):][:200])
open(B+'paquet leger.js','w').write('/* Marionnette « Squelette cuisinier » : le squelette de Louenn, avec sa toque et sa spatule. Généré par outils/niveau 2.6/cuisinier.py */\n(window.MARIONNETTES=window.MARIONNETTES||{})["Cuisinier"]='+json.dumps({'rig':R,'images':im},ensure_ascii=False,separators=(',',':'))+';\n'); print(os.path.getsize(B+'paquet leger.js')//1024,'ko')
# aperçu
def pose(cv,q,W,H): z=Image.open(B+q['image']).convert('RGBA').resize((q['w'],q['h'])); cv.alpha_composite(z,(q['x']+1000,q['y']+300))
C=Image.new('RGBA',(1600,2400),(70,80,100,255))
for q in sorted(V['parties'],key=lambda q:q['z']): pose(C,q,0,0)
C.convert('RGB').resize((800,1200)).save('/tmp/cui.jpg')
