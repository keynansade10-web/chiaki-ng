#!/usr/bin/env python3
"""Israeli full-on / progressive psytrance generator (numpy/scipy/numba).
142 BPM, F# Phrygian, 240 bars (~6:46).  Usage: python3 psy.py [outdir]
"""
import sys, os, struct, subprocess, time
import numpy as np, numba as nb
from scipy import signal
from scipy.io import wavfile

SR = 44100
BPM = 142.0
BEAT = 60.0 / BPM * SR
S16 = BEAT / 4.0
BARS = 240
N = int(BARS * 16 * S16) + 5 * SR
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(142)
T0 = time.time()

def log(*a): print(f"[{time.time()-T0:6.1f}s]", *a, flush=True)
def P(bar, step): return int(round((bar * 16 + step) * S16))
def mtof(m): return 440.0 * 2.0 ** ((np.asarray(m, float) - 69.0) / 12.0)
PHRYG = [0, 1, 3, 5, 7, 8, 10]          # F# G A B C# D E
F1 = 30                                  # F#1

# ------------------------------------------------------------------ MIDI log
MID = []   # (track, bar, step, dur_steps, note, vel)
def midi(track, bar, step, dur, note, vel=100):
    MID.append((track, bar, step, dur, int(note), int(max(1, min(127, vel)))))

# ------------------------------------------------------------------ DSP kernels
@nb.njit(cache=True, fastmath=True)
def saw_svf(f, cut, k, amp, sub, drive, det, sr, poles2):
    n = f.shape[0]
    out = np.zeros(n, np.float32)
    ph = 0.0; ph2 = 0.31; phs = 0.0
    a1c = 0.0; a2c = 0.0; b1c = 0.0; b2c = 0.0
    for i in range(n):
        fi = f[i]
        dt = fi / sr
        ph += dt
        if ph >= 1.0: ph -= 1.0
        s = 2.0 * ph - 1.0
        if ph < dt:
            t = ph / dt; s -= (t + t - t * t - 1.0)
        elif ph > 1.0 - dt:
            t = (ph - 1.0) / dt; s -= (t * t + t + t + 1.0)
        if det != 0.0:
            dt2 = fi * (1.0 + det) / sr
            ph2 += dt2
            if ph2 >= 1.0: ph2 -= 1.0
            s2 = 2.0 * ph2 - 1.0
            if ph2 < dt2:
                t = ph2 / dt2; s2 -= (t + t - t * t - 1.0)
            elif ph2 > 1.0 - dt2:
                t = (ph2 - 1.0) / dt2; s2 -= (t * t + t + t + 1.0)
            s = 0.5 * (s + s2)
        x = np.tanh(s * drive)
        fc = cut[i]
        if fc > 0.45 * sr: fc = 0.45 * sr
        g = np.tan(np.pi * fc / sr)
        kk = k[i]
        a1 = 1.0 / (1.0 + g * (g + kk)); a2 = g * a1; a3 = g * a2
        v3 = x - a2c
        v1 = a1 * a1c + a2 * v3
        v2 = a2c + a2 * a1c + a3 * v3
        a1c = 2.0 * v1 - a1c; a2c = 2.0 * v2 - a2c
        y = v2
        if poles2:
            k2 = 1.2
            b1 = 1.0 / (1.0 + g * (g + k2)); b2 = g * b1; b3 = g * b2
            w3 = y - b2c
            w1 = b1 * b1c + b2 * w3
            w2 = b2c + b2 * b1c + b3 * w3
            b1c = 2.0 * w1 - b1c; b2c = 2.0 * w2 - b2c
            y = w2
        phs += fi / sr
        if phs >= 1.0: phs -= 1.0
        out[i] = (y + sub * np.sin(2.0 * np.pi * phs)) * amp[i]
    return out

@nb.njit(cache=True, fastmath=True)
def svf_filter(x, cut, k, mode, sr):  # mode 0 lp 1 bp 2 hp
    n = x.shape[0]
    out = np.zeros(n, np.float32)
    c1 = 0.0; c2 = 0.0
    for i in range(n):
        fc = cut[i]
        if fc > 0.45 * sr: fc = 0.45 * sr
        if fc < 20.0: fc = 20.0
        g = np.tan(np.pi * fc / sr)
        kk = k[i]
        a1 = 1.0 / (1.0 + g * (g + kk)); a2 = g * a1; a3 = g * a2
        v3 = x[i] - c2
        v1 = a1 * c1 + a2 * v3
        v2 = c2 + a2 * c1 + a3 * v3
        c1 = 2.0 * v1 - c1; c2 = 2.0 * v2 - c2
        if mode == 0: out[i] = v2
        elif mode == 1: out[i] = v1
        else: out[i] = x[i] - kk * v1 - v2
    return out

@nb.njit(cache=True, fastmath=True)
def fm_voice(f, amp, idx, ratio, sr):
    n = f.shape[0]
    out = np.zeros(n, np.float32)
    pc = 0.0; pm = 0.0
    for i in range(n):
        pc += f[i] / sr
        pm += f[i] * ratio / sr
        pc -= np.floor(pc); pm -= np.floor(pm)
        out[i] = amp[i] * np.sin(2 * np.pi * pc + idx[i] * np.sin(2 * np.pi * pm))
    return out

