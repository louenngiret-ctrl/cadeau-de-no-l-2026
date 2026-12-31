/* =====================================================================
   NIVEAU 4.4 · le jeu du farfadet, calé sur les mots de l'enregistrement de Louenn
   Une ligne = [seconde, pose, durée, mine, main gauche, main droite] ; poses : commun/theatre.js
   ===================================================================== */
'use strict';
N44.creations.push(function (N) {
  // une pose de plus : il nous montre du doigt
  Theatre.POSES.pointeVous = { racine: 1, torse: 4, tete: 5, chapeau: -5, 'bras haut G': 30, 'avant bras G': -78, 'bras haut D': -34, 'avant bras D': 92, 'main D': 0, 'cuisse G': 4, 'cuisse D': -6 };
  N.A.PARTITIONS = {
    intervenir: [[0, 'frotte', 0.3, 'malice'], [1.0, 'indexHaut', 0.35, 'vif', null, 'index'], [2.6, 'reverence', 0.45, 'moqueur', null, null], [3.75, 'grand', 0.25, 'joie'], [5.2, 'aVous', 0.35, 'conte'], [6.0, 'pointeG', 0.4, 'vif'], [7.5, 'coeur', 0.45, 'conte', null, null], [9.0, 'tempe', 0.35, 'vif'], [10.0, 'grand', 0.45, 'conte'], [11.7, 'neutre', 0.5, 'tristesse']],
    reunir: [[0, 'pointeG', 0.35, 'vif'], [0.8, 'aVous', 0.35, 'conte', null, null], [1.9, 'balaie', 0.35, 'vif'], [2.6, 'commence', 0.4, 'malice'], [3.6, 'grand', 0.3, 'joie']],
    gaffe: [[0, 'indexHaut', 0.2, 'moqueur', null, 'index'], [0.9, 'epaules', 0.3, 'malice', null, null]],
    horde: [[0, 'pointeD', 0.3, 'etonne'], [1.6, 'epaules', 0.35, 'moqueur', null, null], [2.6, 'tourne', 0.3, 'vif'], [3.4, 'salue', 0.3, 'joie']],
    'coup de main': [[0, 'epaules', 0.3, 'fatigue'], [0.9, 'tempe', 0.35, 'doute'], [1.6, 'commence', 0.35, 'malice']],
    tiens: [[0, 'nonNon', 0.3, 'malice', null, 'index'], [1.9, 'grand', 0.3, 'joie', null, null], [3.0, 'bravo', 0.3, 'joie'], [4.7, 'reverence', 0.4, 'moqueur', null, null], [5.8, 'pointeVous', 0.3, 'vif'], [6.3, 'poing', 0.25, 'fierte']],
    presente: [[0, 'coeur', 0.35, 'fierte'], [0.9, 'reverence', 0.45, 'joie'], [2.4, 'balaie2', 0.35, 'malice'], [3.7, 'tempe', 0.4, 'conte', null, 'index']],
    divinite: [[0, 'coeur', 0.3, 'conte'], [0.9, 'grand', 0.35, 'vif'], [1.8, 'balaie', 0.3, 'conte'], [2.6, 'balaie2', 0.3, 'vif'], [3.5, 'montreG', 0.3, 'conte'], [4.3, 'grand', 0.35, 'etonne'], [5.4, 'commence', 0.3, 'conte'], [6.2, 'indexHaut', 0.3, 'vif', null, 'index'], [7.0, 'nonNon', 0.25, 'colere', null, 'index'], [7.75, 'epaules', 0.2, 'colere', null, 'pouce bas']],
    ami: [[0, 'nonNon', 0.35, 'tendre'], [1.1, 'coeur', 0.4, 'sourire']],
    narrateur: [[0, 'indexHaut', 0.35, 'vif', null, 'index'], [1.5, 'epaules', 0.35, 'moqueur', null, null], [3.1, 'balaie', 0.4, 'fierte'], [4.3, 'pointeVous', 0.35, 'malice'], [5.9, 'grand', 0.3, 'joie', null, null]],
    pimenter: [[0, 'epaules', 0.3, 'fatigue'], [1.2, 'tourne', 0.35, 'conte'], [3.0, 'frotte', 0.35, 'malice'], [4.0, 'indexHaut', 0.3, 'moqueur', null, 'ok'], [5.0, 'aVous', 0.35, 'vif', null, null], [6.1, 'grand', 0.35, 'joie']],
    'il s agit': [[0, 'frotte', 0.3, 'malice'], [1.0, 'regarde', 0.35, 'moqueur']],
    'questions pour': [[0, 'plonge', 0.2, 'vif'], [0.5, 'saut', 0.25, 'joie'], [1.2, 'grand', 0.3, 'joie']],
    bienvenue: [[0, 'grand', 0.3, 'joie'], [1.1, 'reverence', 0.35, 'joie']],
    emission: [[0, 'balaie', 0.3, 'vif'], [1.2, 'indexHaut', 0.3, 'conte', null, 'index'], [2.0, 'balaie2', 0.35, 'vif', null, null], [4.2, 'montreG', 0.35, 'conte'], [6.0, 'grand', 0.35, 'etonne'], [7.1, 'epaules', 0.25, 'fatigue'], [7.6, 'nonNon', 0.25, 'colere'], [9.0, 'tempe', 0.25, 'effort'], [9.8, 'grand', 0.3, 'joie']],
    regles: [[0, 'indexHaut', 0.3, 'conte', null, 'index'], [2.0, 'tourne', 0.35, 'vif', null, null], [3.2, 'balaie', 0.3, 'conte'], [4.4, 'indexHaut', 0.3, 'vif', null, 'paix'], [5.6, 'indexHaut', 0.3, 'moqueur', null, 'index'], [6.2, 'frotte', 0.3, 'malice', null, null]],
    candidats: [[0, 'indexHaut', 0.3, 'vif', null, 'index'], [1.3, 'montreG', 0.35, 'joie'], [2.8, 'grand', 0.35, 'joie', null, null], [4.4, 'balaie2', 0.35, 'conte'], [6.4, 'coeur', 0.35, 'conte'], [7.4, 'pointeG', 0.3, 'joie']],
    'ma gauche': [[0, 'montreD', 0.35, 'malice'], [1.7, 'pointeD', 0.3, 'moqueur']],
    adversaires: [[0, 'montreD', 0.35, 'vif'], [1.6, 'plonge', 0.35, 'joie'], [2.5, 'balaie', 0.3, 'moqueur'], [4.7, 'tempe', 0.4, 'conte'], [5.9, 'poing', 0.35, 'peur'], [6.9, 'epaules', 0.3, 'moqueur', null, null]],
    duel: [[0, 'balaie', 0.35, 'vif'], [2.0, 'balaie2', 0.35, 'conte'], [3.5, 'aVous', 0.35, 'vif'], [5.0, 'indexHaut', 0.3, 'conte', null, 'index'], [6.2, 'coeur', 0.3, 'fierte', null, null], [7.7, 'grand', 0.3, 'joie'], [8.8, 'coeur', 0.2, 'fierte'], [9.3, 'frotte', 0.2, 'malice'], [9.6, 'coeur', 0.2, 'joie'], [10.0, 'poing', 0.2, 'vif'], [10.4, 'coeur', 0.2, 'fierte'], [11.0, 'grand', 0.25, 'joie'], [12.0, 'pointeVous', 0.25, 'vif'], [12.9, 'saut', 0.25, 'joie', null, null]],
    'bonne 1': [[0, 'bravo', 0.2, 'joie']], 'bonne 2': [[0, 'saut', 0.2, 'joie'], [1.0, 'bravo', 0.25, 'joie']], 'bonne 3': [[0, 'reverence', 0.3, 'fierte'], [1.2, 'grand', 0.3, 'joie']],
    'mauvaise 1': [[0, 'nonNon', 0.2, 'moqueur'], [0.8, 'epaules', 0.25, 'moqueur', 'pouce bas', 'pouce bas']], 'mauvaise 2': [[0, 'nonNon', 0.2, 'colere', null, 'index'], [1.1, 'epaules', 0.25, 'moqueur', null, 'pouce bas']], 'mauvaise 3': [[0, 'tempe', 0.3, 'doute'], [0.9, 'nonNon', 0.25, 'triste'], [1.6, 'epaules', 0.3, 'tristesse', null, 'pouce bas']],
    q1: [[0, 'indexHaut', 0.3, 'vif', null, 'index'], [1.6, 'coeur', 0.3, 'malice', null, null]], q2: [[0, 'commence', 0.3, 'conte'], [1.6, 'tourne', 0.3, 'vif']], q3: [[0, 'balaie', 0.3, 'vif'], [1.3, 'grand', 0.35, 'conte']], q4: [[0, 'aVous', 0.3, 'conte'], [1.4, 'nonNon', 0.3, 'peur']], q5: [[0, 'indexHaut', 0.3, 'vif', null, 'index'], [1.6, 'balaie2', 0.3, 'malice', null, null]],
    q6: [[0, 'frotte', 0.3, 'malice'], [1.8, 'coeur', 0.3, 'joie']], q7: [[0, 'tempe', 0.3, 'conte'], [1.9, 'poing', 0.25, 'colere'], [3.2, 'epaules', 0.3, 'fatigue', null, null]], q8: [[0, 'tourne', 0.3, 'vif'], [1.6, 'tempe', 0.3, 'malice']], q9: [[0, 'balaie', 0.3, 'conte'], [1.6, 'coeur', 0.35, 'tendre']], q10: [[0, 'commence', 0.3, 'vif'], [1.5, 'montreG', 0.35, 'joie'], [2.7, 'grand', 0.3, 'joie']],
  };
  for (const L of Object.values(N.A.PARTITIONS)) for (const l of L) if (l[3] === 'triste') l[3] = 'tristesse';
});
