# Musique d'une salle : départ choisi, niveau plus ou moins régularisé, fondus d'entrée et de sortie (la sortie en fondu rend la boucle propre).
# Usage : python3 outils/musique.py entree.mp3 sortie.mp3 debut(s) [régularité 0 à 1] [fondu d'entrée s] [fondu de sortie s] [niveau visé, LUFS]
import sys, subprocess, re, numpy as np, soundfile as sf, scipy.ndimage as nd
e, s, d = sys.argv[1:4]; reg, fe, fs, vise = [float(x) for x in (sys.argv[4:8] + ['0.82', '4', '7', '-23.8'][len(sys.argv) - 4:])]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', d, '-i', e, '-ac', '2', '-ar', '44100', '/tmp/m.wav'], check=True)
a, sr = sf.read('/tmp/m.wav'); n = len(a); k = sr // 10; m = n // k; r = np.sqrt((a[:m * k] ** 2).mean(1).reshape(m, k).mean(1)) + 1e-5; db = nd.gaussian_filter1d(20 * np.log10(nd.uniform_filter1d(r, 60)), 25)
g = np.clip((-26 - db) * reg, -8, 17); g = np.interp(np.arange(n), (np.arange(m) + .5) * k, g); a = a * (10 ** (g / 20))[:, None]
t = np.arange(n) / sr; f = (np.clip(t / fe, 0, 1) ** 1.2 if fe else 1) * np.clip((n / sr - t) / fs, 0, 1); a = a * np.broadcast_to(f, n)[:, None]; sf.write('/tmp/m2.wav', a, sr)
lufs = lambda x: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', x, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
a *= 10 ** ((vise - lufs('/tmp/m2.wav')) / 20); pic = abs(a).max(); a = a if pic < 0.98 else np.tanh(a); sf.write('/tmp/m2.wav', a, sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/m2.wav', '-map_metadata', '-1', '-b:a', '128k', s], check=True)
print('niveau', lufs(s), 'LUFS, pic', round(pic, 2), [round(float(20 * np.log10(np.sqrt((a[i:i + 5 * sr] ** 2).mean()) + 1e-9))) for i in range(0, n - 5 * sr, 5 * sr)])
