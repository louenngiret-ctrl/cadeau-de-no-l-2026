/* =====================================================================
   NIVEAU 2.2 · LE COULOIR · bloc de contenu
   Tout ce qui peut changer se règle ici, sans toucher au code du niveau :
   textes, positions, ennemis, réglages de jeu. Unités : pixels d'un écran
   1920 × 1080. L'axe x va vers la droite, l'axe y vers le bas.
   Le niveau se parcourt de droite à gauche (départ à droite).
   ===================================================================== */
const CONTENU = {
  id: '2.2', nom: 'Le couloir', version: 'v0.2 test (jouabilité)',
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
  // Ordre (de droite à gauche) : départ, un rat, long couloir (une seule caisse à sauter),
  // deux chauves-souris, cercueil et zombie, porte de l'alcôve, grand pilier, long escalier, sortie.
  monde: {
    sol: 1000, plafond: 280, solBas: 1440,
    regions: {
      principal: { x0: 0, x1: 10000, y0: 100, y1: 1640 },
      alcove: { x0: 12000, x1: 13920, y0: 100, y1: 1180 },
    },
    // sols marchables : segments [x0, x1, y0, y1] (l'escalier est une pente)
    sols: [
      [0, 900, 1440, 1440], [900, 2100, 1440, 1000], [2100, 10000, 1000, 1000],   // sol bas, escalier, palier et couloirs
      [12000, 13920, 1000, 1000],
    ],
    // salles (mur du fond, texture) ; basse = le mur descend jusqu'au sol bas
    salles: [
      { nom: "Salle de l'escalier", x0: 0, x1: 2600, mur: 'mur parement', echelle: 0.85, basse: true },
      { nom: 'Les couloirs', x0: 2600, x1: 10000, mur: 'mur pierre', echelle: 0.62 },
      { nom: 'Alcôve du coffre', x0: 12000, x1: 13920, mur: 'mur brique', echelle: 0.9, sol: 'sol dalle' },
    ],
    escalier: { x0: 900, x1: 2100, marches: 20, camera: 2650 },
    depart: { x: 9750, region: 'principal', regard: -1 },
    // points de reprise : on revient au dernier franchi si on perd toutes ses vies
    reprises: [ { x: 9750 }, { si: 6300, x: 6250 }, { si: 4800, x: 4850 }, { si: 2300, x: 2300 } ],
  },

  // ------------------------------------------------------------ décor (plan : mur = accroché au mur, sol = posé, avant = premier plan)
  // e = échelle ; y = hauteur du centre (mur) ; bas = hauteur du pied ; fond = assombri (posé contre le mur, ne bloque pas)
  // rangee = image répétée de x0 à x1 (frise au pied du mur)
  decor: [
    // salle de l'escalier
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 0, x1: 2600, bas: 1352, e: 0.42 },
    { img: 'frise murale', plan: 'mur', rangee: true, x0: 2100, x1: 2600, bas: 912, e: 0.42 },
    { img: 'torche', plan: 'mur', x: 480, y: 1060, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 1500, y: 860, e: 0.8, flamme: true },
    { img: 'torche', plan: 'mur', x: 2330, y: 620, e: 0.8, flamme: true },
    { img: 'tonneau', plan: 'sol', x: 700, e: 0.55, fond: 0.25 },
    { img: 'bougie flaque', plan: 'sol', x: 2200, e: 0.6, flamme: true },
    { img: 'crane clair', plan: 'sol', x: 2480, e: 0.8 },
    { img: 'os', plan: 'sol', x: 320, e: 0.6, rot: -1.2 },
    { img: 'chaine crochet', plan: 'avant', x: 1300, y: 300, e: 1.1, parallaxe: 1.22 },
    // grand pilier à la jonction des deux murs (monte jusque dans le plafond)
    { img: 'pilier sombre', plan: 'mur', x: 2600, bas: 960, e: 1.12 },

    // les couloirs : porte de l'alcôve, cercueil, puis vers le départ
    { img: 'torche', plan: 'mur', x: 3560, y: 620, e: 0.8, flamme: true },
    { img: 'ferrure', plan: 'mur', x: 3800, y: 560, e: 0.6 },
    { img: 'pilier clair', plan: 'mur', x: 4500, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 4880, y: 620, e: 0.8, flamme: true },
    { img: 'bougies trio', plan: 'sol', x: 3880, e: 0.6, flamme: true },
    { img: 'bouteilles', plan: 'sol', x: 3420, e: 0.7 },
    { img: 'caisse croix', plan: 'sol', x: 3620, e: 0.55, fond: 0.3 },
    { img: 'chaine crochet', plan: 'avant', x: 4250, y: 260, e: 1.1, parallaxe: 1.22 },
    { img: 'squelette', plan: 'sol', x: 5300, e: 0.9 },
    { img: 'crane sombre', plan: 'sol', x: 5480, e: 0.8 },
    { img: 'torche', plan: 'mur', x: 5900, y: 620, e: 0.8 },
    { img: 'pilier sombre', plan: 'avant', x: 5650, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'tonneau', plan: 'sol', x: 6250, e: 0.55, fond: 0.3 },
    { img: 'torche', plan: 'mur', x: 6800, y: 620, e: 0.8, flamme: true },
    { img: 'pilier brise', plan: 'sol', x: 7250, e: 0.6 },
    { img: 'bougie coulee', plan: 'sol', x: 6620, e: 0.7, flamme: true },
    { img: 'chaine crochet', plan: 'avant', x: 7450, y: 270, e: 1.1, parallaxe: 1.22 },
    { img: 'pilier sombre', plan: 'mur', x: 8050, bas: 935, e: 0.78 },
    { img: 'torche', plan: 'mur', x: 8500, y: 620, e: 0.8, flamme: true },
    { img: 'tonneaux', plan: 'sol', x: 8780, e: 0.55, fond: 0.3 },
    { img: 'crane clair', plan: 'sol', x: 9020, e: 0.75 },
    { img: 'os', plan: 'sol', x: 8350, e: 0.55, rot: -1.5 },
    { img: 'pilier sombre', plan: 'avant', x: 9250, bas: 1120, e: 0.95, parallaxe: 1.3, sombre: 0.6 },
    { img: 'torche', plan: 'mur', x: 9600, y: 620, e: 0.8, flamme: true },
    { img: 'caisses pile', plan: 'sol', x: 9880, e: 0.55, fond: 0.3 },
    { img: 'bougie fine', plan: 'sol', x: 9450, e: 0.7, flamme: true },

    // alcôve : les tableaux (et seulement ici)
    { img: 'armure', plan: 'mur', x: 12100, y: 600, e: 0.75 },
    { img: 'tableau reine', plan: 'mur', x: 12330, y: 560, e: 0.95, id: 'reine' },
    { img: 'tableau aventuriere', plan: 'mur', x: 12620, y: 570, e: 0.85 },
    { img: 'tableau lectrice', plan: 'mur', x: 12960, y: 500, e: 0.9 },
    { img: 'tableau cheval', plan: 'mur', x: 13250, y: 560, e: 0.95, id: 'cheval' },
    { img: 'socle', plan: 'sol', x: 12960, e: 0.95, id: 'socle' },
    { img: 'bougies trio', plan: 'sol', x: 12720, e: 0.55, flamme: true },
    { img: 'bougie coulee', plan: 'sol', x: 12250, e: 0.65, flamme: true },
  ],

  // objets solides (on monte dessus, ils bloquent) : une seule caisse sur le chemin
  solides: [
    { img: 'caisse haute', x: 7750, e: 0.8 },
  ],

  // ------------------------------------------------------------ portes (↑ ou E devant la porte)
  portes: [
    { id: 'alcove', x: 3100, region: 'principal', verrou: 'zombie', vers: { region: 'alcove', x: 13650 } },
    { id: 'retour', x: 13650, region: 'alcove', ouverte: true, vers: { region: 'principal', x: 3100 } },
    { id: 'sortie', x: 170, region: 'principal', sol: 1440, verrou: 'bouclier', fin: true },
  ],
  cercueil: { x: 4100 },
  coffre: { x: 12960, contient: 'lance pierre' },
  cible: { img: 'bouclier', x: 1100, y: 840, e: 0.75, ouvre: 'sortie' },
  artefact: { nom: 'Secondaire n°1', lache: 'zombie' },

  // ------------------------------------------------------------ ennemis
  ennemis: [
    { type: 'rat', x: 8700, zone: [7950, 9600], eveil: 800 },                       // un seul rat, peu après le départ
    { type: 'chauve-souris', x: 6150 }, { type: 'chauve-souris', x: 5500 },          // deux chauves-souris, une à la fois
    { type: 'zombie', x: 4100, vie: 6, zone: [3300, 4750] },                          // puis le zombie, avant l'escalier
  ],
  tailles: { 'chauve-souris': 58, rat: 70, zombie: 350 },

  // ------------------------------------------------------------ textes (bulles de pensée en bas de l'écran)
  textes: {
    debut: 'Les sous-sols de Chad City… Ça sent la cave et les vieux secrets.',
    chauves: 'Une chauve-souris ! Quand elle crie, elle va piquer : je m’écarte… ou je la cogne.',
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
    { x: 4750, texte: 'cercueil' },
    { x: 2350, texte: 'escalier' },
    { x: 2200, texte: 'bouclier', sansArme: 'sansArme' },
    { x: 13250, region: 'alcove', texte: 'cheval', distance: 150 },
    { x: 12330, region: 'alcove', texte: 'reine', distance: 150 },
  ],
};
