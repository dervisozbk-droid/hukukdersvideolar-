"""Gördüklerime İnanmam Gerek - hikayeli Reels animasyonu (1080x1920, 30fps, ~50 sn).

Kullanım:
    python3 render.py <sarki.mp3> [cikti.mp4]

Şarkının 1:42.2 - 2:32.8 arası (son kıta + ilk nakarat) kullanılır.
Ekran yazıları `sozler.txt` dosyasından okunur (biçim: "baslangic-bitis|metin",
saniyeler klibin başına göredir). Metni boş satırlar ekrana basılmaz.
"""
import math
import os
import random
import subprocess
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FPS = 30
OFFSET = 102.2  # şarkı içindeki başlangıç (sn)
DUR = 50.6
HERE = os.path.dirname(os.path.abspath(__file__))
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_S = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
GROUND = 1480
rng = random.Random(7)

try:
    BEATS = np.load(os.path.join(HERE, "beats.npy"))
except FileNotFoundError:
    BEATS = np.arange(1.3, DUR, 60 / 117.45)


def beat_pulse(t, decay=6.0):
    """0..1 arası, her vuruşta parlayıp sönen değer."""
    past = BEATS[BEATS <= t]
    if len(past) == 0:
        return 0.0
    return math.exp(-(t - past[-1]) * decay)


