"""story1/assets/story.js çekirdeğini (yardımcılar + karakterler + son işlem)
yeni bir sahne dosyasıyla birleştirir.
Kullanım: python3 make_story.py <scenes.js> <cikti.js> <DUR>"""
import sys
src = open(__file__.rsplit('/', 2)[0] + '/story1/assets/story.js').read()
scenes, out, dur = sys.argv[1], sys.argv[2], sys.argv[3]
a = src.index('// =============================================================== SAHNELER')
b = src.index('const A_ = mk(), AX')
core, tail = src[:a], src[b:]
core = core.replace('DUR = 53.5', f'DUR = {dur}')
# yeni karakter tipleri: H (kapüşonlu genç), K (küçük çocuk)
core = core.replace("const wide = type === 'B' ? 1.5 : 1;",
  "const wide = type === 'B' ? 1.5 : 1;\n  if (type === 'K') o = { ...o, coat: o.coat || '#2f5a9a' };")
core = core.replace("if (type === 'D') bodyCol = o.coat || '#b3202c';",
  "if (type === 'D' || type === 'K') bodyCol = o.coat || '#b3202c';\n  if (type === 'M') bodyCol = o.coat || col;")
core = core.replace("const headR = (type === 'D' ? 0.085 : 0.068) * s;", "const headR = (type === 'D' || type === 'K' ? 0.085 : 0.068) * s;")
core = core.replace("const lw = (type === 'D' ? 0.075 : 0.062)", "const lw = (type === 'D' || type === 'K' ? 0.075 : 0.062)")
core = core.replace("  if (type === 'F' || type === 'B') {",
"""  if (type === 'H' && o.hood !== false) {
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(hc[0] - f * headR * 0.18, hc[1] - headR * 0.08, headR * 1.32, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hc[0] - f * headR * 1.2, hc[1] + headR * 0.4); ctx.lineTo(hc[0] - f * headR * 0.2, hc[1] + headR * 1.9); ctx.lineTo(hc[0] + f * headR * 0.6, hc[1] + headR * 1.1); ctx.fill();
    ctx.strokeStyle = 'rgba(230,225,215,0.85)'; ctx.lineWidth = Math.max(2, s * 0.005);
    ctx.beginPath(); ctx.moveTo(hc[0] + f * headR * 0.5, hc[1] + headR * 1.0); ctx.lineTo(hc[0] + f * headR * 0.55, hc[1] + headR * 2.1); ctx.moveTo(hc[0] + f * headR * 0.2, hc[1] + headR * 1.1); ctx.lineTo(hc[0] + f * headR * 0.22, hc[1] + headR * 2.2); ctx.stroke();
  }
  if ((type === 'F' && o.hat !== false) || type === 'B') {""")
tail = tail.replace("function init() {\n  if (inited) return; inited = true;\n  buildTimeline(); bakeMem();",
                    "function init() {\n  if (inited) return; inited = true;\n  buildTimeline(); bakeMem(); hitsInit();")
import re
tail = re.sub(r"\n  HITS = \[\[T\(6\).*?\n", "\n", tail)
mid = "const T = i => LS(i);\nlet SCENES = [];\n" + open(scenes).read() + "\n"
open(out, 'w').write(core + mid + tail)
print('ok', len(core + mid + tail))
