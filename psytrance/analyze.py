#!/usr/bin/env python3
"""Analyse track.wav: loudness, spectrum per section, tempo/rhythm, K-B-B-B check, stereo/low-end mono."""
import sys, subprocess, re, numpy as np
from scipy import signal
from scipy.io import wavfile
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
path = sys.argv[1] if len(sys.argv) > 1 else 'track.wav'
sr, x = wavfile.read(path); x = x.astype(np.float32) / 32768.0
L, R = x[:, 0], x[:, 1]; M = 0.5 * (L + R); S = 0.5 * (L - R)
BPM = 142.0; bar_s = 4 * 60 / BPM; S16 = 60 / BPM / 4
db = lambda v: 20 * np.log10(max(v, 1e-9))
print(f"duration {len(x)/sr:.1f}s  peak {db(np.abs(x).max()):.2f} dBFS  RMS {db(np.sqrt((x**2).mean())):.2f} dBFS")
r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
for key in ('I:', 'LRA:', 'Peak:'):
    m = re.findall(key + r'\s+(-?[\d.]+)', r); print('  ebur128', key, m[-1] if m else '?')
# --- section table
secs = [('intro', 0, 16), ('g1', 16, 48), ('g2', 48, 80), ('break', 80, 112), ('drop', 112, 176), ('g3', 176, 208), ('outro', 208, 240)]
bands = [('sub 30-60', 30, 60), ('bass 60-120', 60, 120), ('lowmid 120-500', 120, 500), ('mid 500-2k', 500, 2000), ('hi 2-6k', 2000, 6000), ('air 6k+', 6000, 20000)]
sos = {n: signal.butter(4, [lo, hi], 'band', fs=sr, output='sos') for n, lo, hi in bands}
print('\nBand RMS (dBFS) per section:')
print(f"{'section':8s} {'total':>7s} " + ' '.join(f'{n:>15s}' for n, _, _ in bands))
for nm, a, b in secs:
    seg = M[int(a * bar_s * sr):int(b * bar_s * sr)]
    row = [db(np.sqrt((signal.sosfilt(sos[n], seg) ** 2).mean())) for n, _, _ in bands]
    print(f"{nm:8s} {db(np.sqrt((seg**2).mean())):7.1f} " + ' '.join(f'{v:15.1f}' for v in row))
# --- tempo from low/hi band onset envelope
def onset_env(sig, hop=256):
    f, t, Z = signal.stft(sig, sr, nperseg=1024, noverlap=1024 - hop)
    mag = np.log1p(30 * np.abs(Z)); d = np.maximum(0, np.diff(mag, axis=1)).sum(0)
    return d, sr / hop
seg = M[int(112 * bar_s * sr):int(144 * bar_s * sr)]
env, fr = onset_env(seg); env = env - env.mean()
ac = np.correlate(env, env, 'full')[len(env) - 1:]
lags = np.arange(len(ac)) / fr; ok = (lags > 60 / 200) & (lags < 60 / 80)
best = lags[ok][np.argmax(ac[ok])]
print(f"\nTempo (autocorr of onset env, drop): beat period {best*1000:.1f} ms -> {60/best:.1f} BPM  (target 142)")
# --- K-B-B-B profile: energy per 16th step (bass band 40-130Hz) averaged over drop
lo = signal.sosfilt(signal.butter(4, [35, 140], 'band', fs=sr, output='sos'), M)
prof = np.zeros(16); cnt = 0
for bar in range(112, 176):
    for st in range(16):
        a = int((bar * 16 + st) * S16 * sr); b = int((bar * 16 + st + 1) * S16 * sr)
        prof[st] += np.sqrt((lo[a:b] ** 2).mean())
    cnt += 1
prof /= cnt
print('\n16th-step low-band RMS in drop (K . . . = kick on 0, bass on 1-3):')
print(' '.join(f'{db(p):6.1f}' for p in prof))
# kick/bass overlap: energy in last 20% of kick step vs first 20% of next
ov = []
for bar in range(112, 176):
    for bt in range(4):
        s0 = (bar * 16 + bt * 4 + 1) * S16
        a = int(s0 * sr); w = int(0.012 * sr)
        ov.append((np.sqrt((lo[a - w:a] ** 2).mean()), np.sqrt((lo[a:a + w] ** 2).mean())))
