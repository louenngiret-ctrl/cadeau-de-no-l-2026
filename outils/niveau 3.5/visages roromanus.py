# Les visages complets de Roromanus (« visage supplémentaire roromanus.png » de Louenn), alignés pour le film 3.4, mis au format léger du jeu.
# Même cadre que « pieces/face/tete.png » : ils remplacent la tête de face sans rien décaler.
import sys,base64,io,json
from PIL import Image
S=sys.argv[1]; T=(490*1,745*1)
s=open('marionnettes/roromanus/paquet leger 2.2.js',encoding='utf8').read(); k=s.index('"pieces/face/tete.png":"data:image/webp;base64,')+len('"pieces/face/tete.png":"data:image/webp;base64,'); b=Image.open(io.BytesIO(base64.b64decode(s[k:s.index('"',k)]))); T=b.size; print('tête du paquet',T)
O={}
for n in 'choc choc2 clos dents doute emerveille fronce inquiet peur plisse triste'.split():
    i=Image.open(f'{S}/{n}.png').convert('RGBA').resize(T,Image.LANCZOS); f=io.BytesIO(); i.save(f,'WEBP',quality=86,alpha_quality=90,method=6); O[n]='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode(); print(n,len(f.getvalue())//1024,'Ko')
open('marionnettes/roromanus/visages du film.js','w',encoding='utf8').write('/* Visages complets de Roromanus, photos de Louenn, alignés sur la tête de face du paquet 2.2 (voir « outils/niveau 3.5/visages roromanus.py ») */\nwindow.VISAGES_RORO='+json.dumps(O)+';\n')
im=Image.new('RGB',(T[0]*6,T[1]*2),(90,90,90))
for i,n in enumerate(['_']+list(O)): 
    q=b.convert('RGBA') if n=='_' else Image.open(io.BytesIO(base64.b64decode(O[n].split(',')[1]))).convert('RGBA'); im.paste(q,((i%6)*T[0],(i//6)*T[1]),q)
im.resize((1500,int(1500*im.height/im.width))).save('/tmp/q.jpg')