def ease(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def lerp(a, b, k):
    return a + (b - a) * k


def lerpc(c1, c2, k):
    return tuple(int(lerp(a, b, k)) for a, b in zip(c1, c2))


# ----------------------------------------------------------------- hazır katmanlar
def gradient(top, bottom, h=H):
    a = np.linspace(0, 1, h)[:, None, None]
    arr = np.array(top)[None, None, :] * (1 - a) + np.array(bottom)[None, None, :] * a
    arr = np.repeat(arr, W, axis=1).astype(np.uint8)
    return Image.fromarray(arr, "RGB")


def radial(size, color, power=2.0):
    s = size
    y, x = np.mgrid[-1:1:complex(0, s), -1:1:complex(0, s)]
    d = np.clip(1 - np.sqrt(x * x + y * y), 0, 1) ** power
    arr = np.zeros((s, s, 4), np.uint8)
    arr[..., :3] = color
    arr[..., 3] = (d * 255).astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


def skyline(width, base, hmin, hmax, color, win_color, seed, win_prob=0.18):
    r = random.Random(seed)
    img = Image.new("RGBA", (width, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    x = -20
    while x < width:
        bw = r.randint(70, 190)
        bh = r.randint(hmin, hmax)
        top = base - bh
        d.rectangle([x, top, x + bw, base + 600], fill=color)
        if r.random() < 0.35:  # çatı detayları
            d.rectangle([x + bw * 0.3, top - r.randint(20, 60), x + bw * 0.38, top], fill=color)
        if r.random() < 0.2:
            d.polygon([(x, top), (x + bw / 2, top - r.randint(30, 80)), (x + bw, top)], fill=color)
        for wy in range(top + 18, base - 10, 34):
            for wx in range(x + 12, x + bw - 18, 28):
                if r.random() < win_prob:
                    c = win_color if r.random() < 0.8 else (255, 200, 120, 220)
                    d.rectangle([wx, wy, wx + 12, wy + 18], fill=c)
        x += bw + r.randint(-10, 12)
    return img


SKY_NIGHT = gradient((8, 10, 24), (30, 36, 60))
SKY_STORM = gradient((14, 14, 20), (40, 42, 52))
SKY_WARM = gradient((40, 18, 30), (120, 60, 40))
FAR = skyline(2200, GROUND - 40, 300, 760, (22, 26, 44, 255), (90, 110, 150, 170), 1, 0.12)
NEAR = skyline(2400, GROUND, 160, 520, (6, 7, 12, 255), (255, 214, 140, 235), 2, 0.10)
GLOW_W = radial(700, (255, 190, 110), 2.2)
GLOW_S = radial(260, (255, 210, 150), 1.6)
GLOW_C = radial(900, (150, 180, 255), 2.5)
MOON = radial(520, (220, 225, 255), 3.5)

yy, xx = np.mgrid[0:H, 0:W]
_d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
VIGNETTE = Image.fromarray((np.clip(1.15 - _d ** 2 * 0.9, 0.15, 1) * 255).astype(np.uint8), "L").convert("RGB")
GRAIN = [
    Image.fromarray(np.random.default_rng(i).normal(0, 9, (H // 2, W // 2)).clip(-30, 30).astype(np.int16).__add__(128).astype(np.uint8), "L")
    .resize((W, H)).convert("RGB")
    for i in range(6)
]
del yy, xx, _d

RAIN = [(rng.random() * W * 1.4 - W * 0.2, rng.random() * H, rng.uniform(0.6, 1.4)) for _ in range(420)]


# ----------------------------------------------------------------- çizim yardımcıları
def paste_glow(img, glow, cx, cy, alpha=1.0, scale=1.0):
    g = glow
    if scale != 1.0:
        s = max(4, int(glow.width * scale))
        g = glow.resize((s, s))
    if alpha < 1.0:
        a = g.getchannel("A").point(lambda v: int(v * alpha))
        g = g.copy()
        g.putalpha(a)
    layer = Image.new("RGB", img.size, (0, 0, 0))
    layer.paste(g.convert("RGB"), (int(cx - g.width / 2), int(cy - g.height / 2)), g)
    return ImageChops.add(img, layer)


def draw_rain(img, t, intensity=1.0, slant=0.18, speed=2300, color=(160, 175, 210)):
    d = ImageDraw.Draw(img, "RGBA")
    n = int(len(RAIN) * intensity)
    for i in range(n):
        x0, y0, z = RAIN[i]
        y = (y0 + t * speed * z) % (H + 200) - 100
        x = (x0 + y * slant) % (W * 1.4) - W * 0.2
        ln = 38 * z
        a = int(70 * z)
        d.line([(x, y), (x + slant * ln, y + ln)], fill=color + (a,), width=2 if z > 1.1 else 1)
    # zemindeki sıçramalar
    for i in range(int(40 * intensity)):
        k = (i * 97 + int(t * 20)) % 1000 / 1000
        sx = (i * 137.3 + t * 53) % W
        sy = GROUND + 10 + (i * 31) % 260
        r = 6 + 14 * k
        d.ellipse([sx - r, sy - r * 0.3, sx + r, sy + r * 0.3], outline=color + (int(90 * (1 - k)),), width=1)


def lamp(img, x, t, on=1.0, flicker=True):
    d = ImageDraw.Draw(img)
    d.rectangle([x - 7, GROUND - 640, x + 7, GROUND], fill=(5, 5, 8))
    d.line([(x, GROUND - 640), (x + 70, GROUND - 660)], fill=(5, 5, 8), width=10)
    d.polygon([(x + 50, GROUND - 665), (x + 110, GROUND - 665), (x + 98, GROUND - 640), (x + 62, GROUND - 640)], fill=(10, 10, 14))
    f = on * (0.85 + 0.15 * math.sin(t * 31) * math.sin(t * 7)) if flicker else on
    img = paste_glow(img, GLOW_W, x + 80, GROUND - 560, 0.75 * f)
    img = paste_glow(img, GLOW_S, x + 80, GROUND - 640, f)
    # ışık konisi
    cone = Image.new("RGBA", img.size, (0, 0, 0, 0))
    cd = ImageDraw.Draw(cone)
    cd.polygon([(x + 62, GROUND - 640), (x + 98, GROUND - 640), (x + 260, GROUND + 40), (x - 100, GROUND + 40)], fill=(255, 200, 130, int(40 * f)))
    cone = cone.filter(ImageFilter.GaussianBlur(18))
    img.paste(cone, (0, 0), cone)
    return img


def person(img, x, ground, h, phase=0.0, walking=True, age=0.4, color=(4, 4, 7), facing=1,
           coat=True, notebook=None, cane=None, arm_up=0.0, lean=0.0, kneel=0.0):
    d = ImageDraw.Draw(img)
    s = h
    swing = math.sin(phase) * (0.42 if walking else 0.0) * (1 - 0.5 * max(0, age - 0.7) / 0.3)
    bob = abs(math.sin(phase)) * s * 0.012 if walking else 0
    hunch = max(0.0, age - 0.65) / 0.35  # 0..1 yaşlılık kamburu
    hip_y = ground - s * 0.47 + bob + kneel * s * 0.22
    hip_x = x
    lean_x = (hunch * 0.09 + lean) * s * facing
    neck = (hip_x + lean_x * 0.7, ground - s * 0.84 + bob + hunch * s * 0.05 + kneel * s * 0.22)
    head_r = s * 0.072
    head = (neck[0] + lean_x * 0.45, neck[1] - head_r * 1.05)
    lw = max(3, int(s * 0.062))
    # bacaklar
    for sgn in (1, -1):
        a = swing * sgn
        if kneel > 0 and sgn == 1:
            knee = (hip_x + facing * s * 0.18 * kneel, hip_y + s * 0.02)
            foot = (knee[0] + facing * s * 0.02, ground)
        else:
            knee = (hip_x + math.sin(a) * s * 0.24, hip_y + math.cos(a) * s * 0.24)
            back = max(0, -a) * 0.6
            foot = (knee[0] + math.sin(a - back) * s * 0.24, min(ground, knee[1] + math.cos(a - back) * s * 0.24))
            if kneel > 0:
                foot = (hip_x - facing * s * 0.15 * kneel, ground)
                knee = (hip_x - facing * s * 0.05, ground - s * 0.02)
        d.line([(hip_x, hip_y), knee, foot], fill=color, width=lw, joint="curve")
        d.ellipse([foot[0] - lw * 0.9, foot[1] - lw * 0.6, foot[0] + lw * 1.4 * facing + lw * 0.9, foot[1] + lw * 0.3], fill=color)
    # gövde / palto
    tw = s * 0.085
    if coat:
        d.polygon([(neck[0] - tw, neck[1]), (neck[0] + tw, neck[1]),
                   (hip_x + tw * 1.45 + swing * s * 0.04, hip_y + s * 0.11),
                   (hip_x - tw * 1.45 - swing * s * 0.04, hip_y + s * 0.11)], fill=color)
    else:
        d.polygon([(neck[0] - tw, neck[1]), (neck[0] + tw, neck[1]), (hip_x + tw, hip_y), (hip_x - tw, hip_y)], fill=color)
    # kollar
    sh = (neck[0], neck[1] + s * 0.03)
    for sgn in (1, -1):
        a = -swing * sgn * 0.8
        if arm_up and sgn == 1:
            elbow = (sh[0] + facing * s * 0.16, sh[1] - s * 0.04 * arm_up + s * 0.06)
            hand = (elbow[0] + facing * s * 0.16, elbow[1] - s * 0.12 * arm_up)
        elif cane is not None and sgn == 1:
            elbow = (sh[0] + facing * s * 0.08, sh[1] + s * 0.15)
            hand = (elbow[0] + facing * s * 0.08, elbow[1] + s * 0.1)
        elif notebook is not None and sgn == 1:
            elbow = (sh[0] + facing * s * 0.03, sh[1] + s * 0.17)
            hand = (elbow[0] + facing * s * 0.1, elbow[1] - s * 0.02)
        else:
            elbow = (sh[0] + math.sin(a) * s * 0.17, sh[1] + math.cos(a) * s * 0.17)
            hand = (elbow[0] + math.sin(a + 0.25) * s * 0.16, elbow[1] + math.cos(a + 0.25) * s * 0.16)
        d.line([sh, elbow, hand], fill=color, width=max(3, int(lw * 0.8)), joint="curve")
        if cane is not None and sgn == 1:
            d.line([hand, (hand[0] + facing * s * 0.06, ground)], fill=color, width=max(3, lw // 2))
        if notebook is not None and sgn == 1:
            nw, nh = s * 0.11, s * 0.14
            d.rectangle([hand[0] - nw / 2, hand[1] - nh, hand[0] + nw / 2, hand[1]], fill=notebook,
                        outline=(30, 30, 30) if sum(notebook) > 300 else (200, 200, 200), width=2)
    # baş + yaka
    d.ellipse([head[0] - head_r, head[1] - head_r, head[0] + head_r, head[1] + head_r], fill=color)
    d.polygon([(neck[0] - tw * 1.1, neck[1] + 4), (neck[0] + tw * 1.1, neck[1] + 4), (neck[0], neck[1] - head_r * 0.9)], fill=color)
    return head


def hero(img, x, ground, h, rim=(110, 135, 190), rim_a=0.55, **kw):
    """Karakteri, arka plandan ayrılsın diye hafif kenar ışığıyla çizer."""
    m = Image.new("L", (W // 4, H // 4), 0)
    kw2 = dict(kw)
    kw2["notebook"] = None
    kw2["color"] = 255
    person(m, x / 4, ground / 4, h / 4, **kw2)
    m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3)).resize((W, H))
    m = m.point(lambda v: int(v * rim_a))
    img.paste(Image.new("RGB", img.size, rim), (0, 0), m)
    person(img, x, ground, h, **kw)
    return img


def city(t, sky=SKY_NIGHT, pan=0.0, moon=True, windows=1.0, street=(14, 15, 22)):
    img = sky.copy()
    if moon:
        img = paste_glow(img, MOON, 790, 360, 0.9)
        ImageDraw.Draw(img).ellipse([745, 315, 835, 405], fill=(225, 228, 240))
    fx = int(-(pan * 0.35) % 800)
    img.paste(FAR, (-fx, 0), FAR)
    nx = int(-(pan) % 1000)
    img.paste(NEAR, (-nx, 0), NEAR)
    ImageDraw.Draw(img).rectangle([0, GROUND, W, H], fill=street)
    return img


def reflect(img, strength=0.35):
    """Islak zemin: üst kısmın yansıması."""
    top = img.crop((0, GROUND - (H - GROUND), W, GROUND)).transpose(Image.FLIP_TOP_BOTTOM)
    top = top.filter(ImageFilter.GaussianBlur(5))
    base = img.crop((0, GROUND, W, H))
    mask = Image.linear_gradient("L").resize((W, H - GROUND)).point(lambda v: int((255 - v) * strength))
    base.paste(top, (0, 0), mask)
    img.paste(base, (0, GROUND))
    return img


# ----------------------------------------------------------------- sahneler
def s_teacher(t, lt):
    """Hayat: elinde sopa olan bir öğretmen. Dev gölge binaya düşüyor."""
    img = city(t, pan=lt * 30)
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    k = ease(lt / 1.2)
    person(sh, 520, 1500, 1350, walking=False, age=0.5, color=(0, 0, 0, int(200 * k)), facing=-1, arm_up=0.6 + 0.4 * math.sin(lt * 4))
    ImageDraw.Draw(sh).line([(330, 560), (120, 200 + 40 * math.sin(lt * 4))], fill=(0, 0, 0, int(160 * k)), width=22)
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    img.paste(sh, (0, 0), sh)
    img = lamp(img, 700, t)
    img = hero(img, 760, GROUND, 330, walking=False, age=0.45)
    img = reflect(img)
    draw_rain(img, t, 0.7)
    return img


def s_aging(t, lt, length):
    """Siyah saç, ak defter -> ak saç, kara defter: yürürken yaşlanan adam."""
    p = lt / length
    img = city(t, pan=lt * 220, windows=1 - p)
    for i, lx in enumerate([200, 640, 1080]):
        x = (lx - lt * 260) % 1350 - 150
        img = lamp(img, x, t + i)
    age = lerp(0.05, 1.0, ease(p))
    h = lerp(260, 400, ease(min(1, p * 2.2))) - 30 * max(0, p - 0.7)
    nb = lerpc((250, 250, 245), (12, 12, 14), ease((p - 0.35) / 0.4))
    img = hero(img, 470, GROUND, h, phase=lt * 7.2 * (1 - 0.45 * p), age=age, notebook=nb,
           cane=True if p > 0.78 else None)
    img = reflect(img)
    # saç rengi göstergesi: başın üstünde soluklaşan ışık
    draw_rain(img, t, 0.5)
    return img


def s_split(t, lt, length):
    """Sen gülistanda uyurken, ben diken üstünde."""
    top = SKY_WARM.copy()
    d = ImageDraw.Draw(top)
    r = random.Random(3)
    top = paste_glow(top, GLOW_W, 540, 600, 0.8, 1.6)
    d = ImageDraw.Draw(top)
    d.rectangle([0, 820, W, 960], fill=(30, 40, 20))
    for i in range(70):
        x, y = r.randint(0, W), r.randint(700, 940)
        sway = math.sin(lt * 2 + i) * 4
        d.line([(x, y + 40), (x + sway, y)], fill=(30, 70, 30), width=4)
        rr = r.randint(12, 22)
        d.ellipse([x + sway - rr, y - rr, x + sway + rr, y + rr], fill=(r.randint(170, 230), 30, 50))
    # uyuyan siluet (huzurlu)
    d.ellipse([380, 800, 700, 860], fill=(25, 10, 15))
    d.ellipse([680, 790, 740, 850], fill=(25, 10, 15))
    for k in range(3):  # zzz
        zz = (lt * 0.8 + k / 3) % 1
        d.text((760 + zz * 60, 760 - zz * 150), "z", fill=(255, 230, 200, int(255 * (1 - zz))),
               font=ImageFont.truetype(FONT_B, int(30 + 20 * zz)))

    bot = gradient((10, 14, 30), (4, 5, 10), H // 2)
    d2 = ImageDraw.Draw(bot)
    r = random.Random(4)
    for i in range(22):  # dikenli dallar
        y0 = 560 + r.randint(-60, 80)
        pts = []
        x = -40
        while x < W + 40:
            pts.append((x, y0 + r.randint(-30, 30)))
            x += r.randint(40, 90)
        d2.line(pts, fill=(40, 45, 55), width=5)
        for (px, py) in pts[1:]:
            d2.polygon([(px, py), (px + 10, py - 34), (px + 18, py)], fill=(55, 60, 70))
    # dikenlerin üstünde uzanan, kıvranan adam
    tw = math.sin(lt * 3) * 6
    d2.ellipse([360, 500 + tw, 680, 552 + tw], fill=(2, 2, 4))
    d2.ellipse([660, 488 - tw, 722, 548 - tw], fill=(2, 2, 4))
    draw_rain(bot, t, 0.4)

    img = Image.new("RGB", (W, H))
    slide = ease(lt / 0.6)
    img.paste(top.crop((0, 0, W, H // 2)), (int(-W * (1 - slide)), 0))
    img.paste(bot, (int(W * (1 - slide)), H // 2))
    ImageDraw.Draw(img).rectangle([0, H // 2 - 3, W, H // 2 + 3], fill=(230, 230, 235))
    return img


def s_struggle(t, lt, length):
    """Dert ve kasvet: yağmura karşı yürüyüş, karanlıkta parlayan gözler."""
    img = city(t, sky=SKY_STORM, pan=lt * 90, moon=False)
    d = ImageDraw.Draw(img)
    # ara sokaklardaki gölgeler (kendini iyi bilen kötüler)
    eyes_on = ease((lt - 3.5) / 1.5)
    for i, (ex, ey) in enumerate([(130, 1170), (930, 1120), (240, 1330), (850, 1300), (60, 980), (1010, 1010)]):
        blink = 1 if (math.sin(t * 2.3 + i * 1.7) > -0.95) else 0
        a = eyes_on * blink * min(1, max(0, (lt - 3.5 - i * 0.35)))
        if a > 0:
            d.rectangle([ex - 45, ey - 30, ex + 45, ey + 300], fill=(2, 2, 3))
            d.ellipse([ex - 50, ey - 80, ex + 50, ey + 20], fill=(2, 2, 3))
            for dx in (-16, 16):
                d.ellipse([ex + dx - 7, ey - 38, ex + dx + 7, ey - 30], fill=lerpc((2, 2, 3), (255, 240, 200), a))
    img = lamp(img, 860, t, on=0.6 + 0.4 * beat_pulse(t, 4))
    # adam rüzgara karşı eğilerek yürüyor
    img = hero(img, 470 + math.sin(lt * 0.5) * 20, GROUND, 400, phase=lt * 4.2, age=0.55, lean=0.07)
    img = reflect(img, 0.3)
    draw_rain(img, t, 1.0, slant=-0.42, speed=2700)
    return img


def s_hope(t, lt, length):
    """Uzakta bir ışık; iyi bir haber beklentisi. Kağıt kuş ufka uçar."""
    img = city(t, pan=lt * 12)
    d = ImageDraw.Draw(img)
    # çatı kenarı
    d.polygon([(0, 1330), (720, 1330), (720, H), (0, H)], fill=(3, 3, 6))
    d.rectangle([0, 1310, 720, 1330], fill=(12, 12, 18))
    horizon = 0.5 + 0.5 * math.sin(lt * 1.5)
    img = paste_glow(img, GLOW_W, 930, 1150, 0.35 + 0.25 * horizon, 0.6)
    img = hero(img, 560, 1310, 380, walking=False, age=0.6, facing=1, arm_up=ease((lt - 0.8) / 0.5) * (1 - ease((lt - 3) / 0.8)))
    # kağıt kuş
    if lt > 1.6:
        k = ease((lt - 1.6) / (length - 2.2))
        bx, by = lerp(690, 940, k), lerp(980, 1120, k) - math.sin(k * math.pi) * 380
        sz = lerp(46, 8, k)
        flap = math.sin(lt * 12) * sz * 0.6
        d = ImageDraw.Draw(img)
        d.polygon([(bx - sz, by - flap), (bx, by), (bx + sz, by - flap), (bx + sz * 0.2, by + sz * 0.25)], fill=(240, 236, 225))
    draw_rain(img, t, 0.35)
    return img


def s_storm(t, lt, length):
    """Fırtına; şimşekler vuruşlarda çakıyor."""
    img = city(t, sky=SKY_STORM, pan=-lt * 160, moon=False)
    flash = beat_pulse(t, 9) if int(t / 0.51) % 2 == 0 else 0.0
    if flash > 0.15:
        d = ImageDraw.Draw(img)
        r = random.Random(int(t / 0.51))
        x, y = r.randint(150, 930), 0
        pts = [(x, y)]
        while y < 900:
            x += r.randint(-70, 70)
            y += r.randint(60, 120)
            pts.append((x, y))
        d.line(pts, fill=(235, 240, 255), width=7)
    img = Image.blend(img, Image.new("RGB", img.size, (210, 215, 240)), flash * 0.45)
    img = hero(img, 520, GROUND, 400, phase=lt * 5.0, age=0.6, lean=0.05)
    img = reflect(img, 0.35)
    draw_rain(img, t, 1.0, slant=0.5, speed=3000)
    return img


def s_flower(t, lt, length):
    """Fırtınada kırılan çiçek (yakın plan)."""
    img = gradient((10, 12, 20), (26, 28, 36))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 1450, W, H], fill=(16, 16, 22))
    for cx in range(-40, W, 180):  # kaldırım çatlakları
        d.line([(cx, 1450), (cx + 60, 1600), (cx + 20, 1750), (cx + 90, H)], fill=(6, 6, 9), width=4)
    snap = ease((lt - (length - 1.6)) / 0.35)
    wind = math.sin(lt * 5) * 0.12 + math.sin(lt * 11) * 0.05 + lt / length * 0.25
    base = (540, 1460)
    ang = -math.pi / 2 + wind
    mid = (base[0] + math.cos(ang) * 260, base[1] + math.sin(ang) * 260)
    ang2 = ang + wind * 1.2 + snap * 2.2
    top = (mid[0] + math.cos(ang2) * 240, mid[1] + math.sin(ang2) * 240)
    d.line([base, mid], fill=(40, 110, 50), width=14)
    d.line([mid, top], fill=(40, 110, 50), width=12)
    d.polygon([mid, (mid[0] - 110, mid[1] - 40), (mid[0] - 20, mid[1] + 30)], fill=(40, 110, 50))
    fall = ease((lt - (length - 1.2)) / 1.0)
    fx, fy = top[0] + fall * 80, top[1] + fall * (1440 - top[1])
    for k in range(7):
        a = k / 7 * math.pi * 2 + lt * 0.3
        px, py = fx + math.cos(a) * 55, fy + math.sin(a) * 55
        d.ellipse([px - 48, py - 48, px + 48, py + 48], fill=(200, 25, 50))
    d.ellipse([fx - 34, fy - 34, fx + 34, fy + 34], fill=(240, 190, 60))
    # kopan yapraklar
    for k in range(10):
        if snap > 0:
            q = min(1, (lt - (length - 1.6)) * 0.9 + k * 0.03)
            px = fx + q * (300 + k * 50)
            py = fy - 100 + q * (k * 40) + math.sin(q * 8 + k) * 40
            d.ellipse([px - 22, py - 14, px + 22, py + 14], fill=(190, 25, 50))
    flash = beat_pulse(t, 8) * 0.25
    img = Image.blend(img, Image.new("RGB", img.size, (200, 210, 240)), flash)
    draw_rain(img, t, 1.0, slant=0.55, speed=3200)
    return img


def s_eye(t, lt, length):
    """Nakarat 1 - gördüklerime inanmam gerek: gökyüzünde açılan dev göz,
    su birikintisinde ise gerçekte olmayan sevdikleri."""
    img = city(t, pan=0, moon=False, street=(12, 13, 20))
    d = ImageDraw.Draw(img)
    # gökyüzündeki göz
    op = ease(lt / 1.6)
    cx, cy = 540, 470
    ew, eh = 400, 180 * op
    eye = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ed = ImageDraw.Draw(eye)
    if eh > 2:
        ed.ellipse([cx - ew, cy - eh, cx + ew, cy + eh], fill=(225, 228, 240, 230))
        look = math.sin(lt * 1.3) * 60
        ed.ellipse([cx + look - 140, cy - 140, cx + look + 140, cy + 140], fill=(60, 80, 130, 255))
        ed.ellipse([cx + look - 70, cy - 70, cx + look + 70, cy + 70], fill=(5, 5, 10, 255))
        ed.ellipse([cx + look - 40, cy - 60, cx + look - 10, cy - 30], fill=(255, 255, 255, 255))
        m = Image.new("L", img.size, 0)
        ImageDraw.Draw(m).ellipse([cx - ew, cy - eh, cx + ew, cy + eh], fill=255)
        eye.putalpha(ImageChops.multiply(eye.getchannel("A"), m))
    img = paste_glow(img, GLOW_C, cx, cy, 0.6 * op + 0.3 * beat_pulse(t))
    img.paste(eye, (0, 0), eye)
    img = reflect(img, 0.25)
    d = ImageDraw.Draw(img)
    # su birikintisi + içindeki farklı gerçeklik
    px, py, pw, ph = 540, 1700, 420, 110
    pud = Image.new("RGB", (pw * 2, ph * 2), (0, 0, 0))
    pud.paste(SKY_WARM.resize((pw * 2, ph * 2)))
    pd = ImageDraw.Draw(pud)
    show = ease((lt - 2.0) / 1.0)
    for i, (fx, fh) in enumerate([(300, 150), (420, 105), (520, 160)]):
        # ters dönmüş (yansıma) aile silueti
        c = lerpc((120, 60, 40), (20, 8, 10), show)
        pd.ellipse([fx - 18, fh + 10, fx + 18, fh + 46], fill=c)
        pd.rectangle([fx - 22, 0, fx + 22, fh + 12], fill=c)
    ripple = 1 + 0.02 * math.sin(lt * 6)
    m = Image.new("L", pud.size, 0)
    ImageDraw.Draw(m).ellipse([0, 0, pw * 2, ph * 2], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(10))
    pud = pud.resize((int(pw * 2 * ripple), ph * 2))
    m = m.resize(pud.size)
    img.paste(pud, (px - pud.width // 2, py - ph), m)
    # birikintinin başında duran adam, aşağı bakıyor
    img = hero(img, 300, 1660, 470, walking=False, age=0.6, facing=1, lean=0.06)
    draw_rain(img, t, 0.45, speed=1600)
    return img


def s_reunion(t, lt, length):
    """Nakarat 2 - sevdiklerime kavuşmam gerek: uzaktaki sıcak kapıya yürüyüş."""
    p = lt / length
    img = city(t, pan=lt * 40, street=(14, 15, 22))
    d = ImageDraw.Draw(img)
    # sokağın sonundaki kapı
    door_x = 760
    zoom = lerp(1.0, 2.2, ease(p))
    dw, dh = 90 * zoom, 190 * zoom
    warm = 0.5 + 0.5 * ease(p) + 0.2 * beat_pulse(t, 5)
    img = paste_glow(img, GLOW_W, door_x, GROUND - dh / 2, min(1, warm), 0.6 + zoom * 0.5)
    d = ImageDraw.Draw(img)
    d.rectangle([door_x - dw / 2, GROUND - dh, door_x + dw / 2, GROUND], fill=lerpc((180, 120, 60), (255, 215, 150), ease(p)))
    # kapıda bekleyen aile siluetleri
    fam = [(door_x - dw * 0.22, 0.85), (door_x + dw * 0.2, 0.55)]
    for fx, fs in fam:
        person(img, fx, GROUND, dh * fs * 0.92, walking=False, age=0.3, color=(40, 22, 12), facing=-1,
               arm_up=ease((p - 0.55) / 0.2) if fs > 0.6 else 0)
    img = reflect(img, 0.4)
    # adam kapıya yürüyor
    wx = lerp(180, door_x - dw * 0.9, ease(p * 1.05))
    img = hero(img, wx, GROUND + 40, 470 - 90 * ease(p), phase=lt * 5.5 * (1 - ease((p - 0.85) / 0.15)), age=0.6 - 0.2 * p, lean=0.02)
    draw_rain(img, t, max(0, 0.5 - p * 0.6), speed=1500)
    # final: ışık ekranı kaplar
    white = ease((lt - (length - 2.6)) / 1.4)
    if white > 0:
        img = Image.blend(img, Image.new("RGB", img.size, (255, 236, 205)), white)
    return img


def s_title(t, lt, length):
    img = Image.new("RGB", (W, H), (8, 8, 12))
    d = ImageDraw.Draw(img)
    a = ease(lt / 0.6)
    f1 = ImageFont.truetype(FONT_S, 64)
    f2 = ImageFont.truetype(FONT_B, 40)
    for txt, f, y in [("Gördüklerime", f1, 860), ("İnanmam Gerek", f1, 940), ("SAGOPA KAJMER", f2, 1060)]:
        w = d.textlength(txt, font=f)
        d.text(((W - w) / 2, y), txt, font=f, fill=lerpc((8, 8, 12), (235, 230, 220), a))
    return img


SCENES = [  # (başlangıç, bitiş, fonksiyon)  - kıta ve nakarat satırlarına göre
    (0.0, 2.0, s_teacher),
    (2.0, 7.2, s_aging),
    (7.2, 10.1, s_split),
    (10.1, 17.9, s_struggle),
    (17.9, 24.4, s_hope),
    (24.4, 31.2, s_storm),
    (31.2, 35.0, s_flower),
    (35.0, 42.0, s_eye),
    (42.0, 49.2, s_reunion),
    (49.2, DUR, s_title),
]
XF = 0.35  # sahne geçişi (sn)


def render_scene(fn, t, t0, t1):
    lt = t - t0
    try:
        return fn(t, lt, t1 - t0)
    except TypeError:
        return fn(t, lt)


# ----------------------------------------------------------------- yazılar
def load_lyrics():
    path = os.path.join(HERE, "sozler.txt")
    out = []
    if not os.path.exists(path):
        return out
    for line in open(path, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#") or "|" not in line:
            continue
        tm, txt = line.split("|", 1)
        if not txt.strip():
            continue
        a, b = tm.split("-")
        out.append((float(a), float(b), txt.strip()))
    return out


LYRICS = load_lyrics()
FONT_L = ImageFont.truetype(FONT_B, 62)


def wrap(d, text, font, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if d.textlength(test, font=font) <= maxw:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_lyrics(img, t):
    for a, b, txt in LYRICS:
        if a - 0.15 <= t <= b + 0.15:
            k = min(ease((t - a + 0.15) / 0.25), ease((b + 0.15 - t) / 0.25))
            layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
            d = ImageDraw.Draw(layer)
            lines = wrap(d, txt, FONT_L, W - 160)
            y = 1180 - len(lines) * 40 + (1 - k) * 25
            for ln in lines:
                w = d.textlength(ln, font=FONT_L)
                d.text(((W - w) / 2, y), ln, font=FONT_L, fill=(255, 250, 240, int(255 * k)),
                       stroke_width=5, stroke_fill=(0, 0, 0, int(200 * k)))
                y += 80
            img.paste(layer, (0, 0), layer)
    return img


def frame(t):
    img = None
    for i, (t0, t1, fn) in enumerate(SCENES):
        if t0 <= t < t1:
            img = render_scene(fn, t, t0, t1)
            if i + 1 < len(SCENES) and t > t1 - XF:
                n0, n1, nfn = SCENES[i + 1]
                nxt = render_scene(nfn, t, n0, n1)
                img = Image.blend(img, nxt, ease((t - (t1 - XF)) / XF))
            break
    if img is None:
        img = render_scene(SCENES[-1][2], t, SCENES[-1][0], SCENES[-1][1])
    # vuruşa göre hafif nabız zoom'u
    z = 1 + 0.012 * beat_pulse(t, 7)
    if z > 1.001:
        cw, ch = int(W / z), int(H / z)
        img = img.crop(((W - cw) // 2, (H - ch) // 2, (W - cw) // 2 + cw, (H - ch) // 2 + ch)).resize((W, H))
    img = draw_lyrics(img, t)
    img = ImageChops.multiply(img, VIGNETTE)
    img = ImageChops.overlay(img, GRAIN[int(t * FPS) % len(GRAIN)])
    # giriş/çıkış kararması
    fade = min(ease(t / 0.5), ease((DUR - t) / 0.6))
    if fade < 1:
        img = Image.blend(Image.new("RGB", img.size), img, fade)
    return img


def main():
    song = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "gorduklerime_reels.mp4")
    only = os.environ.get("ONLY")  # ör. ONLY=36.5 -> tek kare png
    if only:
        frame(float(only)).save(out)
        return
    cmd = ["ffmpeg", "-y", "-v", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-ss", str(OFFSET), "-t", str(DUR), "-i", song,
           "-map", "0:v", "-map", "1:a",
           "-af", f"afade=t=in:d=0.4,afade=t=out:st={DUR - 1.8}:d=1.8",
           "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(DUR * FPS)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 150 == 0:
            print(f"{i}/{n}", flush=True)
    p.stdin.close()
    p.wait()
    print("bitti:", out)


if __name__ == "__main__":
    main()
