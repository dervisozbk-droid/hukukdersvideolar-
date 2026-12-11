"""Bir şarkı kesiti için kelime zamanlaması + ritim verisi hazırlar.

Kullanım:
    python3 prepare.py <sarki.mp3> <baslangic_sn> <sure_sn> <sozler.txt> <cikti.json>

sozler.txt: kullanıcının verdiği, kesitteki sözler (her satır bir dize).
Whisper kelime zamanları alınır, verilen metinle hizalanır; böylece ekrana
her zaman kullanıcının metni basılır, zamanlama sesten gelir.
"""
import difflib
import json
import re
import subprocess
import sys
import tempfile

import librosa
import numpy as np
import soundfile as sf

song, start, dur, lyr_path, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]

lines = [l.strip() for l in open(lyr_path, encoding="utf-8") if l.strip() and not l.startswith("#")]
words = []  # (kelime, satır_no)
for li, l in enumerate(lines):
    for w in l.split():
        words.append((w, li))


def norm(w):
    w = w.lower().replace("i̇", "i")
    w = w.translate(str.maketrans("çğıöşüâîû", "cgiosuaiu"))
    return re.sub(r"[^a-z0-9]", "", w)


# --- ses
tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(dur), "-i", song,
                "-ac", "1", "-ar", "16000", tmp], check=True)
audio, _ = sf.read(tmp, dtype="float32")

from faster_whisper import WhisperModel  # noqa: E402

model = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = model.transcribe(audio, language="tr", word_timestamps=True,
                           initial_prompt=" ".join(lines)[:800], condition_on_previous_text=False)
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if norm(w.word)]

# --- hizalama (karakter benzerliğine dayalı kelime eşleme)
A = [norm(w) for w, _ in words]
B = [norm(w) for w, _, _ in heard]
times = [None] * len(words)
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            times[i1 + k] = heard[j1 + k][1:]
    elif tag == "replace":
        # orantılı dağıt
        bs, be = heard[j1][1], heard[j2 - 1][2]
        n = i2 - i1
        for k in range(n):
            times[i1 + k] = (bs + (be - bs) * k / n, bs + (be - bs) * (k + 1) / n)
# eşleşmeyenleri komşulardan doldur
known = [i for i, t in enumerate(times) if t]
for i in range(len(times)):
    if times[i] is None:
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        a = times[prev][1] if prev is not None else 0.0
        b = times[nxt][0] if nxt is not None else dur
        gap = [k for k in range(len(times)) if (prev is None or k > prev) and (nxt is None or k < nxt)]
        idx = gap.index(i)
        times[i] = (a + (b - a) * idx / len(gap), a + (b - a) * (idx + 1) / len(gap))
# monoton ve makul süre
res = []
for i, ((w, li), (s, e)) in enumerate(zip(words, times)):
    if res and s < res[-1]["s"]:
        s = res[-1]["s"] + 0.02
    e = max(e, s + 0.12)
    res.append({"w": w, "s": round(s, 3), "e": round(e, 3), "line": li})

# --- ritim ve enerji
y, sr = librosa.load(tmp, sr=16000)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
bt = librosa.frames_to_time(beats, sr=sr).tolist()
onset = librosa.onset.onset_strength(y=y, sr=sr, hop_length=160)  # 100 fps
onset = (onset / (onset.max() + 1e-9)).round(3).tolist()
rms = librosa.feature.rms(y=y, hop_length=160)[0]
rms = (rms / (rms.max() + 1e-9)).round(3).tolist()

json.dump({"start": start, "dur": dur, "lines": lines, "words": res, "beats": [round(b, 3) for b in bt],
           "tempo": float(np.atleast_1d(tempo)[0]), "onset": onset, "rms": rms},
          open(out, "w"), ensure_ascii=False)
matched = sum(1 for t in sm.get_opcodes() if t[0] == "equal")
print(f"ok: {len(res)} kelime, {len(lines)} satır, tempo {float(np.atleast_1d(tempo)[0]):.1f}")
