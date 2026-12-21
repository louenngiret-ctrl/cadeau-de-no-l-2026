/* =====================================================================
   NIVEAU 3.2 · LES CAILLOUX DU GOLEM · bloc de contenu
   Niveau 1 de Roromanus, dans la forêt de Brocèlyendeux. Tout ce qui
   peut changer est ici : textes, dialogues et choix, places des objets,
   cailloux, ennemis, réglages. Unités : pixels d'un écran 1920 × 1080 ;
   x = distance depuis le bord gauche du niveau.
   Le décor (couches, sol, lumière, petits décors) vient de
   commun/foret decor.js, partagé avec le niveau 3.3.
   ===================================================================== */
const CONTENU = Object.assign({}, FORET_DECOR, {
  id: '3.2', nom: 'Les cailloux du golem', version: 'v0.6',
  heroine: 'Roromanus',
  titre: { numero: 1, nom: 'Les cailloux du golem' },   // rouleau « Niveau 1 » à l'entrée

  // ------------------------------------------------------------ la carte (de gauche à droite)
  // v0.2 : carte allongée (environ 1 min 10 à pied d'un bout à l'autre), avec des passages calmes sans rien à ramasser
  monde: {
    x0: 0, x1: 24600,
    limiteGauche: 1650,     // au-delà : pensée, elle revient (grand arbre déraciné et ronces)
    limiteDroite: 23100,    // tant que la quête n'est pas finie : pensée, elle revient
    depart: 11900,          // Roromanus, allongée après sa chute
    golem: 12900,           // le golem, assis en panne
    reprise: 12000,         // si elle perd toutes ses étoiles, elle reprend ici
  },
  // passages calmes : rien à ramasser, et deux fois moins de décor posé au sol
  calmes: [[5000, 6100], [10550, 11500], [15500, 16000], [20600, 21500]],
  // relief : buttes douces (x = sommet, demi = demi-largeur, h = hauteur)
  reliefs: [
    { x: 7000, demi: 760, h: 105 },                // petite colline
    { x: 8700, demi: 330, h: 165, forme: 0.75 },   // butte du pont (gauche)
    { x: 9660, demi: 330, h: 165, forme: 0.75 },   // butte du pont (droite)
    { x: 18800, demi: 780, h: 120 },               // colline après la souche
  ],
  pont: { x0: 8700, x1: 9660, hauteur: 165, rondin: 'tronc couche 05' },   // rondin posé d'une butte à l'autre
  barriere: { x: 1150 },                           // grand arbre déraciné couché à gauche (fin du niveau de ce côté)
  amas: { x: 4500 },                               // amas de pierres
  chene: { x: 14900, creux: { dx: -30, haut: 330 } },   // le grand chêne ; son creux (artefact secondaire)
  baton: { x: 15260 },                             // le bâton, appuyé contre une racine du chêne, dans un rayon de lumière
  souche: { x: 16900, hauteur: 215, nom: 'souche 05' },   // à franchir d'un saut (comme la caisse du niveau de Cassie)
  racines: [{ x: 10250, nom: 'racine 01', hauteur: 70 }, { x: 13800, nom: 'racine 02', hauteur: 62 }, { x: 20500, nom: 'racine 01', hauteur: 60 }],
  caches: [{ x: 16120, nom: 'bois mort 02', hauteur: 120 }],   // petits décors devant un caillou à moitié caché
  panneau: { x: 23500 },                           // panneau en bois : la suite de l'aventure (rien d'écrit)

  // buissons qu'on peut fouiller (E) : contient 'bon' (caillou riche en minerai), 'mauvais' (caillou ordinaire) ou rien
  buissons: [
    { id: 'sangliers', x: 2300, nom: 'buisson 04', hauteur: 230, contient: 'bon' },
    { id: 'b2', x: 3050, nom: 'buisson baies 01', hauteur: 180, contient: 'bon' },
    { id: 'b3', x: 6250, nom: 'arbuste 04', hauteur: 230, contient: 'bon' },
    { id: 'b4', x: 7950, nom: 'arbuste 02', hauteur: 230, contient: null },
    { id: 'b5', x: 9020, nom: 'buisson 06', hauteur: 150, contient: 'bon' },     // sous le pont
    { id: 'b6', x: 9300, nom: 'buisson baies 03', hauteur: 140, contient: 'mauvais' },   // sous le pont
    { id: 'b7', x: 13350, nom: 'buisson 07', hauteur: 200, contient: 'bon' },
    { id: 'b8', x: 17600, nom: 'buisson baies 02', hauteur: 180, contient: 'bon' },
    { id: 'b9', x: 19500, nom: 'arbuste 03', hauteur: 260, contient: 'bon' },
    { id: 'b10', x: 21000, nom: 'buisson 05', hauteur: 150, contient: null },
  ],
  // cailloux posés : bon = riche en minerai (reflets violets) ; derriere = à moitié caché derrière un élément du décor
  // v0.2 : 13 posés au lieu de 20 (17 bons en tout avec les buissons, pour 15 demandés)
  cailloux: [
    { x: 3700, bon: true }, { x: 4380, bon: true, derriere: true }, { x: 4800, bon: false },
    { x: 7000, bon: true }, { x: 10250, bon: true, derriere: true }, { x: 11050, bon: true },
    { x: 13800, bon: true, derriere: true }, { x: 14250, bon: false }, { x: 16120, bon: true, derriere: true },
    { x: 16900, bon: true, surSouche: true }, { x: 18500, bon: true }, { x: 20050, bon: false }, { x: 22500, bon: true },
  ],
  quete: { requis: 15 },

  // ------------------------------------------------------------ animaux
  sangliers: { buisson: 'sangliers', distance: 660, vitesse: [410, 380], arret: 1400, duree: 7, tailles: [210, 135], sortie: [270, 150] },   // sortie : où chacun s'arrête en sortant du buisson (le grand devant, il protège le petit)
  loup: { x: 22200, zone: [21600, 22950], taille: 250, vie: 3, vitesse: 300, alerte: 650, portee: 230 },

  // ------------------------------------------------------------ jouabilité (les réglages du niveau 1 de Cassie)
  reglages: {
    taille: 320, vie: 5, invincible: 1.1,
    marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 },
    coyote: 0.1, tampon: 0.12,
    poing: { recharge: 0.2, portee: 135, degats: 1 },
    baton: { recharge: 0.3, portee: 230, degats: 1 },
    golem: { taille: 640 },
    onde: { rayon: 820, recharge: 2.2 },   // la boîte du Soleil (v0.4) : portée de l'onde, temps entre deux ondes
  },

  // ------------------------------------------------------------ sons enregistrés (v0.4) : musiques libres de TomMusic et ambiance de Willosuna (voir Sources et licences)
  // volume de 0 à 1 ; l'ambiance de forêt tourne tout le temps, la musique d'exploration est douce, « refuge » accompagne les dialogues avec le golem
  sons: {
    ambiance: { fichier: 'sons/amb foret.mp3', volume: 0.55 },
    exploration: { fichier: 'sons/exploration.mp3', volume: 0.22 },
    golem: { fichier: 'sons/refuge.mp3', volume: 0.3 },
  },

  // ------------------------------------------------------------ pensées de Roromanus (cadre en bas de l'écran, son visage qui parle)
  pensees: {
    monstre: 'Un monstre !',
    limiteGauche: 'Je ne peux pas aller là-bas, ça me forcerait à rebrousser chemin. Je ne dois pas m’éloigner du golem.',
    limiteDroite: 'Je continuerai sur cette route plus tard. En attendant, je dois rester à proximité du golem.',
    baton: 'Cool ! Un bâton ! Je vais pouvoir affronter les méchants loups avec !',
    sangliers: 'Ah ! Des sangliers !!!',
    sangliersPartis: 'Bien, j’ai bien fait de ne pas les attaquer. Je ne tue pas d’animaux sans défense !',
    sangliersFrappes: 'Ouste ! … Pardon, les sangliers, je ne voulais pas vous faire de mal.',            // ajouté par Claude
    loup: 'Un loup… Il ne m’a pas encore vue.',                                                             // ajouté par Claude
    creux: 'Quelque chose brille dans le creux du grand chêne… Un artefact !',                              // ajouté par Claude
    oubliCreux: 'Attends… Quelque chose brillait dans le creux du grand chêne. Je devrais aller voir avant de partir.',   // ajouté par Claude
    artefact: 'Un artefact de plus pour le Médaillon des Merveilles !',
  },
  messages: {
    buissonVide: 'Rien ici…', caillouBon: 'Caillou riche en minerai !', caillouMauvais: 'Un caillou…',
    quinze: '15 cailloux ! Retourne voir le golem.', perdu: 'Aïe… On reprend près du golem.',
    queteAcceptee: ['Quête acceptée', 'Trouver des cailloux pour le golem'],
    queteFinie: ['Quête terminée', 'Le golem a retrouvé son énergie'],
    baton: ['Nouveau : le bâton', 'A ou clic : frapper avec le bâton'],
    artefact: 'Artefact trouvé',
    boite: ['Nouveau : la boîte du Soleil', 'F : l’ouvrir et libérer son onde de soleil'],
  },
  artefacts: { principal: { nom: 'Principal n°1' }, secondaire: { nom: 'Secondaire n°1' } },

  // ------------------------------------------------------------ dialogues (textes de Louenn)
  // ['R' ou 'G', texte, options] : une bulle au-dessus de Roromanus (R) ou du golem (G) ; on continue avec E, Espace, Entrée ou un clic
  // { action: '…' } : un moment joué (elle se relève, il mange…) ; { choix: [[texte, suite], …] } ; { aller: 'suite' }
  // { noter: 'clé' } retient qu'on est passé par là ; { si: 'clé', alors: 'suite', sinon: 'suite' } choisit la suite
  // une réplique trop longue est coupée en deux bulles à la fin d'une phrase
  dialogues: {
    rencontre: [
      ['R', 'AAAAAAAAAH !!', { expression: 'peur' }],
      ['G', 'Hé ! Doucement ! Pas besoin de crier !'],
      { action: 'releve' },
      ['R', 'MAIS… C’EST QUOI ÇA ?!', { expression: 'peur' }],
      ['G', 'Ça ? Je suis un golem, voyons !'],
      ['R', 'Un golem ?!', { expression: 'surprise' }],
      ['G', 'Exactement ! Un golem cosmique, pour être précis.'],
      ['R', 'Cosmique ?!', { expression: 'surprise' }],
      ['G', 'Originaire de la planète PATATRAK, si tu veux tout savoir !'],
      ['R', 'Ah… Tu es un être extraterrestre, excuse-moi… Tu viens vraiment d’un autre univers ?', { expression: 'inquietude' }],
      ['G', 'Ha ha ! Tu as l’air d’avoir beaucoup de questions !'],
      { action: 'calme' },
      ['R', 'Bon… D’accord. Je vais essayer de ne pas paniquer. Je n’avais jamais vu de golem avant… Qu’est-ce que tu fais ici ?', { expression: 'doute' }],
      ['G', 'C’est une longue histoire, mais je peux peut-être te raconter ça autour d’un petit service…'],
      ['G', 'Mais avant tout, dis-moi, toi : qu’est-ce qui t’amène dans cette forêt ?'],
      { choix: [['« Je cherche des artefacts anciens. »', 'artefacts'], ['« Je suis simplement de passage. »', 'passage']] },
    ],
    artefacts: [
      ['R', 'Je suis à la recherche de plusieurs artefacts anciens.'],
      ['G', 'Des artefacts ? Tiens donc ! On dirait que nous avons un objectif commun !'],
      ['R', 'Comment ça ?', { expression: 'surprise' }],
      ['G', 'Mon équipe et moi en cherchons également depuis plusieurs jours.'],
      ['R', 'Ton équipe ?'],
      ['G', 'Bien sûr ! Nous sommes plusieurs golems cosmiques. Notre campement se trouve à quelques kilomètres d’ici.'],
      ['R', 'Et vous cherchez les mêmes artefacts que moi ? Vous aussi, vous cherchez à reconstruire le Médaillon des Merveilles ?', { expression: 'doute' }],
      ['G', 'Oui, c’est ça. Nous aussi, nous sommes en quête de vérité.'],
      { noter: 'medaillon' },   // il sait déjà qu'elle cherche le Médaillon (pour la suite du dialogue)
      { aller: 'probleme' },
    ],
    passage: [
      ['R', 'Je suis simplement de passage. Je cherche à continuer mon chemin.'],
      ['G', 'Dans ce cas, tu es tombée sur un drôle de compagnon de route !'],
      ['R', 'C’est le moins qu’on puisse dire…', { expression: 'doute' }],
      ['G', 'Figure-toi que je suis moi-même en pleine recherche d’artefacts !'],
      ['R', 'Ah bon ?', { expression: 'surprise' }],
      ['G', 'Mon équipe et moi en cherchons depuis plusieurs jours. Notre campement est installé à quelques kilomètres d’ici.'],
      { aller: 'probleme' },
    ],
    probleme: [
      ['G', 'Malheureusement, je me retrouve dans une situation un peu… embarrassante.'],
      ['R', 'Qu’est-ce qui t’arrive ?'],
      ['G', 'Je suis tombé en panne d’énergie en m’éloignant de mon équipe.'],
      ['R', 'Une panne d’énergie ?', { expression: 'surprise' }],
      ['G', 'Eh oui ! Nous autres, les golems cosmiques, avons besoin de manger de la pierre pour fonctionner.'],
      ['R', 'Attends… Tu manges vraiment des cailloux ?', { expression: 'surprise' }],
      ['G', 'Absolument ! C’est notre principale source d’énergie.'],
      ['R', 'Je ne m’attendais pas à entendre ça aujourd’hui…', { expression: 'doute' }],
      ['G', 'Malheureusement, j’ai épuisé toutes mes réserves. Sans nouvelles pierres, impossible pour moi de remarcher et de rejoindre mon équipe.'],
      { choix: [['« Et tu ne peux pas en trouver toi-même ? »', 'brancheA'], ['« Tu es donc complètement bloqué ici ? »', 'brancheB']] },
    ],
    brancheA: [
      ['R', 'Et tu ne peux pas en trouver toi-même ?'],
      ['G', 'J’aimerais bien ! Mais sans énergie, je ne peux même plus faire un pas.'],
      ['R', 'Effectivement, ça complique les choses…', { expression: 'doute' }],
      { aller: 'proposition' },
    ],
    brancheB: [
      ['R', 'Tu es donc complètement bloqué ici ?'],
      ['G', 'C’est exactement ça ! Je suis coincé et mon équipe doit commencer à se demander où je suis passé.'],
      ['R', 'Il va falloir trouver une solution.'],
      { aller: 'proposition' },
    ],
    proposition: [
      ['G', 'Justement ! Tu pourrais peut-être me donner un coup de main ?'],
      ['R', 'Qu’est-ce que tu voudrais que je fasse ?'],
      ['G', 'Il me faudrait plusieurs cailloux. Il doit y en avoir un peu partout dans cette forêt.'],
      ['R', 'Tu voudrais que je parte ramasser des pierres pour toi ?', { expression: 'doute' }],
      ['G', 'Oui, s’il te plaît !'],
      { choix: [['« Et qu’est-ce que j’y gagne ? »', 'gagne'], ['« Pourquoi je t’aiderais ? »', 'pourquoi']] },
    ],
    gagne: [
      ['R', 'Et qu’est-ce que j’y gagne ?', { expression: 'malice' }],
      ['G', 'Ha ha ! Tu as le sens des affaires, toi !'],
      { aller: 'marche' },
    ],
    pourquoi: [
      ['R', 'Pourquoi je t’aiderais ?', { expression: 'doute' }],
      ['G', 'Parce que je pourrais te proposer quelque chose en échange !'],
      { aller: 'marche' },
    ],
    marche: [
      ['G', 'J’ai justement un artefact en ma possession. Je pourrais te le donner en échange de ton aide.'],
      ['R', 'Un artefact ?!', { expression: 'joie' }],
      ['G', 'Oui, je l’ai trouvé pendant mes recherches.'],
      { si: 'medaillon', alors: 'marcheA', sinon: 'marcheB' },
    ],
    // v0.2 (ajusté par Claude) : le golem connaît le Médaillon des Merveilles, son équipe le cherche aussi
    marcheA: [   // elle lui a déjà dit qu'elle cherche le Médaillon
      ['R', 'Ça pourrait m’être très utile pour reconstituer le Médaillon des Merveilles ! Mais… vous n’en avez pas besoin, vous aussi ?', { expression: 'doute' }],
      ['G', 'Peu importe qui le reconstituera, pourvu qu’il le soit ! Et puis, tu me rendrais un sacré service.'],
      { aller: 'marcheFin' },
    ],
    marcheB: [   // elle a dit qu'elle était « simplement de passage »
      ['R', 'Bon… je l’avoue : je ne suis pas vraiment de passage. Je cherche des artefacts pour reconstituer le Médaillon des Merveilles !', { expression: 'malice' }],
      ['G', 'Ha ha ! Le Médaillon des Merveilles ! Mon équipe et moi en cherchons les morceaux, nous aussi !'],
      ['R', 'Vous aussi ?! Alors… tu ne préfères pas garder ton artefact ?', { expression: 'surprise' }],
      ['G', 'Peu importe qui le reconstituera, pourvu qu’il le soit ! Et puis, tu me rendrais un sacré service.'],
      { aller: 'marcheFin' },
    ],
    marcheFin: [
      ['R', 'Je dois retrouver plusieurs artefacts pour le reconstituer.'],
      ['G', 'Dans ce cas, notre rencontre tombe plutôt bien !'],
      ['G', 'Alors, qu’en dis-tu ? Tu veux bien m’aider ?'],
      { choix: [['« Oui, je vais t’aider. »', 'accepte'], ['« Oui… même si tu me fais un peu peur. »', 'accepte'], ['« Oui, je n’ai pas vraiment le choix. »', 'accepte'], ['« Oui, et puis zut ! »', 'accepte']] },
    ],
    accepte: [
      ['R', 'Bon, d’accord ! Je vais te trouver tes cailloux.', { expression: 'sourire' }],
      ['G', 'Formidable ! Tu me rends un immense service !'],
      ['R', 'Mais tu as intérêt à tenir ta promesse pour l’artefact !', { expression: 'malice' }],
      ['G', 'Tu as ma parole, petite aventurière !'],
      ['G', 'Mais attention : seuls les cailloux riches en minerai me nourrissent. Ils ont des reflets violets !'],   // ajouté par Claude (pour que la règle des bons et des mauvais cailloux soit juste)
      ['G', 'Les cailloux ordinaires, je ne peux pas les digérer.'],
      ['R', 'Bon… Voyons voir où je peux trouver tout ça.'],
      { action: 'queteAcceptee' },
    ],
    // pendant la quête, quand on revient le voir (les {n} sont remplacés par le jeu)
    encore: [['G', 'Il me faut encore {n} cailloux riches en minerai. Ils ont des reflets violets : cherche bien, même dans les buissons !']],
    livraison: [['R', 'Tiens, voilà des cailloux !'], { action: 'mange' }],
    mauvais1: [['G', 'Pouah ! Celui-là est un caillou ordinaire : pas une miette de minerai dedans !']],
    mauvaisN: [['G', 'Pouah ! Il y a {m} cailloux ordinaires là-dedans : pas une miette de minerai !']],
    partiel: [['G', 'Mmmh, croustillant ! Encore {n} cailloux riches en minerai et je pourrai me relever.']],
    // retour après la collecte
    retour: [
      ['R', 'Hé ! J’ai trouvé tous les cailloux !', { expression: 'joie' }],
      ['G', 'Par les étoiles de PATATRAK ! Tu as réussi !'],
      ['R', 'Tiens, voilà tes pierres.', { expression: 'sourire' }],
      { action: 'mange' },
      ['G', 'Mmmh… Voilà qui fait du bien !'],
      { action: 'reveil' },
      ['G', 'Ça y est ! Je peux enfin bouger !'],
      ['R', 'Eh ben ! Tu as l’air d’aller beaucoup mieux !', { expression: 'joie' }],
      ['G', 'Je me sens comme neuf ! Je vais enfin pouvoir rejoindre mon équipe.'],
      ['R', 'Et mon artefact, alors ?', { expression: 'malice' }],
      ['G', 'Ha ha ! Je n’ai pas oublié notre marché.'],
      { action: 'donne' },   // v0.4 : l'artefact est la boîte du Soleil, jumelle de la boîte de la Lune de Cacasouille
      ['G', 'Tiens, prends-la : c’est la boîte du Soleil. J’espère qu’elle te sera utile dans tes recherches.'],
      ['R', 'La boîte du Soleil… Merci ! Un artefact de plus pour le Médaillon des Merveilles !', { expression: 'joie' }],
      ['G', 'Et maintenant, où comptes-tu aller ?'],
      ['R', 'Je dois continuer mes recherches. Il me manque encore plusieurs artefacts.'],
      { action: 'pointe' },
      ['G', 'Dans ce cas, tu devrais continuer vers la droite. La forêt s’étend encore un peu plus loin.'],
      // v0.4 (demande de Louenn, répliques écrites par Claude, à valider) : la piste de la femme et de la statue, sans en dire plus
      ['G', 'Malheureusement, je ne suis pas allé assez loin moi-même pour t’en dire beaucoup plus.'],
      ['G', 'Mais d’autres chercheurs d’artefacts m’ont parlé d’une piste : une ancienne voie, associée à une femme.'],
      ['R', 'Une femme ?', { expression: 'surprise' }],
      ['G', 'Et d’une statue, très ancienne et bien mystérieuse. Je n’en sais pas davantage.'],
      ['R', 'Une ancienne voie… et une statue. Je vais suivre ce chemin, alors !', { expression: 'sourire' }],
      ['G', 'Bonne chance dans tes aventures, petite aventurière !'],   // v0.2 : il ne connaît pas son prénom
      ['R', 'Bonne chance à toi aussi ! Et retrouve bien ton équipe !', { expression: 'joie' }],
      { action: 'depart' },
    ],
  },
});
