/* Moteur de marionnettes photo « marionnette v2 » — Vidéo Noël Cassie et Roro
   Un seul fichier, sans dépendance. Fonctionne en file:// (images intégrées dans paquet.js).
   API principale :
     const modele = await Marionnette.charger(MARIONNETTES['Roromanus']);
     const m = modele.creer();               // une instance (on peut en créer plusieurs)
     m.jouer('marche'); m.expression('joie'); m.dire('Bonjour !'); m.vue='profil'; m.regard=1;
     m.maj(dt); m.dessiner(ctx, x, ySol, echelle);
*/
(function (G) {
  'use strict';
  const DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  // ------------------------------------------------------------ courbes (identiques au moteur Python du gnome)
  function ease(name, u) {
    u = clamp(u, 0, 1);
    switch (name) {
      case 'lin': return u;
      case 'in': return u * u * u;
      case 'out': return 1 - Math.pow(1 - u, 3);
      case 'pas': return 0;
      case 'rebond': { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
      case 'elastique': if (u === 0 || u === 1) return u; return Math.pow(2, -9 * u) * Math.sin((u * 9 - 0.75) * 2 * Math.PI / 3) + 1;
      case 'anticipe': { const c = 1.6; return (c + 1) * u * u * u - c * u * u; }
      case 'doux': return u * u * (3 - 2 * u);
      default: return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    }
  }
  function echantillon(keys, t, def) {
    if (!keys || !keys.length) return def;
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t >= a[0] && t < b[0]) {
        const e = a[2] || 'io';
        if (typeof a[1] !== 'number' || typeof b[1] !== 'number' || e === 'pas') return a[1];
        return a[1] + (b[1] - a[1]) * ease(e, (t - a[0]) / (b[0] - a[0]));
      }
    }
    return keys[keys.length - 1][1];
  }

  // ------------------------------------------------------------ synchro labiale (français, à partir du texte)
  const VOY = [['eau', 'O'], ['au', 'O'], ['ou', 'U'], ['oi', 'A'], ['ain', 'E'], ['ein', 'E'], ['an', 'A'], ['am', 'A'], ['en', 'A'], ['em', 'A'], ['on', 'O'], ['in', 'E'],
    ['a', 'A'], ['e', 'E'], ['i', 'E'], ['y', 'E'], ['o', 'O'], ['u', 'U']];
  const sansAccent = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  function syllabes(texte) {
    const out = []; const mots = texte.match(/[\wÀ-ÿ']+|[.,!?…;:]/g) || [];
    for (const m of mots) {
      if (',.;:'.includes(m)) { out.push(['repos', 0.20]); continue; }
      if ('!?'.includes(m)) { out.push(['repos', 0.26]); continue; }
      if (m === '…') { out.push(['repos', 0.42]); continue; }
      let w = sansAccent(m.toLowerCase()).replace(/'/g, '');
      if (w.length > 2 && 'stxe'.includes(w[w.length - 1]) && !'aeiouy'.includes(w[w.length - 2])) w = w.slice(0, -1);
      if (w.length > 2 && w.endsWith('es')) w = w.slice(0, -2);
      let i = 0;
      while (i < w.length) {
        let hit = null;
        for (const [g, v] of VOY) if (w.startsWith(g, i)) { hit = [g, v]; break; }
        if (hit) { out.push([hit[1], 0.12 + 0.02 * hit[0].length, 1]); i += hit[0].length; continue; }
        const c = w[i];
        if ('mbp'.includes(c)) out.push(['repos', 0.06]);
        else if ('fv'.includes(c)) out.push(['F', 0.06]);
        else if (c !== 'h') out.push(['sztdnlrgjkcqx'.includes(c) ? 'F' : 'E', 0.05]);
        i++;
      }
      out.push(['repos', 0.035]);
    }
    return out;
  }
  /** Transforme un texte en pistes de visèmes [[t, visème], ...] à partir de t0. duree (option) étire la phrase. */
  function pisteLabiale(texte, t0, duree) {
    const s = syllabes(texte); let tot = s.reduce((a, b) => a + b[1], 0);
    const k = duree ? duree / tot : 1; const keys = []; let t = t0;
    for (const [v, d, acc] of s) { keys.push([t, v, acc ? 1 : 0]); t += d * k; }
    keys.push([t, 'repos', 0]);
    return keys;
  }

  // ------------------------------------------------------------ expressions de visage (communes)
  const EXPRESSIONS = {
    'neutre': { oeilG: 'ouvert', sourcilG: 'neutre', oeilD: 'ouvert', sourcilD: 'neutre', humeur: 'neutre', joues: 0 },
    'sourire': { oeilG: 'ouvert', sourcilG: 'neutre', oeilD: 'ouvert', sourcilD: 'neutre', humeur: 'sourire', joues: 0.35 },
    'joie': { oeilG: 'plisse', sourcilG: 'haut', oeilD: 'plisse', sourcilD: 'haut', humeur: 'sourire', joues: 0.9 },
    'surprise': { oeilG: 'grand', sourcilG: 'haut', oeilD: 'grand', sourcilD: 'haut', humeur: 'neutre', joues: 0, bouche: 'O' },
    'colere': { oeilG: 'mi clos', sourcilG: 'colere', oeilD: 'mi clos', sourcilD: 'colere', humeur: 'boude', joues: 0.25 },
    'malice': { oeilG: 'mi clos', sourcilG: 'bas', oeilD: 'ouvert', sourcilD: 'haut', humeur: 'sourire', joues: 0.3 },
    'doute': { oeilG: 'mi clos', sourcilG: 'haut', oeilD: 'mi clos', sourcilD: 'bas', humeur: 'boude', joues: 0 },
    'tristesse': { oeilG: 'mi clos', sourcilG: 'triste', oeilD: 'mi clos', sourcilD: 'triste', humeur: 'boude', joues: 0 },
    'inquietude': { oeilG: 'grand', sourcilG: 'triste', oeilD: 'grand', sourcilD: 'triste', humeur: 'neutre', joues: 0 },
    'peur': { oeilG: 'grand', sourcilG: 'triste', oeilD: 'grand', sourcilD: 'triste', humeur: 'boude', joues: 0, bouche: 'E' },
    'fatigue': { oeilG: 'mi clos', sourcilG: 'bas', oeilD: 'mi clos', sourcilD: 'bas', humeur: 'neutre', joues: 0 },
    'clin d oeil': { oeilG: 'ouvert', sourcilG: 'haut', oeilD: 'ferme', sourcilD: 'bas', humeur: 'sourire', joues: 0.6 },
    'fierte': { oeilG: 'mi clos', sourcilG: 'haut', oeilD: 'mi clos', sourcilD: 'haut', humeur: 'sourire', joues: 0.2 },
  };

  // ------------------------------------------------------------ matrices 2D (a,b,c,d,e,f) comme le canvas
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const T = (x, y) => [1, 0, 0, 1, x, y];
  const R = (deg) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return [c, s, -s, c, 0, 0]; };
  const S = (x, y) => [x, 0, 0, y === undefined ? x : y, 0, 0];
  const app = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

  // ------------------------------------------------------------ chargement
  const REGISTRE = (G.MARIONNETTES = G.MARIONNETTES || {});
  function enregistrer(paquet) { REGISTRE[paquet.rig.nom] = paquet; return paquet; }
  function chargerImage(src) {
    return new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ko(new Error('image introuvable : ' + src)); im.src = src; });
  }
  async function charger(paquet, base) {
    if (typeof paquet === 'string') paquet = REGISTRE[paquet];
    const rig = paquet.rig; const imgs = {};
    const chemins = new Set();
    for (const v of Object.values(rig.vues)) {
      for (const p of v.parties) if (p.image) chemins.add(p.image);
      const vis = v.visage; if (vis) for (const grp of ['bouches', 'yeux', 'photos']) if (vis[grp]) for (const e of Object.values(vis[grp])) chemins.add(e.image);
      if (vis && vis.joues) chemins.add(vis.joues.image); if (vis && vis.cheveux) chemins.add(vis.cheveux.image);
    }
    for (const [nom, m] of Object.entries(rig.mains.images)) { chemins.add(m.fichier); if (m.sombre) chemins.add(m.sombre); }
    await Promise.all([...chemins].map(async (c) => {
      const src = (paquet.images && paquet.images[c]) || ((base || '') + c);
      imgs[c] = await chargerImage(src);
    }));
    return new Modele(rig, imgs);
  }

  // ------------------------------------------------------------ modèle (partagé) et instance
  class Modele {
    constructor(rig, imgs) {
      this.rig = rig; this.imgs = imgs; this.nom = rig.nom; this.vues = {};
      for (const [nv, V] of Object.entries(rig.vues)) {
        const parts = {}; for (const p of V.parties) parts[p.id] = p;
        const racine = { id: 'racine', pivot: [V.centre, V.sol] };
        const ordre = V.parties.slice().sort((a, b) => a.z - b.z);
        let top = 1e9; for (const p of V.parties) if (p.image) top = Math.min(top, p.y);
        const info = { V, parts, racine, ordre, hauteur: V.sol - top };
        // longueur de jambe (pour la foulée de marche)
        const c = parts['cuisse D'], pd = parts['pied D'];
        info.jambe = c && pd ? Math.hypot(pd.pivot[0] - c.pivot[0], pd.pivot[1] - c.pivot[1]) : info.hauteur * 0.45;
        this.vues[nv] = info;
      }
      this.vueDefaut = this.vues.face ? 'face' : Object.keys(this.vues)[0];   // v2.1 : marionnettes à vue unique (ex. profil seul)
      this.hauteur = this.vues[this.vueDefaut].hauteur;
      this.jambe = (this.vues.profil || this.vues[this.vueDefaut]).jambe;
    }
    creer(opts) { opts = Object.assign({}, opts || {}); if (!opts.vue || !this.vues[opts.vue]) opts.vue = this.vueDefaut; return new Instance(this, opts); }
    aVue(v) { return !!this.vues[v]; }
  }

  // jeu d'angles symétriques : en face/dos, G « vers l'extérieur » = +, D = − ; en profil (regard à gauche) « vers l'avant » = +
  const CLIPS = {};
  function S2(vue) { return vue === 'profil' ? { G: 1, D: 1 } : { G: 1, D: -1 }; }

  class Instance {
    constructor(modele, o) {
      this.m = modele; this.vue = o.vue || 'face'; this.regard = o.regard || 1; // 1 = regarde vers la droite de l'écran
      this.t = 0; this.clip = { nom: 'repos', t: 0, p: {} }; this.ancien = null; this.fondu = 0;
      this.phase = 0;                       // phase du cycle de marche/course (radians)
      this.surcharge = {};                  // poses manuelles {partie:{rot,x,y,sx,sy,opacite}}
      this.mains = {};                      // gestes imposés {G:'poing dos'}
      this.visage = Object.assign({}, EXPRESSIONS.neutre, { bouche: 'repos', photo: null });
      this.exprCible = Object.assign({}, this.visage); this.joues = 0;
      this.labiale = null;                  // piste de visèmes en cours
      this.clignement = { prochain: 1.5 + Math.random() * 2, fin: -1 };
      this.clignAuto = true; this.vie = 1;   // respiration / micro-mouvements
      this.flip = { t: 1, de: null, dur: 0.18 };
      this._vue = this.vue; this._regard = this.regard;
      this.opacite = 1; this.teinte = null;
    }
    // ---------------------------------------------------------- commandes
    jouer(nom, params, fondu) {
      if (!CLIPS[nom]) throw new Error('clip inconnu : ' + nom);
      if (this.clip.nom === nom && !params) return this;
      this.ancien = { pose: this._pose || {}, }; this.fondu = fondu === undefined ? 0.16 : fondu; this.fonduT = 0;
      this.clip = { nom, t: 0, p: params || {} }; return this;
    }
    parametres(p) { Object.assign(this.clip.p, p); return this; }
    expression(nom) {
      if (nom && nom.startsWith('photo:')) { this.visage.photo = nom.slice(6); return this; }
      const e = EXPRESSIONS[nom] || (this.m.rig.expressions || {})[nom];
      if (!e) throw new Error('expression inconnue : ' + nom);
      this.visage.photo = null; Object.assign(this.visage, { oeilG: e.oeilG, sourcilG: e.sourcilG, oeilD: e.oeilD, sourcilD: e.sourcilD, humeur: e.humeur });
      this.visage.boucheExpr = e.bouche || null; this.jouesCible = e.joues || 0; return this;
    }
    /** Fait parler : synchro labiale à partir du texte. duree en s (optionnel). Renvoie la durée réelle. */
    dire(texte, duree) {
      const keys = pisteLabiale(texte, this.t, duree);
      this.labiale = { keys, fin: keys[keys.length - 1][0] }; return this.labiale.fin - this.t;
    }
    /** Synchro labiale depuis un niveau audio (0..1) et une brillance (0..1), à appeler chaque image */
    niveauAudio(niv, brillance) {
      if (niv < 0.06) { this.visage.bouche = 'repos'; return; }
      const b = brillance === undefined ? 0.5 : brillance;
      this.visage.bouche = niv > 0.45 ? (b > 0.55 ? 'E' : 'A') : niv > 0.22 ? (b > 0.6 ? 'E' : b < 0.3 ? 'O' : 'A') : (b < 0.35 ? 'U' : 'F');
      this._audioT = this.t;
    }
    main(cote, geste) { if (geste) this.mains[cote] = geste; else delete this.mains[cote]; return this; }
    tourner(vue, regard) {
      if (vue && !this.m.aVue(vue)) vue = this.m.vueDefaut;
      const nv = vue || this.vue, nr = regard || this.regard;
      if (nv !== this.vue || nr !== this.regard) { this.flip = { t: 0, dur: this.flipDuree || 0.18, de: [this.vue, this.regard] }; this.vue = nv; this.regard = nr; }
      return this;
    }
    /** Choisit la vue selon une direction de déplacement (dx, dz) vue par la caméra (3D). dz>0 = vers la caméra */
    orienter(dx, dz) {
      const a = Math.atan2(dz, dx) / DEG; // 0 = droite, 90 = vers caméra, -90 = s'éloigne
      let vue = 'profil', regard = dx >= 0 ? 1 : -1;
      if (a > 50 && a < 130) vue = 'face'; else if (a < -50 && a > -130) vue = 'dos';
      return this.tourner(vue, vue === 'profil' ? regard : this.regard);
    }
    hauteur() { return this.m.vues[this.vue].hauteur; }

    // ---------------------------------------------------------- mise à jour
    maj(dt) {
      this.t += dt; this.clip.t += dt; if (this.fondu > 0) this.fonduT += dt;
      if (this.flip.t < this.flip.dur) this.flip.t += dt;
      // clignements
      if (this.clignAuto && this.t > this.clignement.prochain) { this.clignement.fin = this.t + 0.11 + Math.random() * 0.05; this.clignement.prochain = this.t + 2 + Math.random() * 3.5; if (Math.random() < 0.15) this.clignement.prochain = this.t + 0.35; }
      // joues
      this.joues = lerp(this.joues, this.jouesCible || 0, clamp(dt * 6, 0, 1));
      // bouche : labiale > audio > expression
      if (this.labiale) {
        if (this.t > this.labiale.fin) this.labiale = null;
        else this.visage.bouche = echantillon(this.labiale.keys, this.t, 'repos');
      }
      if (!this.labiale && !(this._audioT > this.t - 0.1)) this.visage.bouche = this.visage.boucheExpr || 'repos';
      // pose du clip
      const vue = this.vue;
      const f = CLIPS[this.clip.nom];
      let pose = f(this.clip.t, this, this.clip.p, vue, dt) || {};
      if (this.vie) pose = respiration(pose, this, vue);
      if (this.fondu > 0 && this.ancien && this.fonduT < this.fondu) pose = melanger(this.ancien.pose, pose, sm(this.fonduT / this.fondu));
      // surcharges manuelles (animations JSON, jeu)
      for (const [k, v] of Object.entries(this.surcharge)) pose[k] = Object.assign({}, pose[k] || {}, v);
      this._pose = pose;
      return this;
    }
    parle() { return !!this.labiale || this._audioT > this.t - 0.1; }

    // ---------------------------------------------------------- dessin
    /** Dessine la marionnette, pieds au point (x, y), échelle = pixels écran par unité du rig */
    dessiner(ctx, x, y, echelle, opt) {
      opt = opt || {};
      let vue = this.vue, regard = this.regard, sx = 1;
      if (this.flip.t < this.flip.dur) {   // retournement « papier »
        const u = this.flip.t / this.flip.dur;
        if (u < 0.5) { vue = this.flip.de[0]; regard = this.flip.de[1]; sx = Math.cos(u * Math.PI); } else sx = -Math.cos(u * Math.PI);
        sx = Math.max(sx, this.flipMin || 0.04);   // 2.5 : en 3D, la feuille ne se referme pas tout à fait
      }
      const info = this.m.vues[vue] || this.m.vues[this.m.vueDefaut]; const V = info.V;
      // seul le profil se retourne selon le regard ; face et dos restent tels quels (sauf opt.miroir)
      let flipX = 1;
      if (vue === 'profil' || V.regard) flipX = (V.regard || 'gauche') === 'gauche' ? -regard : regard;   // 2.5 : la vue 3-4 des armures se retourne aussi
      if (opt.miroir) flipX = -flipX;
      const pose = this._pose || {};
      const pr = pose.racine || {};
      let W0 = mul(opt.base || [1, 0, 0, 1, 0, 0], mul(T(x, y), S(echelle * sx * flipX * (pr.sx || 1), echelle * (pr.sy || 1))));
      W0 = mul(W0, T(pr.x || 0, pr.y || 0)); W0 = mul(W0, R(pr.rot || 0));
      const mats = { racine: W0 }; const piv = { racine: info.racine.pivot };
      const monde = (id) => {
        if (mats[id]) return mats[id];
        const p = info.parts[id]; if (!p) return W0;
        const par = p.parent, Wp = monde(par), pp = piv[par] || info.parts[par].pivot;
        const q = pose[id] || {};
        let M = mul(Wp, T(p.pivot[0] - pp[0] + (q.x || 0), p.pivot[1] - pp[1] + (q.y || 0)));
        M = mul(M, R((q.rot || 0) + (p.rot0 || 0)));
        if (q.sx !== undefined || q.sy !== undefined || q.s !== undefined) M = mul(M, S((q.s || 1) * (q.sx === undefined ? 1 : q.sx), (q.s || 1) * (q.sy === undefined ? 1 : q.sy)));
        mats[id] = M; piv[id] = p.pivot; return M;
      };
      ctx.save();
      const alphaG = this.opacite * (opt.opacite === undefined ? 1 : opt.opacite);
      for (const p of info.ordre) {
        const q = pose[p.id] || {}; const op = alphaG * (q.opacite === undefined ? 1 : q.opacite);
        if (op <= 0.003) continue;
        const M = monde(p.id);
        ctx.globalAlpha = op;
        // objet tenu (bâton, torche) : opt.avant[id](ctx, paume, poignet) dessiné juste avant la main, pour que les doigts passent dessus
        if (p.type === 'main') { this._dessinerMain(ctx, p, M, pose, info, opt.avant && opt.avant[p.id], op); continue; }
        const im = this.m.imgs[p.image];
        if (p.pli && q.pli) { this._dessinerPli(ctx, p, mul(M, T(p.x - p.pivot[0], p.y - p.pivot[1])), im, q.pli); }
        else {
          const D = mul(M, T(p.x - p.pivot[0], p.y - p.pivot[1]));
          ctx.setTransform(D[0], D[1], D[2], D[3], D[4], D[5]);
          ctx.drawImage(im, 0, 0, p.w, p.h);
        }
        if (p.id === 'tete' && V.visage) this._dessinerVisage(ctx, M, p, V.visage, vue, op);
      }
      ctx.restore();
      this._mats = mats; this._info = info;
    }
    _dessinerVisage(ctx, M, tete, vis, vue, op) {
      const D = mul(M, T(-tete.pivot[0], -tete.pivot[1]));
      ctx.setTransform(D[0], D[1], D[2], D[3], D[4], D[5]);
      const put = (e, a) => { if (!e) return; const im = this.m.imgs[e.image]; if (a !== undefined) ctx.globalAlpha = op * a; ctx.drawImage(im, e.x, e.y, e.w, e.h); if (a !== undefined) ctx.globalAlpha = op; };
      const v = this.visage;
      const cligne = this.t < this.clignement.fin;
      if (vue === 'face') {
        if (v.photo && vis.photos && vis.photos[v.photo]) { put(vis.photos[v.photo]); put(vis.cheveux); return; }
        const b = v.bouche + ' ' + (v.humeur || 'neutre');
        if (b !== 'repos neutre') put(vis.bouches[b] || vis.bouches[v.bouche + ' neutre']);
        for (const c of ['G', 'D']) {
          let oe = v['oeil' + c], so = v['sourcil' + c];
          if (cligne) oe = 'ferme';
          const k = c + ' ' + oe + ' ' + so;
          if (k !== c + ' ouvert neutre') put(vis.yeux[k]);
        }
        if (this.joues > 0.01) put(vis.joues, this.joues);
      } else if (vue === 'profil') {
        if (v.bouche && v.bouche !== 'repos') put(vis.bouches[v.bouche]);
        let oe = cligne ? 'ferme' : v.oeilD;
        if (oe && oe !== 'ouvert') put(vis.yeux[oe]);
      }
    }
    _dessinerMain(ctx, p, M, pose, info, avant, op) {
      const cote = p.id.slice(-1);
      const geste = this.mains[cote] || (pose['main ' + cote] && pose['main ' + cote].geste) || p.defaut;
      const mi = this.m.rig.mains.images[geste] || this.m.rig.mains.images[p.defaut];
      const im = this.m.imgs[p.sombre && mi.sombre ? mi.sombre : mi.fichier];
      const ech = this.m.rig.mains.echelle * (mi.echelle || 1);
      let axe = mi.axe, px = mi.pivot[0], py = mi.pivot[1];
      const q = pose['main ' + cote] || {};
      let rot = (p.dir0 || 0) - (p.miroir ? 180 - axe : axe) + (q.rot || 0);
      let D = mul(M, R(rot));
      D = mul(D, S(p.miroir ? -ech : ech, ech));
      D = mul(D, T(-px, -py));
      if (avant) {
        const ap = (x, y) => [D[0] * x + D[2] * y + D[4], D[1] * x + D[3] * y + D[5]];
        ctx.save(); avant(ctx, ap(mi.taille[0] * 0.5, mi.taille[1] * 0.42), ap(px, py)); ctx.restore(); ctx.globalAlpha = op;
      }
      ctx.setTransform(D[0], D[1], D[2], D[3], D[4], D[5]);
      ctx.drawImage(im, 0, 0, mi.taille[0], mi.taille[1]);
    }
    _dessinerPli(ctx, p, D0, im, pli) {
      // pointe souple (bonnet du gnome) : cisaillement progressif au-dessus de la ligne p.pli (comme le moteur Python v1)
      const yb = (p.pli - p.y) / p.h * im.height, syr = p.h / im.height, n = 30, h = yb / n;
      ctx.setTransform(D0[0], D0[1], D0[2], D0[3], D0[4], D0[5]);
      ctx.drawImage(im, 0, yb, im.width, im.height - yb, 0, yb * syr, p.w, (im.height - yb) * syr);
      for (let i = 0; i < n; i++) {
        const y0 = i * h, u = Math.max(0, (yb - (y0 + h / 2)) / yb);
        const dx = Math.pow(u, 1.7) * pli;
        const Dm = mul(D0, T(dx, 0));
        ctx.setTransform(Dm[0], Dm[1], Dm[2], Dm[3], Dm[4], Dm[5]);
        ctx.drawImage(im, 0, y0, im.width, h + 1, 0, y0 * syr, p.w, (h + 1) * syr);
      }
    }
    /** Point d'une partie à l'écran (dernier dessin) : utile pour tenir un objet, placer une bulle… */
    pointEcran(partie, local) {
      if (!this._mats || !this._mats[partie]) return null;
      const p = this._info.parts[partie]; const l = local || [0, 0];
      const M = this._mats[partie]; return app(M, l[0], l[1]);
    }
  }

  // ------------------------------------------------------------ mélange de poses
  function melanger(a, b, u) {
    const out = {}; const ids = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const id of ids) {
      const pa = a[id] || {}, pb = b[id] || {}; const o = {};
      for (const k of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
        const va = pa[k], vb = pb[k];
        if (typeof va === 'number' || typeof vb === 'number') { const d = (k === 'sx' || k === 'sy' || k === 's' || k === 'opacite') ? 1 : 0; o[k] = lerp(va === undefined ? d : va, vb === undefined ? d : vb, u); }
        else o[k] = u < 0.5 && va !== undefined ? va : vb;
      }
      out[id] = o;
    }
    return out;
  }
  function add(p, id, k, v) { p[id] = p[id] || {}; p[id][k] = (p[id][k] || 0) + v; }
  function respiration(p, m, vue) {
    const t = m.t, k = m.vie; const s = S2(vue);
    const b = Math.sin(t * 2 * Math.PI / 3.4);
    p.torse = p.torse || {}; p.torse.sy = (p.torse.sy || 1) * (1 + 0.006 * b * k);
    add(p, 'tete', 'rot', k * (0.9 * Math.sin(t * 1.23) + 0.5 * Math.sin(t * 0.71 + 1)));
    add(p, 'bras haut G', 'rot', k * s.G * 0.8 * (b + 0.3)); add(p, 'bras haut D', 'rot', k * s.D * 0.8 * (b + 0.3));
    return p;
  }

  // ------------------------------------------------------------ clips procéduraux
  // Chaque clip renvoie une pose {partie:{rot,x,y,sx,sy}}. Les unités de x,y sont celles du rig.
  const H = (m) => m.m.hauteur;     // hauteur du personnage en unités rig
  CLIPS.repos = (t, m, p, vue) => {
    const s = S2(vue); const P = {};
    if (vue === 'profil') { P['bras haut D'] = { rot: 3 }; P['bras haut G'] = { rot: -4 }; P['avant bras D'] = { rot: 6 }; P['avant bras G'] = { rot: 8 }; }
    else { P['bras haut G'] = { rot: s.G * 2 }; P['bras haut D'] = { rot: s.D * 2 }; P['avant bras G'] = { rot: s.G * -3 }; P['avant bras D'] = { rot: s.D * -3 }; }
    P.racine = { y: Math.sin(t * 2 * Math.PI / 3.4) * H(m) * 0.0015 };
    return P;
  };
  function marcheProfil(m, ph, amp, course) {
    const P = {}; const A = course ? 38 : 24; const K = course ? 95 : 48;
    for (const [c, o] of [['D', 0], ['G', Math.PI]]) {
      const f = ph + o;
      const hip = A * Math.sin(f) * amp;
      const knee = -amp * (4 + K * Math.pow(Math.max(0, Math.cos(f - 0.35)), 2) + (course ? 10 : 0));
      const foot = -(hip + knee) * 0.85 + amp * 14 * Math.max(0, -Math.sin(f + 0.4));
      P['cuisse ' + c] = { rot: hip + (course ? 8 : 0) * amp }; P['tibia ' + c] = { rot: knee }; P['pied ' + c] = { rot: foot };
      const arm = -(course ? 34 : 18) * Math.sin(f) * amp;
      P['bras haut ' + c] = { rot: arm + (course ? 6 : 2) };
      P['avant bras ' + c] = { rot: (course ? 75 : 10) * amp + Math.max(0, arm) * 0.6 };
    }
    const lean = (course ? 9 : 2.5) * amp;
    P.bassin = { rot: -lean * 0.3 };   // v2.1 : penché vers l'avant (avant = rotation − pour le buste)
    P.torse = { rot: -lean + 1.2 * Math.sin(2 * ph) * amp };
    P.tete = { rot: lean * 0.8 - 1.0 * Math.sin(2 * ph) * amp };
    P.racine = { y: -m.m.hauteur * (course ? 0.022 : 0.012) * amp * Math.abs(Math.cos(ph)) + m.m.hauteur * (course ? 0.02 : 0.004) * amp };
    return P;
  }
  function marcheFace(m, ph, amp, course, vue) {
    const P = {}; const s = S2(vue); const Hh = m.m.hauteur; const lift = Hh * (course ? 0.05 : 0.025) * amp;
    for (const [c, o] of [['G', 0], ['D', Math.PI]]) {
      const up = Math.max(0, Math.sin(ph + o));
      P['cuisse ' + c] = { y: -lift * up, rot: s[c] * 2.5 * amp * up };
      P['tibia ' + c] = { rot: -s[c] * 4 * amp * up };
      P['pied ' + c] = { rot: s[c] * 1.5 * amp * up, sy: 1 - 0.04 * up * amp };
      const arm = Math.sin(ph + o + Math.PI);
      P['bras haut ' + c] = { rot: s[c] * (4 + 4 * arm) * amp * (course ? 2 : 1) };
      P['avant bras ' + c] = { rot: s[c] * -(course ? 40 : 8) * amp };
    }
    P.racine = { x: Hh * 0.006 * Math.sin(ph) * amp, y: -Hh * 0.008 * amp * Math.abs(Math.sin(ph)), rot: 1.6 * Math.sin(ph) * amp };
    P.torse = { rot: -1.4 * Math.sin(ph) * amp }; P.tete = { rot: -0.8 * Math.sin(ph) * amp };
    return P;
  }
  /** marche : p.vitesse (unités rig / s, 0 = sur place à cadence normale) ou p.phase fournie par le jeu */
  CLIPS.marche = (t, m, p, vue, dt) => {
    const fou = 4 * m.m.jambe * Math.sin(24 * DEG);    // foulée d'un cycle complet
    if (p.phase === undefined) m.phase += dt * (p.vitesse ? (p.vitesse / fou) * 2 * Math.PI : 2 * Math.PI / 1.05);
    const ph = p.phase === undefined ? m.phase : p.phase; const amp = p.amplitude === undefined ? 1 : p.amplitude;
    return vue === 'profil' ? marcheProfil(m, ph, amp, false) : marcheFace(m, ph, amp, false, vue);
  };
  CLIPS.course = (t, m, p, vue, dt) => {
    const fou = 4 * m.m.jambe * Math.sin(38 * DEG) * 1.25;
    if (p.phase === undefined) m.phase += dt * (p.vitesse ? (p.vitesse / fou) * 2 * Math.PI : 2 * Math.PI / 0.62);
    const ph = p.phase === undefined ? m.phase : p.phase; const amp = p.amplitude === undefined ? 1 : p.amplitude;
    return vue === 'profil' ? marcheProfil(m, ph, amp, true) : marcheFace(m, ph, amp, true, vue);
  };
  /** saut : p.etat = 'elan' | 'monte' | 'descend' | 'atterrit' (le jeu le pilote selon la vitesse verticale) */
  CLIPS.saut = (t, m, p, vue) => {
    const e = p.etat || 'monte'; const Hh = m.m.hauteur; const s = S2(vue); const P = {};
    if (vue === 'profil') {
      if (e === 'elan' || e === 'atterrit') {
        const k = e === 'atterrit' ? clamp(1 - t / 0.18, 0, 1) : clamp(t / 0.08, 0, 1);
        for (const c of ['D', 'G']) { P['cuisse ' + c] = { rot: 38 * k }; P['tibia ' + c] = { rot: -72 * k }; P['pied ' + c] = { rot: 34 * k }; P['bras haut ' + c] = { rot: -30 * k }; P['avant bras ' + c] = { rot: 20 * k }; }
        P.racine = { y: Hh * 0.07 * k }; P.torse = { rot: -14 * k }; P.tete = { rot: 10 * k };
      } else if (e === 'monte') {
        P['cuisse D'] = { rot: 55 }; P['tibia D'] = { rot: -85 }; P['pied D'] = { rot: 20 };
        P['cuisse G'] = { rot: -12 }; P['tibia G'] = { rot: -25 }; P['pied G'] = { rot: 25 };
        P['bras haut D'] = { rot: 150 }; P['avant bras D'] = { rot: 15 }; P['bras haut G'] = { rot: -45 }; P['avant bras G'] = { rot: 25 };
        P.torse = { rot: -4 }; P.tete = { rot: -6 };
      } else {
        P['cuisse D'] = { rot: 25 }; P['tibia D'] = { rot: -30 }; P['pied D'] = { rot: 5 };
        P['cuisse G'] = { rot: -8 }; P['tibia G'] = { rot: -12 }; P['pied G'] = { rot: 10 };
        P['bras haut D'] = { rot: 110 + 8 * Math.sin(t * 18) }; P['avant bras D'] = { rot: 20 }; P['bras haut G'] = { rot: 60 + 8 * Math.sin(t * 18 + 1) }; P['avant bras G'] = { rot: 30 };
        P.torse = { rot: 4 }; P.tete = { rot: 4 };
      }
    } else {
      if (e === 'elan' || e === 'atterrit') {
        const k = e === 'atterrit' ? clamp(1 - t / 0.18, 0, 1) : clamp(t / 0.08, 0, 1);
        for (const c of ['G', 'D']) { P['cuisse ' + c] = { rot: s[c] * 8 * k }; P['tibia ' + c] = { rot: -s[c] * 14 * k }; P['pied ' + c] = { rot: s[c] * 6 * k }; P['bras haut ' + c] = { rot: s[c] * 18 * k }; }
        P.racine = { y: Hh * 0.05 * k, sy: 1 - 0.05 * k, sx: 1 + 0.03 * k };
      } else if (e === 'monte') {
        for (const c of ['G', 'D']) { P['bras haut ' + c] = { rot: s[c] * 150 }; P['avant bras ' + c] = { rot: s[c] * 15 }; P['cuisse ' + c] = { rot: -s[c] * 4, y: -Hh * 0.03 }; P['tibia ' + c] = { rot: s[c] * 6 }; }
        P.racine = { sy: 1.03, sx: 0.98 };
      } else {
        for (const c of ['G', 'D']) { P['bras haut ' + c] = { rot: s[c] * (75 + 10 * Math.sin(t * 16)) }; P['avant bras ' + c] = { rot: s[c] * 25 }; P['cuisse ' + c] = { rot: s[c] * 5 }; }
      }
    }
    return P;
  };
  /** Pose libre : p.pose = {partie:{rot,..}} (pour l'éditeur et les animations) */
  CLIPS.pose = (t, m, p) => JSON.parse(JSON.stringify(p.pose || {}));
  function bras(P, vue, c, haut, avant, geste, m) { const s = S2(vue)[c]; P['bras haut ' + c] = { rot: s * haut }; P['avant bras ' + c] = { rot: s * avant }; if (geste) P['main ' + c] = { geste }; }
  CLIPS.salut = (t, m, p, vue) => {
    const P = CLIPS.repos(t, m, p, vue); const c = p.cote || 'D'; const w = Math.sin(t * 2 * Math.PI * 2.1);
    const k = sm(t / 0.3);
    if (vue === 'profil') bras(P, vue, 'D', 160 * k, (10 + 22 * w) * k, 'ouverte dos', m);
    else bras(P, vue, c, 112 * k, (52 + 24 * w) * k, vue === 'dos' ? 'ouverte dos' : 'ouverte paume', m);
    P.tete = { rot: (c === 'D' ? -4 : 4) * k }; P.torse = { rot: (c === 'D' ? 2 : -2) * k };
    return P;
  };
  CLIPS.parle = (t, m, p, vue) => {
    const P = CLIPS.repos(t, m, p, vue);
    const g = Math.sin(t * 1.7) * 0.5 + 0.5, h = Math.sin(t * 1.1 + 2) * 0.5 + 0.5;
    if (vue === 'profil') { bras(P, vue, 'D', 18 + 28 * g, 55 + 30 * h, 'ouverte dos'); }
    else { bras(P, vue, 'D', 16 + 10 * g, -(92 + 24 * h), vue === 'face' ? 'ouverte paume' : 'ouverte dos'); bras(P, vue, 'G', 4 + 3 * h, -(6 + 8 * g)); }
    const nod = m.labiale ? 2.2 * Math.sin(t * 9) : 0;
    P.tete = { rot: 2.5 * Math.sin(t * 1.3) + nod }; P.torse = { rot: 1.2 * Math.sin(t * 0.9) };
    return P;
  };
  CLIPS.joie = (t, m, p, vue) => {
    const P = {}; const Hh = m.m.hauteur; const c = (t % 0.62) / 0.62; const up = Math.sin(c * Math.PI);
    for (const s of ['G', 'D']) bras(P, vue, s, vue === 'profil' ? (s === 'D' ? 165 : 150) : 160 - 15 * up, 10 + 15 * up, vue === 'profil' ? 'poing dos' : 'poing paume');
    P.racine = { y: -Hh * 0.06 * up, sy: 1 + 0.03 * up };
    if (vue === 'profil') { for (const s of ['G', 'D']) { P['cuisse ' + s] = { rot: 20 * up }; P['tibia ' + s] = { rot: -40 * up }; } }
    else { for (const s of ['G', 'D']) { const k = S2(vue)[s]; P['cuisse ' + s] = { rot: k * 6 * up }; P['tibia ' + s] = { rot: -k * 10 * up }; } }
    P.tete = { rot: 4 * Math.sin(t * 7) };
    return P;
  };
  CLIPS.victoire = (t, m, p, vue) => {
    const P = CLIPS.repos(t, m, p, vue); const k = ease('rebond', t / 0.45);
    if (vue === 'profil') { bras(P, vue, 'D', 168 * k, 8, 'poing dos'); bras(P, vue, 'G', 150 * k, 10, 'poing dos'); }
    else { bras(P, vue, 'G', 165 * k, 10 * k, 'poing paume'); bras(P, vue, 'D', 165 * k, 10 * k, 'poing paume'); }
    P.racine = { y: -m.m.hauteur * 0.01 * Math.abs(Math.sin(t * 6)) * k }; P.tete = { rot: 3 * Math.sin(t * 5) };
    return P;
  };
  CLIPS.tristesse = (t, m, p, vue) => {
    const P = CLIPS.repos(t, m, p, vue); const k = sm(t / 0.8);
    if (vue === 'profil') { P.torse = { rot: 7 * k }; P.tete = { rot: 14 * k }; bras(P, vue, 'D', -4 * k, 2, null); }
    else { P.tete = { rot: 6 * k, y: m.m.hauteur * 0.006 * k }; P.torse = { sy: 1 - 0.015 * k }; bras(P, vue, 'G', -2 * k, -2, null); bras(P, vue, 'D', -2 * k, -2, null); }
    P.racine = { y: m.m.hauteur * 0.006 * k };
    return P;
  };
  CLIPS.colere = (t, m, p, vue) => {
    const P = {}; const sh = Math.sin(t * 38) * 1.2;
    if (vue === 'profil') { bras(P, vue, 'D', -18, 85, 'poing dos'); bras(P, vue, 'G', -20, 85, 'poing dos'); P.torse = { rot: 5 + sh * 0.3 }; P.tete = { rot: 4 }; }
    else { bras(P, vue, 'G', 22 + sh, -100, 'poing paume'); bras(P, vue, 'D', 22 - sh, -100, 'poing paume'); P.tete = { rot: sh * 0.5 }; }
    const stomp = Math.max(0, Math.sin(t * 2 * Math.PI * 1.3)); P['cuisse D'] = { y: -m.m.hauteur * 0.02 * stomp };
    return P;
  };
  CLIPS.surprise = (t, m, p, vue) => {
    const P = {}; const k = ease('rebond', t / 0.25);
    if (vue === 'profil') { bras(P, vue, 'D', 70 * k, 40 * k, 'ouverte dos'); bras(P, vue, 'G', 50 * k, 40 * k, 'ouverte dos'); P.torse = { rot: -6 * k }; P.tete = { rot: -6 * k }; }
    else { bras(P, vue, 'G', 55 * k, 70 * k, vue === 'face' ? 'ouverte paume' : 'ouverte dos'); bras(P, vue, 'D', 55 * k, 70 * k, vue === 'face' ? 'ouverte paume' : 'ouverte dos'); }
    P.racine = { y: -m.m.hauteur * 0.03 * Math.sin(clamp(t / 0.3, 0, 1) * Math.PI) };
    return P;
  };
  CLIPS.reflechit = (t, m, p, vue) => {
    const P = CLIPS.repos(t, m, p, vue); const k = sm(t / 0.5);
    if (vue === 'profil') { bras(P, vue, 'D', 25 * k, 120 * k, 'poing cote'); P.tete = { rot: -5 * k }; }
    else { bras(P, vue, 'D', 6 * k, -150 * k, vue === 'face' ? 'poing cote' : 'poing dos'); bras(P, vue, 'G', 10 * k, -95 * k, null); P.tete = { rot: 6 * k + 1.5 * Math.sin(t * 1.4) }; }
    return P;
  };
  CLIPS.pousse = (t, m, p, vue, dt) => {
    const P = vue === 'profil' ? marcheProfil(m, (m.phase += dt * 3.4), 0.55, false) : marcheFace(m, (m.phase += dt * 3.4), 0.5, false, vue);
    if (vue === 'profil') { bras(P, vue, 'D', 82, 12, 'ouverte dos'); bras(P, vue, 'G', 78, 16, 'ouverte dos'); P.torse = { rot: -15 }; P.tete = { rot: 10 }; P.bassin = { rot: -4 }; }
    else { bras(P, vue, 'G', 25, -40, 'ouverte paume'); bras(P, vue, 'D', 25, -40, 'ouverte paume'); }
    return P;
  };
  CLIPS.ramasse = (t, m, p, vue) => {
    const P = {}; const k = Math.sin(clamp(t / 1.1, 0, 1) * Math.PI); const Hh = m.m.hauteur;
    if (vue === 'profil') {
      P.torse = { rot: -38 * k }; P.tete = { rot: 12 * k }; P.racine = { y: Hh * 0.08 * k };
      for (const c of ['D', 'G']) { P['cuisse ' + c] = { rot: 45 * k }; P['tibia ' + c] = { rot: -70 * k }; P['pied ' + c] = { rot: 25 * k }; }
      bras(P, vue, 'D', 50 * k, 10 * k, k > 0.6 ? 'poing dos' : 'ouverte dos');
    } else {
      P.racine = { y: Hh * 0.07 * k }; P.tete = { rot: 4 * k };
      for (const c of ['G', 'D']) { const s = S2(vue)[c]; P['cuisse ' + c] = { rot: s * 14 * k }; P['tibia ' + c] = { rot: -s * 26 * k }; P['pied ' + c] = { rot: s * 10 * k }; }
      bras(P, vue, 'D', -10 * k, -25 * k, k > 0.6 ? 'poing paume' : null);
    }
    return P;
  };
  CLIPS.pointe = (t, m, p, vue) => {
    const P = CLIPS.repos(t, m, p, vue); const k = ease('rebond', t / 0.35);
    const geste = (m.m.rig.mains.images.index ? 'index' : (vue === 'face' ? 'plate pouce' : 'ouverte dos'));
    if (vue === 'profil') bras(P, vue, 'D', 85 * k, 0, geste); else bras(P, vue, 'D', 90 * k, -5 * k, geste);
    return P;
  };
  CLIPS.danse = (t, m, p, vue) => {
    const P = {}; const b = t * 2 * Math.PI * 1.05; const Hh = m.m.hauteur;
    bras(P, vue, 'G', 60 + 50 * Math.sin(b), -40 + 30 * Math.sin(b * 2)); bras(P, vue, 'D', 60 + 50 * Math.sin(b + Math.PI), -40 + 30 * Math.sin(b * 2 + 1));
    P.racine = { y: -Hh * 0.015 * Math.abs(Math.sin(b)), rot: 3 * Math.sin(b) }; P.tete = { rot: 6 * Math.sin(b + 0.5) }; P.torse = { rot: -3 * Math.sin(b) };
    const s = S2(vue);
    P['cuisse G'] = { y: -Hh * 0.02 * Math.max(0, Math.sin(b)) }; P['cuisse D'] = { y: -Hh * 0.02 * Math.max(0, -Math.sin(b)) };
    return P;
  };
  CLIPS.chute = (t, m, p, vue) => {   // tombe en arrière (dégâts / glissade)
    const P = {}; const k = ease('out', t / 0.35);
    if (vue === 'profil') { P.racine = { rot: -55 * k, y: m.m.hauteur * 0.25 * k }; bras(P, vue, 'D', 120 * k, 30, 'ouverte dos'); bras(P, vue, 'G', 100 * k, 30, 'ouverte dos'); P['cuisse D'] = { rot: 50 * k }; P['tibia D'] = { rot: -30 * k }; }
    else { P.racine = { y: m.m.hauteur * 0.03 * k }; bras(P, vue, 'G', 70 * k, 60 * k); bras(P, vue, 'D', 70 * k, 60 * k); P.tete = { rot: 8 * Math.sin(t * 20) * (1 - k) }; }
    return P;
  };

  // ------------------------------------------------------------ lecteur d'animation JSON (format partagé avec le gnome)
  /** Applique une animation (format JSON des fichiers animations/) à l'instance au temps t. */
  function appliquerAnimation(inst, A, t) {
    const pistes = A.pistes || {}; const surch = {};
    for (const [cle, keys] of Object.entries(pistes)) {
      const i = cle.lastIndexOf('.'); const part = cle.slice(0, i), ch = cle.slice(i + 1);
      if (part === 'camera') continue;
      const v = echantillon(keys, t, null); if (v === null || v === undefined) continue;
      if (part === 'marionnette') {
        if (ch === 'vue' && v !== inst.vue) inst.tourner(v, inst.regard);
        else if (ch === 'regard' && v !== inst.regard) inst.tourner(inst.vue, v);
        else if (ch === 'clip' && v !== inst.clip.nom) inst.jouer(v);
        else if (ch === 'expression') { if (inst._derExpr !== v) { inst.expression(v); inst._derExpr = v; } }
        continue;
      }
      if (ch === 'geste') { inst.main(part.slice(-1), v); continue; }
      (surch[part] = surch[part] || {})[ch] = v;
    }
    // expressions / dialogues datés
    for (const [te, nom] of (A.expressions || [])) if (te <= t && te > (inst._tA === undefined ? -1 : inst._tA)) inst.expression(nom);
    for (const d of (A.dialogues || [])) if (d.t <= t && d.t > (inst._tA === undefined ? -1 : inst._tA)) inst.dire(d.texte, d.duree);
    for (const c of (A.clips || [])) if (c[0] <= t && c[0] > (inst._tA === undefined ? -1 : inst._tA)) inst.jouer(c[1], c[2]);
    inst._tA = t; inst.surcharge = surch;
  }
  function camera(A, t) {
    const p = A.pistes || {};
    return { x: echantillon(p['camera.x'], t, null), y: echantillon(p['camera.y'], t, null), zoom: echantillon(p['camera.zoom'], t, 1), fondu: echantillon(p['camera.fondu'], t, 0) };
  }

  G.Marionnette = { charger, enregistrer, Modele, Instance, CLIPS, EXPRESSIONS, ease, echantillon, syllabes, pisteLabiale, appliquerAnimation, camera, version: '2.2' };
})(typeof window !== 'undefined' ? window : globalThis);
