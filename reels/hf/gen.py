"""Şarkı yapılandırmasından HyperFrames projesi üretir.

Kullanım: python3 gen.py <song.json>

song.json alanları:
  out            proje klasörü
  data           prepare.py çıktısı (kelime zamanları)
  song           mp3 yolu, media_start (sn), duration (sn)
  palette        {ink, dim, accent, accent2, pill, pillText}
  fonts          {key, caption, serif}
  hook, artist, title
  keys           [[satır, kelime_no, "METİN", "efekt"], ...]
  bg             compositions/bg.html için şablon dosyası
  flashes        arka plan için anlar (sn)
  focus          arka plan odak anları [[t, değer], ...]
  sfx            [[t, ses]]
"""
import html
import json
import os
import shutil
import sys

cfg = json.load(open(sys.argv[1]))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = cfg["out"]
D = json.load(open(cfg["data"]))
DUR = cfg["duration"]
P = cfg["palette"]
F = cfg["fonts"]
os.makedirs(f"{OUT}/compositions", exist_ok=True)
os.makedirs(f"{OUT}/assets", exist_ok=True)
shutil.copy(cfg["song"], f"{OUT}/assets/song.mp3")
for _, s in cfg.get("sfx", []):
    shutil.copy(os.path.join(HERE, "sfx", s), f"{OUT}/assets/{s}")

# ------------------------------------------------------------------ satırlar
lines = []
for i, txt in enumerate(D["lines"]):
    ws = [w for w in D["words"] if w["line"] == i]
    if ws:
        lines.append({"i": i, "txt": txt, "ws": ws, "s": ws[0]["s"], "e": ws[-1]["e"]})
for k, l in enumerate(lines):
    nxt = lines[k + 1]["s"] if k + 1 < len(lines) else DUR - 0.3
    l["end"] = round(min(nxt - 0.06, max(l["e"] + 0.5, l["e"] + 0.15)), 3)
    if k + 1 == len(lines):
        l["end"] = round(min(l["e"] + 1.2, cfg.get("outro_at", DUR) - 0.05), 3)
L = {l["i"]: l for l in lines}
for ci in cfg.get("chorus_lines", []):
    if ci in L: L[ci]["chorus"] = True
esc = html.escape


def up(s):
    return s.replace("i", "İ").upper() if False else s.upper().replace("I", "I")


def tr_upper(s):
    return "".join({"i": "İ", "ı": "I"}.get(c, c.upper()) for c in s)


# ------------------------------------------------------------------ kinetik tipografi
key_html, key_js = [], []
rows_per_line = {}
for n, (li, wi, text, fx) in enumerate(cfg["keys"]):
    l = L[li]
    ws = l["ws"]
    t0 = round(max(0.05, ws[min(wi, len(ws) - 1)]["s"] - 0.08), 3)
    row = rows_per_line.get(li, 0)
    rows_per_line[li] = row + 1
    t1 = l["end"]
    if t1 - t0 < 0.4:
        t1 = t0 + 0.4
    text = tr_upper(text)
    chars = len(text)
    two = sum(1 for k2 in cfg["keys"] if k2[0] == li) > 1
    cap = cfg.get("key_max", 290) if not two else (230 if row == 0 else 170)
    size = min(cap, int(700 / (0.4 * max(chars, 3))))
    if fx == "small":
        size = min(size, 110)
    letters = "".join(f'<span class="l">{"&nbsp;" if c == " " else esc(c)}</span>' for c in text)
    extra = ""
    if fx == "echo":
        extra = "".join(f'<span class="echo e{j}">{esc(text)}</span>' for j in range(3))
    if fx == "split":
        extra = f'<span class="half top">{esc(text)}</span><span class="half bot">{esc(text)}</span>'
    if fx == "drip":
        extra = '<span class="drip"></span>'
    cls = "chorus" if l.get("chorus") else ""
    key_html.append(
        f'<div id="k{n}" class="clip key row{row} fx-{fx} {cls}" data-start="{t0}" data-duration="{round(t1 - t0, 3)}" '
        f'data-track-index="{row}" style="--s:{size}px">{extra}<span class="kt">{letters}</span></div>')
    key_js.append({"id": f"k{n}", "s": t0, "e": round(t1, 3), "fx": fx, "row": row})

