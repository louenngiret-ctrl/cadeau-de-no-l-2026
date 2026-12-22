/* =====================================================================
   NIVEAU 2.5 · les règles des échecs (sans ordinateur : deux joueuses)
   Cases 0 à 63 : 0 = a8 (en haut à gauche, côté Violetta), 63 = h1.
   Couleur 0 = blancs (Cacasouille, en bas), 1 = noirs (Violetta, en haut).
     const P = ECHECS.partie();
     P.coups(case) → [{ de, vers, prise, promotion, roque, passant }] (coups légaux seulement)
     P.jouer(coup, 'dame') → le coup joué, avec tout ce qu'il faut pour l'animer
     P.etat → 'jeu', 'echec', 'mat', 'pat', 'nulle' ; P.trait → à qui de jouer ; P.raison
   ===================================================================== */
(function () {
  'use strict';
  const RANG = ['tour', 'cavalier', 'fou', 'dame', 'roi', 'fou', 'cavalier', 'tour'];
  const DROIT = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CAV = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const dedans = (c, r) => c >= 0 && c < 8 && r >= 0 && r < 8;
  function partie(depart) {
    const P = { cases: new Array(64).fill(null), trait: 0, roques: [[true, true], [true, true]], passant: -1, demi: 0, etat: 'jeu', raison: '', histoire: [], vues: {} };   // roques[couleur] = [petit, grand]
    let id = 0; const met = (i, t, c) => { P.cases[i] = { id: id++, t, c }; };
    if (depart) { depart.pieces.forEach(([i, t, c]) => met(i, t, c)); Object.assign(P, { trait: depart.trait || 0, roques: depart.roques || [[false, false], [false, false]], passant: depart.passant === undefined ? -1 : depart.passant }); }
    else for (let c = 0; c < 8; c++) { met(c, RANG[c], 1); met(8 + c, 'pion', 1); met(48 + c, 'pion', 0); met(56 + c, RANG[c], 0); }
    /** La case i est-elle attaquée par la couleur q ? */
    function attaquee(B, i, q) {
      const c = i % 8, r = i >> 3; const la = (x, y) => (dedans(x, y) ? B[y * 8 + x] : null);
      const s = q === 0 ? 1 : -1;   // un pion blanc prend vers le haut (r - 1) : il attaque depuis r + 1
      for (const d of [-1, 1]) { const p = la(c + d, r + s); if (p && p.c === q && p.t === 'pion') return true; }
      for (const [x, y] of CAV) { const p = la(c + x, r + y); if (p && p.c === q && p.t === 'cavalier') return true; }
      for (const [dirs, t] of [[DROIT, 'tour'], [DIAG, 'fou']]) for (const [x, y] of dirs) for (let n = 1; n < 8; n++) { if (!dedans(c + x * n, r + y * n)) break; const p = B[(r + y * n) * 8 + c + x * n]; if (!p) continue; if (p.c === q && (p.t === t || p.t === 'dame' || (p.t === 'roi' && n === 1))) return true; break; }
      return false;
    }
    const roi = (B, q) => B.findIndex(p => p && p.t === 'roi' && p.c === q);
    P.enEchec = (q, B) => { B = B || P.cases; const k = roi(B, q); return k >= 0 && attaquee(B, k, 1 - q); };
    P.roi = (q) => roi(P.cases, q);
    function bruts(i) {
      const B = P.cases, p = B[i]; if (!p) return []; const c = i % 8, r = i >> 3, L = []; const vers = (x, y, o) => { L.push(Object.assign({ de: i, vers: y * 8 + x }, o)); };
      const tente = (x, y) => { if (!dedans(x, y)) return false; const q = B[y * 8 + x]; if (!q) { vers(x, y); return true; } if (q.c !== p.c) vers(x, y, { prise: y * 8 + x }); return false; };
      if (p.t === 'pion') {
        const s = p.c === 0 ? -1 : 1, fin = p.c === 0 ? 0 : 7, dep = p.c === 0 ? 6 : 1, o = r + s === fin ? { promotion: true } : {};
        if (dedans(c, r + s) && !B[(r + s) * 8 + c]) { vers(c, r + s, o); if (r === dep && !B[(r + 2 * s) * 8 + c]) vers(c, r + 2 * s, { double: true }); }
        for (const d of [-1, 1]) if (dedans(c + d, r + s)) { const k = (r + s) * 8 + c + d, q = B[k]; if (q && q.c !== p.c) vers(c + d, r + s, Object.assign({ prise: k }, o)); else if (!q && k === P.passant) vers(c + d, r + s, { prise: r * 8 + c + d, enPassant: true }); }
      } else if (p.t === 'cavalier') CAV.forEach(([x, y]) => tente(c + x, r + y));
      else if (p.t === 'roi') {
        [...DROIT, ...DIAG].forEach(([x, y]) => tente(c + x, r + y));
        const r0 = p.c === 0 ? 7 : 0; if (r === r0 && c === 4 && !attaquee(B, i, 1 - p.c)) {
          const libre = (xs) => xs.every(x => !B[r0 * 8 + x]), sur = (xs) => xs.every(x => !attaquee(B, r0 * 8 + x, 1 - p.c)), tour = (x) => { const q = B[r0 * 8 + x]; return q && q.t === 'tour' && q.c === p.c; };
          if (P.roques[p.c][0] && tour(7) && libre([5, 6]) && sur([5, 6])) vers(6, r0, { roque: [r0 * 8 + 7, r0 * 8 + 5] });
          if (P.roques[p.c][1] && tour(0) && libre([1, 2, 3]) && sur([2, 3])) vers(2, r0, { roque: [r0 * 8, r0 * 8 + 3] });
        }
      } else for (const [x, y] of p.t === 'tour' ? DROIT : p.t === 'fou' ? DIAG : [...DROIT, ...DIAG]) for (let n = 1; n < 8; n++) if (!tente(c + x * n, r + y * n)) break;
      return L;
    }
    function applique(B, k, promo) { const p = B[k.de]; if (k.prise !== undefined) B[k.prise] = null; B[k.de] = null; B[k.vers] = k.promotion ? { id: p.id, t: promo || 'dame', c: p.c, promu: true } : p; if (k.roque) { B[k.roque[1]] = B[k.roque[0]]; B[k.roque[0]] = null; } }
    P.coups = (i) => { const p = P.cases[i]; if (!p || p.c !== P.trait || ['mat', 'pat', 'nulle'].includes(P.etat)) return []; return bruts(i).filter(k => { const B = P.cases.slice(); applique(B, k); return !P.enEchec(p.c, B); }); };
    P.tous = () => { const L = []; for (let i = 0; i < 64; i++) L.push(...P.coups(i)); return L; };
    const cle = () => P.cases.map(p => (p ? p.t[0] + p.t[1] + p.c : '.')).join('') + P.trait + P.roques.join() + (P.tous().some(k => k.enPassant) ? P.passant : '');
    function insuffisant() {   // roi seul, roi et cavalier, roi et fou (fous de même couleur) : personne ne peut mater
      const L = P.cases.map((p, i) => p && { t: p.t, c: p.c, i }).filter(p => p && p.t !== 'roi'); if (!L.length) return true; if (L.length === 1 && ['cavalier', 'fou'].includes(L[0].t)) return true;
      return L.every(p => p.t === 'fou') && new Set(L.map(p => (p.i + (p.i >> 3)) % 2)).size === 1;
    }
    P.evaluer = () => {
      const L = P.tous(), e = P.enEchec(P.trait); P.raison = '';
      if (!L.length) P.etat = e ? 'mat' : 'pat'; else if (insuffisant()) { P.etat = 'nulle'; P.raison = 'materiel'; } else if (P.demi >= 100) { P.etat = 'nulle'; P.raison = 'cinquante'; } else if ((P.vues[cle()] || 0) >= 3) { P.etat = 'nulle'; P.raison = 'repetition'; } else P.etat = e ? 'echec' : 'jeu';
      return P.etat;
    };
    P.jouer = (k, promo) => {
      const p = P.cases[k.de], q = k.prise !== undefined ? P.cases[k.prise] : null; applique(P.cases, k, promo);
      if (p.t === 'roi') P.roques[p.c] = [false, false]; for (const i of [k.de, k.vers]) { if (i === 63) P.roques[0][0] = false; if (i === 56) P.roques[0][1] = false; if (i === 7) P.roques[1][0] = false; if (i === 0) P.roques[1][1] = false; }
      P.passant = k.double ? (k.de + k.vers) / 2 : -1; P.demi = p.t === 'pion' || q ? 0 : P.demi + 1; P.trait = 1 - P.trait;
      const c = Object.assign({ piece: p, prisePiece: q, promu: k.promotion ? promo || 'dame' : null }, k); P.histoire.push(c); { const x = cle(); P.vues[x] = (P.vues[x] || 0) + 1; } P.evaluer(); return c;
    };
    P.vues[cle()] = 1; P.evaluer(); return P;
  }
  const nom = (i) => 'abcdefgh'[i % 8] + (8 - (i >> 3)), numero = (s) => 'abcdefgh'.indexOf(s[0]) + (8 - +s[1]) * 8;
  window.ECHECS = { partie, nom, numero, RANG };
})();
