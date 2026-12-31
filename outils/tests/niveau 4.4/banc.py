import subprocess,sys,time,base64,json,os
from playwright.sync_api import sync_playwright
DEP=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')); ARGS=['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio']
class Banc:
    def __init__(s,page='index.html',w=1280,h=720,port=8744,q='',qualite=0.5):
        s.srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=DEP,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.7); s.pw=sync_playwright().start(); s.b=s.pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS); s.p=s.b.new_page(viewport=dict(width=w,height=h)); s.err=[]
        s.p.on('pageerror',lambda e:s.err.append('page: '+str(e)[:700])); s.p.on('console',lambda m:s.err.append(m.type+': '+m.text[:1200]) if m.type in('error','warning') else None); s.p.add_init_script('window.TEST44={qualite:'+str(qualite)+'}'); s.p.set_default_timeout(240000); s.p.goto(f'http://127.0.0.1:{port}/niveaux/4.4 Le médaillon des merveilles/{page}{q}')
    def attendre(s,c,t=120):
        t0=time.time()
        while time.time()-t0<t:
            try:
                if s.p.evaluate(c): return True
            except Exception as e: pass
            time.sleep(.25)
        return False
    def image(s,f,c='monde'):
        d=s.p.evaluate(f"()=>document.getElementById('{c}').toDataURL('image/jpeg',.9)"); open(f,'wb').write(base64.b64decode(d.split(',')[1]))
    def jeu(s,f): d=s.p.evaluate('()=>jeu.image()'); open(f,'wb').write(base64.b64decode(d.split(',')[1]))
    def pas(s,n): s.p.evaluate(f'()=>jeu.pas({n})')
    def js(s,c): return s.p.evaluate(c)
    def etat(s): return s.p.evaluate('()=>jeu.etat')
    def fin(s): s.b.close(); s.pw.stop(); s.srv.kill()
