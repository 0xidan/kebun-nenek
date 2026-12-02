#!/usr/bin/env python3
"""Rasterise KEBUN NENEK's recorded drawing calls into screenshots/*.jpg.

The game's renderer draws through a small interface (game/src/gfx.js)
with two backends: a canvas adapter for the browser and a Recorder
that collects the same calls as data. shots.mjs stages each scene with
the game's own simulation and gardener policy, records one frame, and
this script draws those calls with Pillow. No browser exists on the
build machine; the scenes, layout, shapes and words all come from the
game's own code — only the rasteriser differs.

Usage: node shots.mjs && python3 render_shots.py
"""

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "screenshots"
SHOTS = ROOT / "out-shots"
FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")
_font_cache = {}


def font(size, weight):
    size = max(8, int(round(size)))
    name = "DejaVuSans-Bold.ttf" if weight >= 700 else "DejaVuSans.ttf"
    key = (name, size)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(str(FONT_DIR / name), size)
    return _font_cache[key]


def hex_rgba(color, a=1.0):
    color = color.lstrip("#")
    if len(color) == 8:  # RRGGBBAA, as CSS allows
        r, g, b, alpha = (int(color[i : i + 2], 16) for i in (0, 2, 4, 6))
        return (r, g, b, int(alpha * a))
    r, g, b = (int(color[i : i + 2], 16) for i in (0, 2, 4))
    return (r, g, b, int(255 * a))


def R(v):
    """Round a coordinate to an int (Pillow 10.2's rounded_rectangle
    mis-fires on long runs of float boxes; sub-pixel differences are
    invisible at screenshot size)."""
    return int(round(v))


def overlay(img, draw_fn, alpha):
    if alpha >= 0.999:
        draw_fn(ImageDraw.Draw(img))
        return
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer))
    if alpha < 1:
        layer.putalpha(layer.getchannel("A").point(lambda v: int(v * alpha)))
    img.alpha_composite(layer)


def draw_gradient(img, x, y, w, h, colors, y0, y1, alpha):
    top = hex_rgba(colors[0], 1)
    bottom = hex_rgba(colors[1], 1)
    span = max(1.0, (y1 or (y + h)) - (y0 or y))
    strip = Image.new("RGBA", (1, max(1, R(h))), (0, 0, 0, 255))
    px = strip.load()
    for row in range(strip.height):
        t = ((y + row) - (y0 or y)) / span
        t = min(1.0, max(0.0, t))
        px[0, row] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(4))
    strip = strip.resize((max(1, R(w)), max(1, R(h))))
    if alpha < 1:
        strip.putalpha(strip.getchannel("A").point(lambda v: int(v * alpha)))
    img.alpha_composite(strip, (R(x), R(y)))


def render(payload):
    img = Image.new("RGBA", (payload["width"], payload["height"]), (0, 0, 0, 255))
    for cmd in payload["commands"]:
        op = cmd["op"]
        alpha = cmd.get("a", 1)
        fill = cmd.get("fill")
        if isinstance(fill, dict):
            draw_gradient(img, cmd["x"], cmd["y"], cmd["w"], cmd["h"], fill["grad"], fill.get("y0", 0), fill.get("y1", 0), alpha)
            continue
        if op == "rect":
            overlay(img, lambda d: d.rectangle([R(cmd["x"]), R(cmd["y"]), R(cmd["x"] + cmd["w"]), R(cmd["y"] + cmd["h"])], fill=hex_rgba(fill, 1)), alpha)
        elif op == "roundRect":
            overlay(img, lambda d: d.rounded_rectangle([R(cmd["x"]), R(cmd["y"]), R(cmd["x"] + cmd["w"]), R(cmd["y"] + cmd["h"])], radius=R(cmd["r"]), fill=hex_rgba(fill, 1)), alpha)
        elif op == "circle":
            r = cmd["r"]
            overlay(img, lambda d: d.ellipse([R(cmd["x"] - r), R(cmd["y"] - r), R(cmd["x"] + r), R(cmd["y"] + r)], fill=hex_rgba(fill, 1)), alpha)
        elif op == "ellipse":
            overlay(img, lambda d: d.ellipse([R(cmd["x"] - cmd["rx"]), R(cmd["y"] - cmd["ry"]), R(cmd["x"] + cmd["rx"]), R(cmd["y"] + cmd["ry"])], fill=hex_rgba(fill, 1)), alpha)
        elif op == "poly":
            pts = [(R(p[0]), R(p[1])) for p in cmd["pts"]]
            overlay(img, lambda d: d.polygon(pts, fill=hex_rgba(fill, 1)), alpha)
        elif op == "line":
            overlay(img, lambda d: d.line([R(cmd["x0"]), R(cmd["y0"]), R(cmd["x1"]), R(cmd["y1"])], fill=hex_rgba(cmd["stroke"], 1), width=int(cmd["w"])), alpha)
        elif op == "text":
            def draw_text(d, cmd=cmd):
                f = font(cmd["size"], cmd["weight"])
                anchor = {"left": "lm", "center": "mm", "right": "rm"}[cmd["align"]]
                d.text((R(cmd["x"]), R(cmd["y"])), cmd["str"], font=f, fill=hex_rgba(cmd["fill"], 1), anchor=anchor)
            overlay(img, draw_text, alpha)
        else:
            raise ValueError(f"unknown op {op}")
    return img.convert("RGB")


def main():
    OUT.mkdir(exist_ok=True)
    for path in sorted(SHOTS.glob("*.json")):
        payload = json.loads(path.read_text())
        img = render(payload)
        target = OUT / path.name[: -len(".json")]
        img.save(target, quality=88)
        print(target, target.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
