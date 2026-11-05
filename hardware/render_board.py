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


def text(x, y, t, mm, col, ang=0.0, align="bottom-left"):
    """Draw EAGLE text at (x, y) mm with its rotation and align; return its box in mm.
    The box is where EAGLE puts the text; text turned past 90 degrees is drawn the right way up in the same box."""
    v, _, h = (align or "bottom-left").partition("-")
    if not h:                                    # "center"
        v, h = "center", "center"
    ln = d.textlength(t, font=font(mm)) / S      # drawn width, so start and end line up as in EAGLE
    dx = {"left": 0, "center": -ln / 2, "right": -ln}[h]
    dy = {"bottom": 0, "center": -mm / 2, "top": -mm}[v]
    a = math.radians(ang)
    corners = [(x + u * math.cos(a) - w * math.sin(a), y + u * math.sin(a) + w * math.cos(a))
               for u in (dx, dx + ln) for w in (dy, dy + mm)]
    cx, cy = sum(c[0] for c in corners) / 4, sum(c[1] for c in corners) / 4
    shown = ang % 360
    if 90 < shown <= 270:
        shown -= 180
    f = font(mm)
    tw = int(d.textlength(t, font=f)) + 4
    th = int(mm * S * 1.6) + 4
    tile = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ImageDraw.Draw(tile).text((tw / 2, th / 2), t, fill=col, font=f, anchor="mm")
    rt = tile.rotate(shown, expand=True)
    px, py = P(cx, cy)
    img.paste(rt, (int(px - rt.width / 2), int(py - rt.height / 2)), rt)
    xs_, ys_ = [c[0] for c in corners], [c[1] for c in corners]
    return [min(xs_), min(ys_), max(xs_), max(ys_)]



COPPER, DOCU = "#e8b04a", "#9a9a9a"
SCREW = 2.4     # drills this size or larger are M2 screw holes with a head keep-out
LAYER_COL = {"21": SILK, "1": COPPER, "51": DOCU}
items = {}      # board-level texts and slots, for the overlap check


def item(name, x0, y0, x1, y1):
    items[name] = [min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)]


def arc_points(x1, y1, x2, y2, curve, n=12):
    """Points along an EAGLE arc wire (curve in degrees, positive = counter-clockwise)."""
    a = math.radians(curve)
    ch = math.dist((x1, y1), (x2, y2))
    r = ch / 2 / math.sin(a / 2)
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    h = math.sqrt(max(r * r - (ch / 2) ** 2, 0)) * (1 if curve > 0 else -1)
    cx, cy = mx - h * (y2 - y1) / ch, my + h * (x2 - x1) / ch
    a0 = math.atan2(y1 - cy, x1 - cx)
    return [(cx + abs(r) * math.cos(a0 + a * i / n), cy + abs(r) * math.sin(a0 + a * i / n)) for i in range(n + 1)]


def wire_points(w):
    x1, y1, x2, y2 = (float(w.get(k)) for k in ("x1", "y1", "x2", "y2"))
    return arc_points(x1, y1, x2, y2, float(w.get("curve"))) if w.get("curve") else [(x1, y1), (x2, y2)]


# board outline (straight edges and rounded corners), drawn in the order the wires join up
edge = []
for w in outline:
    edge += wire_points(w)
d.polygon([P(*p) for p in edge], fill=BOARD, outline="#cccccc")


# board-level silkscreen, copper text, milling slots and holes
for k, el in enumerate(board.find("plain")):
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
        b = text(float(el.get("x")), float(el.get("y")), el.text or "", float(el.get("size")),
                 LAYER_COL[el.get("layer")], rot_of(el.get("rot")), el.get("align"))
        name = f"text '{el.text}'"
        while name in items:
            name += "'"
        item(name, *b)
# each milled slot is 4 consecutive layer-46 wires: fill it as a hole and box it for the overlap check
slots, cur = [], []
for el in board.find("plain"):
    if el.tag == "wire" and el.get("layer") == "46":
        cur.append(el)
        if len(cur) == 4:
            slots.append([p for w in cur for p in wire_points(w)])
            cur = []
