/* =====================================================================
   NIVEAU 2.2 · LE COULOIR · bloc de contenu
   Tout ce qui peut changer se règle ici, sans toucher au code du niveau :
   textes, positions, ennemis, réglages de jeu. Unités : pixels d'un écran
   1920 × 1080. L'axe x va vers la droite, l'axe y vers le bas.
   Le niveau se parcourt de droite à gauche (départ à droite).
   ===================================================================== */
const CONTENU = {
  id: '2.2', nom: 'Le couloir', version: 'v0 test (jouabilité)',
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
  monde: {
    sol: 1000, plafond: 280, solBas: 1440,
    regions: {
      principal: { x0: 0, x1: 8600, y0: 100, y1: 1640 },
      alcove: { x0: 12000, x1: 13920, y0: 100, y1: 1180 },
    },
    // sols marchables : segments [x0, x1, y0, y1] (l'escalier est une pente)
    sols: [
      [0, 770, 1440, 1440], [770, 1300, 1440, 1000], [1300, 8600, 1000, 1000],   // sol bas, escalier, couloirs
      [12000, 13920, 1000, 1000],
    ],
    // salles (mur du fond, texture)
    salles: [
      { nom: "Salle de l'escalier", x0: 0, x1: 1900, mur: 'mur parement', echelle: 0.85 },
      { nom: 'Deuxième couloir', x0: 1900, x1: 5000, mur: 'mur pierre', echelle: 0.62 },
      { nom: 'Long couloir', x0: 5000, x1: 8600, mur: 'mur pierre', echelle: 0.62 },
      { nom: 'Alcôve du coffre', x0: 12000, x1: 13920, mur: 'mur brique', echelle: 0.9, sol: 'sol dalle' },
    ],
    escalier: { x0: 770, x1: 1300, marches: 10 },
    depart: { x: 8350, region: 'principal', regard: -1 },
    // points de reprise : on revient au dernier franchi si on perd toutes ses vies
    reprises: [ { x: 8350 }, { si: 4950, x: 4900 }, { si: 1880, x: 1820 } ],
  },

  // ------------------------------------------------------------ décor (plan : mur = accroché au mur, sol = posé, avant = premier plan)
  // e = échelle d'affichage ; y = hauteur du centre (mur) ; lumiere = rayon et intensité
  decor: [
    // salle de l'escalier
    { img: 'frise murale', plan: 'mur', x: 620, y: 470, e: 0.7 },
    { img: 'frise murale', plan: 'mur', x: 1330, y: 470, e: 0.7 },
    { img: 'banniere', plan: 'mur', x: 1640, y: 560 },
    { img: 'torche', plan: 'mur', x: 1100, y: 620, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 520, y: 1020, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 1820, y: 640, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 1900, bas: 935, e: 0.78 },
    { img: 'caisses pile', plan: 'sol', x: 640, e: 0.8 },
    { img: 'tonneau', plan: 'sol', x: 470, e: 0.62 },
    { img: 'bougie flaque', plan: 'sol', x: 1450, e: 0.6, flamme: true },
    { img: 'crane clair', plan: 'sol', x: 1520, e: 0.8 },
    { img: 'os', plan: 'sol', x: 300, e: 0.6, rot: -1.2 },
    { img: 'chaine crochet', plan: 'avant', x: 1150, y: 300, e: 1.1, parallaxe: 1.22 },

    // deuxième couloir
    { img: 'torche', plan: 'mur', x: 2350, y: 620, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 3650, y: 620, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 4700, y: 620, e: 0.8 },
    { img: 'tableau vallee', plan: 'mur', x: 4250, y: 580, e: 0.9 },
    { img: 'ferrure', plan: 'mur', x: 2620, y: 560, e: 0.6 },
    { img: 'pilier clair', plan: 'mur', x: 3080, bas: 935, e: 0.78 },
    { img: 'bougies trio', plan: 'sol', x: 3120, e: 0.6, flamme: true },
    { img: 'bougie fine', plan: 'sol', x: 3500, e: 0.7, flamme: true },
    { img: 'squelette', plan: 'sol', x: 4430, e: 0.9 },
    { img: 'crane sombre', plan: 'sol', x: 4650, e: 0.8 },
    { img: 'bouteilles', plan: 'sol', x: 2450, e: 0.75 },
    { img: 'os', plan: 'sol', x: 4560, e: 0.55, rot: 1.4 },
    { img: 'chaine crochet', plan: 'avant', x: 3900, y: 260, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'avant', x: 4600, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },

    // jonction et long couloir
    { img: 'porte ouverte', plan: 'mur', x: 5000, bas: 925, e: 0.85, id: 'passage sombre' },
    { img: 'pilier brise', plan: 'sol', x: 5420, e: 0.62 },
    { img: 'torche', plan: 'mur', x: 5350, y: 620, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 6300, y: 620, e: 0.8 },
    { img: 'torche', plan: 'mur', x: 7300, y: 620, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 8250, y: 620, e: 0.8, flamme: true },
    { img: 'pilier sombre', plan: 'mur', x: 6800, bas: 935, e: 0.78 },
    { img: 'tableau chateau', plan: 'mur', x: 7800, y: 580, e: 0.9 },
    { img: 'tableau chemin', plan: 'mur', x: 5900, y: 580, e: 0.85 },
    { img: 'bougie coulee', plan: 'sol', x: 8020, e: 0.7, flamme: true },
    { img: 'bougie bloc', plan: 'sol', x: 8070, e: 0.6, flamme: true },
    { img: 'bougie petite', plan: 'sol', x: 6720, e: 0.7, flamme: true },
    { img: 'bougie fine', plan: 'sol', x: 5720, e: 0.7, flamme: true },
    { img: 'crane clair', plan: 'sol', x: 6150, e: 0.8 },
    { img: 'os', plan: 'sol', x: 7600, e: 0.55, rot: -1.5 },
    { img: 'chaine crochet', plan: 'avant', x: 7000, y: 270, e: 1.1, parallaxe: 1.22 },
    { img: 'chaine crochet', plan: 'avant', x: 5600, y: 240, e: 1.2, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'avant', x: 7900, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'pilier sombre', plan: 'mur', x: 8600, bas: 935, e: 0.78 },

    // alcôve
    { img: 'tableau reine', plan: 'mur', x: 12330, y: 560, e: 0.95, id: 'reine' },
    { img: 'tableau aventuriere', plan: 'mur', x: 12640, y: 570, e: 0.85 },
    { img: 'tableau lectrice', plan: 'mur', x: 12960, y: 520, e: 0.95 },
    { img: 'tableau cheval', plan: 'mur', x: 13250, y: 560, e: 1.0, id: 'cheval' },
    { img: 'tableau dame', plan: 'mur', x: 13440, y: 600, e: 0.9 },
    { img: 'armure', plan: 'mur', x: 12110, y: 600, e: 0.75 },
    { img: 'panneau', plan: 'mur', x: 13650, y: 330, e: 0.8, texte: 'RÉSERVE ROYALE' },
    { img: 'socle', plan: 'sol', x: 12960, e: 0.95, id: 'socle' },
    { img: 'bougies trio', plan: 'sol', x: 12720, e: 0.55, flamme: true },
    { img: 'bougie flaque', plan: 'sol', x: 13190, e: 0.55, flamme: true },
    { img: 'bougie coulee', plan: 'sol', x: 12250, e: 0.65, flamme: true },
  ],

  // objets solides (on monte dessus, ils bloquent)
  solides: [
    { img: 'caisses pile', x: 7480, e: 0.8, paliers: [[0.02, 0.98, 0.52], [0.27, 0.73, 1]] },
    { img: 'caisse croix', x: 6550, e: 0.9 },
    { img: 'tonneaux', x: 6000, e: 0.8, paliers: [[0.02, 0.98, 0.6], [0.04, 0.62, 1]] },
    { img: 'caisse haute', x: 4760, e: 0.8 },
    { img: 'marches', x: 4030, e: 0.85, paliers: [[0.03, 0.97, 0.25], [0.135, 0.895, 0.5], [0.24, 0.82, 0.75], [0.345, 0.745, 1]] },
    { img: 'tonneau', x: 3720, e: 0.7 },
    { img: 'caisse simple', x: 2500, e: 0.9 },
    { img: 'caisse diagonale', x: 2320, e: 0.9 },
    { img: 'caisse croix', x: 2410, e: 0.8, sur: 'caisse simple' },
  ],

  // ------------------------------------------------------------ portes (↑ ou E devant la porte)
  portes: [
    { id: 'alcove', x: 2900, region: 'principal', verrou: 'zombie', vers: { region: 'alcove', x: 13650 } },
    { id: 'retour', x: 13650, region: 'alcove', ouverte: true, vers: { region: 'principal', x: 2900 } },
    { id: 'sortie', x: 170, region: 'principal', sol: 1440, verrou: 'bouclier', fin: true },
  ],
  cercueil: { x: 3300 },
  coffre: { x: 12960, contient: 'lance pierre' },
  cible: { img: 'bouclier', x: 560, y: 815, e: 0.75, ouvre: 'sortie' },
  artefact: { nom: 'Secondaire n°1', lache: 'zombie' },

  // ------------------------------------------------------------ ennemis
  ennemis: [
    // 4 chauves-souris en tout, bien espacées : une seule éveillée à la fois (voir réglages.chauve)
    { type: 'chauve-souris', x: 6600 }, { type: 'chauve-souris', x: 5450 },
    { type: 'chauve-souris', x: 4750 }, { type: 'chauve-souris', x: 2450 },
    { type: 'zombie', x: 3300, vie: 6, zone: [2620, 3620] },
    { type: 'rat', x: 260, zone: [40, 1250] }, { type: 'rat', x: 560, zone: [40, 1250] }, { type: 'rat', x: 700, zone: [40, 1250], retard: 1.5 },
  ],
  tailles: { 'chauve-souris': 58, rat: 105, zombie: 350 },

  // ------------------------------------------------------------ textes (bulles de pensée en bas de l'écran)
  textes: {
    debut: 'Les sous-sols de Chad City… Ça sent la cave et les vieux secrets.',
    chauves: 'Une chauve-souris ! Quand elle crie, elle va piquer : je m’écarte… ou je la cogne.',
    passage: 'Trop sombre, là-dedans. Je préfère suivre le couloir.',
    cercueil: 'Un cercueil debout… J’ai un très mauvais pressentiment.',
    zombie: 'Il bouge !',
    porteVerrou: 'Pas tant que ce monsieur me regarde comme ça.',
    zombieKO: 'Il a laissé tomber quelque chose…',
    artefact: 'Un artefact ! Il brille comme la lune.',
    alcove: 'Une petite salle cachée… et tous ces tableaux.',
    cheval: '… Pourquoi ce cheval a un téléphone ?',
    reine: 'Une reine… Elle me dit quelque chose.',
    coffreFerme: 'Un coffre. Croisons les doigts.',
    lancePierre: 'Un lance-pierre ! Maintenant, je peux viser de loin. (C ou clic droit, maintenir pour tendre)',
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
    { x: 4250, texte: 'cercueil' },
    { x: 1880, texte: 'escalier' },
    { x: 1560, texte: 'bouclier', sansArme: 'sansArme' },
    { x: 13250, region: 'alcove', texte: 'cheval', distance: 150 },
    { x: 12330, region: 'alcove', texte: 'reine', distance: 150 },
  ],
};
