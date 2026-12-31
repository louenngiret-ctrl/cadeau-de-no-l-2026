# Musiques CC0 du niveau 4.4 (opengameart.org) : on coupe le silence du début, on met au même niveau, 128 kbit/s. Usage : python3 musiques.py <dossier des originaux> <dossier sons du niveau>
import subprocess,sys,os
SRC,DST=sys.argv[1:3]
M={'choeur des merveilles':'fantasy-choir 3.wav','choeur de guerre':'fantasy-choir 1.wav','grand labyrinthe':'great_labyrinth_bpm160.flac','cors de guerre':'war horns.mp3','transformation':'Transformation.ogg','marche de violetta':'the_march_of_devils_dome.wav','la legende se leve':'a legend will rise.mp3','lamentation d une guerriere':'Lament_for_a_Warriors_Soul.mp3','apparition des geantes':'a_dispirited_epic.wav','combat du coeur':'heartfelt-battle_loop.ogg','derniere scene':'Ending.wav','falaises':'battle rocky cliffs.wav'}
for n,f in M.items():
    x=',atrim=0:64.5,afade=t=out:st=63.6:d=0.9' if n=='la legende se leve' else ''
    subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(SRC,f),'-af',f'silenceremove=start_periods=1:start_threshold=-55dB{x},loudnorm=I=-16:TP=-1.5:LRA=16','-ac','2','-ar','44100','-b:a','128k','-map_metadata','-1',os.path.join(DST,n+'.mp3')],check=True)
