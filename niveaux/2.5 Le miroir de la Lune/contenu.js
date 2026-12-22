/* =====================================================================
   NIVEAU 2.5 · LE MIROIR DE LA LUNE · bloc de contenu
   Niveau 3 de Cacasouille. Tout ce qui peut changer se règle ici, sans
   toucher au code : textes, dialogues, noms, couleurs, places, durées, force
   des ennemis. Les passages en vue de côté sont en pixels (écran 1920 × 1080) ;
   la grande salle est en mètres (x vers l'est, z vers le sud, y vers le haut).
   Qui parle : C = Cacasouille, V = Violetta.
   Les répliques marquées « fixe » sont celles de Louenn, au mot près.
   Les autres sont écrites par Claude, à valider.
   ===================================================================== */
const CONTENU = {
  id: '2.5', nom: 'Le miroir de la Lune', version: 'v0.1',
  titre: { numero: 3, nom: 'Le miroir de la Lune' },
  artefact: 'Principal n°2',                       // message envoyé à « Cadeau Noël »

  // ------------------------------------------------------------ jouabilité
  reglages: {
    vie: 5, invincible: 1.5, marche: 330, course: 560,                       // vue de côté : pixels par seconde
    vitesse: 4.6, sprint: 6.6, saut: { hauteur: 1.05, duree: 0.78 },         // grande salle : mètres par seconde, mètres, secondes
    souris: 0.0024, camera: { distance: 4.3, hauteur: 1.55, angle: 0.24 },   // sensibilité ; caméra derrière Cacasouille
    // force = vitesse donnée au chevalier (m/s) ; degats = points de vie enlevés à Violetta et à ses chevaliers (troisième épreuve)
    poing: { force: 3.5, degats: 1, portee: 1.55 }, epee: { force: [4.9, 4.9, 10.8], degats: [2, 2, 4], portee: 2.15 },
    caillou: { force: 3.8, degats: 1, vitesse: 24, recharge: 0.3 }, onde: { force: 12.5, degats: 3, rayon: 6.5, recharge: 7 },
    chevalier: { vitesse: 2.1, annonce: 0.7, recharge: [2.3, 3.9], ensemble: 2, charge: 7.6, pv: 12 },   // ensemble : combien attaquent en même temps
    violetta: { pv: 99, vitesse: 2.2, annonce: 0.66, paliers: [66, 33] },     // paliers : à ces points de vie, elle appelle ses chevaliers
    sons: { voix: 3.4, violetta: 0.62, donjon: 0.42, arene: 0.5, echecs: 0.42, boss: 0.55, adieu: 0.7 },
  },

  // ------------------------------------------------------------ les cinq chevaliers, dans l'ordre où Violetta les nomme
  // metal : couleur de l'armure [rouge, vert, bleu] ; null = l'acier de la marionnette d'origine. encre : couleur du nom
  chevaliers: [
    { nom: 'Ynes', metal: [0.60, 0.76, 1.10], encre: '#35507e' },
    { nom: 'Lunaa', metal: [0.98, 0.80, 1.12], encre: '#6d4a86' },
    { nom: 'Aithanne', metal: null, encre: '#4c4a48' },
    { nom: 'Âne-A-ysse', metal: [0.70, 0.90, 0.66], encre: '#3f6238' },
    { nom: 'Thé-haut Jarre-î', metal: [1.20, 0.95, 0.58], encre: '#8a5f1c' },
  ],

  // ------------------------------------------------------------ le couloir (vue de côté)
  couloir: {
    longueur: 6500, plafond: 172, obscurite: 0.72, depart: 520, chat: 1500, violetta: 5740, halte: 5290, arche: 5880,
    decor: [
      { img: 'porte ouverte', plan: 'mur', x: 330, bas: 926, e: 0.86 },
      { img: 'torche', plan: 'mur', x: 860, y: 505, e: 0.8, flamme: true }, { img: 'bougies trio', plan: 'sol', x: 1130, e: 0.6, flamme: true },
      { img: 'pilier sombre', plan: 'mur', x: 1380, bas: 935, e: 0.92 }, { img: 'torche', plan: 'mur', x: 2070, y: 505, e: 0.8, flamme: true },
      { img: 'tonneaux', plan: 'sol', x: 2300, e: 0.55, fond: 0.3 }, { img: 'chaine crochet', plan: 'avant', x: 2430, y: 160, e: 1.1, parallaxe: 1.22 },
      { img: 'pilier sombre', plan: 'mur', x: 2730, bas: 935, e: 0.92 }, { img: 'torche', plan: 'mur', x: 3404, y: 505, e: 0.8, flamme: true },
      { img: 'bouclier', plan: 'sol', x: 3190, e: 0.62, fond: 0.15, rot: -0.35 }, { img: 'os', plan: 'sol', x: 3560, e: 0.55, rot: -1.4 },
      { img: 'pilier sombre', plan: 'avant', x: 2980, bas: 1130, e: 1.05, parallaxe: 1.3, sombre: 0.6 },
      { img: 'pilier sombre', plan: 'mur', x: 4060, bas: 935, e: 0.92 }, { img: 'crane clair', plan: 'sol', x: 4290, e: 0.72 }, { img: 'os', plan: 'sol', x: 4420, e: 0.5, rot: -1.1 },
      { img: 'torche', plan: 'mur', x: 4737, y: 505, e: 0.8, flamme: true },
    ],
    pensees: [
      { x: 0, texte: 'Le chat ! Il est passé à travers la porte… Hé, attends-moi !', expression: 'surprise' },
      { x: 3080, texte: 'Un bouclier, des os… Je ne suis pas la première à passer par ici.', expression: 'inquietude' },
    ],
  },
  // ------------------------------------------------------------ la sortie (vue de côté)
  sortie: { longueur: 3300, depart: 640, porte: 2620, plafond: -260, obscurite: 0.66, pensee: ['Derrière cette porte, il y a le chat. Et la vérité…', 'fierte'] },

  // ------------------------------------------------------------ l'arène des chevaliers (mètres ; l'arène va de -14 à 14)
  arene: {
    depart: [-9.5, 0], ligne: { x: 5.5, z: [-5, -2.5, 0, 2.5, 5] },
    coffres: [{ x: -8.6, z: -10.2, a: 0.5 }, { x: 10.2, z: -9.2, a: -0.7 }, { x: 1.2, z: 10.6, a: 3.0 }],      // l'épée est cachée au hasard dans l'un des trois
    tonneaux: [[-6.4, -8.4], [-5.5, -9.2], [-6.1, -7.4, 0.86], [8.0, -7.4], [8.9, -6.9, 0.9], [10.9, -6.6], [-1.2, 8.9], [3.8, 9.4], [-10.6, 7.9], [-9.7, 8.6, 0.9]],   // [x, z, taille]
    caisses: [[-8.2, -7.6, 0.2, 1.7], [-7.7, -6.4, 1.4, 1.35], [7.3, -9.6, 0.5, 1.7], [7.5, -9.5, 0.9, 1.2, 1], [2.9, 7.9, 0.1, 1.7], [0.7, 7.7, -0.3, 1.45], [-11.0, 5.6, 1.2, 1.7], [8.4, 7.6, 0.7, 1.8], [8.6, 7.4, 1.1, 1.25, 1]],   // [x, z, angle, taille, posée sur une autre]
    barrieres: [[-3.2, -5.6, 0.25], [3.4, -7.2, -0.2], [-4.4, 5.2, -0.35], [6.0, 4.4, 0.4], [9.4, 3.4, 1.45]],                 // [x, z, angle]
  },

  // ------------------------------------------------------------ dialogues
  dialogues: {
    rencontre: [
      ['V', 'Halte, aventurière. Pas un pas de plus.'],
      ['C', 'Ah ! Une armure… qui parle ?', { expression: 'surprise' }],
      ['V', 'Une armure qui veille. Que cherches-tu, si loin sous la terre ?'],
      ['C', 'Un chat. Un chat fantôme. Il vient de filer juste là, derrière toi !', { expression: 'neutre' }],
      ['V', 'Nul ne franchit ce seuil sans mon accord.'],
      ['C', 'Je cherche aussi des artefacts. Plusieurs, même.', { expression: 'fierte' }],
      ['V', 'Alors tes pas ne t’ont pas trompée. Je suis la gardienne de l’un d’eux : le miroir de la Lune. Il repose dans cette salle.'],
      ['C', 'Et… si je le demande gentiment ?', { expression: 'sourire' }],
      ['V', 'Bien peu d’aventuriers sont parvenus jusqu’ici. Aucun n’en est reparti vivant.'],
      ['C', 'D’accord. Donc pas gentiment.', { expression: 'peur' }],
      ['V', 'Sous ce métal, il n’y a plus de chair. Je suis l’esprit d’une guerrière. Il y a mille ans, ma reine m’a chargée de protéger l’un de ses artefacts.'],
      ['V', 'À chaque aventurier, je propose le même marché. Trois épreuves, que j’ai préparées avec soin. Surmonte-les, et tu repartiras avec le miroir de la Lune.'],
      { choix: [['« J’accepte ton marché. »', 'accepte'], ['« Trois épreuves… de quel genre ? »', 'genre'], ['« Et si j’échoue ? »', 'echoue']] },
    ],
    genre: [
      ['C', 'Trois épreuves… de quel genre ?', { expression: 'doute' }],
      ['V', 'La première demande de la force. La deuxième, de l’esprit. La troisième… tu la découvriras si tu arrives jusque-là.'],
      { choix: [['« J’accepte ton marché. »', 'accepte'], ['« Et si j’échoue ? »', 'echoue']] },
    ],
    echoue: [
      ['C', 'Et si j’échoue ?', { expression: 'inquietude' }],
      ['V', 'Alors tu me tiendras compagnie. J’ai l’éternité devant moi, et bien peu de conversation.'],
      { choix: [['« J’accepte ton marché. »', 'accepte'], ['« Trois épreuves… de quel genre ? »', 'genre']] },
    ],
    accepte: [
      ['C', 'J’accepte ton marché. Montre-moi ces épreuves.', { expression: 'fierte' }],
      ['V', 'Courage ou folie… nous verrons. Suis-moi.'],
    ],
    salle: [
      ['V', 'La grande salle de ma reine. Rien n’a bougé depuis mille ans.'],
      ['C', 'C’est immense…', { expression: 'surprise' }],
    ],
    aerien: [['V', 'Regarde bien. Ces pierres obéissent encore à ses ordres.']],
    chevaliers: [['V', 'Voici cinq anciens officiers du contingent royal. Ils servaient la reine, il y a mille ans. Comme moi, ils ne sont plus que des esprits chargés de garder ces lieux.']],
    defi1: [
      ['V', 'Défi n°1 : vaincs les cinq anciens chevaliers. Repousse-les hors de l’arène, tous les cinq.'],
      ['V', 'Toutes les armes sont permises. Une épée est même cachée dans l’un des trois coffres de l’arène.'],
      ['C', 'Cinq contre une… Au moins, il y a une épée.', { expression: 'fierte' }],
    ],
    victoire1: [['V', 'Cinq officiers hors de l’arène. Voilà des siècles que je n’avais pas vu cela.']],
    defi2: [
      ['V', 'Deuxième épreuve. Range ton épée : ici, c’est l’esprit qui frappe.'],
      ['V', 'Les échecs étaient l’un des jeux favoris de ma reine. Je lui disais que je la laissais gagner.'],
      ['C', 'Et c’était vrai ?', { expression: 'sourire' }],
      ['V', 'Jamais.'],
      ['V', 'Défi n°2 : remporte cette partie contre moi. À toi les blancs. À moi les noirs.'],
    ],
    victoire2: [['V', 'Mon roi s’incline. Ma reine aurait aimé te connaître.']],
    abandon2: [['V', 'Je couche mon roi. Cette partie est à toi.']],
    defaite2: [['V', 'Mat. Ma reine aurait souri… Replace tes pièces, aventurière. On recommence.']],
    nulle2: [['V', 'Ni vainqueur, ni vaincue. Cela ne suffit pas. On recommence.']],
    histoire: [
      ['V', 'Tu as gagné le droit de savoir à qui tu parles. Mon nom est Violetta.', { plan: 1 }],
      ['V', 'Il y a mille ans, j’étais l’une des guerrières les plus puissantes de ce royaume.', { plan: 2 }],
      ['V', 'Ma reine m’a confié une mission : protéger son artefact, le miroir de la Lune.', { plan: 3 }],
      ['V', 'Je suis morte. Mon dernier ordre, lui, ne s’est jamais éteint.', { plan: 4 }],
      ['V', 'Je reste ici, et je veille. Jusqu’à ce que quelqu’un parvienne à me libérer.', { plan: 4 }],
      ['V', 'Mais toi… toi, tu es différente. Tu n’es pas comme les autres aventuriers… Tu lui ressembles tellement…', { plan: 5, fixe: true }],
      ['C', 'Je ressemble… à qui ?', { plan: 6, expression: 'doute' }],
    ],
    defi3: [['V', 'Voici le troisième défi : tue-moi, et le miroir de la Lune sera à toi !', { fixe: true }]],
    appel1: [['V', 'Officiers ! À moi !']], appel2: [['V', 'Encore ! Montre-moi que je ne me trompe pas sur toi !']],
    adieu: [
      ['V', 'J’attendais ce moment depuis si longtemps…', { fixe: true }],
      ['V', 'Tu es celle que j’attendais depuis un millénaire.', { fixe: true }],
      ['V', 'Je sais que maintenant… je peux m’éteindre sans crainte.', { fixe: true }],
      ['V', 'Derrière cette porte se trouve le chat que tu cherches. Retrouve-le… il t’emmènera vers la vérité.', { fixe: true }],
      ['V', 'Adieu, aventurière…', { fixe: true }],
    ],
    repos: [['C', 'Repose-toi, Violetta.', { expression: 'tristesse' }]],
    miroir: [['C', 'Le miroir de la Lune… Il brille tout seul.', { expression: 'surprise' }]],
  },

  // ------------------------------------------------------------ petits messages
  messages: {
    victoires: ['Premier défi relevé !', 'Deuxième défi relevé !', 'Troisième défi relevé !'],
    dehors: '{nom} est hors de l’arène !', tombe: 'L’armure {de nom} s’effondre !', coffre: 'Trouve l’épée : elle est dans l’un des trois coffres', vide: 'Ce coffre ne contient que de la poussière…', lune: 'Une lune ! Une vie de plus.',
    epee: ['L’épée rouillée', 'Elle a mille ans, et encore du mordant.'], ko: 'Relève-toi, aventurière.', koLune: 'La lune t’en offre une de plus.',
    pousse: 'Pousse les cinq chevaliers hors de l’arène', protege: 'Ses chevaliers la protègent !', saute: 'Saute par-dessus l’onde de choc !',
    miroir: ['Le miroir de la Lune', 'Nouvel artefact · il projette un puissant faisceau de lumière'], faisceau: 'Maintiens le clic droit et vise le sceau de la porte',
    souris: 'Clique dans l’image pour tourner la caméra avec la souris', reprendre: ['« Reprendre : {chapitre} »', '« Recommencer depuis le début »'],
    chapitres: { defi1: 'première épreuve', combat1: 'l’arène des chevaliers', defi2: 'deuxième épreuve', echecs: 'la partie d’échecs', histoire: 'l’histoire de Violetta', boss: 'le combat contre Violetta', fin: 'les adieux', sortie: 'la sortie' },   // points de reprise si la page est rechargée
    echecs: 'Deux joueuses, une souris : chacune son tour', echec: 'Échec au roi !', mat: 'Échec et mat', pat: 'Pat : partie nulle', nulle: { materiel: 'Partie nulle : plus assez de pièces pour mater', cinquante: 'Partie nulle : cinquante coups sans prise ni pion', repetition: 'Partie nulle : la même position trois fois' },
    abandon: '« Je couche mon roi »', continuer: '« Non, je continue »', confirmer: 'Abandonner la partie ?',
  },
};
