"""Fetch real-world drivable street loops for all 6 GT Pakistan cities using
OpenStreetMap data via the public OSRM routing API (ODbL) + real elevation
from Open-Meteo Elevation API (Copernicus/SRTM DEM).

Outputs: tools/osm_routes.json
"""
import json
import math
import os
import time
import urllib.parse
import urllib.request

OUT_PATH = os.path.join(os.path.dirname(__file__), "osm_routes.json")
UA = "GrandTrunk97-OSM-TrackBuilder/1.0 (https://github.com/MoNav26/nfs-ii-pakistan)"

# Verified real-world (lat, lon) landmark waypoints forming tight closed driving loops
# sized for exciting 2-lap arcade races (~4.6–7.4 km real road distance).
ROUTES = {
    "karachi": {
        "name": "Clifton Seafront",
        "target_km": 5.8,
        "waypoints": [
            (24.8128, 67.0245),  # Clifton Seaview / Marine Promenade
            (24.8235, 67.0320),  # Teen Talwar / Shahrah-e-Iran
            (24.8165, 67.0372),  # Clifton Block 4 / Boat Basin edge
            (24.8082, 67.0308),  # Bilawal Chowrangi
            (24.8128, 67.0245),  # Return to start
        ],
    },
    "lahore": {
        "name": "Mall Road & Old City",
        "target_km": 6.2,
        "waypoints": [
            (31.5655, 74.3120),  # Lahore Museum / Mall Road
            (31.5592, 74.3258),  # Chairing Cross / Assembly Hall
            (31.5522, 74.3315),  # Mall / Davis Rd bend
            (31.5542, 74.3182),  # Empress Rd / Regal return
            (31.5655, 74.3120),  # Return to start
        ],
    },
    "islamabad": {
        "name": "Blue Area & Margalla Road",
        "target_km": 6.8,
        "waypoints": [
            (33.7265, 73.0468),  # Faisal Mosque / E-8 approach
            (33.7322, 73.0638),  # Margalla Road foothills
            (33.7250, 73.0732),  # Blue Area / Jinnah Ave
            (33.7192, 73.0585),  # 7th Ave / F-7 return
            (33.7265, 73.0468),  # Return to start
        ],
    },
    "peshawar": {
        "name": "Khyber Bazaar to Bala Hisar",
        "target_km": 4.6,
        "waypoints": [
            (34.0110, 71.5685),  # Bala Hisar Fort / GT Road
            (34.0085, 71.5578),  # Saddar / Khyber Rd west
            (34.0042, 71.5625),  # Mall Rd south edge
            (34.0068, 71.5720),  # Hashtnagri return
            (34.0110, 71.5685),  # Return to start
        ],
    },
    "quetta": {
        "name": "Hanna Lake & Bolan Approach",
        "target_km": 7.2,
        "waypoints": [
            (30.2008, 67.0205),  # Zarghoon Road center
            (30.2130, 67.0322),  # Cantt north sweep
            (30.2082, 67.0418),  # Quarry / Eastern foothill bend
            (30.1975, 67.0305),  # Zarghoon south return
            (30.2008, 67.0205),  # Return to start
        ],
    },
    "murree": {
        "name": "Mall Road Hill Climb",
        "target_km": 5.4,
        "waypoints": [
            (33.9070, 73.3943),  # Murree GPO / Mall Road
            (33.9125, 73.4005),  # Kashmir Point climb
            (33.9135, 73.3935),  # Upper Ridge return
            (33.9062, 73.3885),  # Cart Road western switchback
            (33.9070, 73.3943),  # Return to start
        ],
    },
}


def http_json(url, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def haversine_m(lat1, lon1, lat2, lon2):
    R = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def resample_polyline(pts, step_m=24.0):
    """Resample (lat, lon) polyline to evenly spaced points."""
    cum = [0.0]
    for i in range(1, len(pts)):
        cum.append(cum[-1] + haversine_m(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]))
    total = cum[-1]
    n = max(40, int(round(total / step_m)))
    out = []
    j = 0
    for k in range(n):
        target = (total * k) / n
        while j + 1 < len(cum) and cum[j + 1] < target:
            j += 1
        d0, d1 = cum[j], cum[min(j + 1, len(cum) - 1)]
        t = 0.0 if d1 == d0 else (target - d0) / (d1 - d0)
        p0, p1 = pts[j], pts[min(j + 1, len(pts) - 1)]
        out.append((p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t))
    return out, total


