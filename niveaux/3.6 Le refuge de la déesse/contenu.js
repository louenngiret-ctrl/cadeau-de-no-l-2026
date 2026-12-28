/* =====================================================================
   NIVEAU 3.6 · LE REFUGE DE LA DÉESSE · niveau 4 de Roromanus
   Tout ce qui se retouche est ici : textes, réglages, positions.
   Qui parle : R Roromanus, D la projection de la déesse Romanus.
   { plan: 'x' } = cadrage ou geste appelé sur la réplique (voir prairie.js, PLANS).
   Textes de Louenn (27 déc.) mot pour mot ; « + » en fin de ligne = ajout de Claude, à valider.
   ===================================================================== */
window.CONTENU = {
  titre: { numero: 4, nom: 'Le refuge de la déesse', fin: 'Niveau 4 terminé', rejouer: 'Rejouer' },
  reglages: {
    marche: 2.35, course: 4.6, saut: { hauteur: 0.95, duree: 0.62 }, esquive: { vitesse: 7.4, duree: 0.38, invincible: 0.32, recharge: 0.55 }, souris: 0.0026, vie: 5,
    sons: { voix: 3.4, habitants: 0.62,   // les voix ; puis le volume de chaque musique (elles sont toutes enregistrées au même niveau)
      couloir: 0.30, prairie: 0.32, clairiere: 0.32, herbes: 0.30, hameau: 0.28, camp: 0.30, valse: 0.32, deesse: 0.44, refuge: 0.30, maison: 0.30, cuisine: 0.26, biblio: 0.32, arbre: 0.34, amis: 0.34, atelier: 0.28, serre: 0.34, bains: 0.34, bassin: 0.30, chambre: 0.28, cachee: 0.28, disque: 0.34, fin: 0.40 },
    prairie: { marche: 330, course: 560, saut: { hauteur: 230, montee: 0.34, chute: 1.6 }, coyote: 0.1, tampon: 0.13, taille: 320 },   // pixels par seconde ; taille de Roromanus à l'écran
  },
  // une musique par lieu (dossier sons) ; la prairie en a cinq, le refuge douze, la fin garde « La promesse »
  pistes: { couloir: 'mystere du couloir.mp3', clairiere: 'la clairiere.mp3', herbes: 'dans les herbes.mp3', hameau: 'le hameau.mp3', camp: 'le feu de camp.mp3', valse: 'la valse du kiosque.mp3', deesse: 'la deesse.mp3',
    maison: 'la maison.mp3', cuisine: 'la cuisine.mp3', biblio: 'la bibliotheque.mp3', arbre: 'le grand arbre.mp3', amis: 'la chambre d amis.mp3', atelier: 'l atelier.mp3', serre: 'la serre.mp3', bains: 'les bains.mp3', bassin: 'le bassin.mp3', chambre: 'la chambre de la deesse.mp3', cachee: 'la salle cachee.mp3', disque: 'le tourne disque.mp3', fin: 'la promesse.mp3' },
  ambiances: { torche: 'torche.mp3', ruisseau: 'ruisseau.mp3', nuit: 'amb nuit.mp3', oiseaux: 'amb oiseaux.mp3', grillons: 'amb grillons.mp3', gouttes: 'amb gouttes.mp3', feu: 'amb feu.mp3', bouilloire: 'amb bouilloire.mp3', vent: 'amb vent.mp3', horloge: 'amb horloge.mp3' },

  // ------------------------------------------------------------ PARTIE 1 : où sont les choses (en pixels, de gauche à droite)
  prairie: {
    x0: 0, x1: 20250, depart: 520, sol: 880,
    couloir: { torches: [560, 1330, 2100], fin: 2500, porteX: 4150 },          // plafond bas jusqu'à « fin », puis il s'élève jusqu'à la sortie
    theiere: 5650, hameau: [4950, 6550], pont: 7200, terriers: 9150, champignons: [10560, 10960, 11380], hotels: [11900, 12330, 12700, 13080, 13430],
    tasse: 11720, tentes: [13980, 14560], kiosque: 15450, stele: 17150, deesse: 17720, porte: 19480, mur: 18950,
    cerisiers: [4620, 6150, 8050, 10300, 12120, 14300, 16350, 18500],
  },
  messages: {
    toquer: 'Toquer à la porte', cueillir: 'Cueillir un pissenlit', offrir: 'Offrir le pissenlit', hotel: 'Regarder de plus près', tasse: 'Regarder dans la tasse', lampions: 'Allumer les lampions', the: 'Servir le thé', porte: 'Entrer', fleur: 'Sentir la fleur',   // +
    ferme: 'Fermé à clé', verrouA: 'L’atelier est fermé à clé', verrouB: 'La grille est bloquée : il faut une manivelle', verrouC: 'La chambre est fermée à clé', souris: 'Clique pour regarder autour de toi',   // +
    prendre: 'Prendre', regarder: 'Regarder', ouvrir: 'Ouvrir', lire: 'Lire', jouer: 'Gratter les cordes', deverrouiller: 'Déverrouiller', tourner: 'Tourner la manivelle', reparer: 'Remettre la poignée', decrocher: 'Décrocher l’affiche', pousser: 'Pousser l’étagère', asseoir: 'S’asseoir', soulever: 'Soulever le pot', ecarter: 'Écarter les racines', photo: 'Prendre une photo', disque: 'Mettre un disque', disqueStop: 'Arrêter le disque', lever: 'Se lever', feuilleter: 'Feuilleter le carnet', coffre: 'Ouvrir le coffre', mousse: 'Toucher la mousse',   // +
    clin: 'Clin d’œil', clins: 'Les sept clins d’œil sont trouvés !', carillon: 'Faire tinter le carillon', guide: 'L’arbre s’éveille : suis la lumière', pousser: 'Pousser la balançoire', tamtam: 'Jouer du tam-tam',   // +
    objets: { cleA: 'Clé de l’atelier', poignee: 'Poignée de manivelle', cleC: 'Clé de la chambre' },   // +
    objectifs: { explorer: 'Explore le refuge de la déesse', cleA: 'Trouve comment ouvrir l’atelier', manivelle: 'Répare la manivelle de la grille', cleC: 'Trouve la clé de la chambre', carnet: 'Fouille la chambre de la déesse', passage: 'Trouve le passage derrière les racines', affiche: 'Récupère le dernier artefact', manque: 'Il manque un artefact : cherche du côté des bains', suivre: 'Suis les artefacts' },   // +
    carnet: { titre: 'Carnet de Romanus', pied: 'Pour celles et ceux qui viendront après nous' },   // +
    reprendre: ['Reprendre où tu t’es arrêtée', 'Recommencer le niveau'],
    artefact: 'Artefact trouvé',
  },

  pensees: {
    couloir: ['Ce couloir mène à… une prairie souterraine !'],
    hotel: ['Des chambres pour les abeilles, les coccinelles, les papillons… Quelqu’un a pensé à tout le monde, ici.'],   // +
    the: ['Il est encore chaud. Après tout ce temps…'],                                     // +
    stele: ['Waaa…'],
    // le refuge
    manivelle: ['La manivelle n’a plus sa poignée. L’étiquette dit : « Poignée de rechange, coffre de la réserve ».'],   // +
    grille: ['Un mécanisme… La manivelle doit être quelque part, dans un atelier.'],        // +
    carnet: ['« Si le bassin dort, écarte les racines du grand arbre : elles gardent ce que j’ai de plus précieux. »'],   // +
    racines: ['Un courant d’air… Il y a quelque chose derrière ces racines.'],                // +
    atelierOuvert: ['Elle cousait, elle collait, elle photographiait… C’est ici qu’elle fabriquait ses souvenirs.'],   // +
    livre: ['Des recettes de confiture, des cartes du ciel… et un mot dans la marge : « À lire à deux. »'],   // +
    gamelles: ['« Plume » et « Nala »… Elles avaient chacune leur place, dans la chambre d’une déesse.'],   // +
    photo: ['Une place vide sur le fil… Voilà. Moi aussi, je suis passée par ici.'],          // +
    manque: ['Il se met à vibrer… mais il en manque un. J’ai dû passer à côté de quelque chose, du côté des bains.'],   // +
    attendez: ['Eh, attendez-moi !'],                                                        // +
    portail1: ['La légende disait vrai… Une fois réunis, les artefacts ouvrent un passage vers le Monde des Souvenirs.'],   // + (d'après le 2.6)
    portail2: ['Est-ce que Cacasouille a retrouvé les siens, elle aussi ?'],                  // + (d'après le 2.6)
    // les sept clins d'œil : une phrase la première fois, jamais imposée (il faut appuyer sur E)
    clins: {   // +
      'cadre jaune': ['Un petit cadre jaune autour du judas… On était en pause ? Personne ne m’a prévenue.'],
      gelee: ['Une agrafeuse dans de la gelée. Je ne sais pas qui a fait ça, mais je l’engage.'],
      ardoise: ['Anne. Avec un E. C’est important, le E.'],
      lettre: ['Signé « A ». Je vais reposer ça exactement où c’était.'],
      pasteque: ['Il fallait bien que quelqu’un la porte, cette pastèque.'],
      'livre dragon': ['Des dragons, une école de guerre… et il est corné à toutes les pages.'],
      plaque: ['« Puissions-nous nous retrouver. » C’est gravé tout doucement.'],
    },
    affiche: ['C’est ça, son dernier artefact ?'],                                          // +
  },

  dialogues: {
    // ------------------------------------------------------------ 4. la projection de la déesse
    rencontre: [
      ['D', 'Qui êtes-vous ?', { plan: 'face' }], ['D', 'Que faites-vous en ces lieux ?', { plan: 'analyse' }],
      ['D', 'Si vous êtes parvenue jusqu’ici, c’est que vous partagez probablement mon sang. Ma statue vous a autorisée à pénétrer dans ce sanctuaire.', { plan: 'profil' }],
      ['D', 'Dans le cas contraire, je vous invite à quitter les lieux immédiatement.', { plan: 'severe' }],
      ['R', 'Mon sang ?', { plan: 'roro', expression: 'surprise' }], ['R', 'Vous voulez dire que nous aurions un lien de parenté ?', { expression: 'doute' }],
      ['R', 'Je m’appelle Roromanus.', { plan: 'deux', geste: 'coeur' }],                                                                 // +
      ['R', 'Avec mes compagnons, nous cherchons un artefact. Il serait caché ici, dans ce sanctuaire.', { geste: 'montre' }],              // +
    ],
    nom: [
      ['D', 'Roromanus…', { plan: 'proche', bas: 1 }], ['D', 'Roromanus… Cela fait donc si longtemps…', { plan: 'emue' }], ['D', 'Ma projection ne s’était plus activée depuis près de mille ans…', { plan: 'regret' }],
    ],
    mission: [
      ['D', 'Si vous êtes ici aujourd’hui, c’est que la situation est bien plus grave que je ne le pensais. Il est grand temps de reconstituer le Médaillon des Merveilles.', { plan: 'face' }],
    ],
    medaillon: [
      ['D', 'Il y a mille ans, l’ancienne reine Cassie d’Avoue-Tout et moi-même avons créé le Médaillon des Merveilles.', { plan: 'medaillon' }],
      ['D', 'Notre objectif était simple : permettre au royaume de se souvenir de ses héros, de leurs exploits et de leurs légendes, même après leur disparition.', { plan: 'raconte' }],
      ['D', 'Malheureusement, bien trop de temps s’est écoulé depuis…', { plan: 'regret' }],
      ['D', 'Après notre mort est survenu l’Avènement de l’Effacement. Une grande partie de la population a disparu avec nous.', { plan: 'effacement' }],
      ['D', 'Le monde a continué d’évoluer, mais sans connaître son propre passé, sans se souvenir de celles et ceux qui avaient façonné son histoire.', { plan: 'effacement2' }],
    ],
    quete: [
      ['D', 'Aujourd’hui, je vous demande de poursuivre cette quête à notre place. Vous devez retrouver mon artefact, qui se trouve dans mon ancien refuge, un peu plus loin.', { plan: 'montre' }],
      ['D', 'C’était un lieu que j’avais moi-même créé pour mes amis et moi. Un endroit où nous pouvions échapper, ne serait-ce qu’un instant, aux responsabilités et aux contraintes de notre existence divine.', { plan: 'douce' }],
      ['D', 'Ce refuge existe encore aujourd’hui. Il a été préservé du temps… mais il est désormais désert.', { plan: 'regret' }],
    ],
    soeur: [
      ['D', 'Dites-moi… Ma sœur est-elle toujours en vie ? Et a-t-elle réussi à préserver la bibliothèque ainsi que mon miroir ?', { plan: 'proche' }],
      ['R', 'Elle est vivante. Et elle a veillé sur votre bibliothèque pendant tout ce temps.', { plan: 'roro', expression: 'sourire', geste: 'coeur' }],   // +
      ['R', 'Regardez. C’est elle qui me l’a confié.', { plan: 'miroir', expression: 'sourire' }],                                          // +
    ],
    promesse: [
      ['D', 'Alors… elle a tenu sa promesse. Ma bibliothèque et mon miroir ont survécu à toutes ces années…', { plan: 'emue' }],
      ['D', 'C’est une excellente nouvelle. Je vous remercie de me l’avoir confirmé.', { plan: 'salut' }],
      ['D', 'Il ne vous reste désormais plus qu’une chose à accomplir : retrouver mon dernier artefact.', { plan: 'face' }],
      ['D', 'Celui-ci vous permettra d’accéder au Monde des Souvenirs. C’est là-bas que vous pourrez reconstituer le Médaillon des Merveilles.', { plan: 'medaillon' }],
      ['D', 'Tout repose désormais entre vos mains.', { plan: 'faiblit' }],
    ],
    adieu: [
      ['D', 'Bonne chance à vous, Roromanus. Puissiez-vous parvenir à achever ce que nous avons commencé il y a mille ans…', { plan: 'benit' }],
    ],
    repos: [
      ['D', 'Et peut-être… qu’une fois le Médaillon reconstitué, mon âme pourra enfin trouver le repos.', { plan: 'repos', bas: 1 }],
    ],
  },
};
