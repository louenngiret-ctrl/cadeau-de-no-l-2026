/* =====================================================================
   NIVEAU 4.4 · LE MÉDAILLON DES MERVEILLES · tout ce que Louenn peut changer
   Les répliques viennent mot pour mot de son scénario ; celles du farfadet suivent
   sa voix enregistrée (« voix du farfadet.js »). « // + » = ajouté par Claude, à valider.
   Qui parle : C Cacasouille, R Roromanus, D les deux, F farfadet, N Nomène, G les golems,
   A Arwenou, V Violetta, H1 et H2 habitants. Options : voix (enregistrement), expression, geste, plan, dur (durée).
   ===================================================================== */
'use strict';
const CONTENU = {
  titre: { numero: '4.4', nom: 'Le médaillon des merveilles' },   // le logo de Louenn : assets/Le monde des souvenirs/titre.webp

  reglages: {
    vie: 5, invincible: 1.8, vitesse: 4.0, sprint: 7.2, souris: 0.0023,
    esquive: { duree: 0.36, vitesse: 11, recharge: 0.55, invincible: 0.34 }, saut: { hauteur: 1.55, duree: 0.74 },
    lame: { portee: 1.75, force: [4.5, 4.5, 8.5], degats: [2, 2, 4] },
    onde: { rayon: 7.5, recharge: 6.5, force: 13, degats: 3 }, caillou: { vitesse: 30, recharge: 0.32, force: 5, degats: 2 },
    miroir: { degats: 5, portee: 34 },
    camera: { distance: 4.1, hauteur: 1.60 },
    relais: 180,            // changement automatique d'héroïne, en secondes
    habitant: { pv: 5, vitesse: 1.9, annonce: 0.85, recharge: [2.2, 3.8], ensemble: 1 },
    chevalier: { pv: 9, vitesse: 2.1, annonce: 0.78, charge: 8.6, recharge: [1.8, 3.4], ensemble: 1 },
    boss: { pv: 150 },
    sons: { musique: 0.5, voix: 1.0, farfadet: 1.0, effets: 0.85 },
    generique: { intro: 6, duree: 76.5 },
    visions: [],            // ce que vivent les habitants quand la lumière touche la planète : [nom de l'image, secondes], à remplir avec les images de Louenn
  },

  messages: {
    commandes: 'Tab : changer d’héroïne',                                   // +
    butTraversee: 'Suis Pearl : trouve où reconstituer le médaillon',       // +
    butMelee: 'Traverse la horde jusqu’au temple !',                         // +
    butBoss: 'Attends qu’elles frappent, puis contre-attaque',               // +
    butMarches: 'Monte jusqu’au sommet',                                     // +
    relais: 'Changement d’héroïne',                                         // +
    miroirSoleil: 'Le miroir du Soleil ouvre la garde de Sandrina',          // +
    miroirLune: 'Le miroir de la Lune ouvre la garde de Fredo',              // +
    fusion: 'Rejoins la lumière du temple',                                  // +
    reprise: 'On reprend ici',                                               // +
    souris: 'Clique dans l’image pour tourner la caméra',                    // +
    bossLame: 'Écarte-toi de la ligne rouge !',                                // +
    bossFrappe: 'Son arme est coincée : frappe-la !',                       // +
    bossOnde: 'Espace : saute par-dessus l’onde !',                          // +
    bossCercles: 'Sors des cercles dorés !',                                 // +
    pearl: 'Pearl te redonne des forces',                                    // +
    passer: 'M deux fois : passer ce combat',                                  // +
    sandrina: ['Sandrina', 'ancienne reine de Tout Whippin'],
    fredo: ['Fredo', 'ancienne déesse de Bonne et Table'],
  },

  dialogues: {
    degoutees: [['D', 'C’est pas très beau ici.', { expression: 'colere' }]],
    ah: [['D', 'Ah ?', { expression: 'surprise' }]],
    noms1: [['R', 'Cacasouille !!!', { expression: 'joie' }]],
    noms2: [['C', 'Roromanus !!!', { expression: 'joie' }]],
    aie: [['D', 'Aïe !', { expression: 'tristesse' }]],
    retrouvailles: [
      ['C', 'Alors tu as réussi, toi aussi ! Tu as tous les artefacts !', { expression: 'joie', plan: 'C1' }],
      ['R', 'Oui, mais toi aussi, c’est fou !', { expression: 'joie', plan: 'R1' }],
      ['C', 'Super ! On a tous les artefacts qu’il nous faut pour reconstituer le médaillon des merveilles. Je pense même qu’on en a plus qu’il n’en faut !', { expression: 'sourire', plan: 'C2', geste: 'fiere' }],
      ['R', 'Dans ce cas, ne perdons pas de temps ! Allons reconstituer le médaillon !', { expression: 'fierte', plan: 'R2' }],
      ['C', 'Oui ! Mais… mais comment ?', { expression: 'doute', plan: 'C1', geste: 'doute' }],
      ['R', 'Euh… bah, je sais pas trop. La légende s’arrêtait là, je crois. Ils disaient pas ce qu’il se passait après avoir franchi le portail…', { expression: 'doute', plan: 'R1', geste: 'doute' }],
      ['C', 'Écoute, avançons dans ce monde, on trouvera bien un endroit spécifique pour reconstruire le médaillon.', { expression: 'neutre', plan: 'deux', geste: 'montre' }],
      ['R', 'Oui, tu as raison, avançons !', { expression: 'sourire', plan: 'R2' }],
    ],
    chat: [['R', 'Ah tiens, tu as un chat.', { expression: 'surprise', plan: 'chat' }], ['C', 'Oui, je l’ai trouvé sur la route.', { expression: 'sourire', plan: 'chat2' }]],
    pret: [['C', 'Je te prête mon lance-pierre quand tu veux !', { expression: 'sourire' }]],
    // pendant le jeu, sans rien arrêter
    oublies: [['R', 'On dirait que tout ce qu’on a oublié a fini ici.', { expression: 'tristesse' }], ['C', 'Alors il y a peut-être mes clés.', { expression: 'neutre' }]],   // +
    fantomes: [['R', 'Des gens ?! Hé ! On vient en paix !', { expression: 'surprise' }], ['C', 'Ce sont des souvenirs. Je crois qu’ils ne nous voient pas vraiment.', { expression: 'doute' }]],   // +
    gardes: [['C', 'Des chevaliers de Tout Whippin… Ils gardent quelque chose.', { expression: 'doute' }]],                              // +
    marchesHautes: [['R', 'Qui a eu l’idée de mettre autant de marches ?', { expression: 'fatigue' }], ['C', 'Une déesse. Elle, elle volait.', { expression: 'fatigue' }]],   // +
    temple: [['C', 'Tiens, tu vois ce temple là-bas ?', { geste: 'montre', plan: 'T1' }], ['R', 'Tu penses qu’on devrait y aller ?', { expression: 'doute', geste: 'doute', plan: 'T2' }], ['C', 'Je sais pas trop.', { expression: 'doute', plan: 'T3' }]],
    farfadet1: [['F', null, { voix: 'intervenir', plan: 'F1' }], ['F', null, { voix: 'reunir', plan: 'F2' }]],
    merci: [['R', 'Ah… euh… merci ?', { expression: 'doute', plan: 'M1' }]],
    gaffe: [['F', null, { voix: 'gaffe', plan: 'F3' }]],
    horde: [['F', null, { voix: 'horde', plan: 'F4' }]],
    puissantes: [['D', 'Mais on n’est pas assez puissantes pour les battre !', { expression: 'peur', plan: 'P1' }]],
    coupDeMain: [['F', null, { voix: 'coup de main', plan: 'F5' }]],
    nomene: [['N', 'Whaaa, mais qu’est-ce que je fais là ?', { plan: 'N1' }],
      ['R', 'Nomène !', { expression: 'joie', plan: 'N2' }],                                                                        // +
      ['N', 'Partenaire ?! Quand je t’ai dit « à une prochaine fois », je pensais pas à la fin du monde !', { plan: 'N3' }]],            // +
    golems: [['G', '… Dans quel pétrin on s’est encore retrouvés ?', { plan: 'G1' }],
      ['R', 'Les golems cosmiques !', { expression: 'joie', plan: 'G2' }],                                                         // +
      ['G', 'Oh ! Les gars, c’est la petite aux cailloux !', { plan: 'G3' }]],                                                     // +
    arwenou: [['A', 'Tiens… serais-je morte ?', { plan: 'W1' }],
      ['R', 'Non, Arwenou. Vous êtes dans nos souvenirs.', { expression: 'sourire', plan: 'W2' }],                                  // +
      ['A', 'Mon nom… Tu t’en es souvenue.', { plan: 'W3' }]],                                                                     // +
    amis: [
      ['R', 'Mes amis ! Comment c’est possible que vous soyez là ?! Contente de vous revoir, je pensais pas vous voir de sitôt, d’ailleurs. On a besoin de votre aide ! Nous avons tous les artefacts, nous devons reconstituer le médaillon… mais… mais…', { expression: 'joie', plan: 'A1', geste: 'demande' }],
      ['R', 'On est encerclées !', { expression: 'peur', geste: 'montre', plan: 'A2' }],
    ],
    violetta1: [['V', 'Alors mon heure n’a pas encore sonné…', { plan: 'V1' }]],
    violetta2: [
      ['C', 'Violetta ?!', { expression: 'surprise', plan: 'V2' }],
      ['C', 'Mais… je vous ai vue vous éteindre…', { expression: 'tristesse', plan: 'V2' }],                                          // +
      ['V', 'Moi aussi.', { plan: 'V3' }],                                                                                        // +
    ],
    violetta3: [['V', 'Hmm. Derrière moi, Votre Majesté. Je vais les massacrer.', { plan: 'V6' }]],
    violetta4: [
      ['C', 'Mais… je ne suis pas votre majesté, je…', { expression: 'doute', geste: 'timide', plan: 'V7' }],
      ['R', 'Elle t’a appelée comment, là ?', { expression: 'surprise', plan: 'V8' }],                                             // +
    ],
    auSuivant: [['V', 'Au suivant.', { plan: 'S9' }]],                                                                            // +
    assaut: [['G', 'À l’attaque !'], ['A', 'Continuez vers votre destination ! On les retient !'], ['N', 'On compte sur vous !'], ['G', 'Allez les gars, du nerf !']],
    route1: [['R', 'Tu crois qu’ils vont s’en sortir ?', { expression: 'tristesse', plan: 'Y1' }], ['C', 'Avec Violetta ? C’est les autres que je plains.', { expression: 'sourire', plan: 'Y1' }]],   // +
    route2: [['C', '« Votre Majesté »… Pourquoi elle m’a appelée comme ça ?', { expression: 'doute' }], ['R', 'T’as peut-être une tête de reine.', { expression: 'sourire' }]],   // +
    route3: [['R', 'C’est bizarre. Plus on approche, plus j’ai l’impression d’être déjà venue.', { expression: 'doute' }], ['C', 'Moi aussi.', { expression: 'neutre' }]],   // +
    geantes: [['D', 'Waaaah !', { expression: 'peur', plan: 'B1' }], ['D', 'Je crois qu’on doit les affronter pour passer.', { expression: 'doute', plan: 'B2' }], ['R', 'Pfiou, j’en ai marre de me battre.', { expression: 'fatigue', plan: 'B3' }]],   // texte de Louenn (30 déc.)
    tiens: [['F', null, { voix: 'tiens', plan: 'E1' }], ['C', 'Mais qui êtes-vous ?!', { expression: 'surprise', plan: 'E2' }], ['F', null, { voix: 'presente', plan: 'E3' }], ['F', null, { voix: 'divinite', plan: 'E4' }], ['F', null, { voix: 'ami', plan: 'E3' }], ['F', null, { voix: 'narrateur', plan: 'E5' }]],
    epreuve: [['F', null, { voix: 'pimenter', plan: 'E3' }], ['D', 'En quoi elle consiste, votre ultime épreuve ?', { expression: 'doute', plan: 'E2' }], ['F', null, { voix: 'il s agit', plan: 'E6' }]],
    questionsPour: [['F', null, { voix: 'questions pour', geant: true }]],
    plateau1: [['F', null, { voix: 'bienvenue', plan: 'Q1' }], ['F', null, { voix: 'emission', plan: 'Q2' }], ['F', null, { voix: 'regles', plan: 'Q1' }]],
    plateau2: [['C', 'Roromanus, c’est quoi ce délire ?', { expression: 'doute', plan: 'Q3' }], ['R', 'Quoi, un seul whippain ? Mais c’est de l’arnaque !', { expression: 'colere', plan: 'Q3' }], ['C', '…', { expression: 'fatigue', plan: 'Q4' }]],
    plateau3: [['F', null, { voix: 'candidats', plan: 'Q5' }], ['F', null, { voix: 'ma gauche', plan: 'Q2' }]],
    plateau4: [['F', null, { voix: 'adversaires', plan: 'Q6' }], ['F', null, { voix: 'duel', plan: 'Q7' }]],
    whippain: [['C', 'Un whippain. Tout ça pour un seul whippain…', { expression: 'doute' }], ['R', 'On fait moitié-moitié ?', { expression: 'sourire', geste: 'joie' }]],   // +
    reussi: [['C', 'Nous avons réussi, Roromanus.', { expression: 'sourire', plan: 'D1' }], ['R', 'Oui, enfin !', { expression: 'joie', plan: 'D2' }]],
    habitants: [['H1', 'Qu’est-ce que… qu’est-ce que c’était ?', { plan: 'H1' }], ['H2', 'C’est quoi, ces… souvenirs ?', { plan: 'H2' }]],
    drakulah: [['K', 'C’est… souvenirs…']],                                                                                       // texte de Louenn (30 déc.)
    pouvoir: [['C', 'Le pouvoir du médaillon s’est répandu sur le royaume ! Ça y est !', { expression: 'joie' }]],                  // texte de Louenn (30 déc.)
    memoire: [['C', 'Je me rappelle de tout à présent : les héros, leurs sacrifices, le monde d’avant. Tout devient logique maintenant.', { expression: 'tristesse', plan: 'S1', geste: 'timide' }], ['R', 'Ils se sont sacrifiés pour nous, pour nous tous.', { geste: 'coeur', expression: 'tristesse', plan: 'S2' }]],
    ancetres: [
      ['C', 'Ce sont nos…', { geste: 'timide', expression: 'surprise', plan: 'S3' }],
      ['R', 'Nos ancêtres.', { geste: 'coeur', expression: 'sourire', plan: 'S4' }],
      ['C', 'En réalité, nous avons un lien de sang avec certains d’entre eux.', { geste: 'timide', expression: 'neutre', plan: 'S3' }],
      ['R', 'Je connais leurs prénoms à tous désormais :', { geste: 'coeur', expression: 'sourire', plan: 'S4' }],
    ],
    noms: [   // la même phrase, coupée héros par héros : chacun a son plan
      ['R', 'Roxane l’espionne,'], ['R', 'Axel le barde,'], ['R', 'Chloé la mage,'], ['R', 'Lait-A la guerrière,'], ['R', 'Louenn la chevalière,'], ['R', 'et Romanus la déesse.', { expression: 'sourire' }], ['C', 'Et Cassie la reine.', { expression: 'sourire' }],
    ],
    unis: [
      ['R', 'Tous unis par l’arme…', { geste: 'coeur', expression: 'neutre', plan: 'S5' }],
      ['C', '… la plus puissante de l’omnivers.', { geste: 'timide', expression: 'neutre', plan: 'S5' }],
      ['D', 'L’amitié.', { geste: 'coeur', expression: 'sourire', plan: 'S6' }],
    ],
    departs: [                                                                                                                    // + (les quatre)
      ['N', 'À une prochaine fois… partenaire.', { plan: 'Z1' }], ['G', 'Allez, les gars. On rentre sur PATATRAK.', { plan: 'Z2' }],
      ['A', 'Cette fois, c’est moi qui choisis de partir.', { plan: 'Z3' }], ['V', 'Ma reine… je peux m’éteindre sans crainte.', { plan: 'Z4' }]],
    adieux: [['C', 'Adieu, Pearl.', { geste: 'timide', expression: 'tristesse', plan: 'X1' }], ['R', 'Adieu, vous tous.', { geste: 'coeur', expression: 'tristesse', plan: 'X2' }], ['C', 'Adieu, héros.', { geste: 'timide', expression: 'tristesse', plan: 'X3' }]],
  },

  /* Le quiz : q = question affichée, bonne = la bonne réponse, pieges = mauvaises réponses : deux vrais pièges, puis une blague (demande de Louenn, 30 déc., 22 h 36).
     L'année de naissance n'apparaît pas : le dépôt est public. */
  quiz: [
    { voix: 'q1', q: 'Quel est mon deuxième prénom ?', bonne: 'Léon', pieges: ['Louis', 'Gabriel', 'Jean-Farfadet'] },                                                      // + pièges
    { voix: 'q2', q: 'Quelle est ma date d’anniversaire ?', bonne: 'Le 12 janvier', pieges: ['Le 21 janvier', 'Le 12 février', 'Le 25 décembre (un seul cadeau, l’arnaque)'] },   // + pièges
    { voix: 'q3', q: 'Quel est mon plus grand rêve ?', bonne: 'Être riche, comme tout le monde', pieges: ['Être célèbre', 'Faire le tour du monde', 'Devenir grand, en centimètres'] },   // + pièges
    { voix: 'q4', q: 'Quelle est ma plus grande phobie ?', bonne: 'Les asticots', pieges: ['Les araignées', 'Les serpents', 'Les escaliers de temple'] },                     // + pièges
    { voix: 'q5', q: 'Quelle est ma couleur préférée ?', bonne: 'Le violet', pieges: ['Le rouge', 'Le noir', 'Le transparent'] },                                           // pièges : exemple de Louenn ; + la blague
    { voix: 'q6', q: 'Quel est mon plat préféré ?', bonne: 'Les tacos, à la française', pieges: ['Les sushis', 'La raclette', 'Le whippain grillé'] },                        // + pièges
    { voix: 'q7', q: 'Qu’est-ce que je déteste le plus dans la vie ?', bonne: 'Le RN', pieges: ['L’hypocrisie', 'Le mensonge', 'Les rideaux qui se coincent'] },              // + pièges
    { voix: 'q8', q: 'Quelle est mon obsession du moment ?', bonne: 'Le cinéma', pieges: ['La photographie', 'Les jeux vidéo', 'Les vidéos de chats fantômes'] },             // + pièges
    { voix: 'q9', q: 'Quel est mon métier de rêve ?', bonne: 'Réalisatrice', pieges: ['Actrice', 'Scénariste', 'Dresseuse de golems'] },                                    // + pièges
    { voix: 'q10', q: 'Quelle est ma destination de rêve ?', bonne: 'Le Japon', pieges: ['La Corée du Sud', 'L’Islande', 'Chad City, pour le charme des sous-sols'] },        // + pièges
  ],
  chrono: ['30 secondes au chrono. Si vous traînez, eux répondent !', '{qui} a buzzé !'],                                                                                 // +
  gain: 'Un whippain !',                                                                                                                                                // +
  scores: ['Roromanus et Cacasouille', 'Émilien et Nhal’Zorath'],

  /* Les héros, dans l'ordre où Roromanus les nomme : prénom et métier */
  heros: [['Roxane', 'l’espionne'], ['Axel', 'le barde'], ['Chloé', 'la mage'], ['Lait-A', 'la guerrière'], ['Louenn', 'la chevalière'], ['Romanus', 'la déesse'], ['Cassie', 'la reine']],

  /* Le générique : neuf fresques sombres (outils/niveau 4.4/murs du generique.py, les noms y sont gravés), puis FIN.
     Crédits au bas de l'image, un bloc par fresque ; ceux qui portent CC BY sont obligatoires */
  credits: [                                                                                                                        // voix, Louenn et Claude : demandés par Louenn (30 déc., 21 h 23) ; le reste, +
    ['Une histoire de Louenn', 'Scénario, mise en scène et chanson du générique : Louenn'],
    ['Avec Cacasouille et Roromanus', 'Et Pearl, Nomène, les golems, Arwenou, Violetta, Sandrina, Fredo et Drakulah'],
    ['Voix', 'Merci à toutes les personnes qui ont prêté leur voix aux personnages,', 'et notamment à Sandrine Davoust', 'Le farfadet : Louenn'],
    ['Musiques', '« Death Is Just Another Path », Otto Halmén, CC BY 3.0 · « Longing », Music by Joakim Karud, youtube.com/joakimkarud · « Shimmer », Berklee College of Music, CC BY', '« War Horns », « The March of Devils Dome », « A Dispirited Epic », Eldritch Grim · « Fantasy Choir », cesisco · « Great Labyrinth », MintoDog · « A Legend Will Rise », CodeManu', '« Epic transformation », Dizzy Crow · « Lament for a Warrior’s Soul », RandomMind · « Heartfelt Battle », request · « Ending Scene », nene · « Epic Endgame Cinematic », cynicmusic', '« Jazz n’ brass loop » et « QaziJamJam », Emma M. Andersson · « Soft Piano Emotional 1 », Tozan · « Funky Victory Loop », Archonic · FreePD'],
    ['Bruitages', 'TomMusic · Wyzowl, SFX Kit · JaggedStone · Oculus Audio Pack 01, Oculus VR, CC BY 4.0 · « Breath Scared », Little Robot Sound Factory, CC BY', 'Tic-tac : Iwan Gabovitch (qubodup), CC BY'],
    ['Modèles 3D, CC BY 4.0', '« A Beautiful Game », Moeen Sayed et Mujtaba Sayed, ASWF, conversion Ed Mackey · « MosquitoInAmber », Loic Norgeot · Globe : mtcollings · Encrier : Daxics · Hibou : Loch02A', '« Old Elevator », Cianon · « Prison cell door », Rivaldragon · « Prison Cell », Yiğit Uslu · « Medieval kitchen », JustinBass · « Kitchen Utensils », Nicolai Kilstrup', '« Modular Medieval Table », GameWorldStudio · « Beer Bottle Box », ipadre · « Dressing Table », Model Wala'],
    ['Images', 'Poly Haven · Khronos · Three D Scans · Plume : musée d’Auckland, CC BY', 'Habitants de Tout Whippin : L. Leslie Brooke (1903 à 1907), W. W. Denslow (1901 à 1903), Project Gutenberg', 'et, sur OpenGameArt : Kenney, pzUH, nessava, Segel, overcrafted, sonild, RayB2, BenjaTheMaker, titleknown et bien d’autres'],
    ['Fabrication', 'Louenn : décors 2D, animation, marionnettes', 'Claude : code d’interface, code de jeu, décors 3D'],
    ['Pour Cacasouille et Roromanus'],
  ],
  fin: 'FIN',
  ayni: ['Ayni reviendra,', 'l’histoire du Whippin World continue'],                                                              // texte de Louenn (30 déc.), après le générique
};