hook = cfg.get("hook")
outro_at = cfg.get("outro_at", DUR - 2.4)

type_html = f"""<template>
<style>
#root {{ position:absolute; inset:0; overflow:visible; }}
.key {{ position:absolute; left:120px; width:768px; top:{cfg.get("key_y", 600)}px; text-align:center; white-space:nowrap;
  font-family:{F["key"]}; font-size:var(--s); line-height:0.92; color:{P["ink"]}; letter-spacing:0.01em; opacity:1; }}
.key.row1 {{ top:{cfg.get("key_y", 600) + cfg.get("row_gap", 250)}px; }}
.fx-type .l {{ opacity:0; }}
.key .kt {{ position:relative; display:inline-block; }}
.key .l {{ display:inline-block; will-change:transform; }}
.fx-invert .kt {{ background:{P["ink"]}; color:{P["ground"]}; padding:0.02em 0.14em 0.06em; }}
.fx-outline .kt {{ color:transparent; -webkit-text-stroke:3px {P["ink"]}; }}
.fx-glow .kt, .fx-focus .kt {{ text-shadow:0 0 40px {P["accent"]}88; }}
.fx-sink .kt {{ color:{P["dim"]}; }}
.fx-small .kt {{ font-family:{F["serif"]}; font-style:italic; text-transform:lowercase; color:{P["accent"]}; letter-spacing:0.02em; }}
.key.chorus .kt, .fx-gold .kt {{ color:{P["accent"]}; text-shadow:0 0 50px {P["accent"]}66; }}
.fx-drip .l {{ background:linear-gradient(180deg,#ffe3a0,{P["accent"]} 55%,#b07a22); -webkit-background-clip:text; background-clip:text; color:transparent; }}
.drip {{ position:absolute; left:58%; top:88%; width:14px; height:160px; border-radius:7px; background:linear-gradient({P["accent"]},#b07a22); transform-origin:top; }}
.echo {{ position:absolute; left:0; right:0; top:0; color:transparent; -webkit-text-stroke:2px {P["accent2"]}; opacity:0; }}
.half {{ position:absolute; left:0; right:0; color:{P["ink"]}; opacity:0; }}
.half.top {{ clip-path:inset(0 0 52% 0); }} .half.bot {{ clip-path:inset(48% 0 0 0); }}
#hook {{ position:absolute; left:120px; width:768px; top:330px; text-align:center; font-family:{F["serif"]}; font-style:italic;
  font-size:44px; color:{P["ink"]}; opacity:0; padding:0 20px; line-height:1.25; }}
#outro {{ position:absolute; left:120px; width:768px; top:700px; text-align:center; opacity:0; }}
#outro .t {{ font-family:{F["serif"]}; font-style:italic; font-size:76px; color:{P["ink"]}; line-height:1.12; white-space:normal; }}
#outro .a {{ margin-top:30px; font-family:{F["caption"]}; font-weight:700; font-size:30px; letter-spacing:0.5em; color:{P["accent"]}; }}
#outro .rule {{ width:0; height:2px; margin:36px auto 0; background:{P["accent"]}; }}
</style>
<div id="root" data-composition-id="type" data-width="1080" data-height="1920" data-layout-allow-overflow>
{"".join(key_html)}
<div id="hook" class="clip" data-start="0.1" data-duration="2.7" data-track-index="2">{esc(hook or "")}</div>
<div id="outro" class="clip" data-start="{outro_at}" data-duration="{round(DUR - outro_at, 3)}" data-track-index="2">
  <div class="t">{esc(cfg["title"])}</div><div class="rule"></div><div class="a">{esc(tr_upper(cfg["artist"]))}</div></div>
</div>
<script>
(function(){{
const KEYS = {json.dumps(key_js)};
const tl = gsap.timeline({{ paused:true }});
function rnd(s){{ return function(){{ s=(s*16807)%2147483647; return (s-1)/2147483646; }}; }}
const R = rnd(7);
KEYS.forEach(k => {{
  const el = document.getElementById(k.id), kt = el.querySelector('.kt'), ls = el.querySelectorAll('.l');
  const s = k.s, e = k.e, d = e - s;
  switch (k.fx) {{
    case 'rise': case 'final':
      tl.fromTo(ls, {{ y:90, opacity:0, filter:'blur(14px)' }}, {{ y:0, opacity:1, filter:'blur(0px)', duration:0.6, ease:'power3.out', stagger:0.035 }}, s);
      if (k.fx==='final') tl.fromTo(kt, {{ scale:1 }}, {{ scale:1.07, duration:d, ease:'none' }}, s); break;
    case 'track':
      tl.fromTo(kt, {{ opacity:0, filter:'blur(8px)' }}, {{ opacity:1, filter:'blur(0px)', duration:0.6, ease:'power2.out' }}, s);
      ls.forEach((l,i)=> tl.fromTo(l, {{ x:(i-(ls.length-1)/2)*38 }}, {{ x:0, duration:0.9, ease:'expo.out' }}, s)); break;
    case 'invert':
      tl.fromTo(kt, {{ clipPath:'inset(0 100% 0 0)' }}, {{ clipPath:'inset(0 0% 0 0)', duration:0.45, ease:'power3.inOut' }}, s); break;
    case 'outline':
      tl.fromTo(kt, {{ opacity:0, scale:1.15 }}, {{ opacity:1, scale:1, duration:0.7, ease:'power3.out' }}, s); break;
    case 'glow': case 'gold':
      tl.fromTo(kt, {{ opacity:0, scale:0.92, filter:'blur(10px)' }}, {{ opacity:1, scale:1, filter:'blur(0px)', duration:0.8, ease:'power2.out' }}, s); break;
    case 'spike':
      tl.fromTo(ls, {{ opacity:0, scaleY:1.8, skewX:()=> (R()-0.5)*70 }}, {{ opacity:1, scaleY:1, skewX:0, duration:0.3, ease:'power4.out', stagger:0.03 }}, s);
      ls.forEach((l,i)=>{{ for (let j=0;j<6;j++) tl.to(l, {{ x:(R()-0.5)*10, y:(R()-0.5)*8, duration:0.08, ease:'none' }}, s+0.4+j*0.09); tl.to(l, {{ x:0, y:0, duration:0.1 }}, s+0.95); }}); break;
    case 'drop':
      tl.fromTo(kt, {{ y:-240, opacity:0 }}, {{ y:0, opacity:1, duration:0.55, ease:'back.out(1.4)' }}, s); break;
    case 'stretch':
      tl.fromTo(kt, {{ scaleX:0.25, opacity:0 }}, {{ scaleX:1, opacity:1, duration:0.8, ease:'expo.out' }}, s); break;
    case 'sink':
      tl.fromTo(kt, {{ opacity:0, y:-30 }}, {{ opacity:1, y:0, duration:0.5, ease:'power2.out' }}, s);
      tl.to(kt, {{ y:40, filter:'blur(4px)', opacity:0.55, duration:Math.max(0.5,d-0.4), ease:'power1.in' }}, s+0.5); break;
    case 'flip':
      tl.fromTo(ls, {{ rotationX:-100, opacity:0, transformPerspective:600 }}, {{ rotationX:0, opacity:1, duration:0.55, ease:'power3.out', stagger:0.04 }}, s); break;
    case 'question': {{
      tl.fromTo(kt, {{ opacity:0, y:40 }}, {{ opacity:1, y:0, duration:0.45, ease:'power3.out' }}, s);
      const q = ls[ls.length-1]; q.style.transformOrigin='50% 90%';
      tl.fromTo(q, {{ rotation:-35 }}, {{ keyframes:[{{rotation:20,duration:0.35}},{{rotation:-10,duration:0.3}},{{rotation:4,duration:0.25}},{{rotation:0,duration:0.2}}], ease:'sine.inOut' }}, s+0.2); break; }}
    case 'flicker':
      tl.fromTo(kt, {{ opacity:0 }}, {{ keyframes:[{{opacity:1,duration:0.06}},{{opacity:0.2,duration:0.06}},{{opacity:1,duration:0.05}},{{opacity:0.4,duration:0.08}},{{opacity:1,duration:0.05}}] }}, s);
      tl.to(kt, {{ color:'{P["dim"]}', duration:0.8, ease:'power1.inOut' }}, s+0.5); break;
    case 'mask':
      tl.fromTo(kt, {{ clipPath:'inset(0 50% 0 50%)', filter:'blur(10px)' }}, {{ clipPath:'inset(0 0% 0 0%)', filter:'blur(0px)', duration:0.8, ease:'power3.out' }}, s); break;
    case 'echo': {{
      tl.fromTo(kt, {{ opacity:0, scale:0.9 }}, {{ opacity:1, scale:1, duration:0.4, ease:'power3.out' }}, s);
      el.querySelectorAll('.echo').forEach((c,j)=>{{ for (let r=0;r<3;r++) {{ const at=s+0.15+j*0.22+r*0.66; if (at>e-0.3) break; tl.fromTo(c, {{ scale:1, opacity:0.6 }}, {{ scale:1.55, opacity:0, duration:0.66, ease:'power1.out', immediateRender:false }}, at); }} }}); break; }}
    case 'type':
      ls.forEach((l,i)=> tl.set(l, {{ opacity:1 }}, s+i*0.055)); break;
    case 'fall':
      tl.fromTo(ls, {{ opacity:0, y:40 }}, {{ opacity:1, y:0, duration:0.4, ease:'power2.out', stagger:0.03 }}, s);
      ls.forEach((l,i)=> tl.to(l, {{ y:700+R()*200, rotation:(R()-0.5)*120, opacity:0, duration:1.1, ease:'power2.in' }}, s+0.55+i*0.11)); break;
    case 'split': {{
      const tp = el.querySelector('.top'), bt = el.querySelector('.bot');
      tl.fromTo(kt, {{ opacity:0, scale:1.08 }}, {{ opacity:1, scale:1, duration:0.4, ease:'power3.out' }}, s);
      tl.set(kt, {{ opacity:0 }}, s+0.55); tl.set([tp,bt], {{ opacity:1 }}, s+0.55);
      tl.fromTo(tp, {{ x:0, rotation:0 }}, {{ x:-38, y:-10, rotation:-3, duration:0.5, ease:'power3.out' }}, s+0.55);
      tl.fromTo(bt, {{ x:0, rotation:0 }}, {{ x:38, y:12, rotation:3, duration:0.5, ease:'power3.out' }}, s+0.55); break; }}
    case 'focus':
      tl.fromTo(kt, {{ filter:'blur(40px)', opacity:0, scale:1.12 }}, {{ filter:'blur(0px)', opacity:1, scale:1, duration:1.2, ease:'power2.out' }}, s);
      ls.forEach((l,i)=> tl.fromTo(l, {{ x:(i-(ls.length-1)/2)*16 }}, {{ x:0, duration:1.2, ease:'power2.out' }}, s)); break;
    case 'converge': {{
      const n = ls.length;
      ls.forEach((l,i)=> tl.fromTo(l, {{ x:(i<n/2?-1:1)*(320+R()*80), opacity:0 }}, {{ x:0, opacity:1, duration:1.0, ease:'power3.out' }}, s+Math.abs(i-n/2)*0.02)); break; }}
    case 'tilt':
      tl.fromTo(kt, {{ rotation:-12, y:30, opacity:0 }}, {{ rotation:0, y:0, opacity:1, duration:0.7, ease:'back.out(2)' }}, s); break;
    case 'small':
      tl.fromTo(kt, {{ opacity:0, y:14 }}, {{ opacity:1, y:0, duration:0.5, ease:'power2.out' }}, s); break;
    case 'drip':
      tl.fromTo(ls, {{ y:-70, opacity:0 }}, {{ y:0, opacity:1, duration:0.5, ease:'power3.out', stagger:0.05 }}, s);
      tl.fromTo(el.querySelector('.drip'), {{ scaleY:0 }}, {{ scaleY:1, duration:Math.max(0.6,d-0.5), ease:'power1.in' }}, s+0.35); break;
    case 'shake':
      tl.fromTo(kt, {{ opacity:0, scale:1.2 }}, {{ opacity:1, scale:1, duration:0.25, ease:'power4.out' }}, s);
      for (let j=0;j<10;j++) tl.to(kt, {{ x:(R()-0.5)*26*(1-j/10), y:(R()-0.5)*18*(1-j/10), duration:0.06, ease:'none' }}, s+0.25+j*0.06);
      tl.to(kt, {{ x:0, y:0, duration:0.1 }}, s+0.9); break;
  }}
  // çıkış: sakin, bulanıklaşarak yukarı
  tl.to(el, {{ opacity:0, y:-40, filter:'blur(12px)', duration:0.3, ease:'power2.in' }}, e-0.3);
  tl.set(el, {{ opacity:0, visibility:'hidden' }}, e);
}});
// kanca yazısı ve kapanış
tl.fromTo('#hook', {{ opacity:0, y:16 }}, {{ opacity:0.9, y:0, duration:0.6, ease:'power2.out' }}, 0.1);
tl.to('#hook', {{ opacity:0, y:-10, duration:0.5, ease:'power2.in' }}, 2.3);
tl.fromTo('#outro', {{ opacity:0, y:20, filter:'blur(10px)' }}, {{ opacity:1, y:0, filter:'blur(0px)', duration:1.0, ease:'power2.out' }}, {outro_at});
tl.fromTo('#outro .rule', {{ width:0 }}, {{ width:220, duration:1.0, ease:'power2.inOut' }}, {outro_at} + 0.4);
window.__timelines["type"] = tl;
}})();
</script>
</template>
"""
open(f"{OUT}/compositions/type.html", "w").write(type_html)

