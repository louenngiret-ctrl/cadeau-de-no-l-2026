/* =====================================================================
   Boîte à outils des niveaux 2D · Cadeau de Noël Whippin World
   Écran 1920 × 1080 mis à l'échelle, touches, boucle fixe à 60 Hz avec
   gel d'impact, caméra avec secousses, lumières, particules, sons de
   synthèse, bulles de pensée, messages vers « Cadeau Noël ».
   Réutilisable par tous les niveaux 2D : rien ici n'est propre au 2.2.
   ===================================================================== */
(function () {
  'use strict';
  const W = 1920, H = 1080;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ------------------------------------------------------------ écran
  let toile = null;
  function ecran(canvas) {
    toile = canvas; canvas.width = W; canvas.height = H;
    const ajuste = () => {
      const k = Math.min(innerWidth / W, innerHeight / H);
      canvas.style.width = (W * k) + 'px'; canvas.style.height = (H * k) + 'px';
    };
    addEventListener('resize', ajuste); ajuste();
    return canvas.getContext('2d', { alpha: false });
  }

  // ------------------------------------------------------------ touches (codes physiques : ZQSD sur AZERTY = WASD)
  const CARTE = {
    gauche: ['ArrowLeft', 'KeyA'], droite: ['ArrowRight', 'KeyD'], bas: ['ArrowDown', 'KeyS'],
    saut: ['Space'], courir: ['ShiftLeft', 'ShiftRight'],
    frapper: ['KeyQ', 'KeyX', 'KeyJ', 'Souris0'], tirer: ['KeyC', 'KeyK', 'Souris2'],   // KeyQ = la touche A d'un clavier AZERTY
    agir: ['KeyE', 'ArrowUp', 'KeyW', 'Enter'], pause: ['Escape'], aide: ['KeyH'], son: ['KeyM'], rejouer: ['KeyR'],
    haut: ['ArrowUp', 'KeyW'], valider: ['Enter', 'Space', 'KeyE'], clic: ['Souris0'],
    examiner: ['KeyE', 'Enter'], boite: ['KeyF'], passer: ['LettreM'],   // LettreM = la touche marquée M, quel que soit le clavier
  };
  const tenu = {}, front = {}, lache = {};
  let premierGeste = null;
  function presse(code) { if (!tenu[code]) front[code] = true; tenu[code] = true; if (premierGeste) { premierGeste(); premierGeste = null; } }
  function relache(code) { if (tenu[code]) lache[code] = true; tenu[code] = false; }
  addEventListener('keydown', e => { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (!e.repeat) { presse(e.code); if (/^m$/i.test(e.key)) presse('LettreM'); } });
  addEventListener('keyup', e => { relache(e.code); if (/^m$/i.test(e.key)) relache('LettreM'); });
  // position de la souris en pixels d'écran du jeu (1920 × 1080), pour viser
  const souris = { x: W / 2, y: H / 2, vue: false };
  function placerSouris(e) { if (!toile) return; const r = toile.getBoundingClientRect(); souris.x = (e.clientX - r.left) * W / r.width; souris.y = (e.clientY - r.top) * H / r.height; souris.vue = true; }
  addEventListener('mousemove', placerSouris);
  addEventListener('mousedown', e => { placerSouris(e); presse('Souris' + e.button); });
  addEventListener('mouseup', e => relache('Souris' + e.button));
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => { entrees.molette += e.deltaY * (e.deltaMode ? 32 : 1); }, { passive: true });   // pour faire défiler un texte
  addEventListener('blur', () => { for (const k in tenu) relache(k); });
  const entrees = {
    tenu: (a) => CARTE[a].some(c => tenu[c]),
    appuye: (a) => CARTE[a].some(c => front[c]),
    lache: (a) => CARTE[a].some(c => lache[c]),
    fin() { for (const k in front) delete front[k]; for (const k in lache) delete lache[k]; entrees.molette = 0; },
    presse, relache, CARTE, souris, molette: 0,
    auPremierGeste(f) { premierGeste = f; },
  };

  // ------------------------------------------------------------ images
  // version : ajoutée à chaque adresse (?v=…) pour que le navigateur ne garde pas une ancienne version en cache
  const VERSION = (document.currentScript && document.currentScript.src && new URL(document.currentScript.src).searchParams.get('v')) || '';
  function images(liste, base) {
    const out = {};
    return Promise.all(Object.entries(liste).map(([nom, fichier]) => new Promise((ok, ko) => {
      const im = new Image(); im.onload = () => { out[nom] = im; ok(); };
      im.onerror = () => ko(new Error('image introuvable : ' + fichier));
      const [chemin, q] = fichier.split('?');
      const colle = window.PAQUET && window.PAQUET[(base + chemin).replace(/^(\.\.\/)+/, '')];   // version « un seul fichier » : images intégrées à la page
      im.src = colle || base + encodeURI(chemin) + (q ? '?' + q : VERSION ? '?v=' + VERSION : '');
    }))).then(() => out);
  }
  /** Décode toutes les images et les envoie une fois à la carte graphique, pour qu'aucune ne fasse
      ramer le jeu la première fois qu'elle apparaît (zombie qui sort, cercueil qui s'ouvre…) */
  async function prechauffer(ctx, liste) {
    await Promise.all(liste.map(im => (im.decode ? im.decode().catch(() => {}) : null)));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.01;
    for (const im of liste) { try { ctx.drawImage(im, 0, 0, Math.min(64, im.width || 64), Math.min(64, im.height || 64)); ctx.drawImage(im, 0, 0); } catch (e) { /* image vide */ } }
    ctx.restore(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  }

  // ------------------------------------------------------------ boucle fixe, avec gel d'impact (hit-stop)
  // Chaque image avance exactement du temps écoulé (découpé en pas de 1/60 s au plus) : le mouvement
  // reste régulier quelle que soit la fréquence de l'écran (60, 75, 120, 144 Hz).
  function boucle(maj, dessiner) {
    const dt = 1 / 60; let prec = performance.now();
    const B = { dt, gel: 0, temps: 0, enPause: false, arret: false, pause: null };
    function tour(now) {
      if (B.arret) return;
      const ecoule = Math.min(0.1, Math.max(0, (now - prec) / 1000)); prec = now;
      if (ecoule > 0.001) { const n = Math.ceil(ecoule / dt - 1e-6); for (let i = 0; i < n; i++) pas(ecoule / n); }
      dessiner(); requestAnimationFrame(tour);
    }
    function pas(d) {
      d = d || dt;
      if (!B.enPause) { if (B.gel > 0) { B.gel -= d; return; } maj(d); B.temps += d; }   // pendant un gel, les appuis attendent : aucune touche n'est perdue
      else if (B.pause) B.pause(d);
      entrees.fin();
    }
    B.pas = pas; B.lancer = () => { prec = performance.now(); requestAnimationFrame(tour); };
    return B;
  }

  // ------------------------------------------------------------ caméra (suivi, anticipation, bornes, secousses)
  function camera() {
    const C = { x: 0, y: 0, trauma: 0, ox: 0, oy: 0, t: 0 };
    C.secouer = (k) => { C.trauma = Math.min(1, C.trauma + k); };
    C.placer = (x, y) => { C.x = x; C.y = y; };
    C.maj = (dt, cx, cy, b, vitesse) => {
      const v = vitesse || 6;
      C.x = lerp(C.x, cl(cx, b.x0, b.x1 - W), cl(dt * v, 0, 1));
      C.y = lerp(C.y, cl(cy, b.y0, b.y1 - H), cl(dt * v * 0.8, 0, 1));
      C.x = cl(C.x, b.x0, Math.max(b.x0, b.x1 - W)); C.y = cl(C.y, b.y0, Math.max(b.y0, b.y1 - H));
      C.t += dt; C.trauma = Math.max(0, C.trauma - dt * 1.7);
      const s = C.trauma * C.trauma * 26;
      C.ox = s * (Math.sin(C.t * 61) + Math.sin(C.t * 37.3)) * 0.5; C.oy = s * (Math.sin(C.t * 53.1 + 1) + Math.sin(C.t * 29.7)) * 0.5;
    };
    C.sx = (x) => x - C.x + C.ox; C.sy = (y) => y - C.y + C.oy;
    /** Caméra avec zoom (niveau 2.3) : cx = centre horizontal visé, bas = bord bas de l'image, z = zoom visé (1 = normal, 0.5 = on voit
        deux fois plus large). Le niveau dessine le monde sous setTransform(z, 0, 0, z, 0, 0) ; sx et sy restent en pixels du monde. */
    C.z = 1; const V = { cx: 0, bas: 0, z: 0 }; C.cx = null; C.bas = 0;
    const ressort = (cle, val, cible, duree, dt) => {   // amorti critique : départ et arrivée en douceur
      const o = 2 / Math.max(0.01, duree), k = o * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), d = val - cible, t = (V[cle] + o * d) * dt;
      V[cle] = (V[cle] - o * t) * e; return cible + (d + t) * e;
    };
    C.suivre = (dt, cx, bas, z, b, duree, dureeZ) => {
      if (C.cx === null) C.cadrer(cx, bas, z, b);
      C.z = Math.exp(ressort('z', Math.log(C.z), Math.log(z), dureeZ || 0.5, dt));
      const demi = W / C.z / 2, cible = b.x1 - b.x0 <= demi * 2 ? (b.x0 + b.x1) / 2 : cl(cx, b.x0 + demi, b.x1 - demi);
      C.cx = ressort('cx', C.cx, cible, duree || 0.35, dt); C.bas = ressort('bas', C.bas, bas, dureeZ || 0.5, dt);
      C.x = C.cx - demi; C.y = C.bas - H / C.z;
      C.t += dt; C.trauma = Math.max(0, C.trauma - dt * 1.7); const s = C.trauma * C.trauma * 26 / C.z;
      C.ox = s * (Math.sin(C.t * 61) + Math.sin(C.t * 37.3)) * 0.5; C.oy = s * (Math.sin(C.t * 53.1 + 1) + Math.sin(C.t * 29.7)) * 0.5;
    };
    C.cadrer = (cx, bas, z, b) => {   // place la caméra d'un coup (changement de salle)
      C.z = z; const demi = W / z / 2; C.cx = b.x1 - b.x0 <= demi * 2 ? (b.x0 + b.x1) / 2 : cl(cx, b.x0 + demi, b.x1 - demi); C.bas = bas; V.cx = V.bas = V.z = 0;
      C.x = C.cx - demi; C.y = bas - H / z; C.ox = C.oy = 0;
    };
    return C;
  }

  // ------------------------------------------------------------ lumières : nuit à mi-résolution, trouée par les sources
  // calculées à quart de résolution (lumières douces : aucune différence visible, quatre fois moins de calcul)
  function lumieres() {
    const Q = 4, w = W / Q, h = H / Q;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const g2 = c2.getContext('2d');
    const L = { liste: [] };
    L.debut = () => { L.liste.length = 0; };
    L.ajouter = (x, y, r, i, couleur) => { if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) return; L.liste.push({ x, y, r, i, couleur }); };
    let vig = null;   // vignette (bords assombris) mêlée à la nuit : une seule image à poser sur l'écran
    L.appliquer = (ctx, obscurite, teinte, vignette) => {
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
      g.fillStyle = teinte || 'rgba(6,5,14,1)'; g.globalAlpha = obscurite; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-out';
      g2.clearRect(0, 0, w, h); let halos = false;
      for (const l of L.liste) {
        const x = l.x / Q, y = l.y / Q, r = l.r / Q;
        const gr = g.createRadialGradient(x, y, 0, x, y, r / 2);
        gr.addColorStop(0, `rgba(0,0,0,${l.i})`); gr.addColorStop(0.45, `rgba(0,0,0,${l.i * 0.62})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r / 2, y - r / 2, r, r);
        if (l.couleur) {   // halo coloré, ajouté d'un seul coup ensuite
          const rr = r * 0.42, gh = g2.createRadialGradient(x, y, 0, x, y, rr);
          gh.addColorStop(0, l.couleur); gh.addColorStop(1, 'rgba(0,0,0,0)'); g2.globalCompositeOperation = 'lighter'; g2.fillStyle = gh; g2.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); halos = true;
        }
      }
      if (vignette) {
        if (!vig) { vig = document.createElement('canvas'); vig.width = w; vig.height = h; const gv = vig.getContext('2d'); const gr = gv.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); gv.fillStyle = gr; gv.fillRect(0, 0, w, h); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = vignette; g.drawImage(vig, 0, 0); g.globalAlpha = 1;
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, W, H);
      if (halos) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(c2, 0, 0, W, H); }
      ctx.restore();
    };
    return L;
  }
  let vignetteC = null;
  function vignette(ctx, force) {
    if (!vignetteC) {
      vignetteC = document.createElement('canvas'); vignetteC.width = W; vignetteC.height = H; const g = vignetteC.getContext('2d');
      const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.0);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = force; ctx.drawImage(vignetteC, 0, 0); ctx.restore();
  }

  // ------------------------------------------------------------ flamme (torches, bougies)
  function flamme(ctx, x, y, taille, t, graine) {
    const f = 0.85 + 0.15 * Math.sin(t * 13 + graine) * Math.sin(t * 7.3 + graine * 2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const k = [1, 0.66, 0.36][i], col = ['rgba(255,120,30,0.55)', 'rgba(255,190,80,0.7)', 'rgba(255,250,210,0.9)'][i];
      const h = taille * 2.2 * k * f, w = taille * 0.9 * k;
      const dx = Math.sin(t * 9 + graine + i) * taille * 0.12;
      ctx.fillStyle = col; ctx.beginPath();
      ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w, y - h * 0.5, x + dx - w * 0.2, y - h * 0.7, x + dx, y - h);
      ctx.bezierCurveTo(x + dx + w * 0.2, y - h * 0.7, x + w, y - h * 0.5, x + w, y); ctx.arc(x, y, w, 0, Math.PI); ctx.fill();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ particules
  function particules() {
    const P = { liste: [] };
    P.emettre = (type, x, y, n, o) => {
      o = o || {};
      for (let i = 0; i < n; i++) {
        const a = (o.angle === undefined ? -Math.PI / 2 : o.angle) + (Math.random() - 0.5) * (o.dispersion === undefined ? Math.PI * 2 : o.dispersion);
        const v = (o.vitesse || 200) * (0.4 + Math.random() * 0.8);
        P.liste.push({ type, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vie: (o.vie || 0.7) * (0.6 + Math.random() * 0.7),
          taille: (o.taille || 8) * (0.5 + Math.random()), g: o.gravite === undefined ? 300 : o.gravite, couleur: o.couleur || '#cbb89a', frein: o.frein || 2 });
      }
    };
    P.maj = (dt) => {
      for (const p of P.liste) { p.t += dt; p.vy += p.g * dt; p.vx *= Math.max(0, 1 - p.frein * dt); p.vy *= Math.max(0, 1 - p.frein * dt * 0.5); p.x += p.vx * dt; p.y += p.vy * dt; }
      P.liste = P.liste.filter(p => p.t < p.vie);
    };
    // 22 déc. : la poussière est une bouffée douce (image fabriquée une fois par couleur), plus un rond aux bords nets
    const DOUX = {}; const bouffee = (coul) => { if (DOUX[coul]) return DOUX[coul]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = coul; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'destination-in'; const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,0.9)'); r.addColorStop(0.45, 'rgba(0,0,0,0.42)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (DOUX[coul] = c); };
    P.dessiner = (ctx, cam) => {
      ctx.save();
      for (const p of P.liste) {
        const u = p.t / p.vie, x = cam.sx(p.x), y = cam.sy(p.y);
        if (p.type === 'etincelle') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - u; ctx.strokeStyle = p.couleur; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - p.vx * 0.03, y - p.vy * 0.03); ctx.stroke(); }
        else if (p.type === 'poussiere') { const r = p.taille * (1.5 + u * 3.4); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (1 - u) * 0.62; ctx.drawImage(bouffee(p.couleur), x - r, y - r, r * 2, r * 2); }
        else { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = (1 - u) * 0.55; ctx.fillStyle = p.couleur; ctx.beginPath(); ctx.arc(x, y, p.taille * (1 + u * 1.5), 0, 7); ctx.fill(); }
      }
      ctx.restore();
    };
    return P;
  }

  // ------------------------------------------------------------ sons de synthèse (Web Audio, aucun fichier)
  // ambiance : 'sous-sol' (souffle grave et gouttes, par défaut) ou 'foret' (vent dans les feuilles et oiseaux)
  function sons(ambiance) {
    const S = { ac: null, muet: false, maitre: null };
    S.init = () => {
      if (S.ac) return; try { S.ac = new AudioContext(); } catch (e) { return; }
      S.maitre = S.ac.createGain(); S.maitre.gain.value = S.muet ? 0 : 0.55 * S.volume; S.maitre.connect(S.ac.destination);
      const n = S.ac.createBufferSource(), b = S.ac.createBuffer(1, S.ac.sampleRate * 4, S.ac.sampleRate), d = b.getChannelData(0);
      if (ambiance === 'foret') {   // vent dans les feuilles : bruit doux qui monte et descend
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        n.buffer = b; n.loop = true; const f = S.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6;
        const g = S.ac.createGain(); g.gain.value = 0.05; n.connect(f).connect(g).connect(S.maitre); n.start();
        const lfo = S.ac.createOscillator(), lg = S.ac.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 0.035; lfo.connect(lg).connect(g.gain); lfo.start();
        setInterval(() => { if (!S.muet && Math.random() < 0.55) S.jouer('oiseau'); }, 2600);
      } else {                      // sous-sol : souffle grave et gouttes
        let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.995 + (Math.random() * 2 - 1) * 0.05; d[i] = l; }
        n.buffer = b; n.loop = true; const f = S.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
        const g = S.ac.createGain(); g.gain.value = 0.5; n.connect(f).connect(g).connect(S.maitre); n.start();
        setInterval(() => { if (!S.muet && Math.random() < 0.5) S.jouer('goutte'); }, 2300);
      }
    };
    let bus = null; const sortieS = () => bus || S.maitre;   // bus : volume particulier d'un son (S.jouer('nom', 0.3))
    function bruit(duree, freq, q, vol, type, glisse) {
      const ac = S.ac, t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * duree), ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      n.buffer = b; const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); if (glisse) f.frequency.exponentialRampToValueAtTime(glisse, t + duree); f.Q.value = q || 1;
      const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
      n.connect(f).connect(g).connect(sortieS()); n.start(t);
    }
    function ton(f0, f1, duree, vol, forme, retard) {
      const ac = S.ac, t = ac.currentTime + (retard || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = forme || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duree);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g).connect(sortieS()); o.start(t); o.stop(t + duree + 0.05);
    }
    const BANQUE = {
      souffle: () => bruit(0.12, 1400, 0.8, 0.25, 'bandpass', 600),
      impact: () => { bruit(0.14, 300, 0.7, 0.9, 'lowpass', 90); ton(140, 60, 0.12, 0.5, 'sine'); },
      touchee: () => { bruit(0.2, 500, 1, 0.6, 'lowpass', 120); ton(320, 180, 0.18, 0.25, 'triangle'); },
      couic: () => { ton(2400, 3600, 0.07, 0.12, 'square'); ton(3000, 2000, 0.09, 0.1, 'square', 0.08); },
      rat: () => { ton(1800, 2600, 0.06, 0.1, 'sawtooth'); ton(2200, 1500, 0.08, 0.08, 'sawtooth', 0.07); },
      grogne: () => { bruit(0.7, 160, 4, 0.7, 'bandpass', 90); ton(70, 55, 0.6, 0.3, 'sawtooth'); },
      elastique: () => { ton(180, 520, 0.1, 0.18, 'triangle'); bruit(0.15, 2200, 1, 0.2, 'bandpass', 900); },
      caillou: () => bruit(0.08, 2600, 2, 0.35, 'bandpass', 1200),
      grince: () => { ton(110, 160, 0.5, 0.12, 'sawtooth'); bruit(0.5, 700, 6, 0.2, 'bandpass', 1100); },
      tresor: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, 0.5, 0.12, 'triangle', i * 0.09)),
      artefact: () => [659, 880, 988, 1319, 1760].forEach((f, i) => ton(f, f * 1.002, 0.7, 0.1, 'sine', i * 0.08)),
      clac: () => { bruit(0.25, 900, 1, 0.6, 'lowpass', 200); ton(90, 50, 0.3, 0.4, 'square'); },
      atterrit: () => bruit(0.08, 300, 1, 0.25, 'lowpass', 100),
      goutte: () => ton(1400 + Math.random() * 600, 600, 0.12, 0.04, 'sine'),
      pas: () => bruit(0.05, 500, 1, 0.08, 'lowpass', 200),
      blip: () => ton(560 + Math.random() * 60, 520, 0.045, 0.045, 'triangle'),
      page: () => bruit(0.32, 2400, 0.7, 0.16, 'bandpass', 700),
      pensee: () => { [988, 1319].forEach((f, i) => ton(f, f, 0.32, 0.05, 'sine', i * 0.07)); bruit(0.25, 2600, 0.7, 0.07, 'bandpass', 900); },   // une bulle de pensée s'ouvre
      clic: () => ton(900, 700, 0.04, 0.06, 'triangle'),
      oiseau: () => { const f = 2600 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) ton(f * (1 + Math.random() * 0.2), f * (1.3 + Math.random() * 0.3), 0.07 + Math.random() * 0.05, 0.025, 'sine', i * (0.1 + Math.random() * 0.06)); },
      feuilles: () => bruit(0.07, 1800, 0.8, 0.06, 'bandpass', 900),
      toc: () => { bruit(0.07, 420, 2, 0.45, 'bandpass', 250); ton(190, 120, 0.08, 0.18, 'sine'); },
      // forêt (niveaux 3.2 et 3.3)
      buisson: () => { bruit(0.45, 1500, 0.7, 0.22, 'bandpass', 700); bruit(0.3, 2600, 1, 0.1, 'bandpass', 1500); },
      croque: () => { for (let i = 0; i < 3; i++) { bruit(0.06, 1800 + Math.random() * 900, 2, 0.4, 'bandpass', 600); } ton(120, 70, 0.1, 0.25, 'square'); },
      ramasse: () => { bruit(0.05, 3200, 3, 0.25, 'bandpass', 2000); ton(880, 1320, 0.09, 0.07, 'triangle', 0.03); },
      mineral: () => [988, 1319, 1760].forEach((f, i) => ton(f, f * 1.01, 0.35, 0.06, 'sine', i * 0.06)),
      sanglier: () => { bruit(0.35, 260, 3, 0.6, 'bandpass', 140); ton(95, 70, 0.3, 0.25, 'sawtooth'); bruit(0.2, 500, 2, 0.3, 'bandpass', 200); },
      grogneLoup: () => { bruit(0.9, 220, 5, 0.55, 'bandpass', 160); ton(85, 75, 0.85, 0.22, 'sawtooth'); },
      hurle: () => { ton(420, 620, 0.5, 0.12, 'sine'); ton(620, 600, 1.1, 0.12, 'sine', 0.45); ton(600, 380, 0.6, 0.1, 'sine', 1.5); },
      jappe: () => { ton(900, 1400, 0.08, 0.14, 'sawtooth'); ton(1300, 700, 0.12, 0.12, 'sawtooth', 0.08); },
      baton: () => { bruit(0.16, 1200, 0.8, 0.3, 'bandpass', 400); },
      golem: () => { ton(55, 110, 1.4, 0.35, 'sawtooth'); bruit(1.2, 180, 2, 0.4, 'lowpass', 60); [262, 330, 392, 523].forEach((f, i) => ton(f, f, 0.8, 0.06, 'triangle', 0.5 + i * 0.12)); },
      lourd: () => { bruit(0.18, 140, 1, 0.55, 'lowpass', 50); ton(60, 40, 0.18, 0.3, 'sine'); },
      eclat: () => { bruit(1.2, 3000, 0.5, 0.2, 'highpass', 800); [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, f, 1.2, 0.07, 'sine', i * 0.05)); },
    };
    Object.assign(BANQUE, {   // salle des machines et boîte magique (niveau 2.3)
      cliquet: () => { bruit(0.035, 3200, 3, 0.3, 'bandpass', 1800); ton(420, 300, 0.03, 0.1, 'square'); },
      clonk: () => { bruit(0.16, 520, 3, 0.7, 'bandpass', 260); ton(170, 120, 0.16, 0.25, 'triangle'); ton(431, 420, 0.22, 0.06, 'sine'); },
      enclenche: () => { bruit(0.05, 2400, 2, 0.4, 'bandpass', 900); ton(330, 330, 0.18, 0.12, 'triangle', 0.03); ton(660, 655, 0.25, 0.05, 'sine', 0.04); },
      vapeur: () => bruit(1.1, 3800, 0.5, 0.22, 'highpass', 2200),
      rouages: () => { for (let i = 0; i < 9; i++) ton(120 + (i % 2) * 40, 90, 0.07, 0.12, 'square', i * 0.14); bruit(1.3, 240, 1.2, 0.35, 'lowpass', 120); },
      chaine: () => { for (let i = 0; i < 4; i++) ton(1500 + Math.random() * 900, 1100, 0.05, 0.035, 'triangle', i * 0.035); bruit(0.14, 2600, 1.2, 0.12, 'bandpass', 1500); },
      cage: () => { bruit(0.5, 900, 0.8, 0.9, 'lowpass', 120); ton(196, 190, 1.1, 0.16, 'triangle'); ton(523, 518, 0.9, 0.07, 'sine'); ton(831, 826, 0.7, 0.04, 'sine'); ton(62, 38, 0.35, 0.5, 'sine'); },
      seconde: () => ton(1180, 1100, 0.045, 0.1, 'triangle'),
      alerte: () => { ton(1480, 1400, 0.06, 0.13, 'triangle'); ton(740, 700, 0.08, 0.1, 'square'); },
      effort: () => { bruit(0.35, 420, 3, 0.2, 'bandpass', 300); ton(210, 250, 0.3, 0.07, 'triangle'); },
      onde: () => { [392, 587, 784, 1175, 1568].forEach((f, i) => ton(f, f * 1.5, 1.1, 0.075, 'sine', i * 0.035)); bruit(0.9, 700, 0.6, 0.35, 'bandpass', 5200); ton(98, 49, 0.9, 0.35, 'sine'); },
      cle: () => [1319, 1760, 2093, 2637].forEach((f, i) => ton(f, f, 0.6, 0.06, 'sine', i * 0.07)),
      serrure: () => { bruit(0.05, 1800, 3, 0.5, 'bandpass', 900); ton(240, 180, 0.08, 0.2, 'square', 0.16); bruit(0.06, 1200, 2, 0.6, 'bandpass', 500); },
      os: () => { for (let i = 0; i < 5; i++) ton(900 + Math.random() * 900, 600, 0.04, 0.07, 'triangle', i * (0.04 + Math.random() * 0.03)); },
      pierre: () => { bruit(0.6, 320, 0.9, 0.5, 'lowpass', 120); bruit(0.5, 1500, 1, 0.08, 'bandpass', 700); },
      crepite: () => { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) bruit(0.02 + Math.random() * 0.02, 1800 + Math.random() * 2600, 2.5, 0.12 + Math.random() * 0.12, 'bandpass', 900); },
      braise: () => bruit(0.9, 500, 0.6, 0.4, 'bandpass', 160),
    });
    /** Échantillons (bruitages fournis par Louenn, en data URI) : S.echantillon('nom', uri) puis S.jouerEchantillon('nom', { vitesse, volume }) */
    const ECH = {};
    S.echantillon = (nom, uri) => { const b = atob(uri.split(',')[1]), t = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) t[i] = b.charCodeAt(i); ECH[nom] = { octets: t.buffer, son: null }; };
    S.jouerEchantillon = (nom, o) => {
      const e = ECH[nom]; if (!S.ac || S.muet || !e) return; o = o || {};
      if (!e.son) { if (!e.enCours) { e.enCours = true; S.ac.decodeAudioData(e.octets.slice(0)).then(b => { e.son = b; }).catch(() => {}); } return; }
      const n = S.ac.createBufferSource(), g = S.ac.createGain(); n.buffer = e.son; n.playbackRate.value = o.vitesse || 1; g.gain.value = o.volume === undefined ? 0.8 : o.volume; n.connect(g).connect(S.maitre); if (o.echo) { const e2 = S.salle(), k = S.ac.createGain(); k.gain.value = o.echo; if (e2) g.connect(k).connect(e2); } n.start(S.ac.currentTime + (o.retard || 0), o.depart || 0);
    };
    /** La salle : réverbération et écho pour les sons joués avec { echo: 0..1 } (3.6). Une seule fois, au premier besoin. */
    let SALLE = null;
    S.salle = () => {
      if (SALLE || !S.ac) return SALLE; const ac = S.ac, d = 3.4, n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += (Math.random() * 2 - 1 - l) * (0.85 - 0.7 * u); q[i] = l * Math.pow(1 - u, 2.6) * (i < 900 ? i / 900 : 1); } }
      const e = ac.createGain(), rv = ac.createConvolver(), g1 = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(), g2 = ac.createGain(); rv.buffer = b; g1.gain.value = 1.5; dl.delayTime.value = 0.31; fb.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 2100; g2.gain.value = 0.55;
      e.connect(rv).connect(g1).connect(S.maitre); e.connect(dl); dl.connect(lp).connect(fb).connect(dl); lp.connect(g2).connect(S.maitre); g2.connect(rv); return (SALLE = e);
    };
    S.preparerEchantillons = () => { if (S.ac) for (const n in ECH) if (!ECH[n].son && !ECH[n].enCours) { ECH[n].enCours = true; S.ac.decodeAudioData(ECH[n].octets.slice(0)).then(b => { ECH[n].son = b; }).catch(() => {}); } };
    /** Grondement de feu continu, dont le volume suit la distance (0 = éteint) */
    let feu = null;
    S.feu = (v) => {
      if (!S.ac) return;
      if (!feu) { if (v <= 0) return; const n = S.ac.createBufferSource(), b = S.ac.createBuffer(1, S.ac.sampleRate * 3, S.ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.16; d[i] = l * (0.75 + 0.25 * Math.sin(i / 5200)); } n.buffer = b; n.loop = true; const f = S.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 0.5; feu = S.ac.createGain(); feu.gain.value = 0; n.connect(f).connect(feu).connect(S.maitre); n.start(); }
      feu.gain.setTargetAtTime(v, S.ac.currentTime, 0.25);
    };
    S.jouer = (nom, k) => {
      if (!S.ac || S.muet || !BANQUE[nom]) return; if (k !== undefined && k !== 1) { bus = S.ac.createGain(); bus.gain.value = k; bus.connect(S.maitre); }
      try { BANQUE[nom](); } catch (e) { /* silence */ } bus = null;
    };
    /** Musique ou voix enregistrée (fichier à côté du niveau). P = S.piste('sons/x.mp3', { boucle }) ; P.jouer(volume, fondu en s, départ en s), P.volume(v, fondu),
        P.arreter(fondu), P.temps (secondes) ; S.majPistes(dt) à chaque image ; S.pausePistes(true) pendant la pause. Fichier absent : le jeu continue sans. */
    const PISTES = [];
    // lecteur de secours : la même musique, décodée par Web Audio. Même mode d'emploi que <audio> (play, pause, volume, currentTime, paused, ended).
    // Il sert quand le navigateur refuse les <audio> intégrés à la page (aperçus sécurisés) : sans lui, plus de musique, d'ambiances ni de voix.
    function lecteurSecours(b64, boucle) {
      let son = null, enCours = false, n = null, g = null, pos = 0, debut = 0, vol = 0;
      const L = { paused: true, ended: false, src: 'secours',
        get volume() { return vol; }, set volume(v) { vol = v; if (g) g.gain.value = v; },
        get currentTime() { if (L.paused || !n) return pos; const t = S.ac.currentTime - debut; return boucle ? t % son.duration : Math.min(t, son.duration); },
        set currentTime(v) { pos = v; if (n) { couper(); demarrer(); } },
        play() {
          if (!S.ac) return Promise.reject(new Error('pas encore de geste')); if (!L.paused) return Promise.resolve();
          L.paused = false; L.ended = false;
          if (son) demarrer();
          else if (!enCours) { enCours = true; const b = atob(b64), t = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) t[i] = b.charCodeAt(i); S.ac.decodeAudioData(t.buffer).then(x => { son = x; enCours = false; if (!L.paused) demarrer(); }).catch(() => { enCours = false; }); }
          return Promise.resolve();
        },
        pause() { if (L.paused) return; pos = L.currentTime; L.paused = true; couper(); },
        liberer() { son = null; pos = 0; },   // une musique décodée pèse lourd : on rend la mémoire quand elle est finie
      };
      function demarrer() { n = S.ac.createBufferSource(); g = S.ac.createGain(); n.buffer = son; n.loop = boucle; g.gain.value = vol; n.connect(g).connect(S.ac.destination); debut = S.ac.currentTime - pos; const moi = n; n.onended = () => { if (n === moi && !boucle) { n = null; L.paused = true; L.ended = true; pos = 0; } }; n.start(0, boucle ? pos % son.duration : Math.min(pos, son.duration)); }
      function couper() { if (n) { const x = n; n = null; try { x.stop(); } catch (e) { /* déjà fini */ } x.disconnect(); g = null; } }
      return L;
    }
    S.piste = (chemin, o) => {
      o = o || {}; let a = new Audio(); const P = { v: 0, cible: 0, vit: 1, dispo: true, joue: false, stop: false, suspendu: false };
      a.preload = o.leger ? 'metadata' : 'auto'; a.loop = !!o.boucle; a.addEventListener('error', () => {   // 22 déc. : lecteur <audio> bloqué (aperçu sécurisé) ou fichier absent
        const m = /^data:[^,]*;base64,/.exec(a.src || ''); if (!m) { P.dispo = false; return; }
        a = lecteurSecours(a.src.slice(m[0].length), !!o.boucle); P.refus = false; if (P.joue && !P.suspendu) lancer();
      });
      a.src = (window.PAQUET && (window.PAQUET[o.cle] || window.PAQUET[chemin])) || encodeURI(chemin) + (VERSION ? '?v=' + VERSION : '');
      const lancer = () => { const p = a.play(); if (p) p.catch(() => { P.refus = true; }); };
      P.volume = (v, d) => { P.vit = Math.max(0.02, Math.abs(v - P.v)) / Math.max(0.01, d === undefined ? 1 : d); P.cible = v; };
      P.jouer = (v, d, depuis) => { if (!P.dispo) return; if (depuis !== undefined) { try { a.currentTime = depuis; } catch (e) { /* pas encore chargé */ } } P.stop = false; P.joue = true; P.refus = false; P.volume(v, d); if (!d) P.v = v; a.volume = 0; lancer(); };
      P.arreter = (d) => { P.stop = true; P.volume(0, d || 0.6); };
      Object.defineProperty(P, 'temps', { get: () => a.currentTime }); Object.defineProperty(P, 'active', { get: () => P.dispo && P.joue && !P.refus && !a.paused && !a.ended });
      P.maj = (dt) => {
        if (!P.joue) return; P.v += Math.sign(P.cible - P.v) * Math.min(Math.abs(P.cible - P.v), P.vit * dt); a.volume = cl(P.v * (P.k === undefined ? 1 : P.k) * (S.muet ? 0 : S.volume), 0, 1);
        if (P.stop && P.v <= 0.0005) { P.joue = false; P.stop = false; a.pause(); if (a.liberer) a.liberer(); }
      };
      P.suspendre = (oui) => { if (oui && P.joue && !a.paused) { P.suspendu = true; a.pause(); } else if (!oui && P.suspendu) { P.suspendu = false; lancer(); } };
      PISTES.push(P); return P;
    };
    S.majPistes = (dt) => { for (const p of PISTES) p.maj(dt); };
    S.pausePistes = (oui) => { for (const p of PISTES) p.suspendre(oui); };
    S.volume = 1;
    const gain = () => (S.muet ? 0 : 0.55 * S.volume);
    S.basculer = () => { S.muet = !S.muet; if (S.maitre) S.maitre.gain.value = gain(); };
    S.reglerVolume = (v) => { S.volume = v; if (S.maitre) S.maitre.gain.value = gain(); };
    return S;
  }

  // ------------------------------------------------------------ bulles de pensée (bas de l'écran) et petits messages
  function pensees() {
    const P = { file: [], actuelle: null, t: 0, deja: new Set() };
    P.dire = (texte, o) => {
      o = o || {}; if (o.une && P.deja.has(o.une)) return; if (o.une) P.deja.add(o.une);
      const e = { texte, duree: o.duree || Math.max(2.6, texte.length * 0.055), type: o.type || 'pensee' };
      if (o.urgent) { P.actuelle = e; P.t = 0; } else P.file.push(e);
    };
    P.maj = (dt) => {
      if (!P.actuelle && P.file.length) { P.actuelle = P.file.shift(); P.t = 0; }
      if (P.actuelle) { P.t += dt; if (P.t > P.actuelle.duree + 0.4) P.actuelle = null; }
    };
    P.dessiner = (ctx) => {
      const e = P.actuelle; if (!e) return;
      const a = Math.min(1, P.t / 0.25, (e.duree + 0.4 - P.t) / 0.4);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = cl(a, 0, 1);
      ctx.font = (e.type === 'cri' ? 'bold ' : 'italic ') + '36px Georgia, serif'; ctx.textAlign = 'center';
      const lignes = couper(ctx, e.texte, 1100); const h = lignes.length * 46 + 34, w = Math.min(1240, Math.max(...lignes.map(l => ctx.measureText(l).width)) + 90);
      const x = W / 2, y = H - 70 - h;
      ctx.fillStyle = 'rgba(12,10,20,0.72)'; ctx.strokeStyle = 'rgba(230,214,170,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, 28); ctx.fill(); ctx.stroke();
      if (e.type === 'pensee') { ctx.fillStyle = 'rgba(12,10,20,0.72)'; for (const [dx, dy, r] of [[-w / 2 + 70, h + 16, 11], [-w / 2 + 46, h + 38, 7]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); ctx.stroke(); } }
      ctx.fillStyle = e.type === 'cri' ? '#ffd9a0' : '#efe4cc';
      lignes.forEach((l, i) => ctx.fillText(l, x, y + 52 + i * 46));
      ctx.restore();
    };
    return P;
  }
  function couper(ctx, texte, largeur) {
    const mots = texte.split(' '), out = []; let l = '';
    for (const m of mots) { const essai = l ? l + ' ' + m : m; if (ctx.measureText(essai).width > largeur && l) { out.push(l); l = m; } else l = essai; }
    out.push(l); return out;
  }

  // ------------------------------------------------------------ messages vers la page « Cadeau Noël »
  function message(o) { try { if (parent && parent !== window) parent.postMessage(Object.assign({}, o), '*'); } catch (e) { /* jeu seul */ } }

  // ------------------------------------------------------------ matrices pour opt.base des marionnettes
  const mat = {
    rot: (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, x - x * c + y * s, y - x * s - y * c]; },
    mul: (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]],
  };

  window.J2D = { W, H, cl, lerp, ecran, entrees, images, prechauffer, VERSION, boucle, camera, lumieres, vignette, flamme, particules, sons, pensees, couper, message, mat };
})();