@nb.njit(cache=True, fastmath=True)
def reverb_ch(x, delays, fb, damp, apd):
    n = x.shape[0]
    out = np.zeros(n, np.float32)
    nc = delays.shape[0]; na = apd.shape[0]
    cb = np.zeros((nc, delays.max()), np.float32)
    ci = np.zeros(nc, np.int64); lp = np.zeros(nc)
    ab = np.zeros((na, apd.max()), np.float32); ai = np.zeros(na, np.int64)
    for i in range(n):
        xi = x[i] * 0.2
        s = 0.0
        for c in range(nc):
            y = cb[c, ci[c]]
            lp[c] = y * (1.0 - damp) + lp[c] * damp
            cb[c, ci[c]] = xi + lp[c] * fb
            ci[c] += 1
            if ci[c] >= delays[c]: ci[c] = 0
            s += y
        for a in range(na):
            yd = ab[a, ai[a]]
            w = s + 0.5 * yd
            ab[a, ai[a]] = w
            s = -0.5 * w + yd
            ai[a] += 1
            if ai[a] >= apd[a]: ai[a] = 0
        out[i] = s
    return out

@nb.njit(cache=True, fastmath=True)
def pingpong(x, D, fb, damp):
    n = x.shape[0]
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    lpl = 0.0; lpr = 0.0
    for i in range(n):
        if i >= D:
            rin = x[i - D] + fb * L[i - D]
            lin = fb * R[i - D]
        else:
            rin = 0.0; lin = 0.0
        lpr += damp * (rin - lpr); R[i] = lpr
        lpl += damp * (lin - lpl); L[i] = lpl
    return L, R

def reverb(x, rt=1.6, damp=0.35, size=1.0):
    base = np.array([1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) * size
    fb = 10 ** (-3 * (base.mean() / SR) / rt)
    outs = []
    for sp in (0, 23):
        d = (base + sp).astype(np.int64)
        outs.append(reverb_ch(x.astype(np.float32), d, fb, damp,
                              np.array([556 + sp, 441 + sp, 341 + sp, 225 + sp], np.int64)))
    w = np.stack(outs)
    sos = signal.butter(2, [170, 9000], 'bandpass', fs=SR, output='sos')
    return signal.sosfilt(sos, w, axis=1).astype(np.float32)

def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'high', fs=SR, output='sos'), x, axis=-1)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'low', fs=SR, output='sos'), x, axis=-1)
def bp(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, hi], 'band', fs=SR, output='sos'), x, axis=-1)

# ------------------------------------------------------------------ voices
class Voice:
    def __init__(s):
        s.f = np.full(N, 100, np.float32); s.cut = np.full(N, 500, np.float32)
        s.k = np.full(N, 1.0, np.float32); s.amp = np.zeros(N, np.float32)
    def note(s, pos, n, f, amp=1.0, cut0=2000, cut1=400, tau=0.04, k=0.5, att=0.002, rel=0.01,
             f_from=None, slide=0.025, adec=None, sus=0.4):
        n = min(n, N - pos)
        if n <= 4: return
        i = np.arange(n); t = i / SR
        env = np.minimum(1.0, t / att) * np.minimum(1.0, (n - i) / max(1.0, rel * SR))
        if adec: env = env * (sus + (1 - sus) * np.exp(-t / adec))
        s.amp[pos:pos + n] = amp * env
        fr = np.full(n, f, np.float32)
        if f_from is not None:
            m = min(n, int(slide * SR)); fr[:m] = np.linspace(f_from, f, m)
        s.f[pos:pos + n] = fr
        s.cut[pos:pos + n] = cut1 + (cut0 - cut1) * np.exp(-t / tau)
        s.k[pos:pos + n] = k
    def render(s, sub=0.0, drive=1.0, det=0.0, poles2=False):
        return saw_svf(s.f, s.cut, s.k, s.amp, sub, drive, det, SR, poles2)

def pan_gains(p): return np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)

def place(buf, snd, pos, g=1.0, pan=0.0):
    if pos >= N: return
    n = min(len(snd), N - pos)
    l, r = pan_gains(pan)
    buf[0, pos:pos + n] += snd[:n] * g * l
    buf[1, pos:pos + n] += snd[:n] * g * r

def stereo_place(buf, snd2, pos, g=1.0):
    n = min(snd2.shape[1], N - pos)
    if n <= 0: return
    buf[:, pos:pos + n] += snd2[:, :n] * g

def stems(): return np.zeros((2, N), np.float32)

# ------------------------------------------------------------------ drum sounds
def make_kick():
    n = int(0.12 * SR); t = np.arange(n) / SR
    f = 46.25 + 115 * np.exp(-t / 0.020) + 70 * np.exp(-t / 0.004)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.050)
    click = hp(np.random.default_rng(1).standard_normal(n), 1800) * np.exp(-t / 0.0018) * 0.35
    x = np.tanh(1.7 * (body + click)) / np.tanh(1.7)
    # hard taper: kick is completely gone before the first bass 16th (105 ms)
    w = np.ones(n); a, b = int(0.066 * SR), int(0.100 * SR)
    w[a:b] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, b - a))); w[b:] = 0
    x = x * w
    x[:60] *= np.linspace(0.3, 1, 60)
    return (x / np.abs(x).max()).astype(np.float32)

def make_hat(dur, decay, seed, hpf=4800, tone=0.35):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    metal = sum(np.sign(np.sin(2 * np.pi * f * t + r.uniform(0, 6))) for f in
                (2150, 3030, 4180, 5390, 6710, 8330)) / 6
    x = hp(r.standard_normal(n) * 0.8 + tone * metal, hpf, 4)
    x = x * np.exp(-t / decay)
    x[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return (x / np.abs(x).max()).astype(np.float32)

def make_clap(seed):
    r = np.random.default_rng(seed); n = int(0.28 * SR); t = np.arange(n) / SR
    nz = bp(r.standard_normal(n), 900, 3800, 2)
    env = np.exp(-t / 0.075) * 0.7
    for d in (0.0, 0.009, 0.019):
        e = np.clip((t - d) / 0.0006, 0, 1) * np.exp(-np.clip(t - d, 0, None) / 0.004)
        env += e * (1 if d > 0 else 0.8)
    env = env * np.clip(t / 0.0005, 0, 1)
    x = nz * env
    return (x / np.abs(x).max()).astype(np.float32)

def make_snare(seed, f0=190, dur=0.22):
    r = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR
    nz = bp(r.standard_normal(n), 1400, 9500, 2) * np.exp(-t / 0.055)
    tone = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.5 * np.exp(-t / 0.01))) / SR) * np.exp(-t / 0.035)
    x = np.tanh(1.5 * (0.9 * nz + 0.7 * tone))
    return (x / np.abs(x).max()).astype(np.float32)