# ------------------------------------------------------------------ karaoke altyazı
cap_html, cap_js = [], []
for k, l in enumerate(lines):
    words = "".join(f'<span class="w" id="c{k}w{j}">{esc(tr_upper(w["w"]))}</span>' for j, w in enumerate(l["ws"]))
    chars = sum(len(w["w"]) for w in l["ws"]) + len(l["ws"])
    size = max(36, min(54, int(1150 / max(chars, 1))))
    s0 = round(max(0.1, l["s"] - 0.12), 3)
    cap_html.append(f'<div id="c{k}" class="clip grp" data-start="{s0}" data-duration="{round(l["end"] - s0, 3)}" data-track-index="0">'
                    f'<div class="pill" style="font-size:{size}px">{words}</div></div>')
    cap_js.append({"id": f"c{k}", "s": s0, "e": l["end"], "w": [[w["s"], w["e"]] for w in l["ws"]]})

caps_html = f"""<template>
<style>
#root {{ position:absolute; inset:0; overflow:visible; }}
.grp {{ position:absolute; left:120px; width:768px; top:{cfg.get("cap_y", 1080)}px; text-align:center; opacity:0; }}
.pill {{ display:inline-flex; flex-wrap:wrap; justify-content:center; gap:6px 4px; max-width:740px; padding:14px 18px;
  border-radius:30px; background:{P["pill"]}; border:1px solid rgba(255,255,255,0.10);
  font-family:{F["caption"]}; font-weight:800; line-height:1.15; box-shadow:0 10px 40px rgba(0,0,0,0.35); }}
.w {{ display:inline-block; padding:4px 12px 6px; border-radius:16px; color:{P["capDim"]}; }}
</style>
<div id="root" data-composition-id="caps" data-width="1080" data-height="1920">
{"".join(cap_html)}
</div>
<script>
(function(){{
const G = {json.dumps(cap_js)};
const tl = gsap.timeline({{ paused:true }});
G.forEach(g => {{
  const el = document.getElementById(g.id);
  tl.fromTo(el, {{ opacity:0, y:24 }}, {{ opacity:1, y:0, duration:0.22, ease:'power2.out' }}, g.s);
  g.w.forEach((w, j) => {{
    const we = document.getElementById(g.id + 'w' + j);
    tl.to(we, {{ backgroundColor:'{P["pillActive"]}', color:'{P["pillText"]}', duration:0.08, ease:'none' }}, w[0] - 0.03);
    const off = (j + 1 < g.w.length) ? g.w[j + 1][0] - 0.03 : g.e - 0.15;
    tl.to(we, {{ backgroundColor:'rgba(0,0,0,0)', color:'{P["capSaid"]}', duration:0.1, ease:'none' }}, Math.max(w[0] + 0.12, off));
  }});
  tl.to(el, {{ opacity:0, duration:0.12, ease:'power2.in' }}, g.e - 0.12);
  tl.set(el, {{ opacity:0, visibility:'hidden' }}, g.e);
}});
window.__timelines["caps"] = tl;
}})();
</script>
</template>
"""
open(f"{OUT}/compositions/caps.html", "w").write(caps_html)

