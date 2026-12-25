"""NFS II: Pakistan — Toyota Hilux 5th Gen N80 (1990) 3D Builder.

Original 1997 street-tribute stylized-realistic sculpted model built on top of
`tools/blender/nfs_style_lib.py` following `assets/models/STYLE_GUIDE.md`.

Proportions: [L, W, H] = [4.78, 1.70, 1.60] m
Signature cues:
  - Authentic single-cab pickup with a REAL OPEN rear cargo bed!
  - Ribbed matte-black bedliner floor, raised painted side walls & rail caps,
    inner rear wheel-arch tubs, front bed headboard & low matte rollbar hoop
  - Crisp closed rear tailgate with center chrome latch handle & vertical tail lamps
  - Square-jawed N80 front nose with wide horizontal chrome/black grille,
    rectangular glass headlamps & amber bumper turn signals
  - Bold front & rear fender flares, mudflaps, gleaming chrome rear step bumper
  - Raised pickup stance with rugged stamped steel wheels & QTA-90 plates
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Any, Dict, List

_THIS_DIR = Path(__file__).resolve().parent
if str(_THIS_DIR) not in sys.path:
    sys.path.insert(0, str(_THIS_DIR))

import nfs_style_lib as lib  # noqa: E402


# Front cab loft stops at the rear bulkhead (`z = -0.32`) so the rear cargo bay
# is built as a genuine open pickup truck bed — NEVER enclosed as an SUV cabin!
SPEC: Dict[str, Any] = {
    "id": "hilux",
    "name": "Toyota Hilux N80 1990",
    "dims": [4.78, 1.70, 1.60],
    "plate_text": "QTA-90",
    "plate_city": "QTA",
    "plate_style": "white",
    # Iconic desert pearl white N80 pickup (recolored dynamically by Garage swatches)
    "paint_color": (0.91, 0.90, 0.87),
    "paint_metallic": 0.24,
    "paint_roughness": 0.22,
    # Authentic N80 wheelbase (~2.85 m) & raised rugged pickup wheels
    "wheel_z_front": 1.46,
    "wheel_z_rear": -1.39,
    "wheel_track_half": 0.742,
    "wheel_r": 0.355,
    "wheel_w": 0.205,
    "wheel_style": "steel",
    "rim_finish": "steel",
    "arch_clearance": 0.056,
    "arch_flare": 0.026,
    "subsurf_level": 1,
    "bumper_style": "matte",
    "body_style": "pickup",
    # 9 lofted stations for the square-jawed front cab + hood (`z = -0.32 .. +2.27`)
    "stations": [
        # Upright cab rear bulkhead base (open bed begins right behind z = -0.32!)
        {
            "z": -0.32, "y_bot": 0.310, "y_belt": 1.005, "y_top": 1.015,
            "w_bot": 0.725, "w_mid": 0.785, "w_belt": 0.778, "w_top": 0.725,
            "crown": 0.014, "crease": 0.62, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Rear cab roof header
        {
            "z": -0.22, "y_bot": 0.305, "y_belt": 1.005, "y_top": 1.568,
            "w_bot": 0.735, "w_mid": 0.794, "w_belt": 0.786, "w_top": 0.695,
            "crown": 0.022, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Cab door mid
        {
            "z": 0.24, "y_bot": 0.300, "y_belt": 1.000, "y_top": 1.578,
            "w_bot": 0.738, "w_mid": 0.798, "w_belt": 0.788, "w_top": 0.698,
            "crown": 0.022, "crease": 0.52, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Front roof header
        {
            "z": 0.68, "y_bot": 0.300, "y_belt": 0.992, "y_top": 1.562,
            "w_bot": 0.736, "w_mid": 0.796, "w_belt": 0.784, "w_top": 0.680,
            "crown": 0.020, "crease": 0.54, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Windshield cowl base
        {
            "z": 1.08, "y_bot": 0.305, "y_belt": 0.985, "y_top": 0.998,
            "w_bot": 0.734, "w_mid": 0.792, "w_belt": 0.780, "w_top": 0.728,
            "crown": 0.018, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Front axle fender crest
        {
            "z": 1.46, "y_bot": 0.310, "y_belt": 0.955, "y_top": 0.988,
            "w_bot": 0.730, "w_mid": 0.788, "w_belt": 0.775, "w_top": 0.715,
            "crown": 0.018, "crease": 0.56, "rocker_lift": 0.032,
        },
        # Flat N80 hood mid
        {
            "z": 1.88, "y_bot": 0.320, "y_belt": 0.930, "y_top": 0.962,
            "w_bot": 0.722, "w_mid": 0.780, "w_belt": 0.768, "w_top": 0.702,
            "crown": 0.016, "crease": 0.58, "rocker_lift": 0.032,
        },
        # Square-jawed brow shoulder
        {
            "z": 2.18, "y_bot": 0.335, "y_belt": 0.905, "y_top": 0.932,
            "w_bot": 0.710, "w_mid": 0.768, "w_belt": 0.756, "w_top": 0.690,
            "crown": 0.014, "crease": 0.62, "rocker_lift": 0.032,
        },
        # Vertical N80 grille & headlamp nose face
        {
            "z": 2.27, "y_bot": 0.355, "y_belt": 0.875, "y_top": 0.900,
            "w_bot": 0.698, "w_mid": 0.758, "w_belt": 0.746, "w_top": 0.680,
            "crown": 0.012, "crease": 0.64, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.060,
        "b_width": 0.056,
        "c_width": 0.120,
        "d_width": 0.0,
        "b_z": -0.22,          # Merge B-pillar into rear cab corner for authentic single-cab glass!
        "b_blackout": False,
        "glass_inset": 0.014,
        "roof_crown": 0.022,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.255,
        "headlight_h": 0.125,
        "headlight_x": 0.505,
        "headlight_y": 0.725,
        "headlight_sweep": 0.004,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.665,
        "grille_h": 0.165,
        "grille_y": 0.725,
        "grille_slats": 2,
        "bumper_y": 0.455,
        "bumper_h": 0.155,
        "bumper_depth": 0.115,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.445,
        "emblem_chrome": True,
    },
    # Rear fascia built separately against the true rear tailgate plane (`z = -2.26`)!
    "rear": {
        "taillight_style": "vertical",
        "taillight_w": 0.215,
        "taillight_h": 0.180,
        "taillight_x": 0.725,
        "taillight_y": 0.720,
        "light_bar": False,
        "chmsl": False,
        "bumper_y": 0.425,
        "bumper_h": 0.145,
        "bumper_depth": 0.125,
        "exhaust_count": 1,
        "exhaust_x": 0.520,
        "exhaust_r": 0.030,
        "plate_y": 0.425,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.80,
        "mirror_y": 1.075,
        "door_handles": True,
        "handle_zs": [0.18],  # Single-cab 2-door pickup
        "fuel_flap": False,   # Handled cleanly on the open bed wall
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "front_left",
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,  # Built cleanly for both front cab & rear bed arches!
        "mudflaps": True,
        "rub_strips": False,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _build_hilux_open_bed_and_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Build the authentic open Hilux cargo bed, arch cutouts, tailgate, flares, rollbar & chrome trim."""
    import bmesh

    body_bm = bmesh.new()
    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    amber_bm = bmesh.new()

    z_bed_f = -0.355    # crisp 3.5 cm real-truck gap behind cab bulkhead (-0.32)
    z_bed_r = -2.260    # tailgate outer plane
    y_bed_bot = 0.340   # bed lower skirt height
    y_bed_top = 0.995   # bed rail top matches cab beltline (1.005)!
    y_floor = 0.560     # inner dark bedliner cargo floor height
    w_outer = 0.788     # bed outer half-width (matches cab w_mid 0.785–0.798)
    w_inner = 0.708     # inner bedliner wall (8 cm wall thickness)
    wz_r = float(SPEC["wheel_z_rear"])
    wheel_r = float(SPEC["wheel_r"])
    arch_r = wheel_r + float(SPEC["arch_clearance"])

    # 1) Dark chassis ladder-frame rails + cab rear lower seal wall (prevents gaps under bed/cab)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * 0.36, 0.335, -1.24), (0.085, 0.115, 1.96), bevel=0.008)
    lib._add_beveled_box_bm(body_bm, (0.0, 0.66, -0.315), (1.46, 0.68, 0.055), bevel=0.008)
    # Bed underbody floor slab
    lib._add_beveled_box_bm(trim_bm, (0.0, y_floor - 0.035, (z_bed_f + z_bed_r) * 0.5), (w_inner * 2.02, 0.070, z_bed_f - z_bed_r - 0.02), bevel=0.004)
    # Dark ribbed bedliner floor planks running front -> rear inside the open cargo box
    for i in range(9):
        rx = -0.60 + i * 0.15
        lib._add_beveled_box_bm(trim_bm, (rx, y_floor + 0.008, (z_bed_f + z_bed_r) * 0.5), (0.042, 0.016, z_bed_f - z_bed_r - 0.12), bevel=0.002)

    # 2) Front cargo headboard wall + inner dark bedliner face
    lib._add_beveled_box_bm(body_bm, (0.0, (y_bed_bot + y_bed_top) * 0.5, z_bed_f - 0.025), (w_outer * 1.98, y_bed_top - y_bed_bot, 0.050), bevel=0.010)
    lib._add_beveled_box_bm(trim_bm, (0.0, (y_floor + y_bed_top) * 0.5, z_bed_f - 0.055), (w_inner * 2.00, y_bed_top - y_floor - 0.02, 0.020), bevel=0.003)

    # 3) Left & right sculpted open bed side walls WITH semicircular rear wheel-arch cutouts!
    # Build outer painted skin using a 2-segment vertical profile with clean arch lifts over z = wz_r
    z_samples = [-2.26, -2.02, -1.84, -1.78, -1.68, -1.55, -1.39, -1.23, -1.10, -1.00, -0.94, -0.66, -0.355]
    for sx in (-1.0, 1.0):
        outer_bot_row = []
        outer_mid_row = []
        outer_top_row = []
        inner_top_row = []
        inner_bot_row = []
        for zs in z_samples:
            dz = abs(zs - wz_r)
            if dz < arch_r:
                arch_h = math.sqrt(max(0.0, arch_r * arch_r - dz * dz))
                yb = max(y_bed_bot, min(y_bed_top - 0.18, wheel_r + arch_h))
            else:
                yb = y_bed_bot
            ym = min(y_bed_top - 0.08, yb + (y_bed_top - yb) * 0.55)
            # Subtle crown/tumblehome bulge on classic N80 bed flanks
            v_ob = body_bm.verts.new(lib._v(sx * (w_outer - 0.025), yb, zs))
            v_om = body_bm.verts.new(lib._v(sx * (w_outer + 0.010), ym, zs))
            v_ot = body_bm.verts.new(lib._v(sx * (w_outer - 0.008), y_bed_top, zs))
            v_it = body_bm.verts.new(lib._v(sx * w_inner, y_bed_top, zs))
            v_ib = body_bm.verts.new(lib._v(sx * w_inner, y_floor, zs))
            outer_bot_row.append(v_ob)
            outer_mid_row.append(v_om)
            outer_top_row.append(v_ot)
            inner_top_row.append(v_it)
            inner_bot_row.append(v_ib)

        for k in range(len(z_samples) - 1):
            quads = [
                (outer_bot_row[k], outer_bot_row[k + 1], outer_mid_row[k + 1], outer_mid_row[k]),
                (outer_mid_row[k], outer_mid_row[k + 1], outer_top_row[k + 1], outer_top_row[k]),
                (outer_top_row[k], outer_top_row[k + 1], inner_top_row[k + 1], inner_top_row[k]),
                (inner_top_row[k], inner_top_row[k + 1], inner_bot_row[k + 1], inner_bot_row[k]),
            ]
            for q in quads:
                pts = q if sx > 0 else (q[0], q[3], q[2], q[1])
                try:
                    f = body_bm.faces.new(pts)
                    f.smooth = False
                except ValueError:
                    pass

        # Cap front & rear vertical end edges of the hollow bed side wall
        for end_i, rev in ((0, True), (-1, False)):
            poly = [outer_bot_row[end_i], outer_mid_row[end_i], outer_top_row[end_i], inner_top_row[end_i], inner_bot_row[end_i]]
            if rev ^ (sx < 0):
                poly.reverse()
            try:
                body_bm.faces.new(poly)
            except ValueError:
                pass

        # Matte-black bed rail protector cap + classic inner tie-down hooks + rear wheel-arch tub!
        lib._add_beveled_box_bm(trim_bm, (sx * (w_outer + w_inner) * 0.5, y_bed_top + 0.012, (z_bed_f + z_bed_r) * 0.5), (0.092, 0.022, z_bed_f - z_bed_r), bevel=0.004)
        # Inner dark bedliner side panel for unmistakable open-truck depth
        lib._add_beveled_box_bm(trim_bm, (sx * (w_inner - 0.006), (y_floor + y_bed_top) * 0.5, (z_bed_f + z_bed_r) * 0.5), (0.014, y_bed_top - y_floor - 0.03, z_bed_f - z_bed_r - 0.08), bevel=0.002)
        # Inner cargo-bed wheel-arch tub bulging over each rear tire
        lib._add_beveled_box_bm(trim_bm, (sx * (w_inner - 0.115), y_floor + 0.115, wz_r), (0.215, 0.230, 0.72), bevel=0.038, bevel_segments=2)
        # 3 small tie-down rope hooks along upper outer bed flange (iconic PK/JDM pickup touch!)
        for hz in (-0.68, -1.32, -1.96):
            lib._add_beveled_box_bm(trim_bm, (sx * (w_outer + 0.016), y_bed_top - 0.055, hz), (0.016, 0.022, 0.048), bevel=0.003)

    # 4) Crisp closed rear tailgate (outer painted skin, inner dark bedliner, chrome center handle)
    lib._add_beveled_box_bm(body_bm, (0.0, (y_floor + y_bed_top) * 0.5 - 0.02, z_bed_r + 0.028), (w_inner * 2.02, y_bed_top - y_floor + 0.04, 0.056), bevel=0.010)
    # Tailgate lower body skirt connecting cleanly down to bumper level
    lib._add_beveled_box_bm(body_bm, (0.0, (y_bed_bot + y_floor) * 0.5, z_bed_r + 0.028), (w_outer * 1.92, y_floor - y_bed_bot, 0.048), bevel=0.006)
    # Inner matte bedliner tailgate face
    lib._add_beveled_box_bm(trim_bm, (0.0, (y_floor + y_bed_top) * 0.5, z_bed_r + 0.060), (w_inner * 1.96, y_bed_top - y_floor - 0.02, 0.018), bevel=0.003)
    # Horizontal embossed character groove & chrome center latch handle on outer tailgate
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.900, z_bed_r - 0.002), (0.195, 0.052, 0.014), bevel=0.003)
    lib._add_beveled_box_bm(chrome_bm, (0.0, 0.900, z_bed_r - 0.008), (0.145, 0.028, 0.016), bevel=0.003)

    # 5) Flush painted fuel filler flap on left bed side (ahead of rear arch)
    lib._add_beveled_box_bm(trim_bm, (w_outer + 0.008, 0.78, -0.78), (0.008, 0.112, 0.122), bevel=0.002)
    lib._add_beveled_box_bm(body_bm, (w_outer + 0.011, 0.78, -0.78), (0.006, 0.100, 0.110), bevel=0.002)

    # 6) Subtle low matte-black headache bar / sport rollbar anchored onto bed rail caps (below roof 1.60m!)
    rail_x = (w_outer + w_inner) * 0.5
    for sx in (-1.0, 1.0):
        lib._add_strut_bm(trim_bm, (sx * rail_x, y_bed_top + 0.015, z_bed_f - 0.09), (sx * 0.62, 1.505, z_bed_f - 0.14), 0.042, 0.042, bevel=0.006)
        lib._add_strut_bm(trim_bm, (sx * 0.62, 1.505, z_bed_f - 0.14), (sx * rail_x, y_bed_top + 0.015, z_bed_f - 0.72), 0.036, 0.036, bevel=0.005)
    lib._add_strut_bm(trim_bm, (-0.62, 1.505, z_bed_f - 0.14), (0.62, 1.505, z_bed_f - 0.14), 0.042, 0.042, bevel=0.006)

    # 7) Bolted matte-black fender flares for BOTH front cab & rear bed arches
    for wz, wx_base in ((float(SPEC["wheel_z_front"]), 0.798), (wz_r, w_outer + 0.010)):
        for sx in (-1.0, 1.0):
            wx = sx * (wx_base + 0.024)
            for k in range(8):
                a0 = math.pi * (k / 8.0)
                a1 = math.pi * ((k + 1) / 8.0)
                p0 = (wx, wheel_r + math.sin(a0) * (arch_r + 0.016), wz + math.cos(a0) * (arch_r + 0.016))
                p1 = (wx, wheel_r + math.sin(a1) * (arch_r + 0.016), wz + math.cos(a1) * (arch_r + 0.016))
                lib._add_strut_bm(trim_bm, p0, p1, 0.056, 0.044, bevel=0.006)

    # 8) Wide N80 single-piece chrome grille surround & front amber bumper turn signals
    z_f = float(SPEC["stations"][-1]["z"]) + 0.012
    fcfg = SPEC["front"]
    gw, gh, gy = float(fcfg["grille_w"]), float(fcfg["grille_h"]), float(fcfg["grille_y"])
    for sy in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (0.0, gy + sy * gh * 0.50, z_f + 0.016), (gw + 0.032, 0.016, 0.018), bevel=0.002)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (sx * (gw * 0.50 + 0.012), gy, z_f + 0.016), (0.018, gh + 0.016, 0.018), bevel=0.002)
        # Signature N80 amber turn-signal lamps recessed into the front bumper
        lib._add_beveled_box_bm(amber_bm, (sx * 0.52, float(fcfg["bumper_y"]) - 0.004, z_f + float(fcfg["bumper_depth"]) * 0.88), (0.140, 0.052, 0.022), bevel=0.004)
    # Gleaming chrome upper trim blade along front matte bumper
    lib._add_beveled_box_bm(chrome_bm, (0.0, float(fcfg["bumper_y"]) + 0.078, z_f + float(fcfg["bumper_depth"]) * 0.80), (1.52, 0.022, 0.022), bevel=0.004)
    # Black rubber center step pad on the gleaming chrome rear step bumper
    lib._add_beveled_box_bm(trim_bm, (0.0, float(SPEC["rear"]["bumper_y"]) + 0.076, z_bed_r - 0.088), (0.86, 0.016, 0.095), bevel=0.003)

    return {
        "body_objs": [lib._finish_bmesh_object(body_bm, "Hilux_Open_Bed_Body", mats["Body_Paint"], sharp_angle_deg=36.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Hilux_Bed_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Hilux_Sig_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "amber_objs": [lib._finish_bmesh_object(amber_bm, "Hilux_Bumper_Turns", mats["Amber_Signal"], sharp_angle_deg=42.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    if not lib._HAS_BPY:
        raise RuntimeError("build_hilux.py must be run inside Blender (`blender --background --python ...`).")

    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    # 1) Sculpted square-jawed front cab + hood (`z = -0.32..+2.27`)
    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)

    # 2) Build rear fascia strictly at the tailgate plane (`z = -2.26`) with CHROME step bumper!
    rear_spec = dict(SPEC)
    rear_spec["bumper_style"] = "chrome"
    rear_spec["stations"] = [
        {"z": -2.26, "y_bot": 0.34, "y_belt": 0.99, "y_top": 0.99, "w_bot": 0.72, "w_mid": 0.785, "w_belt": 0.778, "w_top": 0.72}
    ]
    rear = lib.build_fascia_rear(rear_spec, mats)

    # 3) Accessories + authentic open pickup bed, arch cutouts, flares, rollbar & N80 trim
    acc = lib.build_accessories(SPEC, mats)
    bed = _build_hilux_open_bed_and_trim(mats)

    body_parts = body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"] + bed["body_objs"]
    lib._join_objects(body_parts, "Body_Paint", sharp_angle_deg=38.0)

    trim_parts = (
        body["trim_objs"]
        + [front["trim"], rear["trim"]]
        + front["trim_objs"]
        + rear["trim_objs"]
        + acc["trim_objs"]
        + bed["trim_objs"]
    )
    lib._join_objects(trim_parts, "Trim_Matte", sharp_angle_deg=38.0)

    chrome_parts = (
        [front["chrome"], rear["chrome"]]
        + front["chrome_objs"]
        + rear["chrome_objs"]
        + acc["chrome_objs"]
        + bed["chrome_objs"]
    )
    lib._join_objects(chrome_parts, "Chrome_Trim", sharp_angle_deg=42.0)

    lib._join_objects([front["amber"], rear["amber"]] + bed["amber_objs"], "Amber_Signals", sharp_angle_deg=42.0)

    wheel_r = float(SPEC["wheel_r"])
    wheel_w = float(SPEC["wheel_w"])
    track_h = float(SPEC["wheel_track_half"])
    wz_f = float(SPEC["wheel_z_front"])
    wz_r = float(SPEC["wheel_z_rear"])
    w_style = str(SPEC["wheel_style"])

    cal_objs = []
    for wname, wpos in (
        ("Wheel_FL", (track_h, wheel_r, wz_f)),
        ("Wheel_FR", (-track_h, wheel_r, wz_f)),
        ("Wheel_RL", (track_h, wheel_r, wz_r)),
        ("Wheel_RR", (-track_h, wheel_r, wz_r)),
    ):
        _, cal = lib.build_wheel(wname, wpos, wheel_r, wheel_w, w_style, mats)
        cal_objs.append(cal)
    lib._join_objects(cal_objs, "Brakes_Static", sharp_angle_deg=40.0)

    if out_glb is None:
        out_glb = str(Path(__file__).resolve().parents[2] / "assets" / "models" / f"{car_id}.glb")
    return lib.finalize_and_export(car_id, dims, out_glb, preview_dir=preview_dir)


if __name__ == "__main__":
    build()
