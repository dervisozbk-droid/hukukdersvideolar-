"""Gecenin Bir Vakti — mix: the song (fade-in from low, a dip before the freeze, fade-out under the end card),
a quiet sea / wind bed and short synthesised foley on the picture's events (events.json). → out/mix.wav"""
import json, os, sys
import numpy as np
import soundfile as sf
import soxr
from scipy.signal import butter, sosfilt

LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add

HERE = os.path.dirname(os.path.abspath(__file__))
SONG0 = 46.59
E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = E['dur']; EV = E['ev']
N = int(round(DUR * SR))

# ------------------------------------------------------------------ the song
y, sr = sf.read(os.path.join(HERE, 'assets', 'song.wav'), always_2d=True)
y = y[int(SONG0 * sr): int((SONG0 + DUR + .5) * sr)]
y = soxr.resample(y, sr, SR)[:N]
if len(y) < N: y = np.pad(y, ((0, N - len(y)), (0, 0)))
tt = np.arange(N) / SR
def db(x): return 10 ** (x / 20)
def ramp(t, a, b): return np.clip((t - a) / (b - a), 0, 1)
def sm(u): return u * u * (3 - 2 * u)
gain_db = np.zeros(N)
gain_db += -26 * (1 - sm(ramp(tt, 0, 3.2)))                      # starts low
dip = sm(ramp(tt, 32.25, 32.5)) * (tt < 33.0)                     # near-silence before the freeze
gain_db += -15 * dip
gain_db += -60 * sm(ramp(tt, 49.6, DUR))                           # out under the end card
sos = butter(4, 520, 'low', fs=SR, output='sos')
ylp = np.stack([sosfilt(sos, y[:, c]) for c in range(2)], 1)
song = (y * (1 - dip)[:, None] + ylp * dip[:, None]) * db(gain_db)[:, None]

out = np.zeros((N, 2))
out += song

# ------------------------------------------------------------------ beds
rng = np.random.default_rng(3)
def bed_sea(d):
    b = sfx.brown(d); b = lp(hp(b, 70), 900)
    t = t_(d); wave = .55 + .45 * np.sin(2 * np.pi * t / 6.5) ** 2
    return norm(b * wave)
def bed_wind(d):
    n = noise(d); t = t_(d)
    w = bp(n, 250, 1100) * (.5 + .5 * np.sin(2 * np.pi * t / 9 + 1) ** 2)
    return norm(w)
sea = bed_sea(DUR)
sea_g = np.where(tt < 25.31, db(-30), db(-36)) * (1 - sm(ramp(tt, 51, DUR)))
sea_g += db(-26) * (1 - sm(ramp(tt, 0, 3.2)))                      # the sea carries the opening while the song is low
out += (sea * sea_g)[:, None] * [.9, 1.0]
wind = bed_wind(DUR) * db(-34) * sm(ramp(tt, 25.0, 26.0)) * (1 - sm(ramp(tt, 51, DUR)))
out += wind[:, None] * [1.0, .85]

# ------------------------------------------------------------------ foley (all short)
def plank(v=1):
    d = .14; t = t_(d)
    x = np.sin(2 * np.pi * 120 * t * (1 - .8 * t)) * env_exp(d, .025) + lp(noise(d), 1400) * env_exp(d, .012) * .7 + bp(noise(d), 1800, 3500) * env_exp(d, .004) * .3
    return norm(x) * v
def cloth(v=1):
    d = .16; t = t_(d)
    return norm(bp(noise(d), 900, 4500) * np.sin(np.pi * t / d) ** 1.5) * v
def hand(v=1):
    d = .09; return norm(hp(noise(d), 700) * env_exp(d, .008) + bp(noise(d), 300, 900) * env_exp(d, .02) * .5) * v
def splash(v=1, small=0):
    d = .22 if small else .32; t = t_(d)
    x = bp(noise(d), 600, 7000) * env_exp(d, .05 if small else .08)
    ch = np.sin(2 * np.pi * np.cumsum(700 + 1400 * t / d) / SR) * env_exp(d, .03) * .25
    return norm(x + ch) * v
def drip(v=1, f0=900, f1=1900):
    d = .12; t = t_(d); f = f0 + (f1 - f0) * np.minimum(1, t / .035)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .025) + hp(noise(d), 3000) * env_exp(d, .003) * .2) * v
