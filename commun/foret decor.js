/* =====================================================================
   FORÊT DE BROCÈLYENDEUX · réglages du décor (communs aux niveaux 3.2 et 3.3)
   Chaque niveau les reprend dans son contenu.js (…FORET_DECOR) et peut en
   changer une partie. Tout se règle ici sans toucher au code.
   ===================================================================== */
window.FORET_DECOR = {
  kit: 'Forêt de Brocèlyendeux',
  graine: 1207,            // change ce nombre : une autre forêt, même ambiance

  // ------------------------------------------------------------ ambiance : matin brumeux de fin d'été
  ambiance: {
    brume: '#bfc9a3',      // couleur de la brume (les arbres lointains s'y fondent)
    ombre: '#16241a',      // couleur des ombres (sous la canopée)
    soleil: '#ffe2a0',     // couleur des rayons
    ciel: ['#e6e2bd', '#a8b78d', '#6b7f60'],   // haut, milieu, bas du fond
    canopee: 0.38,         // ombre des feuillages en haut de l'écran (0 à 1)
    vignette: 0.5,
    teinteHeroine: 'rgba(28,46,22,0.2)',     // pour fondre les personnages dans la lumière de la forêt
  },

  // ------------------------------------------------------------ couches du fond (de la plus lointaine à la plus proche)
  // parallaxe : vitesse de défilement (0 = immobile, 1 = au pas de l'héroïne) ; base : ligne du pied des arbres à l'écran
  // brume : 0 = net, 1 = fondu dans la brume ; flou : pixels ; resolution : 0.5 = calculée à moitié
  // couronne : seulement le haut de l'arbre (la canopée qui ferme le ciel) ; noms : seulement ces éléments-là
  couches: [
    { nom: 'lointain', parallaxe: 0.10, base: 640, brume: 0.62, flou: 3, resolution: 0.5,
      groupes: [{ famille: 'arbre loin', nombre: 64, hauteur: [420, 600], ecart: 50 }] },
    { nom: 'loin', parallaxe: 0.22, base: 700, brume: 0.45, flou: 2, resolution: 0.5,
      groupes: [{ famille: 'arbre loin', nombre: 42, hauteur: [700, 950], ecart: 40 }, { famille: 'arbre mort', nombre: 1, hauteur: [560, 700], ecart: 20 }] },
    { nom: 'milieu', parallaxe: 0.42, base: 800, brume: 0.34, sombre: 0.08, flou: 0.8, resolution: 0.75,
      groupes: [{ famille: 'arbre loin', nombre: 15, hauteur: [1150, 1500], ecart: 30 }, { famille: 'arbre mort', nombre: 1, hauteur: [800, 950], ecart: 10 },
        { famille: 'souche', nombre: 4, hauteur: [120, 180], ecart: 10 }, { famille: 'rocher', nombre: 4, hauteur: [90, 150], ecart: 10 },
        { famille: 'arbuste', nombre: 5, hauteur: [150, 230], ecart: 12 }, { famille: 'buisson', nombre: 4, hauteur: [120, 180], ecart: 12 }, { famille: 'fougere', nombre: 3, hauteur: [110, 150], ecart: 10 }] },
    { nom: 'proche', parallaxe: 0.68, base: 905, brume: 0.08, sombre: 0.32, flou: 0, resolution: 1,
      groupes: [{ famille: 'grand chene', noms: ['grand chene tronc'], nombre: 2, hauteur: [1650, 2050], ecart: 14, enfonce: 0.07 }, { famille: 'arbre noueux', noms: ['arbre noueux', 'arbre mort 02'], nombre: 1, hauteur: [1500, 1750], ecart: 10, enfonce: 0.03 }, { famille: 'arbre proche', noms: ['arbre proche 06'], nombre: 2, hauteur: [2700, 3100], ecart: 20 },
        { famille: 'buisson', nombre: 3, hauteur: [200, 280], ecart: 15 }, { famille: 'arbuste', nombre: 2, hauteur: [260, 340], ecart: 15 }, { famille: 'buisson baies', nombre: 1, hauteur: [170, 220], ecart: 10 },
        { famille: 'tronc couche', nombre: 3, hauteur: [110, 160], ecart: 10 }, { famille: 'fougere', nombre: 2, hauteur: [150, 200], ecart: 10 }] },
    { nom: 'canopée', parallaxe: 0.84, base: 120, brume: 0.04, sombre: 0.5, flou: 1.4, resolution: 0.75,
      groupes: [{ famille: 'arbre loin', nombre: 16, hauteur: [700, 1000], ecart: 140, couronne: 0.5 }] },
  ],
  // éléments du kit à ne pas utiliser : buisson fleuri trop « jardin », liane en morceaux, buisson rose trop « jardin »
  exclus: ['buisson 03', 'liane 01', 'arbuste 01', 'tronc couche 10'],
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

  // ------------------------------------------------------------ sol
  // ligne : ligne des pieds à l'écran ; levre : le sol redessiné devant le pied des décors (haut = ligne dans la bande, fondu, bosses)
  sol: { ligne: 880, levre: { haut: 120, fondu: 14, bosses: 8 } },

  // ------------------------------------------------------------ petits décors, posés par îlots (un îlot tous les « tous » pixels)
  // Un îlot = un petit groupe qui va bien ensemble ; deux îlots qui se suivent ne sont jamais les mêmes.
  // poids : fréquence de l'îlot ; dx : décalage autour du centre ; chance : élément présent une fois sur …
  decorSol: {
    arriere: { tous: 620, recul: 30, jeu: 10, motifs: [
      { nom: 'clairiere', poids: 2, elements: [{ famille: 'champignon', hauteur: [38, 60], dx: [-160, 160], chance: 0.7 }] },
      { nom: 'buisson', poids: 3, elements: [{ famille: 'buisson', hauteur: [170, 240] }, { famille: 'champignon', hauteur: [40, 58], dx: [90, 170], chance: 0.6, dy: 6 }] },
      { nom: 'baies', poids: 1, elements: [{ famille: 'buisson baies', hauteur: [140, 190] }] },
      { nom: 'arbuste', poids: 2, elements: [{ famille: 'arbuste', hauteur: [220, 300] }, { famille: 'fougere touffe', hauteur: [80, 110], dx: [110, 190], chance: 0.5, dy: 6 }] },
      { nom: 'souche', poids: 2, elements: [{ famille: 'souche', hauteur: [120, 170] }, { famille: 'champignon', hauteur: [40, 60], dx: [-150, -90], dy: 6 }, { famille: 'fougere', hauteur: [90, 120], dx: [100, 170], chance: 0.35, dy: 4 }] },
      { nom: 'rochers', poids: 2, elements: [{ famille: 'rocher', hauteur: [80, 120] }, { famille: 'rocher', hauteur: [45, 70], dx: [80, 140], dy: 6 }, { famille: 'champignon', hauteur: [36, 52], dx: [-120, -70], chance: 0.5, dy: 8 }] },
      { nom: 'bois mort', poids: 2, elements: [{ famille: 'tronc couche', hauteur: [65, 100] }, { famille: 'champignons', hauteur: [45, 65], dx: [-40, 60], chance: 0.6, dy: 8 }] },
      { nom: 'racine', poids: 1, elements: [{ famille: 'racine', hauteur: [55, 80] }, { famille: 'champignon', hauteur: [36, 52], dx: [60, 140], chance: 0.6, dy: 6 }] },
      { nom: 'fougeres', poids: 1, elements: [{ famille: 'fougere', hauteur: [110, 150] }, { famille: 'fougere touffe', hauteur: [80, 105], dx: [90, 150], dy: 5 }] },
    ] },
    // devant le chemin, en bas de l'écran (leur pied sort par le bas)
    avant: { tous: 1150, parallaxe: 1.12, enfonce: 40, jeu: 20, motifs: [
      { nom: 'rien', poids: 4, elements: [] },
      { nom: 'champignons', poids: 2, elements: [{ famille: 'champignon grand', hauteur: [150, 200] }, { famille: 'champignon', hauteur: [70, 100], dx: [70, 140], dy: 10 }] },
      { nom: 'fougere', poids: 1, elements: [{ famille: 'fougere touffe', hauteur: [130, 170] }] },
      { nom: 'buisson', poids: 1, elements: [{ noms: ['buisson 05', 'buisson 06'], famille: 'buisson', hauteur: [110, 150] }] },
    ] },
  },
  // avant-plan flou et sombre, devant tout : fougères ou buissons en bas, mousse pendante en haut
  avantPlan: { parallaxe: 1.35, tous: 1500, chance: 0.6, lianes: 0.3, lianesNoms: ['liane 02'], buissons: ['buisson 04', 'buisson 07', 'arbuste 05'], partBuissons: 0.5, flou: 6, sombre: 0.55 },
};
