"""story1/index.html şablonundan yeni bir HyperFrames index'i üretir.
Kullanım: python3 make_index.py <proje_dizini> <json_ayar>"""
import json, re, sys, shutil, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
proj, cfg = sys.argv[1], json.loads(sys.argv[2])
h = open(f'{root}/story1/index.html').read()
D = cfg['dur']
h = h.replace('data-duration="53.5"', f'data-duration="{D}"')
h = h.replace('Gördüklerine inanamadığın oldu mu?', cfg['hook'])
h = h.replace('Gördüklerime<br>İnanmam Gerek', cfg['title'])
h = h.replace('data-media-start="102.2"', f'data-media-start="{cfg["media_start"]}"')
ts = cfg['title_at']
h = re.sub(r'id="veil" class="clip" data-start="[\d.]+" data-duration="[\d.]+"', f'id="veil" class="clip" data-start="{ts-0.3}" data-duration="{D-ts+0.3:.1f}"', h)
h = re.sub(r'id="title" class="clip" data-start="[\d.]+" data-duration="[\d.]+"', f'id="title" class="clip" data-start="{ts}" data-duration="{D-ts:.1f}"', h)
h = h.replace("}, 50.2);", f"}}, {ts-0.3});").replace("}, 50.5);", f"}}, {ts});").replace("}, 50.9);", f"}}, {ts+0.4});").replace("}, 52.8);", f"}}, {D-0.7:.2f});")
for i, (st, d) in enumerate(cfg['leaks']):
    h = re.sub(rf'(id="leak{i+1}"[^>]*?)data-start="[\d.]+" data-duration="[\d.]+"', rf'\g<1>data-start="{st}" data-duration="{d}"', h)
    src = open(f'{root}/story1/compositions/leak{i+1}.html').read()
    src = re.sub(r'const d = [\d.]+;', f'const d = {d};', src)
    os.makedirs(f'{proj}/compositions', exist_ok=True)
    open(f'{proj}/compositions/leak{i+1}.html', 'w').write(src)
h = re.sub(r'  <audio id="sfx\d".*\n', '', h)
sfx = ''.join(f'  <audio id="sfx{i}" class="clip" src="assets/swell.mp3" data-start="{st}" data-duration="1.5" data-track-index="11" data-volume="0.12"></audio>\n' for i, st in enumerate(cfg['sfx']))
h = h.replace('</div>\n<script src="assets/lyrics.js">', sfx + '</div>\n<script src="assets/lyrics.js">')
if 'title_size' in cfg: h = h.replace('font-size:92px; line-height:1.05;', f'font-size:{cfg["title_size"]}px; line-height:1.05;')
open(f'{proj}/index.html', 'w').write(h)
for f in ['hyperframes.json', 'package.json', '.gitignore']: shutil.copy(f'{root}/story1/{f}', f'{proj}/{f}')
json.dump({'id': os.path.basename(proj), 'name': os.path.basename(proj)}, open(f'{proj}/meta.json', 'w'))
print('ok')