def make_tom(f0, f1, dec, dur=0.2, seed=0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.018)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec)
    x += 0.15 * hp(np.random.default_rng(seed).standard_normal(n), 1500) * np.exp(-t / 0.004)
    x[-200:] *= np.linspace(1, 0, 200)
    return (x / np.abs(x).max()).astype(np.float32)

def make_rim(seed, f=1700):
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + 0.5 * bp(np.random.default_rng(seed).standard_normal(n), 2500, 8000) * np.exp(-t / 0.004)
    return (x / np.abs(x).max()).astype(np.float32)

def make_shaker(seed):
    n = int(0.07 * SR); t = np.arange(n) / SR
    x = bp(np.random.default_rng(seed).standard_normal(n), 4500, 11000) * np.minimum(1, t / 0.012) * np.exp(-t / 0.02)
    return (x / np.abs(x).max()).astype(np.float32)

def euclid(k, n=16, rot=0):
    p = [1 if (i * k) % n < k else 0 for i in range(n)]
    return p[rot % n:] + p[:rot % n]

# ------------------------------------------------------------------ arrangement helpers
INTRO, G1, G2, BRK, DROP, G3, OUTRO = (0, 16), (16, 48), (48, 80), (80, 112), (112, 176), (176, 208), (208, 240)
def inr(bar, sec): return sec[0] <= bar < sec[1]
def section(bar):
    for nm, s in zip(('intro', 'g1', 'g2', 'brk', 'drop', 'g3', 'outro'), (INTRO, G1, G2, BRK, DROP, G3, OUTRO)):
        if inr(bar, s): return nm
def kick_on(b): return not inr(b, BRK)
def bass_on(b): return 16 <= b < 232 and not inr(b, BRK)
def hats_on(b): return (4 <= b < 80) or (112 <= b < 236)  # closed (open from bar 8)
def clap_on(b): return (24 <= b < 80) or (112 <= b < 224)
def perc_on(b): return (20 <= b < 80) or (112 <= b < 220) or (96 <= b < 104)
def acid_on(b): return (24 <= b < 80) or (112 <= b < 216)
def fm_on(b): return (48 <= b < 80) or (112 <= b < 224) or (184 <= b < 208)
def hook_on(b): return (88 <= b < 112) or (inr(b, DROP) and (b - 112) % 8 < 4) or (192 <= b < 200)

