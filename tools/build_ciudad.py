"""Genera js/plano-data.js: calles y plazas reales de OpenStreetMap en una ventana
cuadrada alrededor de Plaza Moreno (la ciudad "a sangre", sin recortar el casco).
Uso: python3 tools/build_ciudad.py raw.json js/plano-data.js [abiertos.json]
raw.json = respuesta de Overpass con way[highway][name], leisure=park (out geom).
abiertos.json (opcional) = áreas abiertas: leisure, landuse verde, natural=water/wood, zoo."""
import json, math, sys
raw = json.load(open(sys.argv[1]))["elements"]
LAT0, LON0 = -34.9214, -57.9545          # Plaza Moreno
KX = math.cos(math.radians(LAT0)) * 111320; KY = 110574
P = lambda g: ((g["lon"] - LON0) * KX, -(g["lat"] - LAT0) * KY)
H = 4000                                   # media ventana, en metros
BOX = (-H, -H, H, H)

def clip(a, b):                            # Liang-Barsky contra la ventana
    x0, y0, x1, y1 = BOX; t0, t1 = 0.0, 1.0; dx, dy = b[0]-a[0], b[1]-a[1]
    for p, q in ((-dx, a[0]-x0), (dx, x1-a[0]), (-dy, a[1]-y0), (dy, y1-a[1])):
        if p == 0:
            if q < 0: return None
            continue
        t = q / p
        if p < 0: t0 = max(t0, t)
        else: t1 = min(t1, t)
        if t0 > t1: return None
    return (a[0]+t0*dx, a[1]+t0*dy), (a[0]+t1*dx, a[1]+t1*dy)

def area(r):
    return abs(sum(r[i][0]*r[(i+1) % len(r)][1] - r[(i+1) % len(r)][0]*r[i][1] for i in range(len(r)))) / 2
MIN_OPEN = 3000      # m²: canchas, juegos y canteros más chicos no se dibujan (ruido)

def rdp(pts, eps):
    if len(pts) < 3: return pts
    a, b = pts[0], pts[-1]; dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1e-9
    i, dm = 0, -1
    for k in range(1, len(pts)-1):
        d = abs(dy*pts[k][0] - dx*pts[k][1] + b[0]*a[1] - b[1]*a[0]) / L
        if d > dm: i, dm = k, d
    return rdp(pts[:i+1], eps)[:-1] + rdp(pts[i:], eps) if dm > eps else [a, b]
def rdp_ring(r, eps):
    if len(r) > 3 and math.hypot(r[0][0]-r[-1][0], r[0][1]-r[-1][1]) < .01: r = r[:-1]
    if len(r) < 4: return r
    k = max(range(len(r)), key=lambda i: math.hypot(r[i][0]-r[0][0], r[i][1]-r[0][1]))
    out = rdp(r[:k+1], eps)[:-1] + rdp(r[k:] + [r[0]], eps)[:-1]
    return out if len(out) >= 3 else r
R = lambda p: [round(p[0]), round(p[1])]

SKIP = {"footway", "path", "steps", "cycleway", "service", "track", "pedestrian", "proposed", "construction", "raceway", "bus_stop"}
streets = []
for e in raw:
    t = e.get("tags", {})
    if e["type"] != "way" or "highway" not in t or t["highway"] in SKIP: continue
    name = t.get("name", "")
    k = "dg" if name.startswith("Diagonal") else ("av" if t["highway"] in ("primary", "secondary", "trunk", "motorway") or name.startswith(("Avenida", "Boulevard")) else "st")
    pts = [P(g) for g in e["geometry"]]
    run = []
    for a, b in zip(pts, pts[1:]):
        c = clip(a, b)
        if not c:
            if len(run) > 1: streets.append((k, run))
            run = []; continue
        if run and math.hypot(run[-1][0]-c[0][0], run[-1][1]-c[0][1]) < .01: run.append(c[1])
        else:
            if len(run) > 1: streets.append((k, run))
            run = [c[0], c[1]]
    if len(run) > 1: streets.append((k, run))

parks = []
for e in raw:
    t = e.get("tags", {})
    if t.get("leisure") != "park": continue
    rings = [[P(g) for g in e["geometry"]]] if e["type"] == "way" else [[P(g) for g in m["geometry"]] for m in e.get("members", []) if m.get("role") == "outer" and m.get("geometry")]
    for r in rings:
        if len(r) < 3 or not any(abs(x) < H and abs(y) < H for x, y in r): continue
        parks.append({"m": 1 if t.get("name") == "Plaza Mariano Moreno" else 0, "p": [R(p) for p in rdp_ring(r, 2)]})

opens = []
if len(sys.argv) > 3:
    for e in json.load(open(sys.argv[3]))["elements"]:
        rings = [[P(g) for g in e["geometry"]]] if e["type"] == "way" else [[P(g) for g in m["geometry"]] for m in e.get("members", []) if m.get("role") == "outer" and m.get("geometry")]
        for r in rings:
            if len(r) < 3 or not any(abs(x) < H and abs(y) < H for x, y in r): continue
            if math.hypot(r[0][0]-r[-1][0], r[0][1]-r[-1][1]) > 1: continue   # solo anillos cerrados
            if area(r) < MIN_OPEN: continue
            opens.append([R(p) for p in rdp_ring(r, 3)])

def length(run):
    return sum(math.hypot(b[0]-a[0], b[1]-a[1]) for a, b in zip(run, run[1:]))
# Las diagonales vienen en tramos de una cuadra. Se agrupan los tramos que se tocan
# y se descartan los grupos cortos: son los cortes de esquina de las plazas chicas (ruido).
dg_runs = [i for i, (k, run) in enumerate(streets) if k == "dg"]
parent = {i: i for i in dg_runs}
def find(i):
    while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
    return i
ends = {}
for i in dg_runs:
    for p in (streets[i][1][0], streets[i][1][-1]):
        ends.setdefault((round(p[0] / 3), round(p[1] / 3)), []).append(i)
for ids in ends.values():
    for j in ids[1:]: parent[find(j)] = find(ids[0])
group_len = {}
for i in dg_runs: group_len[find(i)] = group_len.get(find(i), 0) + length(streets[i][1])
short_dg = {i for i in dg_runs if group_len[find(i)] < 250}
def keep(i):
    k, run = streets[i]
    return length(run) >= 4 and i not in short_dg

data = {"source": "© OpenStreetMap contributors (ODbL)", "box": list(BOX),
        "streets": [{"k": k, "p": [R(p) for p in rdp(run, 2)]} for i, (k, run) in enumerate(streets) if keep(i)],
        "parks": parks, "open": opens}
open(sys.argv[2], "w").write("/* Generado con tools/build_ciudad.py desde OpenStreetMap (© OpenStreetMap contributors, ODbL).\n   Metros desde Plaza Moreno; y crece hacia el sur. */\nwindow.PLANO = " + json.dumps(data, separators=(",", ":")) + ";\n")
print("calles", len(data["streets"]), "plazas", len(parks), "abiertas", len(opens), "bytes", len(json.dumps(data)))
