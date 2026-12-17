# Musique de la salle de la fresque : part de 0:50, niveau rendu régulier (le passage commence tout bas puis monte), fondus d'entrée et de sortie.
# Usage : python3 outils/musique.py entree.mp3 sortie.mp3 debut(s)
import sys, subprocess, numpy as np, soundfile as sf, scipy.ndimage as nd
e, s, d = sys.argv[1], sys.argv[2], sys.argv[3]; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', d, '-i', e, '-ac', '2', '-ar', '44100', '/tmp/m.wav'], check=True)
a, sr = sf.read('/tmp/m.wav'); n = len(a); k = sr // 10; m = n // k; r = np.sqrt((a[:m * k] ** 2).mean(1).reshape(m, k).mean(1)) + 1e-5; db = nd.gaussian_filter1d(20 * np.log10(nd.uniform_filter1d(r, 60)), 25)
g = np.clip((-26 - db) * 0.82, -8, 17); g = np.interp(np.arange(n), (np.arange(m) + .5) * k, g); a = a * (10 ** (g / 20))[:, None]
pic = abs(a).max(); a = np.tanh(a / max(1, pic) * 1.0) if pic > 1 else a; t = np.arange(n) / sr; f = np.clip(t / 4, 0, 1) ** 1.2 * np.clip((n / sr - t) / 7, 0, 1); sf.write('/tmp/m2.wav', a * f[:, None], sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/m2.wav', '-b:a', '112k', s], check=True)
b = a * f[:, None]; print([round(20 * np.log10(np.sqrt((b[i:i + 5 * sr] ** 2).mean()) + 1e-9)) for i in range(0, n - 5 * sr, 5 * sr)], 'pic', round(abs(b).max(), 2))
