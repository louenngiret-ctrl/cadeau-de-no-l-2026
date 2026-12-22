/* =====================================================================
   NIVEAU 2.5 · la vue de côté : le long couloir du début et la sortie
   Même système, mêmes textures et mêmes sensations que les niveaux 2.2 et 2.3
   (pixels du monde, sol à y = 1000, caméra J2D, lumières J2D).
   Raccord avec la 3D : 1 pixel = 5,25 mm ; l'arche (x = 5880) est à x = -20 m.
   ===================================================================== */
'use strict';
N25.creerCouloir = function () {
  const N = N25, { C, R, E, son, IMG, doux, sortie } = N, { W, H, cl, lerp } = J2D, SOL = 1000, BAS = 1080, HH = 250, LH = 40;
  const D = (N.D2 = { scene: 'couloir', vue: null, chatA: 0 }), CO = C.couloir, SO = C.sortie, PX = (D.PX = 0.00525), cam = J2D.camera(), lum = J2D.lumieres(), part = J2D.particules();
  D.versX = (x) => -20 + (x - CO.arche) * PX;   // pixels → mètres (couloir)
  let g = N.ctx; const tampon = document.createElement('canvas'); tampon.width = W; tampon.height = H; const gT = tampon.getContext('2d');
  const borne = () => (D.scene === 'couloir' ? { x0: 0, x1: CO.longueur } : { x0: 0, x1: SO.longueur }), dec = () => (D.scene === 'couloir' ? CO.decor : decorSortie);
  const decorSortie = [
    { img: 'torche', plan: 'mur', x: 330, y: 505, e: 0.8, flamme: true }, { img: 'pilier clair', plan: 'mur', x: 860, bas: 935, e: 1.24 }, { img: 'torche', plan: 'mur', x: 1390, y: 505, e: 0.8, flamme: true },
    { img: 'pilier clair', plan: 'mur', x: 1920, bas: 935, e: 1.24 }, { img: 'torche', plan: 'mur', x: 2330, y: 505, e: 0.8, flamme: true }, { img: 'bougies trio', plan: 'sol', x: 2160, e: 0.6, flamme: true } ];
  for (const d of [...CO.decor, ...decorSortie]) d.graine = Math.random() * 10;
  // ------------------------------------------------------------ personnages
  const mh = N.MOD.Portrait.creer({ vue: 'profil', regard: 1 }), h = (D.h = { m: mh, ech: 320 / mh.m.hauteur, x: CO.depart, y: SOL, vx: 0, vy: 0, auSol: true, regard: 1, clip: '', coyote: 0, tampon: 0, repos: 0, libre: false, auto: null, pas: 0, a: 1 });
  const mv = N.MOD.Violetta.creer({ vue: 'profil', regard: -1 }); mv.tient = true; mv.armeG = 330; mv.vie = 0; const v = (D.v = { m: mv, ech: 371 / mv.m.hauteur, x: CO.arche + 330, vx: 0, regard: -1, visible: false, clip: '', p: {}, auto: null, pas: 0 });
  const mc = N.MOD['Chat fantôme'].creer({ vue: 'profil', regard: 1 }); mc.vie = 0; const chat = (D.chat = { m: mc, ech: 150 / mc.m.hauteur, x: CO.chat, y: SOL - 6, vx: 0, a: 0, ac: 0, clip: '' });
  const clip = (o, n, p, f) => { if (o.clip !== n || p) { o.m.jouer(n, p || {}, f === undefined ? 0.18 : f); o.clip = n; } }; D.clip = clip;
  clip(h, 'repos'); clip(v, 'a repos', { haut: true }, 0); clip(chat, 'chat repos', {}, 0);
  /** Place la scène ('couloir' ou 'sortie') et l'héroïne */
  D.aller = (scene, x) => { D.scene = scene; h.x = x === undefined ? (scene === 'couloir' ? CO.depart : SO.depart) : x; h.y = SOL; h.vx = h.vy = 0; h.auto = null; h.regard = 1; h.a = 1; mh.tourner('profil', 1); clip(h, 'repos', {}, 0); D.vue = null; cam.cadrer(h.x + 170, BAS, 1, borne()); };
  D.marcher = (o, x, vit, fin) => { o.auto = { x, vit: vit || 300, fin }; };
  /** Marche et attend l'arrivée (dans un fil) */
  D.allerA = function* (o, x, vit) { o.auto = { x, vit: vit || 300 }; yield () => !o.auto; };
  // ------------------------------------------------------------ mise à jour
  const G0 = 2 * 310 / (0.36 * 0.36), V0 = 2 * 310 / 0.36;
  function majHeros(dt) {
    let s = 0, vm = R.marche; const libre = h.libre && !N.dialogue && !N.pense.active && !N.rouleau; if (h.auto) { const d = h.auto.x - h.x; if (Math.abs(d) < 8) { const f = h.auto.fin; h.auto = null; h.vx = 0; if (f) f(); } else { s = Math.sign(d); vm = h.auto.vit; } } else if (libre) { s = (E.tenu('droite') ? 1 : 0) - (E.tenu('gauche') ? 1 : 0); if (E.tenu('courir')) vm = R.course; }
    if (s) { h.vx += Math.sign(s * vm - h.vx) * Math.min(Math.abs(s * vm - h.vx), (h.auSol ? 3400 : 1900) * dt); h.regard = s; } else h.vx -= Math.sign(h.vx) * Math.min(Math.abs(h.vx), (h.auSol ? 3600 : 500) * dt);
    if (h.auSol) h.coyote = 0.1; else h.coyote -= dt; if (libre && E.appuye('saut')) h.tampon = 0.12; else h.tampon -= dt;
    if (h.tampon > 0 && h.coyote > 0) { h.vy = -V0; h.auSol = false; h.coyote = h.tampon = 0; clip(h, 'saut', { etat: 'elan' }, 0.03); h.es = 'elan'; part.emettre('poussiere', h.x, SOL - 6, 6, { vitesse: 120, dispersion: 2.4, vie: 0.5, gravite: -40, couleur: '#9c8f7c' }); }
    if (E.lache('saut') && h.vy < -300) h.vy *= 0.45; const etait = h.auSol, b = borne(), mx = D.butee === undefined ? b.x1 - 50 : D.butee; h.x = cl(h.x + h.vx * dt, 440 * (D.scene === 'couloir') + 60, h.auto ? 1e9 : mx); if (!h.auto && h.x >= mx && h.vx > 0) h.vx = 0;
    h.vy = Math.min(2400, h.vy + G0 * (h.vy > 0 ? 1.6 : 1) * dt); h.y += h.vy * dt; h.auSol = false; if (h.vy >= 0 && h.y >= SOL) { h.y = SOL; h.vy = 0; h.auSol = true; }
    if (!etait && h.auSol) { son.jouer('atterrit'); part.emettre('poussiere', h.x, SOL - 4, 8, { vitesse: 160, dispersion: 3, vie: 0.45, gravite: -30, couleur: '#8f8372' }); }
    if (!h.scene || h.auto) {
      if (Math.abs(h.vx) > 25 || s) mh.tourner('profil', h.regard); if (!h.auSol) { const e = h.vy < 0 ? 'monte' : 'descend'; if (h.es !== e || h.clip !== 'saut') { clip(h, 'saut', { etat: e }, 0.1); h.es = e; } h.repos = 0; }
      else if (!etait) { clip(h, 'saut', { etat: 'atterrit' }, 0.02); h.es = 'atterrit'; h.att = 0.14; } else if (h.att > 0) h.att -= dt;
      else if (Math.abs(h.vx) > 25) { const n = Math.abs(h.vx) > R.marche + 40 ? 'course' : 'marche'; clip(h, n); mh.parametres({ vitesse: Math.abs(h.vx) / h.ech }); h.repos = 0; h.pas += Math.abs(h.vx) * dt; if (h.pas > (n === 'course' ? 170 : 120)) { h.pas = 0; son.jouer('pas'); } }
      else { h.repos += dt; if (h.clip !== 'repos') clip(h, 'repos', null, 0.2); if (h.repos > 3 && libre) mh.tourner('face'); }
    }
    mh.maj(dt);
  }
  function majVioletta(dt) {
    if (!v.visible) return; let s = 0; if (v.auto) { const d = v.auto.x - v.x; if (Math.abs(d) < 7) { const f = v.auto.fin; v.auto = null; if (f) f(); } else s = Math.sign(d); }
    const vm = v.auto ? v.auto.vit : 0; v.vx += (s * vm - v.vx) * cl(dt * 7, 0, 1); v.x += v.vx * dt; if (s) { v.regard = s; mv.tourner('profil', s); clip(v, 'a marche', v.clip === 'a marche' ? null : { haut: true }, 0.25); mv.parametres({ haut: true, vitesse: Math.abs(v.vx) / v.ech }); v.pas += Math.abs(v.vx) * dt; if (v.pas > 128) { v.pas = 0; N.bruit('maille', 0.55); } } else if (v.clip === 'a marche') clip(v, 'a repos', { haut: true }, 0.3);
    mv.maj(dt); CLIPS25.apres(mv);
  }
  function majChat(dt) {
    chat.a += Math.sign(chat.ac - chat.a) * Math.min(Math.abs(chat.ac - chat.a), dt * (chat.va || 0.9)); if (chat.a <= 0.01 && !chat.ac) return; chat.x += chat.vx * dt; mc.maj(dt);
    if (Math.random() < dt * 26) lueurs.push({ x: chat.x - Math.random() * 90, y: chat.y - 20 - Math.random() * 90, vx: chat.vx * 0.12, vy: -14 - Math.random() * 26, t: 0, vie: 0.7 + Math.random() * 0.8, r: 3 + Math.random() * 6 });
  }
  let lueurs = [];
  D.maj = (dt) => {
    majHeros(dt); majVioletta(dt); majChat(dt); part.maj(dt); for (const l of lueurs) { l.t += dt; l.x += l.vx * dt; l.y += l.vy * dt; } lueurs = lueurs.filter(l => l.t < l.vie); const b = borne(); D.t = (D.t || 0) + dt;
    if (D.vue) cam.suivre(dt, D.vue.cx, D.vue.bas === undefined ? BAS : D.vue.bas, D.vue.zoom || 1, D.vue.libre ? { x0: -1e5, x1: 1e5 } : b, D.vue.duree || 0.6, D.vue.duree || 0.6); else cam.suivre(dt, h.x + h.regard * 170, BAS, 1, b, 0.38, 0.5);
    if (Math.random() < dt * 1.2) { const L = dec().filter(d => d.flamme && d.plan === 'mur' && Math.abs(d.x - h.x) < 700); if (L.length) son.jouer('crepite', 0.13); }
  };
  // ------------------------------------------------------------ dessin
  const LV = () => W / cam.z, HV = () => H / cam.z, vis = (a, b) => b >= cam.x - 80 && a <= cam.x + LV() + 80, zoomer = () => g.setTransform(cam.z, 0, 0, cam.z, 0, 0), MOTIFS = {}, MAT = new DOMMatrix(), CACHE = {};
  function motif(n, e, ox, oy, sombre) { const cle = n + e + (sombre || ''); if (!MOTIFS[cle]) { const im = IMG[n], c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * e)); c.height = Math.max(1, Math.round(im.height * e)); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, c.width, c.height); if (sombre) { q.fillStyle = sombre; q.fillRect(0, 0, c.width, c.height); } MOTIFS[cle] = N.ctx.createPattern(c, n.startsWith('sol d') ? 'repeat-x' : 'repeat'); } const p = MOTIFS[cle]; MAT.e = Math.round(cam.sx(ox || 0)); MAT.f = Math.round(cam.sy(oy || 0)); p.setTransform(MAT); return p; }
  function filtre(n, k, flou) { const cle = n + k + (flou || 0); if (CACHE[cle]) return CACHE[cle]; const im = IMG[n], c = document.createElement('canvas'); c.width = im.width + 16; c.height = im.height + 16; const q = c.getContext('2d'); q.filter = `brightness(${1 - k})` + (flou ? ` blur(${flou}px)` : ''); q.drawImage(im, 8, 8); return (CACHE[cle] = c); }
  const degV = (y0, y1, a, b) => { const q = g.createLinearGradient(0, cam.sy(y0), 0, cam.sy(y1)); q.addColorStop(0, a); q.addColorStop(1, b); return q; }, degH = (x0, x1, a, b) => { const q = g.createLinearGradient(cam.sx(x0), 0, cam.sx(x1), 0); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const halo = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  function image(n, x, y, e, o) { o = o || {}; const im = typeof n === 'string' ? IMG[n] : n, w = im.width * e, hh = im.height * e, X = cam.sx(x) - w / 2, Y = o.centre ? cam.sy(y) - hh / 2 : cam.sy(y) - hh; if (o.rot) { g.save(); g.translate(X + w / 2, Y + hh / 2); g.rotate(o.rot); g.drawImage(im, -w / 2, -hh / 2, w, hh); g.restore(); } else g.drawImage(im, X, Y, w, hh); }
  function poutres(x0, x1, P) { const py = cam.sy(P); g.fillStyle = '#120d0a'; g.fillRect(cam.sx(x0), py - 16, x1 - x0, 22); for (let x = Math.ceil(x0 / 560) * 560 + 140; x < x1; x += 560) { if (!vis(x - 200, x + 200)) continue; const X = cam.sx(x), q = g.createLinearGradient(X - 34, 0, X + 34, 0); q.addColorStop(0, '#1b130d'); q.addColorStop(0.5, '#3a2a1d'); q.addColorStop(1, '#120c08'); g.fillStyle = q; g.fillRect(X - 34, py - 60, 68, 92); g.fillStyle = '#0c0806'; g.fillRect(X - 34, py + 24, 68, 8); } }
  function pile(x, haut, bas) {   // la chaîne de pierre d'une arche vue par la tranche, son linteau et son seuil
    const I = IMG['chaine pierre'], Se = IMG.seuil; g.save(); g.beginPath(); g.rect(cam.sx(x - 170), cam.sy(haut - 8), 340, bas - haut + 10); g.clip(); for (let y = bas - I.height; y > haut - 8 - I.height; y -= I.height) g.drawImage(I, cam.sx(x) - I.width / 2, cam.sy(y), I.width, I.height);
    const q = g.createLinearGradient(cam.sx(x - 160), 0, cam.sx(x + 160), 0); q.addColorStop(0, 'rgba(0,0,0,0.42)'); q.addColorStop(0.35, 'rgba(0,0,0,0.18)'); q.addColorStop(1, 'rgba(0,0,0,0.72)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(cam.sx(x - 170), cam.sy(haut - 8), 340, bas - haut + 10); g.restore(); g.drawImage(Se, cam.sx(x) - Se.width / 2, cam.sy(SOL - 114), Se.width, Se.height);
  }
  function fond() {
    const P = D.scene === 'couloir' ? CO.plafond : SO.plafond, x1 = D.scene === 'couloir' ? CO.arche : SO.porte, bas = SOL - 105, mur = D.scene === 'couloir' ? ['mur parement', 0.85] : ['mur', 0.5]; g.fillStyle = '#04040a'; g.fillRect(0, 0, LV(), HV());
    g.fillStyle = motif('sol gravier', 0.7, 0, 0, 'rgba(6,4,9,0.9)'); g.fillRect(0, Math.min(0, cam.sy(P)), cam.sx(x1), Math.max(0, cam.sy(P))); g.fillStyle = motif(mur[0], mur[1], 0, bas); g.fillRect(0, cam.sy(P), cam.sx(x1), bas - P);
    g.fillStyle = degV(P, P + 170, 'rgba(0,0,0,0.75)', 'rgba(0,0,0,0)'); g.fillRect(0, cam.sy(P), cam.sx(x1), 170); g.fillStyle = degV(bas - 140, bas, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.55)'); g.fillRect(0, cam.sy(bas - 140), cam.sx(x1), 140); poutres(0, x1, P);
    if (D.scene === 'couloir') {   // l'entrée de la grande salle : on n'en devine que l'ombre, et un peu de lune
      const X = cam.sx(x1); g.fillStyle = '#05060d'; g.fillRect(X, 0, LV() - X + 10, HV()); g.save(); g.globalCompositeOperation = 'lighter'; halo(X + 560, cam.sy(SOL - 120), 640, 'rgba(70,100,190,0.20)'); g.restore();
      g.fillStyle = degH(x1 - 420, x1 - 100, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.55)'); g.fillRect(cam.sx(x1 - 420), cam.sy(P), 320, bas - P);
    } else { for (const x of [620, 1650]) { g.save(); g.globalCompositeOperation = 'lighter'; const X = cam.sx(x), q = g.createLinearGradient(X - 300, 0, X + 200, 700); q.addColorStop(0, 'rgba(120,150,235,0.16)'); q.addColorStop(1, 'rgba(120,150,235,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(X - 330, 0); g.lineTo(X - 150, 0); g.lineTo(X + 420, HV()); g.lineTo(X + 120, HV()); g.fill(); g.restore(); } const X = cam.sx(x1); g.fillStyle = '#05070f'; g.fillRect(X, 0, LV() - X + 10, HV()); }
  }
  function sols() { const y = SOL - 110, x1 = D.scene === 'couloir' ? CO.longueur + 900 : SO.longueur + 900; g.fillStyle = '#07060b'; g.fillRect(0, cam.sy(SOL + 79), LV(), HV()); g.fillStyle = motif('sol dalle', 0.8, 0, y); g.fillRect(0, cam.sy(y), cam.sx(x1), 190); }
  function decors(plan) {
    for (const d of dec()) { if (d.plan !== plan || !vis(d.x - 350, d.x + 350)) continue;
      if (plan === 'avant') { const X = (d.x - cam.cx) * (d.parallaxe || 1.2) + LV() / 2, im = d.sombre ? filtre(d.img, d.sombre, 3) : IMG[d.img], w = im.width * d.e, hh = im.height * d.e, dx = Math.abs(X - cam.sx(h.x)); g.save(); g.globalAlpha = (N.dialogue ? 0.15 : 1) * cl(0.25 + (dx - w / 2 - 60) / 180, 0.25, 1); g.drawImage(im, X - w / 2, d.bas ? cam.sy(d.bas) - hh : cam.sy(d.y), w, hh); g.restore(); continue; }
      const im = d.fond ? filtre(d.img, d.fond) : IMG[d.img]; if (plan === 'sol') { g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(cam.sx(d.x), cam.sy(SOL - 40), im.width * d.e * 0.46, 9, 0, 0, 7); g.fill(); image(im, d.x, d.bas || SOL - 36, d.e, { rot: d.rot }); } else if (d.bas) image(im, d.x, d.bas, d.e); else image(im, d.x, d.y, d.e, { centre: true }); }
  }
  function flammes(dessin) { const L = []; for (const d of dec()) { if (!d.flamme || !vis(d.x - 700, d.x + 700)) continue; const im = IMG[d.img], w = im.width * d.e, hh = im.height * d.e; if (d.plan === 'mur') L.push([cam.sx(d.x), cam.sy(d.y) - hh * 0.3, 15, d.graine, true]); else { const x = cam.sx(d.x), y = cam.sy(SOL - 38 - hh) + 4; L.push([x, y, 7, d.graine]); if (d.img === 'bougies trio') { L.push([x + w * 0.18, y + hh * 0.11, 6, d.graine + 1]); L.push([x - w * 0.3, y + hh * 0.22, 6, d.graine + 2]); } } } if (dessin) for (const [x, y, t, q] of L) J2D.flamme(g, x, y, t, N.temps, q); return L; }
  const ombre = (x, r, a) => { g.fillStyle = `rgba(0,0,0,${a || 0.4})`; g.beginPath(); g.ellipse(cam.sx(x), cam.sy(SOL) + 2, r, r * 0.17, 0, 0, 7); g.fill(); };
  const pantin = (o, y, a) => { o.m.opacite = a; o.m.dessiner(g, cam.sx(o.x), cam.sy(y), o.ech, { base: [cam.z, 0, 0, cam.z, 0, 0] }); zoomer(); };
  function acteurs() {
    if (v.visible) { ombre(v.x, 78); pantin(v, SOL, 1); v.tete = mv.pointEcran('tete'); }
    if (h.a > 0) { ombre(h.x, 62 * Math.max(0.4, 1 - (SOL - h.y) / 600)); pantin(h, h.y, h.a); h.tete = mh.pointEcran('tete'); }
  }
  function esprit() {   // le chat fantôme : par-dessus l'ombre, il éclaire lui-même
    if (chat.a > 0.01 && D.scene === 'couloir') { const x = cam.sx(chat.x), y = cam.sy(chat.y); g.save(); g.globalCompositeOperation = 'lighter'; halo(x, y - 70, 260, `rgba(110,150,255,${0.24 * chat.a})`); g.restore(); if (chat.vx > 100) for (const k of [2, 1]) { chat.x -= k * 34; pantin(chat, chat.y, chat.a * 0.16 / k); chat.x += k * 34; } pantin(chat, chat.y, chat.a * 0.9); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const l of lueurs) { const a = Math.sin(Math.min(1, l.t / l.vie) * Math.PI) * 0.6; halo(cam.sx(l.x), cam.sy(l.y), l.r * 2.4, `rgba(170,200,255,${a})`); } g.restore();
  }
  function eclairer() {
    const z = cam.z, L = (x, y, r, i, c) => lum.ajouter(x * z, y * z, r * z, i, c); lum.debut(); for (const [x, y, t, q, mur] of flammes(false)) { const f = 0.92 + 0.08 * Math.sin(N.temps * 11 + q); if (mur) L(x, y, 940 * f, 0.98, 'rgba(255,130,45,0.22)'); else if (t > 6.5) L(x, y, 380 * f, 0.9, 'rgba(255,170,80,0.16)'); }
    if (h.a > 0) L(cam.sx(h.x), cam.sy(h.y - 150), 700, 0.72, 'rgba(110,140,255,0.05)'); if (v.visible) L(cam.sx(v.x), cam.sy(SOL - 190), 620, 0.72, 'rgba(120,150,255,0.07)'); if (chat.a > 0.02 && D.scene === 'couloir') L(cam.sx(chat.x), cam.sy(chat.y - 70), 620, 0.8 * chat.a, 'rgba(120,160,255,0.12)');
    if (D.scene === 'couloir') L(cam.sx(CO.arche + 420), cam.sy(SOL - 160), 1000, 0.6, null); else { L(cam.sx(620), cam.sy(SOL - 300), 1300, 0.5, null); L(cam.sx(SO.porte + 130), cam.sy(SOL - 220), 900, 0.9, 'rgba(140,175,255,0.16)'); }
    lum.appliquer(g, D.scene === 'couloir' ? CO.obscurite : SO.obscurite, null, 0.55);
  }
  /** Le mur au-dessus de la porte, vu par la tranche : chaîne de pierres d'angle, puis un linteau posé sur le poteau */
  function tranche(X, w, bas) {
    if (bas <= 0) return; const om = g.createLinearGradient(X - 90, 0, X, 0); om.addColorStop(0, 'rgba(0,0,0,0)'); om.addColorStop(1, 'rgba(0,0,0,0.5)'); g.fillStyle = om; g.fillRect(X - 90, 0, 90, bas);
    const bloc = (x, y, l, t, dec, clair) => { g.save(); g.beginPath(); g.rect(x, y, l, t); g.clip(); g.fillStyle = motif('mur', 0.36, SO.porte + dec, dec * 1.7); g.fillRect(x, y, l, t); g.fillStyle = `rgba(20,18,24,${clair})`; g.fillRect(x, y, l, t); const q = g.createLinearGradient(x, 0, x + l, 0); q.addColorStop(0, 'rgba(255,214,160,0.10)'); q.addColorStop(0.3, 'rgba(0,0,0,0.10)'); q.addColorStop(1, 'rgba(0,0,0,0.62)'); g.fillStyle = q; g.fillRect(x, y, l, t); g.fillStyle = 'rgba(255,235,205,0.13)'; g.fillRect(x, y, l, 2); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, y + t - 4, l, 4); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y, 2, t); g.fillStyle = 'rgba(150,180,255,0.22)'; g.fillRect(x + l - 2, y, 2, t); g.restore(); };
    let y = bas - 70, i = 0; bloc(X - 22, y, w + 40, 70, 40, 0.12); while (y > 0) { const t = 92 + (i % 3) * 14; y -= t; bloc(X - (i % 2 ? 0 : 12), y, w + (i % 2 ? 0 : 12), t, 130 + i * 97, 0.2 + (i % 3) * 0.05); i++; }
  }
  function porte(devant) {   // la porte de sortie, grande ouverte sur la lumière de la lune
    const x = SO.porte, O = IMG['porte cote ouverte'], hp = 700, k = hp / O.height, y = cam.sy(SOL + 26), X = cam.sx(x) - 40;
    if (!devant) { g.save(); g.globalCompositeOperation = 'lighter'; halo(X + 420, y - 470, 1050, 'rgba(96,132,235,0.36)'); halo(X + 330, y - 330, 560, 'rgba(150,184,255,0.30)'); g.save(); g.translate(X + 330, y - 40); g.scale(1, 0.16); halo(0, 0, 620, 'rgba(120,150,235,0.30)'); g.restore(); g.restore(); const s = O.width * 0.43; g.drawImage(O, s, 0, O.width - s, O.height, X + s * k, y - hp, (O.width - s) * k, hp); }
    else { g.drawImage(O, 0, 0, O.width * 0.435, O.height, X, y - hp, O.width * 0.435 * k, hp); tranche(X - 6, O.width * 0.435 * k + 12, y - hp); }
  }
  D.dessiner = (alpha) => {
    const direct = alpha >= 0.999; g = direct ? N.ctx : gT; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (!direct) g.clearRect(0, 0, W, H);
    g.save(); zoomer(); fond(); sols(); decors('mur'); flammes(false); decors('sol'); flammes(true); if (D.scene === 'sortie') porte(false); if (D.scene === 'couloir') pile(CO.arche, CO.plafond, SOL - 98); acteurs(); if (D.scene === 'sortie') porte(true); part.dessiner(g, cam); decors('avant'); g.restore(); eclairer(); g.save(); zoomer(); esprit(); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (!direct) { N.ctx.save(); N.ctx.setTransform(1, 0, 0, 1, 0, 0); N.ctx.globalAlpha = alpha; N.ctx.drawImage(tampon, 0, 0); N.ctx.restore(); }
  };
  D.interface = () => { if (D.agir) UI.iconeAgir(N.ctx, D.agir[0], D.agir[1], N.temps, 1); if (N.hud > 0.01) { N.ctx.globalAlpha = N.hud; UI.vies(N.ctx, N.A ? N.A.h.vie : R.vie, R.vie, 'lune', N.temps, null); N.ctx.globalAlpha = 1; } };
  const pt = (t, dy) => (t ? { x: t[0], y: t[1] - dy * cam.z, devant: true } : null);
  /** Qui parle, en vue de côté */
  D.orateurs = () => {
    N.orateurs = { C: { tete: () => pt(h.tete, 96), parler: (t, o) => { if (o.expression) mh.expression(o.expression); mh.dire(t.replace(/[…?!.]/g, ' '), t.length / 34); if (!h.auto) clip(h, 'parle', {}, 0.2); }, finPhrase: () => { mh.labiale = null; }, seTaire: () => { mh.labiale = null; if (h.clip === 'parle') clip(h, 'repos', {}, 0.25); } },
      V: { tete: () => pt(v.tete, 118), parler: () => { if (!v.auto) clip(v, 'a parle', { haut: true, parle: true }, 0.3); }, finPhrase: () => { if (v.clip === 'a parle') mv.parametres({ parle: false, haut: true }); }, seTaire: () => { if (v.clip === 'a parle') clip(v, 'a repos', { haut: true }, 0.35); } } };
  };
  D.camera = cam; D.etatTest = () => ({ scene: D.scene, x: Math.round(h.x), y: Math.round(h.y), libre: h.libre, auto: !!h.auto, violetta: Math.round(v.x), chat: [Math.round(chat.x), +chat.a.toFixed(2)], clip: h.clip });
};
