#!/usr/bin/env python3
"""Design-rule check for the routed .brd (a quick check here; OSH Park's DRC and Gerber viewer are final).

  python3 hardware/check_board.py [board.brd]

Checks: copper clearance between nets (0.2 mm; fluid level nets 0.5 mm), every net connected,
copper 0.5 mm from the board edge, screw-head keep-outs, tie slots, no vias under the XIAO, and that the bottom GND pour reaches every GND pad
as one piece (isolation 0.3 mm; 0.5 mm from the fluid level nets).
"""
import math
import sys
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image, ImageDraw

BRD = sys.argv[1] if len(sys.argv) > 1 else "hardware/FogMachineController.brd"
CLEAR, TOUCH_CLEAR, EDGE = 0.2, 0.5, 0.5
ISOLATE, TOUCH_ISOLATE = 0.3, 0.5
TOUCH = {"LEVEL_IN", "LEVEL_IO", "REFERENCE_IN", "REFERENCE_IO"}
TOL = 0.005


def rot_of(attr):
    r = (attr or "R0").lstrip("M").lstrip("S")
    return float(r[1:] or 0) if r.startswith("R") else 0.0


def xf(x, y, ex, ey, ang):
    a = math.radians(ang)
    return ex + x * math.cos(a) - y * math.sin(a), ey + x * math.sin(a) + y * math.cos(a)


def arc_points(x1, y1, x2, y2, curve, n=24):
    a = math.radians(curve)
    ch = math.dist((x1, y1), (x2, y2))
    r = ch / 2 / math.sin(a / 2)
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    h = math.sqrt(max(r * r - (ch / 2) ** 2, 0)) * (1 if curve > 0 else -1)
    cx, cy = mx - h * (y2 - y1) / ch, my + h * (x2 - x1) / ch
    a0 = math.atan2(y1 - cy, x1 - cx)
    return [(cx + abs(r) * math.cos(a0 + a * i / n), cy + abs(r) * math.sin(a0 + a * i / n)) for i in range(n + 1)]


def seg_pt(p, a, b):
    ax, ay = a
    dx, dy = b[0] - ax, b[1] - ay
    L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L))
    return math.dist(p, (ax + t * dx, ay + t * dy))


