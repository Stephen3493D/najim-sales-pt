#!/usr/bin/env python3
"""Generate all icon/drawable resources for the mylove Android app from the logo."""
import os
from PIL import Image, ImageDraw, ImageFilter

SRC = '/home/z/my-project/upload/mylove-logo.png'
APP = '/home/z/my-project/mylove-app'
RES = os.path.join(APP, 'res')

img = Image.open(SRC).convert('RGBA')
w, h = img.size

# ---- 1. Extract content (non-black pixels → white glyph, transparent bg) ----
# The logo is white/gray on pure black. Make everything non-black → opaque white,
# keep alpha proportional to brightness for smooth antialiasing.
alpha = img.convert('L')  # brightness = alpha
glyph = Image.new('RGBA', (w, h), (0, 0, 0, 0))
white = Image.new('RGBA', (w, h), (255, 255, 255, 255))
glyph = Image.composite(white, glyph, alpha)
# Slight cleanup: kill near-zero alpha
a = glyph.getchannel('A')
a = a.point(lambda v: 0 if v < 18 else v)
glyph.putalpha(a)

# Crop to content bbox with small margin
bbox = glyph.getbbox()
mx = 12; my = 12
l = max(0, bbox[0]-mx); t = max(0, bbox[1]-my)
r = min(w, bbox[2]+mx); b = min(h, bbox[3]+my)
glyph = glyph.crop((l, t, r, b))
gw, gh = glyph.size
print(f'glyph content: {gw}x{gh}')

def save(pil, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pil.save(path)
    print(f'  {path} {pil.size}')

def fit_into(glyph, cw, ch, ratio):
    """Scale glyph so its max dimension = ratio*min(cw,ch), center on transparent canvas."""
    target = ratio * min(cw, ch)
    scale = target / max(gw, gh)
    nw, nh = max(1, int(gw*scale)), max(1, int(gh*scale))
    g = glyph.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    canvas.paste(g, ((cw-nw)//2, (ch-nh)//2), g)
    return canvas

# ---- 2. Legacy launcher icons (API 24/25): dark rounded square + white glyph ----
BG = (13, 13, 14, 255)  # #0D0D0E near-black premium
for dpi, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    icon = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    # rounded-rect background
    bg = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(bg)
    radius = int(size * 0.22)
    d.rounded_rectangle([0, 0, size-1, size-1], radius=radius, fill=BG)
    # subtle top-light gradient sheen for premium feel
    sheen = Image.new('L', (size, size), 0)
    ds = ImageDraw.Draw(sheen)
    ds.rounded_rectangle([0, 0, size-1, size//2], radius=radius, fill=26)
    sheen = sheen.filter(ImageFilter.GaussianBlur(size*0.08))
    white_ov = Image.new('RGBA', (size, size), (255, 255, 255, 255))
    bg = Image.composite(white_ov, bg, sheen.point(lambda v: v))
    icon.alpha_composite(bg)
    g = fit_into(glyph, size, size, 0.62)
    icon.alpha_composite(g)
    save(icon, f'{RES}/mipmap-{dpi}/ic_launcher.png')

# ---- 3. Adaptive icon foregrounds (API 26+): glyph centered in 108dp canvas ----
for dpi, size in [('mdpi', 108), ('hdpi', 162), ('xhdpi', 216), ('xxhdpi', 324), ('xxxhdpi', 432)]:
    fg = fit_into(glyph, size, size, 0.40)  # well inside 66% safe zone
    save(fg, f'{RES}/drawable-{dpi}/ic_launcher_foreground.png')

# ---- 4. Notification small icon (white-only, transparent) ----
save(fit_into(glyph, 96, 96, 0.88), f'{RES}/drawable/ic_stat.png')

# ---- 5. Splash logo (big, nodpi) ----
save(fit_into(glyph, 720, 780, 0.92), f'{RES}/drawable-nodpi/splash_logo.png')

# ---- 6. Header glyph (small, nodpi) ----
save(fit_into(glyph, 128, 128, 0.9), f'{RES}/drawable-nodpi/logo_glyph.png')

print('DONE')
