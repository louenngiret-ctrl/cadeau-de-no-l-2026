/* La page de fin d'un niveau (31 déc.) : dans « Cadeau Noël », elle reste à l'écran le temps d'être lue, puis la suite part toute seule.
   E, Entrée, Espace ou un clic : on passe à la suite tout de suite. Niveau ouvert seul : la page reste, R rejoue (comme avant).
     fin = FIN.creer({ t, duree, fondu, sortir })      t : départ (négatif = petite attente) ; fondu : secondes pour effacer la page avant la suite
                                                        (0 = la page reste sous le fondu de « Cadeau Noël ») ; sortir() : appelé au moment de partir (couper les sons)
     FIN.maj(fin, dt, E)                                à chaque image, à la place de « fin.t += dt »
     FIN.a(fin)                                         opacité de la page (de 1 à 0 quand elle s'efface)
     FIN.touche, FIN.texte                              la touche et le mot du bas de la page */
window.FIN = (() => {
  'use strict';
  const SEUL = parent === window, MINI = 1.8, DUREE = 10;
  const dire = (o) => { try { if (!SEUL) parent.postMessage(o, '*'); } catch (e) { /* niveau ouvert seul */ } };
  let clic = false; addEventListener('pointerdown', () => { clic = true; }, true);
  return {
    SEUL, touche: SEUL ? 'R' : 'E', texte: SEUL ? 'Rejouer' : 'Continuer', ligne: SEUL ? 'R : rejouer' : 'E : continuer',
    creer(o) { clic = false; dire({ cadeau: 'gagne' }); return Object.assign({ t: 0, duree: DUREE, fondu: 0, k: 1, s: -1, parti: false }, o || {}); },
    maj(f, dt, E) {
      f.t += dt;
      if (SEUL) { if (E.appuye('rejouer')) location.reload(); return; }
      if (f.parti) return;
      const veut = clic || E.appuye('agir') || E.appuye('saut') || E.appuye('passer'); clic = false;
      if (f.s < 0 && (f.t > f.duree || (veut && f.t > MINI))) { f.s = 0; if (f.sortir) f.sortir(); }
      else if (f.s >= 0) f.s += dt;
      if (f.s < 0) return;
      f.k = f.fondu ? Math.max(0, 1 - f.s / f.fondu) : 1;
      if (f.s >= f.fondu) { f.parti = true; dire({ cadeau: 'fin' }); }
    },
    a: (f) => f.k,
  };
})();
