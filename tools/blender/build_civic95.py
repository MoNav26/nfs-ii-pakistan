"""NFS II: Pakistan — Blender 4.5 LTS Builder: Honda Civic 5th Gen (EG8, 1995).

Original 1997 street-tribute stylized-realistic sleek 90s aero sedan.
Iconic razor-low curved EG nose (smooth painted upper nose with NO tall upper
grille — wide dark lower bumper mouth instead), slim swept headlamps with crisp
amber wrap corners, smooth low curved greenhouse, wide two-piece red/amber
L-shaped tail lamps, black side moldings, sporty 5-spoke alloys, and chrome exhaust.

Run headlessly:
    blender --background --python tools/blender/build_civic95.py
Exports:
    assets/models/civic95.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Honda Civic 5th gen EG8 sedan (1995) — dims [L, W, H] = [4.40, 1.70, 1.36]
SPEC: Dict[str, Any] = {
    "id": "civic95",
    "name": "Honda Civic EG8 1995",
    "dims": [4.40, 1.70, 1.36],
    "plate_text": "KHI-95",
    "plate_city": "KHI",
    "plate_style": "white",
    # Classic EG8 Paradise Teal-Emerald metallic (Garage recolors Body_Paint dynamically)
    "paint_color": (0.11, 0.37, 0.34),
    "paint_metallic": 0.48,
    "paint_roughness": 0.18,
    # EG8 wheelbase ~2.62 m, sleek low stance
    "wheel_z_front": 1.32,
    "wheel_z_rear": -1.30,
    "wheel_track_half": 0.755,
    "wheel_r": 0.285,
    "wheel_w": 0.180,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.026,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): razor-low curved aero nose
    "stations": [
        # Rear bumper valance
        {
            "z": -2.11, "y_bot": 0.205, "y_belt": 0.790, "y_top": 0.810,
            "w_bot": 0.675, "w_mid": 0.760, "w_belt": 0.730, "w_top": 0.670,
            "crown": 0.015, "crease": 0.36, "rocker_lift": 0.030,
        },
        # Rounded rear deck lip
        {
            "z": -1.91, "y_bot": 0.180, "y_belt": 0.822, "y_top": 0.854,
            "w_bot": 0.715, "w_mid": 0.815, "w_belt": 0.778, "w_top": 0.710,
            "crown": 0.018, "crease": 0.34, "rocker_lift": 0.028,
        },
        # Smooth rounded boot mid
        {
            "z": -1.58, "y_bot": 0.155, "y_belt": 0.835, "y_top": 0.868,
            "w_bot": 0.742, "w_mid": 0.840, "w_belt": 0.796, "w_top": 0.728,
            "crown": 0.018, "crease": 0.32, "rocker_lift": 0.028,
        },
        # Sloping rear backlight base (cabin rear boundary)
        {
            "z": -1.26, "y_bot": 0.148, "y_belt": 0.838, "y_top": 0.856,
            "w_bot": 0.752, "w_mid": 0.850, "w_belt": 0.804, "w_top": 0.735,
            "crown": 0.015, "crease": 0.32, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear roof header (smooth curved EG fast-arc)
        {
            "z": -0.74, "y_bot": 0.142, "y_belt": 0.832, "y_top": 1.318,
            "w_bot": 0.755, "w_mid": 0.856, "w_belt": 0.806, "w_top": 0.620,
            "crown": 0.028, "crease": 0.32, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear door mid
        {
            "z": -0.34, "y_bot": 0.140, "y_belt": 0.818, "y_top": 1.332,
            "w_bot": 0.755, "w_mid": 0.858, "w_belt": 0.808, "w_top": 0.628,
            "crown": 0.028, "crease": 0.32, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / curved roof apex
        {
            "z": 0.06, "y_bot": 0.140, "y_belt": 0.802, "y_top": 1.334,
            "w_bot": 0.755, "w_mid": 0.858, "w_belt": 0.808, "w_top": 0.628,
            "crown": 0.028, "crease": 0.32, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header
        {
            "z": 0.40, "y_bot": 0.142, "y_belt": 0.788, "y_top": 1.316,
            "w_bot": 0.755, "w_mid": 0.854, "w_belt": 0.802, "w_top": 0.614,
            "crown": 0.026, "crease": 0.32, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Low Honda cowl / windshield base (cabin front boundary)
        {
            "z": 0.94, "y_bot": 0.148, "y_belt": 0.768, "y_top": 0.788,
            "w_bot": 0.750, "w_mid": 0.848, "w_belt": 0.796, "w_top": 0.725,
            "crown": 0.018, "crease": 0.34, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front wheel arch / fender crest
        {
            "z": 1.32, "y_bot": 0.152, "y_belt": 0.718, "y_top": 0.742,
            "w_bot": 0.742, "w_mid": 0.840, "w_belt": 0.788, "w_top": 0.708,
            "crown": 0.020, "crease": 0.34, "rocker_lift": 0.028,
        },
        # Long swooping hood slope
        {
            "z": 1.66, "y_bot": 0.162, "y_belt": 0.648, "y_top": 0.674,
            "w_bot": 0.720, "w_mid": 0.815, "w_belt": 0.768, "w_top": 0.678,
            "crown": 0.020, "crease": 0.34, "rocker_lift": 0.028,
        },
        # Curved nose plunge
        {
            "z": 1.94, "y_bot": 0.175, "y_belt": 0.592, "y_top": 0.614,
            "w_bot": 0.688, "w_mid": 0.780, "w_belt": 0.740, "w_top": 0.648,
            "crown": 0.016, "crease": 0.38, "rocker_lift": 0.030,
        },
        # Razor-low EG8 nose tip
        {
            "z": 2.11, "y_bot": 0.198, "y_belt": 0.568, "y_top": 0.585,
            "w_bot": 0.655, "w_mid": 0.742, "w_belt": 0.718, "w_top": 0.625,
            "crown": 0.014, "crease": 0.42, "rocker_lift": 0.030,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.070,
        "c_width": 0.112,
        "d_width": 0.0,
        "b_z": -0.02,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.028,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "slim",
        "headlight_w": 0.285,
        "headlight_h": 0.088,  # sleek slim swept EG glass lamps
        "headlight_x": 0.475,
        "headlight_y": 0.482,
        "headlight_sweep": 0.036,
        "corner_signal": True,
        # Minimal upper slot (covered smoothly by painted EG nose cap in signature trim!)
        "grille_style": "open",
        "grille_w": 0.460,
        "grille_h": 0.026,
        "grille_y": 0.472,
        "grille_slats": 1,
        "bumper_y": 0.312,
        "bumper_h": 0.160,
        "bumper_depth": 0.085,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.312,
        "emblem_chrome": False,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.310,
        "taillight_h": 0.118,
        "taillight_x": 0.515,
        "taillight_y": 0.678,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.335,
        "bumper_h": 0.162,
        "bumper_depth": 0.085,
        "exhaust_count": 1,
        "exhaust_x": -0.440,
        "exhaust_r": 0.030,
        "plate_y": 0.560,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.78,
        "mirror_y": 0.835,
        "door_handles": True,
        "handle_zs": [0.06, -0.62],
        "fuel_flap": True,
        "fuel_z": -1.52,
        "fuel_y": 0.695,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "front_left",  # Classic EG A-pillar manual pull antenna feel
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": False,
        "rub_strips": True,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_civic95_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add iconic EG8 grill-less painted aero nose, wide dark bumper mouth, and L-shaped tail inner panels."""
    import bmesh

    body_bm = bmesh.new()
    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    brake_bm = bmesh.new()
    amber_bm = bmesh.new()

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    z_f = float(raw_st[-1]["z"]) + 0.012
    fcfg = SPEC["front"]
    b_d = float(fcfg["bumper_depth"])
    b_y = float(fcfg["bumper_y"])
    z_fb = z_f + b_d * 0.85

    # 1) Iconic EG8 grill-less smooth painted nose bridge between slim headlamps + crisp Honda H badge
    lib._add_beveled_box_bm(body_bm, (0.0, 0.480, z_f + 0.018), (0.642, 0.090, 0.044), bevel=0.014, bevel_segments=2)
    # Subtle razor air-slot seam right at bumper top line
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.422, z_f + 0.018), (0.580, 0.014, 0.022), bevel=0.002)
    # Clean chrome center emblem above nose seam
    lib._add_beveled_box_bm(chrome_bm, (0.0, 0.520, z_f + 0.020), (0.054, 0.038, 0.012), bevel=0.003)

    # 2) Wide dark EG8 lower bumper mouth with horizontal slats & side aero ducts
    lib._add_beveled_box_bm(trim_bm, (0.0, b_y - 0.038, z_fb - 0.004), (0.980, 0.086, 0.034), bevel=0.006)
    for sy_off in (-0.018, 0.014):
        lib._add_beveled_box_bm(body_bm, (0.0, b_y - 0.038 + sy_off, z_fb + 0.012), (0.955, 0.010, 0.016), bevel=0.002)
    for sx in (-1.0, 1.0):
        # Outer subtle lower intake slots
        lib._add_beveled_box_bm(trim_bm, (sx * 0.575, b_y - 0.036, z_fb - 0.010), (0.145, 0.068, 0.026), bevel=0.005)
        # Side amber fender repeater (classic EG8 detail)
        rep_z = float(SPEC["wheel_z_front"]) - 0.36
        rep_st = lib._sample_station_at_z(raw_st, rep_z)
        lib._add_beveled_box_bm(
            amber_bm,
            (sx * (float(rep_st["w_mid"]) + 0.007), float(rep_st["y_belt"]) - 0.14, rep_z),
            (0.016, 0.026, 0.052),
            bevel=0.004,
        )

    # 3) Signature wide two-piece EG8 trunk-lid L-shaped tail inner panels (flanking rear plate!)
    z_r = float(raw_st[0]["z"]) - 0.012
    rcfg = SPEC["rear"]
    tl_y = float(rcfg["taillight_y"])
    tl_h = float(rcfg["taillight_h"])
    for sx in (-1.0, 1.0):
        # Inner red brake segment extending toward the rear plate recess
        lib._add_beveled_box_bm(brake_bm, (sx * 0.308, tl_y + 0.016, z_r - 0.011), (0.190, tl_h * 0.56, 0.018), bevel=0.004)
        # Lower outer wrap amber bar reinforcing L-shape feel
        lib._add_beveled_box_bm(amber_bm, (sx * 0.555, tl_y - tl_h * 0.34, z_r - 0.013), (0.195, 0.032, 0.018), bevel=0.003)

    return {
        "body_objs": [lib._finish_bmesh_object(body_bm, "Civic95_Nose_Cap", mats["Body_Paint"], sharp_angle_deg=38.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Civic95_Lower_Mouth", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Civic95_Emblem", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "brake_objs": [lib._finish_bmesh_object(brake_bm, "Civic95_Inner_Tails", mats["BrakeLights"], sharp_angle_deg=42.0)],
        "amber_objs": [lib._finish_bmesh_object(amber_bm, "Civic95_Amber_Accents", mats["Amber_Signal"], sharp_angle_deg=42.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = "C:\\scratch\\previews") -> Dict[str, Any]:
    """Build Honda Civic EG8 (1995) and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_civic95_signature_trim(mats)

    lib._join_objects(
        body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"] + sig["body_objs"],
        "Body_Paint",
        sharp_angle_deg=40.0,
    )
    lib._join_objects(
        body["trim_objs"] + [front["trim"], rear["trim"]] + front["trim_objs"] + rear["trim_objs"] + acc["trim_objs"] + sig["trim_objs"],
        "Trim_Matte",
        sharp_angle_deg=38.0,
    )
    lib._join_objects(
        [front["chrome"], rear["chrome"]] + front["chrome_objs"] + rear["chrome_objs"] + acc["chrome_objs"] + sig["chrome_objs"],
        "Chrome_Trim",
        sharp_angle_deg=42.0,
    )
    lib._join_objects(
        [front["amber"], rear["amber"]] + sig["amber_objs"],
        "Amber_Signals",
        sharp_angle_deg=42.0,
    )
    lib._join_objects(
        [rear["brakelights"]] + sig["brake_objs"],
        "BrakeLights",
        sharp_angle_deg=42.0,
    )

    wheel_r = float(SPEC["wheel_r"])
    wheel_w = float(SPEC["wheel_w"])
    track_h = float(SPEC["wheel_track_half"])
    wz_f = float(SPEC["wheel_z_front"])
    wz_r = float(SPEC["wheel_z_rear"])
    cal_objs = []
    for wname, wpos in (
        ("Wheel_FL", (track_h, wheel_r, wz_f)),
        ("Wheel_FR", (-track_h, wheel_r, wz_f)),
        ("Wheel_RL", (track_h, wheel_r, wz_r)),
        ("Wheel_RR", (-track_h, wheel_r, wz_r)),
    ):
        _, cal = lib.build_wheel(wname, wpos, wheel_r, wheel_w, str(SPEC["wheel_style"]), mats)
        cal_objs.append(cal)
    lib._join_objects(cal_objs, "Brakes_Static", sharp_angle_deg=40.0)

    if out_glb is None:
        out_glb = str(_HERE.parents[1] / "assets" / "models" / f"{car_id}.glb")
    return lib.finalize_and_export(car_id, dims, out_glb, preview_dir=preview_dir)


if __name__ == "__main__":
    build()
