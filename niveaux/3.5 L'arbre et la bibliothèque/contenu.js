/* =====================================================================
   NIVEAU 3.5 · L'ARBRE ET LA BIBLIOTHÈQUE · niveau 3 de Roromanus
   Tout ce qui se retouche est ici : textes, choix, réglages, indices.
   Qui parle : R Roromanus, N le comte Nu, G le Globe, P Plume, E Encrier,
   L la Loupe, S l'Escabeau, A Arwenou. { plan: 'x' } = cadrage appelé sur la réplique.
   { choix: [['réponse', 'suite'], …] } joue la suite puis reprend le fil.
   { questions: [['question', 'suite'], …], fin: '…' } : questions facultatives, on en pose autant qu'on veut.
   Textes de Louenn (24 déc.), fautes de frappe corrigées ; « + » en fin de ligne = ajout de Claude, à valider.
   ===================================================================== */
window.CONTENU = {
  titre: { numero: 3, nom: 'L’arbre et la bibliothèque', fin: 'Niveau 3 terminé', rejouer: 'Rejouer' },
  reglages: {
    vie: 5, marche: 2.35, course: 4.6, saut: { hauteur: 0.95, duree: 0.62 }, esquive: { vitesse: 7.4, duree: 0.38, invincible: 0.32, recharge: 0.55 }, souris: 0.0026,
    sons: { voix: 3.4, habitants: 0.62, ambiance: 0.30, conte: 0.30, conseil: 0.28, enigme: 0.30, chapelle: 0.32, combat: 0.42, arwenou: 0.42, souvenirs: 0.34, fin: 0.42 },
    automate: { vie: 6, vieRoro: 5, posture: 0.85, fenetre: 0.95, parfait: 0.28, resserre: 0.08, ouverture: 1.9, feinte: 4, enchaine: 2 },   // posture à lire, puis fenêtre du « ! » (secondes) ; il feinte à partir de 4 traits de vie, enchaîne à partir de 2
    arwenou: { pv: 30, paliers: [24, 18, 12, 6, 0] },   // cinq temps : les traits de sa barre
    boite: { rayon: 5, recharge: 11 },
  },
  messages: {
    epr: ['Recommencer l’épreuve', 'Quitter l’épreuve'], eprC: ['Recommencer cette manche', 'Recommencer le combat'], eprAide: 'Quitter, recommencer', eprEncre: 'ÉCHAP : QUITTER', quitte: 'Tu peux revenir quand tu veux', refait: 'On repart de zéro', sonner: 'Sonner', sonner2: 'Sonner plus fort',
    parler: 'Parler', lire: 'Lire', ouvrir: 'Ouvrir', regarder: 'Regarder', assembler: 'Assembler', registre: 'Consulter le registre', manuel: 'Lire le manuel', combat: 'Entrer dans la salle de combat', socle: 'Tourner les figures', cle: 'Prendre la clé', reprendre: ['Reprendre', 'Recommencer le niveau'], secrete: 'Pousser le rayonnage', stele: 'Observer la stèle', epreuve: 'Tenter l’épreuve', porte: 'Ouvrir la grande porte', etagere: 'L’étagère de la déesse', escabeau: 'Déplacer l’Escabeau',
    indice: ['Indice : le symbole du hibou', 'Indice : le mécanisme du socle', 'Indice : l’emplacement de la statue'], artefact: 'Artefact trouvé : le Miroir du Soleil', portes: 'Les portes se referment !', reprise: 'On reprend !', remis: 'Tout est revenu à sa place', aideStatue: 'Les filles regardent leur mère. La mère lève les yeux vers le hibou.', protegee: 'Son sceptre pare tout. Attends qu’elle s’essouffle.', ouverte: 'Elle reprend son souffle : frappe !', renvoye: 'Un livre renvoyé !', serie: 'Trois coups d’affilée !', parfaite: 'Esquive parfaite', nom: ['Arwenou', 'déesse des sentiments'], titreA: ['LA GARDIENNE DE LA BIBLIOTHÈQUE', 'LA DÉESSE DES SENTIMENTS'], boite: 'Boîte du Soleil', boitePrete: 'Boîte du Soleil : prête', gestes: ['Frapper', 'Esquiver', 'Sauter'], souris: 'Clique pour regarder autour de toi', rail: 'Il n’a pas la place de rouler', sens: 'Ses roues ne vont pas dans ce sens', coince: 'Il bouche le document… F pour annuler.',
    objectifs: { accueil: 'Va jusqu’au comptoir d’accueil', sonner: 'Sonne pour réveiller Codex', epreuves: 'Trois épreuves, dans l’ordre que tu veux', carto: 'Retourne voir le Globe, salle de cartographie', statue: 'Trouve la statue, dans l’aile ouest', porte: 'Ouvre la grande porte', combat: 'Entre dans la salle de combat' },
  },
  titres: { livres: 'Les tomes de la déesse', gardien: 'Le gardien d’entraînement', archives: 'Les rails des archives' },
  emotions: { nostalgie: 'Nostalgie', colere: 'Colère', attachement: 'Attachement', fierte: 'Fierté', peur: 'Peur' },
pistes: { ambiance: 'ambiance de la bibliotheque.mp3', flanerie: 'flanerie.mp3', recherche: 'derniere recherche.mp3', conte: 'conte du codex.mp3', conseil: 'conseil autour de la carte.mp3', livres: 'enigme des livres.mp3', bureau: 'enigme du bureau.mp3', archives: 'enigme des archives.mp3', entree: 'entree de l automate.mp3', automate: 'combat du gardien.mp3', chapelle: 'chapelle du hibou.mp3', arwenou: 'combat contre la gardienne.mp3', arwenou2: 'derniers sentiments.mp3', souvenirs: 'souvenirs.mp3', fin: 'la promesse.mp3', 'air souterrain': 'air du souterrain.mp3', 'air foret': 'air de la foret.mp3', 'air feu': 'feu de cheminee.mp3' },
  // toutes les musiques sont au même volume perçu (-19 LUFS) ; ici, qui joue combien, et ce que devient la musique sous une voix
  bande: { sousVoix: 0.55, sousPensee: 0.75, flanerie: { joue: 95, silence: 26, fondu: 7 }, reprises: ['ambiance', 'flanerie', 'recherche', 'livres', 'bureau', 'archives', 'arwenou', 'arwenou2', 'souvenirs'], feu: 0.55,
    airs: { HA: { souterrain: 0.30, foret: 0.10 }, TR: { souterrain: 0.45, foret: 0.06 }, GS: { souterrain: 0.22 }, RO: { souterrain: 0.14 }, AR: { souterrain: 0.38 }, CA: { souterrain: 0.12 }, BU: { souterrain: 0.08 }, HB: { souterrain: 0.60, foret: 0.05 } } },
  pensees: {
    ascenseur1: ['Waaah, ça bouge ! Je suis en train de descendre ?', 'Ce tronc cachait un ascenseur ?!'],
    miroir: ['Ce miroir… C’est le Miroir du Soleil ! C’est l’un des artefacts que je cherche.'],
    porte: ['Je ne peux pas encore ouvrir cette porte. Il me manque la clé.'], statues: ['Il doit y avoir quelque chose à examiner ici.'], rappel: ['Je devrais retourner dans la salle de cartographie pour vérifier mes déductions.'], symbole: ['Ce symbole me rappelle le premier indice.'], socle: ['Le mécanisme du socle devrait fonctionner de cette manière.'],
    fin: ['Alors… voyons ce que cette histoire me cache encore.'],
  },
  dialogues: {
    // ------------------------------------------------------------ 1. l'ascenseur et la découverte
    ouah: [['R', 'Wooah…']],
    decouverte: [['R', 'Une bibliothèque entière, cachée sous l’arbre…', { plan: 'visage' }]],
    garde: [['R', 'Et qui est-ce qui le garde ?', { plan: 'deesse' }]],
    // ------------------------------------------------------------ 2. l'accueil : Codex dort, on le réveille (demande de Louenn, 24 déc., 17 h 24)
    dort: [['R', 'Euh… Il y a quelqu’un ?', { plan: 'ronfle' }], ['R', 'Il dort… C’est un livre, et il dort.', { plan: 'roro', geste: 'doute' }]],   // +
    dort2: [['N', 'Mmh… Fermé… Repassez… dans un siècle…', { plan: 'ronfle' }]],   // +
    reveilComte: [   // +
      ['N', 'Quoi ?! Qui ?! Où ?!', { plan: 'sursaut', geste: 'surprise' }], ['N', 'Une… une visiteuse ? Une vraie ?! Personne n’a touché à cette sonnette depuis neuf cent quatre-vingt-dix-huit ans !', { plan: 'comte', geste: 'surprise' }],
      ['R', 'Désolée… Je ne voulais pas vous faire peur.', { plan: 'roro', geste: 'timide' }], ['N', 'Peur ? Moi ? Je reposais mes pages, voilà tout.', { plan: 'comte', geste: 'sec' }],
    ],
    accueil: [
      ['N', 'Halte ! Un instant ! Cette bibliothèque n’accueille aucun visiteur extérieur. Veuillez rebrousser chemin.', { plan: 'comte', geste: 'halte' }],
      ['R', 'Je ne suis pas venue pour emprunter un livre.', { plan: 'roro', geste: 'recule' }],
      ['N', 'C’est rarement ce que disent les personnes qui entrent sans autorisation.', { plan: 'comte', geste: 'sec' }],
      ['R', 'Je cherche des artefacts. Je dois reconstruire le Médaillon des Merveilles.', { plan: 'roro', geste: 'coeur' }],
      ['N', 'Des artefacts ? Et vous avez trouvé cette bibliothèque comment ?', { plan: 'comte', geste: 'penche' }],
      ['R', 'Grâce à une statue, dans la forêt, juste au-dessus. Elle m’a ouvert un passage secret dans l’arbre.', { plan: 'deux', geste: 'montre' }],
      { choix: [['Je ne veux faire de mal à personne.', 'acc_a'], ['Je ne vous dois pas d’explications.', 'acc_b'], ['Vous avez l’air d’avoir besoin d’aide.', 'acc_c']] },
      ['N', 'Une statue… Celle de sa sœur… Voilà qui est singulier. Peu de personnes connaissent encore l’existence de ce passage : d’habitude, seules les divinités y ont accès.', { plan: 'comte', geste: 'pense' }],
      ['N', 'Je suis le comte Nu, codex de cette bibliothèque. Et, si vous me permettez cette remarque, votre arrivée pourrait bien bouleverser un ordre qui dure depuis trop longtemps.', { plan: 'reverence', geste: 'reverence' }],
      ['R', 'Moi, c’est Roromanus. Quel ordre ?', { plan: 'roro', geste: 'demande' }],
      ['N', 'Cette bibliothèque est gardée par une ancienne divinité. Elle règne ici depuis près de mille ans.', { plan: 'balcon', geste: 'montre' }],
      ['R', 'Une divinité ?', { plan: 'roro', geste: 'surprise' }],
      ['N', 'Au fil des siècles, elle a enfermé les objets animés dans ces murs. Nous sommes devenus ses gardiens, ses archivistes, ses serviteurs… et ses prisonniers.', { plan: 'comte', geste: 'triste' }],
      ['R', 'Elle vous a enfermés ici ?', { plan: 'roro', geste: 'coeur' }],
      ['N', 'Nous pouvons circuler dans la bibliothèque, certes. Mais nous ne pouvons pas la quitter. Nous n’avons plus le droit de choisir notre propre existence.', { plan: 'habitants', geste: 'triste' }],
      ['R', 'Je croyais qu’Ayni Vagari était la seule divinité à avoir existé.', { plan: 'roro', geste: 'doute' }],
      ['N', 'Ayni Vagari ? Vous parlez donc de la divinité que les récits récents ont placée au commencement de tout ?', { plan: 'comte', geste: 'penche' }],
      ['R', 'C’est la seule dont j’aie entendu parler.', { plan: 'deux', geste: 'timide' }],
      ['N', 'Alors votre voyage vous réserve bien des découvertes, aventurière. Nous autres, objets animés, avons connu l’ancien monde, avant l’Avènement de l’Effacement. Nous sommes les derniers à vivre ici.', { plan: 'comte', geste: 'parle' }],
      ['R', 'Et vous pensez que je peux vous aider ?', { plan: 'roro', geste: 'demande' }],
      ['N', 'Je pense que votre venue est peut-être la première occasion que nous ayons, depuis des siècles, de changer notre destin.', { plan: 'comte', geste: 'espoir' }],
      { choix: [['Je vais voir ce que je peux faire.', 'cap_a'], ['Pourquoi ne pas vous être révoltés ?', 'cap_b'], ['Je ne peux pas promettre de vous libérer.', 'cap_c']] },
      ['N', 'Je ne vous demanderai pas de promesse. Venez. Il faut que vous compreniez ce qui se joue ici.', { plan: 'deux', geste: 'invite' }],
    ],
    acc_a: [['R', 'Je ne veux faire de mal à personne. Je cherche seulement ce qui peut m’aider dans ma quête.', { plan: 'roro', geste: 'coeur' }], ['N', 'Hm. Voilà au moins une réponse polie.', { plan: 'comte', geste: 'penche' }]],   // +
    acc_b: [['R', 'Je ne vous dois pas d’explications. Je suis entrée, et je compte trouver ce que je cherche.', { plan: 'roro', geste: 'croise' }], ['N', 'Quel aplomb. Je garde donc un œil sur vous. Les deux, même.', { plan: 'comte', geste: 'sec' }]],   // +
    acc_c: [['R', 'Vous avez l’air d’avoir besoin d’aide. J’ai vu cette porte, et cette divinité. Il se passe quelque chose ici, non ?', { plan: 'roro', geste: 'doute' }], ['N', 'Vous… Vous avez vu tout cela en si peu de temps ?', { plan: 'comte', geste: 'surprise' }]],   // +
    cap_a: [['R', 'Je vais voir ce que je peux faire. Mais je dois d’abord récupérer ce que je suis venue chercher.', { plan: 'roro', geste: 'fiere' }], ['N', 'C’est un compromis honorable.', { plan: 'comte', geste: 'reverence' }]],   // +
    cap_b: [['R', 'Pourquoi ne pas vous être révoltés ? Vous êtes nombreux, après tout.', { plan: 'roro', geste: 'demande' }], ['N', 'Elle contrôle les accès, les portes, les mécanismes. Et puis… nous sommes surtout faits de papier.', { plan: 'comte', geste: 'triste' }]],   // +
    cap_c: [['R', 'Je ne peux pas promettre de vous libérer. Je ne connais même pas cette divinité.', { plan: 'roro', geste: 'timide' }]],
    // ------------------------------------------------------------ 3. la grande salle
    salle1: [
      ['N', 'Voici la grande salle de lecture. Là-bas, sous le balcon, se trouve une porte scellée. Elle conduit à une partie de la bibliothèque à laquelle même moi, je n’ai plus accès.', { plan: 'porte', geste: 'montre' }],
      ['N', 'Peut-être que l’un des artefacts que vous cherchez se trouve derrière.', { plan: 'deux', geste: 'parle' }],
      ['R', 'Et la personne sur le balcon ?', { plan: 'leve', geste: 'demande' }],
      ['N', 'C’est la divinité dont je vous parlais. C’est notre gardienne. Elle dort pendant de longues périodes. Il vaut mieux ne pas la réveiller.', { plan: 'deesse', geste: 'chut' }],
      ['R', 'Elle tient le Miroir du Soleil…', { plan: 'miroir', geste: 'emerveillee' }],
      ['N', 'Vous savez donc ce que vous cherchez. Cet objet ne quitte jamais ses mains.', { plan: 'comte', geste: 'penche' }],
      ['R', 'La porte, là-bas, est donc verrouillée ? Il me faut cette clé ?', { plan: 'roro', geste: 'montre' }],
      ['N', 'Oui… La clé a été dissimulée quelque part dans la bibliothèque. La gardienne a semé des énigmes pour que personne ne puisse la retrouver.', { plan: 'comte', geste: 'pense' }],
      ['R', 'Des énigmes ?', { plan: 'roro', geste: 'surprise' }],
      ['N', 'Trois énigmes, de mémoire. Une épreuve d’esprit, une épreuve de courage et une épreuve de déplacement. Chacune protège une partie de l’emplacement de la clé.', { plan: 'trois', geste: 'parle' }],
      ['R', 'Et vous savez où elles se trouvent ?', { plan: 'deux', geste: 'demande' }],
      ['N', 'Je connais les objets gardiens qui en ont la charge. Ils vous aideront, même s’ils ne sont pas tous aussi courageux qu’ils le prétendent.', { plan: 'comte', geste: 'parle' }],
      ['R', 'Vous avez l’air de bien les connaître.', { plan: 'roro', geste: 'parle' }],
      ['N', 'Je les connais depuis assez longtemps pour savoir qu’ils ont besoin d’un petit coup de pouce.', { plan: 'comte', geste: 'espoir' }],
      ['N', 'Mes amis… Réunion d’urgence ! Tous dans la salle de cartographie. Et discrètement, je vous prie.', { plan: 'chuchote', geste: 'chut', bas: 1 }],
    ],
    // ------------------------------------------------------------ 4. la réunion
    reunion: [
      ['G', 'Tout le monde est là ? Bien. Comte Nu, explique-nous.', { plan: 'globe', geste: 'parle' }],
      ['N', 'Voici Roromanus. Elle est parvenue à entrer dans la bibliothèque par l’ascenseur souterrain, un passage que j’avais moi-même oublié.', { plan: 'comte', geste: 'montre' }],
      ['P', 'Une visiteuse. Voilà qui change des poussières et des inventaires.', { plan: 'plume', geste: 'sec' }],
      ['E', 'Une visiteuse ! Une vraie ! Eh oui, eh oui !', { plan: 'encrier', geste: 'saute', reac: { P: ['zut', '…'], L: 'surprise', G: 'rit' } }],
      ['L', 'Elle a l’air… plutôt normale. Enfin, plus normale que nous. Ça change des divinités qui venaient de passage.', { plan: 'loupe', geste: 'tremble' }],
      ['S', 'D’accord, mais la question n’est pas son apparence. La question est de savoir si elle peut atteindre les archives.', { plan: 'escabeau', geste: 'raide' }],
      ['R', 'Je vous entends, vous savez.', { plan: 'roro', geste: 'croise', reac: { G: ['surprise', '!'], P: 'surprise', E: ['surprise', '!'], L: ['peur', 'goutte'], S: ['surprise', '!'], N: ['zut', '…'] } }],
      ['G', 'Excuse-nous, visiteuse, nous manquons de respect… Je suis le Globe. Je veille sur cette salle et j’aide les habitants d’ici à s’organiser.', { plan: 'globe', geste: 'salue' }],
      ['P', 'Plume. Gardienne du rayonnage ouest. Je m’occupe de l’ordre des ouvrages, en théorie.', { plan: 'plume', geste: 'salue' }],
      ['E', 'Et moi, Encrier ! Je garde aussi le rayonnage ouest. Enfin… je l’aide à garder. Eh oui… eh oui !', { plan: 'encrier', geste: 'saute' }],
      ['L', 'On m’appelle la Loupe. Je surveille le bureau du conservateur. Je vois beaucoup de choses. Sauf quand je suis embuée.', { plan: 'loupe', geste: 'tremble' }],
      ['S', 'Je suis l’Escabeau. Gardien des archives secrètes. Je préfère les méthodes précises aux improvisations.', { plan: 'escabeau', geste: 'salue' }],
      ['R', 'Enchantée, et ravie de vous rencontrer… J’avais vu des livres et des parchemins dans la salle de lecture, tout à l’heure. Où sont-ils ?', { plan: 'roro', geste: 'demande' }],
      ['G', 'La plupart vivent dans les rayonnages et les salles. Ce sont un peu les civils nomades de l’endroit. Ils n’ont pas une conscience aussi développée que la nôtre.', { plan: 'nuee', geste: 'parle' }],
      ['E', 'Ils sont très rapides ! Enfin, sauf les gros dictionnaires. Eux, ils sont… lourds.', { plan: 'encrier', geste: 'saute', reac: { P: ['zut', '…'], N: ['surprise', '!'], G: 'rit' } }],
      ['P', 'Encrier…', { plan: 'plume', geste: 'sec' }], ['E', 'Oui. Pardon.', { plan: 'encrier', geste: 'baisse' }],
      ['N', 'Bien, finies les présentations ! La gardienne a, comme vous le savez, caché la clé de la grande porte derrière trois épreuves, dans vos salles respectives. En réunissant les indices, nous retrouverons son emplacement.', { plan: 'comte', geste: 'parle' }],
      ['N', 'Et si la visiteuse parvient à franchir la porte scellée, nous aurons peut-être une échappatoire de l’autre côté, sans que la gardienne s’en aperçoive.', { plan: 'table', geste: 'espoir', reac: { G: ['espoir', '♥'], P: 'espoir', E: ['espoir', '♥'], L: 'espoir', S: 'espoir' } }],
      ['G', 'C’est une bonne idée ! Nous allons faire les choses dans l’ordre qui te convient. Les trois salles sont accessibles librement. Tu pourras résoudre les énigmes en notre présence.', { plan: 'globe', geste: 'parle' }],
      ['R', 'Je peux commencer par celle que je veux ?', { plan: 'roro', geste: 'demande' }],
      ['G', 'Exactement. Et reviens ici si tu as besoin de remettre les indices en perspective.', { plan: 'globe', geste: 'parle' }],
      ['L', 'Et si vous pouviez commencer par le bureau, ce serait… enfin, ce serait bien.', { plan: 'loupe', geste: 'tremble' }],
      ['P', 'Elle veut dire qu’elle aimerait voir quelqu’un réussir là où elle a échoué.', { plan: 'plume', geste: 'sec', reac: { L: ['surprise', '!'], E: ['rit', '♪'], G: 'rit' } }],
      ['L', 'Je n’ai pas dit ça !', { plan: 'loupe', geste: 'saute' }],
      { choix: [['Aller au rayonnage ouest', 'va_livres'], ['Aller au bureau du conservateur', 'va_bureau'], ['Aller aux archives secrètes', 'va_archives']] },
    ],
    va_livres: [['P', 'Par ici, aventurière. Et ne touche à rien. Enfin, si. Mais dans l’ordre.', { plan: 'plume', geste: 'invite', vers: 'livres' }]],   // +
    va_bureau: [['L', 'Le bureau ? Mon bureau ? Oh. D’accord. Suivez-moi. Doucement.', { plan: 'loupe', geste: 'saute', vers: 'bureau' }]],   // +
    va_archives: [['S', 'Un choix méthodique. Suivez-moi, je vous prie.', { plan: 'escabeau', geste: 'raide', vers: 'archives' }]],   // +
    // ------------------------------------------------------------ 5. le rayonnage ouest
    livres1: [
      ['P', 'La déesse ne confiait jamais ses secrets à un vulgaire cadenas. Trop classique.', { plan: 'duo', geste: 'sec' }], ['E', 'Eh oui, eh oui !', { plan: 'duo', geste: 'saute' }],
      ['P', 'Elle préférait les cacher là où personne n’aurait l’idée de fouiller : dans ses propres livres.', { plan: 'duo', geste: 'parle' }],
      ['P', 'Regarde cette étagère. La déesse mélangeait toujours les tomes exprès. Et uniquement sur cette étagère. Encrier et moi pensons qu’elle y a caché un indice.', { plan: 'etagere', geste: 'montre' }],
      ['E', 'Remets-les dans le bon ordre et tu verras ce qu’elle a planqué. On compte sur toi, aventurière !', { plan: 'duo', geste: 'saute' }],
      ['R', 'Vous n’avez jamais essayé ?', { plan: 'roro', geste: 'doute' }], ['P', 'Si. Plusieurs fois.', { plan: 'duo', geste: 'sec' }], ['E', 'Beaucoup de fois !', { plan: 'duo', geste: 'saute' }],
      ['P', 'Disons surtout qu’on a eu la flemme de trier par ordre alphabétique.', { plan: 'duo', geste: 'sec' }], ['E', 'Eh… oui… eh oui… C’était vraiment long.', { plan: 'duo', geste: 'baisse' }],
      ['R', 'Vous auriez pu commencer par là.', { plan: 'roro', geste: 'croise' }], ['P', 'Nous préférons déléguer les tâches rébarbatives.', { plan: 'duo', geste: 'sec' }],
    ],
    livres2: [
      ['E', 'Regarde ! Les livres forment un dessin !', { plan: 'etagere', geste: 'saute' }], ['P', 'Un hibou. C’est donc le premier morceau de la réponse.', { plan: 'duo', geste: 'parle' }],
      ['R', 'La clé se trouverait près de quelque chose en lien avec un hibou ?', { plan: 'roro', geste: 'doute' }], ['P', 'Peut-être. Mais ne saute pas aux conclusions. Nous n’avons qu’un symbole.', { plan: 'duo', geste: 'sec' }],
      ['E', 'Un hibou ! Un vrai indice ! Eh oui, eh oui !', { plan: 'duo', geste: 'saute' }], ['P', 'Note-le. Et ne dérange pas les autres ouvrages en repartant.', { plan: 'duo', geste: 'sec' }],
      { questions: [['Pourquoi la déesse aimait-elle les énigmes ?', 'q_liv1'], ['Vous avez toujours vécu ici ?', 'q_liv2'], ['Vous savez où se trouve la statue ?', 'q_liv3']], fin: 'Merci, je continue.' },
      ['P', 'Quand tu auras les autres indices, retourne voir le Globe. Il saura les relier.', { plan: 'duo', geste: 'parle' }], ['E', 'Bonne chance, aventurière ! Et attention aux livres qui mordent !', { plan: 'duo', geste: 'saute' }],
    ],
    q_liv1: [['P', 'Elle disait que les réponses faciles finissaient toujours par tomber entre de mauvaises mains.', { geste: 'parle' }]], q_liv2: [['E', 'Depuis si longtemps que je ne me souviens plus du dehors !', { geste: 'saute' }], ['P', 'C’est précisément le problème.', { geste: 'baisse' }]], q_liv3: [['P', 'Pas avec certitude. Le symbole seul ne suffit pas. Il y a plusieurs statues de hibou dans la bibliothèque, cependant.', { geste: 'parle' }]],
    // ------------------------------------------------------------ 6. le bureau du conservateur
    bureau1: [
      ['L', 'Halte-là ! Tu vois ce gros tas de ferraille, au fond ? C’est le gardien d’entraînement de la déesse. C’est lui, l’épreuve de cet endroit, si tu veux un indice pour la clé…', { plan: 'automate', geste: 'montre' }],
      ['R', 'Il a l’air… rouillé.', { plan: 'roro', geste: 'doute' }],
      ['L', 'Ne te fie pas à son aspect vintage. Il n’ouvrira son compartiment que si tu réussis son épreuve.', { plan: 'loupe', geste: 'tremble' }],
      ['R', 'Tu as déjà essayé ?', { plan: 'roro', geste: 'demande' }], ['L', 'Tant de fois ! Rien n’y fait… Je ne suis qu’une loupe, après tout.', { plan: 'loupe', geste: 'baisse' }],
      ['R', 'Et je suis censée le battre comment, à mains nues ?', { plan: 'automate2', geste: 'recule' }],
      ['L', 'Regarde sur le bureau : il y a un manuel avec ses techniques. Va le lire avant de faire la maligne !', { plan: 'manuel', geste: 'saute' }],
    ],
    bureau2: [
      ['R', 'Ses mouvements sont indiqués ici… Il faut donc apprendre à les reconnaître.', { plan: 'roroBureau', geste: 'doute' }], ['L', 'Exactement ! Enfin, je crois. Le manuel est très clair. C’est moi qui ne le suis pas toujours.', { plan: 'loupe', geste: 'tremble' }],
      ['R', 'Je vais essayer.', { plan: 'roroBureau', geste: 'fiere' }], ['L', 'Dirige-toi ensuite vers la salle de combat. Je t’y amènerai l’automate, pour qu’il te confronte.', { plan: 'porteCombat', geste: 'montre' }],
      ['R', 'Ah… Il y a carrément une salle de combat…', { plan: 'roroBureau', geste: 'recule' }],
    ],
    bureau3: [
      ['L', 'Tu as réussi ! Tu as vraiment réussi !', { plan: 'loupe', geste: 'saute' }], ['R', 'Et voilà notre indice.', { plan: 'plan', geste: 'montre' }],
      ['L', 'Un plan… On dirait le dessin du socle d’une statue. Avec un mécanisme à l’intérieur.', { plan: 'plan', geste: 'penche' }], ['R', 'Un socle, avec trois figures qui tournent… On n’a pas encore toutes les pièces du puzzle.', { plan: 'roroFin', geste: 'doute' }],
      ['L', 'Je savais que ce manuel finirait par servir à quelqu’un. Enfin, je savais surtout qu’il était là.', { plan: 'loupe', geste: 'tremble' }],
      { questions: [['Tu pourrais retenter l’épreuve, maintenant.', 'q_bur1'], ['Pourquoi la déesse avait-elle besoin d’un automate ?', 'q_bur2'], ['Tu aimerais quitter la bibliothèque ?', 'q_bur3']], fin: 'Merci, je continue.' },
      ['L', 'Rapporte le plan au Globe. Il saura quoi en faire.', { plan: 'loupe', geste: 'parle' }],
    ],
    q_bur1: [['L', 'Moi ? Non, non. Je préfère superviser. De très près. Derrière toi.', { geste: 'tremble' }]], q_bur2: [['L', 'Elle ne faisait confiance à personne pour garder ses archives. Même pas à nous.', { geste: 'baisse' }]], q_bur3: [['L', 'Plus que tout. Je voudrais voir autre chose que des pages et de la poussière.', { geste: 'parle' }]],
    // ------------------------------------------------------------ 7. les archives secrètes
    archives1: [
      ['S', 'Vous voici dans les archives que la déesse souhaitait garder hors de portée. Les documents que vous cherchez sont bien ici, mais leur accès est un véritable casse-tête.', { plan: 'salle', geste: 'montre' }],
      ['R', 'Et tu es censé m’aider à les atteindre ?', { plan: 'roro', geste: 'demande' }], ['S', 'Mon système de déplacement a été conçu spécialement pour elle. Il va falloir comprendre comment me déplacer pour atteindre les bonnes étagères.', { plan: 'escabeau', geste: 'raide' }],
      ['R', 'Tu ne peux pas simplement me dire où aller ?', { plan: 'roro', geste: 'croise' }], ['S', 'Je pourrais. Mais cela ne vous apprendrait pas à utiliser le système. Et le système ne se déplacera pas tout seul.', { plan: 'escabeau', geste: 'raide' }],
      ['R', 'Je vois. On va faire ça à ta manière.', { plan: 'roro', geste: 'parle' }], ['S', 'C’est généralement la manière la plus sûre.', { plan: 'escabeau', geste: 'salue' }],
    ],
    plaque: [['S', 'La plaque tournante. Frappez du pied : elle change le sens du rayonnage qu’elle porte.'], ['R', 'Et un rayonnage ne roule que dans le sens de ses roues… D’accord.']],   // +
    croisement: [['S', 'Attention au croisement. Si vous poussez le rayonnage maintenant, vous bloquerez la voie de retour.'], ['R', 'Alors je dois déplacer celui-ci avant de passer.'], ['S', 'Exact. Vous commencez à comprendre.']],
    document1: [['R', 'Un premier fragment de plan.'], ['S', 'Conservez-le soigneusement. Ces documents ne sont pas classés par ordre de consultation.']],
    document2: [['R', 'Le deuxième fragment. Il complète une partie du dessin.'], ['S', 'Il manque encore le dernier. Le plan ne sera lisible qu’une fois les trois assemblés.']],
    document3: [['R', 'Et voilà le dernier. Il n’y a plus qu’à les assembler.'], ['S', 'La table est prévue à cet effet.']],   // +
    archives2: [
      ['R', 'C’est un plan de la bibliothèque… ou plutôt de l’aile ouest.', { plan: 'table', geste: 'doute' }], ['S', 'Regardez le tracé. Le repère indique une pièce condamnée, dissimulée derrière les rayonnages.', { plan: 'escabeau2', geste: 'penche' }],
      ['R', 'Et à cet endroit… il y a une statue.', { plan: 'table', geste: 'surprise' }], ['S', 'Le plan semble indiquer son emplacement exact.', { plan: 'escabeau2', geste: 'raide' }], { si: 'hibou', alors: [['R', 'Une statue de hibou, si le premier indice est juste.', { plan: 'table', geste: 'parle' }]] },
      ['S', 'Conservez ce plan. Rapproché des autres indices, il aura tout son sens. Le Globe pourra vous aider à établir la conclusion.', { plan: 'escabeau2', geste: 'parle' }],
      { questions: [['Pourquoi tout placer si haut ?', 'q_arc1'], ['Tu as été construit pour cette salle ?', 'q_arc2'], ['Tu veux être libre, toi aussi ?', 'q_arc3']], fin: 'Merci, je continue.' },
      ['S', 'Retournez à la salle de cartographie. Le Globe vous attendra.', { plan: 'escabeau2', geste: 'salue' }],
    ],
    q_arc1: [['S', 'Les archives les plus sensibles devaient rester hors de portée. C’était la consigne.', { geste: 'raide' }]], q_arc2: [['S', 'Oui. Je connais chaque rail, chaque butée et chaque grincement de cette pièce.', { geste: 'parle' }]], q_arc3: [['S', 'Je souhaite pouvoir choisir où me tenir. Cela me semble déjà considérable.', { geste: 'baisse' }]],
    // ------------------------------------------------------------ 8. la déduction
    conseils: { N: ['Si vous hésitez, reprenez les indices. Ils ont été conçus pour se compléter.', 'Le symbole seul ne désigne pas un lieu. Le lieu seul ne révèle pas le mécanisme.', 'N’oubliez pas : vous pouvez accomplir les trois épreuves dans l’ordre de votre choix.', 'La gardienne n’a pas laissé ces énigmes au hasard. Chaque détail compte.'], G: { livres: 'Le rayonnage ouest mettra ta logique à l’épreuve.', bureau: 'La Loupe connaît le bureau du conservateur mieux que personne. Même si elle prétend le contraire.', archives: 'L’Escabeau maîtrise les rails des archives. Suis ses indications.', fin: 'Reviens me voir lorsque tu auras un nouvel indice. Nous les assemblerons ensemble.' } },
    deduction: [
      ['G', 'Tu as réuni les trois indices. Posons-les ensemble.', { plan: 'globe', geste: 'parle' }], ['R', 'Le premier est un hibou. Le deuxième montre le mécanisme d’un socle. Et le troisième indique une pièce cachée dans l’aile ouest.', { plan: 'indices', geste: 'montre' }],
      ['N', 'Un symbole, un mécanisme et un emplacement. La déesse a séparé les informations pour qu’aucune épreuve ne suffise à elle seule.', { plan: 'comte', geste: 'pense' }], ['G', 'Le plan situe une statue dans l’aile ouest. Si le symbole du hibou désigne cette statue, alors nous avons notre destination.', { plan: 'indices', geste: 'parle' }],
      ['R', 'Et le plan de l’automate explique comment ouvrir son socle.', { plan: 'roro', geste: 'surprise' }], ['N', 'Exactement. Il faut trouver la statue du hibou, puis reproduire le mécanisme indiqué sur le plan.', { plan: 'comte', geste: 'espoir' }], ['R', 'La clé doit être à l’intérieur.', { plan: 'roro', geste: 'fiere' }],
      ['G', 'C’est la déduction la plus solide que nous ayons. Mais reste prudente. La gardienne a conçu ces épreuves pour décourager les intrus.', { plan: 'globe', geste: 'parle' }], ['N', 'Je vais prévenir les habitants de rester à l’écart. Si la clé est bien là, quelque chose risque de se produire.', { plan: 'comte', geste: 'triste' }],
      { questions: [['Pourquoi la déesse a-t-elle choisi un hibou ?', 'q_ded1'], ['Vous pensez qu’elle va se réveiller ?', 'q_ded2'], ['Vous allez vraiment pouvoir partir ?', 'q_ded3']], fin: 'Je suis prête.' },
      ['R', 'Alors allons trouver cette statue.', { plan: 'roro', geste: 'fiere' }],
    ],
    q_ded1: [['G', 'Les hiboux voient dans l’obscurité. Peut-être voulait-elle que la clé soit trouvée par quelqu’un capable de regarder au-delà des apparences.', { plan: 'globe', geste: 'parle' }]], q_ded2: [['N', 'Je l’ignore. Mais si la clé est liée à son pouvoir, nous devons nous y préparer.', { plan: 'comte', geste: 'triste' }]], q_ded3: [['G', 'Nous l’espérons depuis si longtemps que nous avons presque oublié à quoi ressemble l’espoir.', { plan: 'globe', geste: 'baisse' }]],
    // ------------------------------------------------------------ 9. la statue du hibou
    statue1: [['R', 'Une mère et ses deux filles… Ce n’est pas un simple décor.', { plan: 'stele' }], ['R', 'Et cette inscription : « Deux regards vers celle qui leur donna la vie, et le sien vers le gardien céleste. »', { plan: 'inscription' }], ['R', 'Les deux filles doivent regarder leur mère… et la mère doit regarder le hibou.', { plan: 'stele' }]],
    statue2: [['R', 'C’est ça. Les trois regards sont alignés.']], cle: [['R', 'La clé !']],
    fete: [
      ['E', 'Tu l’as trouvée ! Tu l’as trouvée !', { plan: 'encrier', geste: 'saute' }], ['P', 'Et sans casser la statue. C’est déjà une réussite.', { plan: 'plume', geste: 'sec' }], ['L', 'Je savais que le plan fonctionnerait ! Enfin… j’espérais très fort.', { plan: 'loupe', geste: 'saute' }], ['S', 'La solution était cohérente. Le résultat confirme la méthode.', { plan: 'escabeau', geste: 'raide' }],
      ['G', 'Tu as réussi, Roromanus. Nous avons enfin une chance.', { plan: 'globe', geste: 'parle' }], ['N', 'Après tant de siècles…', { plan: 'comte', geste: 'espoir' }],
    ],
    onde: [['R', 'Qu’est-ce que c’était ?', { plan: 'roro', geste: 'recule' }], ['N', 'La clé… Elle a réveillé la gardienne.', { plan: 'comte', geste: 'surprise' }], ['G', 'Tout le monde à couvert ! Éloignez-vous du hall !', { plan: 'globe', geste: 'saute' }]],
    // ------------------------------------------------------------ 10. le réveil
    reveil: [
      ['A', 'Qui… a osé ?', { plan: 'reveil', tete: 'entrouverte' }], ['A', 'Cette clé n’aurait jamais dû être retrouvée.', { plan: 'cle' }], ['R', 'Je l’ai trouvée. Je ne suis pas venue pour vous attaquer.', { plan: 'roro', geste: 'demande' }],
      ['A', 'Et pourtant, tu as pénétré dans mon sanctuaire. Tu as fouillé mes salles. Tu as poussé mes gardiens à trahir leur devoir.', { plan: 'contre', geste: 'montre' }], ['N', 'Gardienne… Ils ne sont pas vos prisonniers par choix.', { plan: 'comte', geste: 'triste' }],
      ['A', 'Silence, Codex ! Je vous ai donné un toit, une fonction, une place dans ce monde !', { plan: 'colere', geste: 'leve', cri: 1 }], ['G', 'Vous nous avez retiré le droit de partir.', { plan: 'globe', geste: 'parle' }], ['A', 'Je vous ai protégés. Sans moi, il ne resterait rien de cet endroit.', { plan: 'arwenou', geste: 'coeur' }],
      ['R', 'Les protéger ne vous donne pas le droit de les enfermer.', { plan: 'roro', geste: 'fiere' }], ['A', 'Tu ne sais rien de ce que j’ai dû préserver.', { plan: 'arwenou', tete: 'triste' }],
    ],
    defi: [['A', 'Si tu veux repartir avec ce que tu convoites, tu devras d’abord me vaincre.', { plan: 'defi', geste: 'montre' }], ['R', 'Je ne veux pas vous faire de mal. Mais je ne vous laisserai pas garder les autres enfermés.', { plan: 'roro', geste: 'fiere' }]],
    // ------------------------------------------------------------ 11. le combat
    cri1: [['A', 'Tu ne passeras pas !', { cri: 1 }], ['R', 'Je n’ai pas traversé toute cette bibliothèque pour abandonner maintenant !']],
    // ce qui lui échappe pendant qu'elle se bat : un mot par sentiment (ajouts à valider par Louenn)
    echappe: { nostalgie: ['Souviens-toi avec moi…', 0], colere: ['Assez !', 1], attachement: ['Reste. Reste ici.', 0], fierte: ['Regarde ce que j’étais !', 1], peur: ['Ne me laissez pas…', 0] },
    phase1: [
      ['A', 'Tu te bats avec détermination. Mais tu ne comprends même pas ce que tu profanes.', { plan: 'arwenou', geste: 'parle' }], ['R', 'Alors expliquez-moi. Pourquoi garder cette bibliothèque fermée ?', { plan: 'roro', geste: 'demande' }], ['A', 'Parce qu’elle est tout ce qu’il me reste.', { plan: 'arwenou', geste: 'coeur', tete: 'triste' }],
      { choix: [['Vous pourriez la préserver sans emprisonner ses habitants.', 'ph1_a'], ['Ce n’est pas une raison pour les traiter comme des objets.', 'ph1_b'], ['Qu’est-ce qui vous est arrivé ?', 'ph1_c']] },
    ],
    ph1_a: [['R', 'Vous pourriez la préserver sans emprisonner ses habitants.', { plan: 'roro', geste: 'coeur' }], ['A', 'Tu crois que tout est aussi simple ?', { plan: 'arwenou', geste: 'leve' }]], ph1_b: [['R', 'Ce n’est pas une raison pour les traiter comme des objets.', { plan: 'roro', geste: 'croise' }], ['A', 'Ils sont en sécurité ici. C’est tout ce qui compte.', { plan: 'arwenou', geste: 'arrete' }]], ph1_c: [['R', 'Qu’est-ce qui vous est arrivé ?', { plan: 'roro', geste: 'demande' }], ['A', 'Ce qui est arrivé à tout le monde. Mais moi, je suis restée.', { plan: 'arwenou', tete: 'triste', geste: 'coeur' }]],
    phase2: [
      ['A', 'Tu ignores jusqu’au nom de celle à qui tu t’opposes.', { plan: 'sceptre', geste: 'leve' }], ['A', 'J’étais autrefois une divinité de la famille de Bonne et Table. J’étais la déesse des sentiments.', { plan: 'souvenir1', geste: 'coeur' }],
      ['R', 'Justement, j’ai du mal à comprendre… On m’a toujours appris qu’Ayni Vagari était la seule divinité qui ait jamais existé.', { plan: 'roro', geste: 'doute' }], ['A', 'Ayni Vagari n’a pas toujours été la seule dont on se souvienne. Il y en eut d’autres, bien avant que vos récits ne réduisent le monde à un seul nom.', { plan: 'souvenir1', geste: 'montre' }],
      ['R', 'Pourquoi personne ne m’en a parlé ?', { plan: 'roro', geste: 'demande' }], ['A', 'Parce que presque tout ce qui aurait pu raconter notre histoire a disparu.', { plan: 'arwenou', tete: 'triste', geste: 'parle' }],
    ],
    phase3: [
      ['A', 'Tu connais l’Avènement de l’Effacement, n’est-ce pas ?', { plan: 'arwenou', geste: 'parle' }], ['R', 'Oui. 99 % de la population a disparu, il y a un millénaire.', { plan: 'roro', geste: 'parle' }], ['A', 'Et les divinités avec elle. La grande majorité a disparu lors de l’Effacement. Je faisais partie des dernières encore présentes.', { plan: 'souvenir2', geste: 'montre' }],
      ['R', 'Vous avez survécu ?', { plan: 'roro', geste: 'surprise' }], ['A', 'J’ai survécu. Mais je n’étais déjà plus vraiment une déesse. Le monde qui nous reconnaissait n’existait presque plus.', { plan: 'souvenir2', geste: 'coeur' }], ['R', 'Pourquoi rester ici ?', { plan: 'roro', geste: 'demande' }],
      ['A', 'Je pouvais devenir mortelle. J’aurais pu abandonner ce qui restait de mon ancienne existence. Je ne l’ai pas fait.', { plan: 'arwenou', geste: 'croise' }], ['R', 'Vous avez choisi de rester dans cette bibliothèque.', { plan: 'roro', geste: 'coeur' }], ['A', 'C’était le dernier lieu où ma promesse avait encore un sens.', { plan: 'arwenou', tete: 'triste', geste: 'coeur' }],
    ],
    phase4: [
      ['A', 'Ma sœur s’appelait Romanus. Elle était, elle aussi, une déesse.', { plan: 'souvenir3', geste: 'coeur' }], ['R', 'Romanus ?', { plan: 'roro', geste: 'surprise' }], ['A', 'Avant de disparaître, elle m’a demandé de veiller sur ces lieux et de protéger ses artefacts. De protéger la bibliothèque et ceux qui y vivaient.', { plan: 'souvenir3', geste: 'tend' }],
      ['R', 'Et vous avez tenu cette promesse pendant des siècles ?', { plan: 'roro', geste: 'coeur' }], ['A', 'Je l’ai tenue. Au début, je protégeais les habitants. Puis j’ai commencé à craindre qu’ils partent, que tout se disperse, que le dernier souvenir de ma sœur s’effondre.', { plan: 'arwenou', geste: 'parle' }],
      ['A', 'Alors j’ai fermé les portes. J’ai imposé des règles. Et, sans même m’en rendre compte, j’ai fini par emprisonner ceux que je devais protéger.', { plan: 'arwenou', tete: 'triste', geste: 'coeur' }], ['R', 'Votre promesse n’était pas de les posséder.', { plan: 'roro', geste: 'coeur' }], ['A', 'Je le sais… maintenant, je crois.', { plan: 'arwenou', tete: 'triste' }],
    ],
    temoins: ['Elle ne nous l’avait jamais dit…'],   // Codex, au balcon (ajout à valider par Louenn)
    phase5a: [['A', 'Attends… Ne bouge pas.', { plan: 'approche', geste: 'arrete' }], ['R', 'Qu’est-ce que vous faites ?', { plan: 'roroPres', geste: 'recule' }], ['A', 'Ton visage…', { plan: 'meches' }]],
    phase5b: [
      ['A', 'Ces traits… cette expression…', { plan: 'yeux', nu: 1 }], ['A', 'Tu lui ressembles. Trait pour trait.', { plan: 'yeux', nu: 1 }], ['R', 'À qui ?', { plan: 'roroPres', geste: 'surprise' }], ['A', 'À ma sœur. À Romanus.', { plan: 'ressemblance', nu: 1 }], ['A', 'Dis-moi… Es-tu sa réincarnation ?', { plan: 'yeux', nu: 1 }],
      ['R', 'Je ne sais même pas de qui vous parlez. Je ne connais pas votre sœur.', { plan: 'roroPres', geste: 'timide' }], ['A', 'Alors comment es-tu arrivée ici ?', { plan: 'yeux', nu: 1 }], ['R', 'J’ai découvert une statue, dans la forêt au-dessus. Elle m’a ouvert un passage dans l’arbre. C’est tout ce que je sais.', { plan: 'ressemblance', geste: 'montre' }],
      ['A', 'La statue…', { plan: 'yeux', nu: 1 }], ['A', 'Ce passage n’aurait dû s’ouvrir que pour…', { plan: 'yeux', nu: 1 }],
    ],
    phase5c: [['A', 'Non… Après tout ce temps…', { plan: 'lache', nu: 1 }], ['R', 'Vous savez quelque chose sur moi ?', { plan: 'roroPres', geste: 'demande' }], ['A', 'Je… Je ne sais pas ce que tu es. Mais je sais que je ne peux plus continuer.', { plan: 'yeux', nu: 1 }]],
    // ------------------------------------------------------------ 12. le dénouement
    pardon: [
      ['R', 'Gardienne ?', { plan: 'pres', geste: 'coeur' }], ['A', 'J’ai passé des siècles à attendre. À croire que si je gardais tout intact, si je ne laissais rien partir, je pourrais encore tenir ma promesse.', { plan: 'genoux', tete: 'larmes' }], ['A', 'Mais je n’ai pas protégé cette bibliothèque. Je l’ai figée. Et j’ai fait de ses habitants les gardiens de ma peur.', { plan: 'genoux', tete: 'larmes' }],
      ['N', 'Nous n’avons jamais cessé d’espérer que vous vous en rendriez compte.', { plan: 'comte', geste: 'triste' }], ['A', 'Je vous ai enfermés. Je vous ai privés du monde. Je vous demande pardon.', { plan: 'cercle', tete: 'triste' }], ['G', 'Nous avons attendu ces mots très longtemps.', { plan: 'globe', geste: 'parle' }],
    ],
    libres: [['A', 'Vous êtes libres. Tous. Vous pouvez quitter cette bibliothèque, rester ici, voyager… C’est à vous de choisir.', { plan: 'debout', geste: 'tend' }]],
    libres2: [
      ['E', 'Libres… Ça veut dire qu’on peut sortir ?', { plan: 'encrier', geste: 'penche' }], ['P', 'Oui, Encrier. Je crois que c’est exactement ce que cela signifie.', { plan: 'plume', geste: 'parle' }], ['L', 'Je vais enfin pouvoir voir autre chose que des rayonnages…', { plan: 'loupe', geste: 'espoir' }], ['S', 'Il faudra organiser les départs. Et les itinéraires. Et les inventaires…', { plan: 'escabeau', geste: 'raide' }],
      ['P', 'Tu peux aussi prendre des vacances, tu sais.', { plan: 'plume', geste: 'sec' }], ['S', 'Je vais devoir réfléchir à cette possibilité.', { plan: 'escabeau', geste: 'penche' }], ['G', 'Merci, Gardienne.', { plan: 'globe', geste: 'salue' }],
    ],
    don: [
      ['A', 'Ce miroir… Je l’ai gardé si longtemps que j’avais fini par oublier pourquoi.', { plan: 'miroir', geste: 'miroir' }], ['R', 'C’est l’artefact que je suis venue chercher… Par hasard, mais c’est bien celui-là.', { plan: 'roro', geste: 'timide' }], ['A', 'Je le sais. Il est à toi, désormais. Je n’ai plus besoin de le garder pour retenir le passé.', { plan: 'tend', geste: 'tend' }],
    ],
    don2: [
      ['R', 'Merci. Je ne sais pas encore ce que tout cela signifie.', { plan: 'roro', miroir: 1 }], ['A', 'Moi non plus. Mais tu dois poursuivre ton chemin.', { plan: 'arwenou', geste: 'parle' }], ['A', 'Ouvre la grande porte. Ce qui se trouve derrière te permettra de comprendre une partie de la vérité. Sur ton histoire… et sur Romanus.', { plan: 'porte', geste: 'montre' }], ['R', 'Vous savez ce qui m’attend derrière ?', { plan: 'roro', miroir: 1 }],
      ['A', 'Ma sœur m’a interdit d’y entrer. Elle n’y accueillait que ses amis, son groupe de héros. Peut-être qu’un artefact s’y trouve.', { plan: 'arwenou', geste: 'coeur' }], { questions: [['Vous allez rester ici ?', 'q_fin1'], ['Vous pensez vraiment que je suis Romanus ?', 'q_fin2'], ['Vous devriez venir avec nous.', 'q_fin3']], fin: 'Merci. Pour tout.' },
    ],
    q_fin1: [['A', 'Pour l’instant. Mais cette fois, ce sera mon choix.', { plan: 'arwenou', geste: 'parle' }]], q_fin2: [['A', 'Je ne peux pas te l’affirmer. Je sais seulement ce que mes yeux ont reconnu.', { plan: 'arwenou', geste: 'coeur' }]], q_fin3: [['A', 'Peut-être. Mais je dois d’abord apprendre à laisser partir ceux que j’ai retenus.', { plan: 'arwenou', geste: 'coeur' }]],
    // ------------------------------------------------------------ 13. la porte de la vérité
    porte1: [
      ['N', 'La clé. Le miroir. Vous avez accompli ce que nous pensions impossible.', { geste: 'reverence' }], ['G', 'Et nous avons enfin le choix de notre avenir.', { geste: 'parle' }], ['R', 'Je ne sais pas ce que je vais trouver derrière cette porte.', { geste: 'doute' }], ['N', 'Personne ne le sait. Mais vous n’êtes plus seule à porter cette question.', { geste: 'espoir' }],
      ['A', 'Roromanus…', { plan: 'appel' }], ['R', 'Oui ?', { plan: 'retourne' }], ['A', 'Quelle que soit la vérité qui t’attend, ne laisse pas les souvenirs des autres décider à ta place de qui tu es.', { plan: 'appel' }], ['R', 'Je m’en souviendrai.', { plan: 'retourne' }],
      ['R', 'Attendez… Je ne connais même pas votre nom.', { plan: 'retourne', geste: 'timide' }], ['A', 'Il y a mille ans que personne ne me l’a demandé.', { plan: 'appel' }], ['A', 'Je m’appelle…', { plan: 'nom' }],   // + : son nom n'est écrit nulle part avant cet instant
    ],
    adieu: [['R', 'Au revoir, Arwenou.', { plan: 'retourne', geste: 'coeur' }]],   // la réplique de Louenn, gardée pour la toute fin
  },
  // ------------------------------------------------------------ les archives : # pas de rail, . rail ; rayonnages [colonne, ligne, sens] ; h glisse d'est en ouest, v du nord au sud
  /* Grille vérifiée par « outils/niveau 3.5/archives solveur.js » : 7, 8 puis 15 déplacements depuis le départ. Le premier document apprend à rouler,
     le deuxième à pousser, le troisième demande la plaque tournante. Le rayonnage de l'ouest est un piège : poussé, il bouche le document. */
  archives: {
    plan: ['#..#...', '.......', '.......', '##.#..#', '......#'], plaque: [2, 1],
    meubles: [[1, 2, 'h'], [2, 1, 'h'], [4, 2, 'h'], [6, 0, 'h'], [2, 3, 'v']], depart: [2, 4],
    docs: [[6, 1, 'e'], [4, 0, 'n'], [0, 2, 'o']],
    aides: ['Un rayonnage ne glisse que dans le sens de ses roues. Les flèches de laiton, sur son toit, te le montrent.', 'À l’ouest, ne pousse pas : passe par le nord. La plaque tournante peut changer le sens d’un rayonnage.', 'Fais tourner le rayonnage sur la plaque, pousse-le vers le nord, puis longe le mur de l’ouest.'],
    aidesCalques: ['Observe la rose des vents : ses pétales doivent tous se rejoindre.', 'Une des feuilles est posée à l’envers. Retourne-la avec E.'],
  },
  // ------------------------------------------------------------ le combat de l'automate : textes à l'écran et pages du manuel
  atelier: { porte: 'Salle de combat', plaque: 'Gardien d’entraînement', planche: 'Le gardien' },
  automate: {
    combat: 'EN GARDE !', ko: 'FIN DE SERVICE', koSous: 'CLAC. SON TORSE S’OUVRE.', parfait: 'SANS UNE ÉGRATIGNURE !', perdu: 'REPOUSSÉE', menu: ['RETENTER TOUT DE SUITE', 'RELIRE LE MANUEL', 'QUITTER LE COMBAT'], garde: 'GARDE BRISÉE !', riposte: 'RIPOSTE !', encore: 'IL ENCHAÎNE !', feinte: 'FEINTE !', combo: 'EN CADENCE !', referme: 'IL SE REFERME', tot: 'TROP TÔT', clang: 'CLANG !', rate: 'TROP TARD !', mauvais: 'MAUVAISE RÉPONSE !', jauge: 'ENCRE DU SOLEIL VIDE', soleil: 'ENCRE DU SOLEIL : F',
    fait: { p: 'PARER', l: 'RECULER', s: 'SAUTER' }, touches: ['PARER', 'RECULER', 'SAUTER', 'FRAPPER', 'SOLEIL'],
    pages: { m_garde: ['LIS SA POSTURE,', 'RÉPONDS QUAND PARAÎT LE !', 'PUIS FRAPPE.'], m_estoc: ['ÉPÉE EN ARRIÈRE', 'IL VA PIQUER : PARE.', 'TOUCHE S'], m_lune: ['IL BONDIT', 'LA LUNE TOMBE : RECULE.', 'TOUCHE Q'], m_fauche: ['IL S’AGENOUILLE', 'IL VA FAUCHER : SAUTE.', 'TOUCHE ESPACE'], m_secret: ['SA GARDE CASSE ?', 'FRAPPE ! CLIC GAUCHE.', 'ENCRE PLEINE : F'] },
  },
  // ------------------------------------------------------------ épreuve des livres : cinq tomes, un registre de deux pages
  /* 1. Au bas de la dernière page d'un livre ancien, la « réclame » annonce le premier mot de la suite : c'est ainsi que les relieurs rangeaient les cahiers.
     2. Certains livres dorés cachent deux peintures sur leur tranche, une pour chaque sens où l'on évente les pages. */
  livres: {
    mots: ['S’ouvre sur ces mots', 'Souffle au suivant'],
    tomes: [{ id: 'aube', symbole: 'soleil', titre: 'Aube', teinte: [0.62, 0.30, 0.10], ouvre: 'Dorée, la première lueur grimpe aux étagères.', souffle: 'Voilées' }, { id: 'brume', symbole: 'nuage', titre: 'Brume', teinte: [0.20, 0.34, 0.40], ouvre: 'Voilées, les fenêtres ne montrent plus rien.', souffle: 'Tremblante' }, { id: 'crepuscule', symbole: 'etoile', titre: 'Crépuscule', teinte: [0.42, 0.12, 0.16], ouvre: 'Tremblante, une étoile s’allume avant les lampes.', souffle: 'Pâle' }, { id: 'lune', symbole: 'lune', titre: 'Lune', teinte: [0.13, 0.16, 0.36], ouvre: 'Pâle, elle lit par-dessus l’épaule des veilleurs.', souffle: 'Seul' }, { id: 'nuit', symbole: 'plume', titre: 'Nuit', teinte: [0.09, 0.20, 0.13], ouvre: 'Seul, quelqu’un veille, sans bouger une plume.', souffle: 'Dorée' }],
    ordre: ['aube', 'brume', 'crepuscule', 'lune', 'nuit'], depart: ['lune', 'aube', 'nuit', 'crepuscule', 'brume'],
    registre: [{ titre: 'Registre de la gardienne', texte: ['Au bas de sa dernière page,', 'chaque tome souffle au suivant', 'le mot par lequel il commence.', 'La ronde n’a pas de fin,', 'mais c’est le soleil qui ouvre la marche.'], pied: 'Range-les. Je tournerai la page.' }, { titre: 'Seconde page', texte: ['On croit qu’un livre n’a qu’un dos.', 'Retourne-les : sous l’or des tranches', 'dorment deux peintures.', 'La première est pour les curieux.', 'La seconde te regarde.'], pied: 'Que les cinq s’accordent, et la nuit ouvrira les yeux.' }],
    boucle: 'La ronde est juste… mais ce n’est pas le soleil qui l’ouvre.', dore: 'Une tranche dorée, toute lisse. Et si on éventait les pages ?', paysage: 'Un joli paysage. Mais ce n’est que la peinture des curieux…',
    aides: ['Prends un tome : il s’ouvre sur un mot, et en souffle un autre. Un fil d’or lie ceux qui se répondent.', 'Le soleil va tout à gauche. Il souffle « Voilées » : cherche le tome qui s’ouvre sur ce mot.', 'Soleil, nuage, étoile, lune, plume.'],
    aides2: ['Chaque tome cache deux peintures. Celles des cinq livres doivent être de la même main : suis la grande branche.', 'La branche brune passe d’un livre à l’autre, tout en bas. Évente ceux où elle s’interrompt.'],
  },
  // ------------------------------------------------------------ la stèle : figures dans l'ordre fille, mère, fille ; 0 de face, 1 vers la droite, 2 de dos, 3 vers la gauche
  statue: { depart: [0, 3, 2], noms: ['la fille de gauche', 'la mère', 'la fille de droite'], plan: { titre: 'Le mécanisme du socle', texte: ['Trois roues, une seule chaîne :', 'ce que l’une gagne, sa voisine le perd.'], pied: 'Dessin trouvé dans le torse du gardien' }, aide: 'Les roues se touchent : tourner une figure fait reculer ses voisines. Règle les filles et la mère ensemble.', aide2: 'Essaie de tourner {q} {n}.' },
  tableau: { avant: ['Dernier visiteur', 'il y a 998 ans', 'Sonnez doucement'], apres: ['Dernier visiteur', 'aujourd’hui', 'Enfin !'] },   // + : le tableau à volets du hall change quand elle a été reçue
  rayon: 'RAYON', allees: [['A à D', 'soleil'], ['E à H', 'nuage'], ['I à L', 'etoile'], ['M à P', 'lune'], ['Q à T', 'plume'], ['U à Z', 'soleil']], consigne: ['Archives', 'Un document sorti', 'est un document perdu.', 'Un document perdu', 'est un drame.'], ardoise: ['Le Nord se cache derrière l’étoile fixe', '3 épreuves = 1 clé', 'Penser à demander : et le Sud ?'],   // +
  surprises: {   // + : petites choses à découvrir, sans effet sur l'histoire
    sonnette: ['Sonner', [['Dernier visiteur', 'à l’instant', 'On arrive !'], ['Dernier visiteur', 'encore vous', 'Patience'], ['Dernier visiteur', 'oui oui', 'On a compris']]],
    nid: ['Regarder dans le berceau', ['Trois petits livres… Ils dorment.', 'Celui du milieu ronfle. Chut.']], feu: ['Se réchauffer', ['Un vrai feu, dans une bibliothèque en bois ?', 'Bon. J’espère que quelqu’un surveille.']],
    lunette: ['Regarder dans la lunette', ['Les étoiles du plafond… elles bougent vraiment !']], tube: ['Envoyer un mot', [['« Bonjour ? »', '', '« Chut. »']  , ['« Où est la clé ? »', '', '« Bien essayé. »'], ['« Qui répond ? »', '', '« Moi. Et toi ? »']], 'Réponse reçue par le tube'],
  },
  inscription: ['Deux regards vers celle qui leur donna la vie,', 'et le sien vers le gardien céleste.'],
};