for i, s in enumerate(slots):
    d.polygon([P(*p) for p in s], fill=HOLE, outline="#cccccc")
    xs_, ys_ = [p[0] for p in s], [p[1] for p in s]
    item(f"slot {i + 1}", min(xs_), min(ys_), max(xs_), max(ys_))

# routed copper: bottom traces, then top traces, then vias (pads are drawn over them)
TOPCU, BOTCU, VIA = "#e0603a", "#4f8fe8", "#c9c9c9"
routed = any(sig.find("wire") is not None for sig in board.find("signals"))
for layer, col in (("16", BOTCU), ("1", TOPCU)):
    for sig in board.find("signals"):
        for w in sig.findall("wire"):
            if w.get("layer") != layer:
                continue
            a, b = P(float(w.get("x1")), float(w.get("y1"))), P(float(w.get("x2")), float(w.get("y2")))
            wd = float(w.get("width")) * S
            d.line([a, b], fill=col, width=max(1, int(round(wd))))
            for c in (a, b):
                d.ellipse([c[0] - wd / 2, c[1] - wd / 2, c[0] + wd / 2, c[1] + wd / 2], fill=col)
for sig in board.find("signals"):
    for v in sig.findall("via"):
        cx, cy = P(float(v.get("x")), float(v.get("y")))
        d_ = float(v.get("drill"))
        dia = float(v.get("diameter") or 0) or d_ + 2 * max(0.25 * d_, 0.1778)   # "auto" (Fusion export): OSH Park restring
        r, dr = dia / 2 * S, d_ / 2 * S
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=VIA)
        d.ellipse([cx - dr, cy - dr, cx + dr, cy + dr], fill=HOLE)

padpos = {}
padrad = {}
boxes = {}
owner = {}      # part label -> its part (a label may sit on its own part)


def grow(name, x, y, r=0.0):
    b = boxes.setdefault(name, [x - r, y - r, x + r, y + r])
    b[0], b[1], b[2], b[3] = min(b[0], x - r), min(b[1], y - r), max(b[2], x + r), max(b[3], y + r)


for e in board.find("elements"):
    pk = pkgs[e.get("package")]
    ex, ey, ang = float(e.get("x")), float(e.get("y")), rot_of(e.get("rot"))
    for g in pk:
        if g.tag == "wire" and g.get("layer") == "21":
            x1, y1, x2, y2 = (float(g.get(k)) for k in ("x1", "y1", "x2", "y2"))
            pts = arc_points(x1, y1, x2, y2, float(g.get("curve"))) if g.get("curve") else [(x1, y1), (x2, y2)]
            pts = [xf(px, py, ex, ey, ang) for px, py in pts]
            d.line([P(*p) for p in pts], fill=SILK, width=max(1, int(float(g.get("width")) * S)))
            for p in pts:
                grow(e.get("name"), *p)
        elif g.tag == "rectangle" and g.get("layer") == "21":
            pts = [xf(float(g.get(a)), float(g.get(b)), ex, ey, ang) for a, b in (("x1", "y1"), ("x2", "y2"))]
            d.rectangle([min(P(*pts[0])[0], P(*pts[1])[0]), min(P(*pts[0])[1], P(*pts[1])[1]),
                         max(P(*pts[0])[0], P(*pts[1])[0]), max(P(*pts[0])[1], P(*pts[1])[1])], fill=SILK)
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
            padrad[(e.get("name"), g.get("name"))] = float(g.get("diameter")) / 2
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
            b = text(c[0], c[1], t, float(g.get("size")), col, ang + rot_of(g.get("rot")), g.get("align"))
            if ">VALUE" not in (g.text or ""):        # values sit inside their part's outline
                owner[f"{e.get('name')} label '{t}'"] = e.get("name")
                item(f"{e.get('name')} label '{t}'", *b)