# ================================================================== RENDER
def build():
    # ---------- drums ----------
    log("drums")
    drums = stems(); snr_send = np.zeros(N, np.float32)
    kick = make_kick()
    closed = [make_hat(0.05, 0.012, s) for s in (11, 12, 13, 14)]
    closed_l = [make_hat(0.07, 0.020, s, 4200) for s in (15, 16)]
    openh = [make_hat(0.16, 0.050, s, 4200) for s in (21, 22, 23)]
    clap = [make_clap(s) for s in (31, 32, 33)]
    snare = [make_snare(s) for s in (41, 42, 43, 44)]
    toms = [make_tom(300, 185.0, 0.09, seed=1), make_tom(370, 220.0, 0.08, seed=2), make_tom(460, 277.2, 0.07, seed=3), make_tom(220, 138.6, 0.11, seed=4)]
    rims = [make_rim(51, 1700), make_rim(52, 2300)]
    shk = [make_shaker(s) for s in (61, 62, 63)]
    hrng = np.random.default_rng(7)
    hvel = {0: 0.30, 1: 0.55, 3: 0.80}
    for bar in range(BARS):
        sc = section(bar)
        for beat in range(4):
            if kick_on(bar):
                place(drums, kick, P(bar, beat * 4), 1.0); midi('Kick', bar, beat * 4, 1, 36, 120)
            if hats_on(bar):
                for st in (0, 1, 3):
                    if bar % 4 == 3 and beat == 3 and st == 1: continue
                    v = hvel[st] * (0.85 + 0.3 * hrng.random()) * (0.55 if bar < 8 else 1.0)
                    if sc == 'g3' or sc == 'outro': v *= 0.9
                    h = (closed_l if (st == 3 and beat % 2 == 1) else closed)[hrng.integers(0, 2 if st == 3 and beat % 2 == 1 else 4)]
                    place(drums, h, P(bar, beat * 4 + st), v * 2.1, pan=0.12 * (1 if st == 1 else -1))
                    midi('Hats', bar, beat * 4 + st, 0.5, 42, int(v * 100))
                if bar >= 8:
                    place(drums, openh[hrng.integers(0, 3)], P(bar, beat * 4 + 2), 2.0 + 0.2 * hrng.random(), pan=0.0)
                    midi('Hats', bar, beat * 4 + 2, 1.5, 46, 100)
        if clap_on(bar):
            for st in ((12,) if (bar < 40 and sc == 'g1') else (4, 12)):
                place(drums, clap[hrng.integers(0, 3)], P(bar, st), 0.8, pan=0.0)
                snr_send[P(bar, st):P(bar, st) + 3000] += 0.5
                midi('Clap', bar, st, 1, 39, 100)
    # ---------- percussion ----------
    log("percussion")
    perc = stems(); prng = np.random.default_rng(9)
    conga_A = [[(3, 0, .7), (6, 1, .6), (7, 0, .45), (10, 2, .7), (11, 1, .5), (14, 0, .6)],
               [(2, 1, .5), (5, 0, .7), (7, 2, .55), (9, 0, .5), (13, 1, .7), (15, 2, .8)]]
    conga_B = [[(3, 0, .7), (5, 1, .5), (6, 2, .6), (7, 0, .5), (10, 1, .7), (11, 3, .6), (13, 2, .5), (15, 0, .7)],
               [(1, 3, .4), (3, 1, .7), (6, 0, .6), (7, 2, .6), (9, 3, .5), (11, 0, .7), (14, 1, .6), (15, 2, .8)]]
    tom_midi = [64, 63, 62, 61]
    for bar in range(BARS):
        if not perc_on(bar): continue
        sc = section(bar)
        brk = inr(bar, BRK)
        blk = (bar // 8) % 4
        if not brk:
            pat = (conga_B if (sc in ('drop', 'g2') and blk % 2 == 1) else conga_A)[bar % 2]
            for st, ti, v in pat:
                place(perc, toms[ti], P(bar, st), 0.5 * v, pan=(-0.5 + ti * 0.3))
                midi('Congas', bar, st, 0.5, tom_midi[ti] + 0, int(v * 100))
        k_rim = (3, 5, 7, 5)[blk] if sc != 'g1' else (3, 5)[blk % 2]
        for i, on in enumerate(euclid(k_rim, 16, rot=bar % 3 + blk)):
            if on and not brk:
                place(perc, rims[(i + bar) % 2], P(bar, i), 0.35 * (0.7 + 0.5 * prng.random()), pan=0.4 if i % 2 else -0.4)
                midi('Rim', bar, i, 0.4, 37, 80)
        if sc in ('g2', 'drop', 'g3') or brk:
            for i in range(16):
                if i % 2 == 1 or (brk is False and prng.random() < 0.3):
                    place(perc, shk[prng.integers(0, 3)], P(bar, i), (0.55 if i % 4 == 3 else 0.35) * (0.7 + 0.6 * prng.random()), pan=0.55 if i % 4 == 1 else -0.55)
                    midi('Shaker', bar, i, 0.4, 70, 70)
    # ---------- snare fills / roll ----------
    log("fills")
    snr = stems()
    def sn(bar, st, v, f0=None):
        s = snare[prng.integers(0, 4)] if f0 is None else make_snare(int(f0), f0)
        place(snr, s, P(bar, st), v, pan=0.0); snr_send[P(bar, st):P(bar, st) + 4000] += v * 0.6
        midi('Snare', bar, st, 0.5, 38, int(min(127, v * 110)))
    for b in range(104, 112):
        j = b - 104
        grid = 4 if j < 2 else 2 if j < 4 else 1
        step = 0.0
        while step < 16:
            if b == 111 and step >= 14: break
            v = 0.35 + 0.65 * ((j * 16 + step) / (8 * 16))
            if j >= 6 and grid == 1 and False: pass
            sn(b, int(step) if grid >= 1 else step, v, f0=170 + (j * 16 + step) * 1.4)
            step += grid
        if b == 111:  # 1/32 into the drop
            for st in (12, 12.5, 13, 13.5):
                sn(b, st, 1.0, f0=170 + 2 * 16 * 7)
    for b in (15, 47, 79, 175, 207):
        for st in range(8, 16, 1 if b not in (15,) else 2):
            sn(b, st, 0.3 + 0.5 * (st - 8) / 8)
    for b in (31, 63, 127, 143, 159):  # small 1-beat fills
        for st in (12, 13, 14, 15):
            sn(b, st, 0.35 + 0.1 * (st - 12))

    # ---------- bass ----------
    log("bass")
    bv = Voice()
    BV = {
        'a': [0] * 12,
        'b': [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 0],
        'c': [0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 0],
        'd': [0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12],
        'e': [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
        'f': [0, 0, 0, 12, 0, 0, 0, 12, 0, 0, 1, 0],
        'g': [0, 7, 0, 0, 7, 0, 0, 7, 0, 0, 12, 0],
    }
    seqs = {'g1': ['aabaaaca', 'aabaaace'], 'g2': ['abcbabdc', 'abcdabce'],
            'drop': ['abcdacdf', 'cdabcdeg', 'acdbcdaf', 'bdcdfdeg'], 'g3': ['abababce', 'aabbaabe'], 'outro': ['aaabaaab']}
    for bar in range(BARS):
        if not bass_on(bar): continue
        sc = section(bar)
        if bar >= 232: continue
        ph = (bar - [x for x in (G1, G2, DROP, G3, OUTRO) if inr(bar, x)][0][0]) if sc != 'intro' else 0
        pool = seqs[sc]; pat = BV[pool[(ph // 8) % len(pool)][ph % 8]]
        # cutoff automation: closes in the bar before section end, opens through section
        prog = ph / 32.0 if sc in ('g1', 'g2', 'g3') else (ph / 64.0 if sc == 'drop' else 0.5)
        base_peak = {'g1': 700 + 500 * prog, 'g2': 1000 + 800 * prog, 'drop': 1700 + 400 * np.sin(prog * 6.28), 'g3': 1300 + 300 * np.sin(prog * 12), 'outro': 1100}[sc]
        for j in range(12):
            beat, kk = divmod(j, 3); st = beat * 4 + kk + 1
            semi = pat[j]
            if beat == 3 and ph % 8 == 7 and sc in ('drop', 'g2'): semi = 1 if kk < 2 else 0  # phrygian b2 turnaround
            f = float(mtof(F1 + semi)); acc = 1.0 if kk == 1 else 0.88
            bv.note(P(bar, st), int(S16 * 0.92), f, amp=acc, cut0=base_peak * 0.85 * (1.12 if kk == 0 else 1.0), cut1=170, tau=0.032,
                    k=0.55, att=0.0012, rel=0.006)
            midi('Bass', bar, st, 0.92, F1 + semi, 110 if kk == 1 else 100)
    bass = bv.render(sub=0.95, drive=1.6, det=0.0, poles2=True)
    bass = np.stack([bass, bass]); del bv

    # ---------- acid lead ----------
    log("acid")
    av = Voice(); arng = np.random.default_rng(303)
    def mk_seq(prev=None, nchg=4, octmix=0.25):
        deg = [0, 0, 0, 1, 3, 7, 5, 8, 10]
        if prev is None:
            s = [None] * 16
            for i in range(16):
                if arng.random() < 0.78: s[i] = [int(arng.choice(deg)) + (12 if arng.random() < octmix else 0), arng.random() < 0.3, arng.random() < 0.18]
            return s
        s = [list(x) if x else None for x in prev]
        for _ in range(nchg):
            i = int(arng.integers(0, 16))
            s[i] = None if (s[i] and arng.random() < 0.3) else [int(arng.choice(deg)) + (12 if arng.random() < octmix else 0), arng.random() < 0.3, arng.random() < 0.18]
        return s
    seq = None; last_semi = 0
    for bar in range(BARS):
        if not acid_on(bar): continue
        sc = section(bar)
        if (bar - 24) % 8 == 0 or seq is None:
            seq = mk_seq(None if (bar in (24, 112, 176) or seq is None) else seq, nchg=5 if sc == 'drop' else 3, octmix=0.35 if sc in ('drop', 'g2') else 0.2)
        elif bar % 2 == 0:
            seq = mk_seq(seq, nchg=1)
        prog = {'g1': (bar - 24) / 24, 'g2': (bar - 48) / 32, 'drop': (bar - 112) / 64, 'g3': (bar - 176) / 32, 'outro': 0.4}[sc]
        base = {'g1': 350 + 700 * prog, 'g2': 900 + 1800 * prog, 'drop': 1300 + 1600 * abs(np.sin(prog * 9)), 'g3': 700 + 1200 * prog, 'outro': 900}[sc]
        lfo = 1 + 0.35 * np.sin(2 * np.pi * (bar / 6.0))
        tr = 1 if ((bar % 8) in (6, 7) and sc in ('g2', 'drop')) else 0   # b2 transposition
        if sc == 'g3': tr = 3 if bar % 8 >= 4 else 0
        for i, e in enumerate(seq):
            if not e: continue
            semi, acc, sl = e; m = 54 + semi + tr
            nlen = int(S16 * (1.35 if sl else 0.8))
            f_from = float(mtof(last_semi)) if sl else None
            av.note(P(bar, i), nlen, float(mtof(m)), amp=1.0 if acc else 0.7, cut0=base * lfo * (1.7 if acc else 1.0), cut1=base * lfo * 0.25,
                    tau=0.085, k=0.16 if acc else 0.22, att=0.002, rel=0.012, f_from=f_from)
            last_semi = m; midi('Acid', bar, i, 0.8, m, 110 if acc else 85)
    acid = np.stack([av.render(sub=0.0, drive=2.2, det=0.004, poles2=False), av.render(sub=0.0, drive=2.2, det=-0.004, poles2=False)]); del av
    acid = hp(acid, 260)

    # ---------- FM metallic pluck ----------
    log("fm")
    fmv_f = np.full(N, 440, np.float32); fmv_a = np.zeros(N, np.float32); fmv_i = np.zeros(N, np.float32)
    frng = np.random.default_rng(55)
    pool = [0, 1, 3, 7, 8, 10, 12, 13, 15]
    arp = [int(frng.choice(pool)) for _ in range(8)]
    ratio_by_blk = [3.5, 2.76, 1.41, 4.2, 3.5, 5.19, 1.41, 2.76]
    for bar in range(BARS):
        if not fm_on(bar): continue
        sc = section(bar); blk = (bar // 8)
        if bar % 8 == 0: arp = [int(frng.choice(pool)) for _ in range(8)]
        k_e = (5, 7, 9, 6)[blk % 4] if sc != 'g3' else 4
        eu = euclid(k_e, 16, rot=(bar % 4) * 2 + blk)
        tr = 1 if bar % 8 == 7 else 0
        cnt = 0
        for i in range(16):
            if not eu[i]: continue
            m = 66 + arp[cnt % 8] + tr; cnt += 1
            n = int(S16 * 2.2); pos = P(bar, i); n = min(n, N - pos)
            t = np.arange(n) / SR
            fmv_f[pos:pos + n] = mtof(m)
            fmv_a[pos:pos + n] = np.exp(-t / 0.11) * np.minimum(1, t / 0.0015) * np.minimum(1, (n - np.arange(n)) / 200)
            fmv_i[pos:pos + n] = (2.2 + (blk % 3)) * np.exp(-t / 0.07) + 0.4
            midi('FM Pluck', bar, i, 1.5, m, 95)
    ratio = ratio_by_blk[0]
    fm = np.stack([fm_voice(fmv_f, fmv_a, fmv_i, 3.5, SR), fm_voice(fmv_f * 1.003, fmv_a, fmv_i, 3.5, SR)])
    # alternate ratio per block by blending two renders to evolve timbre
    fm2 = np.stack([fm_voice(fmv_f, fmv_a, fmv_i, 1.41, SR), fm_voice(fmv_f * 0.997, fmv_a, fmv_i, 1.41, SR)])
    blkenv = np.zeros(N, np.float32)
    for bar in range(BARS):
        blkenv[P(bar, 0):P(bar + 1, 0)] = 1.0 if (bar // 8) % 2 else 0.0
    blkenv = lp(blkenv, 8, 1).astype(np.float32)
    fm = fm * (1 - blkenv) + fm2 * blkenv
    # pan flutter: tilt L/R with slow lfo
    t_all = np.arange(N, dtype=np.float32) / SR
    del fmv_f, fmv_a, fmv_i, blkenv
    fm = hp(fm, 450)

    # ---------- hook ----------
    log("hook")
    hv = Voice()
    hook = [(0, 7, 3), (3, 3, 3), (6, 1, 2), (8, 0, 4), (12, -2, 2), (14, 0, 2),
            (16, 7, 3), (19, 10, 3), (22, 8, 2), (24, 7, 4), (28, 3, 2), (30, 1, 2)]
    for bar in range(0, BARS, 2):
        if not (hook_on(bar) and hook_on(bar + 1)): continue
        for st, semi, d in hook:
            b2, s2 = bar + st // 16, st % 16
            oct_ = 12 if (inr(bar, DROP) and (bar - 112) % 16 >= 8) else 0
            m = 66 + semi + oct_
            op = 4500 if inr(bar, DROP) else 2200 + 100 * (bar - 88)
            hv.note(P(b2, s2), int(S16 * d * 0.95), float(mtof(m)), amp=1.0, cut0=op, cut1=1100, tau=0.15, k=0.45,
                    att=0.004, rel=0.05, adec=0.35, sus=0.55)
            midi('Hook', b2, s2, d, m, 105)
    hookw = np.stack([hv.render(drive=1.4, det=0.006, poles2=True), hv.render(drive=1.4, det=-0.006, poles2=True)]); del hv
    hookw = hp(hookw, 320)

    # ---------- atmosphere ----------
    log("atmosphere")
    atm = stems(); arn = np.random.default_rng(77)
    dv = Voice(); gate = np.zeros(N, np.float32)
    for s, e in ((0, 16), (80, 112)):
        gate[P(s, 0):P(e, 0)] = 1.0
    gate = lp(gate, 0.7, 1).astype(np.float32)
    dv.f[:] = float(mtof(F1 + 12)); dv.amp[:] = gate
    lfo = (1 + 0.5 * np.sin(2 * np.pi * np.arange(N) / SR / (BEAT / SR * 8))).astype(np.float32)
    dv.cut[:] = 230 * lfo; dv.k[:] = 0.5
    drone = np.stack([dv.render(sub=0.3, drive=1.3, det=0.0035, poles2=True), dv.render(sub=0.3, drive=1.3, det=-0.0035, poles2=True)])
    drone = hp(drone, 70) * 0.55; del dv
    wind = arn.standard_normal(N).astype(np.float32)
    wc = (500 + 450 * np.sin(2 * np.pi * np.arange(N) / SR / 11.0 + 1.0)).astype(np.float32)
    wind = svf_filter(wind, wc, np.full(N, 0.25, np.float32), 1, SR) * gate * 0.35
    atm[:] += drone
    atm[0] += wind; atm[1] += np.roll(wind, 900)
    # sparse metallic bells in intro/break
    bell_f = np.zeros(N, np.float32); bell_a = np.zeros(N, np.float32); bell_i = np.zeros(N, np.float32)
    for bar in list(range(2, 16, 3)) + list(range(82, 112, 3)):
        m = 66 + int(arn.choice([0, 1, 7, 8, 3]))
        pos = P(bar, int(arn.choice([2, 6, 10]))); n = int(1.2 * SR); t = np.arange(n) / SR
        bell_f[pos:pos + n] = mtof(m); bell_a[pos:pos + n] = np.exp(-t / 0.5) * 0.5; bell_i[pos:pos + n] = 1.5 * np.exp(-t / 0.3)
        midi('Atmos Bell', bar, 0, 4, m, 60)
    bell = fm_voice(bell_f, bell_a, bell_i, 2.76, SR); del bell_f, bell_a, bell_i
    bell_send = bell.copy()
    for s, e in ((0, 16), (80, 112)): midi('Drone', s, 0, (e - s) * 16, F1 + 12, 50)

    # ---------- FX ----------
    log("fx")
    fxb = stems(); xrng = np.random.default_rng(99)
    def e_zap():
        d = 0.16 + 0.1 * xrng.random(); n = int(d * SR); t = np.arange(n) / SR
        f0, f1 = xrng.uniform(3500, 9000), xrng.uniform(120, 450)
        f = f1 * (f0 / f1) ** np.exp(-t / (d * 0.3))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR + 2 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * np.exp(-t / (d * 0.5))
        return x * 0.5, 84
    def e_laser():
        d = 0.4 + 0.3 * xrng.random(); n = int(d * SR); t = np.arange(n) / SR
        up = xrng.random() < 0.5
        f = 300 * (12 ** (t / d)) if up else 3600 * (0.08 ** (t / d))
        f = f * (1 + 0.03 * np.sin(2 * np.pi * 22 * t))
        ph = np.cumsum(f) / SR; x = 2 * (ph % 1) - 1
        x = bp(x, 400, 6000, 2) * np.hanning(n) * 1.3
        return x * 0.5, 86
    def e_gurgle():
        d = 0.35 + 0.35 * xrng.random(); n = int(d * SR); t = np.arange(n) / SR
        f = xrng.uniform(70, 300) * (1 + 0.6 * np.sin(2 * np.pi * xrng.uniform(8, 14) * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR + (3 + 3 * np.sin(2 * np.pi * 9 * t)) * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR))
        c = (400 + 1800 * (0.5 + 0.5 * np.sin(2 * np.pi * xrng.uniform(5, 10) * t))).astype(np.float32)
        x = svf_filter(x.astype(np.float32), c, np.full(n, 0.2, np.float32), 1, SR) * np.hanning(n) * 2
        return x * 0.5, 80
    def e_chatter():
        steps = xrng.integers(6, 12); n = int(S16 * (steps + 2)); x = np.zeros(n)
        for i in range(steps):
            if xrng.random() < 0.8:
                fr = xrng.choice([880, 1320, 1760, 2640, 3520]); m = int(S16 * 0.7); t = np.arange(m) / SR
                x[int(i * S16):int(i * S16) + m] += np.sin(2 * np.pi * fr * t + 3 * np.sin(2 * np.pi * fr * 2.01 * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.03)
        return x * 0.35, 96
    def e_revcrash(L=1.6):
        n = int(L * SR); t = np.arange(n) / SR
        x = hp(xrng.standard_normal(n), 3500, 2) * np.exp(-t / (L * 0.35))
        return x[::-1] * 0.6, 49
    EV = []   # (bar, step, fn)
    for bar in range(BARS):
        sc = section(bar)
        every = {'intro': 3, 'g1': 3, 'g2': 2, 'brk': 3, 'drop': 2, 'g3': 4, 'outro': 4}[sc]
        if bar % every != 0 and not (sc == 'drop' and bar % 4 == 1): continue
        if sc == 'outro' and bar >= 224: continue
        for _ in range(1 if sc not in ('drop', 'g2') else 2):
            fn = xrng.choice([e_zap, e_laser, e_gurgle, e_chatter, e_zap, e_gurgle])
            EV.append((bar, int(xrng.choice([2, 6, 10, 11, 14])), fn))
    for bar in (7, 15, 23, 47, 63, 79, 111, 143, 175, 207):
        EV.append((bar, 8 if bar not in (111,) else 8, e_revcrash))
    sends_rev = np.zeros(N, np.float32); sends_dly = np.zeros(N, np.float32)
    for bar, st, fn in EV:
        x, nt = fn()
        x = np.asarray(x, np.float32)
        pos = P(bar, st)
        if fn is e_revcrash:  # land the reverse swell exactly on next downbeat
            pos = P(bar + 1, 0) - len(x)
        x = np.asarray(x, np.float32)
        w = (xrng.random() * 2 - 1) * 0.9
        place(fxb, x, pos, 1.0, pan=w)
        sends_dly[max(pos, 0):pos + len(x)] += 0.5
        sends_rev[max(pos, 0):pos + len(x)] += 0.5
        midi('FX', bar if fn is not e_revcrash else bar, st if fn is not e_revcrash else 8, 4, nt, 90)
    # crashes on section starts (forward, with reverb)
    for bar in (16, 48, 112, 176, 208):
        n = int(2.4 * SR); t = np.arange(n) / SR
        cr = hp(xrng.standard_normal(n), 4000, 2) * np.exp(-t / 0.7) * 0.5
        place(fxb, cr.astype(np.float32), P(bar, 0), 1.0, pan=0.0); sends_rev[P(bar, 0):P(bar, 0) + n] += 0.4
        midi('FX', bar, 0, 4, 49, 100)
    # risers: noise + pitch rise over 16 bars before the break drop, 8 before break, 8 before g3
    def riser(b0, b1, f_hi=9000):
        s0, s1 = P(b0, 0), P(b1, 0); n = s1 - s0; u = np.linspace(0, 1, n, dtype=np.float32)
        nz = xrng.standard_normal(n).astype(np.float32)
        c = (180 * (f_hi / 180) ** u ** 1.5).astype(np.float32)
        x = svf_filter(nz, c, np.full(n, 0.35, np.float32), 1, SR) * (0.1 + 0.9 * u ** 2.2) * 2.2
        fq = 90 * 2 ** (u * 5.5)
        tone = np.sin(2 * np.pi * np.cumsum(fq) / SR) * u ** 2.5 * 0.3
        x = x + tone.astype(np.float32)
        if b1 == 112: x[-int(S16 * 2):] = 0  # leave air for the drop
        wide = np.stack([x, np.roll(x, 600)])
        fxb[:, s0:s1] += wide * 0.8; sends_rev[s0:s1] += 0.12 * u
        midi('FX', b0, 0, (b1 - b0) * 16, 72, 80)
    riser(96, 112); riser(72, 80); riser(168, 176, 7000); riser(200, 208, 6000)
    # downlifter after the drop hits / after break start
    n = int(3.0 * SR); u = np.linspace(0, 1, n, dtype=np.float32)
    dl = svf_filter(xrng.standard_normal(n).astype(np.float32), (7000 * (0.04 ** u)).astype(np.float32), np.full(n, 0.4, np.float32), 1, SR) * (1 - u) * 1.2
    place(fxb, dl, P(80, 0), 0.8, pan=0.0); midi('FX', 80, 0, 24, 55, 80)

    # ---------- sends / returns ----------
    log("delay + reverb returns")
    # delay throws: acid (gated throws), fm + hook (constant), fx (via sends_dly)
    thr = np.full(N, 0.0, np.float32)
    for bar in range(BARS):
        if bar % 4 == 3: thr[P(bar, 8):P(bar + 1, 0)] = 1.0
        if bar % 8 == 7: thr[P(bar, 4):P(bar + 1, 0)] = 1.0
    thr = lp(thr, 40, 1).astype(np.float32)
    dly_in = (acid.sum(0) * (0.12 + 0.9 * thr) * 0.6 + fm.sum(0) * 0.5 * 0.55 + hookw.sum(0) * 0.35 * 0.5 + fxb.sum(0) * np.clip(sends_dly, 0, 1) * 0.4 + bell_send * 0.3).astype(np.float32)
    D = int(round(3 * S16))
    dl_, dr_ = pingpong(dly_in, D, 0.52, 0.55)
    delay_ret = hp(np.stack([dl_, dr_]), 250)
    log("reverb 1")
    rev_in = (hookw.sum(0) * 0.25 + fm.sum(0) * 0.12 + acid.sum(0) * 0.04 + fxb.sum(0) * np.clip(sends_rev, 0, 1) * 0.5 +
              snr.sum(0) * 0.35 + drums.sum(0) * np.clip(snr_send, 0, 1) * 0.12 + bell * 0.5).astype(np.float32)
    rev_ret = reverb(rev_in, rt=1.7, damp=0.4)
    log("reverb 2")
    rev2_ret = reverb((atm.sum(0) * 0.5).astype(np.float32), rt=4.5, damp=0.5, size=1.8)

    # ---------- mix ----------
    log("mix")
    mix = np.zeros((2, N), np.float32)
    G = dict(kick=0.95, bass=1.25, drums=1.0, perc=0.32, snr=0.6, acid=0.2, fm=0.18, hook=0.17, fx=0.4, atm=0.45,
             delay=0.7, rev=0.5, rev2=0.9)
    kick_only = stems()
    # split kick (centre, dry) from the rest of the drum bus so it can be gained separately
    mix += bass * G['bass'] + acid * G['acid'] + fm * G['fm'] + hookw * G['hook'] + fxb * G['fx']
    mix += perc * G['perc'] + snr * G['snr'] + atm * G['atm'] * 0.5 + bell[None, :] * 0.2
    mix += delay_ret * G['delay'] + rev_ret * G['rev'] + rev2_ret * G['rev2']
    return mix, drums, kick

PRE_DB = -11.0
def master(mix, drums):
    log("master")
    x = mix + drums * 0.95
    x = hp(x, 28, 2)
    # mono below 120 Hz
    m = 0.5 * (x[0] + x[1]); s = 0.5 * (x[0] - x[1])
    s = signal.sosfilt(signal.butter(4, 120, 'high', fs=SR, output='sos'), s)
    x = np.stack([m + s, m - s]).astype(np.float32)
    # gentle tilt: a touch of presence, tame >12k
    x = lp(x, 15000, 1)
    # normalise drop RMS, gentle soft clip, DC removal, lookahead limiter
    a, b = P(112, 0), P(176, 0)
    rms = np.sqrt((x[:, a:b] ** 2).mean())
    x = x * (10 ** (PRE_DB / 20) / rms)
    x = np.tanh(x * 1.25) / np.tanh(1.25)
    x = hp(x, 20, 1).astype(np.float32)
    ceil = 10 ** (-0.3 / 20)
    pk = np.maximum(np.abs(x[0]), np.abs(x[1]))
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    w = 221
    g = minimum_filter1d(g, w); g = uniform_filter1d(g, w).astype(np.float32)
    x = x * g
    x = np.clip(x, -ceil, ceil)
    # fade last half-second guard
    end = P(BARS, 0) + 2 * SR
    x = x[:, :end]
    x[:, -int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    return x

def write_midi(path):
    PPQ = 480; tracks = {}
    order = []
    for tr, bar, st, dur, note, vel in MID:
        if tr not in tracks: tracks[tr] = []; order.append(tr)
        t0 = int(round((bar * 16 + st) * PPQ / 4)); t1 = t0 + max(1, int(round(dur * PPQ / 4)))
        tracks[tr].append((t0, t1, note, vel))
    drumtracks = {'Kick', 'Hats', 'Clap', 'Congas', 'Rim', 'Shaker', 'Snare'}
    def vl(v):
        b = [v & 0x7f]; v >>= 7
        while v: b.append((v & 0x7f) | 0x80); v >>= 7
        return bytes(reversed(b))
    def chunk(t, d): return t + struct.pack('>I', len(d)) + d
    out = [chunk(b'MThd', struct.pack('>HHH', 1, len(order) + 1, PPQ))]
    meta = vl(0) + b'\xff\x03' + bytes([9]) + b'Tempo Map' + vl(0) + b'\xff\x51\x03' + struct.pack('>I', int(60e6 / BPM))[1:] + \
        vl(0) + b'\xff\x58\x04\x04\x02\x18\x08' + vl(0) + b'\xff\x59\x02\xfa\x01' + vl(0) + b'\xff\x2f\x00'
    out.append(chunk(b'MTrk', meta))
    for ci, tr in enumerate(order):
        ch = 9 if tr in drumtracks else (ci % 8)
        ev = []
        for t0, t1, n, v in tracks[tr]:
            ev.append((t0, 1, 0x90 | ch, n, v)); ev.append((t1, 0, 0x80 | ch, n, 0))
        ev.sort(key=lambda e: (e[0], e[1]))
        d = vl(0) + b'\xff\x03' + bytes([len(tr)]) + tr.encode(); last = 0
        for t, _, st, n, v in ev:
            d += vl(t - last) + bytes([st, n, v]); last = t
        d += vl(0) + b'\xff\x2f\x00'
        out.append(chunk(b'MTrk', d))
    open(path, 'wb').write(b''.join(out))

if __name__ == '__main__':
    mix, drums, _ = build()
    x = master(mix, drums)
    wav = os.path.join(OUT, 'track.wav'); mp3 = os.path.join(OUT, 'track.mp3')
    wavfile.write(wav, SR, (x.T * 32767).astype(np.int16))
    log("encoding mp3 320k")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-b:a', '320k', '-codec:a', 'libmp3lame', mp3], check=True)
    write_midi(os.path.join(OUT, 'track.mid'))
    log("done", x.shape[1] / SR, "s")
