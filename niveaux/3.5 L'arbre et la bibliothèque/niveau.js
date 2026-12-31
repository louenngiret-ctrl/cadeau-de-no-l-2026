/* =====================================================================
   NIVEAU 3.5 · L'ARBRE ET LA BIBLIOTHÈQUE · cœur du niveau
   Deux images superposées : la bibliothèque en 3D (toile « monde », scene.js) et par-dessus
   les vues à plat (ascenseur, combat à l'encre), les bulles et l'interface (toile « jeu »).
   N rassemble ce que les autres fichiers partagent. Chaque fichier ajoute un module :
     N.modules.push({ maj(dt), plat(ctx), interface(ctx) })
   Les scènes sont des « fils » : function* () { yield 1.2; yield* N.parler('accueil'); yield () => condition; }
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, RG = C.reglages, { W, H, cl, lerp } = J2D, T = THREE;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, tresDoux = (u) => { u = cl(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); }, sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3);
  const RACINE = '../../', toile = document.getElementById('jeu'), monde = document.getElementById('monde');
  toile.getContext('2d', { alpha: true }); const ctx = J2D.ecran(toile), E = J2D.entrees, son = J2D.sons();
  const N = (window.N35 = { C, R: RG, ctx, E, son, doux, tresDoux, sortie, toile, monde, temps: 0, vue: '3d', IMG: {}, MOD: {}, ATL: {}, bandes: 0, bandesC: 0, voile: 1, voileC: 1, voileV: 1.2, voileCouleur: '0,0,0', hud: 0, hudC: 0, dialogue: null, choix: null, orateurs: {}, fin: null, modules: [], etat: { chapitre: 'ascenseur', livres: false, bureau: false, archives: false, manuel: false, statue: false, cle: false, miroir: false, artefact: false, premiere: null, essais: 0 }, dieu: false });
  E.auPremierGeste(() => { son.init(); son.preparerEchantillons(); if (son.ac && son.ac.state === 'suspended') son.ac.resume(); });
  /* 28 déc. : dans « Cadeau Noël », le niveau se charge derrière la vidéo 3.4 (?attendre=1), comme le 2.5 derrière la 2.4. Il télécharge et décode tout de suite,
     prépare la 3D au signal « chauffe » (le noir de la vision, pour ne pas faire saccader le film) et démarre au signal « go », sur la dernière image noire. */
  const ATTENDRE = /[?&]attendre=1/.test(location.search) && parent !== window, RECU = {}, ATTENTES = {};
  const quand = (nom) => new Promise(r => { if (RECU[nom]) r(); else ATTENTES[nom] = r; }), prevenir = () => { try { parent.postMessage({ cadeau: 'pret' }, '*'); } catch (e) { /* seul */ } };
  const recevoir = (nom) => { if (RECU[nom]) return; RECU[nom] = true; if (ATTENTES[nom]) ATTENTES[nom](); };
  addEventListener('message', (ev) => { const c = ev.data && ev.data.cadeau; if (!ATTENDRE) return; if (c === 'chauffe' || c === 'go') recevoir('chauffe'); if (c === 'go') recevoir('go'); });
  let texteCharge = '', chargeVisible = !ATTENDRE; const ecrireCharge = () => { const c = document.getElementById('charge'); if (c) c.textContent = chargeVisible ? texteCharge : ''; };
  if (ATTENDRE) { ecrireCharge(); quand('go').then(() => setTimeout(() => { chargeVisible = true; ecrireCharge(); }, 1500)); }
  { const ajuste = () => { const k = Math.min(innerWidth / W, innerHeight / H); monde.style.width = W * k + 'px'; monde.style.height = H * k + 'px'; }; addEventListener('resize', ajuste); ajuste(); }
  const REG = { volume: 1, aide: true }; try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }

  // ------------------------------------------------------------ sons
  const VAR = { 'livre page': 3, 'livre pose': 3, 'bois grince': 3, 'pas bois': 5, 'course bois': 5, 'pas pierre': 5, 'marche d escabeau': 4, 'arwenou impact': 3, 'arwenou onde': 2, 'livres projetes': 2, 'encre jaillit': 2, 'colere monte': 2, clochettes: 5, 'clochette seule': 6, 'verre frotte': 2, 'racines surgissent': 2, epee: 3, clash: 4, touche: 3, engrenage: 2, maille: 2, 'porte ouvre': 2 };
  /** Bruitage : N.bruit('livre pose', volume, vitesse) ; les familles varient toutes seules ; un son absent ne bloque rien */
  N.bruit = (nom, volume, vitesse) => { const n = VAR[nom] ? nom + ' ' + (1 + Math.floor(Math.random() * VAR[nom])) : nom; try { son.jouerEchantillon(n, { volume: volume === undefined ? 0.8 : volume, vitesse: (vitesse || 1) * (0.95 + Math.random() * 0.1) }); } catch (e) { /* son absent */ } };
  const PISTES = (N.PISTES = {}); let courante = null;
  N.musique = (nom, volume, fondu, depuis) => { if (courante && courante !== nom) PISTES[courante].arreter(fondu === undefined ? 1.6 : fondu); if (nom && !PISTES[nom]) nom = null; if (nom && courante !== nom) PISTES[nom].jouer(volume, fondu === undefined ? 1.6 : fondu, depuis === undefined ? 0 : depuis); else if (nom) PISTES[nom].volume(volume, fondu || 1); courante = nom; N.piste = nom; };
  N.volume = (v, d) => { if (courante) PISTES[courante].volume(v, d); };

  // ------------------------------------------------------------ fils : les scènes avancent avec le temps du jeu
  let fils = [];
  N.lancer = (gen, nom) => { const f = { gen, att: 0, nom: nom || '', fini: false }; fils.push(f); return f; };
  N.arreterFils = (nom) => { for (const f of fils) if (!nom || f.nom === nom) f.fini = true; };
  function majFils(dt) {
    for (const f of fils.slice()) {
      let reste = dt; for (let garde = 0; garde < 200 && !f.fini; garde++) {
        if (typeof f.att === 'number') { if (f.att > reste) { f.att -= reste; break; } reste -= f.att; } else if (typeof f.att === 'function') { if (!f.att()) break; } else if (f.att && f.att.gen) { if (!f.att.fini) break; }
        const r = f.gen.next(); if (r.done) { f.fini = true; break; } f.att = r.value === undefined ? 0 : r.value; if (f.att === 0) break;   // « yield 0 » : reprendre à l’image suivante
      }
    }
    fils = fils.filter(f => !f.fini);
  }
  /** Pense une ou plusieurs phrases et attend : yield* N.penser(['…'], 'surprise') */
  N.penser = function* (L, expr, reste) { for (const t of [].concat(L)) { N.pense.dire(t, { expression: expr || 'neutre' }); yield () => !N.pense.active; } if (reste) yield reste; };
  N.plusTard = (s, f) => N.lancer((function* () { yield s; f(); })(), 'retard');

  // ------------------------------------------------------------ la caméra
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
    // mise au point : nette sur le sujet, floue derrière, quand K.flou > 0 (plans serrés)
    const F = N.S.FIN.uNet.value; K.flouV = lerp(K.flouV || 0, K.flou || 0, 0.12); const D = K.net || d; F.set(D * 1.35, D * 2.2, K.flouV);
  };

  // ------------------------------------------------------------ dialogues
  const propre = (t) => t.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/n°(\d)/g, 'n°\u00a0$1');
  function couperLongue(t) {
    if (t.length <= 132) return [t]; const coupes = [], re = /[.!?…]+\s/g; let m; while ((m = re.exec(t))) coupes.push(m.index + m[0].length);
    const mil = t.length / 2; let k = -1; for (const c of coupes) if (c > 24 && t.length - c > 24 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c;
    return k < 0 ? [t] : [t.slice(0, k).trim(), ...couperLongue(t.slice(k).trim())];
  }
  // la voix et la bulle de chacun ; grave < 1 < aigu
  const QUI = (N.QUI = { R: { bulle: 'papier', vit: 40 }, N: { bulle: 'comte', voix: 'comte', vit: 38, haut: 1 }, G: { bulle: 'globe', voix: 'globe', vit: 32, haut: 1 }, P: { bulle: 'plume', voix: 'plume', vit: 42, haut: 1 }, E: { bulle: 'encrier', voix: 'encrier', vit: 50, haut: 1 }, L: { bulle: 'loupe', voix: 'loupe', vit: 46, haut: 1 }, S: { bulle: 'escabeau', voix: 'escabeau', vit: 32, haut: 1 }, A: { bulle: 'arwenou', voix: 'arwenou', vit: 30, haut: 1 } });
  /** Joue une série de répliques et attend la fin. o.plans = { nom: fonction } ou o.plan = fonction(nom, réplique) ; o.auto : secondes d'affichage sans attendre la touche */
  N.parler = function* (nom, o) { o = o || {}; N.dialogue = { liste: (Array.isArray(nom) ? nom : C.dialogues[nom]).slice(), i: 0, ligne: null, o, nom: Array.isArray(nom) ? 'libre' : nom }; suivante(); yield () => !N.dialogue; if (o.reste) yield o.reste; };
  const orateur = (q) => N.orateurs[q] || {};
  function taire(sauf) { for (const q in N.orateurs) if (q !== sauf && N.orateurs[q].seTaire) N.orateurs[q].seTaire(); }
  function suivante() {
    const D = N.dialogue; if (!D) return; if (D.i >= D.liste.length) { N.dialogue = null; taire(); return; }
    const it = D.liste[D.i++];
    if (Array.isArray(it)) {
      const [qui, t, o] = it, mo = couperLongue(propre(t)), texte = mo[0]; if (mo.length > 1) D.liste.splice(D.i, 0, ...mo.slice(1).map(m => [qui, m, Object.assign({}, o, { plan: undefined, suite: 1 })]));
      D.ligne = { qui, texte, t: 0, n: 0, fin: false, blip: 0, o: o || {} }; if (N.surLigne) N.surLigne(qui, o || {}); if (o && o.plan) { if (D.o.plans && D.o.plans[o.plan]) D.o.plans[o.plan](D.ligne); else if (D.o.plan) D.o.plan(o.plan, D.ligne); } else if (!D.o.auto && D.avant && D.avant !== qui && N.autoCadre && !N.bulles.vu(qui)) N.autoCadre(qui); D.avant = qui;
      taire(qui); const q = orateur(qui); if (q.parler) q.parler(texte, o || {});
    } else if (it.choix) { D.ligne = null; taire(); ouvrirChoix(it.choix, it); }
    else if (it.questions) { D.ligne = null; taire(); const L = it.questions.filter(q => !(it.vues || []).includes(q[1])); if (!L.length) { suivante(); return; } ouvrirChoix(L.concat([[it.fin, null]]), it); }
    else if (it.si) { if (N.etat[it.si]) D.liste.splice(D.i, 0, ...it.alors); else if (it.sinon) D.liste.splice(D.i, 0, ...it.sinon); suivante(); }
    else if (it.faire) { D.ligne = null; it.faire(); suivante(); }
  }
  const ouvrirChoix = (liste, it) => { N.choix = { liste, it, Q: UI.choix(liste.map(c => propre(c[0])), { son, icone: 'vie etoile' }) }; if (N.surChoix) N.surChoix(true); };
  function choisir(k) { const D = N.dialogue, X = N.choix, s = X.liste[k][1]; N.choix = null; if (N.surChoix) N.surChoix(false); if (N.choixLibre) { N.choixLibre(s); return; }
    if (X.it.questions) { if (s) { X.it.vues = (X.it.vues || []).concat([s]); const q = X.it.questions.find(c => c[1] === s); D.liste.splice(D.i, 0, ['R', q[0], { plan: 'question' }], ...C.dialogues[s], X.it); } } else { D.choisi = N.dernierChoix = s; D.liste.splice(D.i, 0, ...C.dialogues[s]); } suivante(); }
  /** Question à choix hors dialogue : N.demander([['Oui', 'oui'], …]) rend la réponse */
  N.demander = function* (liste) { let r = null; N.choixLibre = (s) => { r = s; N.choixLibre = null; }; ouvrirChoix(liste, {}); yield () => r !== null; return r; };
  N.couperDialogue = () => { N.dialogue = null; N.choix = null; taire(); };
  function majDialogue(dt) {
    if (N.choix) { const k = N.choix.Q.maj(dt, E); if (k >= 0) choisir(k); return; }
    const D = N.dialogue, L = D && D.ligne; if (!L) return; L.t += dt;
    if (E.appuye('passer') && L.t > 0.1 && !D.o.auto) { son.jouer('page'); for (let i = 0; i < 90 && N.dialogue && N.dialogue.ligne; i++) suivante(); return; }   // M : jusqu'au prochain choix
    const Q = QUI[L.qui], total = L.texte.length, avant = Math.floor(L.n), vit = Q.vit * (D.o.lent ? 0.7 : 1), c0 = L.texte[Math.floor(L.n)] || '';
    if (L.t > 0.18) L.n = Math.min(total, L.n + dt * vit * (/[.…?!]/.test(c0) ? 0.24 : /[,;:]/.test(c0) ? 0.42 : 1));
    if (Math.floor(L.n) > avant) { const c = L.texte[Math.floor(L.n) - 1]; if (c && /[\p{L}\d]/u.test(c) && L.blip++ % 2 === 0) { if (Q.voix) { const i = L.texte.indexOf('?', L.n), q = i >= 0 && i - L.n < 3; son.jouerEchantillon('voix ' + Q.voix + (q ? ' question' : ''), { vitesse: Q.haut * (0.95 + Math.random() * 0.1) * (L.o.cri ? 1.06 : 1), volume: RG.sons.habitants * (L.o.bas ? 0.55 : L.o.cri ? 1.3 : 1) }); } else son.jouer('blip', RG.sons.voix); } const q = orateur(L.qui); if (q.bouche) q.bouche(c); }
    if (L.n >= total && !L.fin) { L.fin = true; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); }
    if (D.o.auto && L.fin) { L.tf = (L.tf || 0) + dt; if (L.tf > D.o.auto) { suivante(); return; } }   // réplique criée en plein combat : elle s'efface seule
    if (!D.o.auto && L.t > 0.25 && (E.appuye('agir') || E.appuye('saut') || E.appuye('frapper'))) { if (!L.fin) { L.n = total; L.fin = true; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); } else { son.jouer('page'); suivante(); } }
  }
  // les bulles (mise en page, place, queue) sont dans « bulles.js »
  N.tetes = () => { const L = []; for (const q in N.orateurs) { const t = N.orateurs[q].tete && N.orateurs[q].tete(); if (t && t.devant && t.x > -100 && t.x < W + 100 && t.y > -100 && t.y < H + 100) L.push(t); } return L; };

  // ------------------------------------------------------------ cartouches des épreuves, indices trouvés
  N.panneau = null; N.carton = null;
  /** Le cartouche doré de Louenn, avec le titre de l'épreuve */
  N.montrerEpreuve = function* (cle, titre, d) { son.jouer('page'); N.bruit('livre pose', 0.8); N.bruit('clochette seule', 0.5); N.panneau = { img: N.IMG['cartouche ' + cle], cle, titre, t: 0, d: d || 3.4 }; yield () => !N.panneau; };
  /** Un indice obtenu : papier déchiré, dessin à l'encre, rayons de soleil ; dessin(ctx, x, y, taille, t) */
  N.montrerIndice = function* (texte, dessin, d) { N.carton = { texte, dessin, t: 0, d: d || 4.4 }; son.jouer('page'); N.plusTard(0.4, () => { son.jouer('eclat'); son.jouer('tresor'); N.bruit('carillon monte', 0.5); }); yield () => !N.carton; };
  N.rayons = (x, y, t, a, coul) => { ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.rotate(t * 0.12); const gr = ctx.createLinearGradient(0, 0, 0, -820); gr.addColorStop(0, `rgba(${coul || '255,196,110'},.30)`); gr.addColorStop(1, `rgba(${coul || '255,170,80'},0)`); ctx.fillStyle = gr; for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const l = (i % 2 ? 40 : 84) * (0.8 + 0.2 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-l, -820); ctx.lineTo(l, -820); ctx.lineTo(4, 0); ctx.fill(); } ctx.restore(); };
  function dessinerPanneaux() {
    const P = N.panneau; if (P) { const u = sortie(P.t / 0.7), s = doux((P.t - P.d + 0.5) / 0.5), w = 980, h = P.img.height * w / P.img.width, b = Math.sin(P.t * 2.6) * 0.03 * Math.exp(-P.t * 0.9), a = cl(Math.min(P.t * 3, (P.d - P.t) * 2.4), 0, 1); ctx.save(); ctx.fillStyle = `rgba(10,6,3,${0.42 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; ctx.translate(W / 2, 200 - (1 - u) * 420 - s * 260); ctx.rotate(b); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.drawImage(P.img, -w / 2, 0, w, h); ctx.shadowColor = 'transparent'; const cy = { gardien: 0.60, livres: 0.655, archives: 0.665 }[P.cle] * h, L = UI.couper((ctx.font = '58px Parchemin', ctx), P.titre, w * 0.68); L.forEach((l, i) => UI.texte(ctx, l, P.cle === 'gardien' ? w * 0.018 : 0, cy + 18 + (i - (L.length - 1) / 2) * 60, { taille: 58 })); ctx.restore(); }
    const V0 = N.carton; if (V0) {
      const I = N.IMG['papier fiche'], a = cl(Math.min(V0.t * 2.6, (V0.d - V0.t) * 2.2), 0, 1), k = 0.72 + 0.28 * sortie(V0.t / 0.5) + 0.03 * Math.sin(cl(V0.t / 0.7, 0, 1) * Math.PI), h = 640 * k, w = I.width * h / I.height, x = W / 2, y = H * 0.44; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,6,3,.55)'; ctx.fillRect(0, 0, W, H); N.rayons(x, y, V0.t, a); ctx.translate(x, y); ctx.rotate(-0.03 + 0.015 * Math.sin(V0.t)); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 44; ctx.drawImage(I, -w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent'; const e = sortie((V0.t - 0.35) / 0.6); ctx.globalAlpha = a * e; ctx.save(); V0.dessin(ctx, 0, -h * 0.02, w * 0.74, V0.t); ctx.restore(); ctx.restore(); ctx.save(); ctx.globalAlpha = a * e; const O = UI.IMG.onglet; ctx.drawImage(O, x - 520, H * 0.80, 1040, 128); UI.texte(ctx, V0.texte, x, H * 0.80 + 84, { taille: 50 }); ctx.restore(); }
  }
  function majPanneaux(dt) { for (const k of ['panneau', 'carton']) { const p = N[k]; if (p) { p.t += dt; if (E.appuye('passer') || (p.t > 0.9 && E.appuye('agir'))) p.t = Math.max(p.t, p.d - 0.35); if (p.t >= p.d) N[k] = null; } } }

  // ------------------------------------------------------------ chargement
  const MAT = ['pierre', 'dalles', 'parquet', 'mosaique', 'planches', 'vieux bois', 'chene', 'jacquard', 'velours', 'cuir', 'pierre moussue', 'ecorce', 'racines', 'terre', 'tranches', 'tapis', 'porte nord'];
  const KIT = MAT.flatMap(n => [n, n + ' relief']).concat(['rosace', 'fresque', 'ciel', 'carte 1', 'carte 2', 'carte 3', 'carte table', 'pages', 'lumiere dir a', 'lumiere dir b', 'lumiere force', 'sceptre', 'sceptre profil', 'miroir du soleil', 'miroir du soleil trois quarts', 'clef', 'papier large', 'papier', 'papier fiche', 'cartouche gardien', 'cartouche livres', 'cartouche archives', 'reliure du comte', 'automate face', 'automate profil', 'boite soleil', 'boite soleil ouverte']);
  for (const n of ['comte', 'globe', 'plume', 'encrier', 'loupe', 'escabeau', 'arwenou']) KIT.push('bulle ' + n); for (const f of ['fille1', 'fille2', 'mere']) for (const p of ['corps', 'tete']) for (const v of ['face', 'dos', 'gauche', 'droite']) KIT.push(`figure ${f} ${p} ${v}`);
  N.KIT = KIT;
  async function charger() {
    const avance = (t) => { texteCharge = t; ecrireCharge(); }, l = {}; for (const n of KIT) l[n] = n + '.webp'; Object.assign(N.IMG, await J2D.images(l, RACINE + 'assets/L\'arbre et la bibliothèque/')); if (N.images) await N.images(RACINE);
    await UI.charger(RACINE, J2D.VERSION); for (const n of KIT) if (n.startsWith('bulle ')) UI.IMG[n] = N.IMG[n];
    { const p = document.createElement('canvas'); p.width = p.height = 120; const q = p.getContext('2d'); q.drawImage(N.IMG['miroir du soleil'], 3, 2, 114, 116); N.IMG['icone miroir'] = p; const c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d'); g.translate(60, 60); g.rotate(-0.7); g.drawImage(N.IMG.clef, -62, -22, 124, 44.6); N.IMG['icone clef'] = c; }
    avance('Les lampes de la bibliothèque s’allument…'); await new Promise(r => setTimeout(r, 30));
    { const P = MARIONNETTES.Roromanus; N.MOD.Portrait = await Marionnette.charger(Object.assign({}, P, { rig: JSON.parse(JSON.stringify(P.rig)) })); }
    for (const n of ['Roromanus']) N.MOD[n] = await Marionnette.charger(MARIONNETTES[n]);
    N.FEU = {}; await Promise.all(Object.entries(window.FEUILLES_DEESSE.images).map(([k, u]) => new Promise((ok, non) => { const i = new Image(); i.onload = () => { N.FEU[k] = i; ok(); }; i.onerror = non; i.src = u; })));   // la gardienne : ses feuilles entières, ses têtes, ses bouches (deesse.js)
    { const M = N.MOD.Roromanus.imgs; await Promise.all(Object.entries(window.VISAGES_RORO || {}).map(([k, u]) => new Promise((ok, non) => { const i = new Image(); i.onload = () => { M['pieces/face/tete ' + k + '.png'] = i; ok(); }; i.onerror = non; i.src = u; }))); }   // les visages complets de Roromanus, repris du film 3.4
    { // ses mains : un peu moins grandes, et sans le liseré clair du détourage (on rogne deux points de bord)
      const Q = N.MOD.Roromanus; Q.rig.mains.echelle *= 0.86; for (const k in Q.imgs) { if (!/main|poing|paume|plate|doigt/i.test(k)) continue; const i = Q.imgs[k], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'destination-in'; for (let a = 0; a < 8; a++) g.drawImage(i, Math.cos(a * Math.PI / 4) * 2.2, Math.sin(a * Math.PI / 4) * 2.2); Q.imgs[k] = c; } }
    N.ATL.Roromanus = SQUELETTE.atlas(N.MOD.Roromanus, { extra: { miroir: N.IMG['miroir du soleil'], clef: N.IMG.clef, boite: N.IMG['boite soleil'], ouverte: N.IMG['boite soleil ouverte'] } });
    if (ATTENDRE) { prevenir(); await quand('chauffe'); }
    N.S = SCENE35.creer(monde, N.IMG, PLAN35); N.S.qualite = window.TEST35 ? TEST35.qualite || 0.5 : 1; if (window.TEST35) N.S.lissage = 0; N.S.dim(W, H); await N.S.modeles((u) => avance('Les livres prennent place… ' + Math.round(u * 100) + ' %'));
    for (const [k, uri] of Object.entries(window.BRUITS35 || {})) son.echantillon(k, uri);
    for (const n in N.C.pistes) PISTES[n] = son.piste(`sons/${N.C.pistes[n]}`, { boucle: true });
    if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r));
    for (const f of N.creations) f(); if (!window.TEST35 || TEST35.reflets) N.S.photographier(window.TEST35 ? 64 : 160);
    await J2D.prechauffer(ctx, [...Object.values(N.IMG), ...Object.values(UI.IMG)].filter(im => im instanceof HTMLImageElement && im.width < 1400));
  }
  N.creations = [];   // chaque fichier y ajoute sa fonction de création, dans l'ordre des scripts

  // ------------------------------------------------------------ boucle
  const TOUCHES = () => (N.touches ? N.touches() : []).concat([{ touches: ['M'], action: 'Passer toutes les bulles' }, { touches: ['Échap'], action: 'Pause et réglages' }]);
  let menu = null, tRendu = 0, lent = 0, nImg = 0; N.aide = 0; N.sourisVoulue = false; const msg = (N.msg = UI.messages());
  let lacher = false; function verrouiller(oui) { if (window.TEST35 && window.TEST35 !== 'souris') return; if (oui) lacher = false; else if (document.pointerLockElement) lacher = true; try { if (oui && document.pointerLockElement !== toile && toile.requestPointerLock) { const r = toile.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } else if (!oui && document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* refusé : la caméra se place seule */ } }
  N.lacherSouris = () => verrouiller(false); N.libererSouris = () => { N.sourisVoulue = false; verrouiller(false); toile.style.cursor = 'default'; }; N.prendreSouris = () => { N.sourisVoulue = true; verrouiller(true); toile.style.cursor = 'none'; };
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { lacher = false; return; } const expres = lacher; lacher = false; if (!expres && N.sourisVoulue && !menu.ouvert && !N.choix && !(N.J && N.J.lecture)) pause(); });   // seul Échap ouvre la pause
  toile.addEventListener('mousedown', () => { if (N.sourisVoulue && !menu.ouvert) verrouiller(true); });
  N.dx = N.dy = 0; addEventListener('mousemove', (e) => { if (document.pointerLockElement === toile) { N.dx += e.movementX || 0; N.dy += e.movementY || 0; } });
  /** Coupe net tout ce qui est à l'écran : dialogue, choix, pensée, lecture, panneau (sert quand on quitte une épreuve en plein milieu) */
  N.toutCouper = () => { N.arreterFils(); taire(); if (N.vue === 'planche') N.vue = '3d'; if (N.couperVignettes) N.couperVignettes(); N.dialogue = N.choix = N.choixLibre = N.panneau = N.carton = N.carton2 = N.rouleau = null; if (N.J) N.J.lecture = null; if (N.pense.active) N.pense.toutPasser(); N.pense.file.length = 0; N.ralenti = 1; N.sujets = []; };
  function pause() { if (menu.ouvert || N.fin) return; B.enPause = true; son.pausePistes(true); menu.ouvrir(); verrouiller(false); toile.style.cursor = 'default'; }
  function maj(dt) {
    if (N.ralenti !== undefined && N.ralenti < 1) dt *= N.ralenti;
    N.dt = dt; N.temps += dt; son.majPistes(dt); if (E.appuye('pause')) { pause(); return; }
    if (N.fin) FIN.maj(N.fin, dt, E);   // 31 déc. : la page de fin reste le temps d'être lue
    N.voile += Math.sign(N.voileC - N.voile) * Math.min(Math.abs(N.voileC - N.voile), N.voileV * dt); N.bandes = lerp(N.bandes, N.bandesC, cl(dt * 5, 0, 1)); N.hud = lerp(N.hud, N.hudC, cl(dt * 7, 0, 1)); if (N.aide > 0) N.aide -= dt; else N.aide0 = 0;
    if (N.rouleau) { N.rouleau.maj(dt, E); if (N.rouleau.fini) N.rouleau = null; }
    N.pense.maj(dt, N.rouleau ? null : E); N.bandeau.maj(dt); msg.maj(dt); majPanneaux(dt); majDialogue(dt); majFils(dt);
    for (const m of N.modules) if (m.maj) m.maj(dt); K.maj(dt); K.poser(N.S.cam); for (const m of N.modules) if (m.apres) m.apres(dt); N.S.maj(dt); if (K.coupe > 0) K.coupe--; N.S.dtR = dt; N.dx = N.dy = 0;
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    if (N.vue === '3d') { if (N.voile < 0.995 || window.TEST35) { for (const m of N.modules) if (m.placer) m.placer(N.S.cam); N.S.rendre(); adapter(); } } else for (const m of N.modules) if (m.plat) m.plat(ctx);
    monde.style.visibility = N.vue === '3d' ? 'visible' : 'hidden'; interface_();
  }
  // image moins fine si la carte graphique peine : d'abord les finitions, puis la définition (jamais en dessous de 55 %)
  N.niveau = 0; const DEGRES = [() => { N.S.lissage = 2; N.S.dim(W, H); }, () => { N.S.occlusion = false; }, () => { N.S.qualite = 0.82; N.S.dim(W, H); }, () => { N.S.lissage = 0; N.S.qualite = 0.70; N.S.dim(W, H); }, () => { N.S.qualite = 0.55; N.S.dim(W, H); }];
  function adapter() { if (window.TEST35) return; const n = performance.now(), d = n - tRendu; tRendu = n; if (d > 200) return; nImg++; lent += d > 24 ? 1 : 0; if (nImg >= 80) { if (lent > 40 && N.niveau < DEGRES.length) DEGRES[N.niveau++](); nImg = lent = 0; } }
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (N.bandes > 0.004) { const b = 78 * N.bandes; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
    for (const m of N.modules) if (m.interface) m.interface(ctx); dessinerPanneaux(); if (N.dessinerBulle) N.dessinerBulle(); msg.dessiner(ctx); if (!N.pense.active) N.bandeau.dessiner(ctx);
    if (N.aide > 0 && REG.aide && N.hudC > 0 && !N.fin && !menu.ouvert && !N.dialogue && !N.pense.active && !N.panneau && !N.carton && !N.choix) { const Ls = TOUCHES(), pl = 60, w = 760, hh = 116 + Ls.length * pl, x = W - w - 26, y = 172, u = sortie(Math.min(1, (N.aide0 = (N.aide0 || 0) + 0.05))); ctx.save(); ctx.globalAlpha = Math.min(1, N.aide * 2) * u; ctx.translate((1 - u) * 70, 0); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 26; ctx.drawImage(UI.IMG['fond parchemin'], x, y, w, hh); ctx.shadowBlur = 0; Ls.forEach((l, i) => { const yy = y + 58 + (i + 0.5) * pl; UI.touches(ctx, l.touches, x + 58, yy, 46); UI.texte(ctx, l.action, x + 306, yy + 12, { taille: 34, align: 'left' }); }); ctx.restore(); ctx.globalAlpha = 1; }
    if (N.choix) { const Q = N.choix.Q, d = Math.round(52 * N.bandes); ctx.save(); ctx.translate(0, -d); Q.dessiner(ctx); ctx.restore(); for (const z of Q.zones) { z.y0 -= d; z.y1 -= d; } }
    N.pense.dessiner(ctx); if (N.rouleau) N.rouleau.dessiner(ctx);
    if (N.voile > 0.002) { ctx.fillStyle = `rgba(${N.voileCouleur},${N.voile})`; ctx.fillRect(0, 0, W, H); } for (const m of N.modules) if (m.dessus) m.dessus(ctx);
    if (N.fin && N.fin.t > 0 && N.dessinerFin) N.dessinerFin(ctx, N.fin.t);
    menu.dessiner(ctx); ctx.restore();
  }
  const B = (N.B = J2D.boucle(maj, dessiner)); B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); };
  charger().then(async () => {
    N.pense = UI.pensees({ modele: N.MOD.Portrait, son, voix: RG.sons.voix }); N.bandeau = UI.bandeau({ son });
    menu = N.menu = UI.menuPause({ son, plus: () => (N.combatEnCours && N.combatEnCours() ? [0, 1].map((k) => ({ t: C.messages.eprC[k], f: () => { menu.fermer(); N.refaireCombat(k === 1); } })) : N.epreuveEnCours && N.epreuveEnCours() ? [{ t: C.messages.epr[0], f: () => { menu.fermer(); N.abandonner(true); } }, { t: C.messages.epr[1], f: () => { menu.fermer(); N.abandonner(false); } }] : []), astre: 'soleil', touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => { if (N.oublier) N.oublier(); location.reload(); }, ferme: () => { B.enPause = false; son.pausePistes(false); if (N.sourisVoulue) N.prendreSouris(); } });
    appliquerReglages();
    if (ATTENDRE) {   /* tout est prêt derrière la vidéo : matériaux compilés, textures dans la carte graphique, bruitages décodés, volume à zéro */
      await N.S.chauffer(); son.muet = true; son.init(); son.preparerEchantillons(); son.muet = false; window.jeuChaud = true;
      prevenir(); await quand('go'); if (son.ac && son.ac.state === 'suspended') son.ac.resume(); son.reglerVolume(REG.volume); if (N.oublier) N.oublier();   /* après la vidéo, on commence toujours au début */
    }
    document.getElementById('charge').remove(); N.demarrer(new URLSearchParams(location.search).get('scene') || 'debut'); if (!window.TEST35) B.lancer(); window.jeuPret = true;
  }).catch(err => { const c = document.getElementById('charge'); if (c) c.textContent = 'Erreur de chargement : ' + err.message; console.error(err); window.jeuErreur = String(err.stack || err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = { N, pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); }, dessiner, presse: E.presse, relache: E.relache, image(q) { dessiner(); const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); if (N.vue === '3d') g.drawImage(monde, 0, 0, 1280, 720); g.drawImage(toile, 0, 0, 1280, 720); return c.toDataURL('image/jpeg', q || 0.88); },
    get etat() { const D = N.dialogue; return Object.assign({ vue: N.vue, temps: +N.temps.toFixed(2), etat: N.etat, dialogue: D && D.nom, ligne: D && D.ligne && [D.ligne.qui, D.ligne.texte], choix: N.choix && N.choix.liste.map(c => c[0]), pensee: N.pense.actuelle && N.pense.actuelle.texte, rouleau: !!N.rouleau, panneau: !!N.panneau, carton: N.carton && N.carton.texte, voile: +N.voile.toFixed(2), fin: !!N.fin, menu: menu.ouvert, musique: N.piste, fils: fils.map(f => f.nom) }, N.etatTest ? N.etatTest() : {}); } };
})();
