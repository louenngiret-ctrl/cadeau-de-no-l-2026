"""Le 2.6 dans « Cadeau Noël » : la page lance-t-elle le niveau, reçoit-elle les artefacts et la fin ?"""
from base26 import *
import urllib.parse
sv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=DEPOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(.6); pw=sync_playwright().start()
try:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--headless=new','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio']); p=b.new_page(viewport=dict(width=960,height=540)); err=[]
    p.on('pageerror',lambda e:err.append('ERREUR '+str(e)[:300])); p.on('console',lambda m:err.append(m.type+' '+m.text[:200]) if m.type=='error' else None)
    p.add_init_script("window.TEST26={qualite:.3};")
    p.goto(f'http://127.0.0.1:{PORT}/index.html'); i=p.evaluate("()=>sequence('cacasouille').findIndex(e=>e.id==='2.6')"); print('étape 2.6 =',i, p.evaluate("()=>sequence('cacasouille').map(e=>e.id).join(' ')"))
    p.evaluate("(i)=>{localStorage.setItem(CLE,JSON.stringify({i,premiere:'cacasouille',artefacts:[]}));}",i); p.goto('about:blank'); p.goto(f'http://127.0.0.1:{PORT}/index.html'); p.evaluate("(i)=>jouer(i,true)",i); f=None
    for _ in range(80):
        p.wait_for_timeout(500); f=next((x for x in p.frames if '2.6' in x.url),None)
        if f and f.evaluate('()=>window.jeuPret===true'): break
    print('cadre',urllib.parse.unquote(f.url)[-70:],'prêt'); f.evaluate("()=>{N26.garder('enquete');sessionStorage.setItem('cadeau-noel-2.6-direct','1')}"); p.goto('about:blank'); p.goto(f'http://127.0.0.1:{PORT}/index.html'); p.evaluate("(i)=>jouer(i,true)",i); p.wait_for_timeout(900)
    for _ in range(80):
        p.wait_for_timeout(500); f=next((x for x in p.frames if '2.6' in x.url),None)
        try:
            if f and f.evaluate('()=>window.jeuPret===true'): break
        except Exception: pass
    AV="()=>{ for(let i=0;i<60;i++){ if(N26.S.nCharge>0&&N26.voile>.97) return 2; if(N26.pense.active&&i%14===0){jeu.presse('KeyE');jeu.pas(1);jeu.relache('KeyE')} jeu.pas(1);} return N26.fin?1:0 }"
    for _ in range(14): f.evaluate(AV); p.wait_for_timeout(60)
    print('reprise',f.evaluate("()=>[N26.etat.chapitre,N26.A.mode,N26.A.zone.nom]")); f.evaluate("()=>{const N=N26;N.etat.boitesSorties=true;N.CH.ranger();N.lancer(N.SC.artefact(6),'histoire')}")
    for k in range(150):
        r=f.evaluate(AV); p.wait_for_timeout(30)
        if r==1: break
    p.wait_for_timeout(1500); print('artefacts reçus :',p.evaluate('()=>P.artefacts')); print('étape après la fin :',p.evaluate("()=>[P.i,sequence('cacasouille')[P.i].id]"),'(avant',i,')')
    print([x for x in err if '404' not in x][:8]); b.close()
finally: pw.stop(); sv.kill()
