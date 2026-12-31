import sys,time,subprocess; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import banc
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8751','--bind','127.0.0.1'],cwd=banc.DEP,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
pw=sync_playwright().start(); br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=banc.ARGS); p=br.new_page(viewport={'width':960,'height':540}); err=[]
p.on('pageerror',lambda e:err.append(str(e)[:300]))
p.goto('http://127.0.0.1:8751/index.html'); time.sleep(1); n=p.evaluate("()=>{const s=sequence('cacasouille'); return s.map(e=>e.id).join(' ')}"); print(n)
i=p.evaluate("()=>{const s=sequence(P.premiere); const i=s.findIndex(e=>e.id==='4.4'); jouer(i,true); return i;}"); 
f=None; time.sleep(3); print("i",i,p.evaluate("()=>[P.i,document.getElementById(\"scene\").innerHTML.slice(0,300)]"),[x.url for x in p.frames],err)
for _ in range(90):
    f=next((x for x in p.frames if '4.4' in __import__('urllib.parse').parse.unquote(x.url)),None)
    if f:
        try:
            if f.evaluate('window.jeuPret||window.jeuErreur||false'): break
        except Exception: pass
    time.sleep(.5)
print('niveau',f and f.evaluate('window.jeuErreur||"prêt"')); time.sleep(8); print(f.evaluate('()=>({t:N44.temps.toFixed(1),ch:N44.etat.chapitre,q:N44.S.qualite,l:N44.S.lissage,ls:localStorage.getItem("cadeau-noel-4.4")})'))
p.keyboard.press('Escape'); time.sleep(1); print('pause',f.evaluate('()=>jeu.etat.menu')); p.screenshot(path='/tmp/page1.png'); p.keyboard.press('Escape'); time.sleep(.5)
# fin : aller au générique et finir
f.evaluate("()=>{ N44.arreterFils(); N44.demarrer('generique'); for(let k=0;k<60*95;k++) N44.B.pas?N44.B.pas():jeu.pas(1); }"); print(f.evaluate('()=>[N44.fin,N44.etat.chapitre,N44.temps.toFixed(1),N44.B.enPause]')); time.sleep(6); print('après la fin :',p.evaluate("()=>[P.i,document.getElementById('scene').innerHTML.slice(0,200),document.getElementById('journal').textContent.slice(0,300)]")); print(err[:5]); br.close(); pw.stop(); srv.kill()
