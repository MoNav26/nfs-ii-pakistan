"""Convert real OpenStreetMap + Open-Meteo elevation routes (tools/osm_routes.json)
into faithful 1:1 Grand Trunk '97 tracks in index.html.

Key fixes vs v31:
  - Preserves 96–136 real road segments per city (instead of 38 coarse blobs)
    so real 90° corners, roundabouts, S-bends, and Murree hairpins stay crisp.
  - Uses routePoints()'s EXACT heading integration constant (0.0026 over 900 steps)
    so the 3D road turns match the real city street layout instead of squishing into ovals.
  - Embeds `gpsMap: [[x, y], ...]` on each stage (exact real OSM loop rotated so
    start/finish heads straight UP) so Stage Select & HUD minimap are 100% 1:1 with OSM.
"""
import json
import math
import os
import re

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OSM_PATH = os.path.join(REPO_ROOT, "tools", "osm_routes.json")
INDEX_PATH = os.path.join(REPO_ROOT, "index.html")
OUT_JSON = os.path.join(REPO_ROOT, "tools", "converted_tracks.json")

TARGET_SEG_UNITS = {
    "karachi": 780,
    "lahore": 840,
    "islamabad": 900,
    "peshawar": 720,
    "quetta": 940,
    "murree": 760,
}

HILL_SCALE = {
    "karachi": 0.45,
    "lahore": 0.35,
    "islamabad": 1.15,
    "peshawar": 0.65,
    "quetta": 1.35,
    "murree": 2.15,
}

# Exact constant from index.html routePoints(): heading += curve * 0.0026 over STEPS = 900
ROUTE_STEPS = 900
ROUTE_K = 0.0026


def latlon_to_xy(points):
    lat0 = sum(p[0] for p in points) / len(points)
    lon0 = sum(p[1] for p in points) / len(points)
    cos_lat = math.cos(math.radians(lat0))
    out = []
    for lat, lon, ele in points:
        x = (lon - lon0) * 111320.0 * cos_lat
        y = (lat - lat0) * 110540.0
        out.append((x, y, ele))
    return out


def wrap_angle(a):
    while a > math.pi:
        a -= math.tau
    while a < -math.pi:
        a += math.tau
    return a


def smooth_1d(vals, passes=1):
    n = len(vals)
    cur = list(vals)
    for _ in range(passes):
        nxt = []
        for i in range(n):
            nxt.append(0.25 * cur[(i - 1) % n] + 0.5 * cur[i] + 0.25 * cur[(i + 1) % n])
        cur = nxt
    return cur


def make_gps_map(xye, n_pts=140):
    """Build exact normalized real-world [x, y] loop rotated so start/finish points UP
    (screen coords: +x right, +y down, matching routePoints() in index.html)."""
    raw_n = len(xye)
    pts = []
    for i in range(n_pts):
        idx = int(round((i / n_pts) * raw_n)) % raw_n
        pts.append([xye[idx][0], -xye[idx][1]])  # flip Y so north is up on canvas
    # Close cleanly
    pts.append([pts[0][0], pts[0][1]])
    # Rotate so initial start/finish tangent points strictly UP (-PI/2 in canvas coords)
    dx = pts[min(4, len(pts) - 1)][0] - pts[0][0]
    dy = pts[min(4, len(pts) - 1)][1] - pts[0][1]
    tangent = math.atan2(dy, dx)
    rot = -math.pi / 2.0 - tangent
    c, s = math.cos(rot), math.sin(rot)
    rpts = []
    for x, y in pts:
        xr = x * c - y * s
        yr = x * s + y * c
        rpts.append([xr, yr])
    # Normalize to fit [-100, +100] preserving true aspect ratio
    xs = [p[0] for p in rpts]
    ys = [p[1] for p in rpts]
    cx, cy = (min(xs) + max(xs)) * 0.5, (min(ys) + max(ys)) * 0.5
    span = max(max(xs) - min(xs), max(ys) - min(ys), 1.0)
    sc = 200.0 / span
    return [[round((p[0] - cx) * sc, 2), round((p[1] - cy) * sc, 2)] for p in rpts]


