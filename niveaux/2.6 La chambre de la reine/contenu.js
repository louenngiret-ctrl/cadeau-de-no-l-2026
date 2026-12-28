/* =====================================================================
   NIVEAU 2.6 · LA CHAMBRE DE LA REINE · bloc de contenu
   Niveau 4 de Cacasouille. Tout ce qui peut changer se règle ici, sans toucher au code :
   textes, places, durées, force des ennemis. En mètres (x = sens de la marche, vers la gauche de l'image).
   Le journal et les répliques marquées LOUENN sont au mot près. Les autres textes sont de Claude, à valider.
   Généré par outils/niveau 2.6/contenu.py (on peut aussi le modifier directement).
   ===================================================================== */
const CONTENU = {
  id: '2.6', nom: 'La chambre de la reine', version: 'v0.5',
  titre: { numero: 4, nom: 'La chambre de la reine' },
  artefact: 'Principal n°3', secondaires: ['Secondaire n°2', 'Secondaire n°3'],   // messages envoyés à « Cadeau Noël »

  reglages: {
    vie: 5, invincible: 1.5, marche: 2.7, course: 4.4, marche3d: 2.8,           // mètres par seconde
    saut: { hauteur: 1.2, duree: 0.8 }, souris: 0.0023,
    epee: { portee: 1.95, degats: [1, 1, 2] }, onde: { rayon: 4.2, recharge: 6, degats: 1 },
    esquive: { vitesse: 9.6, duree: 0.40, invincible: 0.32, recharge: 0.55 },
    // coups encaissés : 4 dans la salle d'armes, 6 pour le guetteur, 7 pour le cuisinier, 5 pour la garde royale
    chevalier: { pv: 3, vitesse: 1.6, annonce: 0.85, ecrase: 0.9, ouverture: 1.2, precharge: 0.8, charge: 6.4, repos: [1.7, 2.7] },
    guetteur: { pv: 4 }, cuisinier: { pv: 11, vitesse: 2.1, annonce: 0.62, vol: 6.4 }, garde: { pv: 4, cadence: 1.8 },
    sons: { voix: 3.4 }, musique: 0.62, ambiance: 0.8,   // les pistes sont déjà mises au même niveau (−16 à −19 LUFS)
  },
  // ------------------------------------------------------------ images et musiques du niveau
  images: ['carnet ferme', 'carnet ouvert', 'carnet couverture', 'boite figurine', 'dessin chat', 'tableau pique nique', 'page lignee', 'dessin heros', 'heros soleil', 'heros couronne', 'heros plume', 'heros luth', 'heros dague', 'heros etoile', 'gribouillis 1', 'gribouillis 2', 'gribouillis 4', 'gribouillis 5', 'gribouillis 6', 'gribouillis 7', 'oeil G baisse', 'oeil D baisse', 'lecture mains', 'carnet mains'],
  musiques: ['couloir', 'cachots', 'combat', 'elevation', 'cuisine', 'trone', 'bataille', 'flanerie', 'boite', 'tendre', 'immense', 'ame', 'nostalgie', 'reste', 'espoir', 'promesse', 'enquete', 'portail', 'aube'],
  ambiances: ['air feu', 'air ronron', 'air coeur', 'air machine', 'air gouttes', 'air nuit'],   // plus aucun souffle ni tic-tac en continu (LOUENN, 28 déc.)
  // ------------------------------------------------------------ les lieux et leur place dans le monde [x, y, z]
  lieux: { couloir: [0, 0, 0], armes: [30, 0, 0], cachots: [50, 0, 0], ascenseurs: [200, 0, 0], cabine: [300, 0, 0], remparts: [400, 0, 0], reserve: [500, 0, 0], cuisine: [519, 0, 0], escalier: [600, 0, 0], trone: [650, -18, 0], tour: [800, 0, 0], chambre: [800, 16, -11.6] },
  zones: {
    donjon: { lieux: ['couloir', 'armes', 'cachots'], x0: 0, x1: 90, cam: [-1.2, 90],  expo: 1.55 },
    ascenseurs: { lieux: ['ascenseurs'], x0: 200, x1: 216, expo: 1.5 },
    cabine: { lieux: ['cabine'], x0: 298, x1: 302, expo: 1.5 },
    remparts: { lieux: ['remparts'], x0: 400.2, x1: 436.4, cam: [394, 441], expo: 1.25, brume: [0.30, 0.20, 0.17], uBrume: 0.0 },
    cuisines: { lieux: ['reserve', 'cuisine'], x0: 500, x1: 541, pas: 'pierre', expo: 1.5 },
    escalier: { lieux: ['escalier', 'trone'], x0: 597.2, x1: 656, cam: [596.4, 694], expo: 1.5 },
    trone: { lieux: ['escalier', 'trone'], x0: 648.5, x1: 694, cam: [646, 694], sol: -18, pas: 'pierre', expo: 1.5 },
    tour: { lieux: ['tour', 'chambre'], vue: '3d', x0: 797, x1: 803, expo: 1.6 },
    chambre: { lieux: ['tour', 'chambre'], vue: '3d', x0: 794, x1: 806, expo: 1.42 },
  },

  // ------------------------------------------------------------ pensées (LOUENN : au mot près ; les autres : Claude)
  pensees: {
    couloir: 'Le chat ralentit... Il ne me fuit plus...',                                   // LOUENN
    armes: 'Une salle d’armes... Mais où m’emmène ce chat ?',                                // LOUENN
    arrete: 'Il s’est arrêté... Que regarde-t-il ?',                                         // LOUENN
    mur: 'Un... faux mur ?! Il vient d’activer un passage secret ?!',                        // LOUENN
    attends: 'Eh, attends-moi !',                                                            // LOUENN
    ascenseurs: 'Ce sont des ascenseurs... Tu m’as menée ici pour que je prenne l’un de ces ascenseurs ?',   // LOUENN
    remparts: 'Attends, on est dans le château ?! On est montés aussi haut ?!',              // LOUENN
    trone: 'Cassie... D’avoue tout... Ce nom m’est familier... C’était donc elle, l’ancienne reine de Tout Whippin, à l’époque où le continent ne formait encore qu’un seul et unique royaume. La reine à qui Violetta obéissait...',   // LOUENN
    secrete: 'Encore une porte secrète !',                                                   // LOUENN
    bibliotheque: 'Décidément, les entrées secrètes... Où m’as-tu emmenée, petit chat ?',    // LOUENN
    rallume: 'Cette ville est abandonnée depuis si longtemps... Alors pourquoi ses lumières se rallument-elles, une par une ? Et si c’étaient les artefacts qui réveillaient sa magie ?',   // idée de LOUENN (28 déc., 14 h 17), mots à valider
    fenetre: 'Je suis tout en haut du château... C’est... immense... Mais où suis-je, à la fin ?',   // LOUENN
    portail: ["Était-ce donc vrai ? Comme le racontait la légende, la réunion des trois artefacts suffisait-elle à ouvrir un passage vers le monde des souvenirs, ce fameux univers-bulle dont parlait Cassie ?", "Roromanus a-t-elle réussi à retrouver les autres artefacts de son côté ? Les a-t-elle tous réunis ?"],   // LOUENN
  },
  // ------------------------------------------------------------ plaques de la salle du trône
  portraits: [
    { cle: 'roi 1', plaque: 'Anonyme', sous: 'Premier roi de Tout Whippin' },
    { cle: 'roi 2', plaque: 'Gad’Éclaté', sous: 'Deuxième roi de Tout Whippin' },
    { cle: 'roi 3', plaque: 'Élie Cémon', sous: 'Troisième roi' },
    { cle: 'roi 4', plaque: 'Kev À Dents', sous: 'Quatrième roi' },
    { cle: 'roi 5 et 6', plaque: 'Éric et Rançy', sous: 'Cinquième et sixième rois' },
    { cle: 'roi 7', plaque: 'Sandrina D’avoue tout', sous: 'Septième reine de Tout Whippin' },
  ],
  trones: ['Prince Timénéo', 'Cassie D’avoue tout', 'Prince Enzonéoo'],
  messages: { esquive: 'Esquive parfaite !', bascule: 'Il bascule par-dessus le créneau !', renvoi: 'Renvoyé !', lune: 'Une lune retrouvée', saute: 'Il charge : saute !', carnet: 'Carnet d’indices : Tab', chat: 'Appeler le chat : C', tresor: 'Artefact trouvé' },

  // ------------------------------------------------------------ dialogues
  dialogues: {
    carnet1: [['C', "Qu'est-ce que c'est ?", { expression: 'surprise', plan: 1 }]],
    carnet2: [['C', "C'est une sorte de journal secret ?", { expression: 'neutre', plan: 1 }]],
    carnet3: [['C', "Cassie... C'était un journal à la reine... Attends une minute.", { expression: 'doute', plan: 1 }], ['C', "On est dans la chambre de l'ancienne reine ?!", { expression: 'surprise', plan: 2, geste: 'surprise' }], ['C', "Pourquoi nous sommes dans cette chambre, petit chat ? Que veux-tu me dire, à la fin ?", { expression: 'inquietude', plan: 3 }]],
    carnet4: [['C', "Bon... Je vais lire ce journal.", { expression: 'fierte', plan: 1 }]],
    chat1: [['C', "Ce chat… C’était toi, n’est-ce pas ?", { expression: 'triste', plan: 1 }]],
    chat2: [['C', "La personne que tu attendais depuis tout ce temps… c’était moi…", { expression: 'triste', plan: 1 }], ['C', "Tu attendais quelqu’un capable de retrouver les artefacts et de reconstituer le Médaillon des Merveilles… Quelqu’un qui pourrait enfin faire la lumière sur ce passé oublié.", { expression: 'neutre', plan: 2 }], ['C', "Toi aussi, tu veux connaître la vérité… Retrouver les souvenirs de ceux qui t'ont précédé…", { expression: 'triste', plan: 3 }], ['C', "Tu espères retrouver ta mère… Tu veux pouvoir la rejoindre, de l’autre côté…", { expression: 'triste', plan: 4 }]],
    promesse1: [['C', "Alors, écoute-moi bien, petit chat… Je te fais une promesse !", { expression: 'fierte', plan: 1 }], ['C', "Roromanus et moi, nous reconstituerons le Médaillon des Merveilles et nous percerons les secrets qu'il renferme !", { expression: 'fierte', plan: 2 }], ['C', "Nous retrouverons les souvenirs perdus, nous découvrirons ce qui s'est réellement passé ce jour-là… Le jour de l'Effacement !", { expression: 'fierte', plan: 3 }], ['C', "Nous découvrirons pourquoi notre monde est devenu une prison… Pourquoi des êtres venus d'autres mondes se retrouvent ici… Et ce qui se cache derrière tous ces mystères !", { expression: 'colere', plan: 4 }], ['C', "Nous révélerons la vérité à tous les habitants de Tout Whippin ! Et nous libérerons enfin ce royaume des secrets qui l'emprisonnent depuis si longtemps !", { expression: 'joie', plan: 5 }]],
    promesse2: [['C', "Et toi, petit chat…", { expression: 'sourire', plan: 1 }], ['C', "Quand tout sera terminé, tu pourras enfin te reposer auprès de ton ancienne maîtresse.", { expression: 'triste', plan: 2 }]],
    promesse3: [['C', "…", { expression: 'surprise', plan: 1 }], ['C', "Attends…", { expression: 'doute', plan: 1 }]],
    promesse4: [['C', "MAIS ATTENDS !", { expression: 'surprise', plan: 1 }], ['C', "Elle a écrit qu'elle avait caché l'un de ses artefacts dans sa chambre !", { expression: 'surprise', plan: 2 }], ['C', "Ça veut dire que…", { expression: 'doute', plan: 3 }], ['C', "Il me reste un artefact à trouver… ET IL EST ICI !", { expression: 'joie', plan: 4 }]],
  },
  // ------------------------------------------------------------ le journal de Cassie (LOUENN, au mot près). *…* = italique, **…** = appuyé
  journal: [
    { n: 1, texte: [
      "*Cher journal*",
      "Je n'en peux plus de ce château, de ses interminables couloirs, de ses règles absurdes et de tous ces regards posés sur moi. Ici, chaque geste est surveillé, chaque parole doit être pesée. Je n'ai même plus l'impression de vivre ma propre vie.",
      "Mère ne cesse de me rappeler mes responsabilités. Selon elle, je dois me préparer à prendre sa succession, apprendre à gouverner, à diriger, à devenir une reine digne de ce royaume. Mais je n'en ai aucune envie ! Pourquoi personne ne me demande jamais ce que *moi*, je souhaite devenir ?",
      "Je sais que je devrais être reconnaissante pour tout ce que j'ai… Pourtant, plus les jours passent, plus cette couronne me semble lourde, et plus j'ai envie de tout abandonner.",
      "J'aimerais simplement pouvoir partir, ne serait-ce qu'un instant, et découvrir ce qu'il existe au-delà de ces murs…",
      "*Est-ce vraiment trop demander ?*",
    ], reactions: ["Hmm… Cette reine portait déjà un lourd fardeau dans sa jeunesse, à en juger par ces premières lignes… Je vais avancer un peu dans ma lecture."] },
    { n: 32, texte: [
      "*Heureusement qu'Ayou est là…*",
      "Je crois sincèrement que sans elle, Louenn et Chloé, j'aurais déjà trouvé un moyen de m'enfuir de cette capitale ! Ce sont les seules personnes qui rendent mes journées ici un peu plus supportables. Ayni a toujours le don de me remonter le moral, même lorsque j'ai l'impression que tout s'écroule autour de moi.",
      "Je ne sais vraiment pas ce que je ferais sans eux… Ils sont devenus bien plus qu'un simple groupe d'amis à mes yeux.",
      "L'année prochaine, je pourrai enfin quitter ce château pour étudier à leurs côtés, à l'Académie de Saint Jo Gang-Gang ! Rien que d'y penser, j'ai du mal à tenir en place. Plus de cérémonies interminables, plus de leçons sur mes futures responsabilités royales… Juste nous, nos études et un peu de liberté, enfin !",
      "J'ai tellement hâte… Pour une fois, j'ai l'impression que quelque chose m'attend ailleurs que sur ce trône.",
    ], reactions: ["Attends… Elle parle d’Ayni ? D’Ayni Vagari… notre déesse ? C’est impossible… Pourquoi ce nom apparaît-il dans son histoire ? Il faut que je continue."] },
    { n: 35, texte: [
      "*Aujourd'hui, j'ai passé l'après-midi avec Ayni Vagari. Nous avons improvisé un pique-nique à l'écart de la ville.*",
      "C'était une journée toute simple, et pourtant, je crois que je ne l'oublierai pas de sitôt. Ayni avait apporté quelques petites choses à manger, et nous avons passé des heures à discuter de tout et de rien. Elle a cette façon bien à elle de rendre le monde un peu moins lourd.",
      "À un moment, elle s'est mise à rire, la bouche pleine, après avoir renversé presque tout son jus sur sa robe. J'ai ri aussi… probablement un peu trop longtemps pour une histoire aussi ridicule.",
      "Je ne sais pas vraiment ce qui m'arrive ces derniers temps. Je me surprends à chercher sa présence du regard, à espérer qu'elle soit là lorsque j'entre dans une pièce. Et quand nos chemins se séparent, j'ai toujours l'impression que la journée se termine un peu trop tôt.",
      "C'est étrange… Je crois que je pourrais passer des journées entières à ne rien faire, du moment qu'elle est là.",
      "J'espère simplement que dans quelques mois, à l'Académie, nous aurons encore beaucoup de journées comme celle-ci.",
      "*J'ai peut-être trouvé quelque chose qui me donne davantage envie de rester dans cette capitale… Ayni Vagari… qu'est-ce qu'elle est belle...*",
    ], reactions: ["Elle connaissait réellement Ayni Vagari… Elles étaient amies ? Alors… notre déesse a bel et bien existé, il y a plus d’un millénaire…"] },
    { n: 76, texte: [
      "Je tremble… j'arrive pas à tenir cette fichue plume.",
      "Elle les a tués. Tous les cinq. Je les ai vus… je les ai vus tomber… et après on l’a piégée, et poussée… dans ce trou… cet abîme sans fond…",
      "Pourquoi… pourquoi elle a fait ça…?",
      "Ce matin encore… elle riait. Elle était là, avec nous. Ayni… c'était Ayni, je l'ai vue, je lui ai parlé… quelques heures seulement… quelques heures et…",
      "Non.",
      "Non non non.",
      "C'était pas elle. Ça pouvait pas être elle. Je refuse. Je refuse de croire que c'est elle qui a fait ça. Elle ne pouvait pas… pas à nous…",
      "J'arrive plus à… mes mains… elles tremblent tellement…",
      "Celle qui a fait ça n'était pas Ayni.",
      "C'était autre chose.",
      "Un monstre... un Fléau...",
      "C'ÉTAIT LE FLÉAU.",
      "Je veux rentrer au royaume... demain on retraverse un portail… je veux que tout redevienne comme avant… je veux retrouver Ayni…",
      "Mais elle… elle est où maintenant…?",
      "Pourquoi…?",
    ], reactions: ["… Wow… Je… je ne m’attendais pas à ça…", "Ayni aurait trahi ses propres compagnons… Mais pourquoi ? Que s’est-il réellement passé entre eux ?"] },
    { n: 89, texte: [
      "C'est encore étrange de l'écrire… Je suis reine maintenant. Je crois que je ne m'y habituerai jamais vraiment. Mère continue de me donner son avis sur ma manière de gouverner, évidemment. Elle trouve toujours quelque chose à redire, mais je suppose que c'est sa façon de me rappeler que j'ai encore beaucoup à apprendre.",
      "Notre groupe a énormément évolué depuis nos débuts. Nous avons le Coin Shammalow maintenant, comme Romanus a décidé de baptiser notre base (Je n'aurais certainement pas choisi ce nom, mais impossible de lui faire entendre raison). Au moins, nous avons désormais un véritable endroit où nous retrouver.",
      "Nous sommes devenus une équipe bien établie. On nous confie maintenant des missions de grande envergure. C'est assez fou quand je repense à nos premières aventures…",
      "Mais avec tout ce que nous avons traversé, je me suis fait une promesse : plus personne ne mourra sous ma responsabilité. Je ne laisserai pas une nouvelle tragédie se produire. Je ne le supporterais pas.",
      "J'ai parlé à Roxane hier. Elle s'occupera du plan stratégique pour la mission de demain. Je lui fais confiance, elle sait ce qu'elle fait.",
    ], reactions: ["Elle a été couronnée, puis est devenue une héroïne… Attends… Les héros dont elle parle… Ce sont bien ceux de la légende représentée sur la fresque ! C’est incroyable… Cette reine faisait elle-même partie de cette ancienne légende. Ces héros ont réellement existé… Toute cette histoire n'était donc pas qu'un mythe !"] },
    { n: 132, texte: [
      "Je n'arrive toujours pas à croire ce qui vient de se passer…",
      "Je viens tout juste de terminer une réunion. Edwige est revenue nous adresser son message : elle est de retour.",
      "Personne n'a vraiment réussi à garder son calme. Les rapports arrivent de partout, les attaques ont touché plusieurs régions du royaume par des créatures d'autres mondes, et les témoignages se ressemblent tous. Ce n'est pas une coïncidence. C'est elle. Ayni est derrière tout ça.",
      "Cinq ans… Cinq ans qu'on essaie de comprendre, de reconstruire, de vivre avec ce qui s'est passé. Et maintenant, elle serait de retour. Mais cette fois-ci, c’est tout le royaume qu’elle menace, elle attaque des civils... Pas seulement nous.",
      "On n'a plus le choix. Nous allons retourner dans la Zone Interstitielle, comme il y a cinq ans. Cette fois, nous savons ce qui nous attend. Du moins, je crois…",
      "La décision a été prise pendant la réunion au Palais forêt : nous partirons pour la retrouver et mettre un terme à tout ça. Définitivement. Je ne peux pas laisser le royaume continuer à vivre sous cette menace.",
      "Monsieur Faux Zé doit annoncer notre départ sur la Grande Place dans trois heures.",
      "Je ne veux perdre personne. Pas encore.",
      "Il faut que j'y aille. On m’attend.",
    ], reactions: ["C’était… la dernière page…", "Ils sont partis affronter leur destin, en sachant peut-être qu’ils n’en reviendraient jamais… Mais ont-ils réellement retrouvé Ayni ? Qu’ont-ils découvert là-bas ? Et surtout… quelle vérité se cache derrière tout cela ?", "Non… Il me manque quelque chose. Je dois revenir en arrière."] },
    { n: 131, texte: [
      "J'ai un mauvais pressentiment depuis quelques jours… Je n'arrive pas vraiment à l'expliquer, mais quelque chose ne tourne pas rond.",
      "Romanus aussi semble préoccupée. Ses dons divinatoires lui ont montré des images assez terrifiantes : des flammes, des terres ravagées… et l'arrivée d'un grand fléau. Je ne sais pas exactement ce qu'elle a vu, ni quand cela doit arriver, mais je crains le pire.",
      "Et si… elle revenait vers nous ?",
      "Rien que d'y penser, j'en ai froid dans le dos. Je ne sais pas si je serais capable de revivre tout ça. Et cette fois, la possibilité de perdre les miens, de perdre toute notre équipe… C'est une pensée que je n'arrive même pas à supporter.",
      "C'est pour cette raison que Romanus et moi avons décidé de prendre nos précautions. Nous avons travaillé ensemble à la création d'un système mémoriel. Une sorte de refuge pour nos souvenirs, au cas où le pire finirait par arriver.",
      "Nous avons créé un médaillon capable de s'activer grâce à nos artefacts les plus précieux. Il est dissimulé dans un univers-bulle, quelque part entre le Multivers et notre royaume, à l'abri de tout ce qui pourrait nous atteindre.",
      "Si nous venions à disparaître, j'ai demandé aux membres restants de la Couronne, à ma mère et à mes frères notamment, de retrouver les artefacts et d'activer le médaillon.",
      "Ainsi, même si nous ne sommes plus là, il restera quelque chose de nous. Nos souvenirs, nos aventures, nos erreurs… tout ce qui a fait de nous ce que nous sommes. Je veux que les générations futures puissent savoir que nous avons existé, qu'elles puissent se souvenir de nous et, surtout, continuer d'espérer.",
      "Romanus m'a expliqué que sans nous, le royaume risquerait de s'effondrer. Je lui ai répondu qu'elle avait décidément une bien haute opinion de notre petite bande… C'est assez narcissique, quand on y pense !",
      "Mais, à bien y réfléchir, ces cinq dernières années, nous avons tout de même réussi à apporter une paix considérable au royaume. Je ne sais pas ce qu'il adviendrait de tout cela sans nous… ni même sans les autres.",
      "Alors oui, ce médaillon est une sécurité. Une dernière trace de notre passage, au cas où nous ne pourrions pas revenir.",
      "J'espère sincèrement qu'il ne servira jamais.",
      "Mais si un jour quelqu'un tombe sur ces pages, j'aimerais qu'il sache une chose : nous aurons au moins essayé de laisser quelque chose derrière nous.",
      "**PS : j’ai caché un de mes artefacts dans ma chambre :)**",
    ], reactions: ["… Alors c’était donc ça… Ça explique tellement de choses…", "Les artefacts… Le Médaillon des Merveilles… Tout a été créé par cette reine et par cette certaine Romanus… Ce sont elles qui sont à l’origine de la légende du médaillon…", "Tout est réel… La légende, les artefacts, les héros… Tout…", "Si… si tout cela est vrai, alors…"] },
  ],
  // ------------------------------------------------------------ la chambre : ce que chaque objet raconte (textes de Claude, à valider)
  chambre: {   // LOUENN, dossier des bulles du 28 décembre : aucune autre pensée dans la chambre
    bureauTiroir: 'Un tiroir coincé… ! Tiens… une facture ?',
    biblio: 'Il y a des romans d’aventure… et derrière, des traités de droit, neufs, on dirait qu’elle n’y a jamais touché.',
    photoDos: 'Le jour que je n’oublierai pas.',
    valise: 'Une valise, cachée sous le lit. Une corde de draps, deux pommes sèches, une carte. Elle a vraiment failli partir.',
    armoire: 'Des robes, une cape, un haut-de-forme et un éventail de plumes. La reine montait sur scène ?!', armoireFond: 'Et derrière les robes… sept boîtes de bois peint.',
    coffre: 'Une longue-vue, une carte de l’océan, un crochet de pirate en carton. Elle rêvait d’être ailleurs.',
    portrait: 'La mère, les deux frères. Et elle, au centre… c’est l’ancienne reine ?… on dirait moi.',
    vitrine: 'Sept socles, mais il n’y a que six figurines.', vitrineApres: 'Soleil, couronne, plume, luth… dague, étoile. Et au milieu, un arc, sans figurine.',
    dessins: 'Le petit chat… et à côté, sept personnages.', colliers: 'Deux laisses de chiens pendues : Pixel et Jack.',
    lapins: 'Deux lapins de bois, usés à force d’être caressés.', patins: 'Des patins à glace. Les lames sont encore affûtées.',
    gamelle: 'Pearl… C’est ton nom, petit chat ?',                                   // Claude, à valider (28 déc. : « rajoute un truc pour la gamelle de Pearl »)
  },
  // ------------------------------------------------------------ l'enquête (séquence 16)
  enquete: {
    indices: {
      vitrine: { titre: 'La vitrine', texte: 'Sept socles, six figurines.' },
      dessin: { titre: 'Le deuxième dessin', texte: 'Sept petites figurines en rang. La dernière est en pointillés.' },
      facture: { titre: 'La facture', texte: '« Sept figurines et leurs boîtes. Pour la septième boîte, un double fond, comme convenu. Discrétion assurée. »' },
      boites: { titre: 'Les boîtes d’origine', texte: 'Sept boîtes de bois peint. Les emblèmes sont à demi effacés.' },
      photo: { titre: 'La photo du pique-nique', texte: 'Deux ombres sur une nappe. Au dos : « Le jour que je n’oublierai pas. »' },
    },
    deductions: [
      { question: 'Que collectionnait Cassie ?', bonnes: ['vitrine', 'dessin', 'facture'], combien: 2, reponse: 'Des figurines ! Sept, comme les héros de la légende.', faux: { boites: 'Des boîtes ? Non… Ce qui compte, c’est ce qu’il y avait dedans.', photo: 'Un pique-nique, ça ne se collectionne pas.' } },
      { question: 'Laquelle cache quelque chose ?', bonnes: ['vitrine', 'facture'], combien: 2, reponse: 'Celle qui n’est plus là. La seule qu’elle ne pouvait plus regarder.', faux: { dessin: 'Le dessin montre qu’elle manque, mais pas qu’elle cache quelque chose.', boites: 'Oui, dans une boîte… mais laquelle ?', photo: 'Cette photo dit quand. Pas laquelle.' } },
    ],
    boites: [
      { embleme: 'soleil', texte: '« Elle a refusé la première version : pas assez divine. »' }, { embleme: 'couronne', texte: 'Vide, avec un mot : « Celle-ci me ressemble trop. »' },
      { embleme: 'plume', texte: 'Une plume, et un brouillon plié en huit.' }, { embleme: 'luth', texte: 'Une corde cassée, gardée comme une relique.' },
      { embleme: 'dague', texte: '« Roxane l’a rendue. Elle trouvait le nez trop long. »' }, { embleme: 'etoile', texte: 'Des miettes.' }, { embleme: 'arc', texte: 'Le couvercle résiste : deux petites molettes à chiffres.' },
    ],
    vers: 'Le jour que je n’oublierai pas.', code: [3, 5],
    pensees: { debut: 'Elle a caché un artefact ici. Cherchons ce qu’elle collectionnait…', assez: 'J’ai assez d’indices pour réfléchir. Je vais relire mon carnet !', boites: 'Sept boîtes, et des emblèmes sur les socles de la vitrine. Il faut que je les compare.', arc: 'L’arc… c’est celle qui n’a plus de figurine.', mauvais: 'Ça tourne, mais rien ne bouge. « Le jour que je n’oublierai pas »… Quel jour ?', page: 'Elle l’a écrit dans son journal. La page a un numéro !', ouvert: 'La boîte a un double fond…' },
    manque: 'Il me faut encore des indices pour répondre.', vide: 'Rien pour l’instant.',
    // aide : trois niveaux, quand on appelle le chat (C) ou qu'on cherche depuis longtemps
    aide: { vitrine: 'Cette vitrine… Compte les socles.', dessin: 'Le carnet de Cassie est resté ouvert sur ses dessins.', facture: 'Et si je fouillais les tiroirs de son bureau ?', boites: 'L’armoire est bien profonde, pour si peu de robes.', photo: 'Il y a une photo sur la coiffeuse.', deduire: 'Réfléchissons : j’ouvre le carnet d’indices.', poser: 'Je sors les sept boîtes de l’armoire, et je les pose sur la table.', choisir: 'Quel emblème n’a plus de figurine dans la vitrine ?', code: 'Page 35 : « je crois que je ne l’oublierai pas de sitôt ». Trois, puis cinq.' },
  },
};
