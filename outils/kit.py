# Fabrique le kit « Sous-sols de Chad City » : éléments nommés, réduits, en WebP, + kit.json
import sys, os, json, cv2, numpy as np
from PIL import Image
EL, TEX, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
# nom de sortie : (planche, numéro, échelle de stockage, usage)
L = {
 'cercueil ferme': ('Asset cerceuil (ouvert-fermé)', 3, 0.33, 'Cercueil debout contre le mur, fermé'),
 'cercueil ouvert': ('Asset cerceuil (ouvert-fermé)', 2, 0.33, 'Cercueil debout, ouvert (le zombie en sort)'),
 'porte fermee': ('Asset porte de face pour alcôves', 2, 0.25, "Porte d'alcôve ou de sortie, fermée"),
 'porte ouverte': ('Asset porte de face pour alcôves', 3, 0.25, "Porte d'alcôve ou de sortie, ouverte"),
 'coffre': ('Coffre', 1, 0.22, 'Coffre fermé (vue de face)'),
 'coffre couvercle': ('Coffre', 0, 0.22, 'Couvercle seul, pour l’ouverture'),
 'coffre base': ('Coffre', 2, 0.22, 'Base seule, pour l’ouverture'),
 'torche': ('Asset torche mural éteinte', 4, 0.16, 'Torche murale (flamme ajoutée en code)'),
 'frise murale': ('Asset Décor mural', 5, 0.22, 'Frise de pierre à arcs, haut des murs'),
 'pilier sombre': ('Asset Piliers', 5, 0.34, 'Pilier, premier plan ou mur'),
 'pilier clair': ('Asset Piliers', 4, 0.34, 'Pilier de marbre'),
 'pilier brise': ('Asset Piliers', 6, 0.30, 'Pilier brisé et débris'),
 'tonneau': ('Asset caisse et tonneau diverse', 3, 0.62, 'Tonneau debout'),
 'caisse haute': ('Asset caisse et tonneau diverse', 6, 0.55, 'Grosse caisse (plateforme)'),
 'tonneaux': ('Asset caisse et tonneau diverse', 4, 0.62, 'Pile de tonneaux'),
 'caisses pile': ('Asset caisse et tonneau diverse', 5, 0.62, 'Pile de trois caisses'),
 'caisse croix': ('Asset caisse et tonneau diverse', 0, 0.62, 'Caisse à croix, face'),
 'caisse simple': ('Asset caisse et tonneau diverse', 2, 0.62, 'Caisse, face'),
 'caisse diagonale': ('Asset caisse et tonneau diverse', 7, 0.62, 'Caisse à diagonale, face'),
 'sol pave': ('Asset sol hors texture', 2, 0.32, 'Bande de sol pavé (dessus et tranche)'),
 'sol dalle': ('Asset sol hors texture', 3, 0.32, 'Bande de dalle de béton (dessus et tranche)'),
 'tableau reine': ('Asset tableau 1', 7, 0.17, 'Tableau : la reine'),
 'tableau aventuriere': ('Asset tableau 1', 6, 0.17, 'Tableau : l’aventurière'),
 'tableau lectrice': ('Asset tableau 1', 8, 0.17, 'Tableau : la lectrice'),
 'tableau cheval': ('Asset tableau 1', 9, 0.20, 'Tableau : le cheval au téléphone'),
 'tableau chateau': ('Asset tableau 2', 4, 0.17, 'Tableau : le château'),
 'tableau vallee': ('Asset tableau 2', 5, 0.17, 'Tableau : la vallée'),
 'tableau chemin': ('Asset tableau 2', 6, 0.17, 'Tableau : le chemin'),
 'tableau dame': ('Asset tableau 2', 7, 0.20, 'Tableau : la dame au jardin'),
 'bougies trio': ('asset Bougie sur le  sol', 6, 0.12, 'Trois bougies'),
 'bougie coulee': ('asset Bougie sur le  sol', 7, 0.12, 'Bougie haute coulée'),
 'bougie fine': ('asset Bougie sur le  sol', 8, 0.12, 'Bougie fine'),
 'bougie bloc': ('asset Bougie sur le  sol', 9, 0.12, 'Bougie bloc'),
 'bougie petite': ('asset Bougie sur le  sol', 10, 0.12, 'Petite bougie'),
 'bougie flaque': ('asset Bougie sur le  sol', 11, 0.12, 'Bougie et flaque de cire'),
 'armure': ('asset Support et décoration diverse', 0, 0.18, 'Trophée : armure et épées'),
 'bouclier': ('asset Support et décoration diverse', 8, 0.15, 'Bouclier (cible du mécanisme)'),
 'panneau': ('asset Support et décoration diverse', 9, 0.18, 'Panneau de bois'),
 'marches': ('asset Support et décoration diverse', 10, 0.24, 'Marches de pierre (plateforme)'),
 'socle': ('asset Support et décoration diverse', 11, 0.20, 'Socle de pierre'),
 'crane sombre': ('asset crânesos et décoration diverse', 6, 0.12, 'Crâne'),
 'crane clair': ('asset crânesos et décoration diverse', 7, 0.12, 'Crâne'),
 'ferrure': ('asset crânesos et décoration diverse', 8, 0.14, 'Ferrure ornée'),
 'chaine crochet': ('asset crânesos et décoration diverse', 9, 0.22, 'Chaîne et crochet suspendus'),
 'squelette': ('asset crânesos et décoration diverse', 10, 0.17, 'Squelette allongé'),
 'os': ('asset crânesos et décoration diverse', 11, 0.12, 'Os'),
 'bouteilles': ('asset crânesos et décoration diverse', 12, 0.14, 'Bouteilles'),
 'lance pierre': ('Lance pierre', 3, 0.10, 'Lance-pierre complet (coffre, ramassage)'),
 'lance pierre bois': ('Lance pierre', 4, 0.10, 'Bois du lance-pierre (en main, élastique en code)'),
 'caillou': ('Lance pierre', 14, 0.06, 'Projectile caillou'),
}
kit = {'nom': 'Sous-sols de Chad City', 'version': 'v1', 'elements': {}, 'textures': {}}
for nom, (pl, i, s, usage) in L.items():
    im = cv2.imread(os.path.join(EL, pl, f'{i:02d}.png'), cv2.IMREAD_UNCHANGED)
    w, h = max(1, round(im.shape[1] * s)), max(1, round(im.shape[0] * s))
    r = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
    # bords : pré-multiplication légère pour éviter les liserés clairs
    a = r[:, :, 3:4].astype(np.float32) / 255
    r[:, :, :3] = (r[:, :, :3].astype(np.float32) * np.clip(a * 1.15, 0, 1) + r[:, :, :3] * (1 - np.clip(a * 1.15, 0, 1)) * 0.6).astype(np.uint8)
    if nom.startswith('sol '):   # rendre la bande répétable horizontalement (fondu enchaîné des bords)
        n = int(w * 0.12); A = r[:, :n].astype(np.float32); B = r[:, w - n:].astype(np.float32)
        t = np.linspace(0, 1, n)[None, :, None]
        r = r[:, :w - n].copy(); r[:, :n] = (B * (1 - t) + A * t).astype(np.uint8)
    Image.fromarray(cv2.cvtColor(r, cv2.COLOR_BGRA2RGBA)).save(os.path.join(OUT, nom + '.webp'), quality=86, method=5)
    kit['elements'][nom] = {'fichier': nom + '.webp', 'taille': [int(r.shape[1]), int(r.shape[0])], 'usage': usage, 'source': f'{pl}.png'}
