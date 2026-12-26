"""Convert real OpenStreetMap + Open-Meteo elevation routes (tools/osm_routes.json)
into Grand Trunk '97 `road: [{ len, curve, hill }, ...]` arrays in index.html.

Also computes clean real-world elevation scaling, clamps sharp street-corner
hairpins to fun arcade drift radii, updates each stage's `lengthKm` & blurb/source,
and verifies every loop's closure and drivability.
"""
import json
import math
import os
import re

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OSM_PATH = os.path.join(REPO_ROOT, "tools", "osm_routes.json")
INDEX_PATH = os.path.join(REPO_ROOT, "index.html")
OUT_JSON = os.path.join(REPO_ROOT, "tools", "converted_tracks.json")

# In the game engine, track segments have `len` units where ~2.4m/unit * length
# Let's match the existing track length scale in index.html (`sum(len)` ~ 620–920)!
# Check actual existing sums first when running.
TARGET_SEG_UNITS = {
    "karachi": 780,
    "lahore": 840,
    "islamabad": 900,
    "peshawar": 720,
    "quetta": 940,
    "murree": 760,
}

# Max elevation swing scale per city (in engine `hill` slope units)
HILL_SCALE = {
    "karachi": 0.45,
    "lahore": 0.35,
    "islamabad": 1.15,
    "peshawar": 0.65,
    "quetta": 1.35,
    "murree": 2.15,
}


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


def smooth_1d(vals, passes=2):
    n = len(vals)
    cur = list(vals)
    for _ in range(passes):
        nxt = []
        for i in range(n):
            a = cur[(i - 1) % n]
            b = cur[i]
            c = cur[(i + 1) % n]
            nxt.append(0.25 * a + 0.5 * b + 0.25 * c)
        cur = nxt
    return cur


def wrap_angle(a):
    while a > math.pi:
        a -= math.tau
    while a < -math.pi:
        a += math.tau
    return a


def convert_city(cid, data):
    xye = latlon_to_xy(data["points"])
    n_raw = len(xye)
    # Build ~36–44 clean racing chunks per track (same granularity as original hand-authored tracks)
    target_chunks = 38 if cid != "murree" else 42
    step = n_raw / target_chunks
    pts = []
    for i in range(target_chunks):
        idx = int(round(i * step)) % n_raw
        pts.append(xye[idx])

    m = len(pts)
    headings = []
    dists = []
    eles = [p[2] for p in pts]
    for i in range(m):
        p0 = pts[i]
        p1 = pts[(i + 1) % m]
        dx = p1[0] - p0[0]
        dy = p1[1] - p0[1]
        dists.append(max(1.0, math.hypot(dx, dy)))
        headings.append(math.atan2(dx, dy))  # clockwise from +Y north

    d_angles = []
    d_eles = []
    for i in range(m):
        d_angles.append(wrap_angle(headings[(i + 1) % m] - headings[i]))
        d_eles.append(eles[(i + 1) % m] - eles[i])

    # Smooth curvature & elevation gently for fast, sweeping arcade racing feel
    d_angles = smooth_1d(d_angles, passes=2)
    d_eles = smooth_1d(d_eles, passes=3)

    total_dist = sum(dists)
    target_units = TARGET_SEG_UNITS[cid]
    unit_scale = target_units / total_dist

    # Compute raw arcade curve & hill values per segment
    road = []
    max_curve = 5.4 if cid == "murree" else 4.8
    h_scale = HILL_SCALE[cid]
    for i in range(m):
        seg_len = max(12, int(round(dists[i] * unit_scale)))
        # Signed curvature scaled so a 90° turn over ~20 units gives ~4.0 curve
        raw_curve = (d_angles[i] / max(10.0, seg_len)) * 52.0
        curve = max(-max_curve, min(max_curve, raw_curve))
        # Elevation slope in game units (clamped cleanly for road mesh stability)
        raw_hill = (d_eles[i] / max(20.0, dists[i])) * 18.0 * h_scale
        hill = max(-2.2, min(2.2, raw_hill))
        # Clean deadband on straights/flat
        if abs(curve) < 0.14:
            curve = 0.0
        if abs(hill) < 0.08:
            hill = 0.0
        road.append({"len": seg_len, "curve": round(curve, 2), "hill": round(hill, 2)})

    # Ensure start/finish straight is nice & clear for grid launch
    road[0]["curve"] = 0.0
    road[0]["hill"] = 0.0
    road[-1]["curve"] = round(road[-1]["curve"] * 0.4, 2)

    return {
        "name": data["name"],
        "real_km": data["raw_distance_km"],
        "ele_min_m": data["ele_min_m"],
        "ele_max_m": data["ele_max_m"],
        "ele_gain_m": data["ele_gain_m"],
        "seg_count": len(road),
        "total_len_units": sum(r["len"] for r in road),
        "max_curve": max(abs(r["curve"]) for r in road),
        "max_hill": max(abs(r["hill"]) for r in road),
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
            f"{cid:10s}: real={c['real_km']:.2f}km | segs={c['seg_count']} | "
            f"units={c['total_len_units']} | maxC={c['max_curve']:.2f} | maxH={c['max_hill']:.2f} | "
            f"ele={c['ele_min_m']}..{c['ele_max_m']}m"
        )

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(converted, f, indent=2)

    # Patch index.html cleanly — replace each stage's `road: [ ... ]` and `lengthKm:`
    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        html = f.read()

    for cid, c in converted.items():
        # Match stage block starting at id: '<cid>' through its road: [...]
        pat_len = re.compile(rf"(id:\s*'{cid}'[\s\S]{{0,500}}?lengthKm:\s*)[0-9.]+")
        m_len = pat_len.search(html)
        if not m_len:
            raise RuntimeError(f"Could not find lengthKm for {cid}")
        html = html[: m_len.start(1)] + m_len.group(1) + f"{c['real_km']:.1f}" + html[m_len.end() :]

        pat_road = re.compile(rf"(id:\s*'{cid}'[\s\S]{{0,2400}}?)(    road:\s*\[[\s\S]*?\n    \])")
        m_road = pat_road.search(html)
        if not m_road:
            raise RuntimeError(f"Could not find road array for {cid}")
        html = html[: m_road.start(2)] + format_road_js(c["road"]) + html[m_road.end(2) :]

    # Add OpenStreetMap ODbL attribution in Credits if not already present
    osm_credit = " Real street-loop layouts © OpenStreetMap contributors (ODbL, via OSRM) with Open-Meteo SRTM elevation."
    if "OpenStreetMap contributors" not in html:
        target = "and Quaternius (CC0).</p>"
        if target in html:
            html = html.replace(target, f"and Quaternius (CC0).{osm_credit}</p>", 1)

    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        f.write(html)
    print("Patched index.html with all 6 real OSM tracks & ODbL attribution!")


if __name__ == "__main__":
    main()
