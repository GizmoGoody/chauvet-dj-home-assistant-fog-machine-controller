#!/usr/bin/env python3
"""Round trip between the EAGLE .brd and the FreeRouting autorouter.

  python3 hardware/freerouting.py export board.dsn    # .brd -> Specctra .dsn
  java -jar freerouting.jar -de board.dsn -do board.ses -mp 100
  python3 hardware/freerouting.py import board.ses    # traces and vias back into the .brd

Routing rules (see pcb-checklist.md):
  - 0.25 mm signal traces, 0.2 mm clearance; +5V and POWER_IN 0.5 mm.
  - Fluid gauge nets (LEVEL_*, REFERENCE_*): 0.25 mm, 0.5 mm clearance to everything,
    and 1.0 mm to the ground pour (EAGLE net class "touch").
  - GND is not routed: every GND pad is a through-hole pad on the bottom pour.
  - No vias under the XIAO (its antenna is the external U.FL one, so no antenna keep-out).
  - Keep-outs: M2 screw heads (2.5 mm radius), cable-tie slots, the copper revision text.
"""
import math
import re
import sys
import xml.etree.ElementTree as ET

BRD = "hardware/FogMachineController.brd"
UM = 1000                      # dsn units per mm (resolution um)
WIDTH, CLEAR = 0.25, 0.2
POWER = {"+5V": 0.5, "POWER_IN": 0.5}
TOUCH = ("LEVEL_IN", "LEVEL_IO", "REFERENCE_IN", "REFERENCE_IO")
TOUCH_CLEAR = 0.5
EDGE = 0.5                     # copper to board edge
VIA_DIA, VIA_DRILL = 0.7, 0.35
SKIP = {"GND"}
VIA_COST, BOTTOM_COST = 30, 10.0   # router costs: bottom traces cost more than top ones


def rot_of(attr):
    r = (attr or "R0").lstrip("M").lstrip("S")
    return float(r[1:] or 0) if r.startswith("R") else 0.0


def xf(x, y, ex, ey, ang):
    a = math.radians(ang)
    return ex + x * math.cos(a) - y * math.sin(a), ey + x * math.sin(a) + y * math.cos(a)


def arc_points(x1, y1, x2, y2, curve, n=12):
    a = math.radians(curve)
    ch = math.dist((x1, y1), (x2, y2))
    r = ch / 2 / math.sin(a / 2)
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    h = math.sqrt(max(r * r - (ch / 2) ** 2, 0)) * (1 if curve > 0 else -1)
    cx, cy = mx - h * (y2 - y1) / ch, my + h * (x2 - x1) / ch
    a0 = math.atan2(y1 - cy, x1 - cx)
    return [(cx + abs(r) * math.cos(a0 + a * i / n), cy + abs(r) * math.sin(a0 + a * i / n)) for i in range(n + 1)]


def load():
    tree = ET.parse(BRD)
    board = tree.getroot().find("drawing/board")
    pkgs = {p.get("name"): p for lib in board.iter("library") for p in lib.iter("package")}
    return tree, board, pkgs


def pads(board, pkgs):
    """(element, pad) -> (x, y, diameter, drill, square)"""
    out = {}
    for e in board.find("elements"):
        ex, ey, ang = float(e.get("x")), float(e.get("y")), rot_of(e.get("rot"))
        for g in pkgs[e.get("package")]:
            if g.tag == "pad":
                x, y = xf(float(g.get("x")), float(g.get("y")), ex, ey, ang)
                out[(e.get("name"), g.get("name"))] = (x, y, float(g.get("diameter")), float(g.get("drill")),
                                                      g.get("shape") == "square")
    return out


def u(v):
    return int(round(v * UM))


def q(s):
    return s


