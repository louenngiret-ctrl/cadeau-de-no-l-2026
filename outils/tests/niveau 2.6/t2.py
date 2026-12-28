from base26 import *; import time
J=Jeu('debut',q=.5); L=[]
def im(n): L.append(J.image(f'/tmp/s{len(L)}.jpg')); print(n,{k:v for k,v in J.etat().items() if k in('temps','zone','x','z','mode','etat','dialogue','pense','voile','chat')})
J.pas(150); im('noir'); J.pas(240); im('arrive'); 
J.js("()=>jeu.presse('KeyA')"); J.pas(200); im('marche'); 
for _ in range(40):
    e=J.pas(20)
    if e['pense']: im('pense'); J.tape('KeyM'); break
J.pas(180); im('torche2'); print('\n'.join(J.err[:12])); J.fermer(); planche(L,'/tmp/p.jpg')
