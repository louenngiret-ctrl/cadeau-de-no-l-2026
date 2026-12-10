/* =====================================================================
   NIVEAU 2.2 · LE COULOIR · bloc de contenu
   Tout ce qui peut changer se règle ici, sans toucher au code du niveau :
   textes, positions, ennemis, réglages de jeu. Unités : pixels d'un écran
   1920 × 1080. L'axe x va vers la droite, l'axe y vers le bas.
   Le niveau se parcourt de droite à gauche (départ à droite).
   ===================================================================== */
const CONTENU = {
  id: '2.2', nom: 'Le couloir', version: 'v0.3 test (jouabilité)',
  kit: 'Sous-sols de Chad City',

  // ------------------------------------------------------------ réglages de jeu (difficulté gentille)
  reglages: {
    taille: 320,            // hauteur de Cacasouille à l'écran
    vie: 5,                 // points de vie (petites lunes)
    marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 },   // hauteur max, temps de montée (s), gravité en descente ×
    coyote: 0.1, tampon: 0.12,                          // tolérances de saut (s)
    invincible: 1.4,                                    // après un coup reçu (s)
    // chauves-souris : une seule éveillée à la fois ; elle ne blesse qu'en piqué, après un cri d'avertissement
    chauve: { reveil: 430, zone: 650, rentre: 820, premier: 2.0, recharge: [3.8, 5.2], annonce: 0.6, pique: 1.25 },
    poing: { degats: 1, portee: 150, recharge: 0.2 },
    caillou: { vitesse: 950, bonus: 900, gravite: 650, charge: 0.6, recharge: 0.25 },
    obscurite: 0.8,         // 0 = plein jour, 1 = noir complet
  },

  // ------------------------------------------------------------ le monde
  // Ordre (de droite à gauche) : départ, un rat, long couloir (une seule caisse à sauter), cercueil et zombie,
  // porte de l'alcôve (le lance-pierre), long couloir vide avec deux chauves-souris, grand pilier, escalier, sortie.
  monde: {
    sol: 1000, plafond: 280, solBas: 1440,
    regions: {
      principal: { x0: 0, x1: 13000, y0: 100, y1: 1640 },
      alcove: { x0: 16000, x1: 17920, y0: 100, y1: 1180 },
    },
    // sols marchables : segments [x0, x1, y0, y1] (l'escalier est une pente)
    sols: [
      [0, 900, 1440, 1440], [900, 2100, 1440, 1000], [2100, 13000, 1000, 1000],   // sol bas, escalier, palier et couloirs
      [16000, 17920, 1000, 1000],
    ],
    // salles (mur du fond, texture) ; basse = le mur descend jusqu'au sol bas
    salles: [
      { nom: "Salle de l'escalier", x0: 0, x1: 2600, mur: 'mur parement', echelle: 0.85, basse: true },
      { nom: 'Les couloirs', x0: 2600, x1: 13000, mur: 'mur pierre', echelle: 0.62 },
      { nom: 'Alcôve du coffre', x0: 16000, x1: 17920, mur: 'mur brique', echelle: 0.9, sol: 'sol dalle' },
    ],
    escalier: { x0: 900, x1: 2100, marches: 20, camera: 2650 },
    depart: { x: 12750, region: 'principal', regard: -1 },
    // points de reprise : on revient au dernier franchi si on perd toutes ses vies
    reprises: [ { x: 12750 }, { si: 9000, x: 8950 }, { si: 6500, x: 6450 }, { si: 2300, x: 2300 } ],
  },

  // ------------------------------------------------------------ décor (plan : mur = accroché au mur, sol = posé, avant = premier plan)
  // e = échelle ; y = hauteur du centre (mur) ; bas = hauteur du pied ; fond = assombri (posé contre le mur, ne bloque pas)
  // rangee = image répétée de x0 à x1 (frise au pied du mur)
  // Rythme des couloirs : une torche tous les 1000 px, un pilier mural entre deux torches, peu d'objets au sol.
  decor: [
    // salle de l'escalier
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 0, x1: 2600, bas: 1352, e: 0.42 },
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 2100, x1: 2600, bas: 912, e: 0.42 },
    { img: 'torche', plan: 'mur', x: 480, y: 1060, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 1500, y: 860, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 2330, y: 620, e: 0.8, flamme: true },
    { img: 'tonneau', plan: 'sol', x: 700, e: 0.55, fond: 0.25 },
    { img: 'bougie flaque', plan: 'sol', x: 2200, e: 0.6, flamme: true },
    { img: 'os', plan: 'sol', x: 320, e: 0.6, rot: -1.2 },
    { img: 'chaine crochet', plan: 'avant', x: 1300, y: 300, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'mur', x: 2600, bas: 960, e: 1.12 },   // grand pilier à la jonction des deux murs

    // couloir des chauves-souris (après la porte de l'alcôve) : long et presque vide
    { img: 'torche', plan: 'mur', x: 3300, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 3800, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 4300, y: 620, e: 0.8, flamme: true },
    { img: 'squelette', plan: 'sol', x: 4650, e: 0.9 },
    { img: 'pilier sombre', plan: 'mur', x: 4800, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 5300, y: 620, e: 0.8 },
    { img: 'pilier sombre', plan: 'avant', x: 5550, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'pilier sombre', plan: 'mur', x: 5800, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 6300, y: 620, e: 0.8, flamme: true },

    // cercueil et zombie, porte de l'alcôve
    { img: 'torche', plan: 'mur', x: 7550, y: 620, e: 0.8, flamme: true },
    { img: 'bougies trio', plan: 'sol', x: 7740, e: 0.6, flamme: true },
    { img: 'chaine crochet', plan: 'avant', x: 8250, y: 260, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier clair', plan: 'mur', x: 8450, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 8950, y: 620, e: 0.8, flamme: true },

    // long couloir du départ
    { img: 'pilier sombre', plan: 'mur', x: 9450, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 9950, y: 620, e: 0.8 },
    { img: 'pilier sombre', plan: 'avant', x: 10200, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'tonneaux', plan: 'sol', x: 10250, e: 0.55, fond: 0.3 },
    { img: 'os', plan: 'sol', x: 10450, e: 0.55, rot: -1.5 },
    { img: 'torche', plan: 'mur', x: 10950, y: 620, e: 0.8, flamme: true },
    { img: 'pilier brise', plan: 'sol', x: 11450, e: 0.6 },
    { img: 'chaine crochet', plan: 'avant', x: 11050, y: 270, e: 1.1, parallaxe: 1.22 },
    { img: 'torche', plan: 'mur', x: 11950, y: 620, e: 0.8, flamme: true },
    { img: 'crane clair', plan: 'sol', x: 11780, e: 0.75 },
    { img: 'pilier sombre', plan: 'mur', x: 12450, bas: 935, e: 0.78 },
    { img: 'bougie fine', plan: 'sol', x: 12620, e: 0.7, flamme: true },
    { img: 'torche', plan: 'mur', x: 12900, y: 620, e: 0.8, flamme: true },

    // alcôve : les tableaux (et seulement ici)
    { img: 'armure', plan: 'mur', x: 16100, y: 600, e: 0.75 },
    { img: 'tableau reine', plan: 'mur', x: 16330, y: 560, e: 0.95, id: 'reine' },
    { img: 'tableau aventuriere', plan: 'mur', x: 16620, y: 570, e: 0.85 },
    { img: 'tableau lectrice', plan: 'mur', x: 16960, y: 500, e: 0.9 },
    { img: 'tableau cheval', plan: 'mur', x: 17250, y: 560, e: 0.95, id: 'cheval' },
    { img: 'socle', plan: 'sol', x: 16960, e: 0.95, id: 'socle' },
    { img: 'bougies trio', plan: 'sol', x: 16720, e: 0.55, flamme: true },
    { img: 'bougie coulee', plan: 'sol', x: 16250, e: 0.65, flamme: true },
  ],

  // objets solides (on monte dessus, ils bloquent) : une seule caisse sur le chemin
  solides: [
    { img: 'caisse haute', x: 10650, e: 0.8 },
  ],

  // ------------------------------------------------------------ portes (↑ ou E devant la porte)
  portes: [
    { id: 'alcove', x: 7000, region: 'principal', verrou: 'zombie', vers: { region: 'alcove', x: 17650 } },
    { id: 'retour', x: 17650, region: 'alcove', ouverte: true, vers: { region: 'principal', x: 7000 } },
    { id: 'sortie', x: 170, region: 'principal', sol: 1440, verrou: 'bouclier', fin: true },
  ],
  cercueil: { x: 8000 },
  coffre: { x: 16960, contient: 'lance pierre' },
  cible: { img: 'bouclier', x: 1100, y: 840, e: 0.75, ouvre: 'sortie' },
  artefact: { nom: 'Secondaire n°1', lache: 'zombie' },

  // ------------------------------------------------------------ ennemis
  ennemis: [
    { type: 'rat', x: 11800, zone: [11000, 12600], eveil: 800 },                     // un seul rat, peu après le départ
    { type: 'zombie', x: 8000, vie: 6, zone: [7200, 8700] },                          // le zombie garde la porte de l'alcôve
    { type: 'chauve-souris', x: 5200 }, { type: 'chauve-souris', x: 3900 },          // après le lance-pierre : deux chauves-souris, une à la fois
  ],
  tailles: { 'chauve-souris': 58, rat: 70, zombie: 350 },

  // ------------------------------------------------------------ textes (bulles de pensée en bas de l'écran)
  textes: {
    debut: 'Les sous-sols de Chad City… Ça sent la cave et les vieux secrets.',
    chauves: 'Une chauve-souris ! Quand elle crie, elle va piquer : je m’écarte, je la cogne… ou je la vise.',
    cercueil: 'Un cercueil debout… J’ai un très mauvais pressentiment.',
    zombie: 'Il bouge !',
    porteVerrou: 'Pas tant que ce monsieur me regarde comme ça.',
    zombieKO: 'Il a laissé tomber quelque chose…',
    artefact: 'Un artefact ! Il brille comme la lune.',
    alcove: 'Une petite salle cachée… et tous ces tableaux.',
    cheval: '… Pourquoi ce cheval a un téléphone ?',
    reine: 'Une reine… Elle me dit quelque chose.',
    coffreFerme: 'Un coffre. Croisons les doigts.',
    lancePierre: 'Un lance-pierre ! Je vise avec la souris : clic droit maintenu pour tendre, relâché pour tirer.',
    escalier: 'Un escalier… et une porte, tout en bas.',
    bouclier: 'Ce bouclier sur le mur… on dirait un mécanisme. Trop haut pour mon poing.',
    sansArme: 'Il me faudrait de quoi tirer de loin. Le coffre de l’alcôve, peut-être ?',
    sortieVerrou: 'Fermée. Ça doit s’ouvrir avec ce bouclier, là-haut.',
    porteOuverte: 'Clac ! La porte s’ouvre.',
    fin: 'Plus bas… toujours plus bas.',
    perdu: 'Aïe… On recommence.',
  },
  // déclencheurs de pensées par position (une seule fois chacun)
  declencheurs: [
    { x: 8650, texte: 'cercueil' },
    { x: 2350, texte: 'escalier' },
    { x: 2200, texte: 'bouclier', sansArme: 'sansArme' },
    { x: 17250, region: 'alcove', texte: 'cheval', distance: 150 },
    { x: 16330, region: 'alcove', texte: 'reine', distance: 150 },
  ],
};