# ratsnest: minimum spanning tree of each net's pads
for sig in board.find("signals"):
    pts = [padpos[(c.get("element"), c.get("pad"))] for c in sig.findall("contactref")
           if (c.get("element"), c.get("pad")) in padpos]
    if len(pts) < 2 or sig.find("wire") is not None or (routed and sig.get("name") == "GND"):
        continue
    col = GNDRAT if sig.get("name") == "GND" else RAT
    done, rest = [pts[0]], pts[1:]
    while rest:
        a, b = min(((p, q) for p in done for q in rest), key=lambda pq: math.dist(*pq))
        d.line([P(*a), P(*b)], fill=col, width=1)
        done.append(b)
        rest.remove(b)

legend = ("red = top, blue = bottom, grey = vias, GND = bottom pour" if routed
          else "yellow = ratsnest, blue = GND ratsnest")
d.text((8, H - 8), f"{maxx - minx:.0f} x {maxy - miny:.0f} mm  ·  top view  ·  {legend}",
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
for n, A in list(boxes.items()) + list(items.items()):
    if A[0] < minx - 0.01 or A[2] > maxx + 0.01 or A[1] < miny - 0.01 or A[3] > maxy + 0.01:
        problems.append(f"past board edge: {n} ({A[0]:.1f}, {A[1]:.1f})-({A[2]:.1f}, {A[3]:.1f})")
# board-level texts and slots against parts and each other
inames = sorted(items)
for i, a in enumerate(inames):
    A = items[a]
    for n, B in boxes.items():
        if owner.get(a) == n:
            continue
        if A[0] < B[2] and B[0] < A[2] and A[1] < B[3] and B[1] < A[3]:
            if not (a.startswith("slot") or a.startswith("text 'TIE'")) or n != "J2":   # tie slots sit inside J2 on purpose
                problems.append(f"overlap: {a} / {n}")
    for b in inames[i + 1:]:
        B = items[b]
        if A[0] < B[2] and B[0] < A[2] and A[1] < B[3] and B[1] < A[3]:
            problems.append(f"overlap: {a} / {b}")
    if a.startswith("slot"):
        # a slot is a stadium: its centre line, inset by half its width at each end
        r = min(A[2] - A[0], A[3] - A[1]) / 2
        if A[3] - A[1] >= A[2] - A[0]:
            x1 = x2 = (A[0] + A[2]) / 2
            y1, y2 = A[1] + r, A[3] - r
        else:
            y1 = y2 = (A[1] + A[3]) / 2
            x1, x2 = A[0] + r, A[2] - r
        for (n, pad), (px, py) in padpos.items():
            nx, ny = min(max(px, x1), x2), min(max(py, y1), y2)
            if math.dist((px, py), (nx, ny)) - r - padrad[(n, pad)] < 0.5:   # 0.5 mm copper to slot edge
                problems.append(f"{a} too close to {n} pad {pad}")
for p in problems:
    print(p)
print("no overlaps" if not problems else f"{len(problems)} issue(s)")

# routability: crossings between different nets' ratsnest lines (GND goes to the bottom pour, so it is left out)
segs = []
for sig in board.find("signals"):
    if sig.get("name") == "GND":
        continue
    pts = [padpos[(c.get("element"), c.get("pad"))] for c in sig.findall("contactref")
           if (c.get("element"), c.get("pad")) in padpos]
    done, rest = pts[:1], pts[1:]
    while rest:
        a, b = min(((p, q) for p in done for q in rest), key=lambda pq: math.dist(*pq))
        segs.append((sig.get("name"), a, b))
        done.append(b)
        rest.remove(b)


def _o(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


crossings = sum(1 for i in range(len(segs)) for j in range(i + 1, len(segs))
                if segs[i][0] != segs[j][0]
                and _o(segs[j][1], segs[j][2], segs[i][1]) * _o(segs[j][1], segs[j][2], segs[i][2]) < 0
                and _o(segs[i][1], segs[i][2], segs[j][1]) * _o(segs[i][1], segs[i][2], segs[j][2]) < 0)
print(f"routability: {crossings} ratsnest crossings, {sum(math.dist(a, b) for _, a, b in segs):.0f} mm of connections (GND excluded)")

img.save(OUT)
print(OUT, img.size)
