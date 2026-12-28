/* =====================================================================
   NIVEAU 3.6 · la bande-son (v0.2)
   Une musique par lieu, jamais deux à la fois : l'une s'éteint, on respire, l'autre se lève là où on l'avait laissée.
   Elle se tait un peu quand Roromanus pense ou lit. Les ambiances suivent les choses qui les font (poêle, horloge, eau,
   grillons), et chaque lieu a son écho. Volumes et noms de fichiers : contenu.js.
   ===================================================================== */
'use strict';
{
  const N = N35, { C, R, son } = N, { cl, lerp } = J2D, PISTES = N.PISTES, VS = R.sons, hyp = Math.hypot;
  // ------------------------------------------------------------ musiques : enchaînées, avec un silence entre deux
  let courante = null, att = null; const MEM = {};
  N.musique = (nom, vol, fondu, depuis) => {
    if (nom && !PISTES[nom]) nom = null; const f = fondu === undefined ? 2 : fondu;
    if (nom && nom === courante) { if (att) { att.vol = vol; if (depuis !== undefined) att.depuis = depuis; } else if (depuis !== undefined) PISTES[nom].jouer(vol, f, depuis); else PISTES[nom].volume(vol, f || 1); N.piste = nom; return; }
    let reste = 0; if (courante && !att) { MEM[courante] = PISTES[courante].temps; PISTES[courante].arreter(Math.min(2.4, Math.max(0.3, f * 0.8))); reste = Math.min(1.5, f * 0.6); } else if (att) reste = att.t;
    courante = nom; N.piste = nom; att = nom ? { nom, vol, f, t: reste, depuis } : null;
  };
  N.volume = (v, d) => { if (att) att.vol = v; else if (courante) PISTES[courante].volume(v, d); };
  // ------------------------------------------------------------ écho du lieu, ajouté à tous les bruitages
  N.reverb = 0; { const b = N.bruit; N.bruit = (nom, v, k, o) => b(nom, v, k, (o && o.echo !== undefined) || !N.reverb ? o : Object.assign({ echo: N.reverb }, o)); }
  const EC3 = { EN: 0.08, SA: 0.03, CU: 0.07, RE: 0.10, BI: 0.03, CO: 0.12, CA: 0.03, AT: 0.06, SE: 0.07, BA: 0.22, BS: 0.28, CD: 0.03, AF: 0.09 };
  // ------------------------------------------------------------ quelle musique, où
  const Z2 = [[4300, 6950, 'clairiere'], [6950, 9950, 'herbes'], [9950, 11780, 'hameau'], [11780, 13480, 'herbes'], [13480, 14950, 'camp'], [14950, 16450, 'valse'], [16450, 18600, null], [18600, 30000, 'clairiere']];
  const P3 = { EN: ['maison', 0.80], SA: ['maison', 1], CU: ['cuisine', 0.85], RE: ['cuisine', 0.40], BI: ['biblio', 1.05], CO: ['arbre', 1.15], CA: ['amis', 1], AT: ['atelier', 0.95], SE: ['serre', 1.05], BA: ['bains', 1.05], BS: ['bassin', 0.95], CD: ['chambre', 0.95], AF: ['cachee', 0.95] };
  let zone = -1, piece = '', tPiece = 0, voulue = '', tJoue = 99; const TENUE = 15, INSTALLE = 5;   /* une musique qui vient de commencer reste au moins 15 s, sauf si Roromanus s'installe 5 s ailleurs */
  N.zoneMusique = (forcer) => { if (forcer) { zone = -1; piece = ''; tPiece = 9; tJoue = 99; } };
  const jeu2 = () => N.PR && N.PR.mode === 'jeu' && !N.dialogue, x2 = () => N.PR.h.x;
  function choisir(dt) {
    tJoue += dt;
    if (N.vue === 'prairie') { if (!jeu2()) return; const x = x2(); let z = Z2.findIndex(q => x >= q[0] && x < q[1]); if (z < 0) return; if (zone >= 0 && z !== zone) { const q = Z2[zone]; if (x > q[0] - 170 && x < q[1] + 170) z = zone; } if (z === zone) { tPiece = 0; return; } tPiece += dt; if (zone >= 0 && Z2[z][2] && tJoue < TENUE && tPiece < INSTALLE) return; zone = z; tPiece = 0; tJoue = 0; let n = Z2[z][2]; if (Z2[z][0] === 16450 && N.etat.projete) n = 'clairiere'; if (n) N.musique(n, VS[n] || VS.prairie, 2.6); else N.musique(null, 0, 4); return; }
    const J = N.J, S = N.S; if (!J || !S || J.mode !== 'jeu' || N.etat.portail || (N.etat.affiche && N.etat.boite)) return; const s = S.salleDe(J.h.pos.x, J.h.pos.z); if (!s) return; const D = N.D3 && N.D3.disque; const n = D && D.on && ['AF', 'BS'].includes(s) ? 'disque' : P3[s][0], k = n === 'disque' ? (s === 'AF' ? 1 : 0.35) : P3[s][1], cle = n + k; if (cle !== voulue) { voulue = cle; tPiece = 0; } tPiece += dt; if (cle === piece || tPiece < (piece ? 0.7 : 0)) return; if (piece && tJoue < TENUE && tPiece < INSTALLE && !['BS', 'CD', 'AF'].includes(s)) return; if (n !== piece.replace(/[0-9.]+$/, '')) tJoue = 0; piece = cle; N.musique(n, (VS[n] || VS.refuge) * k, 2.4);
  }
  // ------------------------------------------------------------ ambiances : chacune a sa source
  const A = () => N.AMB || {}, cible = {}; let allumees = false, tA = 0; const pres = (x, z, r) => { const h = N.J.h.pos; return cl(1 - hyp(h.x - x, h.z - z) / r, 0, 1); }, pr2 = (x, l) => cl(1 - Math.abs(x2() - x) / l, 0, 1);
  function ambiances(dt) {
    tA -= dt; if (tA > 0) return; tA = 0.25; const L = A(); for (const n in L) cible[n] = 0; const PP = C.prairie;
    if (N.vue === 'prairie' && N.PR) { const x = x2(), deh = cl((x - 3300) / 1200, 0, 1); let t = 0; for (const q of PP.couloir.torches) t = Math.max(t, pr2(q, 640)); cible.torche = 0.34 * t; cible.vent = 0.20 * (1 - deh) + 0.10 * pr2(PP.stele + 200, 1500); cible.ruisseau = 0.40 * Math.pow(pr2(PP.pont, 1600), 1.4); cible.nuit = 0.10 * deh; cible.oiseaux = 0.34 * deh * (1 - pr2(PP.stele + 300, 1300)); cible.grillons = 0.26 * cl((x - 8600) / 1500, 0, 1) * (1 - 0.6 * pr2(PP.stele + 300, 1300)); cible.feu = 0.62 * Math.pow(pr2(14290, 900), 1.3); N.reverb = 0.30 * (1 - deh) + 0.05 * deh + 0.10 * pr2(PP.stele + 200, 1200); }
    else if (N.vue === '3d' && N.J) { const s = N.S.salleDe(N.J.h.pos.x, N.J.h.pos.z) || 'SA', e = N.etat, haut = N.J.h.sol > 2; N.reverb = EC3[s] || 0; cible.feu = Math.max(s === 'SA' || s === 'EN' ? 0.62 * Math.pow(pres(7.1, 15.9, 6.5), 1.2) : 0, s === 'CU' ? 0.50 * Math.pow(pres(11.6, 24.1, 5.5), 1.2) : 0); cible.bouilloire = s === 'CU' ? 0.50 * Math.pow(pres(11.8, 24.1, 4.5), 1.2) : 0; cible.horloge = Math.max(s === 'EN' ? 0.75 * Math.pow(pres(0.3, 15.9, 7), 1.3) : 0, s === 'BI' ? 0.55 * Math.pow(pres(12.3, 7.0, 4.5), 1.3) : 0, s === 'CD' ? 0.45 * Math.pow(pres(34, 4.7, 4), 1.3) : 0);
      cible.grillons = s === 'CO' ? 0.30 : s === 'SE' ? 0.24 : s === 'CD' || s === 'CA' ? 0.05 : 0; cible.nuit = s === 'CO' ? 0.09 : s === 'SE' ? 0.07 : 0; cible.oiseaux = s === 'CO' ? (haut ? 0.26 : 0.14) : s === 'SE' ? 0.16 : 0; cible.vent = s === 'CO' ? (haut ? 0.22 : 0.08) : s === 'AF' ? 0.06 : 0; cible.ruisseau = s === 'BS' ? 0.36 : s === 'CO' && e.bassin ? 0.10 : s === 'CD' ? 0.04 : 0; cible.gouttes = s === 'BA' ? 0.42 : s === 'BS' ? 0.24 : s === 'RE' ? 0.10 : 0; if (e.portail) for (const n in cible) cible[n] *= 0.35; }
    for (const n in L) if (allumees) L[n].volume(cible[n] || 0, 0.9);
  }
  N.airs = (oui) => { allumees = oui; const L = A(); for (const n in L) if (oui) L[n].jouer(0, 0.5, 0); else L[n].arreter(1.2); tA = 0; };
  // ------------------------------------------------------------ petits sons isolés : un oiseau, une goutte, une branche
  let tO = 6; function isoles(dt) {
    tO -= dt; if (tO > 0 || !allumees) return; if (N.vue === 'prairie' && N.PR) { tO = 7 + Math.random() * 11; const x = x2(); if (x > 4500 && x < 16800 && jeu2()) N.bruit('oiseau', 0.10 + 0.10 * Math.random(), 0.92 + Math.random() * 0.2, { echo: 0.22 }); return; }
    if (N.vue !== '3d' || !N.J) return; tO = 6 + Math.random() * 10; const s = N.S.salleDe(N.J.h.pos.x, N.J.h.pos.z); if (s === 'BA' || s === 'BS') { tO = 3 + Math.random() * 6; N.bruit('goutte', 0.16 + 0.12 * Math.random(), 0.85 + Math.random() * 0.4, { echo: 0.5 }); } else if (s === 'CO') N.bruit(Math.random() < 0.5 ? 'oiseau' : Math.random() < 0.6 ? 'feuillage' : 'balancoire', 0.13, 0.9 + Math.random() * 0.2, { echo: 0.2 }); else if (s === 'SE') N.bruit(Math.random() < 0.6 ? 'oiseau' : 'feuillage', 0.09, 1, { echo: 0.15 }); else if (s === 'CD' && Math.random() < 0.25) N.bruit('ronron', 0.10, 1); }
  // ------------------------------------------------------------ à chaque image
  let kD = 1; N.modules.push({ maj(dt) {
    if (att) { att.t -= dt; if (att.t <= 0) { const a = att; att = null; const q = a.depuis !== undefined ? a.depuis : MEM[a.nom] || 0; PISTES[a.nom].jouer(a.vol, a.f, q); } }
    const bas = N.pense.active || (N.J && N.J.lecture) || N.carton2 || N.panneau ? 0.58 : N.dialogue ? 0.80 : 1; kD += (bas - kD) * cl(dt * 2.6, 0, 1); for (const n in PISTES) PISTES[n].k = kD;
    choisir(dt); ambiances(dt); isoles(dt);
  } }); void lerp;
}
