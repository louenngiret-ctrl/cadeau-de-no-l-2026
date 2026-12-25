"""Refait les vignettes du manuel avec le nouveau gardien et retire l'ancien personnage du paquet « automate.js »."""
import re,json,base64,io,os
from PIL import Image,ImageDraw
ici=os.path.dirname(os.path.abspath(__file__)); A=os.path.join(ici,'..','..',"assets","L'arbre et la bibliothèque"); f=os.path.join(A,'automate.js'); s=open(f,encoding='utf8').read(); i=s.index('{'); tete=s[:i]; E=json.loads(s[i:s.rindex('}')+1]); im=lambda k:Image.open(io.BytesIO(base64.b64decode(E[k].split(',')[1])))
g=json.loads(open(os.path.join(A,'gardien.js'),encoding='utf8').read().split('window.GARDIEN35=')[1].rstrip(';\n')); F=Image.open(io.BytesIO(base64.b64decode(g['image'].split(',')[1]))).convert('RGBA'); spr=lambda n,k:F.crop((k*g['w'],g['anims'][n][0]*g['h'],(k+1)*g['w'],(g['anims'][n][0]+1)*g['h']))
R=(150,40,34,255); K=(16,13,6,255)
def vignette(nom,k,dy,fx):
    q=Image.new('RGBA',(168,110)); fond=Image.new('RGBA',(384,216)); fond.alpha_composite(im('brume').convert('RGBA')); fond.alpha_composite(im('sol').convert('RGBA')); q.paste(fond.crop((108,82,276,192)),(0,0)); d=ImageDraw.Draw(q); d.line((0,92,167,92),fill=K)
    if fx=='avant': fx=None
    p=spr(nom,k); q.alpha_composite(p,(100-g['ox'],92-g['sol']-dy)) if 100-g['ox']>=0 and 92-g['sol']-dy>=0 else q.alpha_composite(p.crop((max(0,g['ox']-100),max(0,g['sol']+dy-92),g['w'],g['h'])),(max(0,100-g['ox']),max(0,92-g['sol']-dy)))
    if fx: fx(d)
    return q.resize((168*8,110*8),0)
T={}
def estoc(d):
    for y in(56,62): d.line((14,y,50,y),fill=R,width=1)
    d.polygon([(6,59),(15,53),(15,65)],fill=R)
def lune(d):
    d.arc((22,10,96,86),150,262,fill=R,width=2); d.polygon([(18,60),(30,60),(24,70)],fill=R)
def fauche(d): d.arc((10,74,140,104),20,165,fill=R,width=2); d.polygon([(8,84),(10,96),(19,90)],fill=R)
for page,(nom,k,dy,fx) in {'m_estoc':('estoc_pre',7,0,estoc),'m_lune':('lune_pre',6,4,lune),'m_fauche':('fauche_pre',7,0,fauche)}.items():
    P=im(page).convert('RGB'); a=P.load(); 
    # cadre noir de la vignette d'origine
    x0,y0,x1,y1=130,375,1475,1255; V=vignette(nom,k,dy,fx).convert('RGB'); P.paste(V.resize((x1-x0-16,y1-y0-16),0),(x0+8,y0+8)); D=ImageDraw.Draw(P)
    for q in range(8): D.rectangle((x0+q,y0+q,x1-q,y1-q),outline=(16,13,6))
    b=io.BytesIO(); P.save(b,'WEBP',lossless=True,method=6); E[page]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); P.resize((400,566)).save(f'/tmp/{page}.png')
for k in('idle','att','run','jump','death','dash'): E.pop(k,None)
open(f,'w',encoding='utf8').write("/* Combat de l'automate : décor, héroïne, manuel et pastilles de Louenn ; vignettes du manuel refaites avec le gardien de « gardien.js ». */\nwindow.ENCRE35 = "+json.dumps(E,ensure_ascii=False)+';\n'); print(len(E),os.path.getsize(f)//1024,'Ko')
