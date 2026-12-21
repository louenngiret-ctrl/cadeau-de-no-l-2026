"""Écran titre 1.1 : intro Whippin World (sans « Chapitre 0 »), sous-titres loufoques qui surgissent un par un,
puis tout brûle comme du papier (shader « Burn Dissolve » de Francisco Cidade, porté en numpy) et laisse le rideau,
figé à la fin (raccord pour la vidéo du théâtre du farfadet)."""
import subprocess, wave, numpy as np, cv2
from PIL import Image

UP = '/mnt/user-data/uploads/'
INTRO = UP + '16625557-Intro_mais_avec_chapitre_0_a_enlever.mp4'
SON = UP + '7e8f3393-bruitage_apparition_texte.mp3'
W, H, FPS = 1920, 1080, 25
COUPE = 168 / FPS            # 6,72 s : le logo est écrit, avant qu'il ne remonte pour « Chapitre 0 »
DUREE_B = 9.8                # sous-titres + brûlure + arrêt sur le rideau
T_BRULE, D_BRULE = 5.0, 2.8
MONTEE = 210                 # le logo remonte pour laisser la place aux sous-titres

logo = cv2.imread('logo.png')
rideau = cv2.imread('rideau.png').astype(np.float32) / 255


def charger(nom, k):
    im = Image.open(UP + nom).convert('RGBA'); im = np.array(im).astype(np.float32) / 255
    im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    im[..., :3] = im[..., :3][..., ::-1]           # RVB -> BVR (OpenCV)
    return np.clip(im, 0, 1)


#        image,                 échelle, centre,       pente, apparition (s), son (s dans le fichier de bruitages)
MOTS = [('ed28e8a8-image.png', 1.5, (960, 592), -2.0, 0.55, 0.30),   # hors série
        ('59f513a4-image.png', 1.45, (755, 724), -5.0, 1.15, 1.72),  # spécial
        ('689f9034-image.png', 1.5, (1215, 718), 4.0, 1.55, 3.08),   # Noël
        ('38a3788a-image.png', 1.55, (615, 856), 3.0, 2.15, 4.32),   # For
        ('cceff49e-image.png', 1.15, (858, 850), -6.0, 2.50, 5.62),  # the
        ('97d4b46e-image.png', 1.55, (1210, 860), 2.0, 2.85, 6.92),  # Girlssss
        ('9e172acc-image.png', 1.45, (960, 988), -2.0, 3.55, 9.52)]  # YAAAAAAA
SPR = [charger(m[0], m[1]) for m in MOTS]
T_YAA = MOTS[-1][4]


