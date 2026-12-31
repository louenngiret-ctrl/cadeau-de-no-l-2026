/* =====================================================================
   NIVEAU 2.6 · LA CHAMBRE DE LA REINE · cœur du niveau
   Deux images superposées : le monde en 3D (toile « monde », monde.js) et
   par-dessus les bulles et l'interface (toile « jeu »).
   N rassemble tout ce que les autres fichiers partagent :
     cote.js (Cacasouille, le chat, la vue de côté), combats.js (chevaliers, cuisinier),
     chambre.js (la chambre en 3D, l'enquête), journal.js (le carnet), scenario.js (le déroulé).
   Les scènes sont des « fils » : function* () { yield 1.2; yield* N.parler([...]); yield () => condition; }
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, MS = C.messages, { W, H, cl, lerp } = J2D, T = THREE;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, tresDoux = (u) => { u = cl(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); }, sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  const RACINE = '../../', toile = document.getElementById('jeu'), monde = document.getElementById('monde');
  toile.getContext('2d', { alpha: true }); const ctx = J2D.ecran(toile), E = J2D.entrees, son = J2D.sons(); Object.assign(E.CARTE, { tirer: ['KeyK', 'Souris2'], chat: ['KeyC'], carnet: ['Tab'], journal: ['KeyJ'], fronde: ['KeyR'], frapper: ['KeyQ', 'KeyX', 'Souris0'] });
  const N = (window.N26 = { C, R, ctx, E, son, doux, tresDoux, sortie, RACINE, temps: 0, attente: 0, IMG: {}, MOD: {}, ATL: {}, bandes: 0, bandesC: 0, voile: 1, voileC: 1, voileV: 1.2, voileCouleur: '0,0,0', hud: 0, hudC: 0, dialogue: null, choix: null, orateurs: {}, fin: null, baisse: 1, etat: { chapitre: 'debut', principal: false, secondaires: [], morts: 0, lus: {}, indices: [], deductions: 0, page: 0 }, dieu: false });
  { const X = Marionnette.EXPRESSIONS; X.triste = X.triste || X.tristesse; X.gene = X.gene || Object.assign({}, X.doute, { humeur: 'sourire', joues: 0.8 }); }
  E.auPremierGeste(() => { son.init(); son.preparerEchantillons(); });
  { const ajuste = () => { const k = Math.min(innerWidth / W, innerHeight / H); monde.style.width = W * k + 'px'; monde.style.height = H * k + 'px'; }; addEventListener('resize', ajuste); ajuste(); }
  const REG = { volume: 1, aide: true }; try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }

  // ------------------------------------------------------------ sons
  const VAR = { maille: 4, 'maille course': 4, epee: 3, clash: 4, 'maille piece': 3, os: 3, fonte: 3, page: 3, 'pas bois': 4, 'livre page': 3, 'clochette seule': 6, corde: 3, 'pas pierre': 5, 'pas tapis': 4, tissu: 2, goutte: 4, clochettes: 5, touche: 3 };
  /** Bruitage : N.bruit('clash', volume, vitesse) ; les familles (épée, clash…) varient toutes seules */
  // chaque salle de pierre répond à sa façon ; la chambre, pleine de tissus, ne résonne pas
  const ECHO = { donjon: 0.16, ascenseurs: 0.16, cabine: 0.10, escalier: 0.24, trone: 0.30, tour: 0.26, cuisines: 0.07 };
  N.bruit = (nom, volume, vitesse) => { const n = VAR[nom] ? nom + ' ' + (1 + Math.floor(Math.random() * VAR[nom])) : nom; son.jouerEchantillon(n, { volume: volume === undefined ? 0.8 : volume, vitesse: (vitesse || 1) * (0.95 + Math.random() * 0.1), echo: (N.A && N.A.zone && ECHO[N.A.zone.nom]) || 0 }); };
  // le moteur commun a des sons fabriqués par le code ; ici, chacun est remplacé par un vrai enregistrement
  const VRAIS = { pas: ['pas pierre', 0.42], atterrit: ['atterrit pierre', 0.6], souffle: ['tissu', 0.55, 1.15], touchee: ['touche', 0.8], alerte: ['degaine', 0.42, 1.3], lourd: ['choc pierre', 0.6, 0.6], toc: ['choc pierre', 0.5, 1.3], elastique: ['fronde', 0.7], enclenche: ['cran', 0.6], artefact: ['harpe monte', 0.6], eclat: ['clochettes', 0.6], onde: ['deesse eclat', 0.35], page: ['page', 0.5], clic: ['cran', 0.35, 1.2], pensee: ['papier', 0.18, 1.2] }; const fabrique = son.jouer; son.jouer = (nom, k) => { const v = VRAIS[nom]; if (v) N.bruit(v[0], v[1] * (typeof k === 'number' && k <= 1 ? k : 1), v[2]); else fabrique(nom, k); };
  const PISTES = {}; let courante = null;
  N.miaou = (v) => N.bruit('miaou ' + (1 + Math.floor(Math.random() * 2)), v === undefined ? 0.7 : v);
  /** Musique : fondu enchaîné vers une autre piste (null = silence) */
