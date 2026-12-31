/* =====================================================================
   NIVEAU 4.4 · LE MÉDAILLON DES MERVEILLES · cœur du niveau
   Deux images superposées : le monde en 3D (toile « monde », monde.js) et par-dessus
   les bulles et l'interface (toile « jeu »). N rassemble ce que les autres fichiers partagent :
     effets.js (traînées, portails, colonnes de lumière), acteurs.js (toutes les marionnettes),
     foule.js (l'armée au loin), combat.js (les deux héroïnes, ennemis, alliés, boss),
     plateau.js (la scène télé et le quiz), scenario.js et finale.js (le déroulé).
   Les scènes sont des « fils » : function* () { yield 1.2; yield* N.parler('retrouvailles'); yield () => condition; }
   Réglage de fabrication : ?scene=nom commence à une scène ; window.TEST44 pour les robots.
   ===================================================================== */
'use strict';
(function () {
  const C = CONTENU, R = C.reglages, MS = C.messages, { W, H, cl, lerp } = J2D, T = THREE;
  const doux = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, tresDoux = (u) => { u = cl(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); }, sortie = (u) => 1 - Math.pow(1 - cl(u, 0, 1), 3), rebond = (u) => { u = cl(u, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const RACINE = '../../', toile = document.getElementById('jeu'), monde = document.getElementById('monde');
  toile.getContext('2d', { alpha: true }); const ctx = J2D.ecran(toile), E = J2D.entrees, son = J2D.sons();
  const N = (window.N44 = { C, R, MS, ctx, E, son, doux, tresDoux, sortie, rebond, RACINE, temps: 0, IMG: {}, MOD: {}, ATL: {}, bandes: 0, bandesC: 0, voile: 1, voileC: 1, voileV: 1.2, voileCouleur: '0,0,0', hud: 0, hudC: 0, dialogue: null, choix: null, orateurs: {}, fin: null, etat: { chapitre: 'debut', essais: 0, prete: false }, dieu: false, creations: [], majs: [], dessins: [] });
  { const ajuste = () => { const k = Math.min(innerWidth / W, innerHeight / H); monde.style.width = W * k + 'px'; monde.style.height = H * k + 'px'; }; addEventListener('resize', ajuste); ajuste(); }
  const REG = { volume: 1, aide: true }; try { Object.assign(REG, JSON.parse(localStorage.getItem('cadeau-noel-reglages') || '{}')); } catch (e) { /* stockage indisponible */ }
  function appliquerReglages() { son.reglerVolume(REG.volume); try { localStorage.setItem('cadeau-noel-reglages', JSON.stringify(REG)); } catch (e) { /* rien */ } }

  // ------------------------------------------------------------ sons : uniquement des enregistrements, aucune ambiance de synthèse
  son.init = () => { if (son.ac) return; try { son.ac = new AudioContext(); } catch (e) { return; } const ac = son.ac; son.maitre = ac.createGain(); const co = ac.createDynamicsCompressor(); co.threshold.value = -14; co.ratio.value = 4; co.attack.value = 0.004; co.release.value = 0.2; son.maitre.connect(co); co.connect(ac.destination); son.reglerVolume(son.volume); };
  E.auPremierGeste(() => { son.init(); son.preparerEchantillons(); preparerVoix(); if (son.ac && son.ac.state === 'suspended') son.ac.resume(); });
  const VAR = (N.VAR = { maille: 4, 'maille course': 4, epee: 3, clash: 4, touche: 3, 'maille piece': 3, 'pas terre': 3, 'pas pierre': 5, souffle: 3, clochettes: 5, tissu: 2, fonte: 3, 'lame geante': 2 });
  /** Bruitage : N.bruit('clash', volume, vitesse, options) ; les familles (épée, clash…) varient toutes seules */
  N.bruit = (nom, volume, vitesse, o) => { const n = VAR[nom] ? nom + ' ' + (1 + Math.floor(Math.random() * VAR[nom])) : nom; N.dernierBruit = n; son.jouerEchantillon(n, Object.assign({ volume: (volume === undefined ? 0.8 : volume) * R.sons.effets, vitesse: (vitesse || 1) * (0.95 + Math.random() * 0.1) }, o || {})); };
  /** Le même, entendu depuis un endroit du monde */
  N.bruitA = (nom, x, z, volume, vitesse, o) => { const d = Math.hypot(K.p.x - x, K.p.z - z), k = cl(1.25 - d / 34, 0, 1); if (k > 0.03) N.bruit(nom, (volume === undefined ? 0.8 : volume) * k * k, vitesse, o); };
  N.miaou = (v) => { if (N.A && N.A.chat) N.A.chat.miT = 0.55; return N.bruit('miaou ' + (1 + Math.floor(Math.random() * 2)), v === undefined ? 0.7 : v); };
  const PISTES = {}, AMB = {}; let courante = null; N.PISTES = PISTES;
  /** Musique : fondu enchaîné vers une autre piste (null = silence) */
  N.musique = (nom, volume, fondu, depuis) => { const v = (volume === undefined ? 1 : volume) * R.sons.musique; if (nom && !PISTES[nom]) { console.warn('musique absente : ' + nom); return; } if (courante && courante !== nom) PISTES[courante].arreter(fondu === undefined ? 1.6 : fondu); if (nom && courante !== nom) PISTES[nom].jouer(v, fondu === undefined ? 1.6 : fondu, depuis === undefined ? 0 : depuis); else if (nom) PISTES[nom].volume(v, fondu || 1); courante = nom; N.piste = nom; };
  /** La musique en cours reprend à la seconde voulue (dans un creux, sous un éclat de lumière) : l'image et elle repartent ensemble */
  N.caler = (nom, volume, fondu, a) => { N.musique(nom, volume, fondu, a); const P = PISTES[nom]; if (P && Math.abs(P.temps - a) > 0.35) P.jouer(volume * R.sons.musique, fondu, a); };
  N.volume = (v, d) => { if (courante) PISTES[courante].volume(v * R.sons.musique, d); };
  /** Ambiance sous la musique (vent) : une seule à la fois */
  N.ambiance = (nom, v, d) => { for (const k in AMB) if (k !== nom) AMB[k].arreter(d || 2); if (nom && AMB[nom]) { if (N.amb !== nom) AMB[nom].jouer(v, d || 2, Math.random() * 6); else AMB[nom].volume(v, d || 2); } N.amb = nom; };
  let creux = 1; function majCreux(dt) { const c = VOIX.active ? 0.40 : N.dialogue && N.dialogue.ligne ? 0.46 : 1; creux += (c - creux) * cl(dt * (c < creux ? 7 : 2.2), 0, 1); for (const k in PISTES) PISTES[k].k = creux; }

  // ------------------------------------------------------------ la voix du farfadet, enregistrée par Louenn
  const VOIX = (N.VOIX = { active: null, sons: {} });
  function preparerVoix() { if (!son.ac || VOIX.prete) return; VOIX.prete = true; for (const n in window.SONS_VOIX44 || {}) { const b = atob(SONS_VOIX44[n].split(',')[1]), t = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) t[i] = b.charCodeAt(i); son.ac.decodeAudioData(t.buffer).then(x => { VOIX.sons[n] = x; }).catch(() => {}); } }
  /** Dit un enregistrement ; rend { t, duree, fini } ; le temps avance même sans son (robots, son coupé) */
  VOIX.dire = (nom, o) => { VOIX.taire(); const D = window.VOIX44 && VOIX44[nom]; if (!D) return null; const v = { nom, D, t: 0, duree: D.duree, n: null }; if (son.ac && VOIX.sons[nom] && !son.muet) { const n = son.ac.createBufferSource(), g = son.ac.createGain(); n.buffer = VOIX.sons[nom]; g.gain.value = R.sons.farfadet * ((o && o.volume) || 1); n.connect(g).connect(son.maitre); if (o && o.echo) { const e = son.salle(), k = son.ac.createGain(); k.gain.value = o.echo; if (e) g.connect(k).connect(e); } n.start(); v.n = n; v.d0 = son.ac.currentTime; } VOIX.active = v; return v; };
  VOIX.taire = () => { const v = VOIX.active; if (v && v.n) { try { v.n.stop(); } catch (e) { /* déjà fini */ } } VOIX.active = null; };
  function majVoix(dt) { const v = VOIX.active; if (!v) return; if (v.n && son.ac.state === 'running') v.t = son.ac.currentTime - v.d0; else v.t += dt; if (v.t >= v.duree) VOIX.active = null; }
  /** Forme de la bouche (repos, A, E, F, O, U) et force de la voix à cet instant */
  VOIX.bouche = () => { const v = VOIX.active; if (!v) return ['repos', 0]; const i = cl(Math.floor(v.t * 25), 0, v.D.bouche.length - 1); return [v.D.bouche[i] || 'repos', v.D.niveau[i] || 0]; };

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
  /** Anime pendant d secondes : f(u de 0 à 1, dt) */
  N.anime = function* (d, f, courbe) { let t = 0; const t0 = N.temps; let p = t0; yield () => { t = N.temps - t0; const dt = N.temps - p; p = N.temps; const u = cl(t / d, 0, 1); f(courbe ? courbe(u) : u, dt); return u >= 1; }; };

  /* Une scène filmée se passe avec M : N.film(gen, finir) joue gen ; si on appuie sur M hors dialogue, on fond au noir (ou blanc) et on appelle finir().
     Dans un dialogue, M passe d'abord les bulles. */
  N.film = function* (gen, o) {
    o = o || {}; const f = N.lancer(gen, 'film'); N.passable = !o.fixe; N.passe = false; yield () => f.fini || N.passe;
    if (!f.fini) { N.voileCouleur = o.blanc ? '255,255,255' : '0,0,0'; N.voileV = 3; N.voileC = 1; yield 0.4; f.fini = true; N.arreterFils('film'); N.arreterFils('annexe'); N.dialogue = null; N.choix = null; VOIX.taire(); taire(); if (N.S) { N.S.oterAnneaux(); } N.passe = false; if (o.finir) o.finir(); N.passable = false; N.plusTard(0.12, () => { if (N.voileC === 1) { N.voileV = 1.8; N.voileC = 0; } }); return true; } N.passable = false; return false;
  };

  // ------------------------------------------------------------ la caméra
  const K = (N.cam = { p: new T.Vector3(0, 3, 12), c: new T.Vector3(0, 1.5, 0), fov: 50, roulis: 0, trauma: 0, souffle: 1, plan: null, t: 0 });
  const V = (N.V = (a) => (a.isVector3 ? a.clone() : new T.Vector3(a[0], a[1], a[2])));
  N.nCoupe = 0; K.couper = (p, c, fov, o) => { K.coupe = 2; N.nCoupe++; K.p.copy(V(p)); K.c.copy(V(c)); if (fov) K.fov = fov; K.roulis = (o && o.roulis) || 0; K.plan = { type: 'fixe', t: 0, dp: V((o && o.dp) || [0, 0, 0]), dc: V((o && o.dc) || [0, 0, 0]), df: (o && o.df) || 0 }; if (N.S) { N.S.flou = (o && o.flou) || 0; if (o && o.net) N.S.FIN.uNet.value.set(o.net, o.net * 5, 0); } };
  K.aller = (p, c, fov, d, o) => { o = o || {}; K.plan = { type: 'aller', t: 0, d, p0: K.p.clone(), c0: K.c.clone(), f0: K.fov, r0: K.roulis, p1: V(p), c1: V(c), f1: fov || K.fov, arc: o.arc || 0, courbe: o.courbe || tresDoux, dp: V(o.dp || [0, 0, 0]), dc: V(o.dc || [0, 0, 0]), df: o.df || 0 }; };
  K.trajet = (cles, o) => { K.plan = { type: 'trajet', t: 0, cles: cles.map(k => [k[0], V(k[1]), V(k[2]), k[3]]), o: o || {} }; };
  K.suivre = (f, d) => { if (!d) { K.coupe = 2; N.nCoupe++; } K.plan = { type: 'suivre', f, t: 0, d: d || 0, p0: K.p.clone(), c0: K.c.clone(), f0: K.fov, S: { p: K.p.clone(), c: K.c.clone(), fov: K.fov } }; };
  K.secouer = (k) => { K.trauma = Math.min(1, K.trauma + k); };
  const cat = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  const catV = (o, A, i, k, u) => { const n = A.length - 1, a = A[Math.max(0, i - 1)][k], b = A[i][k], c = A[Math.min(n, i + 1)][k], d = A[Math.min(n, i + 2)][k]; o.set(cat(a.x, b.x, c.x, d.x, u), cat(a.y, b.y, c.y, d.y, u), cat(a.z, b.z, c.z, d.z, u)); };
  K.maj = (dt) => {
    const P = K.plan; K.t += dt; if (P) {
      P.t += dt;
      if (P.type === 'fixe') { const k = P.t < 14 ? dt : dt * Math.max(0, 1 - (P.t - 14) / 5); K.p.addScaledVector(P.dp, k); K.c.addScaledVector(P.dc, k); K.fov += P.df * k; }
      else if (P.type === 'aller') { const u = P.courbe(P.t / P.d); K.p.lerpVectors(P.p0, P.p1, u); K.p.y += Math.sin(u * Math.PI) * P.arc; K.c.lerpVectors(P.c0, P.c1, u); K.fov = lerp(P.f0, P.f1, u); K.roulis = lerp(P.r0, 0, u); if (P.t >= P.d) K.plan = { type: 'fixe', t: 0, dp: P.dp, dc: P.dc, df: P.df }; }
      else if (P.type === 'trajet') { const A = P.cles, fin = A[A.length - 1][0]; let t = Math.min(P.t, fin); t = fin * lerp(t / fin, doux(t / fin), P.o.doux === undefined ? 0.75 : P.o.doux); let i = 0; while (i < A.length - 2 && t > A[i + 1][0]) i++; const u = cl((t - A[i][0]) / (A[i + 1][0] - A[i][0]), 0, 1); catV(K.p, A, i, 1, u); catV(K.c, A, i, 2, u); K.fov = cat(A[Math.max(0, i - 1)][3], A[i][3], A[i + 1][3], A[Math.min(A.length - 1, i + 2)][3], u); if (P.t >= fin) K.plan = { type: 'fixe', t: 0, dp: V(P.o.dp || [0, 0, 0]), dc: V(P.o.dc || [0, 0, 0]), df: 0 }; }
      else if (P.type === 'suivre') { P.f(dt, P.S); const u = P.d ? tresDoux(P.t / P.d) : 1; K.p.lerpVectors(P.p0, P.S.p, u); K.c.lerpVectors(P.c0, P.S.c, u); K.fov = lerp(P.f0, P.S.fov, u); K.roulis *= 0.9; }
    }
    K.trauma = Math.max(0, K.trauma - dt * 1.6);
  };
  K.poser = (cam) => {
    const s = K.trauma * K.trauma, t = K.t, d = Math.min(K.p.distanceTo(K.c), 14), b = 0.0016 * d * K.souffle; cam.position.copy(K.p); if (Math.abs(cam.fov - K.fov) > 1e-4) { cam.fov = K.fov; cam.updateProjectionMatrix(); }
    cam.position.x += b * Math.sin(t * 0.61) + s * 0.10 * Math.sin(t * 47); cam.position.y += b * Math.sin(t * 0.83 + 1) + s * 0.12 * Math.sin(t * 53 + 1); if (!K.libre && N.S.monde.visible) cam.position.y = Math.max(cam.position.y, N.S.sol(cam.position.x, cam.position.z) + 0.22); cam.up.set(Math.sin(K.roulis), Math.cos(K.roulis), 0); const e = K.p.distanceTo(K.c) * 0.12; cam.lookAt(K.c.x + s * e * Math.sin(t * 39) * 0.12, K.c.y + s * e * Math.sin(t * 43 + 2) * 0.12, K.c.z); cam.updateMatrixWorld();
  };

  // ------------------------------------------------------------ dialogues
  const propre = (N.propre = (t) => t.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'));
  const LONG = 120; function couperLongue(t) {
    if (t.length <= LONG) return [t]; const coupes = [], re = /[.!?…]+\s/g; let m; while ((m = re.exec(t))) coupes.push(m.index + m[0].length);
    const mil = t.length / 2; let k = -1; for (const c of coupes) if (c > 24 && t.length - c > 24 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c;
    if (k < 0) { const v = /[,:]\s/g; while ((m = v.exec(t))) { const c = m.index + m[0].length; if (c > 24 && t.length - c > 20 && (k < 0 || Math.abs(c - mil) < Math.abs(k - mil))) k = c; } }
    return k < 0 ? [t] : [t.slice(0, k).trim(), ...couperLongue(t.slice(k).trim())];
  }
  N.parler = function* (nom, o) { o = o || {}; N.dialogue = { liste: (Array.isArray(nom) ? nom : C.dialogues[nom]).slice(), i: 0, ligne: null, o, nom }; suivante(); yield () => !N.dialogue; if (o.reste) yield o.reste; };
  const orateur = (q) => N.orateurs[q] || {};
  function taire(sauf) { for (const q in N.orateurs) if (q !== sauf && N.orateurs[q].seTaire) N.orateurs[q].seTaire(); } N.taire = taire;
  /** Prépare les morceaux d'une réplique enregistrée : à quelle lettre on en est à chaque instant */
  function lignesVoix(nom) { const D = VOIX44[nom], t = propre(D.texte), mots = [...t.matchAll(/\S+/g)], n = Math.min(mots.length, D.mots.length); const heure = (c) => { let i = 0; while (i < n - 1 && mots[i + 1].index <= c) i++; const a = D.mots[i], b = i < n - 1 ? D.mots[i + 1] : D.duree, i0 = mots[i].index, i1 = i < n - 1 ? mots[i + 1].index : t.length; return a + (b - a) * cl((c - i0) / Math.max(1, i1 - i0), 0, 1); }; const M = couperLongue(t); let p = 0; return M.map((m, k) => { const a = t.indexOf(m, p); p = a + m.length; return { texte: m, t0: k ? heure(a) : 0, t1: k < M.length - 1 ? heure(p + 1) : D.duree, lettre: (h) => { let lo = 0, hi = m.length; while (lo < hi) { const c = (lo + hi + 1) >> 1; if (heure(a + c) <= h + 0.12) lo = c; else hi = c - 1; } return lo; } }; }); }
  function suivante() {
    const D = N.dialogue; if (!D) return; if (D.i >= D.liste.length) { N.dialogue = null; taire(); return; }
    const it = D.liste[D.i++];
    if (Array.isArray(it)) {
      const [qui, t, o0] = it, o = o0 || {}; if (o.plan && D.o.plans && D.o.plans[o.plan]) D.o.plans[o.plan]();
      if (o.voix) { const L = lignesVoix(o.voix); D.ligne = { qui, morceaux: L, m: 0, texte: L[0].texte, t: 0, n: 0, fin: false, o, voix: VOIX.dire(o.voix, D.o.voixO || o) }; }
      else { const mo = couperLongue(propre(t)), texte = mo[0]; if (mo.length > 1) D.liste.splice(D.i, 0, ...mo.slice(1).map(m => [qui, m, Object.assign({}, o, { plan: undefined })])); D.ligne = { qui, texte, t: 0, n: 0, fin: false, blip: 0, o }; }
      taire(qui); const q = orateur(qui); if (q.parler) q.parler(D.ligne.texte, o, D.ligne);
    } else if (it.faire) { D.ligne = null; it.faire(); suivante(); }
  }
  N.suivante = suivante;
  /** Hauteur des voix en syllabes (blips) : chacune son timbre */
  const TIMBRE = { C: ['plume', 1.10, 2.0], R: ['plume', 0.90, 2.1], D: ['plume', 1.0, 2.3], N: ['fae', 1.05, 1.15], A: ['arwenou', 1, 1.9], G: ['squelette', 0.86, 1.8], H1: ['knight', 1.12, 2.6], H2: ['plume', 1.25, 1.9], K: ['squelette', 0.62, 1.9], V: ['violetta', 1, 3.6], F: ['knight', 1.35, 2.4] };   // [voix, hauteur, force] : la force met toutes les voix au même niveau à l'oreille, au-dessus de la musique (« principal » et « giant », sous 110 Hz, ne s'entendent pas sur un PC)
  function syllabe(L) { const q = TIMBRE[L.qui]; if (!q) return; const der = /\?\s*$/.test(L.texte) && L.texte.length - L.n < 4; if (q[0] === 'violetta') son.jouerEchantillon(der ? 'violetta question' : 'violetta ' + (1 + Math.floor(Math.random() * 5)), { vitesse: 0.97 + Math.random() * 0.06, volume: q[2] * R.sons.voix }); else son.jouerEchantillon('voix ' + q[0] + (der ? ' question' : ''), { vitesse: q[1] * (0.95 + Math.random() * 0.1), volume: q[2] * R.sons.voix }); }
  function majDialogue(dt) {
    const D = N.dialogue, L = D && D.ligne; if (!L) return; L.t += dt; const avance = E.appuye('agir') || E.appuye('saut') || E.appuye('frapper');
    if (E.appuye('passer') && L.t > 0.1 && !D.o.fixe) { N.bruit('page', 0.5); E.consomme && E.consomme('passer'); for (let i = 0; i < 80 && N.dialogue && N.dialogue.ligne; i++) suivante(); VOIX.taire(); N.passeT = N.temps; return; }
    if (L.voix) {   // la voix mène : les lettres suivent les mots, les bulles s'enchaînent seules
      const v = L.voix, h = VOIX.active === v ? v.t : v.duree; const M = L.morceaux[L.m]; L.n = M.lettre(h); if (h >= M.t1 - 0.02 && L.m < L.morceaux.length - 1) { L.m++; L.texte = L.morceaux[L.m].texte; L.n = 0; L.place = null; const q = orateur(L.qui); if (q.phrase) q.phrase(L.m); }
      if (h >= v.duree - 0.02) { L.n = L.texte.length; if (!L.fin) { L.fin = true; L.tf = 0; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); } L.tf += dt; if (L.tf > (L.o.pause === undefined ? 0.45 : L.o.pause)) { suivante(); return; } }
      if (L.t > 0.35 && avance && !D.o.fixe) { VOIX.taire(); suivante(); } return;
    }
    const total = L.texte.length, avant = Math.floor(L.n), vit = L.qui === 'V' || L.qui === 'G' ? 30 : 40, c0 = L.texte[Math.floor(L.n)] || '';
    if (L.t > 0.14) L.n = Math.min(total, L.n + dt * vit * (/[.…?!]/.test(c0) ? 0.26 : /[,;:]/.test(c0) ? 0.4 : 1));
    if (Math.floor(L.n) > avant) { const c = L.texte[Math.floor(L.n) - 1]; if (c && /[\p{L}\d]/u.test(c) && L.blip++ % 3 === 0) syllabe(L); const q = orateur(L.qui); if (q.bouche) q.bouche(); }
    if (L.n >= total && !L.fin) { L.fin = true; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); }
    if ((D.o.auto || L.o.auto) && L.fin) { L.tf = (L.tf || 0) + dt; if (L.tf > (L.o.auto || D.o.auto) && L.t > 1.0 + total / 15) { suivante(); return; } }   // une bulle qui part seule reste le temps d'être lue : 15 lettres par seconde, plus une seconde
    if (L.t > 0.25 && avance && !D.o.auto) { if (!L.fin) { L.n = total; L.fin = true; const q = orateur(L.qui); if (q.finPhrase) q.finPhrase(); } else { N.bruit('page', 0.4); suivante(); } }
  }
  // ------------------------------------------------------------ chargement : barre, nouvelle demande des images ratées, rien ne s'affiche avant la fin
  const pt = { fait: 0, total: 1, texte: 'Le monde des souvenirs…' }, zone = document.getElementById('charge'); let vu = 0;
  const ecrireCharge = () => { if (!zone || !zone.isConnected) return; const p = cl(pt.fait / pt.total, 0, 1); vu = Math.max(vu, p); zone.innerHTML = `<div class="c"><p>${pt.texte}</p><div class="b"><i style="width:${(vu * 100).toFixed(1)}%"></i></div></div>`; };
  N.image = (chemin) => new Promise((ok) => { let n = 0; const essai = () => { const im = new Image(), cle = chemin.replace(/^(\.\.\/)+/, ''), colle = window.PAQUET && PAQUET[cle]; let fini = false; const rate = () => { if (fini) return; fini = true; if (++n < 7) setTimeout(essai, 250 * n * n); else { console.error('image absente : ' + chemin); const c = document.createElement('canvas'); c.width = c.height = 4; ok(c); } }; im.onload = () => { if (fini) return; if (!im.naturalWidth) return rate(); fini = true; const f = () => { pt.fait++; ecrireCharge(); ok(im); }; if (im.decode) im.decode().then(f, f); else f(); }; im.onerror = rate; setTimeout(() => { if (!fini && !im.complete && n < 6) rate(); }, 25000); im.src = colle || encodeURI(chemin) + '?v=' + (J2D.VERSION || '1') + (n ? '&e=' + n : ''); }; pt.total++; essai(); });
  const lot = (N.lot = async (noms, kit) => { const r = await Promise.all(noms.map(n => N.image(RACINE + 'assets/' + kit + '/' + n + '.webp'))); noms.forEach((n, i) => { N.IMG[n] = r[i]; }); });
  N.IMAGES = [];   // [noms, dossier] : chaque fichier ajoute ce dont il a besoin
  async function charger() {
    ecrireCharge(); if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r));
    await Promise.all([lot(['ciel', 'trou noir', 'planetes entrechoquees', 'lune', 'planete whippin', 'sol fin', 'sol large', 'bruit', 'pierre', 'roche', 'medaillon', 'medaillon lune', 'medaillon soleil'], 'Le monde des souvenirs'), ...N.IMAGES.map(([n, k]) => lot(n, k)), (async () => { for (let k = 0; ; k++) { try { return await UI.charger(RACINE, J2D.VERSION); } catch (e) { if (k > 8) throw e; await new Promise(r => setTimeout(r, 300 * (k + 1))); } } })()]);
    pt.texte = 'Les souvenirs se réveillent…'; ecrireCharge(); await new Promise(r => setTimeout(r, 30));
    N.S = SCENE44.creer(monde, N.IMG); { const g = N.S.R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); N.carte = String((x && g.getParameter(x.UNMASKED_RENDERER_WEBGL)) || g.getParameter(g.RENDERER)); } const petite = /intel|uhd|iris|hd graphics|radeon\(tm\) graphics|vega|mali|adreno|swiftshader|llvmpipe|basic render/i.test(N.carte) && !/arc\(tm\) a|geforce|rtx|gtx/i.test(N.carte);
    N.S.qualite = window.TEST44 ? TEST44.qualite || 0.5 : petite ? 0.667 : 1; if (petite) N.S.detail = 32; N.S.lissage = window.TEST44 ? 0 : 4; N.S.dim(W, H);
    for (const B of [window.BRUITS44]) for (const [k, uri] of Object.entries(B || {})) son.echantillon(k, uri);
    for (const n in window.VOIX || {}) { const v = window.VOIX[n]; if (v.lettre) son.echantillon('voix ' + n, v.lettre); son.echantillon('voix ' + n + ' question', v.question || v.lettre); }
    for (const [n, f] of Object.entries(window.MUSIQUES44 || {})) PISTES[n] = son.piste('sons/' + f, { boucle: n !== 'generique' && n !== 'medaillon' });
    for (const [n, f] of Object.entries(window.AMBIANCES44 || {})) AMB[n] = son.piste('sons/' + f, { boucle: true });
    let k = 0; for (const f of N.creations) { await f(N); k++; pt.fait = Math.min(pt.total, pt.fait + 0.5); ecrireCharge(); await new Promise(r => setTimeout(r, 5)); }
    if (!window.TEST44) await N.S.chauffer();
  }

  // ------------------------------------------------------------ boucle
  const TOUCHES = () => [{ touches: ['Z', 'Q', 'S', 'D'], action: 'Se déplacer (Maj tenu : courir)' }, { touches: ['Souris'], action: 'Regarder autour de soi' }, { touches: ['Tab'], action: 'Changer d’héroïne' }, { touches: ['A', 'Clic'], action: 'Frapper (trois coups)' }, { touches: ['Maj'], action: 'Pression brève : esquiver' }, { touches: ['Espace'], action: 'Sauter' }, { touches: ['Clic droit'], action: 'Miroir : faisceau' }, { touches: ['R'], action: 'Lance-pierre : viser, lâcher' }, { touches: ['F'], action: 'Boîte magique : repousser' }, { touches: ['M'], action: 'Passer les bulles, les films' }, { touches: ['Échap'], action: 'Pause et réglages' }];
  let menu = null, tRendu = 0; N.aide = 0; N.sourisVoulue = false; const msg = (N.msg = UI.messages());
  addEventListener('keydown', (e) => { if (e.code === 'Tab') { e.preventDefault(); if (!e.repeat) N.veutChanger = 0.4; } if (e.code === 'KeyR' && !e.repeat) N.fronde = true; }); addEventListener('keyup', (e) => { if (e.code === 'KeyR') N.fronde = false; });
  function verrouiller(oui) { if (window.TEST44) return; try { if (oui && document.pointerLockElement !== toile && toile.requestPointerLock) { const r = toile.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } else if (!oui && document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* refusé */ } }
  N.libererSouris = () => { N.sourisVoulue = false; verrouiller(false); toile.style.cursor = 'default'; }; N.prendreSouris = () => { N.sourisVoulue = true; verrouiller(true); toile.style.cursor = 'none'; };
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && N.sourisVoulue && !menu.ouvert && N.temps - (N.tVerrou || 0) > 0.5) pause(); N.tVerrou = N.temps; });
  toile.addEventListener('mousedown', () => { if (N.sourisVoulue && !menu.ouvert) verrouiller(true); }); toile.addEventListener('contextmenu', e => e.preventDefault());
  N.dx = N.dy = 0; addEventListener('mousemove', (e) => { if (document.pointerLockElement === toile) { N.dx += e.movementX || 0; N.dy += e.movementY || 0; } });
  function pause() { if (menu.ouvert || N.fin) return; B.enPause = true; son.pausePistes(true); if (son.ac) son.ac.suspend(); menu.ouvrir(); verrouiller(false); toile.style.cursor = 'default'; }
  function maj(dt) {
    if (N.ralenti !== undefined && N.ralenti < 1) dt *= N.ralenti;
    N.temps += dt; son.majPistes(dt); majCreux(dt); majVoix(dt); if (N.veutChanger > 0) N.veutChanger -= dt;
    if (E.appuye('pause')) { pause(); return; }
    N.voile += Math.sign(N.voileC - N.voile) * Math.min(Math.abs(N.voileC - N.voile), N.voileV * dt); N.bandes = lerp(N.bandes, N.bandesC, cl(dt * 5, 0, 1)); N.hud = lerp(N.hud, N.hudC, cl(dt * 7, 0, 1)); if (N.aide > 0) N.aide -= dt;
    msg.maj(dt); const enDialogue = !!N.dialogue; majDialogue(dt); if (!enDialogue && N.passable && E.appuye('passer') && N.temps - (N.passeT || -9) > 0.3) N.passe = true; majFils(dt);
    N.S.cineK = lerp(N.S.cineK || 0, N.A.mode === 'cine' ? 1 : 0.25, K.coupe > 0 ? 1 : cl(dt * 3, 0, 1)); N.A.maj(dt); for (const f of N.majs) f(dt); K.maj(dt); K.poser(N.S.cam); N.S.maj(dt); if (K.coupe > 0) K.coupe--; N.S.dtR = dt; N.dx = N.dy = 0;
  }
  function dessiner() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
    if (N.noir) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } else { N.A.placer(N.S.cam); N.S.rendre(); if (N.capture) N.capture(monde); adapter(); }
    interface_();
  }
  /* La finesse s'adapte : les cartes intégrées (Intel…) partent en 1280 × 720, on descend vite si l'image traîne, on remonte doucement si tout va bien */
  const PALIERS = [1, 0.834, 0.667, 0.584, 0.5], T30 = []; let bon = 0, rate = {};
  function adapter() {
    if (window.TEST44) return; const n = performance.now(), d = n - tRendu; tRendu = n; if (d > 250) { T30.length = 0; return; } T30.push(d); if (T30.length < 30) return;
    const L = T30.slice().sort((a, b) => a - b), m = L[15]; T30.length = 0; const S = N.S, i = PALIERS.reduce((k, q, a) => (Math.abs(q - S.qualite) < Math.abs(PALIERS[k] - S.qualite) ? a : k), 0);
    if (m > 29) { bon = 0; rate[i] = 1; if (i < PALIERS.length - 1) { S.qualite = PALIERS[i + 1]; if (i >= 1) S.detail = 32; } else if (S.lissage > 2) S.lissage = 2; else return; S.dim(W, H); }
    else if (m < 17.5) { if (++bon > 20 && i > 0 && !rate[i - 1] && N.A.mode === 'jeu') { bon = 0; S.qualite = PALIERS[i - 1]; S.dim(W, H); } } else bon = 0;
  }
  /** Fondu enchaîné : à appeler juste avant de changer de plan ; la dernière image reste et s'efface en d secondes sur la nouvelle */
  const FU = { c: document.createElement('canvas'), t0: 0, d: 0 }; FU.c.width = 1280; FU.c.height = 720; const gf = FU.c.getContext('2d');
  /** Photographie l'écran (la 3D et les bandes noires) dans un canevas 1280 × 720 */
  N.photo = (g) => { K.poser(N.S.cam); N.A.placer(N.S.cam); N.S.rendre(); g.globalAlpha = 1; g.drawImage(monde, 0, 0, 1280, 720); const b = 52 * N.bandes; if (b > 0.5) { g.fillStyle = '#000'; g.fillRect(0, 0, 1280, b); g.fillRect(0, 720 - b, 1280, b); } };
  N.fondu = (d) => { if (N.noir) return; N.A.placer(N.S.cam); N.S.rendre(); gf.globalAlpha = 1; gf.drawImage(monde, 0, 0, 1280, 720); FU.t0 = N.temps; FU.d = d; };
  /** Attend que la musique en cours arrive à la seconde a (au plus maxi secondes) : l'image tombe avec elle, sans jamais la faire sauter */
  N.attendre = function* (a, maxi) { const t0 = N.temps, P = PISTES[courante]; yield () => N.temps - t0 >= maxi || (P && !window.TEST44 && P.joue && P.temps >= a); };
  function interface_() {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    { const u = (N.temps - FU.t0) / FU.d; if (FU.d && u < 1 && !N.noir) { ctx.globalAlpha = 1 - doux(u); ctx.drawImage(FU.c, 0, 0, W, H); ctx.globalAlpha = 1; } else FU.d = 0; }
    if (N.bandes > 0.004) { const b = 78 * N.bandes; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); }
    if (!N.noir) N.A.interface(); for (const f of N.dessins) { ctx.save(); f(ctx); ctx.restore(); }
    if (N.dessinerBulle) N.dessinerBulle(); msg.dessiner(ctx);
    if (N.passable && !N.dialogue && N.bandes > 0.5 && N.temps - (N.tFilm || 0) > 1) UI.passer(ctx, W - 250, H - 40, 0.7, '#ead8b6');
    if (N.aide > 0 && REG.aide && !menu.ouvert && !N.dialogue) { const Ls = TOUCHES().slice(0, 9), pl = 37, w = 610, hh = 92 + Ls.length * pl, x = W - w - 24, y = 108; ctx.globalAlpha = Math.min(1, N.aide * 2); ctx.drawImage(UI.IMG['fond parchemin'], x, y, w, hh); Ls.forEach((l, i) => { const yy = y + 62 + i * pl; UI.touches(ctx, l.touches, x + 56, yy, 33); UI.texte(ctx, l.action, x + 232, yy + 10, { taille: 23, align: 'left' }); }); ctx.globalAlpha = 1; }
    if (N.voile > 0.002) { ctx.fillStyle = `rgba(${N.voileCouleur},${N.voile})`; ctx.fillRect(0, 0, W, H); }
    for (const f of N.dessinsDevant || []) { ctx.save(); f(ctx); ctx.restore(); }
    menu.dessiner(ctx); ctx.restore();
  }
  const B = (N.B = J2D.boucle(maj, dessiner)); B.pause = (dt) => { msg.maj(0); menu.maj(dt, E); };
  /* Le navigateur coupe le son tant qu'on n'a pas touché la page (fichier ouvert en double-clic) : sans ce clic, tout le début était muet */
  async function ouvrirLeSon() {
    if (window.TEST44) return; son.init(); if (!son.ac) return; if (son.ac.state !== 'running') { son.ac.resume().catch(() => {}); await new Promise(r => setTimeout(r, 220)); }
    if (son.ac.state !== 'running') { zone.innerHTML = '<div class="c porte"><span class="astres"></span><p>Clique pour entrer dans le monde des souvenirs</p></div>'; zone.style.cursor = 'pointer'; for (const n of ['lune', 'soleil']) { const im = N.IMG['medaillon ' + n], c = document.createElement('canvas'); c.width = im.width / 2; c.height = im.height / 2; c.className = n; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); zone.querySelector('.astres').append(c); } await new Promise(ok => { const f = () => { for (const e of ['pointerdown', 'keydown']) removeEventListener(e, f, true); ok(); }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, f, true); }); await Promise.race([son.ac.resume().catch(() => {}), new Promise(r => setTimeout(r, 400))]); }
    son.preparerEchantillons(); preparerVoix(); await new Promise(r => setTimeout(r, 250));
  }
  charger().then(ouvrirLeSon).then(() => {
    menu = N.menu = UI.menuPause({ son, touches: TOUCHES, reglages: REG, appliquer: appliquerReglages, recommencer: () => { if (N.oublier) N.oublier(); location.reload(); }, ferme: () => { B.enPause = false; son.pausePistes(false); if (son.ac) son.ac.resume(); if (N.sourisVoulue) N.prendreSouris(); } });
    appliquerReglages(); zone.remove(); N.demarrer(new URLSearchParams(location.search).get('scene') || ''); if (!window.TEST44) B.lancer(); window.jeuPret = true;
  }).catch(err => { if (zone) zone.textContent = 'Erreur de chargement : ' + err.message; window.jeuErreur = String(err && err.stack || err); console.error(err); });

  // ------------------------------------------------------------ accès pour les tests automatiques
  window.jeu = { N, pas(n) { for (let i = 0; i < (n || 1); i++) B.pas(); }, dessiner, presse: E.presse, relache: E.relache, passe() { N.passe = true; }, image(q) { dessiner(); const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.drawImage(monde, 0, 0, 1280, 720); g.drawImage(toile, 0, 0, 1280, 720); return c.toDataURL('image/jpeg', q || 0.88); },
    get etat() { const D = N.dialogue; return Object.assign({ temps: +N.temps.toFixed(2), chapitre: N.etat.chapitre, dialogue: D && D.nom, ligne: D && D.ligne && [D.ligne.qui, D.ligne.texte], voile: +N.voile.toFixed(2), fin: !!N.fin, menu: menu && menu.ouvert, musique: N.piste, passable: N.passable, fils: fils.map(f => f.nom) }, N.A.etatTest()); } };
})();