def convert_city(cid, data):
    xye = latlon_to_xy(data["points"])
    n_raw = len(xye)
    # Keep ~100–130 real turning segments (enough to preserve real 90° corners & roundabouts!)
    target_chunks = 128 if cid == "murree" else 108
    step = n_raw / target_chunks
    pts = [xye[int(round(i * step)) % n_raw] for i in range(target_chunks)]

    m = len(pts)
    dists = []
    headings = []
    eles = [p[2] for p in pts]
    for i in range(m):
        p0 = pts[i]
        p1 = pts[(i + 1) % m]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dists.append(max(1.0, math.hypot(dx, dy)))
        # Canvas screen heading matches right-handed turn direction when North=-Y
        headings.append(math.atan2(dx, dy))

    d_angles = []
    d_eles = []
    for i in range(m):
        d_angles.append(wrap_angle(headings[(i + 1) % m] - headings[i]))
        d_eles.append(eles[(i + 1) % m] - eles[i])

    # Single gentle pass preserves crisp 90° city corners while removing single-node GPS jitter
    d_angles = smooth_1d(d_angles, passes=1)
    d_eles = smooth_1d(d_eles, passes=2)

    total_dist = sum(dists)
    target_units = TARGET_SEG_UNITS[cid]
    unit_scale = target_units / total_dist

    road = []
    max_curve = 7.6 if cid == "murree" else 6.8
    h_scale = HILL_SCALE[cid]
    for i in range(m):
        seg_len = max(4, int(round(dists[i] * unit_scale)))
        # Exact fraction of routePoints() 900 steps occupied by this segment:
        n_steps = (dists[i] / total_dist) * ROUTE_STEPS
        # EXACT curve so heading += curve * 0.0026 integrates to the REAL turn angle d_angles[i]!
        raw_curve = d_angles[i] / max(0.005, n_steps * ROUTE_K)
        curve = max(-max_curve, min(max_curve, raw_curve))
        raw_hill = (d_eles[i] / max(15.0, dists[i])) * 18.0 * h_scale
        hill = max(-2.2, min(2.2, raw_hill))
        if abs(curve) < 0.08:
            curve = 0.0
        if abs(hill) < 0.06:
            hill = 0.0
        road.append({"len": seg_len, "curve": round(curve, 2), "hill": round(hill, 2)})

    # Keep launch straight clear for 1 short segment so cars grid straight
    road[0]["curve"] = 0.0
    road[0]["hill"] = 0.0

    # Verify integrated turn angle sum vs true GPS polygon (2π = 360°)
    total_r = sum(r["len"] for r in road)
    signed_deg = sum(r["curve"] * (r["len"] / total_r) * ROUTE_STEPS * ROUTE_K for r in road) * 180.0 / math.pi
    abs_deg = sum(abs(r["curve"]) * (r["len"] / total_r) * ROUTE_STEPS * ROUTE_K for r in road) * 180.0 / math.pi

    return {
        "name": data["name"],
        "real_km": data["raw_distance_km"],
        "ele_min_m": data["ele_min_m"],
        "ele_max_m": data["ele_max_m"],
        "ele_gain_m": data["ele_gain_m"],
        "seg_count": len(road),
        "total_len_units": total_r,
        "signed_turn_deg": round(signed_deg, 1),
        "abs_turn_deg": round(abs_deg, 1),
        "max_curve": max(abs(r["curve"]) for r in road),
        "max_hill": max(abs(r["hill"]) for r in road),
        "gpsMap": make_gps_map(xye, n_pts=140),
        "road": road,
    }


def format_road_js(road):
    lines = ["    road: ["]
    for i, r in enumerate(road):
        comma = "," if i < len(road) - 1 else ""
        lines.append(f"      {{ len: {r['len']}, curve: {r['curve']}, hill: {r['hill']} }}{comma}")
    lines.append("    ]")
    return "\n".join(lines)


def main():
    with open(OSM_PATH, "r", encoding="utf-8") as f:
        osm = json.load(f)

    converted = {}
    for cid in ("karachi", "lahore", "islamabad", "peshawar", "quetta", "murree"):
        c = convert_city(cid, osm[cid])
        converted[cid] = c
        print(
            f"{cid:10s}: {c['real_km']:.2f}km | segs={c['seg_count']:3d} | "
            f"signedTurn={c['signed_turn_deg']:+6.1f}° | absTurn={c['abs_turn_deg']:6.1f}° | "
            f"maxC={c['max_curve']:.2f} | maxH={c['max_hill']:.2f}"
        )

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(converted, f, indent=2)

    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        html = f.read()

    # Replace each stage's `road: [...]` and inject/update `gpsMap: [...]`
    for cid, c in converted.items():
        # Strip any previously injected gpsMap line
        html = re.sub(rf"(id:\s*'{cid}'[\s\S]{{0,1800}}?)(    gpsMap:\s*\[.*?\],\n)", r"\1", html)

        pat_len = re.compile(rf"(id:\s*'{cid}'[\s\S]{{0,500}}?lengthKm:\s*)[0-9.]+")
        m_len = pat_len.search(html)
        if not m_len:
            raise RuntimeError(f"Could not find lengthKm for {cid}")
        html = html[: m_len.start(1)] + m_len.group(1) + f"{c['real_km']:.1f}" + html[m_len.end() :]

        pat_road = re.compile(rf"(id:\s*'{cid}'[\s\S]{{0,2400}}?)(    road:\s*\[[\s\S]*?\n    \])")
        m_road = pat_road.search(html)
        if not m_road:
            raise RuntimeError(f"Could not find road array for {cid}")
        gps_js = "    gpsMap: " + json.dumps(c["gpsMap"], separators=(",", ":")) + ",\n"
        html = html[: m_road.start(2)] + gps_js + format_road_js(c["road"]) + html[m_road.end(2) :]

    # Make routePoints(stage) return exact real GPS minimap when stage.gpsMap exists!
    hook = "if (ROUTE_CACHE.has(stage.id)) return ROUTE_CACHE.get(stage.id);"
    new_hook = (
        "if (ROUTE_CACHE.has(stage.id)) return ROUTE_CACHE.get(stage.id);\n"
        "    if (Array.isArray(stage.gpsMap) && stage.gpsMap.length > 10) {\n"
        "      ROUTE_CACHE.set(stage.id, stage.gpsMap);\n"
        "      return stage.gpsMap;\n"
        "    }"
    )
    if "Array.isArray(stage.gpsMap)" not in html:
        if hook not in html:
            raise RuntimeError("Could not find routePoints hook")
        html = html.replace(hook, new_hook, 1)

    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        f.write(html)
    print("Updated index.html with 1:1 high-res OSM turns and exact gpsMap minimaps!")


if __name__ == "__main__":
    main()
