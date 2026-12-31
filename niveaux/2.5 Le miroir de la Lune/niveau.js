/* =====================================================================
   NIVEAU 2.5 · LE MIROIR DE LA LUNE · cœur du niveau
   Deux images superposées : la grande salle en 3D (toile « monde », scene.js)
   et par-dessus la vue de côté, les bulles et l'interface (toile « jeu »).
   N rassemble tout ce que les autres fichiers partagent :
     couloir.js (vue de côté), arene.js (Cacasouille en 3D, chevaliers, Violetta),
     echiquier.js (la partie d'échecs), scenario.js (le déroulé et les cinématiques).
   Les scènes sont des « fils » : function* () { yield 1.2; yield* N.parler('salle'); yield () => condition; }
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, MS = C.messages, { W, H, cl, lerp } = J2D, T = THREE;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, tresDoux = (u) => { u = cl(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); }, sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  const RACINE = '../../', toile = document.getElementById('jeu'), monde = document.getElementById('monde');
  toile.getContext('2d', { alpha: true }); const ctx = J2D.ecran(toile), E = J2D.entrees, son = J2D.sons();
  const N = (window.N25 = { C, R, ctx, E, son, doux, tresDoux, sortie, temps: 0, vue: '3d', IMG: {}, MOD: {}, ATL: {}, bandes: 0, bandesC: 0, voile: 1, voileC: 1, voileV: 1.2, voileCouleur: '0,0,0', hud: 0, hudC: 0, dialogue: null, choix: null, orateurs: {}, fin: null, etat: { epee: false, miroir: false, artefact: false, defis: 0, chapitre: 'debut', essais: 0 }, dieu: false });
  E.auPremierGeste(() => { son.init(); son.preparerEchantillons(); if (son.ac && son.ac.state === 'suspended') son.ac.resume(); });
  // 26 déc. : dans « Cadeau Noël », le niveau se charge derrière la vidéo 2.4 (?attendre=1). Il télécharge et décode tout de suite, prépare la 3D
  // au signal « chauffe » (pendant le noir de la vision, pour ne pas faire saccader le film) et démarre au signal « go », sur la dernière image noire.
  const ATTENDRE = /[?&]attendre=1/.test(location.search) && parent !== window, RECU = {}, ATTENTES = {};
  const quand = (nom) => new Promise(r => { if (RECU[nom]) r(); else ATTENTES[nom] = r; }), prevenir = () => { try { parent.postMessage({ cadeau: 'pret' }, '*'); } catch (e) { /* seul */ } };
  const recevoir = (nom) => { if (RECU[nom]) return; RECU[nom] = true; if (ATTENTES[nom]) ATTENTES[nom](); };
  addEventListener('message', (ev) => { const c = ev.data && ev.data.cadeau; if (!ATTENDRE) return; if (c === 'chauffe' || c === 'go') recevoir('chauffe'); if (c === 'go') recevoir('go'); });
  let texteCharge = '', chargeVisible = !ATTENDRE; const ecrireCharge = () => { const c = document.getElementById('charge'); if (c) c.textContent = chargeVisible ? texteCharge : ''; };
  if (ATTENDRE) { ecrireCharge(); quand('go').then(() => setTimeout(() => { chargeVisible = true; ecrireCharge(); }, 1500)); }   // seulement si la vidéo est finie et que le niveau n'est pas prêt
  { const ajuste = () => { const k = Math.min(innerWidth / W, innerHeight / H); monde.style.width = W * k + 'px'; monde.style.height = H * k + 'px'; }; addEventListener('resize', ajuste); ajuste(); }
  const REG = { volume: 1, aide: true }; try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }

  // ------------------------------------------------------------ sons
  const VAR = { maille: 4, 'maille course': 4, epee: 3, clash: 4, touche: 3, 'maille piece': 3 };
  /** Bruitage : N.bruit('clash', volume, vitesse) ; les familles (épée, clash…) varient toutes seules */
  N.bruit = (nom, volume, vitesse) => { const n = VAR[nom] ? nom + ' ' + (1 + Math.floor(Math.random() * VAR[nom])) : nom; son.jouerEchantillon(n, { volume: volume === undefined ? 0.8 : volume, vitesse: (vitesse || 1) * (0.95 + Math.random() * 0.1) }); };
  const PISTES = {}; let courante = null;
  N.miaou = (v) => N.bruit('miaou ' + (1 + Math.floor(Math.random() * 2)), v === undefined ? 0.7 : v);
  /** Musique : fondu enchaîné vers une autre piste (null = silence) */
  N.musique = (nom, volume, fondu, depuis) => { if (courante && courante !== nom) PISTES[courante].arreter(fondu === undefined ? 1.6 : fondu); if (nom && courante !== nom) PISTES[nom].jouer(volume, fondu === undefined ? 1.6 : fondu, depuis === undefined ? 0 : depuis); else if (nom) PISTES[nom].volume(volume, fondu || 1); courante = nom; N.piste = nom; };
  N.volume = (v, d) => { if (courante) PISTES[courante].volume(v, d); };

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

  // ------------------------------------------------------------ la caméra de la grande salle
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
      if (P.type === 'fixe') { K.p.addScaledVector(P.dp, dt); K.c.addScaledVector(P.dc, dt); K.fov += P.df * dt; }
      else if (P.type === 'aller') { const u = P.courbe(P.t / P.d); K.p.lerpVectors(P.p0, P.p1, u); K.p.y += Math.sin(u * Math.PI) * P.arc; K.c.lerpVectors(P.c0, P.c1, u); K.fov = lerp(P.f0, P.f1, u); if (P.t >= P.d) K.plan = { type: 'fixe', t: 0, dp: P.dp, dc: P.dc, df: P.df }; }
      else if (P.type === 'trajet') { const A = P.cles, fin = A[A.length - 1][0]; let t = Math.min(P.t, fin); t = fin * lerp(t / fin, doux(t / fin), P.o.doux === undefined ? 0.75 : P.o.doux); let i = 0; while (i < A.length - 2 && t > A[i + 1][0]) i++; const u = cl((t - A[i][0]) / (A[i + 1][0] - A[i][0]), 0, 1); catV(K.p, A, i, 1, u); catV(K.c, A, i, 2, u); K.fov = cat(A[Math.max(0, i - 1)][3], A[i][3], A[i + 1][3], A[Math.min(A.length - 1, i + 2)][3], u); if (P.t >= fin) K.plan = { type: 'fixe', t: 0, dp: V(P.o.dp || [0, 0, 0]), dc: V(P.o.dc || [0, 0, 0]), df: 0 }; }
      else if (P.type === 'suivre') { P.f(dt, P.S); const u = P.d ? tresDoux(P.t / P.d) : 1; K.p.lerpVectors(P.p0, P.S.p, u); K.c.lerpVectors(P.c0, P.S.c, u); K.fov = lerp(P.f0, P.S.fov, u); }
    }
    K.trauma = Math.max(0, K.trauma - dt * 1.6);
  };
  K.poser = (cam) => {   // vers three.js, avec la respiration de la main et les secousses
    const s = K.trauma * K.trauma, t = K.t, d = K.p.distanceTo(K.c), b = 0.0016 * d * K.souffle; cam.position.copy(K.p); if (cam.fov !== K.fov) { cam.fov = K.fov; cam.updateProjectionMatrix(); }
    cam.position.x += b * Math.sin(t * 0.61) + s * 0.10 * Math.sin(t * 47); cam.position.y += b * Math.sin(t * 0.83 + 1) + s * 0.12 * Math.sin(t * 53 + 1); cam.up.set(Math.sin(K.roulis), Math.cos(K.roulis), 0); cam.lookAt(K.c.x + s * 0.12 * Math.sin(t * 39), K.c.y + s * 0.12 * Math.sin(t * 43 + 2), K.c.z); cam.updateMatrixWorld();
    const G = N.S.G; G.uCoupe.value = Math.abs(K.p.x) < 20 && Math.abs(K.p.z) < 27 ? cl((K.p.y - 9) / 6, 0, 1) : 0;   // vue d'en haut : la voûte et le mur du sud s'effacent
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
    const D = N.dialogue, L = D && D.ligne; if (!L) return; L.t += dt;
    if (E.appuye('passer') && L.t > 0.1) { son.jouer('page'); for (let i = 0; i < 80 && N.dialogue && N.dialogue.ligne; i++) suivante(); return; }   // M : jusqu'au prochain choix
    const total = L.texte.length, avant = Math.floor(L.n), vit = L.qui === 'V' ? (D.o.lent ? 20 : 31) : 40, c0 = L.texte[Math.floor(L.n)] || '';
    if (L.t > 0.18) L.n = Math.min(total, L.n + dt * vit * (/[.…?!]/.test(c0) ? (D.o.lent ? 0.16 : 0.26) : /[,;:]/.test(c0) ? 0.4 : 1));
    if (Math.floor(L.n) > avant) { const c = L.texte[Math.floor(L.n) - 1]; if (c && /[\p{L}\d]/u.test(c) && L.blip++ % 2 === 0) { if (L.qui === 'V') { const q = L.texte.indexOf('?', L.n) >= 0 && L.texte.indexOf('?', L.n) - L.n < 3; son.jouerEchantillon(q ? 'violetta question' : 'violetta ' + (1 + Math.floor(Math.random() * 5)), { vitesse: (D.o.lent ? 0.93 : 1) * (0.97 + Math.random() * 0.06), volume: R.sons.violetta * (D.o.faible || 1) }); } else son.jouer('blip', R.sons.voix); } const q = orateur(L.qui); if (q.bouche) q.bouche(); }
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
  function dessinerBulle() {
    const L = N.dialogue && N.dialogue.ligne; if (!L || !N.A) return; const a = Math.min(1, L.t / 0.15), v = L.qui === 'V', style = v ? 'violetta' : 'papier', o = { n: L.n, invite: L.fin ? N.temps : 0, taille: 35, largeur: v ? 480 : 440 };
    if (!L.place || L.coupe !== N.nCoupe || N.temps - L.tPlace > 0.5) { const P = placerBulle(L, style, o); const saut = !L.place || L.coupe !== N.nCoupe; if (saut || Math.hypot(P.x - L.but.x, P.y - L.but.y) > 60 || P.miroir === L.but.miroir) L.but = P; if (saut) L.place = Object.assign({}, L.but); L.coupe = N.nCoupe; L.tPlace = N.temps; }
    const B0 = L.place, k = 0.12; if (B0.miroir !== L.but.miroir) Object.assign(B0, L.but); B0.x += (L.but.x - B0.x) * k; B0.y += (L.but.y - B0.y) * k; UI.bulle(ctx, L.texte, B0.x, B0.y, style, a, Object.assign(o, { haut: -9999, miroir: B0.miroir }));
    UI.passer(ctx, W - 250, H - 40, 0.9 * a, '#ead8b6');
  }

  // ------------------------------------------------------------ panneaux : épreuves illustrées, parchemins de victoire, noms des chevaliers
  N.panneau = null; N.nomme = null; N.carton = null;
  /** Le panneau illustré « Épreuve n°… » de Louenn, qui descend, se balance et repart */
  N.montrerEpreuve = function* (n, d) { N.bruit('boucle', 0.8); son.jouer('page'); N.panneau = { img: N.IMG['epreuve ' + n], t: 0, d: d || 3.6 }; yield () => !N.panneau; };
  /** Le parchemin ancien de la victoire */
  N.montrerVictoire = function* (texte, d) { N.carton = { texte, t: 0, d: d || 4.2 }; son.jouer('page'); N.plusTard(0.55, () => { son.jouer('eclat'); son.jouer('tresor'); }); yield () => !N.carton; };
  function dessinerPanneaux() {
    const P = N.panneau; if (P) {
      const u = sortie(P.t / 0.7), s = doux((P.t - P.d + 0.5) / 0.5), w = 1080, h = P.img.height * w / P.img.width, b = Math.sin(P.t * 2.6) * 0.035 * Math.exp(-P.t * 0.9), a = cl(Math.min(P.t * 3, (P.d - P.t) * 2.4), 0, 1);
      ctx.save(); ctx.fillStyle = `rgba(4,4,10,${0.42 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; ctx.translate(W / 2, 90 - (1 - u) * 420 - s * 260); ctx.rotate(b); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.drawImage(P.img, -w / 2, 60, w, h); ctx.restore();
    }
    const V0 = N.carton; if (V0) {
      const I = UI.IMG['fond parchemin'], a = cl(Math.min(V0.t * 2.6, (V0.d - V0.t) * 2.2), 0, 1), k = 0.72 + 0.28 * sortie(V0.t / 0.5) + 0.03 * Math.sin(cl(V0.t / 0.7, 0, 1) * Math.PI), w = 1120 * k, h = I.height * w / I.width * 0.78, x = W / 2 - w / 2, y = H * 0.44 - h / 2;
      ctx.save(); ctx.fillStyle = `rgba(4,4,10,${0.5 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(W / 2, H * 0.44); ctx.rotate(V0.t * 0.12); const gr = ctx.createLinearGradient(0, 0, 0, -820); gr.addColorStop(0, 'rgba(150,180,255,.30)'); gr.addColorStop(1, 'rgba(120,150,255,0)'); ctx.fillStyle = gr; for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const l = (i % 2 ? 40 : 84) * (0.8 + 0.2 * Math.sin(V0.t * 2 + i)); ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-l, -820); ctx.lineTo(l, -820); ctx.lineTo(4, 0); ctx.fill(); } ctx.restore();
      ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 50; ctx.drawImage(I, x, y, w, h); ctx.shadowBlur = 0; const e = sortie((V0.t - 0.35) / 0.5); ctx.globalAlpha = a * e;
      const L = UI.IMG['vie lune'], tl = 116 * e; ctx.drawImage(L, W / 2 - tl / 2, y + h * 0.21, tl, tl); UI.texte(ctx, V0.texte, W / 2, y + h * 0.66, { taille: 92 * k }); ctx.restore();
    }
    const M = N.nomme; if (M) {   // nom d'un chevalier : l'encre se pose sur un onglet de parchemin
      const a = cl(Math.min(M.t * 4, (M.d - M.t) * 4), 0, 1), u = sortie(M.t / 0.45), w = 760, h = 150, x = W / 2 - w * u / 2, y = H - 268; ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.drawImage(UI.IMG.onglet, x, y, w * u, h); ctx.shadowBlur = 0; ctx.beginPath(); ctx.rect(x, y, w * u * sortie((M.t - 0.15) / 0.5), h); ctx.clip(); UI.texte(ctx, M.nom, W / 2, y + 100, { taille: 82, couleur: M.encre }); ctx.restore();
    }
  }
  function majPanneaux(dt) { for (const k of ['panneau', 'carton', 'nomme']) { const p = N[k]; if (p) { p.t += dt; if (p.t >= p.d) N[k] = null; } } }

  // ------------------------------------------------------------ chargement
  const KIT = ['mur', 'mur relief', 'pierre', 'pierre relief', 'dalles', 'dalles relief', 'dalles sombres', 'dalles sombres relief', 'sable', 'sable relief', 'planches', 'planches relief', 'coffre', 'coffre relief', 'tonneau', 'tonneau relief', 'caisse', 'caisse relief', 'statue', 'statue relief', 'porte', 'porte relief', 'marbre', 'miroir de la lune', 'embleme', 'lanterne', 'lanterne relief', 'epee rouillee', 'epreuve 1', 'epreuve 2', 'epreuve 3', 'bulle violetta', 'hache', 'epee chevalier', 'mur d os', 'mur d os relief', 'tas d os', 'tas d os relief', 'marteau', 'marteau relief', 'buste', 'buste relief', 'salle de collection', 'chat lumineux', 'chat lumineux masque'];
  for (const p of ['roi', 'dame', 'tour', 'fou', 'cavalier', 'pion']) for (const c of ['blanc', 'noir']) KIT.push(`${p} ${c}`, `${p} ${c} relief`);
  const SOUS = ['caillou', 'lance pierre', 'lance pierre bois'], FRES = ['boite', 'boite ouverte'];
  async function charger() {
    const avance = (t) => { texteCharge = t; ecrireCharge(); }, lot = (noms, kit) => { const l = {}; for (const n of noms) l[n] = n + '.webp'; return J2D.images(l, RACINE + 'assets/' + kit + '/'); };
    const [a, b, c] = await Promise.all([lot(KIT, 'Le miroir de la Lune'), lot(SOUS, 'Sous-sols de Chad City'), lot(FRES, 'La fresque des héros')]); Object.assign(N.IMG, b, c, a);
    await UI.charger(RACINE, J2D.VERSION); UI.IMG['bulle violetta'] = N.IMG['bulle violetta'];
    { const I = N.IMG['epee rouillee'], t = document.createElement('canvas'); t.width = 260; t.height = 150; const g = t.getContext('2d'); g.translate(130, 75); g.rotate(1.12); g.drawImage(I, -I.width * 0.125, -I.height * 0.125, I.width * 0.25, I.height * 0.25); N.IMG['icone epee'] = t; const p = document.createElement('canvas'); p.width = 120; p.height = 120; const q = p.getContext('2d'); q.drawImage(N.IMG['miroir de la lune'], 4, 4, 112, 112); N.IMG['icone miroir'] = p; }
    avance('La grande salle s’éveille…'); await new Promise(r => setTimeout(r, 30));
    { const P = MARIONNETTES.Cacasouille; N.MOD.Portrait = await Marionnette.charger(Object.assign({}, P, { rig: JSON.parse(JSON.stringify(P.rig)) })); }   // sans arme : portrait des pensées et vue de côté
    for (const n of ['Cacasouille', 'Violetta', 'Chevalier']) N.MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
    { const I = N.IMG; N.ATL.Cacasouille = SQUELETTE.atlas(N.MOD.Cacasouille, { extra: { epee: I['epee rouillee'], miroir: I['miroir de la lune'], boite: I.boite, ouverte: I['boite ouverte'], fronde: I['lance pierre bois'], caillou: I.caillou } }); N.ATL.Violetta = SQUELETTE.atlas(N.MOD.Violetta, { extra: { hache: I.hache } }); N.ATL.Chevalier = SQUELETTE.atlas(N.MOD.Chevalier, { extra: { epee: I['epee chevalier'] } }); }
    if (ATTENDRE) { prevenir(); await quand('chauffe'); }
    N.S = SCENE25.creer(monde, N.IMG); N.S.qualite = window.TEST25 ? TEST25.qualite || 0.5 : 1; N.S.dim(W, H);
    for (const [k, uri] of Object.entries(window.BRUITS25 || {})) son.echantillon(k, uri); 
    for (const [n, f] of // une musique pour chaque moment, jamais de silence : le conte du barde (couloirs), le thème de la guerrière (ossuaire, rencontre, son histoire),
      // la vieille tour (la grande salle), la veillée d'armes (la galerie des armures), les trois défis de Louenn, l'adieu
      [['couloir', 'conte du barde.ogg'], ['guerriere', 'theme de Violetta.ogg'], ['salle', 'vieille tour.ogg'], ['veillee', 'veillee d armes.ogg'], ['chevaliers', 'defi des chevaliers.mp3'], ['echecs', 'partie d echecs.mp3'], ['Violetta', 'combat de la gardienne.mp3'], ['adieu', 'adieu.mp3']]) PISTES[n] = son.piste(`sons/${f}`, { boucle: true });
    await J2D.prechauffer(ctx, [...Object.values(N.IMG), ...Object.values(UI.IMG)].filter(im => im instanceof HTMLImageElement && im.width < 1600));
    if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r));
    N.creerEffets(); N.creerArene(); N.creerGaleries(); N.creerEchiquier(); N.creerScenario();
  }

  // ------------------------------------------------------------ boucle
  const TOUCHES = () => (N.A && N.A.h.etat === 'cote' ? [{ touches: ['Q'], action: 'Avancer (Maj : courir)' }, { touches: ['D'], action: 'Revenir' }, { touches: ['Espace'], action: 'Sauter' }]
    : [{ touches: ['Z', 'Q', 'S', 'D'], action: 'Se déplacer (Maj : courir)' }, { touches: ['Souris'], action: 'Regarder autour de soi' }, { touches: ['Maj'], action: 'Pression brève : esquiver' }, { touches: ['Espace'], action: 'Sauter' }, { touches: ['A', 'Clic'], action: N.etat.epee ? 'Épée (trois coups)' : 'Coups de poing' }, { touches: ['Clic droit'], action: N.etat.miroir ? 'Miroir : faisceau' : 'Lance-pierre : viser, lâcher' }, { touches: ['F'], action: 'Boîte de la Lune : repousser' }])
    .concat([{ touches: ['E'], action: 'Ouvrir, parler, continuer' }, { touches: ['M'], action: 'Passer toutes les bulles' }, { touches: ['Échap'], action: 'Pause et réglages' }]);
  let menu = null, tRendu = 0, lent = 0, nImg = 0; N.aide = 0; N.sourisVoulue = false;
  const msg = (N.msg = UI.messages());
  function verrouiller(oui) { if (window.TEST25) return; try { if (oui && document.pointerLockElement !== toile && toile.requestPointerLock) { const r = toile.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } else if (!oui && document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* refusé : la caméra se place seule */ } }
  N.libererSouris = () => { N.sourisVoulue = false; verrouiller(false); toile.style.cursor = 'default'; }; N.prendreSouris = () => { N.sourisVoulue = true; verrouiller(true); toile.style.cursor = 'none'; };
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && N.sourisVoulue && !menu.ouvert && N.temps - (N.tVerrou || 0) > 0.5) pause(); N.tVerrou = N.temps; });
  toile.addEventListener('mousedown', () => { if (N.sourisVoulue && !menu.ouvert) verrouiller(true); });
  N.dx = N.dy = 0; addEventListener('mousemove', (e) => { if (document.pointerLockElement === toile) { N.dx += e.movementX || 0; N.dy += e.movementY || 0; } });
  function pause() { if (menu.ouvert || N.fin) return; B.enPause = true; son.pausePistes(true); menu.ouvrir(); verrouiller(false); toile.style.cursor = 'default'; }
  function maj(dt) {
    if (N.ralenti !== undefined && N.ralenti < 1) dt *= N.ralenti;
    N.temps += dt; son.majPistes(dt);
    if (E.appuye('pause')) { pause(); return; }
    if (N.fin) FIN.maj(N.fin, dt, E);   // 31 déc. : la page de fin reste le temps d'être lue
    N.voile += Math.sign(N.voileC - N.voile) * Math.min(Math.abs(N.voileC - N.voile), N.voileV * dt); N.bandes = lerp(N.bandes, N.bandesC, cl(dt * 5, 0, 1)); N.hud = lerp(N.hud, N.hudC, cl(dt * 7, 0, 1)); if (N.aide > 0) N.aide -= dt;
    if (N.rouleau) { N.rouleau.maj(dt, E); if (N.rouleau.fini) N.rouleau = null; }
    N.pense.maj(dt, N.rouleau ? null : E); N.bandeau.maj(dt); msg.maj(dt); majPanneaux(dt); majDialogue(dt); majFils(dt);
    N.A.maj(dt); K.maj(dt); N.GA.maj(dt); K.poser(N.S.cam); N.EC.maj(dt); N.FX.maj(dt); N.S.maj(dt); if (K.coupe > 0) K.coupe--; N.S.dtR = dt; 
    N.dx = N.dy = 0;
  }
  N.melange = 0;   // 1 = la vue de côté recouvre tout, 0 = la 3D seule (pendant le passage de l'une à l'autre)
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    if (N.noir) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } else { N.A.placer(N.S.cam); N.S.rendre(); adapter(); }
    monde.style.visibility = N.vue === '3d' ? 'visible' : 'hidden'; interface_();
  }
  // image moins fine si la carte graphique peine (jamais en dessous de 60 %)
  function adapter() { if (window.TEST25) return; const n = performance.now(), d = n - tRendu; tRendu = n; if (d > 200) return; nImg++; lent += d > 24 ? 1 : 0; if (nImg >= 90) { if (lent > 45 && N.S.qualite > 0.6) { N.S.qualite = Math.max(0.6, N.S.qualite - 0.12); N.S.dim(W, H); } nImg = lent = 0; } }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (N.bandes > 0.004) { const b = 78 * N.bandes; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
    if (!N.noir) { N.A.interface(); N.EC.interface(); }
    dessinerPanneaux(); dessinerBulle(); msg.dessiner(ctx); if (!N.pense.active) N.bandeau.dessiner(ctx);
    if (N.aide > 0 && REG.aide && !N.fin && !menu.ouvert && !N.dialogue && !N.pense.active && !N.panneau && !N.carton && !N.choix) {
      const Ls = TOUCHES(), t3 = N.A.h.etat !== 'cote', pl = t3 ? 37 : 50, w = t3 ? 610 : 800, hh = 92 + Ls.length * pl, x = W - w - 24, y = t3 ? 108 : 24; ctx.globalAlpha = Math.min(1, N.aide * 2); ctx.drawImage(UI.IMG['fond parchemin'], x, y, w, hh);
      Ls.forEach((l, i) => { const yy = y + (t3 ? 62 : 74) + i * pl; UI.touches(ctx, l.touches, x + (t3 ? 56 : 80), yy, t3 ? 33 : 44); UI.texte(ctx, l.action, x + (t3 ? 232 : 300), yy + 10, { taille: t3 ? 23 : 30, align: 'left' }); }); ctx.globalAlpha = 1;
    }
    if (N.choix) N.choix.Q.dessiner(ctx); N.pense.dessiner(ctx); if (N.rouleau) N.rouleau.dessiner(ctx);
    if (N.voile > 0.002) { ctx.fillStyle = `rgba(${N.voileCouleur},${N.voile})`; ctx.fillRect(0, 0, W, H); }
    if (N.fin && N.fin.t > 0) { const m = Math.floor(N.temps / 60), s = Math.floor(N.temps % 60); UI.carte(ctx, [{ t: 'Fin du niveau ' + C.titre.numero, taille: 92 }, { t: C.titre.nom, taille: 56, couleur: '#6b4a2c', pas: 1.9 }, { t: `Temps : ${m} min ${String(s).padStart(2, '0')} s`, taille: 44 }, { t: 'Épreuves : 3 sur 3   ·   Artefacts : 1 sur 1', taille: 40, pas: 2 }, { t: FIN.ligne, taille: 38, couleur: '#6b4a2c' }], Math.min(1, N.fin.t / 0.8), { largeur: 1150, centre: true }); }
    menu.dessiner(ctx); ctx.restore();
  }

  const B = (N.B = J2D.boucle(maj, dessiner)); B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); };
  charger().then(async () => {
    N.pense = UI.pensees({ modele: N.MOD.Portrait, son, voix: R.sons.voix }); N.bandeau = UI.bandeau({ son });
    menu = N.menu = UI.menuPause({ son, touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => { if (N.oublier) N.oublier(); location.reload(); }, ferme: () => { B.enPause = false; son.pausePistes(false); if (N.sourisVoulue) N.prendreSouris(); } });
    appliquerReglages();
    if (ATTENDRE) {   // tout est prêt derrière la vidéo : matériaux compilés, textures dans la carte graphique, bruitages décodés, volume à zéro
      await N.S.chauffer(); son.muet = true; son.init(); son.preparerEchantillons(); son.muet = false; window.jeuChaud = true;
      prevenir(); await quand('go'); if (son.ac && son.ac.state === 'suspended') son.ac.resume(); son.reglerVolume(REG.volume); if (N.oublier) N.oublier();   // après la vidéo, on commence toujours au début
    }
    document.getElementById('charge').remove(); N.demarrer(new URLSearchParams(location.search).get('scene') || 'debut'); if (!window.TEST25) B.lancer(); window.jeuPret = true;
  }).catch(err => { const c = document.getElementById('charge'); if (c) c.textContent = 'Erreur de chargement : ' + err.message; console.error(err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = { N, pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); }, dessiner, presse: E.presse, relache: E.relache, image(q) { dessiner(); const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); if (N.vue === '3d') g.drawImage(monde, 0, 0, 1280, 720); g.drawImage(toile, 0, 0, 1280, 720); return c.toDataURL('image/jpeg', q || 0.88); },
    get etat() { const D = N.dialogue; return Object.assign({ vue: N.vue, temps: +N.temps.toFixed(2), chapitre: N.etat.chapitre, epee: N.etat.epee, miroir: N.etat.miroir, defis: N.etat.defis, dialogue: D && D.nom, ligne: D && D.ligne && [D.ligne.qui, D.ligne.texte], choix: N.choix && N.choix.liste.map(c => c[1]), pensee: N.pense.actuelle && N.pense.actuelle.texte, rouleau: !!N.rouleau, panneau: !!N.panneau, carton: N.carton && N.carton.texte, voile: +N.voile.toFixed(2), fin: !!N.fin, menu: menu.ouvert, musique: N.piste, fils: fils.map(f => f.nom) }, N.A.etatTest(), { echecs: N.EC.etatTest() }); } };
})();
