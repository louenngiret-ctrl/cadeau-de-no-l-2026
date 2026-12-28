from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.connect_over_cdp('http://127.0.0.1:9333'); g=b.contexts[0].pages[0]; F=[]
    g.on('response',lambda r:F.append((r.status,r.url[-60:])) if r.status>=400 else None)
    g.add_init_script("window.TEST36={qualite:.3,reflets:1,sans3d:false};")
    g.goto("http://127.0.0.1:8766/niveaux/3.6 Le refuge de la déesse/index.html?scene=refuge"); g.wait_for_function('window.jeuPret',timeout=90000); g.evaluate("N35.son.ac||0"); g.mouse.click(400,300)
    et="""()=>{ const N=N35,o=[]; for(const n in N.PISTES){ const P=N.PISTES[n]; if(P.joue) o.push(n+' v'+P.v.toFixed(2)+' t'+P.temps.toFixed(1)+(P.active?'':' INACTIF')); } for(const n in N.AMB){ const P=N.AMB[n]; if(P.joue&&P.v>0.004) o.push('('+n+' v'+P.v.toFixed(2)+' t'+P.temps.toFixed(1)+(P.active?'':' INACTIF')+')'); } return N.temps.toFixed(1)+' '+N.piste+' | '+o.join(', '); }"""
    def avance(s):
        for i in range(int(s*4)): g.evaluate("jeu.pas(15)"); time.sleep(.25)
    avance(6); print(g.evaluate(et))
    for nom,x,z in [('cuisine',9,20),('cour',20,8.6),('bains',33,20),('bassin',30.8,4),('cuisine',9,20)]:
        g.evaluate(f"N35.J.placer({x},{z},0); N35.J.mode='jeu'; N35.J.h.etat='libre'; N35.J.points.length=0;"); avance(9); print(nom,g.evaluate(et))
    print(F[:5])
