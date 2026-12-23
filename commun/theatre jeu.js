/* Ce que les deux jeux du théâtre ont en commun (1.5 et 4.2) : sons, chargement, boucle, ouverture d'une porte, onglet d'aide.
   Attend le signal « go » de « Cadeau Noël » (?attendre=1) en montrant sa première image, identique à la dernière de la vidéo. */
(function (G) {
  'use strict';
  const Th = Theatre, { cl, mix, lisse, entre, hasard } = Th.f, W = Th.W, H = Th.H;
  // ------------------------------------------------------------ sons (Web Audio ; SONS_INTEGRES = version en un seul fichier)
  const Son = { ac: null, buf: {}, sorties: {},
    ctx() { if (!this.ac) { try { this.ac = new (G.AudioContext || G.webkitAudioContext)(); this.gen = this.ac.createGain(); this.gen.connect(this.ac.destination); this.mus = this.ac.createGain(); this.mus.connect(this.gen); } catch (e) { } } if (this.ac && this.ac.state === 'suspended') this.ac.resume(); return this.ac; },
    async charger(base, noms, v) { const ac = this.ctx(); if (!ac) return; await Promise.all(noms.map(async n => { try { let d; const k = n.replace(/\.\w+$/, ''); if (G.SONS_INTEGRES && G.SONS_INTEGRES[k]) { const b = atob(G.SONS_INTEGRES[k].split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); d = a.buffer; } else { const r = await fetch(base + encodeURI(n) + '?v=' + v); if (!r.ok) throw new Error(r.status); d = await r.arrayBuffer(); } this.buf[k] = await ac.decodeAudioData(d); } catch (e) { console.warn('son manquant', n, String(e)); } })); },
    /** joue un son ; o = { vol, vitesse, pan, retard, debut, boucle, sortie } ; renvoie l'heure de départ (horloge audio) */
    jouer(n, o) { o = o || {}; const ac = this.ctx(), b = this.buf[n]; if (!ac || !b) return null; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + (o.retard || 0); s.buffer = b; s.playbackRate.value = o.vitesse || 1; g.gain.value = o.vol === undefined ? 1 : o.vol; let fin = g; if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); fin = p; } s.connect(g); fin.connect(o.musique ? this.mus : this.gen); if (o.boucle) { s.loop = true; s.loopStart = o.boucle[0]; s.loopEnd = o.boucle[1]; } if (o.fondu) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || 1, t + o.fondu); } s.start(t, o.debut || 0); return { s, g, t }; },
    baisser(v, d) { const ac = this.ac; if (!ac) return; const t = ac.currentTime, p = this.mus.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + d); } };

  // ------------------------------------------------------------ une porte s'ouvre et on y entre : t = secondes depuis le début de l'ouverture
  function ouverture(S, nom, t) {
    const X = nom === 'souvenirs' ? 960 : Th.LIEU.porte[nom], souv = nom === 'souvenirs', a = t <= 0 ? 0 : t < 0.5 ? 9 * Math.pow(t / 0.5, 2) : 9 + (souv ? 70 : 65) * lisse((t - 0.5) / 1.4), lu = lisse(entre(t, 0.05, 0.7)) * (1 - 0.9 * lisse(entre(t, 1.45, 2.3)));
    if (souv) Object.assign(S.souvenirs, { ang: a, lueur: Math.max(S.souvenirs.lueur || 0, lu) }); else S.portes[nom] = { ang: a, lueur: Math.max(S.portes[nom].lueur || 0, lu) };
    const u = entre(t, 0.35, 2.35); if (t > 0) S.cam = { x: mix(960, X, lisse(u)), y: mix(540, souv ? 505 : 520, lisse(u)), z: mix(1, 8, Math.pow(entre(t, 0.35, 2.5), 3.1)), rot: 0 };
    S.noir = lisse(entre(t, 1.95, 2.45));
  }
  // ------------------------------------------------------------ onglet de parchemin (aide), dans la police de Louenn
  let onglet = null;
  function aide(g, texte, k) { if (!(k > 0.01)) return; g.save(); g.font = '40px Parchemin'; const l = Math.max(380, g.measureText(texte).width + 150), h = l * 0.1 + 46, y = 1080 - 26 - h + (1 - lisse(k)) * 150; g.globalAlpha = lisse(k); if (onglet && onglet.width) g.drawImage(onglet, 960 - l / 2, y, l, h); g.fillStyle = '#3a2412'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, 960, y + h * 0.52); g.restore(); }

  /** démarre un jeu : { version, sons: [...], creer(ctx commun) -> { S(T, dt), aide, zone(x, y), appui(p), bouge(p), lache(p), touche() } } */
  async function lancer(J) {
    const cv = document.getElementById('c'), g = cv.getContext('2d'), A = '../../assets/', B = A + 'Théâtre du farfadet/';
    const ajuster = () => { const k = Math.min(innerWidth / W, innerHeight / H); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; }; addEventListener('resize', ajuster); ajuster();
    const noms = Th.NOMS.filter(n => !/livre|corde|gland/.test(n)); onglet = new Image(); const pOng = new Promise(r => { onglet.onload = onglet.onerror = r; }); onglet.src = G.ONGLET || A + 'Interface parchemin/onglet.webp?v=' + J.version;
    const [, modele, lab] = await Promise.all([Th.charger(B, '.webp', noms, J.version), Marionnette.charger(MARIONNETTES['Gnome de Noel']), Promise.resolve(G.LABIAL), pOng, Son.charger(B + 'sons/', J.sons, J.version), document.fonts ? document.fonts.load('40px Parchemin', 'Fais').catch(() => 0) : 0]);
    const jeu = J.creer({ modele, lab, Son, ouverture, message: (m) => { try { if (parent && parent !== G) parent.postMessage(m, '*'); } catch (e) { } } });
    const point = (ev) => { const b = cv.getBoundingClientRect(); return { x: (ev.clientX - b.left) * W / b.width, y: (ev.clientY - b.top) * H / b.height }; };
    let fige = /[?&]attendre=1/.test(location.search), T = 0, avant = 0, parti = false; const cache = {};
    const debut = (reste) => { if (parti) return; parti = true; Son.ctx(); if (jeu.debut) jeu.debut(reste || 0); };   // reste : ce qu'il reste à jouer du son de la vidéo
    cv.addEventListener('pointermove', (ev) => { const p = point(ev); if (jeu.bouge) jeu.bouge(p, T); cv.style.cursor = !fige && jeu.zone(p) ? 'pointer' : 'default'; });
    cv.addEventListener('pointerdown', (ev) => { Son.ctx(); if (!fige) { try { cv.setPointerCapture(ev.pointerId); } catch (e) { } jeu.appui(point(ev), T); } }); cv.addEventListener('pointerup', (ev) => { if (!fige && jeu.lache) jeu.lache(point(ev), T); });
    addEventListener('keydown', (ev) => { Son.ctx(); if (!fige && !ev.repeat && ['Enter', 'Space', 'KeyE'].includes(ev.code)) { ev.preventDefault(); jeu.touche(T); } });
    addEventListener('message', (ev) => { if (ev.data && ev.data.cadeau === 'go' && fige) { fige = false; avant = 0; debut(ev.data.reste); } });
    const pas = (dt) => { T += dt; const S = jeu.S(T, dt); S.t = T; Th.dessiner(g, S, { cache, def: 0.75 }); const k = jeu.aide ? jeu.aide(T) : null; if (k) { g.setTransform(1, 0, 0, 1, 0, 0); aide(g, k[0], k[1]); } };
    const boucle = (ts) => { const dt = Math.min(0.05, (ts - (avant || ts)) / 1000); avant = ts; if (!fige) pas(dt); requestAnimationFrame(boucle); };
    pas(0); G.theatre = { jeu, get T() { return T; }, figer(v) { fige = v; if (!v) { avant = 0; debut(); } }, pas(n, dt) { for (let i = 0; i < n; i++) pas(dt || 1 / 60); }, Son }; G.ecranPret = true; if (!fige) debut(); requestAnimationFrame(boucle);
    try { parent !== G && parent.postMessage({ cadeau: 'pret' }, '*'); } catch (e) { }
  }
  G.TheatreJeu = { lancer, Son, ouverture, aide };
})(window);
