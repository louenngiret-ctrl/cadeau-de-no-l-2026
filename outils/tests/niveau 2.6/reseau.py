"""connexion lente et images qui ratent : reseau.py sortie scene Mbps taux ; l'image ne doit jamais arriver sans ses murs"""
import sys,random; from pilote import *
import base26
out,sc,mb,tx=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); vu={}; random.seed(3); n=[0,0]
J=Pilote(sc,q=.5) if 0 else None
class R(Pilote):
    pass
import playwright.sync_api as P
_new=P.Browser.new_page
def new_page(self,*a,**k):
    g=_new(self,*a,**k); c=g.context.new_cdp_session(g); c.send('Network.enable'); c.send('Network.emulateNetworkConditions',dict(offline=False,latency=40,downloadThroughput=mb*125000,uploadThroughput=mb*125000)); new_page.c=c
    def route(r):
        u=r.request.url
        if random.random()<tx and 'essai=2' not in u: n[0]+=1; r.abort('connectionreset')
        else: n[1]+=1; r.continue_()
    g.route('**/*.webp*',route); return g
P.Browser.new_page=new_page
t=time.time(); J=Pilote(sc,q=.5); print('prêt en',round(time.time()-t)); L=[]; t=time.time()
J.p.evaluate("()=>jeu.pas(5)"); f='/tmp/n0.jpg'; 
for i in range(400):
    e=J.p.evaluate("()=>{ jeu.pas(6); return [N26.voile,N26.S.nCharge,N26.attente,N26.arrive]; }")
    if i in (3,12): J.image(f'/tmp/n{len(L)}.jpg'); L.append(f'/tmp/n{len(L)}.jpg')
    if e[0]<.05: break
    J.p.wait_for_timeout(90)
print('rideau levé en',round(time.time()-t,1),e,'ratées',n); J.image(f'/tmp/n{len(L)}.jpg'); L.append(f'/tmp/n{len(L)}.jpg')
print([e for e in J.err if '404' not in e and 'CONNECTION_RESET' not in e][:4]); J.fermer(); planche(L,out,3)
