/* =====================================================================
   BASE DE LA FORÊT DE BROCÈLYENDEUX · bloc de contenu
   Décor commun aux niveaux 3.2 et 3.3 (Roromanus) : on s'y promène pour
   voir le décor. Les réglages du décor sont dans commun/foret decor.js
   (partagés avec les niveaux) ; on peut en changer une partie ici.
   ===================================================================== */
const CONTENU = Object.assign({}, FORET_DECOR, {
  id: '3.2 base', nom: 'Base de la forêt', version: 'v0.2 (décor et sol)',
  heroine: 'Roromanus',

  // ------------------------------------------------------------ jouabilité (les mêmes réglages que le niveau 1 de Cassie)
  reglages: {
    taille: 320, vie: 5,
    marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 },
    coyote: 0.1, tampon: 0.12,
    poing: { recharge: 0.2 },
  },
});
