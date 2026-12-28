"""Bancs d'essai du 2.6 : serveur local, Chrome sans écran, images prises une par une"""
import subprocess,time,base64,sys,json,os,urllib.parse
from playwright.sync_api import sync_playwright
DEPOT='/home/claude/depot'; PORT=8771
class Jeu:
    def __init__(s,scene='debut',q=.5,taille=(960,540),fichier=None,avant=''):
        s.sv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=DEPOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.6); s.pw=sync_playwright().start()
        s.b=s.pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio']); s.p=s.b.new_page(viewport=dict(width=taille[0],height=taille[1])); s.err=[]; s.msg=[]
        s.p.on('pageerror',lambda e:s.err.append('ERREUR '+str(e)[:400])); s.p.on('console',lambda m:(s.err.append(m.type+' '+m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'favicon' not in m.text else None))
        s.p.add_init_script(f"window.TEST26={{qualite:{q}}};window.MSG=[];addEventListener('message',e=>{{if(e.data&&e.data.cadeau)MSG.push(e.data)}});{avant}")
        u=fichier or f'http://127.0.0.1:{PORT}/'+urllib.parse.quote('niveaux/2.6 La chambre de la reine/index.html')+'?scene='+scene; s.p.goto(u); 
        try: s.p.wait_for_function('window.jeuPret===true',timeout=180000)
        except Exception as e: print('PAS PRÊT',s.p.inner_text('#charge') if s.p.query_selector('#charge') else ''); print('\n'.join(s.err[:12])); raise
    def pas(s,n=1,dt=1/60): return s.p.evaluate('([n,d])=>{jeu.pas(n,d);return jeu.etat}',[n,dt])
    def etat(s): return s.p.evaluate('()=>jeu.etat')
    def js(s,c): return s.p.evaluate(c)
    def image(s,f,q=.86):
        u=s.p.evaluate('(q)=>jeu.image(q)',q); open(f,'wb').write(base64.b64decode(u.split(',')[1])); return f
    def grande(s,f): u=s.p.evaluate('()=>jeu.grande()'); open(f,'wb').write(base64.b64decode(u.split(',')[1])); return f
    def tient(s,k,n,dt=1/60): s.p.evaluate('k=>jeu.presse(k)',k); r=s.pas(n,dt); s.p.evaluate('k=>jeu.relache(k)',k); return r
    def tape(s,k): s.p.evaluate('k=>jeu.presse(k)',k); s.pas(1); s.p.evaluate('k=>jeu.relache(k)',k); return s.pas(1)
    def fermer(s):
        try: s.b.close(); s.pw.stop()
        finally: s.sv.kill()
def planche(L,f,c=2,l=960):
    from PIL import Image
    A=[Image.open(x).convert('RGB') for x in L]; w=l; h=round(A[0].height*w/A[0].width); P=Image.new('RGB',(w*c,h*((len(A)+c-1)//c)))
    for i,a in enumerate(A): P.paste(a.resize((w,h)),(i%c*w,i//c*h))
    P.thumbnail((1700,1700)); P.save(f,quality=86)