def seg_seg(a, b, c, d):
    def ccw(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if ccw(a, b, c) * ccw(a, b, d) < 0 and ccw(c, d, a) * ccw(c, d, b) < 0:
        return 0.0
    return min(seg_pt(a, c, d), seg_pt(b, c, d), seg_pt(c, a, b), seg_pt(d, a, b))


root = ET.parse(BRD).getroot()
board = root.find("drawing/board")
pkgs = {p.get("name"): p for lib in board.iter("library") for p in lib.iter("package")}
plain = board.find("plain")
outline = [w for w in plain.findall("wire") if w.get("layer") == "20"]
edge = []
for w in outline:
    x1, y1, x2, y2 = (float(w.get(k)) for k in ("x1", "y1", "x2", "y2"))
    edge += (arc_points(x1, y1, x2, y2, float(w.get("curve"))) if w.get("curve") else [(x1, y1), (x2, y2)])[:-1]
edge_segs = list(zip(edge, edge[1:] + edge[:1]))

rules = {q.get("name"): q.get("value") for q in board.iter("param")}


def length(v, default):
    v = rules.get(v, default)
    for unit, k in (("mil", 0.0254), ("mm", 1.0), ("inch", 25.4), ("mic", 0.001)):
        if v.endswith(unit):
            return float(v[:-len(unit)]) * k
    return float(v)


def via_dia(v):
    """Via diameter; "auto" (no diameter) follows the restring rules, as in Fusion and EAGLE."""
    d = float(v.get("drill"))
    ring = min(max(float(rules.get("rvViaOuter", "0.25")) * d, length("rlMinViaOuter", "8mil")), length("rlMaxViaOuter", "20mil"))
    return max(float(v.get("diameter") or 0), d + 2 * ring)


net_of = {}
for sig in board.find("signals"):
    for c in sig.findall("contactref"):
        net_of[(c.get("element"), c.get("pad"))] = sig.get("name")

# copper objects: (net, layers, kind, geometry, radius); square pads are checked as their circumscribed... no: as squares
objs = []
padinfo = {}
for e in board.find("elements"):
    ex, ey, ang = float(e.get("x")), float(e.get("y")), rot_of(e.get("rot"))
    for g in pkgs[e.get("package")]:
        if g.tag == "pad":
            x, y = xf(float(g.get("x")), float(g.get("y")), ex, ey, ang)
            dia = float(g.get("diameter"))
            key = (e.get("name"), g.get("name"))
            sq = g.get("shape") == "square"
            padinfo[key] = (x, y, dia, float(g.get("drill")), sq)
            objs.append((net_of.get(key), ("1", "16"), "pad", ((x, y), (x, y)), dia / 2, sq, "%s.%s" % key))
for sig in board.find("signals"):
    n = sig.get("name")
    for w in sig.findall("wire"):
        a = (float(w.get("x1")), float(w.get("y1")))
        b = (float(w.get("x2")), float(w.get("y2")))
        objs.append((n, (w.get("layer"),), "wire", (a, b), float(w.get("width")) / 2, False, n))
    for v in sig.findall("via"):
        p = (float(v.get("x")), float(v.get("y")))
        objs.append((n, ("1", "16"), "via", (p, p), via_dia(v) / 2, False, n))


def dist(A, B):
    """Edge-to-edge distance between two copper objects (squares checked on their real outline)."""
    (a1, a2), ra, sqa = A[3], A[4], A[5]
    (b1, b2), rb, sqb = B[3], B[4], B[5]
    if sqa or sqb:
        S, O = (A, B) if sqa else (B, A)
        cx, cy = S[3][0]
        h = S[4]
        (o1, o2), ro = O[3], O[4]
        best = 1e9
        n = max(2, int(math.dist(o1, o2) / 0.02))
        for i in range(n + 1):
            px = o1[0] + (o2[0] - o1[0]) * i / n
            py = o1[1] + (o2[1] - o1[1]) * i / n
            dx, dy = max(abs(px - cx) - h, 0), max(abs(py - cy) - h, 0)
            best = min(best, math.hypot(dx, dy) - ro)
        return best
    return seg_seg(a1, a2, b1, b2) - ra - rb


problems = []
for i in range(len(objs)):
    A = objs[i]
    for j in range(i + 1, len(objs)):
        B = objs[j]
        if A[0] is not None and A[0] == B[0]:
            continue
        if not set(A[1]) & set(B[1]):
            continue
        if A[2] == "pad" and B[2] == "pad":
            continue        # pad-to-pad spacing is fixed by the footprints
        need = TOUCH_CLEAR if (A[0] in TOUCH or B[0] in TOUCH) else CLEAR
        if (A[0] in TOUCH and B[0] in TOUCH) and A[0][:3] == B[0][:3]:
            need = CLEAR
        dd = dist(A, B)
        if dd < need - TOL:
            problems.append(f"clearance {dd:.3f} mm < {need} mm: {A[2]} {A[6]} / {B[2]} {B[6]}"
                            f" near ({A[3][0][0]:.2f}, {A[3][0][1]:.2f})")

# edge, keep-outs
U1 = board.find("elements").find("element[@name='U1']")
ux, uy = float(U1.get("x")), float(U1.get("y"))
module = (ux - 8.9, uy - 10.4, ux + 8.9, uy + 10.5)
holes = [(float(h.get("x")), float(h.get("y")), float(h.get("drill"))) for h in plain.findall("hole")]
for o in objs:
    if o[2] == "pad":
        continue
    (a, b), r = o[3], o[4]
    de = min(seg_seg(a, b, p, q) for p, q in edge_segs) - r
    if de < EDGE - TOL:
        problems.append(f"edge clearance {de:.2f} mm: {o[2]} {o[6]} near ({a[0]:.1f}, {a[1]:.1f})")
    for hx, hy, dr in holes:
        need = 2.5 if dr >= 2.4 else dr / 2 + 0.5
        if seg_pt((hx, hy), a, b) - r < need - TOL:
            problems.append(f"hole keep-out: {o[2]} {o[6]} near hole ({hx}, {hy})")
    if o[2] == "via" and module[0] < a[0] < module[2] and module[1] < a[1] < module[3]:
        problems.append(f"via under the XIAO: {o[6]} at ({a[0]:.2f}, {a[1]:.2f})")

# milled tie slots: layer-46 loops, 1.5 mm wide stadiums
mill = [w for w in plain.findall("wire") if w.get("layer") == "46"]
for k in range(0, len(mill), 4):
    xs = [float(w.get(q)) for w in mill[k:k + 4] for q in ("x1", "x2")]
    ys = [float(w.get(q)) for w in mill[k:k + 4] for q in ("y1", "y2")]
    cx = (min(xs) + max(xs)) / 2
    s1, s2 = (cx, min(ys)), (cx, max(ys))
    for o in objs:
        (a, b), r = o[3], o[4]
        if seg_seg(a, b, s1, s2) - r - 0.75 < EDGE - TOL:
            problems.append(f"tie slot clearance: {o[2]} {o[6]} near ({cx:.1f}, {min(ys):.1f})")

# connectivity per net (pads, wires, vias that touch on a shared layer)
for sig in board.find("signals"):
    n = sig.get("name")
    if n == "GND":
        continue
    mine = [o for o in objs if o[0] == n]
    pads_ = [o for o in mine if o[2] == "pad"]
    if len(pads_) < 2:
        continue
    parent = list(range(len(mine)))

    def f(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for i in range(len(mine)):
        for j in range(i + 1, len(mine)):
            if set(mine[i][1]) & set(mine[j][1]):
                ends_i = mine[i][3]
                ends_j = mine[j][3]
                touch = min(math.dist(p, q) for p in ends_i for q in ends_j) < 0.01 or dist(mine[i], mine[j]) < -0.05
                if touch:
                    parent[f(i)] = f(j)
    groups = {f(i) for i, o in enumerate(mine) if o[2] == "pad"}
    if len(groups) > 1:
        problems.append(f"not connected: {n} ({len(groups)} pieces)")

# bottom GND pour, rasterised at 0.05 mm
R = 20
minx, maxx = min(p[0] for p in edge), max(p[0] for p in edge)
miny, maxy = min(p[1] for p in edge), max(p[1] for p in edge)
Wpx, Hpx = int((maxx - minx) * R) + 1, int((maxy - miny) * R) + 1


def Q(x, y):
    return ((x - minx) * R, (maxy - y) * R)


pour = [p for p in board.find("signals").find("signal[@name='GND']").find("polygon")]
poly = []
vs = [(float(v.get("x")), float(v.get("y")), v.get("curve")) for v in pour]
for i, (x, y, c) in enumerate(vs):
    nx, ny, _ = vs[(i + 1) % len(vs)]
    poly += (arc_points(x, y, nx, ny, float(c)) if c else [(x, y), (nx, ny)])[:-1]
img = Image.new("L", (Wpx, Hpx), 0)
dr = ImageDraw.Draw(img)
dr.polygon([Q(*p) for p in poly], fill=255)


def blot(a, b, rad):
    rr = rad * R
    dr.line([Q(*a), Q(*b)], fill=0, width=max(1, int(round(2 * rr))))
    for p in (a, b):
        cx, cy = Q(*p)
        dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=0)


for o in objs:
    if o[0] == "GND" or "16" not in o[1]:
        continue
    iso = TOUCH_ISOLATE if o[0] in TOUCH else ISOLATE
    (a, b), r = o[3], o[4]
    if o[5]:
        cx, cy = Q(*a)
        h = (r + iso) * R
        dr.rectangle([cx - h, cy - h, cx + h, cy + h], fill=0)
    else:
        blot(a, b, r + iso)
for hx, hy, d_ in holes:
    blot((hx, hy), (hx, hy), d_ / 2 + ISOLATE)
for k in range(0, len(mill), 4):
    xs = [float(w.get(q)) for w in mill[k:k + 4] for q in ("x1", "x2")]
    ys = [float(w.get(q)) for w in mill[k:k + 4] for q in ("y1", "y2")]
    cx = (min(xs) + max(xs)) / 2
    blot((cx, min(ys)), (cx, max(ys)), 0.75 + ISOLATE)
# GND pads are part of the pour
for key, (x, y, dia, drl, sq) in padinfo.items():
    if net_of.get(key) == "GND":
        blot((x, y), (x, y), dia / 2)
        cx, cy = Q(x, y)
        rr = dia / 2 * R
        dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=255)