def keepouts(board):
    """[(kind, layer or None, polygon points)] in mm; kind keepout | via_keepout."""
    ko = []
    plain = board.find("plain")
    for h in plain.findall("hole"):
        x, y, dr = float(h.get("x")), float(h.get("y")), float(h.get("drill"))
        r = 2.5 if dr >= 2.4 else dr / 2 + 0.5
        ko.append(("keepout", None, [(x + r * math.cos(t / 16 * 2 * math.pi), y + r * math.sin(t / 16 * 2 * math.pi)) for t in range(16)]))
    # milled tie slots: each closed layer-46 loop (1.5 mm wide, round ends), as its bounding box
    mill = [w for w in plain.findall("wire") if w.get("layer") == "46"]
    for i in range(0, len(mill), 4):
        xs = [float(w.get(k)) for w in mill[i:i + 4] for k in ("x1", "x2")]
        ys = [float(w.get(k)) for w in mill[i:i + 4] for k in ("y1", "y2")]
        g = EDGE - CLEAR      # router adds its own clearance: copper ends EDGE mm from the slot
        x0, x1, y0, y1 = min(xs) - g, max(xs) + g, min(ys) - 0.75 - g, max(ys) + 0.75 + g
        ko.append(("keepout", None, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))
    for r in plain.findall("rectangle"):
        lay = {"41": "Top", "42": "Bottom", "43": None}.get(r.get("layer"), "x")
        if lay == "x":
            continue
        x0, y0, x1, y1 = (float(r.get(k)) for k in ("x1", "y1", "x2", "y2"))
        kind = "via_keepout" if r.get("layer") == "43" else "keepout"
        ko.append((kind, lay, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]))
    return ko


