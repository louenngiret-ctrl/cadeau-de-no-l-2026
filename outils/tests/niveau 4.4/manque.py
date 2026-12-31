import sys,time,subprocess,random; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import banc
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8752','--bind','127.0.0.1'],cwd=banc.DEP,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7)
pw=sync_playwright().start(); br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=banc.ARGS); p=br.new_page(viewport={'width':960,'height':540}); err=[]; vus={}; rates=[0]
p.on('pageerror',lambda e:err.append(str(e)[:300])); random.seed(4)
def route(r):
    u=r.request.url
    if u.split('?')[0].endswith('.webp') and vus.setdefault(u.split('?')[0],0)<2 and random.random()<.35: vus[u.split('?')[0]]+=1; rates[0]+=1; return r.abort()
    r.continue_()
p.route('**/*',route); p.add_init_script('window.TEST44={qualite:.3}'); t0=time.time(); p.goto('http://127.0.0.1:8752/niveaux/4.4 Le médaillon des merveilles/index.html?scene=onde')
for _ in range(300):
    if p.evaluate('window.jeuPret||window.jeuErreur||false'): break
    time.sleep(.3)
print('prêt après',round(time.time()-t0,1),'s, images refusées',rates[0],p.evaluate('window.jeuErreur||"sans erreur"'),'images',p.evaluate('()=>Object.values(N44.IMG).filter(i=>!i||!i.width).length'),'manquantes',err[:3]); br.close(); pw.stop(); srv.kill()