a = np.array(img) > 0
# label connected regions (4-neighbour) with a simple flood fill per GND pad
lab = np.zeros(a.shape, dtype=np.int32)
cur = 0
gnd_regions = {}
for key, (x, y, dia, drl, sq) in padinfo.items():
    if net_of.get(key) != "GND":
        continue
    cx, cy = (int(v) for v in Q(x, y))
    cx, cy = int(cx + dia / 2 * R * 0.7), cy      # a point on the pad ring, off the drill
    if not a[cy, cx]:
        problems.append(f"GND pad {key[0]}.{key[1]} not in the pour")
        continue
    if lab[cy, cx] == 0:
        cur += 1
        stack = [(cy, cx)]
        lab[cy, cx] = cur
        while stack:
            yy, xx = stack.pop()
            for ny, nx in ((yy + 1, xx), (yy - 1, xx), (yy, xx + 1), (yy, xx - 1)):
                if 0 <= ny < a.shape[0] and 0 <= nx < a.shape[1] and a[ny, nx] and lab[ny, nx] == 0:
                    lab[ny, nx] = cur
                    stack.append((ny, nx))
    gnd_regions.setdefault(lab[cy, cx], []).append("%s.%s" % key)
if len(gnd_regions) > 1:
    for k, v in gnd_regions.items():
        problems.append(f"GND pour island {k}: {', '.join(v)}")
