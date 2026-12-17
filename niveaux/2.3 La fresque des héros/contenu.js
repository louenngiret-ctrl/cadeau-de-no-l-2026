/* =====================================================================
   NIVEAU 2.3 · LA FRESQUE DES HÉROS · bloc de contenu
   Niveau 2 de Cacasouille, dans les sous-sols de Chad City. Tout ce qui
   peut changer se règle ici, sans toucher au code : textes, dialogues,
   places, ennemis, engrenages, durées. Unités : pixels d'un écran
   1920 × 1080 ; x vers la droite, y vers le bas.
   Le niveau se parcourt de droite à gauche, sur deux étages :
   « bas » (couloir, fresque, couloir, machines) puis, par la porte en
   cuivre, « haut » (petit couloir, coffres, couloir des tableaux).
   Les lignes marquées « Claude » sont des textes ajoutés, à valider.
   ===================================================================== */
const CONTENU = {
  id: '2.3', nom: 'La fresque des héros', version: 'v0.3',
  titre: { numero: 2, nom: 'La fresque des héros' },   // rouleau « Niveau 2 » à l'entrée
  kits: ['Sous-sols de Chad City', 'La fresque des héros'],   // le kit du niveau 1, puis les nouveaux éléments

  // ------------------------------------------------------------ jouabilité (les réglages du niveau 1)
  reglages: {
    taille: 320, vie: 5, marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 }, coyote: 0.1, tampon: 0.12, invincible: 1.4,
    chauve: { reveil: 430, zone: 650, rentre: 820, premier: 2.0, recharge: [3.8, 5.2], annonce: 0.6, pique: 1.25 },
    poing: { degats: 1, portee: 150, recharge: 0.2 },
    caillou: { vitesse: 950, bonus: 900, gravite: 650, charge: 0.6, recharge: 0.25 },
    onde: { rayon: 820, recharge: 2.2, degats: 9 },        // la boîte magique : portée, temps entre deux ondes
    sons: { vasques: 0.05, four: 0.04, crepite: 0.22, voix: 3.4, squelette: 1.15 },   // volumes : grondement des vasques et du four, crépitements, voix de Cacasouille dans ses pensées, voix du squelette
    profondeur: { recul: 230, petit: 0.14, vitesse: 0.85 },   // salle de la fresque : on s'avance de 230 px vers le mur, 14 % plus petite au fond
  },
  equipement: { lancePierre: true },   // ce que Cacasouille a déjà (trouvé au niveau 1)

  // ------------------------------------------------------------ le monde
  monde: {
    sol: 1000, bas: 1180,               // ligne de marche ; bord bas de l'image
    regions: { bas: { x0: 0, x1: 18800 }, haut: { x0: 20000, x1: 32800 } },
    depart: { x: 18280, region: 'bas', regard: -1 },
    // zoom : 1 = comme au niveau 1 ; plus petit = on voit plus large. obscurite : 0 = plein jour, 1 = noir
    salles: [
      { id: 'machines', nom: 'Salle des machines', region: 'bas', x0: 0, x1: 3000, plafond: 20, mur: 'mur brique', echelle: 0.9, sol: 'dalle', zoom: 0.86, obscurite: 0.7 },
      { id: 'intermediaire', nom: 'Couloir intermédiaire', region: 'bas', x0: 3000, x1: 9000, plafond: 280, mur: 'mur pierre', echelle: 0.62, sol: 'pave', zoom: 1, obscurite: 0.8 },
      { id: 'fresque', nom: 'Salle de la fresque des héros', region: 'bas', x0: 9000, x1: 13600, plafond: -1440, mur: 'fresque mur', echelle: 1, sol: 'fresque', zoom: 0.42, bas: 1140, obscurite: 0.5 },
      { id: 'entree', nom: 'Long couloir', region: 'bas', x0: 13600, x1: 18800, plafond: 280, mur: 'mur pierre', echelle: 0.62, sol: 'pave', zoom: 1, obscurite: 0.8 },
      { id: 'tableaux', nom: 'Couloir des tableaux', region: 'haut', x0: 20000, x1: 28600, plafond: 280, mur: 'mur parement', echelle: 0.85, sol: 'pave', zoom: 1, obscurite: 0.76 },
      { id: 'coffres', nom: 'Salle des coffres', region: 'haut', x0: 28600, x1: 31200, plafond: 60, mur: 'mur pierre', echelle: 0.62, sol: 'dalle', zoom: 0.9, obscurite: 0.74 },
      { id: 'petit', nom: 'Petit couloir', region: 'haut', x0: 31200, x1: 32800, plafond: 280, mur: 'mur parement', echelle: 0.85, sol: 'pave', zoom: 1, obscurite: 0.78 },
    ],
    // points de reprise : on revient au dernier franchi si on perd toutes ses lunes
    reprises: [{ x: 18280, region: 'bas' }, { x: 13300, region: 'bas' }, { x: 8700, region: 'bas' }, { x: 2780, region: 'bas' }, { x: 32200, region: 'haut' }, { x: 28500, region: 'haut' }, { x: 24700, region: 'haut' }],
    // passages entre les salles : chaîne de pierre, seuil, ombre ; haut = plafond le plus bas des deux (le linteau) ; monte = plafond le plus haut ; pilier = colonne devant ; lueur = lumière qui déborde [vers la gauche ou la droite (-1, 1), couleur, vasques ou four]
    passages: [
      { x: 13600, region: 'bas', haut: 280, pilier: true, lueur: [1, '255,120,40', 'vasques'] }, { x: 9000, region: 'bas', haut: 280, pilier: true, lueur: [-1, '255,120,40', 'vasques'] },
      { x: 3000, region: 'bas', haut: 280, monte: 20, pilier: true, lueur: [1, '255,112,36', 'four'] }, { x: 31200, region: 'haut', haut: 280, monte: 60 }, { x: 28600, region: 'haut', haut: 280, monte: 60, pilier: true },
    ],
  },

  // ------------------------------------------------------------ salle de la fresque
  fresque: { x: 11300, haut: -1440, bas: 600, mur: 690, encadre: { x: 11300, y: 588, largeur: 300 }, piliers: [9390, 13210], hauteurPilier: 640, lecture: 11510, arrivee: 12050 },   // vasques : deux fois la taille de Cacasouille
  // La caméra longe la fresque pendant les pensées : une liste de plans par pensée. Un plan = [point de départ, point d'arrivée, durée] ; un point = [x, y, largeur vue],
  // en pixels du dessin de Louenn réduit à 1600 de large (0, 0 = en haut à gauche). Le dernier plan de chaque liste continue tant qu'on n'a pas appuyé sur E.
  camera: [
    [[[1330, 380, 900], [1000, 400, 900], 3.0], [[640, 420, 1080], [930, 400, 1180], 6.5]],                                                                  // « Cette fresque est immense » : deux longs travellings
    [[[480, 480, 430], [420, 500, 400], 2.2], [[590, 430, 400], [640, 395, 380], 2.2], [[1200, 470, 420], [1160, 485, 395], 5]],                                  // la reine, le barde, la guerrière
    [[[500, 190, 470], [560, 330, 520], 2.6], [[860, 190, 520], [815, 265, 460], 3.2], [[1030, 330, 440], [1040, 400, 420], 2.6], [[700, 620, 620], [1060, 640, 660], 7]],   // le sceptre, le visage du dieu, la capuche, les armes
    [[[235, 600, 400], [225, 610, 385], 0.62], [[450, 475, 360], [450, 480, 345], 0.62], [[605, 400, 360], [605, 405, 345], 0.62], [[820, 235, 380], [820, 240, 365], 0.62], [[815, 450, 360], [815, 455, 345], 0.62], [[1035, 385, 360], [1035, 390, 345], 0.62], [[1185, 455, 360], [1185, 460, 345], 0.75], [[700, 430, 1000], [760, 420, 1240], 6]],   // sept héros : sept plans, puis ils sont tous là
    [[[800, 700, 480], [820, 500, 460], 3.2], [[300, 640, 520], [420, 520, 520], 3.0], [[1010, 250, 420], [940, 330, 440], 5]],                                  // des détails, comme dans un livre d'images
    [[[1180, 520, 520], [1080, 500, 560], 2.4], [[760, 360, 760], [800, 425, 1540], 4.6]],                                                                // dernier doute, puis le dézoom sur la fresque entière
  ],
  // « Longing », Joakim Karud (youtube.com/joakimkarud) : part de 0:00 quand la première torche s'allume
  musique: { fichier: 'sons/Longing Joakim Karud.mp3', pensees: 0.5, ensuite: 0.07, lecture: 0.03 },   // volumes : des torches à la fin des pensées ; après, très très bas ; pendant la voix de la légende
  voixOff: { fichier: 'sons/legende.mp3', volume: 0.95 },

  // ------------------------------------------------------------ décor (plan : mur = accroché, sol = posé, avant = premier plan)
  // e = échelle ; y = hauteur du centre (mur) ; bas = hauteur du pied ; fond = assombri ; mêmes règles qu'au niveau 1
  decor: [
    // long couloir d'entrée
    { img: 'torche', plan: 'mur', x: 18100, y: 620, e: 0.8, flamme: true },
    { img: 'bougies trio', plan: 'sol', x: 17860, e: 0.6, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 17600, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 17100, y: 620, e: 0.8, flamme: true },
    { img: 'crane clair', plan: 'sol', x: 16850, e: 0.75 },
    { img: 'chaine crochet', plan: 'avant', x: 16700, y: 260, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'mur', x: 16600, bas: 935, e: 0.78 },
    { img: 'tonneaux', plan: 'sol', x: 16360, e: 0.55, fond: 0.3 },
    { img: 'torche', plan: 'mur', x: 16100, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 15600, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 15100, y: 620, e: 0.8, flamme: true },
    { img: 'os', plan: 'sol', x: 14850, e: 0.55, rot: -1.5 },
    { img: 'pilier clair', plan: 'mur', x: 14600, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 14150, y: 620, e: 0.8, flamme: true },
    // couloir intermédiaire
    { img: 'torche', plan: 'mur', x: 8560, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 8100, bas: 935, e: 0.78 },
    { img: 'bouteilles', plan: 'sol', x: 8270, bas: 926, e: 0.6, miroir: true },          // au fond, contre le pied du pilier, image inversée
    { img: 'torche', plan: 'mur', x: 7600, y: 620, e: 0.8, flamme: true },
    { img: 'caisse haute', plan: 'sol', x: 7200, bas: 940, e: 0.62, fond: 0.25 }, { img: 'caisse simple', plan: 'sol', x: 7055, bas: 946, e: 0.55, fond: 0.2 },
    { img: 'chaine crochet', plan: 'avant', x: 6950, y: 270, e: 1.1, parallaxe: 1.22 },
    { img: 'torche', plan: 'mur', x: 6640, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 6200, bas: 935, e: 0.78 },
    { img: 'bougies trio', plan: 'sol', x: 6040, e: 0.6, flamme: true },
    { img: 'torche', plan: 'mur', x: 5680, y: 620, e: 0.8, flamme: true },
    { img: 'os', plan: 'sol', x: 5330, e: 0.5, rot: -1.3 },
    { img: 'pilier sombre', plan: 'avant', x: 5120, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'torche', plan: 'mur', x: 4720, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 4280, bas: 935, e: 0.78 },
    { img: 'tonneau', plan: 'sol', x: 4110, bas: 944, e: 0.55, fond: 0.25 },
    { img: 'torche', plan: 'mur', x: 3760, y: 620, e: 0.8, flamme: true },
    { img: 'bougie fine', plan: 'sol', x: 3480, e: 0.7, flamme: true },
    // salle des machines (steampunk)
    { img: 'echelle', plan: 'mur', x: 1560, bas: 915, e: 0.98, rot: 0.09 },
    { img: 'tuyau four', plan: 'mur', x: 2685, y: 196, e: 1.1 },               // le conduit du four, qui entre dans la pierre
    { img: 'tuyau mur', plan: 'mur', x: 104, bas: 930, e: 0.92 },              // la conduite sort du mur et descend jusqu'au sol
    { img: 'torche', plan: 'mur', x: 790, y: 560, e: 0.8, flamme: true }, { img: 'torche', plan: 'mur', x: 2260, y: 560, e: 0.8, flamme: true },
    { img: 'baril jaune', plan: 'sol', x: 2900, e: 0.62 }, { img: 'baril jaune', plan: 'sol', x: 120, e: 0.62, fond: 0.2 },
    { img: 'baril couche', plan: 'sol', x: 655, bas: 1012, e: 0.82, solide: [214, 132] },     // à sauter. solide : largeur et hauteur de l'obstacle
    { img: 'seau', plan: 'sol', x: 2330, e: 0.62 },
    // petit couloir
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 31200, x1: 32800, bas: 912, e: 0.42 },
    { img: 'torche', plan: 'mur', x: 32000, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 31640, bas: 940, e: 0.8 },          // devant la frise
    // salle des coffres
    { img: 'chaine crochet', plan: 'avant', x: 30450, y: 60, e: 1.2, parallaxe: 1.18 },
    { img: 'torche', plan: 'mur', x: 30320, y: 560, e: 0.8, flamme: true }, { img: 'torche', plan: 'mur', x: 29350, y: 560, e: 0.8, flamme: true },
    { img: 'armure', plan: 'mur', x: 29840, y: 430, e: 0.8 },
    { img: 'bougies trio', plan: 'sol', x: 29580, e: 0.6, flamme: true }, { img: 'bougie coulee', plan: 'sol', x: 30830, e: 0.65, flamme: true },
    { img: 'os', plan: 'sol', x: 29760, e: 0.5, rot: -1.2 }, { img: 'tonneau', plan: 'sol', x: 28960, e: 0.55, fond: 0.2 },
    // couloir des tableaux : un tableau, une armure, un tableau…
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 20000, x1: 28600, bas: 912, e: 0.42 },
    { img: 'torche', plan: 'mur', x: 28200, y: 590, e: 0.8, flamme: true },
    { img: 'tableau vallee', plan: 'mur', x: 27800, y: 530, e: 0.95, tableau: true },
    { img: 'torche', plan: 'mur', x: 27400, y: 590, e: 0.8, flamme: true },
    { img: 'armure grise', plan: 'mur', x: 27000, armure: 'Armure de Sir Vlad-Imir Poutre-Inne' },
    { img: 'torche', plan: 'mur', x: 26600, y: 590, e: 0.8, flamme: true },
    { img: 'tableau dame', plan: 'mur', x: 26200, y: 520, e: 1.15, tableau: true },
    { img: 'bougie flaque', plan: 'sol', x: 26010, e: 0.6, flamme: true },
    { img: 'torche', plan: 'mur', x: 25800, y: 590, e: 0.8, flamme: true },
    { img: 'armure jaune', plan: 'mur', x: 25400, armure: 'Armure de la cheffe de commandement Maître Tanya' },
    { img: 'torche', plan: 'mur', x: 25000, y: 590, e: 0.8, flamme: true },
    { img: 'tableau chateau', plan: 'mur', x: 24600, y: 530, e: 1.05, tableau: true },
    { img: 'torche', plan: 'mur', x: 24200, y: 590, e: 0.8, flamme: true },
    { img: 'armure verte', plan: 'mur', x: 23800, armure: 'Armure du second Monsieur Faux Zé' },
    { img: 'torche', plan: 'mur', x: 23400, y: 590, e: 0.8, flamme: true },
    { img: 'tableau chemin', plan: 'mur', x: 23000, y: 530, e: 1.1, tableau: true },
    { img: 'bougies trio', plan: 'sol', x: 22790, e: 0.6, flamme: true },
    { img: 'torche', plan: 'mur', x: 22600, y: 590, e: 0.8, flamme: true },
    { img: 'armure bleue', plan: 'mur', x: 22200, armure: 'Armure du garde assigné Mariamouche' },
    { img: 'torche', plan: 'mur', x: 21800, y: 590, e: 0.8, flamme: true },
    { img: 'bougies trio', plan: 'sol', x: 21250, e: 0.6, flamme: true },
    { img: 'torche', plan: 'mur', x: 20720, y: 590, e: 0.8, flamme: true },
  ],

  // ------------------------------------------------------------ portes
  portes: [
    { id: 'arrivee', x: 18500, region: 'bas', style: 'bois' },                                  // la porte du niveau 1, refermée derrière elle
    { id: 'cuivre bas', x: 380, region: 'bas', style: 'cuivre', vers: { x: 32450, region: 'haut', porte: 'cuivre haut' } },
    { id: 'cuivre haut', x: 32450, region: 'haut', style: 'cuivre', vers: { x: 380, region: 'bas', porte: 'cuivre bas' } },
  ],
  porteScellee: { x: 20330, hauteur: 640, poignee: [44, 252] },   // vue de côté, au bout du couloir des tableaux ; poignee : écart au centre de la porte, hauteur au-dessus du sol

  // ------------------------------------------------------------ salle des machines
  machine: { x: 1080, hauteur: 800 },
  cage: { x: 1960, hauteur: 560, levee: 330, duree: 9 },       // duree : secondes pour attraper la boîte
  four: { x: 2600, hauteur: 700 },
  manivelle: { tours: 5 },

  // ------------------------------------------------------------ engrenages : six, chacun différent. grand = il prend toute la place autour de son axe
  engrenages: [
    { img: 'engrenage 1', grand: true }, { img: 'engrenage 2' }, { img: 'engrenage 3' },
    { img: 'engrenage 4', grand: true }, { img: 'engrenage 5', grand: true }, { img: 'engrenage 6' },
  ],
  coffres: [   // contient : numéros d'engrenages (0 à 5)
    { id: 'cuir', x: 30640, img: 'coffre cuir', contient: [0, 1] },
    { id: 'cuivre', x: 29220, img: 'coffre cuivre', contient: [3, 5] },
  ],

  // ------------------------------------------------------------ ennemis
  // engrenage = il en porte un (on le voit sur lui), il le lâche quand il est vaincu ; apres: 'boite' = n'arrive que lorsqu'elle a la boîte magique
  ennemis: [
    { type: 'rat', x: 16500, zone: [15700, 17500], eveil: 850 },                     // long couloir : le premier ennemi
    { type: 'chauve-souris', x: 7000, engrenage: 2 },                                // couloir intermédiaire : les deux porteurs d'engrenage
    { type: 'rat', x: 4700, zone: [3500, 5900], eveil: 900, engrenage: 4 },
    { type: 'rat', x: 31420, zone: [31330, 32180], eveil: 900 },                     // petit couloir
    { type: 'chauve-souris', x: 25900 },                                             // couloir des tableaux
    { type: 'rat', x: 29500, zone: [28850, 30500], eveil: 1000, apres: 'boite' },    // de la salle des coffres à la dernière porte, quand elle a la boîte : trois rats pour l'onde
    { type: 'rat', x: 25300, zone: [24300, 27300], eveil: 1100, apres: 'boite' },
    { type: 'rat', x: 22300, zone: [20900, 23500], eveil: 1300, apres: 'boite' },
    { type: 'chauve-souris', x: 21900, apres: 'boite' },
  ],
  tailles: { 'chauve-souris': 58, rat: 70 },

  // ------------------------------------------------------------ le squelette parlant
  squelette: { x: 30080, taille: 285, regard: 1, voix: 'squelette', distance: 365 },     // voix : squelette (giant rendu audible), knight ou principal, dans commun/voix.js

  artefact: { nom: 'Principal n°1' },

  // ------------------------------------------------------------ pensées (cadre en bas de l'écran). E pour continuer, M pour tout passer
  pensees: {
    fresque: [   // textes de Louenn
      ['Woah… Cette fresque est immense.', 'surprise'],
      ['Je crois reconnaître certains des personnages gravés dans la roche…', 'doute'],
      ['Grand-mère me racontait qu’il existait autrefois une légende, à l’époque où ces lieux faisaient encore partie de l’ancienne capitale.', 'neutre'],
      ['Elle parlait de sept grands héros… Est-ce que cette fresque serait leur représentation ?', 'surprise'],
      ['Ils ressemblent étrangement à ceux de mon livre d’images…', 'sourire'],
      ['Mais ces héros ont-ils réellement existé, ou ne sont-ils que les personnages d’une vieille légende ?', 'doute'],
    ],
    // les situations sont de Louenn, les phrases de Claude (à valider)
    boite: [['Tiens… Il y a une boîte sous cette cage. Je devrais pouvoir la soulever pour l’attraper.', 'surprise']],
    lourde: [['Hnnng… Rien à faire. Cette cage est beaucoup trop lourde !', 'fatigue']],
    machine: [['Cette machine… Sa chaîne monte au plafond et redescend jusqu’à la cage. Elle pourrait la soulever à ma place !', 'surprise'],
      ['Mais le mécanisme est incomplet : il manque des engrenages. Six, on dirait.', 'doute']],
    dabord: [['Attends… Je voudrais d’abord regarder cette cage de plus près.', 'doute']],
    scellee: [['Cette porte est scellée. Il me faudrait une clé…', 'doute']],
    rapprochement: [['La boîte, sous la cage… Et si la clé se trouvait à l’intérieur ?', 'surprise']],
    cleConnue: [['Une clé ! Elle était bien dans la boîte. Elle doit ouvrir la porte scellée, au bout des tableaux !', 'joie']],
    cle: [['Une clé ! Reste à trouver la porte qu’elle ouvre…', 'joie']],
    magie: [['Et cette lumière… Cette boîte est magique !', 'surprise']],
  },
  messages: {   // petits messages (onglet en haut de l'écran)
    engrenage: 'Un engrenage…', six: '6 engrenages ! Retourne à la machine.', manque: 'Il manque encore {n} engrenages', manque1: 'Il manque encore 1 engrenage',
    porteurs: 'Un rat et une chauve-souris du couloir en portaient un…',
    tard: 'Trop tard… La cage est retombée.', attrape: 'Vite, la boîte !', perdu: 'On recommence…', artefact: 'Artefact trouvé', verrou: 'Verrouillée', cle: 'La clé tourne…',
    avancer: 'Haut et bas : s’avancer vers la fresque, reculer',
    queteAcceptee: ['Quête acceptée', 'Trouver les engrenages'],
    queteFinie: ['Quête terminée', 'La boîte est libérée'],
    arme: ['Nouveau : la boîte magique', 'F : l’ouvrir et libérer son onde'],
  },
  panneaux: {   // textes des interfaces de la machine
    cadran: 'Le mécanisme', cadranAide: 'Glisse chaque engrenage sur un axe', coince: 'Ça coince ! Deux grands engrenages ne tiennent pas côte à côte.', tourne: 'Tout s’emboîte !',
    manivelle: 'La manivelle', manivelleAide: 'Attrape la poignée et fais-la tourner', fermer: 'Refermer',
  },

  // ------------------------------------------------------------ la légende, gravée sous la fresque : le texte dit par la voix off, mot à mot, est dans legende.js
  // (pour changer le texte ou la voix : sons/legende.txt puis outils/caler.py)
  legende: (window.LEGENDE_23 || []),

  // ------------------------------------------------------------ dialogue avec le squelette (textes de Louenn)
  // ['C' (Cacasouille) ou 'S' (squelette), texte, { expression, las }] ; { choix } = le menu ; { aller: 'suite' }
  dialogues: {
    rencontre: [
      ['S', 'Hmmm… Encore quelqu’un…'],
      { action: 'sursaut' },
      ['C', 'AAAH ! MAIS… VOUS PARLEZ ?!', { expression: 'peur' }],
      ['S', 'Il semblerait… Oui.'],
      ['C', 'Mais vous êtes… Vous êtes un squelette !', { expression: 'surprise' }],
      ['S', 'C’est généralement ce qu’on me dit.'],
      ['C', 'Attendez… Vous êtes vraiment vivant ?!', { expression: 'surprise' }],
      ['S', 'Vivant… Mort… Après neuf cents ans, la différence devient assez floue.', { las: 1 }],
      ['C', 'Neuf cents ans ?!', { expression: 'surprise' }],
      ['S', 'Hmmm… Peut-être davantage. Je ne compte plus vraiment. Je suis un peu comme ce chat qu’on trouve dans ces sous-sols depuis longtemps…'],
      { aller: 'menu' },
    ],
    menu: [{ choix: [['« Qui êtes-vous ? »', 'qui'], ['« Pourquoi êtes-vous menotté ? »', 'menottes'], ['« Vous avez parlé d’un chat ? »', 'chat'], ['« Au revoir. »', 'fin']] }],
    qui: [
      ['C', 'Mais… Qui êtes-vous exactement ?', { expression: 'doute' }],
      ['S', 'Un ancien garde… Je travaillais autrefois dans cette forteresse.'],
      ['C', 'Vous étiez au service du château ?', { expression: 'surprise' }],
      ['S', 'Oui. Ma famille y travaillait depuis plusieurs générations. À l’époque, Chad City était encore la capitale. Ces lieux avaient une importance considérable.'],
      ['C', 'Vous avez connu cette époque ?', { expression: 'surprise' }],
      ['S', 'Pas vraiment. Ce sont mes grands-parents qui l’ont connue, il y a 1000 ans. Ils me racontaient les histoires de cette forteresse… Les grands personnages qui y passaient, les événements qui s’y déroulaient…'],
      ['C', '… Puis…', { expression: 'inquietude' }],
      ['S', 'Puis, comme tu le sais sans doute… Drakulah a pris le pouvoir. Cette ville a perdu son statut de capitale et tout a fini par changer, même ses souterrains.', { las: 1 }],
      { aller: 'menu' },
    ],
    menottes: [
      ['C', 'Euh… Et pourquoi avez-vous des menottes ?', { expression: 'doute' }],
      ['S', 'C’est moi qui les ai mises. Personne ne m’a enfermé ici.'],
      ['C', 'Vous… Vous vous êtes menotté vous-même ? Mais pourquoi ?', { expression: 'surprise' }],
      ['S', 'Après la prise de pouvoir de Drakulah, et la quête de vengeance qu’il a menée, je n’avais plus rien. Plus de famille, plus de travail, plus de raison de continuer.', { las: 1 }],
      ['S', 'Alors je suis resté ici. J’ai simplement décidé de me laisser mourir dans le silence. Mais même la mort ne voulait pas de moi, il ne me reste qu’un corps sans chair maintenant…', { las: 1 }],
      ['C', 'Vous n’avez jamais essayé de partir ?', { expression: 'tristesse' }],
      ['S', 'Pour aller où ? Tout ce que je connaissais avait disparu.', { las: 1 }],
      { aller: 'menu' },
    ],
    chat: [
      ['C', 'Vous avez parlé d’un chat ?', { expression: 'doute' }],
      ['S', 'Hmmm… Oui. Un petit chat fantôme qui erre dans ces couloirs depuis très longtemps. Bien avant moi, il vivait là depuis le jour de l’Effacement…'],
      ['C', 'Un chat fantôme ?! Attendez, il y a aussi des fantômes ici ?!', { expression: 'peur' }],
      ['S', 'Celui-là, en tout cas. Il attend quelqu’un… Je le vois parfois passer. Toujours la même silhouette, toujours le même regard.'],
      ['C', 'Vous savez qui il attend ?', { expression: 'doute' }],
      ['S', 'Non… Mais il semblerait lié à quelqu’un qui vivait là, avant…'],
      ['S', 'Toi aussi, tu lui ressembles… Du moins, d’après les descriptions que j’ai entendues de mes grands-parents… et des tableaux.'],
      ['S', 'On dirait son portrait craché…'],
      ['C', 'Mais… De qui parlez-vous ?', { expression: 'inquietude' }],
      ['S', '… Non, rien… Laisse tomber…', { las: 1 }],
      ['S', 'Tu devrais essayer de le trouver. Ce chat fantôme, je veux dire… Il pourrait bien savoir des choses que j’ai oubliées depuis longtemps.'],
      { aller: 'menu' },
    ],
    fin: [
      ['C', 'Bon… Je vais continuer mon exploration. Au revoir… Enfin, bonne… euh… continuation ?', { expression: 'sourire' }],
      ['S', 'Hmmm… Oui, bonne route, petite.'],
    ],
  },
};
