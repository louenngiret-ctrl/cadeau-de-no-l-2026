"""Écrit contenu.js : le journal et les répliques sont repris du scénario de Louenn, au mot près
(seules corrections demandées : « Chère journal » → « Cher journal », « AYNl » → « AYNI »)."""
import re,json
s=open('/mnt/user-data/uploads/a4638daa-attachment.txt',encoding='utf8').read()
def page(n):
    i=re.search(r'^## PAGE %d – (.+)$'%n,s,re.M); j=re.search(r'^## PAGE |^---$',s[i.end():],re.M); t=s[i.end():i.end()+j.start()]; k=re.search(r'\*\*Réaction de Cacasouille|### Réaction',t); corps,re_=t[:k.start()],t[k.end():]
    P=[p.strip() for p in corps.split('\n\n') if p.strip()]
    if n==132: P=P[1:]
    if n==131: P=P[2:]
    R=[q.strip() for q in re.findall(r'«\s*(.+?)\s*»',re_,re.S)]
    return dict(n=n,titre=i.group(1).strip().replace('AYNl','AYNI'),texte=[p.replace('Chère journal','Cher journal') for p in P],reactions=[re.sub(r'\s*\n\s*',' ',r) for r in R])
J=[page(n) for n in (1,32,35,76,89,132,131)]
for p in J: print(p['n'],p['titre'],len(p['texte']),sum(len(x.split()) for x in p['texte']),'|',p['texte'][0][:60],'|',p['texte'][-1][-50:],'|',len(p['reactions']),p['reactions'][-1][:60])
def dial(a,b):   # répliques entre deux titres
    t=s[s.index(a):s.index(b)]; return [re.sub(r'\s*\n\s*',' ',q).strip() for q in re.findall(r'^«\s*(.+?)\s*»$',t,re.S|re.M)]