def fetch_elevations(pts):
    """Fetch real elevation (metres) with polite retry & Open-Elevation fallback."""
    elevs = []
    for i in range(0, len(pts), 85):
        chunk = pts[i : i + 85]
        lats = ",".join(f"{p[0]:.5f}" for p in chunk)
        lons = ",".join(f"{p[1]:.5f}" for p in chunk)
        vals = None
        for attempt in range(4):
            try:
                url = f"https://api.open-meteo.com/v1/elevation?latitude={lats}&longitude={lons}"
                data = http_json(url, timeout=25)
                vals = data.get("elevation", [])
                if len(vals) == len(chunk):
                    break
            except Exception as e:
                wait = 2.5 * (attempt + 1)
                print(f"    (elevation retry {attempt+1} in {wait:.1f}s: {e})", flush=True)
                time.sleep(wait)
        if not vals or len(vals) != len(chunk):
            # Fallback to Open-Elevation POST
            payload = json.dumps({"locations": [{"latitude": p[0], "longitude": p[1]} for p in chunk]}).encode("utf-8")
            req = urllib.request.Request(
                "https://api.open-elevation.com/api/v1/lookup",
                data=payload,
                headers={"User-Agent": UA, "Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            vals = [r["elevation"] for r in data.get("results", [])]
        if len(vals) != len(chunk):
            raise RuntimeError(f"Elevation count mismatch: {len(vals)} != {len(chunk)}")
        elevs.extend(float(v) for v in vals)
        time.sleep(1.5)
    return elevs


def main():
    results = {}
    for cid, spec in ROUTES.items():
        coord_str = ";".join(f"{lon:.6f},{lat:.6f}" for lat, lon in spec["waypoints"])
        url = f"https://router.project-osrm.org/route/v1/driving/{coord_str}?overview=full&geometries=geojson"
        print(f"Fetching {cid} ({spec['name']})...", flush=True)
        data = http_json(url, timeout=30)
        if data.get("code") != "Ok" or not data.get("routes"):
            raise RuntimeError(f"OSRM failed for {cid}: {data.get('code')}")
        route = data["routes"][0]
        raw_coords = [(c[1], c[0]) for c in route["geometry"]["coordinates"]]
        dist_m = float(route["distance"])
        pts, poly_m = resample_polyline(raw_coords, step_m=28.0)
        # Fetch elevation at ~85m intervals to stay super polite & fast, then interpolate
        coarse_step = max(1, len(pts) // 80)
        coarse_pts = pts[::coarse_step]
        coarse_ele = fetch_elevations(coarse_pts)
        eles = []
        for idx in range(len(pts)):
            ci = idx / coarse_step
            i0 = int(ci)
            i1 = min(i0 + 1, len(coarse_ele) - 1)
            t = ci - i0
            eles.append(coarse_ele[i0] * (1 - t) + coarse_ele[i1] * t)

        results[cid] = {
            "name": spec["name"],
            "source": "OpenStreetMap (OSRM) + Open-Meteo Elevation (SRTM/Copernicus)",
            "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
            "target_km": spec["target_km"],
            "raw_distance_km": round(dist_m / 1000.0, 2),
            "poly_distance_km": round(poly_m / 1000.0, 2),
            "ele_min_m": round(min(eles), 1),
            "ele_max_m": round(max(eles), 1),
            "ele_gain_m": round(sum(max(0.0, eles[i] - eles[i - 1]) for i in range(1, len(eles))), 1),
            "points": [[round(pts[i][0], 6), round(pts[i][1], 6), round(eles[i], 2)] for i in range(len(pts))],
        }
        print(
            f"  OK {cid}: {results[cid]['raw_distance_km']:.2f} km | {len(pts)} pts | "
            f"ele {results[cid]['ele_min_m']}..{results[cid]['ele_max_m']}m (gain {results[cid]['ele_gain_m']}m)",
            flush=True,
        )
        time.sleep(1.8)

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(f"Saved {OUT_PATH}")


if __name__ == "__main__":
    main()
