#!/usr/bin/env python3
"""Render an EAGLE .brd to a PNG preview (top view): outline, holes, pads,
top silkscreen, part names/values and ratsnest lines.

Usage: python3 hardware/render_board.py [board.brd] [out.png]
Needs Pillow. A preview only; Fusion is the final check.
"""
import math
import sys
import xml.etree.ElementTree as ET

from PIL import Image, ImageDraw, ImageFont

BRD = sys.argv[1] if len(sys.argv) > 1 else "hardware/FogMachineController.brd"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/images/board-placement.png"
S = 20          # pixels per mm
M = 6           # margin around the board, mm
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

BOARD, SILK, PAD, SQPAD, HOLE, RAT, GNDRAT, NAME, VALUE = (
    "#1f6f3f", "#ffffff", "#d9a441", "#d9a441", "#111111",
    "#ffd24a", "#7fb0ff", "#ffffff", "#b8f0c8")


def font(mm):
    try:
        return ImageFont.truetype(FONT, max(8, int(mm * S)))
    except OSError:
        return ImageFont.load_default()


def rot_of(attr):
    r = (attr or "R0").lstrip("M").lstrip("S")
    return float(r[1:] or 0) if r.startswith("R") else 0.0


def xf(x, y, ex, ey, ang):
    a = math.radians(ang)
    return ex + x * math.cos(a) - y * math.sin(a), ey + x * math.sin(a) + y * math.cos(a)


root = ET.parse(BRD).getroot()
board = root.find("drawing/board")
pkgs = {}
for lib in board.iter("library"):
    for p in lib.iter("package"):
        pkgs[p.get("name")] = p

outline = [w for w in board.find("plain") if w.tag == "wire" and w.get("layer") == "20"]
xs = [float(w.get(k)) for w in outline for k in ("x1", "x2")]
ys = [float(w.get(k)) for w in outline for k in ("y1", "y2")]
minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
W, H = int((maxx - minx + 2 * M) * S), int((maxy - miny + 2 * M) * S)
img = Image.new("RGB", (W, H), "#2b2b2b")
d = ImageDraw.Draw(img)


def P(x, y):
    return (x - minx + M) * S, (maxy - y + M) * S


def text(pt, t, mm, col, ang=0.0):
    """Draw text with its left baseline at pt, rotated (kept readable like EAGLE)."""
    ang %= 360
    if 90 < ang <= 270:
        ang -= 180
    f = font(mm)
    w = int(d.textlength(t, font=f)) + 4
    h = int(mm * S * 1.6) + 4
    tile = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(tile).text((2, h - 4), t, fill=col, font=f, anchor="ls")
    rt = tile.rotate(ang, expand=True)
    a = math.radians(ang)
    ox, oy = 2 - w / 2, (h - 4) - h / 2          # origin relative to tile centre
    rx = ox * math.cos(a) + oy * math.sin(a)      # PIL rotates counter-clockwise on screen
    ry = -ox * math.sin(a) + oy * math.cos(a)
    img.paste(rt, (int(pt[0] - (rx + rt.width / 2)), int(pt[1] - (ry + rt.height / 2))), rt)


d.rectangle([P(minx, maxy), P(maxx, miny)], fill=BOARD, outline="#cccccc", width=2)

COPPER, DOCU = "#e8b04a", "#9a9a9a"
SCREW = 2.4     # drills this size or larger are M2 screw holes with a head keep-out
LAYER_COL = {"21": SILK, "1": COPPER, "51": DOCU}

# board-level silkscreen, copper text and holes
for el in board.find("plain"):
    if el.tag == "hole":
        x, y, r = float(el.get("x")), float(el.get("y")), float(el.get("drill")) / 2
        cx, cy = P(x, y)
        if r * 2 >= SCREW:
            d.ellipse([cx - 2.5 * S, cy - 2.5 * S, cx + 2.5 * S, cy + 2.5 * S], outline="#9fd0a8", width=1)
        d.ellipse([cx - r * S, cy - r * S, cx + r * S, cy + r * S], fill=HOLE, outline="#cccccc")
    elif el.tag == "wire" and el.get("layer") in LAYER_COL:
        d.line([P(float(el.get("x1")), float(el.get("y1"))), P(float(el.get("x2")), float(el.get("y2")))],
               fill=LAYER_COL[el.get("layer")], width=max(1, int(float(el.get("width")) * S)))
    elif el.tag == "text" and el.get("layer") in LAYER_COL:
        text(P(float(el.get("x")), float(el.get("y"))), el.text or "", float(el.get("size")),
             LAYER_COL[el.get("layer")], rot_of(el.get("rot")))

padpos = {}
boxes = {}


def grow(name, x, y, r=0.0):
    b = boxes.setdefault(name, [x - r, y - r, x + r, y + r])
    b[0], b[1], b[2], b[3] = min(b[0], x - r), min(b[1], y - r), max(b[2], x + r), max(b[3], y + r)