def whistle(v=1):
    d = .5; t = t_(d)
    am = .65 + .35 * np.sign(np.sin(2 * np.pi * 34 * t))
    x = (np.sin(2 * np.pi * 2850 * t) + .5 * np.sin(2 * np.pi * 2990 * t)) * am
    e = np.minimum(1, t / .02) * np.minimum(1, (d - t) / .08)
    return norm(lp(x, 6000) * e + bp(noise(d), 2500, 3500) * e * .15) * v
def grow(v=1):
    d = .45; t = t_(d)
    x = np.sin(2 * np.pi * 52 * t * (1 - .35 * t)) * env_exp(d, .11) + lp(noise(d), 500) * env_exp(d, .03) * .6
    up = bp(noise(d), 1500, 5000) * np.exp(-((t - .03) / .05) ** 2) * .25
    return norm(x + up) * v
def swell(v=1):
    d = .7; t = t_(d)
    return norm(lp(noise(d), 1200) * np.sin(np.pi * t / d) ** 2 + np.sin(2 * np.pi * 98 * t) * np.sin(np.pi * t / d) ** 2 * .3) * v
def impact(v=1):
    d = 3.2; t = t_(d)
    boom = np.sin(2 * np.pi * 44 * t * (1 - .12 * t)) * env_exp(d, .35)
    burst = lp(noise(d), 2500) * env_exp(d, .05)
    tail = lp(hp(noise(d), 300), 3000) * env_exp(d, .9) * .22
    shimmer = sum(a * np.sin(2 * np.pi * f * t) * env_exp(d, tau) for f, a, tau in [(523, .12, 1.2), (784, .08, 1.0), (1046, .05, .8)])
    return norm(boom + burst * .8 + tail + shimmer) * v
def clink(v=1):
    d = .5; t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * t) * env_exp(d, tau) for f, a, tau in [(3150, 1, .09), (4720, .6, .06), (6280, .35, .04), (2210, .3, .12)])
    x = x + hp(noise(d), 4000) * env_exp(d, .002) * .6
    p = plank(.4); x[:len(p)] += p
    return norm(x) * v
def wade(v=1):
    d = .3; t = t_(d); return norm(lp(bp(noise(d), 200, 2500), 1500) * np.sin(np.pi * t / d) ** 1.2) * v
def plop(v=1):
    a = drip(1, 300, 900); b = splash(.6)
    x = np.zeros(max(len(a), len(b))); x[:len(a)] += a; x[:len(b)] += b * .7
    return norm(x) * v

for e in EV:
    t, k, g, pan = e['t'], e['type'], e.get('gain', .5), e.get('pan', 0)
    if k == 'plank': add(out, plank(), t, g * db(-17), pan)
    elif k == 'step': add(out, plank(.6), t, g * db(-16), pan)
    elif k == 'cloth': add(out, cloth(), t - .05, g * db(-20), pan)
    elif k == 'hand': add(out, hand(), t, g * db(-17), pan)
    elif k == 'whoosh': add(out, sfx.whoosh(e.get('dur', .4)), t - e.get('dur', .4) * .6, g * db(-15), pan)
    elif k == 'splash': add(out, splash(1, e.get('small', 0)), t, g * db(-14), pan + rng.uniform(-.15, .15))
    elif k == 'snatch': add(out, sfx.whoosh(.18), t - .1, g * db(-13)); add(out, cloth(), t, g * db(-18))
    elif k == 'toss': add(out, sfx.whoosh(.3), t, g * db(-17))
    elif k == 'catch': add(out, hand(), t, g * db(-14)); add(out, plank(.5), t + .01, g * db(-20))
    elif k == 'whistle': add(out, whistle(), t, g * db(-14), -.3)
    elif k == 'grow': add(out, grow(), t, g * db(-11))
    elif k == 'swell': add(out, swell(), t - .35, g * db(-18))
    elif k == 'drip': add(out, drip(), t, g * db(-14))
    elif k == 'impact': add(out, impact(), t, g * db(-8))
    elif k == 'clink': add(out, clink(), t, g * db(-14), .1)
    elif k == 'throw': add(out, sfx.whoosh(.32), t - .12, g * db(-14))
    elif k == 'plop': add(out, plop(), t, g * db(-12), .2)
    elif k == 'wade': add(out, wade(), t, g * db(-19), .15)

pk = np.abs(out).max()
if pk > .98: out *= .98 / pk
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), out.astype(np.float32), SR, subtype='FLOAT')
print('mix', DUR, 's, peak', round(float(np.abs(out).max()), 3))