# textures répétables : diffuse × occlusion, réduites
TX = {
 'mur pierre': ('Asset texture Mur (3)', 'seaworn_stone_tiles', 1024, 'Mur des couloirs (grosses pierres)'),
 'mur brique': ('Asset texture Mur (1)', 'whitewashed_brick', 1024, "Mur de l'alcôve (brique chaulée)"),
 'mur parement': ('Asset texture Mur (2)', 'exterior_wall_cladding', 1024, "Mur de la salle de l'escalier"),
 'sol beton': ('Asset texture sole, escaliers.. (1)', 'concrete_floor_worn_001', 768, 'Sous le sol, contremarches'),
 'sol gravier': ('Asset texture sole, escaliers.. (2)', 'gravel_embedded_concrete', 768, 'Plafond, marches'),
}
for nom, (d, b, n, usage) in TX.items():
    p = os.path.join(TEX, d, 'textures', b)
    di = cv2.imread(p + '_diff_4k.jpg').astype(np.float32)
    ao = cv2.imread(p + '_ao_4k.jpg', cv2.IMREAD_GRAYSCALE).astype(np.float32)[:, :, None] / 255
    x = di * (0.35 + 0.65 * ao)
    x = cv2.resize(x, (n, n), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, nom + '.webp'), np.clip(x, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
    kit['textures'][nom] = {'fichier': nom + '.webp', 'taille': [n, n], 'usage': usage, 'source': b + ' (Poly Haven, CC0)'}
json.dump(kit, open(os.path.join(OUT, 'kit.json'), 'w'), indent=1, ensure_ascii=False)
print(len(kit['elements']), 'éléments', len(kit['textures']), 'textures')
