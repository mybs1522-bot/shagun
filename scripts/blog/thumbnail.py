"""
Make a 16:9 (1280x720) blog thumbnail from reel frames, made locally (no paid API).

  python thumbnail.py --frames a.jpg b.jpg --title "Your kitchen is *breaking* your back" \
      --kicker Kitchen --date 2026-12-02 --out public/images/blog/x/thumb.webp

Words wrapped in *stars* are drawn in the italic serif accent colour.
Needs Pillow (any Python that has it).
"""
import argparse
import datetime as dt
import os
import re

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_BOLD = os.path.join(HERE, "fonts", "Bricolage-800.woff2")
FONT_SEMI = os.path.join(HERE, "fonts", "Bricolage-600.woff2")
FONT_SERIF = os.path.join(HERE, "fonts", "InstrumentSerif-Italic.woff2")

W, H = 1280, 720
INK = (250, 248, 243)
MUTED = (196, 192, 183)
ACCENT = (200, 245, 96)  # the lime used in the reels' on-screen chips
DARK = (18, 17, 15)


def cover(img, w, h):
    """Scale and centre-crop an image to exactly w x h."""
    s = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x, y = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


def rounded(img, r):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *img.size), r, fill=255)
    out = img.convert("RGBA")
    out.putalpha(mask)
    return out


def card(frame, w, h, angle=0):
    """A rounded photo card with a soft shadow, optionally rotated."""
    c = rounded(cover(frame, w, h), 26)
    pad = 60
    layer = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    shadow = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((pad, pad + 14, pad + w, pad + h + 14), 26, fill=(0, 0, 0, 170))
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    layer.alpha_composite(shadow)
    border = Image.new("RGBA", (w + 4, h + 4), (0, 0, 0, 0))
    ImageDraw.Draw(border).rounded_rectangle((0, 0, w + 3, h + 3), 28, outline=(255, 255, 255, 70), width=2)
    layer.alpha_composite(c, (pad, pad))
    layer.alpha_composite(border, (pad - 2, pad - 2))
    return layer.rotate(angle, resample=Image.BICUBIC, expand=True) if angle else layer


def tokens(title):
    """Split 'a *b c* d' into [(word, accent?)]."""
    out = []
    for part in re.split(r"(\*[^*]+\*)", title):
        accent = part.startswith("*") and part.endswith("*")
        for w in part.strip("*").split():
            out.append((w, accent))
    return out


def layout(toks, size, max_w):
    bold = ImageFont.truetype(FONT_BOLD, size)
    serif = ImageFont.truetype(FONT_SERIF, round(size * 1.12))
    space = bold.getlength(" ")
    lines, line, lw = [], [], 0.0
    for word, acc in toks:
        f = serif if acc else bold
        ww = f.getlength(word)
        if line and lw + space + ww > max_w:
            lines.append(line)
            line, lw = [], 0.0
        line.append((word, acc, ww))
        lw += (space if len(line) > 1 else 0) + ww
    if line:
        lines.append(line)
    return lines, bold, serif, space


def make(frames, title, kicker, date, out):
    imgs = [Image.open(p).convert("RGB") for p in frames]
    main = imgs[0]
    back = imgs[1] if len(imgs) > 1 else None

    # Background: the main frame, blurred and darkened, fading to near-black on the left.
    bg = cover(main, W, H).filter(ImageFilter.GaussianBlur(28))
    bg = Image.blend(bg, Image.new("RGB", (W, H), DARK), 0.72).convert("RGBA")
    grad = Image.new("L", (W, 1))
    for x in range(W):
        grad.putpixel((x, 0), int(255 * max(0.0, 1 - x / (W * 0.78))))
    grad = grad.resize((W, H))
    bg.paste(Image.new("RGBA", (W, H), DARK + (255,)), (0, 0), grad)

    # Right side: the reel frames as two overlapping cards.
    cw, ch = 330, 586
    if back is not None:
        b = card(back, cw - 30, ch - 54, angle=-7)
        bg.alpha_composite(b, (W - b.width - 150, (H - b.height) // 2 + 6))
    m = card(main, cw, ch, angle=3)
    bg.alpha_composite(m, (W - m.width - 10, (H - m.height) // 2))

    d = ImageDraw.Draw(bg)
    left, max_w = 72, 640

    # Kicker chip
    kf = ImageFont.truetype(FONT_SEMI, 24)
    label = kicker.upper()
    kw = kf.getlength(label)
    d.rounded_rectangle((left, 64, left + kw + 36, 64 + 46), 23, fill=ACCENT)
    d.text((left + 18, 64 + 9), label, font=kf, fill=DARK)

    # Title: biggest size that fits in 4 lines and the available height.
    toks = tokens(title)
    for size in range(96, 44, -2):
        lines, bold, serif, space = layout(toks, size, max_w)
        lh = round(size * 1.08)
        if len(lines) <= 4 and lh * len(lines) <= 400:
            break
    y = 140 + (400 - lh * len(lines)) // 2
    for line in lines:
        x = left
        for i, (word, acc, ww) in enumerate(line):
            if i:
                x += space
            if acc:
                d.text((x, y - round(size * 0.06)), word, font=serif, fill=ACCENT)
            else:
                d.text((x, y), word, font=bold, fill=INK)
            x += ww
        y += lh

    # Footer: name and the Instagram post date
    ff = ImageFont.truetype(FONT_SEMI, 24)
    when = dt.date.fromisoformat(str(date)).strftime("%d %b %Y") if date else ""
    d.line((left, H - 92, left + 48, H - 92), fill=ACCENT, width=3)
    d.text((left, H - 76), "Ar. Shagun Yadav  ·  Architect", font=ff, fill=INK)
    if when:
        d.text((left + ff.getlength("Ar. Shagun Yadav  ·  Architect") + 22, H - 76), when, font=ff, fill=MUTED)

    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    bg.convert("RGB").save(out, quality=84, method=6)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--frames", nargs="+", required=True, help="1-2 frame images (first = front card)")
    p.add_argument("--title", required=True)
    p.add_argument("--kicker", default="Design")
    p.add_argument("--date", default="")
    p.add_argument("--out", required=True)
    a = p.parse_args()
    make(a.frames, a.title, a.kicker, a.date, a.out)
    print(a.out)
