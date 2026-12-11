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
  id: '3.2', nom: 'Les cailloux du golem', version: 'v0.1',
  heroine: 'Roromanus',
  titre: { numero: 1, nom: 'Les cailloux du golem' },   // rouleau « Niveau 1 » à l'entrée

  // ------------------------------------------------------------ la carte (de gauche à droite)
  monde: {
    x0: 0, x1: 16200,
    limiteGauche: 1150,     // au-delà : pensée, elle revient (tronc géant couché et ronces)
    limiteDroite: 15050,    // tant que la quête n'est pas finie : pensée, elle revient
    depart: 7020,           // Roromanus, allongée après sa chute
    golem: 8000,            // le golem, assis en panne
    reprise: 7100,          // si elle perd toutes ses étoiles, elle reprend ici
  },
  // relief : buttes douces (x = sommet, demi = demi-largeur, h = hauteur)
  reliefs: [
    { x: 3750, demi: 760, h: 105 },                // petite colline
    { x: 5020, demi: 330, h: 165, forme: 0.75 },   // butte du pont (gauche)
    { x: 5980, demi: 330, h: 165, forme: 0.75 },   // butte du pont (droite)
    { x: 11650, demi: 780, h: 120 },               // colline après la souche
  ],
  pont: { x0: 5020, x1: 5980, hauteur: 165, rondin: 'tronc couche 05' },   // rondin posé d'une butte à l'autre
  barriere: { x: 700 },                            // tronc géant couché à gauche (fin du niveau de ce côté)
  amas: { x: 2950 },                               // amas de pierres
  chene: { x: 9150, creux: { dx: -30, haut: 330 } },   // le grand chêne ; son creux (artefact secondaire)
  baton: { x: 9480 },                              // le bâton, au pied du chêne
  souche: { x: 10380, hauteur: 215, nom: 'souche 05' },   // à franchir d'un saut (comme la caisse du niveau de Cassie)
  racines: [{ x: 6550, nom: 'racine 01', hauteur: 70 }, { x: 8600, nom: 'racine 02', hauteur: 62 }, { x: 12900, nom: 'racine 01', hauteur: 60 }],
  panneau: { x: 15450 },                           // panneau en bois : la suite de l'aventure (rien d'écrit)

  // buissons qu'on peut fouiller (E) : contient 'bon' (caillou riche en minerai), 'mauvais' (caillou ordinaire) ou rien
  buissons: [
    { id: 'sangliers', x: 1650, nom: 'buisson 04', hauteur: 230, contient: 'bon' },
    { id: 'b2', x: 2350, nom: 'buisson baies 01', hauteur: 180, contient: 'bon' },
    { id: 'b3', x: 4300, nom: 'arbuste 02', hauteur: 230, contient: null },
    { id: 'b4', x: 5380, nom: 'buisson 06', hauteur: 150, contient: 'bon' },     // sous le pont
    { id: 'b5', x: 5640, nom: 'buisson baies 03', hauteur: 140, contient: 'mauvais' },   // sous le pont
    { id: 'b6', x: 8250, nom: 'buisson 07', hauteur: 200, contient: 'bon' },
    { id: 'b7', x: 10900, nom: 'buisson baies 02', hauteur: 180, contient: 'bon' },
    { id: 'b8', x: 12450, nom: 'arbuste 03', hauteur: 260, contient: 'bon' },
    { id: 'b9', x: 13050, nom: 'buisson 05', hauteur: 150, contient: null },
  ],
  // cailloux posés : bon = riche en minerai (reflets violets) ; derriere = à moitié caché derrière un élément du décor
  cailloux: [
    { x: 1300, bon: true }, { x: 1980, bon: false }, { x: 2760, bon: true, derriere: true }, { x: 2900, bon: true, derriere: true }, { x: 3120, bon: false },
    { x: 3600, bon: true }, { x: 4050, bon: false }, { x: 4650, bon: true }, { x: 5500, bon: true },
    { x: 6250, bon: false }, { x: 6900, bon: true }, { x: 8550, bon: true, derriere: true },
    { x: 9700, bon: false }, { x: 10380, bon: true, surSouche: true }, { x: 11300, bon: true }, { x: 11900, bon: false },
    { x: 12150, bon: true }, { x: 13600, bon: true }, { x: 14300, bon: false }, { x: 14650, bon: true },
  ],
  quete: { requis: 15 },

  // ------------------------------------------------------------ animaux
  sangliers: { buisson: 'sangliers', distance: 520, vitesse: [430, 395], arret: 1350, duree: 7, tailles: [210, 135] },
  loup: { x: 14150, zone: [13400, 14800], taille: 250, vie: 3, vitesse: 300, alerte: 650, portee: 230 },

  // ------------------------------------------------------------ jouabilité (les réglages du niveau 1 de Cassie)
  reglages: {
    taille: 320, vie: 5, invincible: 1.1,
    marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 },
    coyote: 0.1, tampon: 0.12,
    poing: { recharge: 0.2, portee: 135, degats: 1 },
    baton: { recharge: 0.3, portee: 230, degats: 1 },
    golem: { taille: 640 },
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
  },
  artefacts: { principal: { nom: 'Principal n°1' }, secondaire: { nom: 'Secondaire n°1' } },

  // ------------------------------------------------------------ dialogues (textes de Louenn)
  // ['R' ou 'G', texte, options] : une bulle au-dessus de Roromanus (R) ou du golem (G) ; on continue avec E, Espace, Entrée ou un clic
  // { action: '…' } : un moment joué (elle se relève, il mange…) ; { choix: [[texte, suite], …] } ; { aller: 'suite' }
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
      ['R', 'Ça pourrait m’être très utile pour reconstituer le Médaillon des Merveilles !', { expression: 'joie' }],
      ['G', 'Le Médaillon des Merveilles ? Voilà un nom intéressant !'],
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
      ['G', 'Mais attention : il me faut des cailloux riches en minerai, ceux qui ont des reflets violets. Les cailloux ordinaires, je ne peux pas les digérer !'],   // ajouté par Claude (pour que la règle des bons et des mauvais cailloux soit juste)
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
      { action: 'donne' },
      ['G', 'Tiens, prends-le. J’espère qu’il te sera utile dans tes recherches.'],
      ['R', 'Merci ! Un artefact de plus pour le Médaillon des Merveilles !', { expression: 'joie' }],
      ['G', 'Et maintenant, où comptes-tu aller ?'],
      ['R', 'Je dois continuer mes recherches. Il me manque encore plusieurs artefacts.'],
      { action: 'pointe' },
      ['G', 'Dans ce cas, tu devrais continuer vers la droite. La forêt s’étend encore un peu plus loin.'],
      ['R', 'Je vais suivre ce chemin alors !', { expression: 'sourire' }],
      ['G', 'Bonne chance dans tes aventures, Roromanus !'],
      ['R', 'Bonne chance à toi aussi ! Et retrouve bien ton équipe !', { expression: 'joie' }],
      { action: 'depart' },
    ],
  },
});