D13=dial('## SÉQUENCE 13','# 7. CONTENU'); D14=dial('## SÉQUENCE 14','# 9. LA PROMESSE'); D15=dial('## SÉQUENCE 15','# 10. EXPLORATION'); D17=dial('## SÉQUENCE 17','# 12. EXIGENCES')
for n,d in (('13',D13),('14',D14),('15',D15),('17',D17)): print(n,len(d)); [print('   ',x) for x in d]
json.dump(dict(J=J,D13=D13,D14=D14,D15=D15,D17=D17),open('textes.json','w'),ensure_ascii=False)
js=lambda x:json.dumps(x,ensure_ascii=False)
def jj(p): return "    { n: %d, texte: [\n%s\n    ], reactions: [%s] },"%(p['n'],'\n'.join('      '+js(t)+',' for t in p['texte']),', '.join(js(r) for r in p['reactions']))
D=lambda i,L: js(L[i])
out='''/* =====================================================================
   NIVEAU 2.6 · LA CHAMBRE DE LA REINE · bloc de contenu
   Niveau 4 de Cacasouille. Tout ce qui peut changer se règle ici, sans toucher au code :
   textes, places, durées, force des ennemis. En mètres (x = sens de la marche, vers la gauche de l'image).
   Le journal et les répliques marquées LOUENN sont au mot près. Les autres textes sont de Claude, à valider.
   Généré par outils/niveau 2.6/contenu.py (on peut aussi le modifier directement).
   ===================================================================== */
const CONTENU = {
  id: '2.6', nom: 'La chambre de la reine', version: 'v0.1',
  titre: { numero: 4, nom: 'La chambre de la reine' },
  artefact: 'Principal n°3', secondaires: ['Secondaire n°2', 'Secondaire n°3'],   // messages envoyés à « Cadeau Noël »

  reglages: {
    vie: 5, invincible: 1.5, marche: 2.05, course: 3.9, marche3d: 2.3,           // mètres par seconde
    saut: { hauteur: 1.05, duree: 0.78 }, souris: 0.0023,
    epee: { portee: 1.95, degats: [1, 1, 2] }, onde: { rayon: 4.2, recharge: 6, degats: 1 },
    esquive: { vitesse: 9.6, duree: 0.40, invincible: 0.32, recharge: 0.55 },
    // coups encaissés : 4 dans la salle d'armes, 6 pour le guetteur, 7 pour le cuisinier, 5 pour la garde royale
    chevalier: { pv: 4, vitesse: 1.7, annonce: 0.7, ecrase: 0.9, ouverture: 1.2, precharge: 0.8, charge: 6.4, repos: [1.2, 2.1] },
    guetteur: { pv: 6 }, cuisinier: { pv: 7, vitesse: 1.8, annonce: 0.62, vol: 5.4 }, garde: { pv: 5, cadence: 1.55 },
    sons: { voix: 3.4 }, musique: 0.62, ambiance: 0.8,   // les pistes sont déjà mises au même niveau (−16 à −19 LUFS)
  },
  // ------------------------------------------------------------ images et musiques du niveau
  images: ['carnet ferme', 'carnet ouvert', 'carnet couverture', 'boite figurine', 'dessin chat', 'photo pique nique'],
  musiques: ['couloir', 'combat', 'elevation', 'cuisine', 'trone', 'bataille', 'flanerie', 'boite', 'tendre', 'immense', 'ame', 'nostalgie', 'reste', 'espoir', 'promesse', 'enquete', 'portail', 'aube'],
  ambiances: ['air donjon', 'air souffle', 'air cachots', 'air vent', 'air feu', 'air tic tac', 'air ronron', 'air coeur', 'air machine'],
  // ------------------------------------------------------------ les lieux et leur place dans le monde [x, y, z]
  lieux: { couloir: [0, 0, 0], armes: [30, 0, 0], cachots: [50, 0, 0], ascenseurs: [200, 0, 0], cabine: [300, 0, 0], remparts: [400, 0, 0], reserve: [500, 0, 0], cuisine: [519, 0, 0], escalier: [600, 0, 0], trone: [650, -18, 0], tour: [800, 0, 0], chambre: [800, 16, -11.6] },
  zones: {
    donjon: { lieux: ['couloir', 'armes', 'cachots'], x0: 0, x1: 90, cam: [-1.2, 90], trous: [[17.2, 18.7]], expo: 1.55 },
    ascenseurs: { lieux: ['ascenseurs'], x0: 200, x1: 216, expo: 1.5 },
    cabine: { lieux: ['cabine'], x0: 298, x1: 302, expo: 1.5 },
    remparts: { lieux: ['remparts'], x0: 400.2, x1: 436.4, cam: [394, 442], expo: 1.25, brume: [0.30, 0.20, 0.17], uBrume: 0.0 },
    cuisines: { lieux: ['reserve', 'cuisine'], x0: 500, x1: 541, pas: 'pierre', expo: 1.5 },
    escalier: { lieux: ['escalier', 'trone'], x0: 597.2, x1: 650, cam: [596.4, 694], expo: 1.5 },
    trone: { lieux: ['escalier', 'trone'], x0: 648.5, x1: 694, cam: [646, 694], sol: -18, pas: 'pierre', expo: 1.5 },
    tour: { lieux: ['tour', 'chambre'], vue: '3d', x0: 797, x1: 803, expo: 1.6 },
    chambre: { lieux: ['tour', 'chambre'], vue: '3d', x0: 794, x1: 806, expo: 1.5 },
  },

  // ------------------------------------------------------------ pensées (LOUENN : au mot près ; les autres : Claude)
  pensees: {
    couloir: 'Le chat ralentit... Il ne me fuit plus...',                                   // LOUENN
    trou: 'Ses empreintes s’arrêtent… et reprennent plus loin. Il a sauté !',
    armes: 'Une salle d’armes... Mais où m’emmène ce chat ?',                                // LOUENN
    arrete: 'Il s’est arrêté... Que regarde-t-il ?',                                         // LOUENN
    mur: 'Un... faux mur ?! Il vient d’activer un passage secret ?!',                        // LOUENN
    attends: 'Eh, attends-moi !',                                                            // LOUENN
    ascenseurs: 'Ce sont des ascenseurs... Tu m’as menée ici pour que je prenne l’un de ces ascenseurs ?',   // LOUENN
    remparts: 'Attends, on est dans le château ?! On est montés aussi haut ?!',              // LOUENN
    trone: 'Cassie... D’avoue tout... Ce nom m’est familier... C’était donc elle, l’ancienne reine de Tout Whippin, à l’époque où le continent ne formait encore qu’un seul et unique royaume. La reine à qui Violetta obéissait...',   // LOUENN
    secrete: 'Encore une porte secrète !',                                                   // LOUENN
    bibliotheque: 'Décidément, les entrées secrètes... Où m’as-tu emmenée, petit chat ?',    // LOUENN
    fenetre: 'Je suis tout en haut du château... C’est... immense... Mais où suis-je, à la fin ?',   // LOUENN
    portail: [%(p17a)s, %(p17b)s],   // LOUENN
    cuisine: 'Ça sent encore la soupe… Mille ans après.',
    escalier: 'Il n’en finit pas, cet escalier…',
    genou: 'Ils s’agenouillent… devant moi ?',
    dessin: 'Le petit chat… il n’est plus sur la page.',
  },
  // ------------------------------------------------------------ ce qu'on peut examiner en chemin
  cellules: [
    { nom: 'Le poète', texte: 'Des vers gravés du sol au plafond. Tous finis… sauf le dernier.' },
    { nom: 'Le tombé du ciel', texte: 'Un baladeur, une planche à roulettes… Il ne venait pas d’ici, lui non plus.' },
    { nom: 'Le compteur', texte: 'Des milliers de bâtons. Et tout au bout, un petit bateau.' },
    { nom: 'Les deux voisins', texte: 'Une partie en cours entre deux cellules. Personne n’a perdu.' },
    { nom: 'Le myope', texte: 'Ses lunettes sont posées à la dernière page. Il a eu le temps de finir.' },
    { nom: 'La cellule vide', texte: 'La porte a été ouverte… de l’intérieur ?' },
  ],
  celluleVide: 'Avec le miroir, on dirait que quelque chose brille au fond…',
  plaques: ['En panne depuis 412 ans. Quelqu’un devrait vraiment s’en occuper.', 'Réservé au cheval de la reine. Il avait son ascenseur. Moi, je prends l’escalier.', 'Château. Le voyant vient de passer au vert !', 'Descend. Uniquement. Et ne remonte jamais ?', 'Monte-plats : 3 kilos, chat compris. Ne me regarde pas comme ça.'],
  remparts: { lunette: 'Des toits crevés, des rues vides… Il n’y a plus personne. Dans toute la capitale.', canon: 'Il y a quelque chose, tout au fond du canon…', canon2: 'Trop loin pour ma main. Une bonne secousse, avec la boîte de la Lune ?', statue: 'La même reine, encore. Quelqu’un a déposé des feuilles d’automne à ses pieds.', cheval: '« Au cheval de la reine, qui n’a jamais raté un étage. »' },
  reserve: { bocal: 'Des cornichons. D’avant l’Effacement. Je vais… les laisser tranquilles.', bocalLune: 'De la confiture de lune ! Ça, par contre…', bieres: 'Six bouteilles, une étiquette : « Ne pas dire à Mère. »', sacs: 'Farine de l’an 612. Date limite : 613.', fenetre: 'Le soleil descend. On est montés pendant des heures, ou quoi ?' },
  cuisine: { grillepain: 'Un grille-pain ?! Encore un objet tombé d’un autre monde. Le cuisinier s’en servait de presse-papiers.', gateau: 'Une part manque. Et il y a des traces de pattes dans la crème.' },
  statues: ['Une petite fille avec une couronne trop grande.', 'La même, à mon âge. Elle regarde la fenêtre, pas la salle.', 'Et la voilà reine.'],
  portraits: [
    { cle: 'roi 1', plaque: 'Anonyme', sous: 'Premier roi de Tout Whippin', pensee: 'On a oublié son nom… mais pas sa tête.' },
    { cle: 'roi 2', plaque: 'Gad’Éclaté', sous: 'Deuxième roi de Tout Whippin', pensee: 'Lui, il n’a pas dû s’ennuyer.' },
    { cle: 'roi 3', plaque: 'Élie Cémon', sous: 'Troisième roi', pensee: 'Il a l’air d’avoir une réponse à tout.' },
    { cle: 'roi 4', plaque: 'Kev À Dents', sous: 'Quatrième roi', pensee: 'Quel sourire !' },
    { cle: 'roi 5 et 6', plaque: 'Éric et Rançy', sous: 'Cinquième et sixième rois', pensee: 'Deux rois pour un seul cadre. Ils ont dû se battre pour le trône… ou pour la place à droite.' },
    { cle: 'roi 7', plaque: 'Sandrina D’avoue tout', sous: 'Septième reine de Tout Whippin', pensee: 'Une reine, enfin. Elle, je n’aurais pas osé lui répondre.' },
  ],
  trones: ['Prince Timénéo', 'Cassie D’avoue tout', 'Prince Enzonéoo'],
  tour: ['On voit déjà les toits.', 'Les remparts sont tout petits, en bas.', 'La lune se lève.', 'Plus rien n’est plus haut que nous.'],
  messages: { esquive: 'Esquive parfaite !', bascule: 'Il bascule par-dessus le créneau !', renvoi: 'Renvoyé !', rafale: 'Le vent se lève…', lune: 'Une lune retrouvée', saute: 'Il charge : saute !', carnet: 'Carnet d’indices : Tab', chat: 'Appeler le chat : C', tresor: 'Trésor caché' },

  // ------------------------------------------------------------ dialogues
  dialogues: {
    carnet1: [['C', %(d13_0)s, { expression: 'surprise', plan: 1 }]],
    carnet2: [['C', %(d13_1)s, { expression: 'neutre', plan: 1 }]],
    carnet3: [['C', %(d13_2)s, { expression: 'doute', plan: 1 }], ['C', %(d13_3)s, { expression: 'surprise', plan: 2, geste: 'surprise' }], ['C', %(d13_4)s, { expression: 'inquietude', plan: 3 }]],
    carnet4: [['C', %(d13_5)s, { expression: 'fierte', plan: 1 }]],
    chat1: [['C', %(d14_0)s, { expression: 'triste', plan: 1 }]],
    chat2: [['C', %(d14_1)s, { expression: 'triste', plan: 1 }], ['C', %(d14_2)s, { expression: 'neutre', plan: 2 }], ['C', %(d14_3)s, { expression: 'triste', plan: 3 }], ['C', %(d14_4)s, { expression: 'triste', plan: 4 }]],
    promesse1: [%(prom)s],
    promesse2: [['C', %(d15_5)s, { expression: 'sourire', plan: 1 }], ['C', %(d15_6)s, { expression: 'triste', plan: 2 }]],
    promesse3: [['C', %(d15_7)s, { expression: 'surprise', plan: 1 }], ['C', %(d15_8)s, { expression: 'doute', plan: 1 }]],
    promesse4: [['C', %(d15_9)s, { expression: 'surprise', plan: 1 }], ['C', %(d15_10)s, { expression: 'surprise', plan: 2 }], ['C', %(d15_11)s, { expression: 'doute', plan: 3 }], ['C', %(d15_12)s, { expression: 'joie', plan: 4 }]],
  },
  // ------------------------------------------------------------ le journal de Cassie (LOUENN, au mot près). *…* = italique, **…** = appuyé
  journal: [
%(journal)s
  ],
'''
prom=', '.join("['C', %s, { expression: '%s', plan: %d }]"%(js(x),['fierte','fierte','fierte','colere','joie'][i],i+1) for i,x in enumerate(D15[:5]))
V=dict(p17a=js(D17[0]),p17b=js(D17[1]),prom=prom,journal='\n'.join(jj(p) for p in J)); V.update({f'd13_{i}':js(x) for i,x in enumerate(D13)}); V.update({f'd14_{i}':js(x) for i,x in enumerate(D14)}); V.update({f'd15_{i}':js(x) for i,x in enumerate(D15)})
CH=open('contenu chambre.js',encoding='utf8').read()
f='/home/claude/depot/niveaux/2.6 La chambre de la reine/contenu.js'; open(f,'w',encoding='utf8').write(out%V+CH); print(len(out%V+CH))
