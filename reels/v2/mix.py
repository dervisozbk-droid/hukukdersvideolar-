"""Şarkı + ses efektleri miksajı ve video birleştirme.

Kullanım: python3 mix.py <sarki.mp3> <sfx_klasoru> <kareler_klasoru> <cikti.mp4>
"""
import subprocess
import sys

song, sfx, frames, out = sys.argv[1:5]
OFFSET, DUR = 160.6, 52.4

# (başlangıç sn, dosya, ses seviyesi, bus) — bus: 'hit' müziği anlık kısar, 'amb' arka plan
CUES = [
    (0.10, "shutter", 1.1, "hit"),
    (0.00, "crackle", 0.45, "amb"),
    (4.70, "whoosh", 0.9, "hit"),
    (5.35, "neon", 0.9, "amb"),
    (10.35, "keys", 1.3, "hit"),
    (12.20, "riser", 0.7, "amb"),
    (12.80, "thunder1", 1.8, "hit"),
    (12.90, "rain", 0.55, "amb"),
    (15.60, "thunder2", 1.1, "hit"),
    (16.75, "whoosh", 0.8, "hit"),
    (18.80, "car", 0.9, "amb"),
    (20.30, "whoosh", 0.7, "hit"),
    (21.40, "crows", 1.4, "hit"),
    (23.80, "shutter_slam", 1.8, "hit"),
    (24.45, "sparks", 1.2, "hit"),
    (25.90, "train_leave", 1.1, "amb"),
    (28.00, "underwater", 1.3, "amb"),
    (30.95, "heartbeat", 1.6, "hit"),
    (30.80, "riser", 1.0, "amb"),
    (32.65, "glass", 1.8, "hit"),
    (32.65, "impact", 1.6, "hit"),
    (34.00, "rain", 0.5, "amb"),
    (36.50, "thunder2", 1.0, "hit"),
    (38.75, "thunder1", 1.2, "hit"),
    (40.95, "impact", 1.6, "hit"),
    (41.00, "footsteps", 1.2, "amb"),
    (44.55, "whoosh", 1.0, "hit"),
    (45.40, "train_arrive", 1.2, "amb"),
    (48.40, "doves", 1.3, "hit"),
    (50.30, "whoosh", 0.6, "amb"),
]
# Bu kesitlerde yağmur sesi biraz kısılır/bitirilir
RAIN_CUTS = {12.90: (12.90, 21.0), 34.00: (34.0, 49.0)}

inputs = ["-framerate", "30", "-i", f"{frames}/f%05d.jpg",
          "-ss", str(OFFSET), "-t", str(DUR), "-i", song]
filt = []
hits, ambs = [], []
for i, (t, name, vol, bus) in enumerate(CUES):
    inputs += ["-i", f"{sfx}/{name}.mp3"]
    idx = i + 2
    chain = f"[{idx}:a]aresample=44100,aformat=channel_layouts=stereo"
    if t in RAIN_CUTS and name == "rain":
        a, b = RAIN_CUTS[t]
        ln = b - a
        chain += f",aloop=loop=2:size=2e6,atrim=0:{ln},afade=t=in:d=1.2,afade=t=out:st={ln - 2}:d=2"
    if name == "crackle":
        chain += ",afade=t=out:st=10.5:d=2"
    chain += f",volume={vol},adelay={int(t * 1000)}|{int(t * 1000)}[s{i}]"
    filt.append(chain)
    (hits if bus == "hit" else ambs).append(f"[s{i}]")

filt.append(f"{''.join(hits)}amix=inputs={len(hits)}:normalize=0,asplit=2[hitbus][hitsc]")
filt.append(f"{''.join(ambs)}amix=inputs={len(ambs)}:normalize=0[ambbus]")
filt.append(f"[1:a]aresample=44100,afade=t=in:d=0.3,afade=t=out:st={DUR - 1.6}:d=1.6,volume=0.95[mus]")
# sinematik: efekt vurduğunda müzik kısılır
filt.append("[mus][hitsc]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=450:makeup=1[musd]")
filt.append("[musd][hitbus][ambbus]amix=inputs=3:normalize=0,alimiter=limit=0.95:level=false,"
            f"atrim=0:{DUR}[aout]")

cmd = ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(filt),
       "-map", "0:v", "-map", "[aout]",
       "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-t", str(DUR), out]
subprocess.run(cmd, check=True)
print("ok", out)
