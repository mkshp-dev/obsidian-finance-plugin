# Builds static/img/social-card.jpg. Run from docs-site/ (needs Pillow; uses Windows fonts):
#   python scripts/social-card.py static/img/favicon.png static/img/AccountsTab-NetWorthTrend.png static/img/social-card.jpg
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
logo_p, shot_p, out_p = sys.argv[1:4]
W, H = 1200, 630
bg = (255, 255, 255)
card = Image.new('RGB', (W, H), bg)
d = ImageDraw.Draw(card)
F = 'C:/Windows/Fonts/'
title = ImageFont.truetype(F+'segoeuib.ttf', 52)
tag = ImageFont.truetype(F+'segoeui.ttf', 30)
small = ImageFont.truetype(F+'segoeui.ttf', 22)

# accent bar
d.rectangle([0, 0, W, 10], fill=(124, 77, 255))

# logo
logo = Image.open(logo_p).convert('RGBA')
# Make every pixel close to the background colour (sampled from the corners)
# transparent, fading out near the edge so the outline stays smooth.
corners = [logo.getpixel(c)[:3] for c in [(0,0),(logo.width-1,0),(0,logo.height-1),(logo.width-1,logo.height-1)]]
bg_c = tuple(sum(ch)//4 for ch in zip(*corners))
px = logo.load()
for y in range(logo.height):
    for x in range(logo.width):
        r, g, b, a = px[x, y]
        dist = ((r-bg_c[0])**2 + (g-bg_c[1])**2 + (b-bg_c[2])**2) ** 0.5
        if dist < 30: px[x, y] = (r, g, b, 0)
        elif dist < 60: px[x, y] = (r, g, b, int(a * (dist-30) / 30))
logo = logo.crop(logo.getchannel('A').point(lambda v: 255 if v > 200 else 0).getbbox())  # trim to the solid shape
lw = 220; logo = logo.resize((lw, int(logo.height*lw/logo.width)), Image.LANCZOS)
card.paste(logo, (62, 225 - logo.height), logo)  # sits just above the title

# text
x = 70
d.text((x, 255), "Beancount Ledger", font=title, fill=(28, 28, 36))
lines = ["Plain-text accounting,", "right inside Obsidian."]
for i, t in enumerate(lines):
    d.text((x, 335 + i*40), t, font=tag, fill=(80, 80, 96))
feats = "Dashboards · Budgets · Bank import · Live queries"
d.text((x, 435), feats, font=small, fill=(110, 110, 128))
d.text((x, 520), "Documentation", font=small, fill=(124, 77, 255))

# screenshot, right side, with rounded corners and soft shadow
shot = Image.open(shot_p).convert('RGBA')
sw = 520; shot = shot.resize((sw, int(shot.height*sw/shot.width)), Image.LANCZOS)
sx, sy = W - sw - 45, (H - shot.height)//2 + 20
mask = Image.new('L', shot.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0,0,*shot.size], 16, fill=255)
shadow = Image.new('RGBA', (W, H), (0,0,0,0))
ImageDraw.Draw(shadow).rounded_rectangle([sx+6, sy+10, sx+sw+6, sy+shot.height+10], 16, fill=(0,0,0,60))
shadow = shadow.filter(ImageFilter.GaussianBlur(14))
card = Image.alpha_composite(card.convert('RGBA'), shadow)
white = Image.new('RGBA', shot.size, (255,255,255,255)); white.alpha_composite(shot)
card.paste(white, (sx, sy), mask)
card.convert('RGB').save(out_p, quality=92)
print(out_p)