let suite = 0, attente = null; N.musique = (nom, volume, fondu, depuis) => {
    volume = (volume === undefined ? 1 : volume) * R.musique; const f = fondu === undefined ? 1.6 : fondu, c = courante; if (nom && c === nom) { if (attente && attente.nom === nom) attente.volume = volume; else PISTES[nom].volume(volume, fondu || 1); return; }
    const sort = Math.min(f, 1.1), joue = c && !(attente && attente.nom === c); if (c) PISTES[c].arreter(nom ? sort : f); courante = nom; N.piste = nom; attente = null; const moi = ++suite; if (!nom) return;
    const debut = () => { if (moi !== suite) return; const v = attente ? attente.volume : volume; attente = null; PISTES[nom].jouer(v, Math.max(0.3, joue ? Math.min(f, 1.8) : f), depuis === undefined ? 0 : depuis); }; if (joue && sort > 0.05) { attente = { nom, volume, t: sort * 0.92, debut }; } else debut();
  };
  N.majMusique = (dt) => { if (attente) { attente.t -= dt; if (attente.t <= 0) attente.debut(); } };
  N.volume = (v, d) => { if (attente) attente.volume = v * R.musique; else if (courante) PISTES[courante].volume(v * R.musique, d); };
  /** Ambiance du lieu (vent, feu, tic-tac) : une seconde piste, sous la musique */
  const airs = {}; N.ambiance = (nom, volume, fondu, voie) => { voie = voie || 'lieu'; const v = (volume === undefined ? 1 : volume) * R.ambiance, c = airs[voie]; if (c && c !== nom) PISTES[c].arreter(fondu === undefined ? 1.8 : fondu); if (nom && c !== nom) PISTES[nom].jouer(v, fondu === undefined ? 1.8 : fondu, 0); else if (nom) PISTES[nom].volume(v, fondu || 1); airs[voie] = nom; };

  /** Les bruits de chaque lieu : de vrais petits sons, de loin en loin, jamais un souffle continu. [nom, volume, vitesse] */
  const LIEUX = { couloir: [['torche', 0.10, 1], ['bois grince', 0.10, 0.8]], armes: [['maille 2', 0.10, 0.8], ['fonte 1', 0.06, 0.7], ['torche', 0.10, 1]], cachots: [['vieille grille', 0.07, 0.75], ['porte de fer', 0.05, 0.6], ['corde 2', 0.08, 0.7]], ascenseurs: [['treuil court', 0.08, 0.8], ['rouage', 0.10, 0.8], ['corde 1', 0.08, 0.8]], remparts: [['corbeau', 0.14, 0.95], ['rafale', 0.12, 0.8], ['corbeau', 0.08, 1.1]], cuisines: [['fonte 2', 0.09, 0.9], ['bois grince 2', 0.09, 0.9], ['verre', 0.05, 0.9]], escalier: [['rafale', 0.10, 0.65], ['torche', 0.09, 1]], trone: [['bois grince', 0.09, 0.7], ['rafale', 0.08, 0.6], ['torche', 0.10, 1]], tour: [['rafale', 0.12, 0.7], ['bois grince 2', 0.10, 0.8]], chambre: [['bois grince', 0.06, 0.9], ['clochette seule 3', 0.04, 0.9]] }, FOND = { cachots: ['air gouttes', 0.55], ascenseurs: ['air gouttes', 0.30], tour: ['air nuit', 0.30], escalier: ['air nuit', 0.22], cuisines: ['air feu', 0.45], chambre: ['air feu', 0.16] }; let dernierL = null, prochain = 5, tour = 0;
  N.majLieux = (dt) => { let z = N.A && N.A.zone && N.A.zone.nom; if (!z) return; if (!LIEUX[z] && N.A.h.pos.x < 100) { const x = N.A.h.pos.x; z = x < 30 ? 'couloir' : x < 50 ? 'armes' : 'cachots'; } if (z !== dernierL) { dernierL = z; prochain = 4 + 3 * Math.random(); const F = FOND[z]; N.ambiance(F ? F[0] : null, F ? F[1] : 0, 2.5, 'fond'); } if ((prochain -= dt) > 0) return; prochain = 6 + 9 * Math.random(); const B = LIEUX[z]; if (!B || N.dialogue || (N.pense && N.pense.active) || N.voile > 0.5 || (N.CO && N.CO.actif)) return; const [n, v, r] = B[tour++ % B.length]; N.bruit(n, v, r); };

  // ------------------------------------------------------------ fils : les scènes avancent avec le temps du jeu
  let fils = [];
  N.lancer = (gen, nom) => { const f = { gen, att: 0, nom: nom || '', fini: false }; fils.push(f); return f; };
  N.arreterFils = (nom) => { for (const f of fils) if (!nom || f.nom === nom) f.fini = true; };
  function majFils(dt) {
    for (const f of fils.slice()) {
      let reste = dt; for (let garde = 0; garde < 200 && !f.fini; garde++) {
        if (typeof f.att === 'number') { if (f.att > reste) { f.att -= reste; break; } reste -= f.att; } else if (typeof f.att === 'function') { if (!f.att()) break; } else if (f.att && f.att.gen) { if (!f.att.fini) break; }
        const r = f.gen.next(); if (r.done) { f.fini = true; break; } f.att = r.value === undefined ? 0 : r.value; if (f.att === 0 && reste <= 0) break;
      }
    }
    fils = fils.filter(f => !f.fini);
  }
  N.plusTard = (s, f) => N.lancer((function* () { yield s; f(); })(), 'retard');

  // ------------------------------------------------------------ la caméra 3D
  const K = (N.cam = { p: new T.Vector3(0, 3, 12), c: new T.Vector3(0, 1.5, 0), fov: 50, roulis: 0, trauma: 0, souffle: 1, plan: null, t: 0 });
  const V = (a) => (a.isVector3 ? a.clone() : new T.Vector3(a[0], a[1], a[2]));
  /** Plan fixe, avec une dérive lente (mètres par seconde) pour que l'image vive */
  N.nCoupe = 0; K.couper = (p, c, fov, o) => { K.coupe = 2; N.nCoupe++; K.p.copy(V(p)); K.c.copy(V(c)); if (fov) K.fov = fov; K.plan = { type: 'fixe', t: 0, dp: V((o && o.dp) || [0, 0, 0]), dc: V((o && o.dc) || [0, 0, 0]), df: (o && o.df) || 0 }; };
  /** Mouvement jusqu'à une nouvelle place : départ et arrivée en douceur ; o.arc = hauteur ajoutée au milieu, o.dp = dérive à l'arrivée */
  K.aller = (p, c, fov, d, o) => { o = o || {}; K.plan = { type: 'aller', t: 0, d, p0: K.p.clone(), c0: K.c.clone(), f0: K.fov, p1: V(p), c1: V(c), f1: fov || K.fov, arc: o.arc || 0, courbe: o.courbe || tresDoux, dp: V(o.dp || [0, 0, 0]), dc: V(o.dc || [0, 0, 0]), df: o.df || 0 }; };
  /** Travelling le long de points : [[t, p, c, fov], …] (courbe lisse passant par tous) */
  K.trajet = (cles, o) => { K.plan = { type: 'trajet', t: 0, cles: cles.map(k => [k[0], V(k[1]), V(k[2]), k[3]]), o: o || {} }; };
  /** Caméra calculée à chaque image : f(dt, S) remplit S.p, S.c, S.fov ; fondu depuis la place actuelle en d secondes */
  K.suivre = (f, d) => { K.plan = { type: 'suivre', f, t: 0, d: d || 0, p0: K.p.clone(), c0: K.c.clone(), f0: K.fov, S: { p: K.p.clone(), c: K.c.clone(), fov: K.fov } }; };
  K.secouer = (k) => { K.trauma = Math.min(1, K.trauma + k); };
  const cat = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  const catV = (o, A, i, k, u) => { const n = A.length - 1, a = A[Math.max(0, i - 1)][k], b = A[i][k], c = A[Math.min(n, i + 1)][k], d = A[Math.min(n, i + 2)][k]; o.set(cat(a.x, b.x, c.x, d.x, u), cat(a.y, b.y, c.y, d.y, u), cat(a.z, b.z, c.z, d.z, u)); };
  K.maj = (dt) => {
    const P = K.plan; K.t += dt; if (P) {
      P.t += dt;
      if (P.type === 'fixe') { const kd = dt * (P.t < 12 ? 1 : Math.exp((12 - P.t) / 7)); K.p.addScaledVector(P.dp, kd); K.c.addScaledVector(P.dc, kd); K.fov += P.df * kd; }
      else if (P.type === 'aller') { const u = P.courbe(P.t / P.d); K.p.lerpVectors(P.p0, P.p1, u); K.p.y += Math.sin(u * Math.PI) * P.arc; K.c.lerpVectors(P.c0, P.c1, u); K.fov = lerp(P.f0, P.f1, u); if (P.t >= P.d) K.plan = { type: 'fixe', t: 0, dp: P.dp, dc: P.dc, df: P.df }; }
      else if (P.type === 'trajet') { const A = P.cles, fin = A[A.length - 1][0]; let t = Math.min(P.t, fin); t = fin * lerp(t / fin, doux(t / fin), P.o.doux === undefined ? 0.75 : P.o.doux); let i = 0; while (i < A.length - 2 && t > A[i + 1][0]) i++; const u = cl((t - A[i][0]) / (A[i + 1][0] - A[i][0]), 0, 1); catV(K.p, A, i, 1, u); catV(K.c, A, i, 2, u); K.fov = cat(A[Math.max(0, i - 1)][3], A[i][3], A[i + 1][3], A[Math.min(A.length - 1, i + 2)][3], u); if (P.t >= fin) K.plan = { type: 'fixe', t: 0, dp: V(P.o.dp || [0, 0, 0]), dc: V(P.o.dc || [0, 0, 0]), df: 0 }; }
      else if (P.type === 'suivre') { P.f(dt, P.S); const u = P.d ? tresDoux(P.t / P.d) : 1; K.p.lerpVectors(P.p0, P.S.p, u); K.c.lerpVectors(P.c0, P.S.c, u); K.fov = lerp(P.f0, P.S.fov, u); }
    }
    K.trauma = Math.max(0, K.trauma - dt * 1.6);
  };
  K.poser = (cam) => {   // vers three.js, avec la respiration de la main et les secousses
    const s = K.trauma * K.trauma, t = K.t, d = K.p.distanceTo(K.c), b = 0.0016 * d * K.souffle; cam.position.copy(K.p); if (cam.fov !== K.fov) { cam.fov = K.fov; cam.updateProjectionMatrix(); }
    cam.position.x += b * Math.sin(t * 0.61) + s * 0.10 * Math.sin(t * 47); cam.position.y += b * Math.sin(t * 0.83 + 1) + s * 0.12 * Math.sin(t * 53 + 1); cam.up.set(Math.sin(K.roulis), Math.cos(K.roulis), 0); cam.lookAt(K.c.x + s * 0.12 * Math.sin(t * 39), K.c.y + s * 0.12 * Math.sin(t * 43 + 2), K.c.z); cam.updateMatrixWorld();
  };

  // ------------------------------------------------------------ dialogues (moteur des niveaux 2.3 et 3.2)
  const propre = (t) => t.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/n°(\d)/g, 'n°\u00a0$1');
  function couperLongue(t) {
    if (t.length <= 132) return [t]; const coupes = [], re = /[.!?…]+\s/g; let m; while ((m = re.exec(t))) coupes.push(m.index + m[0].length);
    const mil = t.length / 2; let k = -1; for (const c of coupes) if (c > 24 && t.length - c > 24 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c;
    return k < 0 ? [t] : [t.slice(0, k).trim(), ...couperLongue(t.slice(k).trim())];
  }
  /** Joue une série de répliques et attend la fin. o.plans[k] = fonction appelée quand une réplique porte { plan: k } ; o.reste : temps de silence à la fin */
  N.parler = function* (nom, o) {
    o = o || {}; N.dialogue = { liste: (Array.isArray(nom) ? nom : C.dialogues[nom]).slice(), i: 0, ligne: null, o, nom }; suivante(); yield () => !N.dialogue; if (o.reste) yield o.reste;
  };
  function orateur(q) { return N.orateurs[q] || {}; }
  function taire(sauf) { for (const q in N.orateurs) if (q !== sauf && N.orateurs[q].seTaire) N.orateurs[q].seTaire(); }
  function suivante() {
    const D = N.dialogue; if (!D) return; if (D.i >= D.liste.length) { N.dialogue = null; taire(); return; }
    const it = D.liste[D.i++];
    if (Array.isArray(it)) {
      const [qui, t, o] = it, mo = couperLongue(propre(t)), texte = mo[0]; if (mo.length > 1) D.liste.splice(D.i, 0, ...mo.slice(1).map(m => [qui, m, Object.assign({}, o, { plan: undefined })]));
      D.ligne = { qui, texte, t: 0, n: 0, fin: false, blip: 0, o: o || {} }; if (o && o.plan && D.o.plans && D.o.plans[o.plan]) D.o.plans[o.plan]();
      taire(qui); const q = orateur(qui); if (q.parler) q.parler(texte, o || {});
    } else if (it.choix) { D.ligne = null; taire(); N.choix = { liste: it.choix, Q: UI.choix(it.choix.map(c => propre(c[0])), { son, icone: 'vie lune' }) }; }
    else if (it.faire) { D.ligne = null; it.faire(); suivante(); }
  }
  function choisir(k) { const D = N.dialogue, s = N.choix.liste[k][1]; N.choix = null; if (N.choixLibre) { N.choixLibre(s); return; } D.liste = C.dialogues[s].slice(); D.i = 0; suivante(); }
  /** Question à choix hors dialogue : N.demander([['Oui', 'oui'], …]) rend la réponse */
  N.demander = function* (liste) { let r = null; N.choixLibre = (s) => { r = s; N.choixLibre = null; }; N.choix = { liste, Q: UI.choix(liste.map(c => propre(c[0])), { son, icone: 'vie lune' }) }; yield () => r !== null; return r; };
  function majDialogue(dt) {
    if (N.choix) { const k = N.choix.Q.maj(dt, E); if (k >= 0) choisir(k); return; }
    const D = N.dialogue, L = D && D.ligne; if (!L) return; L.t += dt; N.baisse = 0.62;
    if (E.appuye('passer') && L.t > 0.1) { son.jouer('page'); for (let i = 0; i < 80 && N.dialogue && N.dialogue.ligne; i++) suivante(); return; }   // M : jusqu'au prochain choix
    const total = L.texte.length, avant = Math.floor(L.n), vit = D.o.lent ? 27 : 40, c0 = L.texte[Math.floor(L.n)] || '';
    if (L.t > 0.18) L.n = Math.min(total, L.n + dt * vit * (/[.…?!]/.test(c0) ? (D.o.lent ? 0.16 : 0.26) : /[,;:]/.test(c0) ? 0.4 : 1));
    if (Math.floor(L.n) > avant) { const c = L.texte[Math.floor(L.n) - 1]; if (c && /[\p{L}\d]/u.test(c) && L.blip++ % 2 === 0) { son.jouer('blip', D.o.film ? 0.4 * R.sons.voix : R.sons.voix); } const q = orateur(L.qui); if (q.bouche) q.bouche(); }
    if (L.n >= total && !L.fin) { L.fin = true; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); }
    if (D.o.auto && L.fin) { L.tf = (L.tf || 0) + dt; if (L.tf > D.o.auto) { suivante(); return; } }   // réplique criée en plein combat : elle s'efface seule
    if (L.t > 0.25 && (E.appuye('agir') || E.appuye('saut') || E.appuye('frapper'))) { if (!L.fin) { L.n = total; L.fin = true; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); } else { son.jouer('page'); suivante(); } }
  }
  /* Placement des bulles : tout reste dans l'image utile (hors bandes noires), jamais sur un visage ; la queue vient
     au-dessus de la tête, ou contre la joue si le plan est serré. Voix hors champ : bulle en bas, au centre. */
  const brouillon = document.createElement('canvas').getContext('2d'); brouillon.canvas.width = brouillon.canvas.height = 8;
  function placerBulle(L, style, o) {
    const haut = 78 * N.bandesC + 16, bas = H - 78 * N.bandesC - 18, q = orateur(L.qui), tetes = N.A.tetes(), moi = q.tete && q.tete(), vu = moi && moi.devant && moi.x > -20 && moi.x < W + 20 && moi.y > -40 && moi.y < H + 40;
    const mesure = (miroir) => { const X = W / 2, Y = H * 0.7, R0 = UI.bulle(brouillon, L.texte, X, Y, style, 0, Object.assign({}, o, { haut: -9999, n: 0, miroir })); return { dx: R0.x - X, dy: R0.y - Y, w: R0.w, h: R0.h }; };
    const M = [mesure(false), mesure(true)]; if (!vu) { const m = M[0]; return { x: W / 2 - m.w / 2 - m.dx, y: bas - (m.h + m.dy), miroir: false, hors: true }; }
    let mieux = null; const r = Math.max(34, moi.r); for (const mi of [false, true]) { const m = M[mi ? 1 : 0]; for (const [px, py, malus] of [[0, -1.35, 0], [mi ? -0.7 : 0.7, -1.2, 10], [mi ? -1.45 : 1.45, -0.2, 60], [mi ? -1.7 : 1.7, 0.6, 90], [mi ? -2.0 : 2.0, 1.8, 170]]) {
      const x0 = moi.x + px * r, y0 = moi.y + py * r; let bx = x0 + m.dx, by = y0 + m.dy; const cx = cl(bx, 26, W - 26 - m.w), cy = cl(by, haut, bas - m.h), gl = Math.hypot(cx - bx, (cy - by) * 1.4); let c = malus + gl * 1.5; for (const t of tetes) { const rr = Math.max(30, t.r) * 1.12, ox = Math.min(cx + m.w, t.x + rr) - Math.max(cx, t.x - rr), oy = Math.min(cy + m.h * 0.93, t.y + rr * 1.15) - Math.max(cy, t.y - rr * 1.15); if (ox > 0 && oy > 0) c += 500 + 3 * Math.min(ox, oy); } if (!mieux || c < mieux.c - 1) mieux = { c, x: cx - m.dx, y: cy - m.dy, miroir: mi }; } }
    return mieux;
  }
  /** La promesse se dit comme au cinéma : l'image entière, et les mots en lettres d'or au bas du cadre */
  function dessinerFilm(L) {
    const a = Math.min(1, L.t / 0.35), T = 47, LI = 60, LA = 1360; ctx.save(); const po = `${T}px Parchemin, Georgia, serif`; ctx.font = po; if (!L.lignes) { L.lignes = []; let l = ''; for (const m of L.texte.split(' ')) { if (l && ctx.measureText(l + ' ' + m).width > LA) { L.lignes.push(l); l = m; } else l = l ? l + ' ' + m : m; } L.lignes.push(l); }
    const n = L.lignes.length, y0 = H - 78 * N.bandesC - 44 - (n - 1) * LI, g = ctx.createLinearGradient(0, y0 - 190, 0, H); g.addColorStop(0, 'rgba(6,5,14,0)'); g.addColorStop(0.55, `rgba(6,5,14,${0.62 * a})`); g.addColorStop(1, `rgba(6,5,14,${0.82 * a})`); ctx.fillStyle = g; ctx.fillRect(0, y0 - 190, W, H - y0 + 190); const or = ctx.createLinearGradient(0, y0 - T, 0, y0 + LI * n - 20); or.addColorStop(0, '#fff3cf'); or.addColorStop(1, '#eebf62'); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(255,170,60,0.55)'; ctx.shadowBlur = 16; ctx.fillStyle = or; if (L.fin && !L.tf0) L.tf0 = N.temps; let k = L.n + (L.fin ? Math.min(9, (N.temps - L.tf0) * 26) : 0);
    L.lignes.forEach((l, i) => { let x = (W - ctx.measureText(l).width) / 2; const y = y0 + i * LI, plein = Math.max(0, Math.min(l.length, Math.floor(k) - 7)); if (plein > 0) { ctx.globalAlpha = a; ctx.fillText(l.slice(0, plein), x, y); x += ctx.measureText(l.slice(0, plein)).width; } for (let c = plein; c < Math.min(l.length, k); c++) { const u = cl((k - c) / 8, 0, 1); ctx.globalAlpha = a * u; ctx.fillText(l[c], x, y + (1 - u) * 10); x += ctx.measureText(l[c]).width; } k -= l.length + 1; });
    ctx.shadowBlur = 0; if (L.fin) { ctx.globalAlpha = a; UI.touche(ctx, 'E', W / 2 + 0, H - 78 * N.bandesC + 40, 42 + 2 * Math.sin(N.temps * 5)); } ctx.restore(); UI.passer(ctx, W - 250, H - 40, 0.9 * a, '#ead8b6');
  }
  function dessinerBulle() {
    const L = N.dialogue && N.dialogue.ligne; if (!L || !N.A) return; if (N.dialogue.o.film) { dessinerFilm(L); return; } const a = Math.min(1, L.t / 0.15), v = false, style = 'papier', o = { n: L.n, invite: L.fin ? N.temps : 0, taille: 35, largeur: v ? 480 : 440 };
    if (!L.place || L.coupe !== N.nCoupe || N.temps - L.tPlace > 0.5) { const P = placerBulle(L, style, o); const saut = !L.place || L.coupe !== N.nCoupe; if (saut || Math.hypot(P.x - L.but.x, P.y - L.but.y) > 60 || P.miroir === L.but.miroir) L.but = P; if (saut) L.place = Object.assign({}, L.but); L.coupe = N.nCoupe; L.tPlace = N.temps; }
    const B0 = L.place, k = 0.12; if (B0.miroir !== L.but.miroir) Object.assign(B0, L.but); B0.x += (L.but.x - B0.x) * k; B0.y += (L.but.y - B0.y) * k; UI.bulle(ctx, L.texte, B0.x, B0.y, style, a, Object.assign(o, { haut: -9999, miroir: B0.miroir }));
    UI.passer(ctx, W - 250, H - 40, 0.9 * a, '#ead8b6');
  }

  // ------------------------------------------------------------ chargement
  const KIT = MONDE26.KIT;
  async function charger() {
    const avance = (t) => { const c = document.getElementById('charge'); if (c) c.textContent = t; }, encore = async (f) => { for (let i = 0; ; i++) { try { return await f(); } catch (e) { if (i > 6) throw e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } }, lot = (noms, kit) => { const l = {}; for (const n of noms) l[n] = n + '.webp'; return encore(() => J2D.images(l, RACINE + 'assets/' + kit + '/')); };   // une image qui rate en route est redemandée
    const [a, b, c, d] = await Promise.all([lot(C.images, 'La chambre de la reine'), lot(['epee rouillee', 'miroir de la lune', 'epee chevalier', 'chat lumineux', 'chat lumineux masque'], 'Le miroir de la Lune'), lot(['boite', 'boite ouverte'], 'La fresque des héros'), lot(['lance pierre', 'lance pierre bois', 'caillou'], 'Sous-sols de Chad City')]); Object.assign(N.IMG, b, c, d, a);
    await encore(() => UI.charger(RACINE, J2D.VERSION));
    { const I = N.IMG['epee rouillee'], t = document.createElement('canvas'); t.width = 260; t.height = 150; const g = t.getContext('2d'); g.translate(130, 75); g.rotate(1.12); g.drawImage(I, -I.width * 0.125, -I.height * 0.125, I.width * 0.25, I.height * 0.25); N.IMG['icone epee'] = t; const p = document.createElement('canvas'); p.width = 120; p.height = 120; p.getContext('2d').drawImage(N.IMG['miroir de la lune'], 4, 4, 112, 112); N.IMG['icone miroir'] = p; }
    // version « un seul fichier » : les lieux arrivent compressés, on les déballe un par un
    if (window.LIEUXGZ) { window.LIEUX26 = window.LIEUX26 || {}; for (const n of Object.keys(LIEUXGZ)) { const [tete, z] = LIEUXGZ[n], t = atob(z), o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); LIEUXGZ[n] = null; LIEUX26[n] = { tete, donnees: await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() }; await new Promise(r => setTimeout(r, 0)); } }
    if (window.POLICE26) await POLICE26; avance('Le château se réveille…'); await new Promise(r => setTimeout(r, 30));
    { const P = MARIONNETTES.Cacasouille; N.MOD.Portrait = await Marionnette.charger(Object.assign({}, P, { rig: JSON.parse(JSON.stringify(P.rig)) })); }
    for (const n of ['Cacasouille', 'Chevalier', 'Cuisinier']) N.MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
    // les yeux baissés (elle lit), et le regard fier qui ne chavire plus
    { const X = Marionnette.EXPRESSIONS; X.lecture = { oeilG: 'baisse', sourcilG: 'neutre', oeilD: 'baisse', sourcilD: 'neutre', humeur: 'neutre', joues: 0 }; const ex = (n, g, d, hu, j, bo) => { X[n] = { oeilG: 'ouvert', sourcilG: g, oeilD: 'ouvert', sourcilD: d, humeur: hu, joues: j }; if (bo) X[n].bouche = bo; }; ex('fierte', 'haut', 'haut', 'sourire', 0.08); ex('doute', 'haut', 'bas', 'boude', 0); ex('tristesse', 'triste', 'triste', 'boude', 0); ex('triste', 'triste', 'triste', 'neutre', 0); ex('joie', 'haut', 'haut', 'sourire', 0.16); ex('sourire', 'neutre', 'neutre', 'sourire', 0.10); ex('colere', 'colere', 'colere', 'boude', 0.04); for (const M of [N.MOD.Portrait, N.MOD.Cacasouille]) { const y = M.rig.vues.face.visage.yeux; for (const c of 'GD') { const r = y[c + ' mi clos neutre'], n = 'oeil ' + c + ' baisse'; y[c + ' baisse neutre'] = { image: n, x: r.x, y: r.y, w: r.w, h: r.h }; M.imgs[n] = N.IMG[n]; } } }
    // tenir un livre à deux mains : les coudes près du corps, les avant-bras qui viennent vers nous
    CLIPS3D.heroine.livre = (P, t, q, p) => { CLIPS3D.heroine.miroir(P, t, q, p); const o = p.tenu && p.tenu.large > 0.68 ? 0.20 : 0.03; P.Rx = P.Lx = q.x === undefined ? o : q.x; P.Rz = P.Lz = 0.46; };
    // vus de face en gros plan, les gestes restent bas et simples : les mains ne passent plus devant le visage ni devant le buste
    { const HR = CLIPS3D.heroine, si = Math.sin, bas = (t, o) => Object.assign({ Rx: 0.16, Ry: -0.88, Rz: 0.14, Lx: 0.16, Ly: -0.88, Lz: 0.12, mR: 0, mL: 0, Re: 0, Le: 0 }, o), FACE = {
      parle: (t) => bas(t, { Rx: 0.34 + 0.05 * si(t * 1.7), Ry: -0.70 + 0.05 * si(t * 2.1), Rz: 0.30 }), doute: (t) => bas(t, { Rx: -0.46, Ry: -0.44, Rz: 0.34, Lx: -0.42, Ly: -0.40, Lz: 0.38, mR: 1, mL: 1, hl: 0.10, hr: 0.03 }), montre: (t) => bas(t, { Rx: 0.52, Ry: -0.58 + 0.03 * si(t * 1.9), Rz: 0.20, tr: -0.04, hr: -0.05 }),
      demande: (t) => bas(t, { Rx: 0.42 + 0.03 * si(t * 1.8), Ry: -0.70, Rz: 0.26, Lx: 0.42 + 0.03 * si(t * 1.8 + 0.6), Ly: -0.70, Lz: 0.26, hl: 0.08 }), recule: (t) => bas(t, { Rx: 0.30, Ry: -0.82, Rz: 0.20, Lx: 0.30, Ly: -0.82, Lz: 0.20, tr: -0.12, hr: -0.02, pz: -0.05, fRz: -0.16, py: -0.04 }), surprise: (t) => bas(t, { Rx: 0.36, Ry: -0.76, Rz: 0.16, Lx: 0.36, Ly: -0.76, Lz: 0.16, tr: -0.10, hr: -0.08, pz: -0.03 }), coeur: (t) => bas(t, { hr: 0.08, tr: 0.04 + 0.01 * si(t * 1.8) }) };
      const parle0 = HR.parle, garde0 = HR.garde; HR.parle = (P, t, q, p, dt) => { parle0(P, t, q, p, dt); if (p.vue === 'face' && N.A.vue === '3d') { const g = FACE[q.geste || 'parle']; if (g) Object.assign(P, g(t)); } };
      HR.garde = (P, t, q, p, dt) => { garde0(P, t, q, p, dt); if (N.A.vue === '3d' && !p.armeVisible) Object.assign(P, { fLz: 0.04, fRz: -0.06, fRr: 0, kL: 0, kR: 0, py: -0.02 + 0.004 * si(t * 2.6), tw: 0, pw: 0, tr: 0.05, hw: 0, hr: 0.02 + (q.tete || 0), Rx: 0.20, Ry: -0.84 + 0.008 * si(t * 2.6), Rz: 0.18, Lx: 0.20, Ly: -0.84 + 0.008 * si(t * 2.6), Lz: 0.18, Re: 0.12, Le: 0.12, mR: 1, mL: 1 }); }; }
    // ses paupières fermées n'avaient pas de cils : un battement de cils, de près, ressemblait à un flou
    { const M = N.MOD.Cacasouille, CILS = { G: [[22, 73], [33, 79], [47, 84], [60, 82], [74, 78], [84, 75]], D: [[10, 74], [22, 81], [38, 84], [54, 82], [68, 77], [78, 72]] }; for (const k of Object.keys(M.imgs)) { const m = /oeil ([GD]) ferme/.exec(k); if (!m) continue; const im = M.imgs[k], c = document.createElement('canvas'), w = (c.width = im.width), hh = (c.height = im.height), g = c.getContext('2d'), P = CILS[m[1]].map(([x, y]) => [x * w / 92, y * hh / 112]); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.lineCap = g.lineJoin = 'round'; for (const [e, a, dy] of [[5.2, 0.16, 1.2], [2.9, 0.38, 0.4], [1.5, 0.72, 0]]) { g.strokeStyle = 'rgba(38,22,18,' + a + ')'; g.lineWidth = e * w / 92; g.beginPath(); g.moveTo(P[0][0], P[0][1] + dy); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1] + dy, (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2 + dy); g.lineTo(P[P.length - 1][0], P[P.length - 1][1] + dy); g.stroke(); } M.imgs[k] = c; } }
    { const M = N.MOD.Cacasouille, v = document.createElement('canvas'); v.width = v.height = 2; M.imgs['vide'] = v; const k = Object.keys(M.rig.mains.images)[0]; M.rig.mains.images.vide = Object.assign({}, M.rig.mains.images[k], { fichier: 'vide', sombre: null }); }   // une main invisible : l'objet tenu apporte ses propres mains
    { const I = N.IMG; N.ATL.Cacasouille = SQUELETTE.atlas(N.MOD.Cacasouille, { extra: { epee: I['epee rouillee'], miroir: I['miroir de la lune'], boite: I.boite, ouverte: I['boite ouverte'], carnet: I['carnet ferme'], carnetOuvert: I['carnet ouvert'], lecture: I['lecture mains'], carnetMains: I['carnet mains'], figurine: I['boite figurine'], fronde: I['lance pierre bois'], caillou: I.caillou } }); N.ATL.Chevalier = SQUELETTE.atlas(N.MOD.Chevalier, { extra: { epee: I['epee chevalier'] } }); N.ATL.Cuisinier = PANTIN3D.atlas(N.MOD.Cuisinier); }
    N.S = MONDE26.creer(monde, RACINE); N.S.qualite = window.TEST26 ? TEST26.qualite || 0.5 : 1; if (window.TEST26) N.S.lissage = 0; N.S.dim(W, H);
    for (const [nom, p] of Object.entries(C.lieux)) if (window.LIEUX26[nom]) N.S.poserLieu(nom, ...p);
    for (const [k, uri] of Object.entries(window.BRUITS26 || {})) son.echantillon(k, uri);
    for (const n of [...C.musiques, ...C.ambiances]) PISTES[n] = son.piste(`sons/${n}.mp3`, { boucle: true });
    if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r));
    N.creerCote(); N.creerCombats(); N.creerArmes(); N.creerChambre(); N.creerJournal(); N.creerScenario();
  }

  // ------------------------------------------------------------ boucle
  const TOUCHES = () => (N.A && N.A.vue === '3d' ? [{ touches: ['Z', 'Q', 'S', 'D'], action: 'Se déplacer' }, { touches: ['Souris'], action: 'Regarder autour de soi' }, { touches: ['E'], action: 'Examiner' }, { touches: ['C'], action: 'Appeler le chat' }].concat(N.etat.enquete ? [{ touches: ['Tab'], action: 'Carnet d’indices' }, { touches: ['J'], action: 'Relire le journal' }] : [])
    : [{ touches: ['Q'], action: 'Avancer (Maj : courir)' }, { touches: ['D'], action: 'Revenir' }, { touches: ['Espace'], action: 'Sauter' }, { touches: ['A', 'Clic'], action: 'Épée (trois coups)' }, { touches: ['Maj'], action: 'Pression brève : esquiver' }, { touches: ['F'], action: 'Boîte de la Lune : repousser' }, { touches: ['Clic droit'], action: 'Miroir de la Lune : faisceau' }, { touches: ['R'], action: 'Lance-pierre : tenir, viser, lâcher' }, { touches: ['E'], action: 'Examiner, ouvrir' }])
    .concat([{ touches: ['M'], action: 'Passer la scène, les bulles' }, { touches: ['Échap'], action: 'Pause et réglages' }]);
  let menu = null, tRendu = 0, lent = 0, nImg = 0; N.aide = 0; N.sourisVoulue = false; N.touches = TOUCHES;
  const msg = (N.msg = UI.messages());
  function verrouiller(oui) { if (window.TEST26) return; try { if (oui && document.pointerLockElement !== toile && toile.requestPointerLock) { const r = toile.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } else if (!oui && document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* refusé : la caméra se place seule */ } }
  N.libererSouris = () => { N.sourisVoulue = false; verrouiller(false); toile.style.cursor = 'default'; }; N.prendreSouris = () => { N.sourisVoulue = true; verrouiller(true); toile.style.cursor = 'none'; };
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && N.sourisVoulue && !menu.ouvert && N.temps - (N.tVerrou || 0) > 0.5) pause(); N.tVerrou = N.temps; });
  toile.addEventListener('mousedown', () => { if (N.sourisVoulue && !menu.ouvert) verrouiller(true); });
  N.dx = N.dy = 0; addEventListener('mousemove', (e) => { if (document.pointerLockElement === toile) { N.dx += e.movementX || 0; N.dy += e.movementY || 0; } });
  function pause() { if (menu.ouvert || N.fin) return; B.enPause = true; son.pausePistes(true); menu.ouvrir(); verrouiller(false); toile.style.cursor = 'default'; }
  /** Une cinématique qui se passe avec M : N.passer = fonction qui mène droit au même état final */
  N.passer = null;
  function maj(dt) {
    if (N.voileC < 0.5 && N.voile > 0.97) { const n = N.S.nCharge; if (n > 0) { N.attente += dt; N.aVenir = Math.max(N.aVenir || 0, n); N.arrive = 1 - n / N.aVenir; return; } } if (N.voile < 0.9) N.attente = N.aVenir = 0;   // on ne lève le voile que quand les images du lieu sont là
    N.dtB = dt; if (N.ralenti !== undefined && N.ralenti < 1) dt *= N.ralenti; N.temps += dt; N.baisse = 1; N.majMusique(dt); if (N.majLieux) N.majLieux(dt); son.majPistes(dt);
    if (E.appuye('pause') && !(N.panneau && N.panneau.fermer && N.panneau.fermer())) { pause(); return; }
    if (N.fin) FIN.maj(N.fin, dt, E);   // 31 déc. : la page de fin reste le temps d'être lue
    if (N.passer && E.appuye('passer') && !N.dialogue && !N.pense.active) { const f = N.passer; N.passer = null; son.jouer('page'); f(); }
    N.voile += Math.sign(N.voileC - N.voile) * Math.min(Math.abs(N.voileC - N.voile), N.voileV * dt); N.bandes = lerp(N.bandes, N.bandesC, cl(dt * 5, 0, 1)); N.hud = lerp(N.hud, N.hudC, cl(dt * 7, 0, 1)); if (N.aide > 0) N.aide -= dt;
    if (N.rouleau) { N.rouleau.maj(dt, E); if (N.rouleau.fini) N.rouleau = null; }
    N.pense.maj(dt, N.rouleau ? null : E); if (N.pense.active) N.baisse = Math.min(N.baisse, 0.72); N.bandeau.maj(dt); msg.maj(dt); majDialogue(dt); if (N.panneau) N.panneau.maj(dt); majFils(dt);
    N.A.maj(dt); K.maj(dt); K.poser(N.S.cam); N.S.maj(dt); if (N.CH) N.CH.maj(dt); if (K.coupe > 0) K.coupe--; N.S.dtR = dt; N.dx = N.dy = 0;
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    if (N.video && N.video.dessiner(ctx)) { /* le dézoom de la fenêtre couvre tout */ } else if (N.voile < 0.999 || N.voileC < 1) { N.A.placer(N.S.cam); N.S.rendre(); adapter(); }
    interface_();
  }
  // image moins fine si la carte graphique peine (jamais en dessous de 55 %)
  function adapter() { if (window.TEST26) return; const n = performance.now(), d = n - tRendu; tRendu = n; if (d > 200) return; nImg++; lent += d > 24 ? 1 : 0; if (nImg >= 90) { if (lent > 45 && N.S.qualite > 0.55) { N.S.qualite = Math.max(0.55, N.S.qualite - 0.12); if (N.S.qualite < 0.8) N.S.lissage = 2; N.S.dim(W, H); } nImg = lent = 0; } }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (N.bandes > 0.004) { const b = 78 * N.bandes; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
    if (N.EF && N.EF.dessiner) { N.EF.dessinerRond(ctx); N.EF.dessiner(ctx); }
    N.A.interface(ctx); if (N.CH) N.CH.interface(ctx); if (N.JO) N.JO.dessiner(ctx); dessinerBulle(); msg.dessiner(ctx); if (!N.pense.active) N.bandeau.dessiner(ctx);
    if (N.aide > 0 && REG.aide && N.bandesC < 0.5 && !N.fin && !menu.ouvert && !N.dialogue && !N.pense.active && !N.panneau && !N.choix) {
      const Ls = TOUCHES(), pl = 41, w = 640, hh = 92 + Ls.length * pl, x = W - w - 24, y = 24; ctx.globalAlpha = Math.min(1, N.aide * 2); ctx.drawImage(UI.IMG['fond parchemin'], x, y, w, hh);
      Ls.forEach((l, i) => { const yy = y + 64 + i * pl; UI.touches(ctx, l.touches, x + 58, yy, 36); UI.texte(ctx, l.action, x + 246, yy + 10, { taille: 25, align: 'left' }); }); ctx.globalAlpha = 1;
    }
    if (N.passer && N.bandes > 0.5 && !N.dialogue && !N.pense.active) UI.passer(ctx, W - 250, H - 40, 0.55 * N.bandes, '#ead8b6');
    if (N.panneau) N.panneau.dessiner(ctx); if (N.choix) N.choix.Q.dessiner(ctx); N.pense.dessiner(ctx); if (N.rouleau) N.rouleau.dessiner(ctx);
    if (N.voile > 0.002) { ctx.fillStyle = `rgba(${N.voileCouleur},${N.voile})`; ctx.fillRect(0, 0, W, H); }
    if (N.attente > 0.6) { ctx.globalAlpha = Math.min(1, N.attente - 0.6) * (0.55 + 0.35 * Math.sin(performance.now() / 260)); UI.texte(ctx, 'Le château se dévoile…', W / 2, H / 2 + 10, { taille: 34, couleur: N.voileCouleur[0] === '0' ? '#cbb890' : '#6b5a3c' }); ctx.globalAlpha = 1; if (N.attente > 1.5) { const l = 420, x = W / 2 - l / 2, y = H / 2 + 46, k = N.vuArrive = Math.max(0, (N.vuArrive || 0) + ((N.arrive || 0) - (N.vuArrive || 0)) * 0.12); ctx.fillStyle = N.voileCouleur[0] === '0' ? 'rgba(203,184,144,0.22)' : 'rgba(107,90,60,0.22)'; ctx.fillRect(x, y, l, 5); ctx.fillStyle = N.voileCouleur[0] === '0' ? '#cbb890' : '#6b5a3c'; ctx.fillRect(x, y, l * k, 5); } } else N.vuArrive = 0;
    if (N.surVoile) N.surVoile(ctx);
    if (N.fin && N.fin.t > 0) { const d = N.duree || N.temps, m = Math.floor(d / 60), s = Math.floor(d % 60), n = N.etat.secondaires.length + 1; UI.carte(ctx, [{ t: 'Fin du niveau ' + C.titre.numero, taille: 92 }, { t: C.titre.nom, taille: 56, couleur: '#6b4a2c', pas: 1.9 }, { t: `Temps : ${m} min ${String(s).padStart(2, '0')} s`, taille: 44 }, { t: `Artefacts trouvés : ${n} sur ${C.secondaires.length + 1}`, taille: 40, pas: 2 }, { t: FIN.ligne, taille: 38, couleur: '#6b4a2c' }], Math.min(1, N.fin.t / 0.8), { largeur: 1150, centre: true }); }
    menu.dessiner(ctx); ctx.restore();
  }

  const B = (N.B = J2D.boucle(maj, dessiner)); B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); };
  // ------------------------------------------------------------ reprise : tout ce qui est acquis est gardé
  const CLE = 'cadeau-noel-2.6';
  N.garder = (c) => { if (c) N.etat.chapitre = c; N.etat.duree = (N.etat.duree || 0) + N.temps - (N.tGarde || 0); N.tGarde = N.temps; try { localStorage.setItem(CLE, JSON.stringify(N.etat)); } catch (e) { /* stockage indisponible */ } }; N.oublier = () => { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } };
  N.gardee = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  charger().then(() => {
    N.pense = UI.pensees({ modele: N.MOD.Portrait, son, voix: R.sons.voix }); N.bandeau = UI.bandeau({ son });
    // une bulle tient trois lignes : les longs textes de Louenn passent en plusieurs bulles, coupées entre deux phrases
    { const P = N.pense, dire = P.dire, g = document.createElement('canvas').getContext('2d'); g.font = `50px ${UI.POLICE || 'Parchemin'}, Georgia, serif`; const L3 = (t) => UI.couper(g, t, 1030).length <= 3; P.dire = (t, q) => { q = q || {}; const B = []; let r = t.trim(); while (!L3(r)) { const ph = []; for (const m of r.matchAll(/[^.!?…]+[.!?…]+[\s»]*|[^.!?…]+$/g)) ph.push(m[0]); let a = ''; for (const x of ph) { if (L3((a + x).trim())) a += x; else break; } if (a.trim().length < 24) { a = ''; for (const m of r.split(' ')) { if (L3((a + ' ' + m).trim())) a += ' ' + m; else break; } } B.push(a.trim()); r = r.slice(r.indexOf(a.trim()) + a.trim().length).trim(); } B.push(r); B.forEach((x, i) => dire(x, Object.assign({}, q, { apres: i === B.length - 1 ? q.apres : undefined }))); }; N.enBulles = (t) => { const S0 = []; const d2 = dire; return L3(t); }; }
    menu = N.menu = UI.menuPause({ son, touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, plus: () => (N.etat.chapitre !== 'debut' && N.etat.chapitre !== 'fin' ? [{ t: 'Reprendre au dernier passage', f: () => { N.garder(); try { sessionStorage.setItem('cadeau-noel-2.6-direct', '1'); } catch (e) { /* rien */ } location.reload(); } }] : []), recommencer: () => { if (N.choix || N.dialogue) { N.oublier(); location.reload(); return; } menu.fermer(); N.lancer((function* () { const m = N.A.mode; N.A.mode = 'cine'; const r = yield* N.demander([['Non, je continue', 'non'], ['Oui, tout recommencer', 'oui']]); if (r === 'oui') { N.oublier(); location.reload(); } else N.A.mode = m; })(), 'recommencer'); }, ferme: () => { B.enPause = false; son.pausePistes(false); if (N.sourisVoulue) N.prendreSouris(); } });
    appliquerReglages(); document.getElementById('charge').remove(); N.demarrer(new URLSearchParams(location.search).get('scene') || 'debut'); if (!window.TEST26) B.lancer(); window.jeuPret = true;
  }).catch(err => { const c = document.getElementById('charge'); if (c) c.textContent = 'Erreur de chargement : ' + err.message; console.error(err); });
  /** Crochets de test */
  window.jeu = { N, pas: (n, dt) => { for (let i = 0; i < (n || 1); i++) { maj(dt || 1 / 60); E.fin(); } }, image: (q) => { dessiner(); const c = document.createElement('canvas'); c.width = 960; c.height = 540; const g = c.getContext('2d'); g.drawImage(monde, 0, 0, 960, 540); g.drawImage(toile, 0, 0, 960, 540); return c.toDataURL('image/jpeg', q || 0.85); }, grande: () => { dessiner(); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(monde, 0, 0, W, H); g.drawImage(toile, 0, 0, W, H); return c.toDataURL('image/png'); }, presse: (k) => E.presse(k), relache: (k) => E.relache(k), get etat() { return Object.assign({ temps: +N.temps.toFixed(1), voile: +N.voile.toFixed(2), dialogue: N.dialogue && N.dialogue.ligne ? N.dialogue.ligne.texte : null, pense: !!(N.pense && N.pense.active), choix: !!N.choix, panneau: N.panneau ? N.panneau.nom : null, piste: N.piste || null, fin: !!N.fin }, N.A ? N.A.etatTest() : {}, { e: N.etat }); } };
})();