ov = np.array(ov).mean(0)
print(f"  low-band level just before / after bass onset: {db(ov[0]):.1f} / {db(ov[1]):.1f} dB (gap shows kick is gone before bass)")
# --- stereo
for nm, lo_, hi_ in (('<120Hz', 20, 120), ('120-500', 120, 500), ('500-3k', 500, 3000), ('3k+', 3000, 18000)):
    s_ = signal.butter(4, [lo_, hi_], 'band', fs=sr, output='sos')
    l, r_ = signal.sosfilt(s_, L), signal.sosfilt(s_, R)
    mm, ss = (l + r_) / 2, (l - r_) / 2
    print(f"  stereo {nm:8s} corr {np.corrcoef(l, r_)[0,1]:+.3f}  side/mid {db(np.sqrt((ss**2).mean())) - db(np.sqrt((mm**2).mean())):6.1f} dB")
# --- pitch-class content of drop (60-2000 Hz, excluding drums: use STFT peaks)
f, t, Z = signal.stft(M[int(112*bar_s*sr):int(144*bar_s*sr)], sr, nperseg=8192)
pw = (np.abs(Z) ** 2).mean(1); sel = (f > 80) & (f < 1800)
pc = np.zeros(12)
for fr_, p_ in zip(f[sel], pw[sel]):
    pc[int(round(12 * np.log2(fr_ / 440.0) + 9)) % 12] += p_   # 0 = C
names = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
pc = pc / pc.sum()
print('\nPitch-class energy in drop:', ' '.join(f'{n}:{100*v:.0f}%' for n, v in zip(names, pc)))
fsm = {'F#','G','A','B','C#','D','E'}; print('  in F# Phrygian:', f"{100*sum(v for n,v in zip(names,pc) if n in fsm):.0f}%")
# --- timbral evolution: spectral centroid (500-8k) per 8-bar block
cs = []
for b0 in range(0, 240, 8):
    f, t, Z = signal.stft(M[int(b0*bar_s*sr):int((b0+8)*bar_s*sr)], sr, nperseg=2048)
    pw = (np.abs(Z)**2).mean(1); sel = (f > 500) & (f < 8000); cs.append((f[sel]*pw[sel]).sum()/pw[sel].sum())
print('spectral centroid per 8 bars (Hz):', ' '.join(f'{c:.0f}' for c in cs))
# --- clipping
print(f"\nsamples at/over -0.3dBFS ceiling: {(np.abs(x) >= 0.9659).sum()}  DC offset {x.mean():+.5f}")
# --- per-bar loudness curve for arrangement check
bars = np.array([db(np.sqrt((M[int(b * bar_s * sr):int((b + 1) * bar_s * sr)] ** 2).mean())) for b in range(240)])
print('\nper-bar RMS dB, 16 bars/row:')
for i in range(0, 240, 16): print(f'{i+1:3d}-{i+16:3d}: ' + ' '.join(f'{v:5.1f}' for v in bars[i:i + 16]))
# --- plots
fig, ax = plt.subplots(3, 1, figsize=(16, 11))
f, t, Z = signal.spectrogram(M, sr, nperseg=4096, noverlap=2048)
ax[0].pcolormesh(t, f, 10 * np.log10(Z + 1e-12), vmin=-120, vmax=-40, shading='auto'); ax[0].set_ylim(20, 16000); ax[0].set_yscale('log'); ax[0].set_title('Full track')
for nm, a, b in secs: ax[0].axvline(a * bar_s, color='w', lw=.6)
a0 = int(120 * bar_s * sr); n2 = int(2 * bar_s * sr)
f, t, Z = signal.spectrogram(M[a0:a0 + n2], sr, nperseg=1024, noverlap=900)
ax[1].pcolormesh(t, f, 10 * np.log10(Z + 1e-12), vmin=-120, vmax=-30, shading='auto'); ax[1].set_ylim(20, 16000); ax[1].set_yscale('log'); ax[1].set_title('Bars 121-122 (drop)')
ax[2].plot(np.arange(a0, a0 + n2) / sr - a0 / sr, M[a0:a0 + n2], lw=.4); ax[2].set_title('waveform, 2 bars')
plt.tight_layout(); plt.savefig('analysis.png', dpi=70)
