"""Copie kit.json en kit.js (window.KIT_FORET) : en double-clic (file://), le navigateur ne peut pas lire
kit.json, et sans lui les décors perdent leur réglage d'ancrage dans le sol (pied).
Usage : python3 "outils/foret kit js.py" "assets/Forêt de Brocèlyendeux/"
À relancer après chaque modification de kit.json."""
import json, sys
K = sys.argv[1]
kit = json.load(open(K + 'kit.json', encoding='utf-8'))
open(K + 'kit.js', 'w', encoding='utf-8').write('/* copie de kit.json pour le double-clic (fabriquée par outils/foret kit js.py) */\nwindow.KIT_FORET = ' + json.dumps(kit, ensure_ascii=False) + ';\n')
print('kit.js', len(kit['elements']), 'éléments')
