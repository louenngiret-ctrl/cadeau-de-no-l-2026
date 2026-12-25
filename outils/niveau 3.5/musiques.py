# Bande-son du niveau 3.5 : une musique par situation, toutes ramenées au même volume perçu (-19 LUFS, deux passes linéaires) ; ambiances à -27 LUFS.
import subprocess,re,json,sys,os
D='niveaux/'; S=D+"3.5 L'arbre et la bibliothèque/sons/"; A=sys.argv[1] if len(sys.argv)>1 else S   # dossier des originaux du 3.5
L=[ # sortie, source, durée gardée (0 = tout), volume visé
 ('ambiance de la bibliotheque',A+'ambiance de la bibliotheque.mp3',0,-19),('enigme des livres',A+'enigme des livres.mp3',0,-19),('enigme du bureau',A+'enigme du bureau.mp3',0,-19),('enigme des archives',A+'enigme des archives.mp3',0,-19),
 ('entree de l automate',A+'entree de l automate.mp3',0,-18),('combat du gardien',D+'2.5 Le miroir de la Lune/sons/defi des chevaliers.mp3',0,-18),('combat contre la gardienne',A+'combat contre Arwenou.mp3',0,-18),('la promesse',A+'la promesse.mp3',0,-19),
 ('conte du codex',D+'2.5 Le miroir de la Lune/sons/conte du barde.ogg',0,-20),('conseil autour de la carte',D+'2.5 Le miroir de la Lune/sons/partie d echecs.mp3',0,-19),
 ('flanerie',D+'3.3 La traversée de la forêt/sons/exploration.mp3',0,-20),('derniere recherche',D+'3.3 La traversée de la forêt/sons/recherche.mp3',0,-20),('chapelle du hibou',D+'3.3 La traversée de la forêt/sons/sanctuaire.mp3',0,-20),
 ('souvenirs',D+'3.3 La traversée de la forêt/sons/cristaux.mp3',0,-20),('derniers sentiments',D+'3.3 La traversée de la forêt/sons/combat.mp3',0,-18),
 ('air du souterrain',D+'3.3 La traversée de la forêt/sons/amb caverne.mp3',0,-27),('air de la foret',D+'3.3 La traversée de la forêt/sons/amb foret.mp3',30,-27),('feu de cheminee',D+'3.3 La traversée de la forêt/sons/torche.mp3',0,-24)]
os.makedirs('/tmp/sons35',exist_ok=True); tot=0
for n,f,d,I in L:
    e=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',f'loudnorm=I={I}:TP=-2:LRA=20:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; j=json.loads(e[e.rindex('{'):e.rindex('}')+1]); g=I-float(j['input_i']); tp=float(j['input_tp']); g=min(g,-1.5-tp) if g>0 else g
    c=['ffmpeg','-v','error','-y','-i',f]+(['-t',str(d)] if d else [])+['-af',f'volume={g:.2f}dB','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','96k' if I>-24 else '64k','-map_metadata','-1',f'/tmp/sons35/{n}.mp3']; subprocess.run(c,check=True); t=os.path.getsize(f'/tmp/sons35/{n}.mp3')/1e6; tot+=t; print(f"{n:32s} {j['input_i']:>7} → gain {g:+.1f} dB, {t:.1f} Mo")
print('total',round(tot,1),'Mo')
