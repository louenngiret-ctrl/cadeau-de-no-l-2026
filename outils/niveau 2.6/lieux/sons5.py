"""v0.5 : bruitages enregistrés qui remplacent les derniers sons synthétiques du moteur (pas, sauts, coups, éclats)"""
import re,json,base64,subprocess
N='/home/claude/depot/niveaux/'; O=N+'2.6 La chambre de la reine/'
def banque(f): return dict(re.findall(r'"([^"]+)"\s*:\s*"(data:audio/[^"]+)"',open(f,encoding='utf8').read()))
A=banque(N+'3.6 Le refuge de la déesse/bruitages.js'); B={**banque(N+'2.5 Le miroir de la Lune/bruitages.js')}
S={k:A[k] for k in ['pas pierre 1','pas pierre 2','pas pierre 3','pas pierre 4','pas pierre 5','atterrit pierre','atterrit bois','saut bois','tissu 1','tissu 2','harpe monte','harpe descend','goutte 1','goutte 2','goutte 3','goutte 4','clochettes 1','clochettes 2','clochettes 3','clochettes 4','clochettes 5','deesse eclat','coffre','livre claque']}
S.update({k:B[k] for k in ['touche 1','touche 2','touche 3','fronde']})
def filtre(uri,f):
    r=subprocess.run(['ffmpeg','-v','error','-i','-','-af',f,'-ac','1','-ar','32000','-c:a','libvorbis','-q:a','3','-f','ogg','-'],input=base64.b64decode(uri.split(',')[1]),capture_output=True,check=True).stdout; return 'data:audio/ogg;base64,'+base64.b64encode(r).decode()
for i in range(1,5): S[f'pas tapis {i}']=filtre(A[f'pas bois {i}'],'lowpass=f=620,volume=1.5')
open(O+'bruitages 2.js','w',encoding='utf8').write("/* Bruitages ajoutés pour la v0.5, tous enregistrés (repris du 2.5 et du 3.6). Généré par outils/niveau 2.6/sons5.py */\nwindow.BRUITS26 = Object.assign(window.BRUITS26 || {}, {\n"+',\n'.join('  %s: "%s"'%(json.dumps(k,ensure_ascii=False),v) for k,v in S.items())+'\n});\n')
import os; print(len(S),os.path.getsize(O+'bruitages 2.js')//1024,'ko')
