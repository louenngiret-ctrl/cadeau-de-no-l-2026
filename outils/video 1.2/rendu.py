"""Vidéo 1.2 « Le théâtre du farfadet » : rendu image par image.
Fond (scène du 1.3) -> rideau sur fond vert détouré (fermé, puis il s'ouvre sur « théâtre ») -> farfadet (farfadet.html) -> son.
Usage : python3 rendu.py <voix.mp3> <timecodes.txt> <rideau fond vert.mp4> <sortie.mp4> [aperçu: temps,temps,...]"""
import sys, os, re, json, base64, subprocess, wave, numpy as np, cv2
sys.path.insert(0, '/home/claude/tests')
from base import serveur
from playwright.sync_api import sync_playwright

VOIX, TC, RIDEAU, SORTIE = sys.argv[1:5]
APERCU = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
W, H, FPS, V0 = 1920, 1080, 25, 0.5

# ---------------------------------------------------------------- timecodes de Louenn
txt = open(TC, encoding='utf8').read()
BOUCHE0 = []
for l in txt.split('== BOUCHE ==')[1].splitlines():
    m = re.match(r'\s*(\d+)s\s+(\d+)', l)
    if m: BOUCHE0 += [int(c) for c in m.group(2)]
MOTS0 = [[float(m.group(1)), float(m.group(2)), m.group(3)] for m in re.finditer(r'^(\d+\.\d+) - (\d+\.\d+)\s+(\S+)\s*$', txt.split('== MOTS')[1].split('== BOUCHE')[0], re.M)]
PHRASES = [(float(m.group(1)), float(m.group(2))) for m in re.finditer(r'^(\d+\.\d+) - (\d+\.\d+)  ', txt.split('== PHRASES ==')[1].split('== MOTS')[0], re.M)]
# 21 déc. : il parle presque tout le temps : les blancs entre les phrases sont ramenés à 0,22 s (la voix est recollée phrase par phrase)
BLANC, AV, AP = 0.22, 0.05, 0.12
SEGS, c = [], PHRASES[0][0] - AV
for d, f in PHRASES: SEGS.append([d - AV, f + AP, c]); c += (f + AP) - (d - AV) + BLANC
def warp(x):
    for i, (o0, o1, n0) in enumerate(SEGS):
        if x < o0:
            if i == 0: return x - o0 + n0
            p0, p1, q0 = SEGS[i - 1]; q1 = q0 + (p1 - p0); return q1 + (x - p1) * (n0 - q1) / (o0 - p1)
        if x <= o1: return n0 + (x - o0)
    o0, o1, n0 = SEGS[-1]; return n0 + (x - o0)
a = lambda x: V0 + warp(x)
def original(t):   # temps dans l'enregistrement d'origine, ou None dans un blanc
    for o0, o1, n0 in SEGS:
        if n0 <= t <= n0 + (o1 - o0): return o0 + t - n0
    return None
BOUCHE = []
for k in range(int((SEGS[-1][2] + SEGS[-1][1] - SEGS[-1][0]) / 0.05) + 2):
    o = original(k * 0.05); BOUCHE.append(BOUCHE0[min(len(BOUCHE0) - 1, round(o / 0.05))] if o is not None else 0)
MOTS = [[warp(d), warp(f), w] for d, f, w in MOTS0]
T_OUVRE = a(13.18) - 0.65      # le rideau (déjà fermé à 4,25 s de sa vidéo) se met en marche : il s'ouvre pile sur « théâtre »
VIT_RIDEAU = 0.85
T_FIN = a(30.95) + 1.25 + 0.45  # il a atterri à sa place du 1.3, on tient un instant

