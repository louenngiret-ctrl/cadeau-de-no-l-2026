import sys; from pilote import *
# la chute du carnet : images aux instants voulus (secondes depuis le début de la scène)
J=Pilote('journal',q=.9); T=[float(x) for x in sys.argv[1].split(',')]; t=0
J.va("N26.voile<0.98||N26.temps>0.05",n=5,lire=False); z=J.etat()['temps']
for x in T:
    n=round((x-(J.etat()['temps']-z))*60)
    if n>0: J.va(n=n,lire=False)
    J.im('%.2f'%x)
J.fin('/tmp/c10.jpg',4)