for e in board.find("elements"):
    pk = pkgs[e.get("package")]
    ex, ey, ang = float(e.get("x")), float(e.get("y")), rot_of(e.get("rot"))
    for g in pk:
        if g.tag == "wire" and g.get("layer") == "21":
            a = xf(float(g.get("x1")), float(g.get("y1")), ex, ey, ang)
            b = xf(float(g.get("x2")), float(g.get("y2")), ex, ey, ang)
            d.line([P(*a), P(*b)], fill=SILK, width=max(1, int(float(g.get("width")) * S)))
            grow(e.get("name"), *a)
            grow(e.get("name"), *b)
        elif g.tag == "wire" and g.get("layer") == "51":   # assembly outline, may hang past the edge
            a = xf(float(g.get("x1")), float(g.get("y1")), ex, ey, ang)
            b = xf(float(g.get("x2")), float(g.get("y2")), ex, ey, ang)
            d.line([P(*a), P(*b)], fill=DOCU, width=max(1, int(float(g.get("width")) * S)))
        elif g.tag == "circle" and g.get("layer") == "21":
            c = xf(float(g.get("x")), float(g.get("y")), ex, ey, ang)
            grow(e.get("name"), c[0], c[1], float(g.get("radius")))
            r = float(g.get("radius")) * S
            cx, cy = P(*c)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=SILK, width=max(1, int(float(g.get("width")) * S)))
        elif g.tag == "hole":
            c = xf(float(g.get("x")), float(g.get("y")), ex, ey, ang)
            r = float(g.get("drill")) / 2 * S
            cx, cy = P(*c)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=HOLE, outline="#cccccc")
        elif g.tag == "pad":
            c = xf(float(g.get("x")), float(g.get("y")), ex, ey, ang)
            padpos[(e.get("name"), g.get("name"))] = c
            grow(e.get("name"), c[0], c[1], float(g.get("diameter")) / 2)
            r = float(g.get("diameter")) / 2 * S
            dr = float(g.get("drill")) / 2 * S
            cx, cy = P(*c)
            box = [cx - r, cy - r, cx + r, cy + r]
            if g.get("shape") == "square":
                d.rectangle(box, fill=SQPAD)
            else:
                d.ellipse(box, fill=PAD)
            d.ellipse([cx - dr, cy - dr, cx + dr, cy + dr], fill=HOLE)
        elif g.tag == "text" and g.get("layer") in ("21", "25", "27"):
            t = (g.text or "").replace(">NAME", e.get("name")).replace(">VALUE", e.get("value") or "")
            c = xf(float(g.get("x")), float(g.get("y")), ex, ey, ang)
            col = VALUE if ">VALUE" in (g.text or "") else (NAME if g.get("layer") == "25" else SILK)
            text(P(*c), t, float(g.get("size")), col, ang + rot_of(g.get("rot")))

# ratsnest: minimum spanning tree of each net's pads
for sig in board.find("signals"):
    pts = [padpos[(c.get("element"), c.get("pad"))] for c in sig.findall("contactref")
           if (c.get("element"), c.get("pad")) in padpos]
    if len(pts) < 2:
        continue
    col = GNDRAT if sig.get("name") == "GND" else RAT
    done, rest = [pts[0]], pts[1:]
    while rest:
        a, b = min(((p, q) for p in done for q in rest), key=lambda pq: math.dist(*pq))
        d.line([P(*a), P(*b)], fill=col, width=1)
        done.append(b)
        rest.remove(b)

d.text((8, H - 8), f"{maxx - minx:.0f} x {maxy - miny:.0f} mm  ·  top view  ·  yellow = ratsnest, blue = GND ratsnest",
       fill="#dddddd", font=font(1.2), anchor="ls")
# overlap check: part outlines (pads + silkscreen), screw-head keep-outs, board edge
CLR = 0.25
problems = []
names = sorted(boxes)
for i, a in enumerate(names):
    for b in names[i + 1:]:
        A, B = boxes[a], boxes[b]
        if A[0] < B[2] + CLR and B[0] < A[2] + CLR and A[1] < B[3] + CLR and B[1] < A[3] + CLR:
            problems.append(f"overlap: {a} / {b}")
for el in board.find("plain"):
    if el.tag == "hole":
        hx, hy, dr = float(el.get("x")), float(el.get("y")), float(el.get("drill"))
        if dr >= SCREW:     # screw head: nothing within 2.5 mm
            for n, A in boxes.items():
                nx, ny = min(max(hx, A[0]), A[2]), min(max(hy, A[1]), A[3])
                if math.dist((hx, hy), (nx, ny)) < 2.5:
                    problems.append(f"screw keep-out: {n} near hole at ({hx}, {hy})")
        else:               # small hole (e.g. cable tie): keep 0.5 mm clear of every pad
            for (n, pad), (px, py) in padpos.items():
                if math.dist((hx, hy), (px, py)) < dr / 2 + 0.5 + 1.25:
                    problems.append(f"hole at ({hx}, {hy}) too close to {n} pad {pad}")
for n, A in boxes.items():
    if A[0] < minx - 0.01 or A[2] > maxx + 0.01 or A[1] < miny - 0.01 or A[3] > maxy + 0.01:
        problems.append(f"past board edge: {n} ({A[0]:.1f}, {A[1]:.1f})-({A[2]:.1f}, {A[3]:.1f})")
for p in problems:
    print(p)
print("no overlaps" if not problems else f"{len(problems)} issue(s)")

img.save(OUT)
print(OUT, img.size)