# ---------------------------------------------------------------- rideau détouré (mêmes réglages que la dernière image du 1.1)
TMP = '/home/claude/v12/rideau'; os.makedirs(TMP, exist_ok=True)
if not os.path.exists(TMP + '/095.png'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '4.25', '-t', '3.9', '-i', RIDEAU, '-map', '0:v:0', '-vf', 'scale=1920:1080:flags=lanczos,unsharp=5:5:0.5',
                          '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    for i, f in enumerate(fr):
        f = f.astype(np.float32); b, g, r = f[..., 0], f[..., 1], f[..., 2]; m = np.maximum(r, b)
        al = 1 - np.clip((g - m - 18) / 55, 0, 1)
        f[..., 1] = np.minimum(g, m + 6)                       # pas de reflet vert sur les bords
        al = cv2.GaussianBlur(al, (3, 3), 0)
        cv2.imwrite(f'{TMP}/{i:03d}.png', np.dstack([f, al * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
N_RID = len([n for n in os.listdir(TMP) if n.endswith('.png')])
CACHE = {}
def rideau(T):
    s = max(0.0, T - T_OUVRE) * VIT_RIDEAU * FPS           # index (fractionnaire) dans la vidéo du rideau
    if s >= N_RID - 1: return None
    i = int(s); u = s - i
    def lire(k):
        if k not in CACHE:
            if len(CACHE) > 4: CACHE.pop(next(iter(CACHE)))
            CACHE[k] = cv2.imread(f'{TMP}/{k:03d}.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
        return CACHE[k]
    A = lire(i)
    return A if u < 0.01 else A * (1 - u) + lire(i + 1) * u

def poser(dst, rgba):
    al = rgba[..., 3:4]; return dst * (1 - al) + rgba[..., :3] * al

# ---------------------------------------------------------------- images
srv = serveur()
with sync_playwright() as pw:
    nav = pw.chromium.launch(channel='chrome'); pg = nav.new_page(viewport={'width': W, 'height': H}); err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.add_init_script(f'window.BOUCHE = {json.dumps(BOUCHE)}; window.MOTS = {json.dumps(MOTS)}; window.SEGS = {json.dumps(SEGS)};')
    pg.goto('http://127.0.0.1:8765/outils/video%201.2/farfadet.html'); pg.wait_for_function('window.pret === true', timeout=60000)
    dec = lambda d: cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]), np.uint8), cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    FOND = dec(pg.evaluate('window.fond()'))[..., :3]
    temps = APERCU if APERCU else [n / FPS for n in range(int(T_FIN * FPS))]
    enc = None if APERCU else subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '/home/claude/v12/video.mp4'], stdin=subprocess.PIPE)
    if APERCU:   # en aperçu, on fait avancer l'horloge de la marionnette jusqu'au premier temps demandé
        for n in range(int(min(APERCU) * FPS)): pg.evaluate(f'window.rendu({n / FPS})')
    for k, T in enumerate(temps):
        img = FOND.copy(); r = rideau(T)
        if r is not None: img = poser(img, r)
        d = pg.evaluate(f'window.rendu({T})')
        if d: img = poser(img, dec(d))
        out = (np.clip(img, 0, 1) * 255).astype(np.uint8)
        if APERCU: cv2.imwrite(f'/home/claude/v12/ap {T:05.2f}.jpg', out)
        else: enc.stdin.write(out.tobytes())
        if k % 50 == 0: print('image', k, '/', len(temps), flush=True)
    if enc: enc.stdin.close(); enc.wait()
    print('erreurs', err[:3]); nav.close()
srv.terminate()
if APERCU: sys.exit()

# ---------------------------------------------------------------- son : la voix (décalée de V0), et quelques bruitages de synthèse
SR = 48000; L = int(T_FIN * SR); mix = np.zeros((L, 2), np.float32); rng = np.random.default_rng(3)
# la voix, plus forte (normalisée à -14 LUFS), recollée phrase par phrase
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', VOIX, '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
for o0, o1, n0 in SEGS:
    seg = v[int(max(0, o0) * SR):int(o1 * SR)].copy(); g = int(0.012 * SR); seg[:g] *= np.linspace(0, 1, g)[:, None]; seg[-g:] *= np.linspace(1, 0, g)[:, None]
    i = int((V0 + n0) * SR); mix[i:i + len(seg)] += seg[:max(0, L - i)]
def ajouter(t, s, vol=1.0):
    i = int(t * SR); s = s[:max(0, L - i)]; mix[i:i + len(s)] += (s * vol)[:, None] if s.ndim == 1 else s * vol
def tt(d): return np.arange(int(d * SR)) / SR
def bruit_filtre(d, lo, hi):
    n = rng.standard_normal(int(d * SR)).astype(np.float32); F = np.fft.rfft(n); f = np.fft.rfftfreq(len(n), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(n)).astype(np.float32)
# apparition : « pop » magique + carillon qui monte
t = tt(0.5); pop = np.sin(2 * np.pi * (420 + 900 * t) * t) * np.exp(-t * 9) * 0.35
for k, f in enumerate([1318, 1568, 1976, 2637]): pop += np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - k * 0.06) * 7) * (t > k * 0.06) * 0.12
ajouter(0.35, pop, 0.45)
# le rideau s'ouvre : froissement de tissu qui enfle et retombe
d = 3.6; t = tt(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5; fr = bruit_filtre(d, 90, 1100) * env * 0.16   # 21 déc. : plus grave et plus doux
ajouter(T_OUVRE + 0.4, np.stack([fr, np.roll(fr, 900)], 1))
# petites étincelles (mêmes instants que les gerbes de farfadet.html)
for tg in [a(13.2)]:
    t = tt(0.6); ch = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (9 + k)) for k, f in enumerate([2093, 2637, 3136])) * 0.02; ajouter(tg, ch)
# il file sur le côté (souffle) puis atterrit (petit « tap »)
t = tt(1.2); sw = bruit_filtre(1.2, 300, 1800) * np.sin(np.pi * t / 1.2) ** 2 * 0.12; ajouter(a(30.95), sw)
t = tt(0.2); tap = (np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) * 0.3 + bruit_filtre(0.2, 200, 1500) * np.exp(-t * 40) * 0.25); ajouter(a(30.95) + 1.25 - 0.12, tap, 0.6)
pic = np.abs(mix).max(); mix *= 0.97 / pic   # la voix domine : on remonte le tout jusqu'au maximum
with wave.open('/home/claude/v12/son.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/home/claude/v12/video.mp4', '-i', '/home/claude/v12/son.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', SORTIE], check=True)
print('fini', SORTIE)
