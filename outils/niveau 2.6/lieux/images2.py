exec(open('images.py').read().split("for f in ('Asset marionette chat fantôme face assis.png'")[0].split("c1=Image.open")[0]); 
exec("D='/mnt/user-data/uploads/Vidéo Noël 2026/02 Assets prêts/Personnages et ennemis/Sous sol chad city/'\ndef fantome"+open('images.py').read().split("def fantome")[1].split("for f in ('Asset")[0])
V={'chat face':('Asset marionette chat fantôme face assis.png',(2712,568,4488,2784),900),'chat assis':('Asset marionette chat fantôme assis.png',(2568,584,3728,1848),760),'chat dos':('Asset marionette chat fantôme dos.png',(2736,440,3432,2264),760),'chat profil':('Asset marionnete chat fantôme vue de côté.png',(2536,40,4040,800),620)}
P=Image.new('RGB',(1900,520),(12,14,22)); x=10
for n,(f,b,H) in V.items():
    im=fantome(part(f,b),H); sauver(im,n,86); t=im.copy(); t.thumbnail((460,500)); P.paste(t,(x,10),t); x+=470
P.save('/tmp/chats.jpg',quality=88)
