from pilote import *
J=Pilote('chat',q=.4)
J.va("N.pense.active",n=300); J.va(n=30,lire=False); J.im('reaction'); J.va("CH=N.CH,CH.dessin.visible",n=1500); J.va(n=60); J.im('tombe'); J.va(n=60); J.im('dessins'); J.va(n=140); J.im('chat dessin'); J.va("N.dialogue",n=900); J.va(n=40,lire=False); J.im('chat1'); J.va("!N.dialogue",n=400); J.va(n=90); J.im('chat baisse')
for i in range(4): J.va(f"N.dialogue&&N.dialogue.ligne&&N.dialogue.ligne.o.plan==={i+1}",n=900); J.va(n=50,lire=False); J.im('chat2')
for i in range(5): J.va(f"N.etat.chapitre==='promesse'&&N.dialogue&&N.dialogue.ligne&&N.dialogue.ligne.o.plan==={i+1}",n=1200); J.va(n=70,lire=False); J.im('promesse')
for i in range(2): J.va(f"N.dialogue&&N.dialogue.nom==='promesse2'&&N.dialogue.ligne&&N.dialogue.ligne.o.plan==={i+1}",n=1200); J.va(n=60,lire=False); J.im('promesse2')
J.va("N.dialogue&&N.dialogue.nom==='promesse3'",n=600); J.va(n=30,lire=False); J.im('attends')
for i in range(4): J.va(f"N.dialogue&&N.dialogue.nom==='promesse4'&&N.dialogue.ligne&&N.dialogue.ligne.o.plan==={i+1}",n=1200); J.va(n=60,lire=False); J.im('mais')
J.va("N.etat.chapitre==='enquete'&&A.mode==='jeu'",n=900); J.va(n=30); J.im('enquete'); J.fin(c=3)
