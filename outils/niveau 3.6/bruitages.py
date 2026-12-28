# Bruitages du 3.6 : un choix dans ceux des niveaux 3.3 et 3.5, plus la voix de la projection (« Blip 00 », voix envoy) et deux coffres (TomMusic).
import re,os,sys,zipfile,subprocess,base64
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); S=R+"/niveaux/3.6 Le refuge de la déesse/bruitages.js"; Z=sys.argv[1]; B={}
for f,L in ((R+"/niveaux/3.5 L'arbre et la bibliothèque/bruitages.js",['bois grince','marche d escabeau','carillon','clochette seule','clochettes','verre frotte','livre ','course bois','pas bois','pas pierre','retombe bois','saut bois','declic','grande porte','grille se leve','loquet','porte ferme','porte ouvre','serrure','tiroir','engrenage','racines','moulin','torche','eboulis','pierre','onde','magie','esprit']),(R+"/niveaux/3.3 La traversée de la forêt/bruitages.js",['coffre','eclaboussure','pas eau','pas terre','atterrit','torche allume','vague'])):
    for n,u in re.findall(r'"([^"]{2,40})":\s*"(data:[^"]+)"',open(f).read()):
        if any(n.startswith(q) for q in L) and n not in B: B[n]=u
z=zipfile.ZipFile(Z)
for n,f in (('voix romanus','ogg/envoy_blip_01.ogg'),('voix romanus question','ogg/envoy_question.ogg')):
    open('/tmp/v.ogg','wb').write(z.read(f)); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/v.ogg','-ac','1','-b:a','80k','/tmp/v.mp3'],check=True); B[n]='data:audio/mpeg;base64,'+base64.b64encode(open('/tmp/v.mp3','rb').read()).decode()
open(S,'w').write('/* Bruitages et voix du niveau 3.6 (voir sons/Sources et licences.txt) */\nwindow.BRUITS36 = {\n'+',\n'.join(f' "{n}": "{u}"' for n,u in B.items())+'\n};\n'); print(len(B),os.path.getsize(S)//1024,'Ko')
