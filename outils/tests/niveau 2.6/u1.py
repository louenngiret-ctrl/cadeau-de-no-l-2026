from pilote import *
import time
F='file:///home/claude/uf/niveau.html'
for sc,cond in (('debut',"h.pos.x>22"),('journal',"N.temps>9.0"),('fenetre',"N.video")):
    t=time.time(); J=Pilote('debut',q=.5,fichier=F+'?scene='+('chambre' if sc=='fenetre' else sc)); print(sc,'prêt en',round(time.time()-t,1)); R=[]; J.p.on('request',lambda r:R.append(r.url[:120]) if not r.url.startswith(('data:','blob:')) else None)
    if sc=='fenetre': J.va("A.mode==='jeu'",n=900); J.js("()=>{N26.arreterFils();N26.lancer(N26.SC.fenetre(),'histoire')}"); J.va("N.video",n=1500); J.va(n=60); J.p.wait_for_timeout(1500); J.va(n=700); J.p.wait_for_timeout(800)
    else: J.va(cond,n=2500,av=1,lire=sc!='journal')
    J.im(sc); print('demandes',R[:4]); J.fin(f'/tmp/u {sc}.jpg',1)
