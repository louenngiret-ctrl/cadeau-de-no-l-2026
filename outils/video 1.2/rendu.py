"""Vidéo 1.2 « Le théâtre du farfadet » : rendu image par image.
Fond (scène du 1.3) -> rideau sur fond vert détouré (fermé, puis il s'ouvre sur « théâtre ») -> farfadet (farfadet.html) -> son.
Usage : python3 rendu.py <voix.mp3> <timecodes.txt> <rideau fond vert.mp4> <sortie.mp4> [aperçu: temps,temps,...]"""
import sys, os, re, json, base64, subprocess, wave, numpy as np, cv2
sys.path.insert(0, '/home/claude/tests')
from base import serveur
from playwright.sync_api import sync_playwright

VOIX, TC, RIDEAU, SORTIE = sys.argv[1:5]
APERCU = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
W, H, FPS, V0 = 1920, 1080, 25, 1.0
a = lambda x: x + V0
T_OUVRE = a(13.18) - 0.65      # le rideau (déjà fermé à 4,25 s de sa vidéo) se met en marche : il s'ouvre pile sur « théâtre »
VIT_RIDEAU = 0.85
T_FIN = a(32.15) + 1.35 + 0.6  # il a atterri à sa place du 1.3, on tient un instant

# ---------------------------------------------------------------- timecodes de Louenn
txt = open(TC, encoding='utf8').read()
BOUCHE = []
for l in txt.split('== BOUCHE ==')[1].splitlines():
    m = re.match(r'\s*(\d+)s\s+(\d+)', l)
    if m: BOUCHE += [int(c) for c in m.group(2)]
MOTS = [[float(m.group(1)), float(m.group(2)), m.group(3)] for m in re.finditer(r'^(\d+\.\d+) - (\d+\.\d+)\s+(\S+)\s*$', txt.split('== MOTS')[1].split('== BOUCHE')[0], re.M)]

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
    pg.add_init_script(f'window.BOUCHE = {json.dumps(BOUCHE)}; window.MOTS = {json.dumps(MOTS)};')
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
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', VOIX, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
i0 = int(V0 * SR); mix[i0:i0 + len(v)] += v[:L - i0]
def ajouter(t, s, vol=1.0):
    i = int(t * SR); s = s[:max(0, L - i)]; mix[i:i + len(s)] += (s * vol)[:, None] if s.ndim == 1 else s * vol
def tt(d): return np.arange(int(d * SR)) / SR
def bruit_filtre(d, lo, hi):
    n = rng.standard_normal(int(d * SR)).astype(np.float32); F = np.fft.rfft(n); f = np.fft.rfftfreq(len(n), 1 / SR); F[(f < lo) | (f > hi)] = 0; return np.fft.irfft(F, len(n)).astype(np.float32)
# apparition : « pop » magique + carillon qui monte
t = tt(0.5); pop = np.sin(2 * np.pi * (420 + 900 * t) * t) * np.exp(-t * 9) * 0.35
for k, f in enumerate([1318, 1568, 1976, 2637]): pop += np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - k * 0.06) * 7) * (t > k * 0.06) * 0.12
ajouter(0.35, pop)
# le rideau s'ouvre : froissement de tissu qui enfle et retombe
d = 3.6; t = tt(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5; fr = bruit_filtre(d, 300, 4200) * env * 0.22
ajouter(T_OUVRE + 0.4, np.stack([fr, np.roll(fr, 900)], 1))
# petites étincelles (mêmes instants que les gerbes de farfadet.html)
for tg in [a(13.2), a(14.0), a(14.6), a(21.9), a(22.9), a(24.1)]:
    t = tt(0.6); ch = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (9 + k)) for k, f in enumerate([2093, 2637, 3136])) * 0.06; ajouter(tg, ch)
# il file sur le côté (souffle) puis atterrit (petit « tap »)
t = tt(1.2); sw = bruit_filtre(1.2, 500, 2500) * np.sin(np.pi * t / 1.2) ** 2 * 0.25; ajouter(a(32.15), sw)
t = tt(0.2); tap = (np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) * 0.3 + bruit_filtre(0.2, 200, 1500) * np.exp(-t * 40) * 0.25); ajouter(a(32.15) + 1.35 - 0.12, tap)
pic = np.abs(mix).max(); mix *= min(1, 0.95 / pic)
with wave.open('/home/claude/v12/son.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/home/claude/v12/video.mp4', '-i', '/home/claude/v12/son.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', SORTIE], check=True)
print('fini', SORTIE)
