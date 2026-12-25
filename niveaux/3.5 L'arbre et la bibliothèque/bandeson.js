/* =====================================================================
   NIVEAU 3.5 · la bande-son
   Une musique par situation ; chacune reprend où on l'avait laissée au lieu de recommencer. Quand on flâne, elle joue
   une minute et demie, se tait, laisse respirer la salle, puis une autre prend le relais selon l'avancée.
   Tout baisse sous les dialogues et les pensées. Chaque salle a son air, et de petits bruits qui lui ressemblent.
     N.musique('ambiance') lance la flânerie ; N.musique('arwenou') choisit le thème du temps de combat en cours
   ===================================================================== */
'use strict';
N35.creations.push(function () {
  const N = N35, { C, S, J, D } = N, B = C.bande, { cl, lerp } = J2D, P = N.PISTES, POS = {}, h = J.h, BS = (N.bandeSon = {}); let cour = null, base = 0, fl = null;
  const garder = () => { if (cour && P[cour]) POS[cour] = P[cour].temps || 0; }, depart = (n) => { const q = B.reprises.includes(n) ? POS[n] || 0 : 0; return q; };
  const lancer = (n, v, f) => { if (cour === n) { base = v; P[n].volume(v, f || 1); return; } garder(); if (cour && P[cour]) P[cour].arreter(f === undefined ? 1.6 : f); cour = n; base = v; if (n && P[n]) P[n].jouer(v, f === undefined ? 1.6 : f, depart(n)); };
  const liste = () => { const e = N.etat, n = (e.livres ? 1 : 0) + (e.bureau ? 1 : 0) + (e.archives ? 1 : 0); return e.deduit ? ['recherche', 'flanerie'] : n >= 2 ? ['recherche', 'ambiance'] : n === 1 ? ['flanerie', 'ambiance'] : ['ambiance', 'flanerie']; };
  N.musique = (nom, v, f) => {
    if (nom === 'ambiance') { if (fl) { fl.v = v; if (fl.joue) { base = v; if (P[cour]) P[cour].volume(v, f || 1.5); } } else { fl = { v, i: 0, t: 0, joue: true, n: liste()[0] }; lancer(fl.n, v, f); } N.piste = 'ambiance'; return; }
    fl = null; if (nom === 'arwenou') nom = (N.etat.phase || 1) === 3 || (N.etat.phase || 1) === 4 ? 'arwenou2' : 'arwenou'; if (nom && !P[nom]) nom = null; if (!nom) { garder(); if (cour && P[cour]) P[cour].arreter(f === undefined ? 1.6 : f); cour = null; N.piste = null; return; } lancer(nom, v, f); N.piste = nom === 'arwenou2' ? 'arwenou' : nom;
  };
  N.volume = (v, d) => { if (fl) { fl.v = v; if (!fl.joue) return; } base = v; if (cour && P[cour]) P[cour].volume(v, d); };
  // ------------------------------------------------------------ l'air de chaque salle : des ambiances longues, toujours là, toujours basses
  const AIR = {}; for (const n of ['souterrain', 'foret', 'feu']) AIR[n] = { p: P['air ' + n], v: 0 }; let parti = false, prochain = 6, tic = 0, tac = 0;
  const MEL = B.airs, distF = () => { const c = S.cam.position; return Math.hypot(c.x - 11.6, c.y - 0.8, c.z + 9.35); };
  /** Un petit bruit lointain, tiré parmi ceux de la salle */
  const ACC = { HA: [['bois grince', 0.10, 0.6], ['livre page', 0.10, 0.8]], GS: [['livre page', 0.20, 0.9], ['livre page', 0.14, 1.2], ['bois grince', 0.09, 0.7], ['livre pose', 0.10, 0.8]], RO: [['bois grince', 0.13, 0.8], ['livre pose', 0.12, 1.1], ['livre page', 0.12, 1.3], ['souffle', 0.07, 0.6]], AR: [['engrenage', 0.11, 0.7], ['declic', 0.12, 0.7], ['bois grince', 0.10, 0.6], ['loquet', 0.10, 0.9]], CA: [['clochettes', 0.07, 1.4], ['livre page', 0.10, 0.8], ['clochette seule', 0.06, 1.8]], BU: [['declic', 0.09, 0.6], ['bois grince', 0.09, 0.8], ['engrenage', 0.07, 1.2]], HB: [['clochette seule', 0.08, 0.5], ['eboulis', 0.05, 1.3], ['souffle', 0.10, 0.5]] };
  N.modules.push({ maj(dt) {
    const salle = S.salleVue || 'HA', enc = N.vue === 'encre', com = !!(N.AW && N.AW.combat), par = N.dialogue && !(N.dialogue.o && N.dialogue.o.auto), pen = N.pense && N.pense.active, tab = N.panneau || N.carton || N.carton2 || J.lecture;
    // sous une voix, la musique recule ; elle revient en douceur
    const but = par ? B.sousVoix : pen ? B.sousPensee : tab ? 0.7 : 1; BS.k = lerp(BS.k === undefined ? 1 : BS.k, but, cl(dt * (but < (BS.k || 1) ? 5 : 1.6), 0, 1)); for (const n in P) P[n].k = n.startsWith('air ') ? 1 : BS.k;
    // la flânerie : jouer, se taire, changer
    if (fl) { fl.t += dt; if (fl.joue && fl.t > B.flanerie.joue && !par) { fl.joue = false; fl.t = 0; garder(); if (P[cour]) P[cour].arreter(B.flanerie.fondu); cour = null; } else if (!fl.joue && fl.t > B.flanerie.silence && !par) { fl.i++; const L = liste(); fl.n = L[fl.i % L.length]; fl.joue = true; fl.t = 0; lancer(fl.n, fl.v, 5); } }
    // l'air des salles
    if (!parti && N.temps > 0.3) { parti = true; for (const n in AIR) if (AIR[n].p) AIR[n].p.jouer(0, 0, 0); } const m = MEL[salle] || {}; for (const n in AIR) { const q = AIR[n]; if (!q.p) continue; let v = (m[n] || 0) * (enc ? 0 : 1) * (com ? 0.3 : 1); if (n === 'feu') v = (salle === 'BU' || salle === 'CA') && !enc ? B.feu * cl(1.25 - distF() / 9, 0, 1) : 0; if (Math.abs(v - q.v) > 0.008) { q.v = v; q.p.volume(v, 1.4); } }
    if (enc || com || par) { prochain = Math.max(prochain, 2.5); return; } prochain -= dt; if (prochain < 0) { prochain = 5 + Math.random() * 9; const L = ACC[salle]; if (L) { const [n, v, r] = L[Math.floor(Math.random() * L.length)]; N.bruit(n, v * (0.7 + Math.random() * 0.5), r); } }
    // l'horloge du bureau, qu'on entend quand on s'approche
    if (salle === 'BU') { tic -= dt; if (tic < 0) { tic = 1.0; tac = 1 - tac; const c = S.cam.position, d = Math.hypot(c.x - 11.3, c.z + 12.4); if (d < 9) N.bruit('declic', 0.055 * cl(1.2 - d / 9, 0, 1), tac ? 1.25 : 1.05); } }
  } });
});
