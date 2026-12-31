import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from banc import *
from PIL import Image
import io
S=[]
for mode in ():
    b=Banc('index.html',q='?scene=quiz',qualite=.4); b.attendre('window.jeuPret||window.jeuErreur',180); b.js("()=>{jeu.pas(5);jeu.passe();jeu.pas(60);}")
    r=b.js("""()=>{const N=N44,Z=N.quizTest,m='%s'; const H=[]; let n=0,der=null,pas=0,prem=0; while(N.etat.chapitre==='quiz'&&pas<60*900){ if(Z.q&&Z.kr>=1&&Z.choix<0&&Z.touche<0&&der!==Z.q){ der=Z.q; n++; const premier=n<=10; const bon=m==='juste'||(m==='faux'&&!premier)||(m==='egalite'&&(!premier||n%%2)); const i=Z.ordre.findIndex(o=>bon?o===0:o!==0); Z.touche=i; H.push(Z.num+(bon?'+':'-')+Z.pts.join('/')); } if(!Z.q) der=null; jeu.pas(1); pas++; } return {H,n,s:Math.round(pas/60),pts:Z.pts,ch:N.etat.chapitre}; }"""%mode)
    print(mode,r); print([x for x in b.err if 'GPU' not in x and '404' not in x][:3]); b.fin()
b=Banc('index.html',q='?scene=quiz',qualite=.5); b.attendre('window.jeuPret||window.jeuErreur',180); b.js("()=>{jeu.pas(5);jeu.passe();jeu.pas(60);}"); L=[]
for bon in (1,0):
    b.js("""()=>{const N=N44,Z=N.quizTest; let p=0; while(!(Z.q&&Z.kr>=1&&Z.choix<0)&&p++<2000) jeu.pas(1); Z.touche=Z.ordre.findIndex(o=>%s?o===0:o!==0);}"""%bon)
    for n in (20,110,60,120,150): b.js(f'()=>jeu.pas({n})'); L.append(Image.open(io.BytesIO(base64.b64decode(b.js('()=>jeu.image(0.85)').split(',')[1]))).resize((640,360)))
c=Image.new('RGB',(640*5,720)); [c.paste(m,((i%5)*640,(i//5)*360)) for i,m in enumerate(L)]; c.save('/tmp/quiz.jpg',quality=82); b.fin()
