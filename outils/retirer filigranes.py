# Retire du kit forêt les 9 éléments tirés d'une planche filigranée (banque d'images) et les remplace,
# sous le même nom, par des éléments des nouvelles planches de Louenn (20 déc.). Vaut pour les niveaux 3.2 et 3.3.
import json, os, shutil, cv2
F = 'assets/Forêt de Brocèlyendeux'; T = 'assets/La traversée de la forêt'
k = json.load(open(os.path.join(F, 'kit.json'), encoding='utf8'))
REMPLACE = {'arbre mort 01': 'arbre mort nu', 'arbre mort 02': 'arbre noueux', 'arbre mort 03': 'tronc debout 01', 'souche 08': 'souche mousse',
            'tronc couche 08': 'tronc lichen', 'tronc couche 09': 'tronc mousse 01', 'tronc couche 10': 'tronc mousse 02', 'bois mort 03': 'souche couchee mousse'}
for vieux, neuf in REMPLACE.items():
    shutil.copy(os.path.join(T, neuf + '.webp'), os.path.join(F, vieux + '.webp'))
    im = cv2.imread(os.path.join(F, vieux + '.webp'), cv2.IMREAD_UNCHANGED)
    e = k['elements'][vieux]; e['taille'] = [im.shape[1], im.shape[0]]; e['source'] = 'nouvelles planches de Louenn (20 déc.), remplace un élément filigrané'; e.pop('pied', None)
os.remove(os.path.join(F, 'souche 09.webp')); k['elements'].pop('souche 09')
json.dump(k, open(os.path.join(F, 'kit.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open(os.path.join(F, 'kit.js'), 'w', encoding='utf8').write('/* copie de kit.json pour le double-clic (fabriquée par outils/foret kit js.py) */\nwindow.KIT_FORET = ' + json.dumps(k, ensure_ascii=False) + ';\n')
print('ok', len(k['elements']))
