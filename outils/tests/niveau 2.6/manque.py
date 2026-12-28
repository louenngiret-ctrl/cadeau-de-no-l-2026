"""tout2 sur connexion lente avec images qui ratent : signale tout mur affiché sans son image. manque.py depart arrivée Mbps taux"""
import sys,random
import playwright.sync_api as P
mb,tx=float(sys.argv[3]),float(sys.argv[4]); random.seed(5); _new=P.Browser.new_page
def new_page(self,*a,**k):
    g=_new(self,*a,**k); c=g.context.new_cdp_session(g); c.send('Network.enable'); c.send('Network.emulateNetworkConditions',dict(offline=False,latency=40,downloadThroughput=mb*125000,uploadThroughput=mb*125000)); new_page.c=c
    g.route('**/*.webp*',lambda r:r.abort('connectionreset') if random.random()<tx else r.continue_()); return g
P.Browser.new_page=new_page
s=open('/home/claude/essais/tout2.py').read()
s=s.replace("let n=0; for(","let n=0; window.HM=window.HM||{}; for(",1).replace("if(N.S.nCharge>0","if(N.voile<.9&&i%5===0){ for(const n of N.S.vus){ const Q=N.S.lieux[n]; for(const g in Q.lots) if(Q.lots[g].g.visible) for(const m of Q.lots[g].mailles) for(const u of ['tC','tR','tL']){ const t=m.material.uniforms[u].value; if(t.chemin&&!t.pret){ const k=n+' '+t.chemin.split('/').pop(); HM[k]=HM[k]||+N.temps.toFixed(1); } } } } if(N.S.nCharge>0",1)
s=s.replace("print('erreurs'","print('MANQUE',J.p.evaluate('()=>JSON.stringify(HM)')); print('erreurs'").replace("J.p.wait_for_timeout(80)","J.p.wait_for_timeout(120)").replace("if '404' not in e","if '404' not in e and 'CONNECTION_RESET' not in e")
exec(compile(s,'manque','exec'))
