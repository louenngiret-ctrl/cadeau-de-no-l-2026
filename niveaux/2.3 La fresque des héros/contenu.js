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
  id: '2.3', nom: 'La fresque des héros', version: 'v0.1',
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
    profondeur: { recul: 230, petit: 0.14, vitesse: 0.85 },   // salle de la fresque : on s'avance de 230 px vers le mur, 14 % plus petite au fond
  },
  equipement: { lancePierre: true },   // ce que Cacasouille a déjà (trouvé au niveau 1)

  // ------------------------------------------------------------ le monde
  monde: {
    sol: 1000, bas: 1180,               // ligne de marche ; bord bas de l'image
    regions: { bas: { x0: 0, x1: 15000 }, haut: { x0: 20000, x1: 27600 } },
    depart: { x: 14480, region: 'bas', regard: -1 },
    // zoom : 1 = comme au niveau 1 ; plus petit = on voit plus large. obscurite : 0 = plein jour, 1 = noir
    salles: [
      { id: 'machines', nom: 'Salle des machines', region: 'bas', x0: 0, x1: 3000, plafond: 20, mur: 'mur brique', echelle: 0.9, sol: 'dalle', zoom: 0.86, obscurite: 0.7 },
      { id: 'intermediaire', nom: 'Couloir intermédiaire', region: 'bas', x0: 3000, x1: 5800, plafond: 280, mur: 'mur pierre', echelle: 0.62, sol: 'pave', zoom: 1, obscurite: 0.8 },
      { id: 'fresque', nom: 'Salle de la fresque des héros', region: 'bas', x0: 5800, x1: 9800, plafond: -985, mur: 'mur rouille', echelle: 1.5, sol: 'fresque', zoom: 0.48, obscurite: 0.5 },
      { id: 'entree', nom: 'Long couloir', region: 'bas', x0: 9800, x1: 15000, plafond: 280, mur: 'mur pierre', echelle: 0.62, sol: 'pave', zoom: 1, obscurite: 0.8 },
      { id: 'tableaux', nom: 'Couloir des tableaux', region: 'haut', x0: 20000, x1: 23400, plafond: 280, mur: 'mur parement', echelle: 0.85, sol: 'pave', zoom: 1, obscurite: 0.76 },
      { id: 'coffres', nom: 'Salle des coffres', region: 'haut', x0: 23400, x1: 26000, plafond: 60, mur: 'mur pierre', echelle: 0.62, sol: 'dalle', zoom: 0.9, obscurite: 0.74 },
      { id: 'petit', nom: 'Petit couloir', region: 'haut', x0: 26000, x1: 27600, plafond: 280, mur: 'mur parement', echelle: 0.85, sol: 'pave', zoom: 1, obscurite: 0.78 },
    ],
    // points de reprise : on revient au dernier franchi si on perd toutes ses lunes
    reprises: [{ x: 14480, region: 'bas' }, { x: 9500, region: 'bas' }, { x: 2780, region: 'bas' }, { x: 27000, region: 'haut' }, { x: 23300, region: 'haut' }],
  },

  // ------------------------------------------------------------ salle de la fresque
  fresque: { x: 7800, bas: 525, largeur: 2560, mur: 672, encadre: { x: 7800, y: 572, largeur: 320 }, piliers: [6190, 9410], lecture: 8010, arrivee: 8450 },

  // ------------------------------------------------------------ décor (plan : mur = accroché, sol = posé, avant = premier plan)
  // e = échelle ; y = hauteur du centre (mur) ; bas = hauteur du pied ; fond = assombri ; mêmes règles qu'au niveau 1
  decor: [
    // long couloir d'entrée
    { img: 'torche', plan: 'mur', x: 14300, y: 620, e: 0.8, flamme: true },
    { img: 'bougies trio', plan: 'sol', x: 14060, e: 0.6, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 13800, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 13300, y: 620, e: 0.8, flamme: true },
    { img: 'crane clair', plan: 'sol', x: 13050, e: 0.75 },
    { img: 'chaine crochet', plan: 'avant', x: 12900, y: 260, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'mur', x: 12800, bas: 935, e: 0.78 },
    { img: 'tonneaux', plan: 'sol', x: 12560, e: 0.55, fond: 0.3 },
    { img: 'torche', plan: 'mur', x: 12300, y: 620, e: 0.8, flamme: true },
    { img: 'pilier brise', plan: 'sol', x: 11900, e: 0.6 },
    { img: 'pilier sombre', plan: 'avant', x: 11600, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'torche', plan: 'mur', x: 11300, y: 620, e: 0.8, flamme: true },
    { img: 'os', plan: 'sol', x: 11050, e: 0.55, rot: -1.5 },
    { img: 'pilier clair', plan: 'mur', x: 10800, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 10300, y: 620, e: 0.8, flamme: true },
    { img: 'bougie fine', plan: 'sol', x: 10060, e: 0.7, flamme: true },
    // couloir intermédiaire
    { img: 'torche', plan: 'mur', x: 5300, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 4850, bas: 935, e: 0.78 },
    { img: 'bouteilles', plan: 'sol', x: 4960, e: 0.6 },
    { img: 'torche', plan: 'mur', x: 4400, y: 620, e: 0.8, flamme: true },
    { img: 'chaine crochet', plan: 'avant', x: 4150, y: 270, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'mur', x: 3950, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 3500, y: 620, e: 0.8, flamme: true },
    { img: 'seau', plan: 'sol', x: 3700, e: 0.55 },
    // salle des machines (steampunk)
    { img: 'echelle', plan: 'mur', x: 1560, bas: 915, e: 0.98, rot: 0.09 },
    { img: 'tuyau', plan: 'mur', x: 2779, y: 196, e: 1.1 },                    // le conduit du four, qui part dans le mur
    { img: 'tuyau', plan: 'mur', x: 232, y: 176, e: 1.0, miroir: true },       // celui du mur de gauche
    { img: 'torche', plan: 'mur', x: 790, y: 560, e: 0.8, flamme: true }, { img: 'torche', plan: 'mur', x: 2260, y: 560, e: 0.8, flamme: true },
    { img: 'baril jaune', plan: 'sol', x: 2890, e: 0.62 }, { img: 'ferraille', plan: 'sol', x: 1330, e: 0.62 },
    { img: 'baril jaune', plan: 'sol', x: 150, e: 0.62, fond: 0.2 }, { img: 'baril couche', plan: 'sol', x: 720, e: 0.7 },
    { img: 'seau', plan: 'sol', x: 2330, e: 0.62 },
    // petit couloir
    { img: 'torche', plan: 'mur', x: 26700, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 26360, bas: 935, e: 0.78 },
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 26000, x1: 27600, bas: 912, e: 0.42 },
    { img: 'crane sombre', plan: 'sol', x: 26520, e: 0.75 },
    // salle des coffres
    { img: 'chaine crochet', plan: 'avant', x: 25250, y: 60, e: 1.2, parallaxe: 1.18 },
    { img: 'torche', plan: 'mur', x: 25120, y: 560, e: 0.8, flamme: true }, { img: 'torche', plan: 'mur', x: 24150, y: 560, e: 0.8, flamme: true },
    { img: 'armure', plan: 'mur', x: 24640, y: 430, e: 0.8 },
    { img: 'pilier clair', plan: 'mur', x: 25760, bas: 935, e: 0.95 }, { img: 'pilier clair', plan: 'mur', x: 23640, bas: 935, e: 0.95 },
    { img: 'bougies trio', plan: 'sol', x: 24380, e: 0.6, flamme: true }, { img: 'bougie coulee', plan: 'sol', x: 25650, e: 0.65, flamme: true },
    { img: 'os', plan: 'sol', x: 24560, e: 0.5, rot: -1.2 }, { img: 'tonneau', plan: 'sol', x: 23780, e: 0.55, fond: 0.2 },
    // couloir des tableaux : les quatre tableaux classiques pas encore vus au niveau 1
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 20000, x1: 23400, bas: 912, e: 0.42 },
    { img: 'tableau vallee', plan: 'mur', x: 22900, y: 530, e: 0.95, tableau: true },
    { img: 'torche', plan: 'mur', x: 22540, y: 590, e: 0.8, flamme: true },
    { img: 'tableau dame', plan: 'mur', x: 22220, y: 520, e: 1.15, tableau: true },
    { img: 'tableau chateau', plan: 'mur', x: 21860, y: 530, e: 1.05, tableau: true },
    { img: 'torche', plan: 'mur', x: 21520, y: 590, e: 0.8, flamme: true },
    { img: 'tableau chemin', plan: 'mur', x: 21170, y: 530, e: 1.1, tableau: true },
    { img: 'bougies trio', plan: 'sol', x: 20960, e: 0.6, flamme: true },
    { img: 'torche', plan: 'mur', x: 20680, y: 590, e: 0.8, flamme: true },
    { img: 'bougie flaque', plan: 'sol', x: 22680, e: 0.6, flamme: true },
    // piliers aux changements de salle
    { img: 'pilier sombre', plan: 'mur', x: 3000, bas: 945, e: 0.82 }, { img: 'pilier sombre', plan: 'mur', x: 5800, bas: 945, e: 0.82 }, { img: 'pilier sombre', plan: 'mur', x: 9800, bas: 945, e: 0.82 },
    { img: 'pilier sombre', plan: 'mur', x: 23400, bas: 945, e: 0.82 }, { img: 'pilier sombre', plan: 'mur', x: 26000, bas: 945, e: 0.82 },
  ],

  // ------------------------------------------------------------ portes
  portes: [
    { id: 'arrivee', x: 14700, region: 'bas', style: 'bois' },                                  // la porte du niveau 1, refermée derrière elle
    { id: 'cuivre bas', x: 380, region: 'bas', style: 'cuivre', vers: { x: 27250, region: 'haut', porte: 'cuivre haut' } },
    { id: 'cuivre haut', x: 27250, region: 'haut', style: 'cuivre', vers: { x: 380, region: 'bas', porte: 'cuivre bas' } },
  ],
  porteScellee: { x: 20330, hauteur: 640 },   // vue de côté, au bout du couloir des tableaux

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
    { id: 'cuir', x: 25440, img: 'coffre cuir', contient: [0, 1] },
    { id: 'cuivre', x: 24020, img: 'coffre cuivre', contient: [3, 5] },
  ],

  // ------------------------------------------------------------ ennemis : 3 rats et 3 chauves-souris en tout
  // engrenage = il en porte un (on le voit sur lui), il le lâche quand il est vaincu ; apres: 'boite' = n'arrive que lorsqu'elle a la boîte magique
  ennemis: [
    { type: 'rat', x: 12700, zone: [11900, 13700], eveil: 850 },                     // long couloir : le premier ennemi
    { type: 'chauve-souris', x: 4480, engrenage: 2 },                                // couloir intermédiaire
    { type: 'rat', x: 26180, zone: [26090, 26980], eveil: 900, engrenage: 4 },       // petit couloir
    { type: 'chauve-souris', x: 22350 },                                             // couloir des tableaux
    { type: 'rat', x: 20900, zone: [20620, 22600], eveil: 1500, apres: 'boite' },    // ils reviennent quand elle a la boîte : l'onde les balaie
    { type: 'chauve-souris', x: 21650, apres: 'boite' },
  ],
  tailles: { 'chauve-souris': 58, rat: 70 },

  // ------------------------------------------------------------ le squelette parlant
  squelette: { x: 24880, taille: 285, regard: 1, voix: 'giant', distance: 365 },     // voix : giant (grave), knight (garde) ou principal (orgue), dans commun/voix.js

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

  // ------------------------------------------------------------ la légende, gravée sous la fresque (texte de Louenn)
  legende: [
    'Au commencement, s’ouvrit le Grand Livre des Légendes Oubliées, relié de cuir et poudré d’étoiles. Sur ses pages antiques se dessinait une contrée mystérieuse : le Coin Shammalow. Un endroit où était établie une fraternité improbable, un groupe connu sous un nom qui résonna dans les tavernes et les cœurs : Les Héros du Coin Shammalow, héros protecteurs du royaume de Tout Whippin’.',
    'Les Héros du Coin Shammalow n’étaient ni devins, ni élus, ni même particulièrement organisés. Ils étaient simplement unis par une force ancienne : l’amitié, arme la plus rare de l’Omnivers, plus solide qu’une épée et plus chaotique qu’un sort mal lancé.',
    'Romane, connue sous le nom sacré de la Déesse Romanus, errait entre le visible et l’invisible. Trop spirituelle pour les mortels ordinaires, elle conversait avec l’univers lui-même, parfois sans prévenir, parfois sans filtre.',
    'Cassie, d’humeur solaire et de volonté tranchante, s’éleva jusqu’au trône de Reine de Tout Whippin’. Bâtisseuse du Coin Shammalow, elle régna par la paix, le bonheur, l’autorité, et un regard capable de faire taire même les dieux mineurs.',
    'Louenn, co-fondatrice du Coin Shammalow, entra dans la légende lors d’une expédition scolaire en terres enneigées. Face à l’épreuve du ski et au jugement de toute une classe, son corps céda avant son courage. Ce jour-là, elle connut une humiliation totale… et transforma cet accident corporel en mythe fondateur. On la nomma dès lors la Transformatrice.',
    'Axel, seul homme de la confrérie, fut désigné Barde et guide officiel du royaume. Maître des imitations sacrées, il invoquait Gérard Deux Parts de Gâteau et l’esprit de Jim Carrey pour distraire les foules et survivre au chaos.',
    'Roxane, fascinée par les guerriers coréens à la beauté légendaire, opérait dans l’ombre. Espionne de Tout Whippin’, tueuse professionnelle quand il le fallait, elle frappait vite, proprement, et repartait sans laisser de trace… sauf dans les cœurs.',
    'Chloé, Grande Mage du Coin Shammalow, redoutait deux choses plus que tout : les ballons gonflés et les bananes écrasées. Sa magie était immense, mais ses limites, claires. Sauf exception très personnelle.',
    'Ensemble, ils furent les Héros du Coin Tout Whippin’. Unis par le chaos, soudés par le ridicule, immortalisés par l’amitié.',
  ],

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
      ['S', 'Alors je suis resté ici. J’ai simplement décidé de me laisser mourir dans le silence. Mais même la mort ne voulait pas de moi, il ne me reste qu’un corps sans os maintenant…', { las: 1 }],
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
