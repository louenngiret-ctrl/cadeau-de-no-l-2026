/* =====================================================================
   NIVEAU 3.6 · le récit de la première partie
   Arrivée dans le couloir, découverte de la prairie, éveil de la stèle, apparition et dialogue de la déesse,
   ouverture de la porte, passage de la 2D à la 3D. La suite est dans refuge.js (N.commencerRefuge).
   ===================================================================== */
'use strict';
N35.creations.push(function () {
  const N = N35, { C, R, E, son, IMG, ctx, doux, tresDoux, sortie, D, PR, etat } = N, { W, H, cl, lerp } = J2D, PP = C.prairie, h = PR.h, m = h.m, cam = PR.cam, SOL = PP.sol, VS = R.sons, sin = Math.sin;
  // ------------------------------------------------------------ sauvegarde
  const CLE = 'cadeau-noel-3.6'; N.sauver = (ch) => { etat.chapitre = ch; try { localStorage.setItem(CLE, JSON.stringify({ t: Date.now(), etat })); } catch (e) { /* stockage indisponible */ } }; N.oublier = () => { try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } }; const lire = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  // ------------------------------------------------------------ ambiances : torches, ruisseau, nuit
  const AMB = (N.AMB = {}); for (const n in C.ambiances) AMB[n] = son.piste('sons/' + C.ambiances[n], { boucle: true });   // qui joue quand : sons.js
  // ------------------------------------------------------------ les plans de la rencontre
  const XD = PP.deesse, cadre = (x, yc, z, d) => { PR.cadre = { x, z, y: yc === null ? SOL - 34 : SOL - yc + 340 / z, d: d === undefined ? 1.5 : d }; };
  const PLANS = {
    deux: () => cadre((h.x + XD) / 2 + 20, null, 0.98, 1.6), face: () => cadre((h.x + XD) / 2 + 60, null, 1.02, 1.8), profil: () => cadre((h.x + XD) / 2 + 40, null, 1.06, 2.0), analyse: () => { cadre((h.x + XD) / 2, null, 1.04, 1.4); analyser(); }, severe: () => cadre(XD - 120, 470, 1.30, 1.3),
    roro: () => cadre(h.x + 110, 250, 1.56, 1.2), proche: () => cadre(XD - 130, 520, 1.36, 1.8), emue: () => cadre(XD - 90, 540, 1.52, 2.4), regret: () => cadre(XD - 60, 520, 1.40, 2.6), raconte: () => cadre(XD - 40, 450, 1.16, 2.2), medaillon: () => cadre(XD + 30, 460, 1.24, 2.0),
    effacement: () => { cadre(XD - 40, null, 0.86, 1.5); D.fouleC = 1; }, effacement2: () => { cadre(XD - 30, null, 0.82, 4); D.fouleC = 0; son.jouer('magie', 0.4); N.bruit('esprit', 0.3, 0.7); }, montre: () => cadre(XD + 120, null, 0.98, 2.0), douce: () => cadre(XD - 40, 470, 1.24, 2.4), salut: () => cadre((h.x + XD) / 2 + 60, null, 1.08, 1.8), faiblit: () => cadre(XD - 40, 420, 1.12, 2.4), benit: () => cadre((h.x + XD) / 2, null, 0.98, 2.6), repos: () => { cadre(XD - 30, 540, 1.34, 4.5); D.geste('dernier'); },
    miroir: () => { cadre(h.x + 170, 280, 1.50, 1.2); if (!PR.miroir) montrerMiroir(); },
  };
  const plan = (n) => { if (PLANS[n]) PLANS[n](); };
  // la projection lit Roromanus : une nappe de lumière la traverse, deux fois
  let scan = null; function analyser() { scan = { t: 0, d: 2.6 }; N.bruit('onde', 0.35, 1.3); son.jouer('eclat', 0.4); }
  const quad = (a, b, k, t) => { ctx.setTransform(1, 0, 0, 1, 0, 0); void a; void b; void k; void t; };
  function montrerMiroir() { PR.miroir = { t: 0, k: 1 }; h.libreClip = true; PR.clip('tend', {}, 0.35); N.bruit('clochettes', 0.4); son.jouer('tresor', 0.5); }
  PR.dessusHeroine = () => {
    const z = cam.z; if (scan) { const u = scan.t / scan.d, v = u < 0.5 ? u * 2 : 2 - u * 2, x = PR.X(h.x, 1), yb = PR.Y(h.y, 1), hh = 340 * z, y = yb - hh * doux(v), a = Math.min(1, sin(Math.PI * u) * 2.4), T0 = D.ecran ? D.ecran.orbe : [x + 500, y]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createLinearGradient(T0[0], 0, x, 0); q.addColorStop(0, `rgba(255,214,130,${0.42 * a})`); q.addColorStop(1, `rgba(255,200,110,${0.12 * a})`); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(T0[0], T0[1]); ctx.lineTo(x - 80 * z, y - 5 * z); ctx.lineTo(x - 80 * z, y + 5 * z); ctx.closePath(); ctx.fill(); const g = ctx.createLinearGradient(0, y - 46 * z, 0, y + 46 * z); g.addColorStop(0, 'rgba(255,206,120,0)'); g.addColorStop(0.5, `rgba(255,238,196,${0.60 * a})`); g.addColorStop(1, 'rgba(255,206,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 92 * z, 46 * z, 0, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(255,222,150,${0.85 * a})`; ctx.lineWidth = 2.4 * z; ctx.beginPath(); ctx.ellipse(x, y, 88 * z, 15 * z, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1; ctx.globalAlpha = 0.5 * a; for (let i = 0; i < 9; i++) { const yy = y + (v > 0 ? 1 : -1) * i * 13 * z; if (yy > yb || yy < yb - hh) continue; ctx.globalAlpha = 0.5 * a * (1 - i / 9); ctx.beginPath(); ctx.ellipse(x, yy, 80 * z, 12 * z, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
    const M = PR.miroir; if (M) { const p = m.pointEcran('main D', [0, 0]), im = IMG['miroir du soleil']; if (p) { const a = cl(Math.min(M.t / 0.5, M.k), 0, 1), s = 128 * z * (0.7 + 0.3 * sortie(M.t / 0.6)), x = p[0] + 26 * z, y = p[1] - 52 * z + 3 * sin(cam.t * 1.6) * z; PR.lueur('or', x, y, 190 * z, 0.55 * a * (0.9 + 0.1 * sin(cam.t * 3))); ctx.save(); ctx.setTransform(1, 0, 0, 1, x, y); ctx.rotate(0.05 * sin(cam.t * 1.1)); ctx.globalAlpha = a; ctx.drawImage(im, -s / 2, -s / 2 * im.height / im.width, s, s * im.height / im.width); ctx.restore(); if (D.ecran && D.visible) { const [ox, oy] = D.ecran.orbe; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) { ctx.strokeStyle = `rgba(255,${i ? 246 : 206},${i ? 214 : 120},${(i ? 0.5 : 0.22) * a * (0.8 + 0.2 * sin(cam.t * 7))})`; ctx.lineWidth = (i ? 3 : 14) * z; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ox, oy); ctx.stroke(); } ctx.restore(); PR.lueur('blanc', x, y, 60 * z, 0.5 * a); } } }
  };
  // ------------------------------------------------------------ 1 et 2 : le couloir, la prairie
  const crans = [];
  function* arrivee() {
    PR.cine(); PR.mode = 'cine'; N.bandesC = 1; h.x = 200; h.regard = 1; m.tourner('profil', 1); PR.poserCam(880, 1.24, SOL - 30); PR.cadre = { x: 880, z: 1.16, d: 2.4 }; N.airs(true); N.musique('couloir', VS.couloir, 3); N.voileC = 0; N.voileV = 0.5; yield 1.0; yield* PR.aller(PP.depart, 200); N.rouleau = UI.rouleau('Niveau ' + C.titre.numero, C.titre.nom, { son }); yield () => !N.rouleau; PR.jouer(); N.aide = 9; N.sauver('couloir');
    yield () => h.x > 3560; N.arreterFils('jeu2d'); PR.mode = 'scene'; N.bandesC = 1; N.hudC = 0; N.musique('clairiere', VS.clairiere, 4); h.auto = { x: 4330, v: 250 }; yield () => h.x > 3900; PR.cadre = { x: 4760, z: 0.80, y: SOL - 26, d: 2.2, dz: 2.6 }; yield () => !h.auto; m.expression('joie'); yield 1.4; yield* N.penser(C.pensees.couloir, 'joie'); m.expression('neutre'); yield 0.3; PR.jouer(); N.sauver('prairie'); yield* suite();
  }
  // ------------------------------------------------------------ 3 : la stèle s'éveille
  function* suite() { yield () => h.x > PP.stele - 560 && h.auSol; yield () => !N.pense.active && PR.mode === 'jeu'; yield* eveil(); }
  function* eveil() {
    PR.scene = true; N.arreterFils('jeu2d'); PR.cine(); h.assise = 0; h.libreClip = false; N.musique('deesse', 0.001, 2.5); PR.placeLapin = (l) => PP.stele - 420 - 96 * l.i; h.auto = { x: PP.stele - 200, v: 190 }; PR.cadre = { x: PP.stele + 90, z: 1.22, y: SOL - 60, d: 2.2 }; yield () => !h.auto; h.regard = 1; m.tourner('profil', 1); yield 0.4;
    PR.cadre = { x: PP.stele + 20, z: 1.62, y: SOL - 330 + 340 / 1.62, d: 2.0 }; N.volume(VS.deesse, 4); let k = -1; const e0 = PR.eveil; for (let u = 0; u < 1; u += N.dt / 3.4) { PR.eveil = lerp(e0, 1, u); const i = Math.floor(u * 9); if (i !== k) { k = i; N.bruit('clochette seule', 0.30, 0.7 + i * 0.09); } if (u > 0.72 && !PR.lent) { PR.lent = true; N.bruit('magie', 0.6, 0.8); } yield 0; } PR.eveil = 1; PR.flash = 1; N.secouer2D(0.45); N.bruit('onde', 0.7, 0.7); son.jouer('eclat'); PR.gerbe(PP.stele + 48, SOL - 356, 'or', 34, 260);
    PR.cadre = { x: PP.stele + 60, z: 1.20, y: SOL - 60, d: 1.4 }; h.libreClip = true; m.expression('surprise'); PR.clip('surprise', {}, 0.1); yield 0.9; yield* N.penser(C.pensees.stele, 'surprise'); h.libreClip = false; PR.clip('repos', {}, 0.3);
    yield* apparition();
    yield* dialogue();
  }
  /** Son entrée, la seule fois où on la voit de face : la prairie retient son souffle, la lumière s'amasse, éclate, et elle est là, immense */
  const vers = (o, k, c, d, f) => N.lancer((function* () { const a = o[k]; for (let u = 0; u < 1; u += N.dt / d) { o[k] = lerp(a, c, (f || tresDoux)(u)); yield 0; } o[k] = c; })(), 'effet');
  PR.sombre = 0; function* apparition() {
    const A = (PR.astre = { x: XD, y: SOL - 400, r: 0, k: 0 }); D.x = XD; D.visible = false; cadre(XD - 210, null, 0.92, 2.8); vers(PR, 'sombre', 1, 2.4); N.volume(VS.deesse * 0.35, 2.0); N.bruit('esprit', 0.5, 0.6, { echo: 0.9 }); N.bruit('deesse souffle', 0.6, 1, { echo: 0.6 }); PR.regardLapins = XD;
    // la lentille vise, puis toutes les lueurs de la prairie s'envolent vers le même point
    vers(A, 'k', 1, 1.0, doux); vers(A, 'r', 46, 2.7, (u) => u * u); let t0 = N.temps, der = 0; yield () => { const u = (N.temps - t0) / 2.8; for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, d = 500 + Math.random() * 900, x = A.x + Math.cos(a) * d, y = Math.min(SOL - 30, A.y + sin(a) * d * 0.6); PR.gerbe(x, y, Math.random() < 0.7 ? 'or' : 'blanc', 1, 30); const e = PR.dernier(); e.vers = [A.x, A.y]; e.k = 1.2 + 2.2 * u; e.d = 1.7; e.t = 0; } if (u * 7 > der) { der++; N.bruit('clochette seule', 0.22 + 0.05 * der, 0.55 + 0.10 * der, { echo: 0.7 }); } PR.rafale = -0.55 * doux(u); return u >= 1; };
    // silence : l'astre se referme sur lui-même
    N.volume(0.001, 0.25); vers(A, 'r', 7, 0.42); h.libreClip = true; m.expression('surprise'); PR.clip('recule peur', {}, 0.15); yield 0.62;
    // il éclate
    PR.astre = null; PR.disperser(A.x, A.y, 620); D.deFace = true; D.visible = true; D.vue = D.vueA = 'face'; D.sens = D.sensA = 1; D.pli = 1; D.ech = D.echC = 0.90; D.haut = D.hautC = 40; D.presence = 0; D.presenceC = 1; D.geste('gloire'); for (const k in D.but) if (k in D.pose) D.pose[k] = (D.but[k] || 0) * 0.3; D.pose.tete = 14; D.pose.teteY = 16; D.apparaitre(1.25); D.choc = 0.001; PR.eclair = 1; PR.rafale = 1; vers(PR, 'rafale', 0, 2.6, doux); N.secouer2D(0.9); N.bruit('onde', 1, 0.55, { echo: 0.8 }); N.bruit('onde', 0.7, 0.9, { echo: 0.6, retard: 0.10 }); N.bruit('magie', 0.8, 0.6, { echo: 0.7 }); N.bruit('deesse eclat', 0.9, 1, { echo: 0.6 }); N.volume(VS.deesse * 1.25, 1.2); PR.gerbe(XD, SOL - 420, 'or', 50, 760); PR.gerbe(XD, SOL - 420, 'blanc', 40, 1050); PR.gerbe(XD, SOL - 60, 'chaud', 40, 620);
    cadre(XD - 150, null, 0.80, 0.9); PR.clip('protege', {}, 0.08); h.auto = null; for (const l of PR.lapins) if (l.etat === 'suit') l.saut = { t: 0, d: -1, v: -260, n: 1, dur: 0.4 }; yield 1.5; D.parasite = 0.6; N.bruit('carillon lent', 0.5, 0.7, { echo: 0.8 }); D.choc = 0.001; N.secouer2D(0.35);
    // elle ouvre les bras ; on monte lentement vers son visage
    cadre(XD - 40, 700, 1.24, 3.4); yield 1.6; h.libreClip = false; PR.clip('repos', {}, 0.5); m.expression('surprise'); D.choc = 0.001; N.bruit('onde', 0.4, 0.8, { echo: 0.9 }); yield 1.9;
    // elle descend à sa hauteur, se tourne vers elle, et la nuit se rouvre
    cadre((h.x + XD) / 2 + 60, null, 0.98, 2.6); D.echV = 1.3; D.echC = 0.62; D.hautC = 0; D.presenceC = 0.10; vers(PR, 'sombre', 0.34, 2.4); N.volume(VS.deesse * 0.8, 2.5); N.bruit('esprit', 0.4, 0.9, { echo: 0.8 }); D.deFace = false; D.geste('repos', { vue: false }); yield 1.3; N.bruit('clochettes', 0.4, 0.8, { echo: 0.7 }); D.tourner('profil', -1); D.traine = 0.8; yield 1.4; D.geste('face'); m.expression('neutre'); yield 0.4;
  }
  // l'éclair blanc de l'apparition
  N.modules.push({ maj(dt) { if (PR.eclair > 0) PR.eclair = Math.max(0, PR.eclair - dt * 1.5); }, interface(g) { if (PR.eclair > 0) { g.fillStyle = `rgba(255,248,226,${Math.min(1, PR.eclair * 1.25)})`; g.fillRect(0, 0, W, H); } } });
  // ------------------------------------------------------------ 4 : le dialogue
  function* dialogue() {
    yield* N.parler('rencontre', { plan }); D.geste('analyse'); PLANS.analyse(); yield 2.7; D.geste('repos'); yield 0.5; D.geste('proche'); yield* N.parler('nom', { plan }); yield 1.7;
    yield* N.parler('mission', { plan }); yield 0.9; D.geste('raconte'); yield* N.parler('medaillon', { plan }); D.fouleC = 0; D.geste('regret'); PLANS.regret(); yield 1.5;
    yield* N.parler('quete', { plan }); D.geste('regret'); yield 1.1; yield* N.parler('soeur', { plan }); D.geste('proche'); cadre((h.x + XD) / 2 + 30, null, 1.10, 1.8); yield 1.9;
    yield* N.parler('promesse', { plan, reste: 0.3 }); if (PR.miroir) for (let u = 0; u < 1; u += N.dt / 0.5) { PR.miroir.k = 1 - u; yield 0; } PR.miroir = null; h.libreClip = false; PR.clip('repos', {}, 0.3);
    yield* N.parler('adieu', { plan }); D.pose.pluie = 1; for (let i = 0; i < 40; i++) PR.gerbe(h.x + (Math.random() - 0.5) * 200, SOL - 420 - Math.random() * 120, 'or', 1, 40); N.bruit('clochettes', 0.3); yield 2.2; yield* N.parler('repos', { plan }); yield 1.0;
    // elle s'efface ; ses derniers grains de lumière filent vers la porte
    cadre(XD - 20, null, 0.96, 3); vers(PR, 'sombre', 0, 4); D.presenceC = 0; D.disparaitre(3.6); N.bruit('esprit', 0.5, 0.7); N.bruit('carillon descend', 0.4, 0.8); m.expression('tristesse'); yield 2.4; for (let i = 0; i < 26; i++) { const e = { x: XD + (Math.random() - 0.5) * 160, y: SOL - 200 - Math.random() * 520 }; PR.gerbe(e.x, e.y, 'or', 1, 60); } yield 2.2; yield* ouverture();
  }
  // ------------------------------------------------------------ 5 : la porte s'éveille à son tour
  function* ouverture() {
    N.musique('clairiere', 0.001, 2.5); PR.cadre = { x: PP.porte - 330, z: 0.92, y: SOL - 20, d: 2.6 }; yield 2.4; N.volume(VS.clairiere * 0.8, 3); N.bruit('serrure', 0.8); yield 0.5; N.bruit('grande porte ouvre', 0.7, 0.9); N.secouer2D(0.25); for (let u = 0; u < 1; u += N.dt / 2.4) { PR.porteLum = doux(u * 1.4); PR.porte = 0.16 * tresDoux(u); yield 0; } PR.porteLum = 1; PR.ouverte = true; for (const [x, y] of [[-150, 120], [120, 260], [0, 420]]) PR.gerbe(PP.porte + x, SOL - y, 'or', 10, 120); yield 0.9;
    m.expression('sourire'); PR.eveil = 1; yield 0.6; PR.scene = true; PR.regardLapins = null; PR.jouer(); N.sauver('porte');
  }
  // ------------------------------------------------------------ elle entre : la 2D s'enfonce dans la lumière, la 3D en sort
  let entre = false; N.entrerRefuge = () => { if (entre) return; entre = true; N.lancer((function* () {
    PR.cine(); PR.mode = 'cine'; for (const l of PR.lapins) if (l.etat === 'suit') { l.etat = 'assis'; } PR.regardLapins = PP.porte; h.auto = { x: PP.porte, v: 230 }; yield () => !h.auto; PR.cadre = { x: PP.porte, z: 1.16, y: SOL - 70, d: 1.8 }; h.libreClip = true; h.dos = 0; m.tourner('dos', 1); PR.clip('repos', {}, 0.2); yield 0.5; N.bruit('grande porte ouvre', 1, 0.8); N.bruit('bois grince', 0.5); for (let u = 0; u < 1; u += N.dt / 1.9) { PR.porte = lerp(0.16, 1, tresDoux(u)); yield 0; } PR.porte = 1; yield 0.35;
    // elle avance dans la profondeur : elle rapetisse un peu, la caméra la suit jusque dans l'embrasure
    PR.clip('marche', {}, 0.2); m.parametres({ vitesse: 170 / h.ech }); PR.cadre = { x: PP.porte, z: 2.35, y: SOL - 300 + 340 / 2.35, d: 3.0, dz: 3.4 }; N.musique(null, 0, 3); N.airs(false); N.voileCouleur = '255,232,190'; for (let u = 0; u < 1; u += N.dt / 3.0) { h.prof = 1.5 * u; h.alpha = 1 - doux((u - 0.72) / 0.28) * 0.9; if (u > 0.42) { N.voileC = 1; N.voileV = 0.62; } if (Math.floor(u * 6) !== Math.floor((u - N.dt / 3) * 6)) N.bruit('pas pierre', 0.3 * (1 - u)); yield 0; } yield () => N.voile > 0.99; yield 0.2; N.bandesC = 0; etat.partie = 2; if (N.commencerRefuge) yield* N.commencerRefuge(false); else N.fin = { t: 0 };
  })(), 'entree'); };
  N.vers3D = () => { N.vue = '3d'; N.touches = N.touches3d || N.touches; };
  // ------------------------------------------------------------ reprise et départ
  function placer(x) { h.x = x; h.y = PR.solY(x); PR.jouer(); PR.poserCam(x + 120, 0.93); N.airs(true); N.voileCouleur = '0,0,0'; N.voileC = 0; N.voileV = 1; }
  const aller = { couloir: function* () { yield* arrivee(); }, prairie: function* () { placer(4400); N.zoneMusique(true); yield* suite(); }, village: function* () { placer(8000); N.zoneMusique(true); yield* suite(); }, kiosque: function* () { placer(14900); N.zoneMusique(true); yield* suite(); }, apparition: function* () { h.x = PP.stele - 200; PR.cine(); PR.scene = true; PR.eveil = 1; N.voileC = 0; N.musique('deesse', VS.deesse, 1); PR.poserCam(PP.stele + 60, 1.2, SOL - 60); yield 0.5; yield* apparition(); yield* dialogue(); }, stele: function* () { placer(PP.stele - 900); N.zoneMusique(true); yield* suite(); }, dialogue: function* () { h.x = PP.stele - 280; PR.cine(); PR.scene = true; PR.eveil = 1; N.voileC = 0; N.musique('deesse', VS.deesse, 1); D.x = XD; D.vue = D.vueA = 'profil'; D.sens = D.sensA = -1; D.apparaitre(0.2); PR.sombre = 0.34; D.presenceC = 0.10; PLANS.deux(); PR.poserCam(PR.cadre.x, PR.cadre.z, PR.cadre.y); yield 0.6; yield* dialogue(); }, porte: function* () { placer(PP.porte - 900); PR.scene = PR.ouverte = true; PR.eveil = 1; PR.porteLum = 1; PR.porte = 0.16; N.zoneMusique(true); yield 0.1; } };
  N.demarrer = (sc) => {
    PR.poserCam(880, 1.24, SOL - 30); N.voile = 1; N.voileCouleur = '255,236,196'; if (sc !== 'debut') { if (aller[sc]) { N.lancer(aller[sc](), 'recit'); return; } if (N.commencerRefuge) { etat.partie = 2; N.lancer(N.commencerRefuge(sc), 'recit'); return; } }
    const S = lire(); if (S && S.etat && S.etat.chapitre !== 'couloir' && Date.now() - S.t < 864e5 * 3) { N.lancer((function* () { N.voileC = 0.55; N.voileV = 1; N.bandesC = 1; PR.cadre = { x: 1000, z: 1.1 }; yield 0.7; const r = yield* N.demander(C.messages.reprendre.map((t, i) => [t, i ? 'neuf' : 'suite'])); N.voileC = 1; N.voileV = 1.6; yield () => N.voile > 0.98; N.bandesC = 0; if (r === 'neuf') { N.oublier(); PR.cadre = null; PR.poserCam(880, 1.24, SOL - 30); yield* arrivee(); return; } Object.assign(etat, S.etat); if (etat.partie === 2 && N.commencerRefuge) { yield* N.commencerRefuge('reprise'); return; } yield* (aller[etat.chapitre] || aller.prairie)(); })(), 'recit'); return; }
    N.lancer(arrivee(), 'recit');
  };
  N.modules.push({ maj(dt) { if (scan) { scan.t += dt; if (scan.t > scan.d) scan = null; } if (PR.miroir) PR.miroir.t += dt; } });
});
