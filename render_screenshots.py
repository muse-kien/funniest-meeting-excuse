"""Render the entry's screenshots with Pillow (no external assets).

Draws cover.png (1280x720), detail.png (1280x720) and mobile.png (800x1100)
from the entry line and the page's palette. Run from the repo root:
    python3 render_screenshots.py
"""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "screenshots")
os.makedirs(OUT, exist_ok=True)

CREAM = (246, 239, 227)
PAPER = (255, 247, 234)
INK = (34, 26, 18)
RUST = (163, 61, 30)
AMBER = (255, 233, 196)
SAND = (232, 201, 143)
MUTED = (138, 118, 96)
WHITE = (255, 255, 255)
RED = (178, 44, 28)
SMOKE = (120, 110, 100)

LINE = "Small kitchen thing, so I'm out—mostly just waiting for the fire department to finish laughing."

FONT_PATHS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
]


def font(size, bold=False):
    for path in FONT_PATHS:
        if "Bold" in path and not bold:
            continue
        if "Bold" not in path and bold:
            continue
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def wrap(draw, text, fnt, max_width):
    words = text.split()
    lines, current = [], ""
    for word in words:
        trial = (current + " " + word).strip()
        if draw.textlength(trial, font=fnt) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_text_block(draw, x, y, text, fnt, color, max_width, leading=8):
    lines = wrap(draw, text, fnt, max_width)
    for line in lines:
        draw.text((x, y), line, font=fnt, fill=color)
        y += fnt.size + leading
    return y


def chip(draw, x, y, text, fnt, fg, bg):
    w = draw.textlength(text, font=fnt) + 20
    h = fnt.size + 14
    draw.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=bg)
    draw.text((x + 10, y + 7), text, font=fnt, fill=fg)
    return x + w


def fire_truck(draw, x, y, s):
    # Simple side-view fire truck, scaled by s.
    draw.rounded_rectangle([x, y + 30 * s, x + 190 * s, y + 78 * s], radius=8 * s, fill=RED)
    draw.rectangle([x + 130 * s, y + 8 * s, x + 190 * s, y + 34 * s], fill=RED)
    draw.rectangle([x + 138 * s, y + 14 * s, x + 182 * s, y + 30 * s], fill=(180, 220, 235))
    draw.rectangle([x + 8 * s, y + 40 * s, x + 60 * s, y + 66 * s], fill=(255, 210, 120))
    for wx in (35, 105, 155):
        cx, cy = x + wx * s, y + 78 * s
        draw.ellipse([cx - 14 * s, cy - 14 * s, cx + 14 * s, cy + 14 * s], fill=INK)
        draw.ellipse([cx - 6 * s, cy - 6 * s, cx + 6 * s, cy + 6 * s], fill=(200, 200, 200))


def smoke_curls(draw, x, y):
    for i, (dx, dy, r) in enumerate([(0, 0, 14), (12, -22, 17), (-5, -44, 20), (10, -64, 23)]):
        draw.ellipse([x + dx - r, y + dy - r, x + dx + r, y + dy + r],
                     fill=(205, 198, 188), outline=(150, 140, 130), width=3)


def cover():
    img = Image.new("RGB", (1280, 720), CREAM)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1280, 96], fill=INK)
    d.text((48, 30), "MAKE.FUN  ·  ONE LINE, NO MERCY", font=font(26, True), fill=(255, 217, 160))
    d.text((48, 128), "SMALL KITCHEN THING", font=font(64, True), fill=INK)
    d.text((48, 208), "The funniest excuse for skipping a meeting", font=font(28), fill=MUTED)
    # Chat bubble with the line.
    d.rounded_rectangle([48, 268, 820, 470], radius=22, fill=AMBER, outline=SAND, width=3)
    y = draw_text_block(d, 78, 296, LINE, font(30), INK, 700, leading=10)
    d.text((78, 428), "09:55  ·  Delivered", font=font(20), fill=MUTED)
    chip(d, 48, 500, "95 CHARS", font(22, True), WHITE, RUST)
    chip(d, 196, 500, "1 LINE", font(22, True), INK, SAND)
    chip(d, 330, 500, "NO TRAILING NEWLINE", font(22, True), INK, WHITE)
    # Kitchen scene, right side.
    d.rounded_rectangle([880, 268, 1232, 560], radius=22, fill=PAPER, outline=SAND, width=3)
    d.rectangle([920, 480, 1192, 496], fill=INK)  # counter
    d.rectangle([940, 420, 1060, 480], fill=(90, 90, 90))  # stove
    d.ellipse([990, 380, 1050, 420], fill=(60, 60, 60))  # pot
    d.rectangle([1010, 360, 1030, 382], fill=(60, 60, 60))
    smoke_curls(d, 1020, 360)
    fire_truck(d, 920, 500, 0.85)
    d.text((880, 598), "Meanwhile, in the kitchen…", font=font(20, True), fill=RUST)
    d.text((48, 640), "meeting-excuse-line  ·  muse-kien  ·  make.fun", font=font(22), fill=MUTED)
    img.save(os.path.join(OUT, "cover.png"))


