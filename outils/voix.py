# Voix du squelette : les sons « giant » de Louenn sont presque tout entiers sous 300 Hz (inaudibles sur des haut-parleurs de PC).
# On garde leur souffle grave, on y ajoute leurs harmoniques (saturation) et un claquement d'os (« blacksmith » du même pack).
# Usage : python3 outils/voix.py <dossier wav du pack> commun/voix.js
import sys, json, base64, subprocess, numpy as np, soundfile as sf, scipy.signal as ss
src, dst = sys.argv[1], sys.argv[2]
def lire(n): a, sr = sf.read(f'{src}/{n}.wav'); return (a if a.ndim == 1 else a.mean(1)).astype('f8'), sr
def fabrique(g, b, duree):
    a, sr = lire(g); o, _ = lire(b); a = a / abs(a).max(); n = int(duree * sr); a = np.pad(a, (0, max(0, n - len(a))))[:n]; o = np.pad(o / abs(o).max(), (0, max(0, n - len(o))))[:n]
    h = np.tanh(a * 9 + 0.8) - np.tanh(0.8); h = ss.sosfilt(ss.butter(2, [230, 2600], 'band', fs=sr, output='sos'), h); h /= abs(h).max()
    s = 0.32 * a + 0.85 * h + 0.30 * ss.sosfilt(ss.butter(2, 3200, fs=sr, output='sos'), o); f = int(0.018 * sr); s[-f:] *= np.linspace(1, 0, f); s[:60] *= np.linspace(0, 1, 60); return s / abs(s).max() * 0.92, sr
def uri(s, sr):
    sf.write('/tmp/v.wav', s, sr); subprocess.run('ffmpeg -v error -y -i /tmp/v.wav -ac 1 -b:a 64k /tmp/v.mp3', shell=True, check=True); return 'data:audio/mpeg;base64,' + base64.b64encode(open('/tmp/v.mp3', 'rb').read()).decode()
t = open(dst, encoding='utf8').read(); i = t.index('window.VOIX = ') + 14; V = json.loads(t[i:].rstrip().rstrip(';'))
for cle, g, b, d in [('lettre', 'giant_blip_01', 'blacksmith_blip_01', 0.105), ('question', 'giant_question', 'blacksmith_question', 0.24)]:
    s, sr = fabrique(g, b, d); V.setdefault('squelette', {})[cle] = uri(s, sr)
    F = abs(np.fft.rfft(s, 131072)) ** 2; fr = np.fft.rfftfreq(131072, 1 / sr); print(cle, 'rms', round(20 * np.log10(np.sqrt((s ** 2).mean())), 1), 'dB ; au-dessus de 300 Hz :', round(F[fr > 300].sum() / F.sum(), 2))
open(dst, 'w', encoding='utf8').write(t[:i] + json.dumps(V) + ';\n')