for p in problems:
    print(p)
bot = sum(math.dist(*o[3]) for o in objs if o[2] == "wire" and o[1] == ("16",))
top = sum(math.dist(*o[3]) for o in objs if o[2] == "wire" and o[1] == ("1",))
nv = sum(1 for o in objs if o[2] == "via")
print(f"traces: {top:.0f} mm top, {bot:.0f} mm bottom, {nv} vias; GND pour covers {100 * a.mean():.0f}% of the board area")
if len(sys.argv) > 2:      # bottom view, mirrored as seen from below: pour, bottom traces, vias, pads, holes
    BG, SUB, POUR, TRACE, PADC, HOLEC = "#2b2b2b", "#1b4f2e", "#c98a3a", "#4f8fe8", "#d9a441", "#111111"
    M = 6 * R
    out = Image.new("RGB", (Wpx + 2 * M, Hpx + 2 * M + 3 * R), BG)
    od = ImageDraw.Draw(out)

    def B(x, y):            # mirror left-right
        return ((maxx - x) * R + M, (maxy - y) * R + M)
    od.polygon([B(*p) for p in edge], fill=SUB, outline="#cccccc")
    layer = Image.fromarray(np.where(a, 255, 0).astype(np.uint8))
    out.paste(Image.new("RGB", layer.size, POUR), (M, M), layer.transpose(Image.FLIP_LEFT_RIGHT))
    for o in objs:
        if o[2] == "wire" and o[1] == ("16",):
            (p1, p2), r = o[3], o[4]
            od.line([B(*p1), B(*p2)], fill=TRACE, width=max(1, int(round(2 * r * R))))
            for q_ in (p1, p2):
                cx, cy = B(*q_)
                od.ellipse([cx - r * R, cy - r * R, cx + r * R, cy + r * R], fill=TRACE)
    for o in objs:
        if o[2] in ("pad", "via"):
            (cx, cy), r = B(*o[3][0]), o[4] * R
            col = "#c9c9c9" if o[2] == "via" else PADC
            if o[5]:
                od.rectangle([cx - r, cy - r, cx + r, cy + r], fill=col)
            else:
                od.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
    for key, (x, y, dia, drl, sq) in padinfo.items():
        cx, cy = B(x, y)
        od.ellipse([cx - drl / 2 * R, cy - drl / 2 * R, cx + drl / 2 * R, cy + drl / 2 * R], fill=HOLEC)
    for o in objs:
        if o[2] == "via":
            cx, cy = B(*o[3][0])
            od.ellipse([cx - 0.175 * R, cy - 0.175 * R, cx + 0.175 * R, cy + 0.175 * R], fill=HOLEC)
    for hx, hy, d_ in holes:
        cx, cy = B(hx, hy)
        od.ellipse([cx - d_ / 2 * R, cy - d_ / 2 * R, cx + d_ / 2 * R, cy + d_ / 2 * R], fill=HOLEC)
    for k in range(0, len(mill), 4):
        xs = [float(w.get(q)) for w in mill[k:k + 4] for q in ("x1", "x2")]
        ys = [float(w.get(q)) for w in mill[k:k + 4] for q in ("y1", "y2")]
        cx = (min(xs) + max(xs)) / 2
        p1, p2 = B(cx, min(ys)), B(cx, max(ys))
        od.line([p1, p2], fill=HOLEC, width=int(1.5 * R))
        for q_ in (p1, p2):
            od.ellipse([q_[0] - 0.75 * R, q_[1] - 0.75 * R, q_[0] + 0.75 * R, q_[1] + 0.75 * R], fill=HOLEC)
    try:
        from PIL import ImageFont
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", int(1.2 * R))
    except OSError:
        f = None
    od.text((8, out.size[1] - 8), "bottom view, mirrored (as seen from below)  ·  copper = GND pour, blue = bottom traces, grey = vias",
            fill="#dddddd", font=f, anchor="ls")
    out.save(sys.argv[2])
print(f"{len(problems)} problem(s); GND pour pieces holding GND pads: {len(gnd_regions)}")
