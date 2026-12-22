import subprocess,base64,os,glob
S='/home/claude/travail/son/'; A=S+'a/OGG Files/SFX/'; D=A+'Doors Gates and Chests/'; P=A+'Spells/'; F=A+'Footsteps/Stone/'; W=A+'Attacks/Sword Attacks Hits and Blocks/'; b=S+'b/sword - StarNinjas/sword.%d.ogg'; c=S+'c/sword_clash.%d.ogg'; d=S+'d/sfx/'
L={ # nom : (fichier, volume, filtre en plus)
'coffre':(D+'Chest Open 1.ogg',1,''),'porte ouvre':(D+'Gate Open.ogg',1,''),'porte ferme':(D+'Gate Close.ogg',1,''),'serrure':(D+'Lock Unlock.ogg',1,''),
'torche':(A+'Torch/Light Torch 1.ogg',.8,''),'torche 2':(A+'Torch/Light Torch 2.ogg',.8,''),'eboulis':(P+'Rock Wall 1.ogg',1,''),'eboulis 2':(P+'Rock Meteor Swarm 1.ogg',1,''),'pierre':(P+'Rock Meteor Throw 1.ogg',1,''),'choc pierre':(A+'Chopping and Mining/mine 1.ogg',1,'asetrate=33000,aresample=32000'),
'onde':(P+'Wave Attack 1.ogg',.9,''),'magie':(P+'Ice Wall 1.ogg',.8,''),'givre':(P+'Ice Freeze 1.ogg',.8,''),'esprit':(P+'Firebuff 1.ogg',.8,'asetrate=30000,aresample=32000'),'impact magie':(P+'Spell Impact 1.ogg',.9,''),
'epee 1':(b%4,1,''),'epee 2':(b%6,1,''),'epee 3':(b%7,1,''),'epee lourde':(b%5,1,'asetrate=33000,aresample=32000'),
'clash 1':(c%5,.9,''),'clash 2':(c%2,.9,''),'clash 3':(c%10,.9,''),'clash 4':(c%4,.9,''),'clash lourd':(c%6,1,'asetrate=34000,aresample=32000'),
'touche 1':(W+'Sword Impact Hit 1.ogg',1,''),'touche 2':(W+'Sword Impact Hit 2.ogg',1,''),'touche 3':(W+'Sword Impact Hit 3.ogg',1,''),'degaine':(d+'seax-unsheathe-01.wav',1,''),'boucle':(d+'belt-buckle-02.wav',1,''),
'fronde':(A+'Attacks/Bow Attacks Hits and Blocks/Bow Attack 1.ogg',.9,''),
}
for i in range(1,5): L['maille %d'%i]=(F+'Stone Chain Walk %d.ogg'%i,1,''); L['maille course %d'%i]=(F+'Stone Chain Run %d.ogg'%i,1,'')
L['maille tombe']=(F+'Stone Chain Land.ogg',1,'')
for i in (1,2,3): L['maille piece %d'%i]=(d+'sheath-unbuckle-0%d.wav'%i,1,'')
out=[]; tot=0
for n,(f,v,fx) in L.items():
    t='/tmp/x.ogg'; fl='silenceremove=start_periods=1:start_threshold=-46dB,'+(('aresample=44100,'+fx+',') if fx else '')+f'loudnorm=I=-18:TP=-1.5:LRA=11,volume={v},areverse,silenceremove=start_periods=1:start_threshold=-52dB,areverse'
    r=subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-af',fl,'-ac','1','-ar','32000','-c:a','libvorbis','-q:a','1.5',t],capture_output=True,text=True)
    if r.returncode: print(n,r.stderr[:200]); continue
    o=open(t,'rb').read(); tot+=len(o); du=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',t],capture_output=True,text=True).stdout.strip(); print(n,len(o),du,end=' ; '); out.append('  "%s": "data:audio/ogg;base64,%s"'%(n,base64.b64encode(o).decode()))
N='/home/claude/cadeau-de-no-l-2026/niveaux/2.5 Le miroir de la Lune/'
open(N+'bruitages.js','w').write('/* Bruitages du niveau 2.5 (voir sons/Sources et licences.txt) */\nwindow.BRUITS25 = {\n'+',\n'.join(out)+'\n};\n'); print('\n',tot)
