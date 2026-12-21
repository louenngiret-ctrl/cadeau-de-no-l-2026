/* =====================================================================
   NIVEAU 3.3 · LA TRAVERSÉE DE LA FORÊT · bloc de contenu
   Niveau 2 de Roromanus : la grande forêt, le pont suspendu, les champignons
   géants et les lianes, la caverne (la mine abandonnée, la galerie des
   cristaux, la fontaine de Jouvence et Nomène), les marécages, la traversée
   en barque avec le passeur, la forêt du roi des cerfs, l'ours, la statue.
   Tout ce qui peut changer est ici : textes, dialogues et choix, zones,
   places des objets et des bêtes, musiques, réglages.
   Unités : pixels d'un écran 1920 × 1080 ; chaque zone a ses propres x
   (0 = son bord gauche) ; y des plateformes = hauteur au-dessus du sol.
   Textes de Louenn (19 déc.) ; les fautes de frappe ont été corrigées ;
   les quelques pensées ajoutées par Claude sont marquées « ajouté ».
   ===================================================================== */
const CONTENU = {
  id: '3.3', nom: 'La traversée de la forêt', version: 'v0.4',
  heroine: 'Roromanus',
  titre: { numero: 2, nom: 'La traversée de la forêt' },   // rouleau « Niveau 2 » à l'entrée
  artefact: { nom: 'Secondaire n°2' },                      // dans le coffre de la caverne (un parchemin roulé : le vrai cadeau reste secret)

  // ------------------------------------------------------------ jouabilité (celle du niveau 1, plus les nouveautés)
  reglages: {
    taille: 320, vie: 5, invincible: 1.1,
    marche: 330, course: 560,
    saut: { hauteur: 310, montee: 0.36, chute: 1.6 },
    coyote: 0.1, tampon: 0.12,
    baton: { recharge: 0.3, portee: 230, degats: 1 },
    onde: { rayon: 820, recharge: 2.2 },                  // la boîte du Soleil
    champignon: 1.22,                                      // 20 déc. : on tient debout sur un chapeau ; un saut depuis un chapeau part 1,22 fois plus vite (environ 1,5 fois plus haut)
    liane: { gravite: 2400, elan: 4.2, lacher: 1.15 },     // balancement : gravité, force de l'élan (flèches), vitesse au lâcher
    boue: 0.62,                                            // vitesse dans la boue
    chute: 1,                                              // étoiles perdues en tombant dans un ravin ou un marais
    nomene: { aide: 5.5, portee: 700 },                    // Nomène éloigne une bête hostile toutes les 5,5 s au plus, si elle est à moins de 700 px
    fee: { taille: 185 },                                  // taille de Nomène à l'écran (ailes comprises)
  },

  // ------------------------------------------------------------ musiques et ambiances (dossier sons, voir « Sources et licences »)
  // volumes de 0 à 1 ; chaque morceau se fond dans le suivant
  sons: {
    musiques: {
      journey: 'sons/journey.mp3', exploration: 'sons/exploration.mp3', aventure: 'sons/aventure.mp3', magique: 'sons/foret magique.mp3',
      recherche: 'sons/recherche.mp3', cristaux: 'sons/cristaux.mp3', sanctuaire: 'sons/sanctuaire.mp3', sauvage: 'sons/sauvage.mp3',
      refuge: 'sons/refuge.mp3', terminus: 'sons/terminus.mp3', combat: 'sons/combat.mp3',
    },
    ambiances: { foret: 'sons/amb foret.mp3', caverne: 'sons/amb caverne.mp3', nuit: 'sons/amb nuit.mp3', riviere: 'sons/riviere.mp3', ruisseau: 'sons/ruisseau.mp3', cascade: 'sons/cascade.mp3', torche: 'sons/torche.mp3' },
    voix: 'sons/voix.mp3',                                  // la voix féminine mystérieuse (bruitage de Louenn)
    voixVolume: { loin: 0.18, pres: 0.85 },                 // de très loin (début de la fuite des animaux) à tout près de la statue
  },

  // ------------------------------------------------------------ pensées de Romane (textes de Louenn, dans l'ordre du niveau)
  pensees: {
    eboulement: 'Mince… Impossible de continuer par là.',
    grotte: 'Je vais devoir passer par cette grotte…',
    sombre: 'Il fait vraiment sombre ici…',
    cristaux: 'Ces cristaux sont magnifiques…',
    passage: 'On dirait qu’ils s’illuminent à mon passage.',
    fontaine: 'Une fontaine féerique… Mais que fait-elle ici ?',
    repos: 'Cet endroit ressemble à un ancien lieu de repos pour les fées.',
    humide: 'L’endroit devient de plus en plus humide…',
    chemin: 'J’espère que ce chemin mène quelque part.',
    vivante: 'Difficile d’imaginer que cette forêt était autrefois si vivante…',
    villages: 'Tant de villages ont disparu…',
    differente: 'Cette forêt semble bien différente de la précédente…',
    cerfs: 'Il y a des cerfs partout !',
    direction: 'Ils semblent tous regarder dans la même direction…',
    labas: 'Attends… Qu’est-ce que c’est, là-bas ?',
    immense: 'Ce cerf est immense…',
    agites: 'Pourquoi semblent-ils aussi agités ?',
    effraie: 'Quelque chose les effraie…',
    notreDirection: 'Mais pourquoi courent-ils tous dans notre direction ?!',
    quelqueChose: 'Il se passe quelque chose dans cette forêt…',
    seule: 'Bon… Me voilà de nouveau seule.',
    inquietante: 'Cette voix devient de plus en plus inquiétante…',
    ours: 'Un ours ?!',
    aucunMal: 'Doucement… Je ne te veux aucun mal !',
    fou: 'Cette voix le rend complètement fou…',
    calmer: 'Je dois réussir à le calmer !',
    voixVient: 'La voix vient de là…',
    gigantesque: 'Cette statue est gigantesque…',
    entends: 'C’est donc elle que j’entends depuis tout ce temps…',
    // ajoutés par Claude (réactions immédiates, à valider)
    torche: 'Une vieille torche… Elle pourrait bien me servir.',
    coffre: 'Un vieux coffre… Je devrais regarder dedans.',
    pasDeTorche: 'Il fait bien trop noir là-dedans… Tiens, une vieille torche, coincée entre les rochers !',
    artefact: 'Un artefact ! Un de plus pour le Médaillon des Merveilles !',
    squelette: 'Un squelette ?! Avec un casque de mineur…',
    pioche: 'Celui-là a une pioche… Prudence !',
  },
  messages: {
    torche: ['Nouveau : la torche', 'Elle éclaire la caverne'],
    nomene: ['Nouvelle alliée : Nomène', 'Elle éloigne les bêtes hostiles'],
    artefact: 'Artefact trouvé', perdu: 'Aïe… On reprend un peu plus loin.', chute: 'Aïe ! Un peu plus loin…',
    liane: 'Saute sur la liane, flèches pour prendre de l’élan, Espace pour lâcher', descendre: 'Flèche du bas : descendre',
    profondeur: 'Z et S (ou flèches haut et bas) : avancer vers le fond',
    apaiser: 'E : apaiser l’ours quand il s’épuise',
  },

  // ------------------------------------------------------------ dialogues (textes de Louenn)
  // ['R' Romane, 'N' Nomène, 'P' le passeur, texte, options] : une bulle au-dessus de celui qui parle (papier, beige, grise) ;
  // { action } : un moment joué ; { choix: [[texte, suite], …] } ; { aller } ; { pause: s } : un silence ; { pensee: clé } : une pensée de Romane
  dialogues: {
    // la fontaine de Jouvence
    fontaine: [
      { action: 'inspecte' },
      ['R', 'Tiens… Cette fontaine est plutôt étrange.', { expression: 'doute' }],
      { action: 'emerge' },
      ['N', 'Haaaa… C’est déjà l’heure ? Laissez-moi encore cinq petites minutes…'],
      { action: 'remarque' },
      ['N', 'Hein ?! Mais… Qui êtes-vous ?!'],
      ['R', 'Bonjour à toi aussi !', { expression: 'malice' }],
      ['N', 'Depuis quand les humains viennent faire trempette dans les fontaines des autres ?!'],
      ['R', 'Je ne faisais que regarder ! C’est toi qui viens de sortir de l’eau.', { expression: 'surprise' }],
      ['N', 'Mouais… Bon. On va dire que je te crois.'],
      ['R', 'Tu habites ici ?'],
      ['N', 'Pas vraiment. Je viens de la forêt de Wondernarniel. Je m’appelle Nomène, mais appelle-moi simplement Nomène.'],
      ['R', 'Enchantée ! Moi, c’est Romane.', { expression: 'sourire' }],
      ['N', 'Enchantée, Romane ! Et si jamais tu entends parler de la fée Lation…'],
      { action: 'gene' },
      ['N', 'C’est un vieux surnom. Je préfère éviter le sujet.'],
      ['R', 'La fée Lation ?', { expression: 'doute' }],
      { pause: 1.3 },
      ['R', 'Héhé…', { expression: 'malice' }],
      ['N', 'Ne commence pas !'],
      { action: 'rire' },
      ['R', 'Mais qu’est-ce que tu fais dans cette grotte, toute seule ?'],
      ['N', 'Je recherche des artefacts anciens. Je suis sur la piste de ceux qui seraient liés à la légende du Médaillon des Merveilles.'],
      { choix: [['« Le Médaillon des Merveilles ? »', 'fontaineA1'], ['« Tu recherches des artefacts, toi aussi ? »', 'fontaineA2'], ['« Je suis justement à la recherche des mêmes artefacts ! »', 'fontaineA3']] },
    ],
    fontaineA1: [['R', 'Le Médaillon des Merveilles ?', { expression: 'surprise' }], ['N', 'Tu connais cette légende ? On raconte que plusieurs artefacts anciens sont liés à son pouvoir.'], { aller: 'fontaineB' }],
    fontaineA2: [['R', 'Tu recherches des artefacts, toi aussi ?', { expression: 'surprise' }], ['N', 'Eh oui ! C’est une quête qui me tient particulièrement à cœur.'], { aller: 'fontaineB' }],
    fontaineA3: [['R', 'Je suis justement à la recherche des mêmes artefacts !', { expression: 'joie' }], ['N', 'Attends, vraiment ?! Mais c’est une drôle de coïncidence !'], { aller: 'fontaineB' }],
    fontaineB: [
      ['R', 'C’est justement ce que je recherche ! Je parcours le monde pour retrouver ces artefacts.'],
      ['N', 'Dans ce cas, nous avons peut-être plus de choses en commun que je ne le pensais !'],
      ['R', 'On pourrait faire équipe.', { expression: 'sourire' }],
      ['N', 'C’est une excellente idée ! Je pourrais t’accompagner pendant une partie de ton voyage.'],
      { choix: [['« Avec plaisir ! À deux, ce sera plus facile. »', 'fontaineC1'], ['« Tu sais te défendre au moins ? »', 'fontaineC2'], ['« Tu ne risques pas de me ralentir ? »', 'fontaineC3']] },
    ],
    fontaineC1: [['R', 'Avec plaisir ! À deux, ce sera plus facile.', { expression: 'joie' }], ['N', 'Parfait ! J’aime déjà cette équipe !'], { aller: 'fontaineD' }],
    fontaineC2: [['R', 'Tu sais te défendre au moins ?', { expression: 'malice' }], ['N', 'Pardon ?! Je suis une fée, pas une décoration de jardin !'], { aller: 'fontaineD' }],
    fontaineC3: [['R', 'Tu ne risques pas de me ralentir ?', { expression: 'doute' }], ['N', 'Moi ? Te ralentir ? Je vole, ma chère ! Essaie donc de me suivre !'], { aller: 'fontaineD' }],
    fontaineD: [
      ['R', 'Alors, c’est décidé !', { expression: 'joie' }],
      ['N', 'Super ! Par contre, je préfère te prévenir… Je n’ai pas très envie de continuer à travers cette grotte toute seule.'],
      ['R', 'Tu as peur du noir ?', { expression: 'malice' }],
      ['N', 'Pas du tout ! Enfin… Pas exactement… Disons que je préfère les endroits bien éclairés.'],
      ['R', 'Ne t’en fais pas, tu pourras rester avec moi.', { expression: 'sourire' }],
      ['N', 'Marché conclu ! Allez, en route, partenaire !'],
      { action: 'alliance' },
    ],
    // le ponton et le passeur
    ponton: [
      { action: 'passeurLeve' },
      ['P', 'Vous souhaitez traverser la rivière ?'],
      ['R', 'Oui, nous devons rejoindre l’autre rive.'],
      ['P', 'Alors montez.'],
      { action: 'embarque' },
    ],
    // la traversée (chaque partie commence quand la barque arrive à sa place, voir « barque »)
    barque2: [
      ['P', 'Vous venez de loin ?'],
      ['R', 'Assez loin, oui. Moi, je viens du nord, et ma coéquipière de la forêt de Wondernarniel…'],
      ['P', 'Je vois… Peu de voyageurs s’aventurent encore dans cette forêt.'],
      { choix: [['« Pourquoi donc ? »', 'barque2A'], ['« Nous sommes à la recherche d’anciens artefacts. »', 'barque2B'], ['« Vous habitez dans cette forêt ? »', 'barque2C']] },
    ],
    barque2A: [['R', 'Pourquoi donc ?'], ['P', 'Vous le comprendrez peut-être en continuant votre chemin.'], { aller: 'barque2D' }],
    barque2B: [['R', 'Nous sommes à la recherche d’anciens artefacts.'], ['P', 'Des artefacts… Alors vous aussi, vous croyez en cette quête du Médaillon des Merveilles…'], { aller: 'barque2D' }],
    barque2C: [['R', 'Vous habitez dans cette forêt ?'], ['P', 'Depuis ma retraite, oui. Avant cela, je vivais dans le royaume de Gnomia.'], { aller: 'barque2D' }],
    barque2D: [
      ['R', 'Vous faisiez quoi, avant d’être passeur ?'],
      ['P', 'J’étais paysan… Toute ma vie. J’ai travaillé la terre pendant des années, avant de venir m’installer ici.'],
      ['P', 'Maintenant, je fais traverser la rivière aux quelques voyageurs qui passent encore.'],
    ],
    barque3: [
      ['R', 'Vous connaissez donc bien les environs ?'],
      ['P', 'Je les connaissais. Cette forêt était bien différente autrefois.'],
      ['N', 'Comment était-elle ?'],
      ['P', 'Bien plus grande. Bien plus vivante. Des villages existaient partout entre les arbres.'],
      ['P', 'Les sentiers étaient entretenus et les marchands traversaient la région chaque jour.'],
      ['R', 'Des marchands ?', { expression: 'surprise' }],
      ['P', 'Oui. D’anciennes routes commerciales reliaient Vâne à Kaameloria. Elles permettaient de voyager de tout l’ouest jusqu’au sud du royaume.'],
      ['P', 'Des caravanes entières passaient par ici.'],
      ['R', 'Qu’est-ce qui a changé ?'],
      { pause: 3.5 },                      // il garde le silence ; ses rames glissent dans l'eau
      ['P', 'Drakulah.'],
      { pause: 3 },                        // un silence pesant
      ['P', 'Cette forêt fut sa première boucherie. Les habitants des cités voisines ont été massacrés.'],
      ['P', 'Des familles entières… Des villages entiers. Il n’a presque rien laissé derrière lui. Même la forêt y a été brûlée.'],
      ['N', 'Et ceux qui ont survécu ?'],
      ['P', 'Ils ont fui. Ceux qui sont restés n’ont jamais quitté ces bois.'],
      ['R', 'Les villages ont donc tous disparu ?', { expression: 'tristesse' }],
      ['P', 'Abandonnés. Les anciens chemins ont été engloutis par la végétation. La forêt a fini par rétrécir et devenir beaucoup plus sauvage.'],
      ['N', 'Même les sorcières ont quitté les lieux ?'],
      ['P', 'Toutes. Elles étaient pourtant nombreuses autrefois. Certaines vivaient dans ces bois, d’autres veillaient sur les anciens sanctuaires.'],
      ['P', 'Mais après le massacre, elles ont déserté la région.'],
      ['R', 'C’est donc pour ça que cet endroit semble si… différent ?', { expression: 'inquietude' }],
      ['P', 'La magie n’est plus ce qu’elle était. Cette forêt avait autrefois quelque chose de merveilleux.'],
      ['P', 'Aujourd’hui, il ne reste que des ruines, des souvenirs… et beaucoup de silence.'],
    ],
    barque4: [
      ['P', 'Nous arrivons.'],
      { action: 'accoste' },
      ['R', 'Merci pour la traversée.', { expression: 'sourire' }],
      ['P', 'Prenez garde à vous. Ces bois ne sont plus faits pour accueillir les aventuriers.'],
      ['N', 'Nous ferons attention.'],
      ['P', 'Je vous le souhaite.'],
      { action: 'debarque' },
    ],
    // les adieux de Nomène (à la bifurcation)
    adieux: [
      { action: 'bifurcation' },
      ['N', 'Bon… Je crois que je vais prendre ce chemin-là.'],
      ['R', 'Tu ne continues pas avec moi ?', { expression: 'surprise' }],
      ['N', 'Pas cette fois ! Je pense que nos chemins vont devoir se séparer ici. Tu peux continuer par là, je ne vais pas te retenir davantage.'],
      ['R', 'D’accord… Fais attention à toi, alors.', { expression: 'tristesse' }],
      ['N', 'Toi aussi ! Et surtout, bonne chance dans ta recherche d’artefacts !'],
      ['R', 'Merci, Nomène. Bonne route !', { expression: 'sourire' }],
      ['N', 'À une prochaine fois, partenaire !'],
      { action: 'envol' },
    ],
  },
  // l'ours : répliques de Romane pendant la rencontre (bulles, le combat continue) ; « quand » = le moment du combat
  ours: {
    vie: 2,                    // 20 déc. : nombre de fois qu'il faut l'apaiser (3 avant : trop long)
    fatigue: 2,                // esquives (charges ou coups évités) avant qu'il comprenne ; ensuite une seule esquive avant chaque épuisement
    epuise: 7,                 // secondes pendant lesquelles il est épuisé (E pour l'apaiser)
    voix: 14,                  // la voix résonne toutes les 14 s environ pendant le combat
    vitesse: 560, taille: 330,
    repliques: {
      surgit: 'Woah ! Doucement ! Qu’est-ce qui te prend ?!',
      sol: 'Hé ! Je ne te veux aucun mal !',
      debut: 'Arrête ! Calme-toi !',
      etat: 'Mais qu’est-ce qui te met dans cet état ?!',
      voix: 'Attends… Cette voix ! C’est elle qui te fait peur ?',
      ennemie: 'Je ne suis pas ton ennemie ! Écoute-moi !',
      fuir: 'Tu essaies de fuir quelque chose… C’est ça ?',
      aider: 'D’accord… D’accord ! Je vais essayer de t’aider !',
      apaise1: 'Doucement… Ça va aller.',
      apaise2: 'Je sais que tu as peur. Moi aussi, je ne comprends pas ce qui se passe ici…',
      labas: 'Cette voix… Elle vient de là-bas, n’est-ce pas ?',
      partir: 'Vas-y… Tu peux partir. Je ne te ferai rien.',
      pauvre: 'Pauvre bête… Qu’est-ce qui peut bien se cacher derrière cette voix ?',
      frappe: 'Non… Je ne dois pas lui faire de mal.',       // ajouté (si on le frappe)
    },
  },

  // ============================================================ LES ZONES
  // types d'objets : image (décor), plateforme (on monte dessus, on passe dessous), bloc (on ne le traverse pas), trou (ravin, marais, eau),
  // pont, champignon, liane, coffre, bete, ennemi, pensee, reprise (on reprend ici), eau, boue, flaque, lumiere, cristal…
  zones: {
    // ---------------------------------------------------------- ZONE 1 · LA GRANDE FORÊT
    foret: {
      type: 'foret', x0: 0, x1: 57400, depart: 900,
      decor: {},   // réglages du décor en plus de commun/foret decor.js (voir le code : ambiance de matin, sol pierreux aux ruines)
      musique: 'journey', ambiance: 'foret',
      reliefs: [{ x: 2600, demi: 700, h: 90 }, { x: 21000, demi: 900, h: 110 }, { x: 24500, demi: 600, h: 70 }, { x: 38800, demi: 700, h: 90 }, { x: 52500, demi: 900, h: 100 }],
      calmes: [[1800, 3600], [22000, 25500], [50500, 54000]],
      objets: [
        // A · départ : papillons, lapin, hérisson
        { t: 'vol', espece: 'papillon', x0: 400, x1: 3800, n: 5 }, { t: 'bete', espece: 'Lapin', x: 2300, comportement: 'craintif' }, { t: 'pose', espece: 'herisson', x: 3500, pose: 1 },
        { t: 'nuee', x: 3200, n: 7, espece: 'pie' },
        { t: 'reprise', x: 900 },
        // B · premières ruines (muret à sauter, mur à escalader, arche)
        { t: 'image', nom: 'ruine tour', x: 5200, h: 1050, plan: 'fond', p: 0.55, sombre: 0.2 },
        { t: 'bloc', nom: 'roche mousse 01', x0: 4700, x1: 5150, haut: 150, style: 'muret' },   // 21 déc. : un rocher moussu au lieu du muret gris qui faisait bloc posé
        { t: 'image', nom: 'ruine mur angle', x: 6800, h: 1000, plan: 'fond', p: 0.62, sombre: 0.15 },
        { t: 'plateforme', x0: 5750, x1: 6050, y: 190, style: 'dalle' }, { t: 'plateforme', x0: 6150, x1: 6550, y: 380, style: 'dalle' },
        { t: 'plateforme', x0: 6650, x1: 7150, y: 560, style: 'muraille' }, { t: 'plateforme', x0: 7250, x1: 7600, y: 330, style: 'dalle' },
        { t: 'vol', espece: 'papillon', x0: 6600, x1: 7200, n: 3, haut: 700 },
        { t: 'bete', espece: 'Renard', x: 7900, comportement: 'curieux' }, { t: 'bete', espece: 'Renard', x: 8120, comportement: 'curieux', taille: 0.55 }, { t: 'bete', espece: 'Renard', x: 8260, comportement: 'curieux', taille: 0.5 },   // une renarde et ses deux renardeaux
        { t: 'image', nom: 'arche pierre', x: 8900, h: 900, plan: 'fond', p: 0.6, sombre: 0.15 },
        { t: 'reprise', x: 9200 },
        // C · plateformes naturelles, petit ravin, chemin en hauteur, le blaireau, le coffre de la torche
        { t: 'trou', x0: 10300, x1: 10560, fond: 'ravin' },
        { t: 'bloc', nom: 'roche mousse 02', x0: 11000, x1: 11320, haut: 170, style: 'roche' },
        { t: 'plateforme', x0: 11400, x1: 11850, y: 330, style: 'tronc' }, { t: 'plateforme', x0: 11950, x1: 12650, y: 480, style: 'branche' },
        { t: 'plateforme', x0: 12750, x1: 13100, y: 270, style: 'tronc' },
        { t: 'ennemi', type: 'blaireau', x: 13500, zone: [12900, 14000] },
        { t: 'image', nom: 'ruine arche ocre', x: 14900, h: 1000, plan: 'fond', p: 0.55, sombre: 0.2 }, { t: 'image', nom: 'souche mousse', x: 14400, h: 300, plan: 'arriere', recul: 10 },
        { t: 'coffre', x: 14650, contenu: 'torche', id: 'torche' },
        { t: 'reprise', x: 15100 },
        // D · les rochers et les loups
        { t: 'bloc', nom: 'roche plantes', x0: 16000, x1: 16340, haut: 210, style: 'roche' }, { t: 'bloc', nom: 'roche mousse 04', x0: 16550, x1: 16850, haut: 140, style: 'roche' },
        { t: 'plateforme', x0: 17100, x1: 17700, y: 300, style: 'tronc' },
        { t: 'ennemi', type: 'loup', x: 19000, zone: [18000, 20800] },   // un seul loup (retour de Louenn)
        { t: 'bete', espece: 'Lapin', x: 20200, comportement: 'craintif' },
        { t: 'voix', x: 20200, volume: 0.05 },   // la voix, à peine, au loin (on l'entend dès la grande forêt)
        { t: 'reprise', x: 21500 },
        // E · passage calme : des cerfs au loin, une nuée d'oiseaux, des hérissons
        { t: 'image', nom: 'tombe mousse', x: 22700, h: 220, plan: 'arriere', recul: 20 }, { t: 'image', nom: 'tombes trio', x: 23050, h: 230, plan: 'arriere', recul: 30 },   // les cerfs d'ici sont retirés (retour de Louenn) ; quelques tombes : les villages disparus
        { t: 'pose', espece: 'herisson', x: 23200, pose: 4 }, { t: 'pose', espece: 'herisson', x: 23420, pose: 2 },
        { t: 'nuee', x: 24300, n: 9, espece: 'pigeon' }, { t: 'vol', espece: 'papillon', x0: 22500, x1: 25500, n: 6 },
        // F · les ruines de l'ancien village : maison dans l'arbre, lanternes, colonnade, grand mur
        { t: 'image', nom: 'maison arbre', x: 27200, h: 1250, plan: 'fond', p: 0.58, sombre: 0.22 },
        { t: 'lanterne', nom: 'lanterne arbre 01', x: 26600, h: 640 }, { t: 'lanterne', nom: 'lanterne arbre 02', x: 28900, h: 600 },
        { t: 'image', nom: 'ruine mur 02', x: 29400, h: 950, plan: 'fond', p: 0.56, sombre: 0.25 },   // 21 déc. : la colonnade (photo laiteuse, mal détourée) faisait des fantômes blancs
        { t: 'image', nom: 'abbaye ruine', x: 31000, h: 1250, plan: 'fond', p: 0.6, sombre: 0.15 },
        { t: 'plateforme', x0: 29900, x1: 30300, y: 230, style: 'dalle' }, { t: 'plateforme', x0: 30400, x1: 31000, y: 450, style: 'muraille' }, { t: 'plateforme', x0: 31100, x1: 31600, y: 260, style: 'dalle' },
        { t: 'ennemi', type: 'renard', x: 31700, zone: [31200, 32300] },   // un renard qui, pour une fois, attaque
        { t: 'ennemi', type: 'blaireau', x: 32500, zone: [32000, 33200] },
        { t: 'reprise', x: 33000 },
        // G · le pont suspendu au-dessus du grand ravin (la caméra recule)
        { t: 'trou', x0: 33600, x1: 37600, fond: 'gouffre' },
        { t: 'pont', x0: 33600, x1: 37600, creux: 150 },
        { t: 'camera', x0: 33300, x1: 37900, zoom: 0.55, bas: 1560 },
        { t: 'nuee', x: 35400, n: 8, espece: 'hirondelle', bas: true },
        { t: 'musique', x: 33500, nom: 'aventure' },
        { t: 'reprise', x: 38100 },
        // H · les champignons géants et les lianes, au-dessus d'un marais (l'eau est 300 px sous le chemin)
        { t: 'musique', x: 39900, nom: 'magique', volume: 0.32 },
        { t: 'trou', x0: 40400, x1: 48300, fond: 'marais' },
        { t: 'camera', x0: 40000, x1: 48700, zoom: 0.7, bas: 1330 },
        // 20 déc. : parcours refait, plus doux. On tient debout sur les chapeaux (on rebondit seulement en sautant),
        // chapeaux à hauteur de saut, deux lianes seulement, au-dessus des deux grands vides, et le lâcher mène au chapeau suivant
        { t: 'champignon', nom: 'champignon geant 01', x: 40660, haut: 120, w: 300 },
        { t: 'champignon', nom: 'champignon geant 02', x: 41200, haut: 230, w: 320 },
        { t: 'champignon', nom: 'champignon geant 03', x: 41720, haut: 160, w: 340 },
        { t: 'champignon', nom: 'champignon geant 04', x: 42260, haut: 290, w: 300 },
        { t: 'liane', x: 42730, haut: 1050, longueur: 760 },
        { t: 'champignon', nom: 'champignon geant 03', x: 43640, haut: 200, w: 340, reprise: true },
        { t: 'champignon', nom: 'champignon geant 02', x: 44170, haut: 310, w: 320 },
        { t: 'champignon', nom: 'champignon geant 01', x: 44700, haut: 200, w: 300 },
        { t: 'champignon', nom: 'champignon geant 03', x: 45240, haut: 130, w: 340 },
        { t: 'champignon', nom: 'champignon geant 04', x: 45800, haut: 260, w: 300 },
        { t: 'liane', x: 46260, haut: 1070, longueur: 780 },
        { t: 'champignon', nom: 'champignon geant 03', x: 47120, haut: 210, w: 340 },
        { t: 'champignon', nom: 'champignon geant 02', x: 47660, haut: 140, w: 320 },
        { t: 'champignon', nom: 'champignon geant 01', x: 48070, haut: 70, w: 280 },
        { t: 'vol', espece: 'papillon', x0: 41000, x1: 47800, n: 6, haut: 900 },
        { t: 'reprise', x: 40100 },
        { t: 'musique', x: 48600, nom: 'exploration' },
        { t: 'reprise', x: 48700 },
        // I · la forêt reprend, puis l'éboulement et l'entrée de la caverne
        { t: 'bete', espece: 'Lapin', x: 51200, comportement: 'craintif' }, { t: 'bete', espece: 'Lapin', x: 51500, comportement: 'craintif', taille: 0.8 },
        { t: 'pose', espece: 'herisson', x: 53400, pose: 3 }, { t: 'vol', espece: 'papillon', x0: 50500, x1: 54500, n: 4 },
        
        { t: 'eboulement', x0: 56300, x1: 57100 },
        { t: 'scene', x: 55950, nom: 'eboulement' },
      ],
    },
    // ---------------------------------------------------------- ZONE 2 · LA CAVERNE OUBLIÉE
    caverne: {
      type: 'caverne', x0: 0, x1: 48600, depart: 260,
      musique: 'recherche', ambiance: 'caverne',
      objets: [
        { t: 'reprise', x: 300 },
        { t: 'torcheAuto', x: 520 },
        { t: 'pensee', x: 1300, cle: 'sombre', expression: 'inquietude' },
        // galeries : corniches, premier squelette mineur, chauves-souris
        { t: 'plateforme', x0: 3500, x1: 3900, y: 200, style: 'corniche' }, { t: 'plateforme', x0: 4050, x1: 4650, y: 390, style: 'corniche' },
        { t: 'bloc', nom: 'roche cave 07', x0: 5250, x1: 5520, haut: 200, style: 'roche' },
        { t: 'ennemi', type: 'squelette', x: 6400, zone: [5700, 7300] },
        { t: 'pensee', x: 6050, cle: 'squelette', expression: 'peur', ajoute: true },
        { t: 'reprise', x: 7400 },
        { t: 'ennemi', type: 'chauve-souris', x: 8200 }, { t: 'ennemi', type: 'chauve-souris', x: 8900 },
        { t: 'trou', x0: 9700, x1: 9960, fond: 'puits' },
        // exploration et coffre de l'artefact
        { t: 'plateforme', x0: 11750, x1: 12150, y: 230, style: 'corniche' }, { t: 'plateforme', x0: 12300, x1: 12950, y: 430, style: 'corniche' },
        { t: 'coffre', x: 12680, y: 430, contenu: 'artefact', id: 'artefact' },
        { t: 'reprise', x: 13400 },
        // la mine abandonnée
        { t: 'mine', x0: 14000, x1: 22000 },
        { t: 'image', nom: 'panneau mine', x: 14350, h: 300, plan: 'arriere' },
        { t: 'bloc', nom: 'wagonnet', x0: 15900, x1: 16260, haut: 170, style: 'wagonnet' },
        { t: 'image', nom: 'charbon 01', x: 15250, h: 230, plan: 'arriere' }, { t: 'image', nom: 'charbon 02', x: 17350, h: 210, plan: 'arriere' }, { t: 'image', nom: 'ferraille mine', x: 18100, h: 170, plan: 'arriere' },
        { t: 'image', nom: 'casque', x: 16800, h: 80, plan: 'devant' }, { t: 'image', nom: 'outils mine', x: 19050, h: 260, plan: 'arriere' }, { t: 'image', nom: 'charbon 01', x: 20600, h: 200, plan: 'arriere', miroir: true },
        { t: 'image', nom: 'pelle 01', x: 21300, h: 240, plan: 'arriere', rot: -0.25 },
        { t: 'lanterne', nom: 'lanterne', x: 15480, h: 110, y: 690, mine: true }, { t: 'lanterne', nom: 'lanterne', x: 17400, h: 110, y: 690, mine: true }, { t: 'lanterne', nom: 'lanterne', x: 19960, h: 110, y: 690, mine: true },   // accrochées aux traverses des étais
        { t: 'plateforme', x0: 17850, x1: 18450, y: 270, style: 'echafaudage' }, { t: 'plateforme', x0: 18650, x1: 19250, y: 270, style: 'echafaudage' },
        { t: 'ennemi', type: 'squelette pioche', x: 20300, zone: [19500, 21500] },
        { t: 'pensee', x: 19450, cle: 'pioche', expression: 'peur', ajoute: true },
        { t: 'reprise', x: 21900 },
        // la galerie des cristaux lumineux
        { t: 'galerie', x0: 22300, x1: 32500, lac: [24800, 30200] },
        { t: 'camera', x0: 22300, x1: 32300, zoom: 0.8, bas: 1150 },
        { t: 'musique', x: 21600, nom: 'cristaux', volume: 0.9 },
        { t: 'pensee', x: 23500, cle: 'cristaux', expression: 'joie' }, { t: 'pensee', x: 25000, cle: 'passage', expression: 'surprise' },
        { t: 'reprise', x: 27000 },
        { t: 'musique', x: 33200, nom: 'recherche', volume: 0.18 },
        // végétation, eau, ruisseau
        { t: 'vegetation', x0: 34800, x1: 48000 },
        { t: 'flaque', x: 35900, w: 280 }, { t: 'flaque', x: 36700, w: 200 }, { t: 'flaque', x: 37500, w: 340 }, { t: 'flaque', x: 38400, w: 260 }, { t: 'flaque', x: 39300, w: 380 },
        { t: 'ruisseau', x0: 37000, x1: 48300, largeur: [10, 70] },
        { t: 'reprise', x: 39600 },
        // la fontaine de Jouvence
        { t: 'fontaine', x: 42250, profondeur: [40500, 44000] },
        { t: 'pensee', x: 41550, cle: 'fontaine', expression: 'surprise' }, { t: 'pensee', x: 41550, cle: 'repos', expression: 'doute' },   // 20 déc. : plus tard, quand la fontaine est bien en vue
        { t: 'musique', x: 40200, nom: 'sanctuaire', volume: 0.42 },
        { t: 'reprise', x: 44700 },
        { t: 'sortieCaverne', x: 48200 },
      ],
    },
    // ---------------------------------------------------------- ZONE 3 · LES MARÉCAGES
    marecages: {
      type: 'foret', x0: 0, x1: 21800, depart: 760,
      musique: 'sauvage', ambiance: 'nuit',
      reliefs: [{ x: 4200, demi: 600, h: 50 }, { x: 9200, demi: 700, h: 60 }, { x: 16300, demi: 600, h: 45 }],
      calmes: [[2000, 3500]],
      objets: [
        { t: 'image', nom: 'caverne sortie', x: 330, h: 900, plan: 'arriere', recul: 10 },
        { t: 'reprise', x: 800 },
        { t: 'pensee', x: 1600, cle: 'humide', expression: 'doute' },
        { t: 'boue', x0: 2200, x1: 3500 }, { t: 'boue', x0: 6900, x1: 8300 }, { t: 'boue', x0: 14000, x1: 15500 },
        { t: 'flaque', x: 1900, w: 300 }, { t: 'flaque', x: 2750, w: 420 }, { t: 'flaque', x: 4400, w: 260 }, { t: 'flaque', x: 5150, w: 330 }, { t: 'flaque', x: 7550, w: 460 },
        { t: 'flaque', x: 9850, w: 300 }, { t: 'flaque', x: 10950, w: 380 }, { t: 'flaque', x: 13550, w: 340 }, { t: 'flaque', x: 16250, w: 420 }, { t: 'flaque', x: 17850, w: 300 },
        { t: 'trou', x0: 5600, x1: 6350, fond: 'mare' },
        { t: 'plateforme', x0: 5720, x1: 5880, y: 30, style: 'pierre' }, { t: 'plateforme', x0: 6040, x1: 6200, y: 36, style: 'pierre' },
        { t: 'trou', x0: 11500, x1: 12750, fond: 'mare' },
        { t: 'plateforme', x0: 11420, x1: 12830, y: 34, style: 'rondin' },
        { t: 'image', nom: 'arbre mort 01', x: 3100, h: 900, plan: 'arriere', recul: 60, sombre: 0.25 }, { t: 'image', nom: 'arbre mort 02', x: 8600, h: 1000, plan: 'arriere', recul: 60, sombre: 0.25 },
        { t: 'image', nom: 'arbre mort 03', x: 13100, h: 950, plan: 'arriere', recul: 60, sombre: 0.25 }, { t: 'image', nom: 'arbre mort 01', x: 16900, h: 1050, plan: 'arriere', recul: 60, sombre: 0.3, miroir: true },
        { t: 'bete', espece: 'Renard', x: 4100, comportement: 'curieux' },
        { t: 'pensee', x: 9500, cle: 'chemin', expression: 'inquietude' }, { t: 'voix', x: 8800, volume: 0.08 },
        { t: 'nuee', x: 9300, n: 6, espece: 'pigeon' },
        { t: 'bete', espece: 'Sanglier', x: 15000, comportement: 'craintif', taille: 0.9 },
        { t: 'reprise', x: 10600 }, { t: 'reprise', x: 17000 },
        { t: 'riviere', x0: 19500, x1: 21800 },
        { t: 'ponton', x: 19280 },
        { t: 'passeur', x: 20300 },
      ],
    },
    // ---------------------------------------------------------- ZONE 4 · LA TRAVERSÉE EN BARQUE (environ cinq minutes)
    barque: {
      type: 'barque', longueur: 25500, vitesse: 112,   // 20 déc. : traversée raccourcie (environ 3 min 45 ; Z ou Maj pour accélérer hors dialogue)
      musique: 'refuge', ambiance: 'riviere',
      // les parties du dialogue commencent quand la barque passe ces distances (la barque attend la fin d'une partie avant la suivante)
      parties: [{ x: 1400, dialogue: 'barque2' }, { x: 7600, dialogue: 'barque3', musique: 'terminus' }, { x: 18200, pensee: 'vivante' }, { x: 20000, pensee: 'villages' }, { x: 23300, musique: 'refuge' }, { x: 24500, dialogue: 'barque4' }],
      // ce qui passe sur l'autre rive : forêt, villages en ruine, forêt brûlée, brume, la rive d'arrivée
      rive: [
        { x: 2500, nom: 'ruine basse', h: 240 }, { x: 5200, nom: 'ruine tour escalier', h: 560, sombre: 0.25 }, { x: 7400, nom: 'tombe socle', h: 200 },   // 20 déc. : rien de déjà vu ailleurs dans le niveau
        { x: 10300, nom: 'muret mousse', h: 200 }, { x: 11600, nom: 'tombe 04', h: 210 }, { x: 13200, nom: 'ruine arche mousse', h: 480 }, { x: 14600, nom: 'tombe 02', h: 190 },
        { x: 16000, nom: 'arbre mort 01', h: 720, brule: true }, { x: 16900, nom: 'arbre mort 02', h: 640, brule: true }, { x: 17800, nom: 'arbre mort 03', h: 760, brule: true },
        { x: 18700, nom: 'ruine arche 02', h: 420, brule: true }, { x: 19600, nom: 'arbre mort 01', h: 680, brule: true, miroir: true }, { x: 20600, nom: 'arbre mort 02', h: 760, brule: true },
        { x: 21500, nom: 'ruine basse', h: 260, brule: true, miroir: true }, { x: 22600, nom: 'arbre mort 03', h: 700, brule: true }, { x: 23800, nom: 'arbre mort 01', h: 620, brule: true },
        { x: 26000, nom: 'ruine fenetre', h: 460, sombre: 0.35 }, { x: 28800, nom: 'lanterne arbre 02', h: 320 },
      ],
      brulee: [11000, 19500],   // la forêt de l'autre rive est brûlée entre ces distances
    },
    // ---------------------------------------------------------- ZONE 5 · LA FORÊT DU ROI DES CERFS
    cerfs: {
      type: 'foret', x0: 0, x1: 43200, depart: 650,
      musique: 'magique', ambiance: 'foret',
      reliefs: [{ x: 3800, demi: 700, h: 80 }, { x: 17500, demi: 900, h: 70 }, { x: 28000, demi: 800, h: 90 }],
      calmes: [[13000, 16000], [36500, 43200]],
      objets: [
        { t: 'reprise', x: 700 },
        { t: 'pensee', x: 1000, cle: 'differente', expression: 'doute' },
        { t: 'lanterne', nom: 'lanterne arbre 01', x: 2400, h: 640 }, { t: 'image', nom: 'ruine fenetre', x: 4600, h: 1100, plan: 'fond', p: 0.55, sombre: 0.2 },
        { t: 'bete', espece: 'Lapin', x: 1800, comportement: 'craintif' },
        { t: 'bloc', nom: 'roche mousse 01', x0: 3000, x1: 3300, haut: 140, style: 'roche' },
        { t: 'bloc', nom: 'roche fleurs', x0: 5300, x1: 5650, haut: 190, style: 'roche' }, { t: 'plateforme', x0: 5750, x1: 6250, y: 320, style: 'tronc' },
        { t: 'bete', espece: 'Renard', x: 6900, comportement: 'curieux' }, { t: 'pose', espece: 'herisson', x: 8200, pose: 1 },
        { t: 'voix', x: 7600, volume: 0.12 },   // la voix, encore lointaine (les cerfs d'ici sont retirés)
        { t: 'lanterne', nom: 'lanterne arbre 02', x: 7100, h: 600 },
        { t: 'image', nom: 'maison champignon', x: 9300, h: 700, plan: 'fond', p: 0.6, sombre: 0.3 },
        { t: 'ennemi', type: 'loup', x: 10000, zone: [9300, 10900] },
        { t: 'ennemi', type: 'blaireau', x: 11600, zone: [11100, 12300] },
        { t: 'image', nom: 'ruine arche 01', x: 12600, h: 1000, plan: 'fond', p: 0.58, sombre: 0.2 },
        { t: 'reprise', x: 12900 },
        // la clairière des cerfs et le roi des cerfs
        { t: 'cerfs', x: 14200 },
        { t: 'musique', x: 13900, nom: 'sanctuaire', volume: 0.45 },
        // les animaux s'enfuient, de plus en plus nombreux, puis la grande fuite
        { t: 'fuyards', x0: 16200, x1: 21600 },
        { t: 'pensee', x: 18000, cle: 'effraie', expression: 'inquietude' },
        { t: 'reprise', x: 19500 },
        { t: 'debandade', x: 22000 },
        { t: 'lanterne', nom: 'lanterne arbre 01', x: 20300, h: 620 },
        { t: 'reprise', x: 24200 },
        // la bifurcation : Nomène s'en va par un autre sentier
        { t: 'bifurcation', x: 26000 },
        { t: 'pensee', x: 29000, cle: 'inquietante', expression: 'inquietude' },
        { t: 'lanterne', nom: 'lanterne arbre 02', x: 30200, h: 620 },
        { t: 'bloc', nom: 'roche mousse 03', x0: 30800, x1: 31100, haut: 130, style: 'roche' },
        { t: 'reprise', x: 32600 },
        // l'ours
        { t: 'ours', x: 34600, arene: [33300, 36400] },
        // la statue de la déesse
        { t: 'pensee', x: 38300, cle: 'voixVient', expression: 'doute' },
        { t: 'statue', x: 41300 },
      ],
    },
  },
};