def detail():
    img = Image.new("RGB", (1280, 720), CREAM)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1280, 96], fill=INK)
    d.text((48, 30), "WHY IT WORKS  ·  THREE BEATS", font=font(26, True), fill=(255, 217, 160))
    beats = [
        ("01  ·  THE SETUP", "“Small kitchen thing”",
         "Understatement so calm it sounds like burnt toast. Nothing here asks for sympathy yet."),
        ("02  ·  THE EXIT", "“so I’m out”",
         "The excuse lands in four words. No apology, no long story, no rescheduling offer."),
        ("03  ·  THE PUNCH", "“finish laughing”",
         "The fire department is already there — and already laughing. Only the embarrassment is still burning."),
    ]
    x = 48
    for kicker, head, body in beats:
        d.rounded_rectangle([x, 140, x + 368, 500], radius=16, fill=WHITE, outline=INK, width=2)
        d.text((x + 24, 168), kicker, font=font(20, True), fill=RUST)
        draw_text_block(d, x + 24, 210, head, font(30, True), INK, 320, leading=6)
        draw_text_block(d, x + 24, 300, body, font(22), (74, 59, 42), 320, leading=8)
        x += 400
    d.text((48, 620), "Small kitchen thing, so I’m out—mostly just waiting for the fire department to finish laughing.",
           font=font(22), fill=MUTED)
    img.save(os.path.join(OUT, "detail.png"))


def mobile():
    img = Image.new("RGB", (800, 1100), INK)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([40, 40, 760, 1060], radius=36, fill=PAPER)
    d.text((80, 80), "09:55", font=font(26), fill=MUTED)
    hdr = "TEAM CHAT · #standup"
    hf = font(20, True)
    d.text((720 - d.textlength(hdr, font=hf), 84), hdr, font=hf, fill=MUTED)
    d.rounded_rectangle([110, 150, 720, 430], radius=20, fill=AMBER, outline=SAND, width=3)
    draw_text_block(d, 140, 180, LINE, font(32), INK, 550, leading=12)
    d.text((520, 385), "09:55 · Delivered", font=font(22), fill=MUTED)
    d.rounded_rectangle([80, 460, 560, 540], radius=20, fill=WHITE, outline=(227, 211, 184), width=2)
    d.text((110, 482), "…is everything okay?", font=font(28), fill=(91, 74, 53))
    d.rounded_rectangle([80, 560, 640, 640], radius=20, fill=WHITE, outline=(227, 211, 184), width=2)
    d.text((110, 582), "Do you need us to call someone?", font=font(28), fill=(91, 74, 53))
    d.text((80, 680), "You are typing…", font=font(26), fill=MUTED)
    fire_truck(d, 220, 780, 1.6)
    d.text((80, 960), "95 chars · 1 line · make.fun", font=font(26, True), fill=RUST)
    img.save(os.path.join(OUT, "mobile.png"))


if __name__ == "__main__":
    cover()
    detail()
    mobile()
    for name in ("cover.png", "detail.png", "mobile.png"):
        p = os.path.join(OUT, name)
        im = Image.open(p)
        print(name, im.size, os.path.getsize(p), "bytes")