def export(dsn, links=None):
    """links: GND pad pairs to join with a trace (e.g. a pour island), routed around the locked existing copper."""
    tree, board, pkgs = load()
    pd = pads(board, pkgs)
    outline = [w for w in board.find("plain").findall("wire") if w.get("layer") == "20"]
    edge = []
    for w in outline:
        x1, y1, x2, y2 = (float(w.get(k)) for k in ("x1", "y1", "x2", "y2"))
        pts = arc_points(x1, y1, x2, y2, float(w.get("curve"))) if w.get("curve") else [(x1, y1), (x2, y2)]
        edge += pts[:-1]
    cx = sum(p[0] for p in edge) / len(edge)
    cy = sum(p[1] for p in edge) / len(edge)
    # boundary pulled in so copper keeps EDGE mm from the edge (the router adds its own clearance)
    inset = EDGE - CLEAR
    bnd = []
    for x, y in edge:
        dx, dy = x - cx, y - cy
        # inset along the nearest edge normal: works for this convex, nearly square outline
        nx = -inset if x > cx + 20 else (inset if x < cx - 20 else 0)
        ny = -inset if y > cy + 20 else (inset if y < cy - 20 else 0)
        bnd.append((x + nx, y + ny))
    bnd.append(bnd[0])

    stacks = {}

    def stack(d, sq):
        name = ("Rect_%d" if sq else "Round_%d") % u(d)
        if name not in stacks:
            s = "(shape (rect %s %d %d %d %d))" if sq else "(shape (circle %s %d))"
            stacks[name] = " ".join(s % ((L, -u(d / 2), -u(d / 2), u(d / 2), u(d / 2)) if sq else (L, u(d)))
                                    for L in ("Top", "Bottom"))
        return name

    o = []
    o.append('(pcb FogMachineController\n (parser (string_quote ") (space_in_quoted_tokens on) (host_cad "EAGLE") (host_version "9"))')
    o.append(' (resolution um 1)\n (unit um)')
    o.append(' (structure\n  (layer Top (type signal) (property (index 0)))\n  (layer Bottom (type signal) (property (index 1)))')
    # keep most copper on top so the bottom GND pour stays in one piece
    o.append('  (autoroute_settings (via_costs %d)'
             ' (layer_rule Top (active on) (preferred_direction horizontal)'
             ' (preferred_direction_trace_costs 1.0) (against_preferred_direction_trace_costs 1.3))'
             ' (layer_rule Bottom (active on) (preferred_direction vertical)'
             ' (preferred_direction_trace_costs %.1f) (against_preferred_direction_trace_costs %.1f)))'
             % (VIA_COST, BOTTOM_COST, BOTTOM_COST * 1.5))
    o.append('  (boundary (path pcb 0 %s))' % " ".join("%d %d" % (u(x), u(y)) for x, y in bnd))
    for kind, lay, poly in keepouts(board):
        layers = [lay] if lay else ["signal"]
        for L in layers:
            o.append('  (%s (polygon %s 0 %s))' % (kind, L, " ".join("%d %d" % (u(x), u(y)) for x, y in poly + poly[:1])))
    # no vias under the XIAO module (the XIAO ESP32-S3 uses the external U.FL antenna, so no antenna keep-out)
    u1 = board.find("elements").find("element[@name='U1']")
    ux, uy = float(u1.get("x")), float(u1.get("y"))
    o.append('  (via_keepout (polygon signal 0 %s))' % " ".join("%d %d" % (u(x), u(y)) for x, y in
             [(ux - 8.9, uy - 10.4), (ux + 8.9, uy - 10.4), (ux + 8.9, uy + 10.5), (ux - 8.9, uy + 10.5), (ux - 8.9, uy - 10.4)]))
    o.append('  (via Via[0-1]_%d:%d_um)' % (u(VIA_DIA), u(VIA_DRILL)))
    o.append('  (rule (width %d) (clearance %d) (clearance %d (type smd_smd)))' % (u(WIDTH), u(CLEAR), u(CLEAR)))

    o.append(' )')
    o.append(' (placement')
    for e in board.find("elements"):
        o.append('  (component %s (place %s 0 0 front 0))' % (q("IMG_" + e.get("name")), q(e.get("name"))))
    o.append(' )')
    o.append(' (library')
    for e in board.find("elements"):
        n = e.get("name")
        pins = [(k[1], v) for k, v in pd.items() if k[0] == n]
        o.append('  (image %s' % q("IMG_" + n))
        for pin, (x, y, d, dr, sq) in pins:
            o.append('   (pin %s %s %d %d)' % (stack(d, sq), q(pin), u(x), u(y)))
        o.append('  )')
    for name, shapes in stacks.items():
        o.append('  (padstack %s %s (attach off))' % (name, shapes))
    o.append('  (padstack Via[0-1]_%d:%d_um (shape (circle Top %d)) (shape (circle Bottom %d)) (attach off))'
             % (u(VIA_DIA), u(VIA_DRILL), u(VIA_DIA), u(VIA_DIA)))
    o.append(' )')
    o.append(' (network')
    nets = []
    for s in board.find("signals"):
        nm = s.get("name")
        refs = ['%s-%s' % (c.get("element"), c.get("pad")) for c in s.findall("contactref")]
        if links and nm == "GND":
            refs = sorted({r for pair in links for r in pair})
        elif nm in SKIP or len(refs) < 2:
            continue
        nets.append(nm)
        o.append('  (net %s (pins %s))' % (q(nm), " ".join(q(r) for r in refs)))
    default = [n for n in nets if n not in POWER and n not in TOUCH]
    if links:
        default.append("GND") if "GND" not in default else None
    o.append('  (class default %s (circuit (use_via Via[0-1]_%d:%d_um)) (rule (width %d) (clearance %d)))'
             % (" ".join(q(n) for n in default), u(VIA_DIA), u(VIA_DRILL), u(WIDTH), u(CLEAR)))
    o.append('  (class power %s (circuit (use_via Via[0-1]_%d:%d_um)) (rule (width %d) (clearance %d)))'
             % (" ".join(q(n) for n in POWER), u(VIA_DIA), u(VIA_DRILL), u(0.5), u(CLEAR)))
    o.append('  (class touch %s (circuit (use_via Via[0-1]_%d:%d_um)) (rule (width %d) (clearance %d)))'
             % (" ".join(q(n) for n in TOUCH), u(VIA_DIA), u(VIA_DRILL), u(WIDTH), u(TOUCH_CLEAR)))
    o.append(' )')
    o.append(' (wiring')
    if links:       # existing copper stays exactly where it is
        for s in board.find("signals"):
            for w in s.findall("wire"):
                o.append('  (wire (path %s %d %d %d %d %d) (net %s) (type protect))' % (
                    "Top" if w.get("layer") == "1" else "Bottom", u(float(w.get("width"))),
                    u(float(w.get("x1"))), u(float(w.get("y1"))), u(float(w.get("x2"))), u(float(w.get("y2"))), s.get("name")))
            for v in s.findall("via"):
                o.append('  (via Via[0-1]_%d:%d_um %d %d (net %s) (type protect))' % (
                    u(VIA_DIA), u(VIA_DRILL), u(float(v.get("x"))), u(float(v.get("y"))), s.get("name")))
    o.append(' )\n)')
    open(dsn, "w").write("\n".join(o) + "\n")
    print(f"{dsn}: {len(nets)} nets, {len(stacks)} pad stacks")


