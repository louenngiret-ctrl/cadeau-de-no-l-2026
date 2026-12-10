/* =====================================================================
   BASE DE LA FORÊT DE BROCÈLYENDEUX · bloc de contenu
   Décor commun aux niveaux 3.2 et 3.3 (Roromanus) : fond en couches qui se
   continue à l'infini, sol, lumière, brume. Chaque niveau y ajoutera ses
   arbres particuliers, ses plateformes, ses ennemis.
   Tout ce qui se règle sans toucher au code est ici.
   ===================================================================== */
const CONTENU = {
  id: '3.2 base', nom: 'Base de la forêt', version: 'v0.1 (décor et sol)',
  kit: 'Forêt de Brocèlyendeux',
  heroine: 'Roromanus',
  graine: 1207,            // change ce nombre : une autre forêt, même ambiance

  // ------------------------------------------------------------ ambiance : matin brumeux de fin d'été
  ambiance: {
    brume: '#bfc9a3',      // couleur de la brume (les arbres lointains s'y fondent)
    ombre: '#16241a',      // couleur des ombres (sous la canopée)
    soleil: '#ffe2a0',     // couleur des rayons
    ciel: ['#e6e2bd', '#a8b78d', '#6b7f60'],   // haut, milieu, bas du fond
    canopee: 0.38,         // ombre des feuillages en haut de l'écran (0 à 1)
    vignette: 0.5,
    teinteHeroine: 'rgba(28,46,22,0.2)',     // pour fondre Roromanus dans la lumière de la forêt
  },

  // ------------------------------------------------------------ couches du fond (de la plus lointaine à la plus proche)
  // parallaxe : vitesse de défilement (0 = immobile, 1 = au pas de l'héroïne)
  // base : ligne du pied des arbres à l'écran ; brume : 0 = net, 1 = fondu dans la brume ; flou : pixels
  // resolution : 0.5 = calculée à moitié (les couches floues n'ont pas besoin de plus)
  // couronne : on ne garde que le haut de l'arbre (la canopée qui ferme le ciel) ; noms : seulement ces éléments-là
  couches: [
    { nom: 'lointain', parallaxe: 0.10, base: 640, brume: 0.62, flou: 3, resolution: 0.5,
      groupes: [{ famille: 'arbre loin', nombre: 64, hauteur: [420, 600], ecart: 50 }] },
    { nom: 'loin', parallaxe: 0.22, base: 700, brume: 0.45, flou: 2, resolution: 0.5,
      groupes: [{ famille: 'arbre loin', nombre: 42, hauteur: [700, 950], ecart: 40 }, { famille: 'arbre mort', nombre: 1, hauteur: [560, 700], ecart: 20 }] },
    { nom: 'milieu', parallaxe: 0.42, base: 800, brume: 0.34, sombre: 0.08, flou: 0.8, resolution: 0.75,
      groupes: [{ famille: 'arbre loin', nombre: 15, hauteur: [1150, 1500], ecart: 30 }, { famille: 'arbre mort', nombre: 1, hauteur: [800, 950], ecart: 10 },
        { famille: 'souche', nombre: 5, hauteur: [120, 180], ecart: 10 }, { famille: 'rocher', nombre: 5, hauteur: [90, 150], ecart: 10 }, { famille: 'fougere', nombre: 8, hauteur: [110, 160], ecart: 10 }] },
    { nom: 'proche', parallaxe: 0.68, base: 905, brume: 0.08, sombre: 0.32, flou: 0, resolution: 1,
      groupes: [{ famille: 'arbre proche', noms: ['arbre proche 02', 'arbre proche 03', 'arbre proche 06'], nombre: 5, hauteur: [2700, 3200], ecart: 20 },
        { famille: 'buisson', nombre: 3, hauteur: [240, 320], ecart: 15 }, { famille: 'tronc couche', nombre: 3, hauteur: [110, 160], ecart: 10 }, { famille: 'fougere', nombre: 6, hauteur: [150, 220], ecart: 10 }] },
    { nom: 'canopée', parallaxe: 0.84, base: 120, brume: 0.04, sombre: 0.5, flou: 1.4, resolution: 0.75,
      groupes: [{ famille: 'arbre loin', nombre: 16, hauteur: [700, 1000], ecart: 140, couronne: 0.5 }] },
  ],
  exclus: ['buisson 03'],  // éléments du kit à ne pas utiliser ici (buisson fleuri : trop « jardin »)
  largeurBande: 3840,      // largeur d'une bande avant qu'elle se répète (deux écrans)

  // ------------------------------------------------------------ brume qui dérive entre les couches
  brumes: [
    { parallaxe: 0.16, y: 600, hauteur: 260, opacite: 0.55, vitesse: 6 },
    { parallaxe: 0.50, y: 740, hauteur: 220, opacite: 0.42, vitesse: 10 },
    { parallaxe: 0.85, y: 845, hauteur: 140, opacite: 0.30, vitesse: 14 },
  ],

  // ------------------------------------------------------------ rayons de soleil (le soleil est en haut à droite)
  rayons: {
    angle: 0.36,            // inclinaison (radians) : ils descendent vers la gauche
    fond: { parallaxe: 0.55, tous: 900, chance: 0.75, largeur: [150, 330], force: [0.22, 0.38] },
    devant: { parallaxe: 1.0, tous: 1300, chance: 0.6, largeur: [140, 260], force: [0.10, 0.16] },
    poussieres: 70,         // grains de poussière qui brillent dans les rayons
  },

  // ------------------------------------------------------------ sol et petits décors posés dessus
  sol: { ligne: 880 },      // ligne des pieds à l'écran
  decorSol: {
    arriere: { tous: 420, nombre: [0, 2], familles: ['fougere', 'fougere', 'rocher', 'tronc couche', 'souche', 'champignons'],
      hauteurs: { fougere: [120, 190], rocher: [70, 120], 'tronc couche': [60, 100], souche: [130, 190], champignons: [60, 90] } },
    avant: { tous: 1100, chance: 0.55, familles: ['fougere'], hauteurs: { fougere: [110, 150] } },
  },
  // avant-plan flou et sombre, devant l'héroïne (fougères en bas, lianes de mousse en haut)
  avantPlan: { parallaxe: 1.35, tous: 1500, chance: 0.7, lianes: 0.3, flou: 6, sombre: 0.55 },

  // ------------------------------------------------------------ jouabilité (les mêmes réglages que le niveau 1 de Cassie)
  reglages: {
    taille: 320, vie: 5,
    marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 },
    coyote: 0.1, tampon: 0.12,
    poing: { recharge: 0.2 },
  },
};