# ------------------------------------------------------------------ arka plan
bg = open(os.path.join(HERE, cfg["bg"])).read()
bg = bg.replace("__CFG__", json.dumps({"dur": DUR, "flashes": cfg.get("flashes", []), "focus": cfg.get("focus", []),
                                        "beats": D["beats"], "rms": D["rms"][::4], "palette": P,
                                        "chorus": cfg.get("chorus", []), "warm": cfg.get("warm", [])}))
open(f"{OUT}/compositions/bg.html", "w").write(bg)

# ------------------------------------------------------------------ kök
sfx = "".join(
    f'<audio id="sfx{n}" class="clip" src="assets/{s}" data-start="{t}" data-duration="1.5" data-track-index="5" data-volume="{cfg.get("sfx_vol", 0.15)}"></audio>'
    for n, (t, s) in enumerate(cfg.get("sfx", [])))
host = lambda i, z, kind="graphics": (f'<div id="{i}" data-composition-id="{i}" data-composition-src="compositions/{i}.html" data-start="0" '
                                      f'data-duration="{DUR}" data-track-index="{z}" data-track-kind="{kind}" data-width="1080" data-height="1920" '
                                      f'style="position:absolute;inset:0;z-index:{z}"></div>')
index = f"""<!doctype html>
<html lang="tr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:{P["ground"]}; }}
#root {{ position:relative; width:100%; height:100%; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920">
{host("bg", 0)}
{host("type", 1)}
{host("caps", 2, "captions")}
<audio id="music" class="clip" src="assets/song.mp3" data-start="0" data-duration="{DUR}" data-media-start="{cfg["media_start"]}" data-track-index="4" data-volume="1" data-fade-in="0.3" data-fade-out="2.0"></audio>
{sfx}
</div>
<script>
window.__timelines = window.__timelines || {{}};
window.__timelines["main"] = gsap.timeline({{ paused:true }});
</script>
</body>
</html>
"""
open(f"{OUT}/index.html", "w").write(index)
print("ok", OUT, len(lines), "satır", len(key_js), "anahtar")