def sexp(text):
    toks = re.findall(r'\(|\)|"[^"]*"|[^\s()]+', text)
    stack = [[]]
    for t in toks:
        if t == "(":
            stack.append([])
        elif t == ")":
            x = stack.pop()
            stack[-1].append(x)
        else:
            stack[-1].append(t.strip('"'))
    return stack[0][0]


def find(node, tag):
    return [c for c in node if isinstance(c, list) and c and c[0] == tag]


def import_ses(ses):
    s = sexp(open(ses).read())
    routes = find(s, "routes")[0]
    res = find(routes, "resolution")[0]
    scale = {"um": 1000.0, "mm": 1.0, "mil": 1000 / 25.4, "inch": 1 / 25.4}[res[1]] * float(res[2])
    add = {}
    nw = vi = 0
    for net in find(find(routes, "network_out")[0], "net"):
        lines = add.setdefault(net[1], [])
        for w in find(net, "wire"):
            p = find(w, "path")[0]
            layer = "1" if p[1] == "Top" else "16"
            width = float(p[2]) / scale
            pts = [(float(p[i]) / scale, float(p[i + 1]) / scale) for i in range(3, len(p) - 1, 2)]
            for a, b in zip(pts, pts[1:]):
                lines.append('<wire x1="%.4f" y1="%.4f" x2="%.4f" y2="%.4f" width="%.3f" layer="%s"/>'
                             % (a[0], a[1], b[0], b[1], width, layer))
                nw += 1
        for v in find(net, "via"):
            lines.append('<via x="%.4f" y="%.4f" extent="1-16" drill="%.2f" diameter="%.2f"/>'
                         % (float(v[2]) / scale, float(v[3]) / scale, VIA_DRILL, VIA_DIA))
            vi += 1
    text = open(BRD).read()
    # drop earlier routing (one wire/via per line inside <signals>), then add the new copper per signal
    a, b = text.index("<signals>"), text.index("</signals>")
    sig = re.sub(r'\n<(wire|via) [^>]*/>(?=\n)', "", text[a:b])
    for name, lines in add.items():
        head = '<signal name="%s"' % name
        i = sig.index(head)
        j = sig.index("</signal>", i)
        sig = sig[:j] + "\n".join(lines) + "\n" + sig[j:]
    open(BRD, "w").write(text[:a] + sig + text[b:])
    print(f"{BRD}: {nw} wire segments, {vi} vias")


if __name__ == "__main__":
    if sys.argv[1] == "link":       # link board.dsn Q1-1:D1-A [...]
        export(sys.argv[2], [tuple(a.split(":")) for a in sys.argv[3:]])
    else:
        {"export": export, "import": import_ses}[sys.argv[1]](sys.argv[2])