def poser(img, spr, cx, cy, ech, rot, alpha):
    if ech <= 0.02 or alpha <= 0: return
    h, w = spr.shape[:2]; L = int(np.hypot(w, h) * ech / 2) + 4
    x0, y0 = int(cx) - L, int(cy) - L
    M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, ech); M[0, 2] += L - w / 2; M[1, 2] += L - h / 2
    loc = cv2.warpAffine(spr, M, (2 * L, 2 * L), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    a0, b0 = max(0, x0), max(0, y0); a1, b1 = min(W, x0 + 2 * L), min(H, y0 + 2 * L)
    if a1 <= a0 or b1 <= b0: return
    l = loc[b0 - y0:b1 - y0, a0 - x0:a1 - x0]; a = l[..., 3:4] * alpha
    img[b0:b1, a0:a1] = img[b0:b1, a0:a1] * (1 - a) + l[..., :3] * a


def papier(t):
    """L'image avant la brûlure : le logo qui remonte, les mots qui surgissent, la secousse du YAAAA."""
    u = min(1, t / 0.5); u = u * u * (3 - 2 * u); dy = -MONTEE * u
    sx = sy = 0.0
    if t > T_YAA: q = t - T_YAA; amp = 16 * np.exp(-q * 7); sx, sy = amp * np.sin(q * 61), amp * np.cos(q * 47)
    M = np.float32([[1, 0, sx], [0, 1, dy + sy]])
    img = cv2.warpAffine(logo, M, (W, H), borderValue=(0, 0, 0)).astype(np.float32) / 255
    for i, (nom, k, (cx, cy), pente, ta, _) in enumerate(MOTS):
        q = t - ta
        if q < 0: continue
        if i == len(MOTS) - 1:   # le YAAAA s'écrase sur l'écran
            ech = 1 + 0.7 * np.exp(-q * 14) * np.cos(q * 20); rot = pente + 6 * np.exp(-q * 10)
        else:                    # rebond élastique, petite rotation qui se pose
            ech = 1 - np.exp(-q * 16) * np.cos(q * 26); rot = pente + (14 if i % 2 else -14) * np.exp(-q * 12)
        rot += 1.3 * np.sin(t * 2 * np.pi * 1.1 + i * 1.7); ech *= 1 + 0.012 * np.sin(t * 2 * np.pi * 0.9 + i)
        poser(img, SPR[i], cx + sx, cy + sy, ech, rot, min(1, q / 0.04))
    return img


# ---------------------------------------------------------------- le shader de brûlure, porté en numpy
def hash21(x, y):
    p = np.stack([x, y, x], -1) * 0.1031; p = p - np.floor(p)
    d = (p * (p[..., [1, 2, 0]] + 33.33)).sum(-1, keepdims=True); p = p + d
    r = (p[..., 0] + p[..., 1]) * p[..., 2]; return r - np.floor(r)


def vnoise(x, y):
    ix, iy = np.floor(x), np.floor(y); fx, fy = x - ix, y - iy
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = hash21(ix, iy), hash21(ix + 1, iy); c, d = hash21(ix, iy + 1), hash21(ix + 1, iy + 1)
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy


def fbm(x, y):
    s, a = 0, 0.5
    for _ in range(5): s = s + a * vnoise(x, y); x, y = x * 2.03 + 17.1, y * 2.03 + 17.1; a *= 0.5
    return s


uy, ux = np.mgrid[0:H, 0:W].astype(np.float32); ux = (ux + 0.5) / W; uy = (uy + 0.5) / H
px, py = ux * W / H, uy
F = fbm(px * 4.5 + 1.7, py * 4.5 + 1.7) * 0.55 + np.hypot(ux * 1.333 - 0.0, uy - 1.0) * 0.62   # le feu part du coin bas gauche
SCORCH = 0.65 + 0.35 * fbm(px * 22, py * 22)
EMBER_W, CHAR_W, SPARKS = 0.035, 0.09, 0.8


def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def bruler(col, t, temps):
    d = F - (t * 1.75 - 0.2)
    alpha = ss(0, 0.006, d); chr_ = 1 - ss(0, CHAR_W, d); ember = 1 - ss(0, EMBER_W, d)
    sc = (chr_ * SCORCH)[..., None]
    col = col * (1 - sc) + (col * np.float32([0.12, 0.15, 0.22]) + np.float32([0.01, 0.02, 0.04])) * sc   # BVR
    fl = 0.6 + 0.4 * vnoise(px * 40, py * 40 + temps * 6); x = ember * fl
    lo, mi, hi = np.float32([0, 0.04, 0.55]), np.float32([0.05, 0.5, 1]), np.float32([0.6, 0.95, 1])
    fire = lo + (mi - lo) * ss(0, 0.6, x)[..., None]; fire = fire + (hi - fire) * ss(0.6, 1, x)[..., None]
    e = ember[..., None]; col = col * (1 - e) + fire * 1.5 * e
    col = col + np.float32([0.1, 0.4, 1]) * 0.35 * (np.exp(-np.maximum(d, 0) * 28) * (d >= 0))[..., None]
    sx_, sy_ = px * 60, py * 60 - temps * 22          # étincelles qui montent du côté brûlé
    h = hash21(np.floor(sx_), np.floor(sy_)); loc = np.hypot(sx_ - np.floor(sx_) - 0.5, sy_ - np.floor(sy_) - 0.5)
    sp = (h >= 1 - 0.02 * SPARKS) * ss(0.32, 0.1, loc) * ss(-0.22, -0.01, d) * (d <= 0)
    sp = sp * (0.6 + 0.4 * np.sin(temps * 12 + h * 80))
    col = col * (1 - (sp * (1 - alpha))[..., None]) + np.float32([0.2, 0.65, 1]) * (sp * (1 - alpha))[..., None]
    a = np.maximum(alpha, sp)[..., None]
    return np.clip(col, 0, 2) * a + rideau * (1 - a)


import os, sys
if os.environ.get('APERCU'):
    for t in [0.7, 2.0, 3.65, 4.5]: cv2.imwrite(f'ap {t}.jpg', (np.clip(papier(t), 0, 1) * 255).astype(np.uint8))
    for u in [0.3, 0.6]: cv2.imwrite(f'ap brule {u}.jpg', (np.clip(bruler(papier(4.8), u, 5.5), 0, 1) * 255).astype(np.uint8))
    sys.exit()
# ---------------------------------------------------------------- images
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', 'b.mp4'], stdin=subprocess.PIPE)
for n in range(int(DUREE_B * FPS)):
    t = n / FPS
    if t < T_BRULE: img = papier(t)
    elif t < T_BRULE + D_BRULE + 0.3:
        u = min(1, (t - T_BRULE) / D_BRULE); u = u * u * (3 - 2 * u) * 0.92 + u * 0.08
        img = bruler(papier(t), u, t)
    else: img = rideau
    enc.stdin.write((np.clip(img, 0, 1) * 255).astype(np.uint8).tobytes())
    if n % 25 == 0: print('image', n, flush=True)
enc.stdin.close(); enc.wait()

# ---------------------------------------------------------------- son (48 kHz stéréo)
SR = 48000
def lire(src, debut=None, duree=None):
    cmd = ['ffmpeg', '-v', 'error']
    if debut is not None: cmd += ['-ss', str(debut)]
    if duree is not None: cmd += ['-t', str(duree)]
    cmd += ['-i', src, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()

total = COUPE + DUREE_B; mix = np.zeros((int(total * SR) + SR, 2), np.float32)
a = lire(INTRO, 0, COUPE); f = int(0.3 * SR); a[-f:] *= np.linspace(1, 0, f)[:, None]; mix[:len(a)] += a
coups = [m[5] for m in MOTS]; tous = [0.30, 1.72, 3.08, 4.32, 5.62, 6.92, 8.10, 9.52, 10.76, 11.58, 13.08, 13.53]
for (nom, k, c, p, ta, s) in MOTS:
    fin = tous[tous.index(s) + 1] - 0.06; seg = lire(SON, s - 0.03, min(1.2, fin - s + 0.03))
    g = int(0.08 * SR); seg[-g:] *= np.linspace(1, 0, g)[:, None]
    i0 = int((COUPE + ta - 0.02) * SR); mix[i0:i0 + len(seg)] += seg * 0.9
# la brûlure : un souffle qui monte puis des crépitements
rng = np.random.default_rng(7); i0 = int((COUPE + T_BRULE - 0.2) * SR); L = int((D_BRULE + 0.9) * SR); tt = np.arange(L) / SR
env = np.clip(tt / 0.5, 0, 1) * np.clip((D_BRULE + 0.9 - tt) / 0.9, 0, 1)
souffle = cv2.GaussianBlur(rng.standard_normal((L, 1)).astype(np.float32), (1, 0), sigmaX=0, sigmaY=6)[:, 0]
souffle = souffle / (np.abs(souffle).max() + 1e-6) * 0.22 * env
crep = np.zeros(L, np.float32)
for _ in range(int(D_BRULE * 70)):
    p = rng.integers(0, L - 2000); n = rng.integers(60, 600); crep[p:p + n] += rng.standard_normal(n).astype(np.float32) * np.exp(-np.arange(n) / (n / 5)) * rng.uniform(0.05, 0.3)
crep *= env
mix[i0:i0 + L, 0] += souffle + crep; mix[i0:i0 + L, 1] += souffle * 0.95 + np.roll(crep, 40)
mix = mix[:int(total * SR)]; pic = np.abs(mix).max(); mix *= min(1, 0.95 / pic)
with wave.open('son.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('fini')
