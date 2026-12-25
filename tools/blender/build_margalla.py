"""NFS II: Pakistan — Blender 4.5 LTS Builder: Suzuki Margalla (SF413, 1990).

Original 1997 street-tribute stylized-realistic 3-box Pakistani family sedan.
Distinct elongated boot/trunk deck (never confused with the Khyber hatchback),
gentle sloped nose, crisp horizontal 2-slat grille, body-colored bumpers with
lower amber signal pods, 5-spoke alloy wheels, and subtle chrome sill trim.

Run headlessly:
    blender --background --python tools/blender/build_margalla.py
Exports:
    assets/models/margalla.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Suzuki Margalla (Swift Sedan SF413, 1990) — dims [L, W, H] = [4.09, 1.58, 1.38]
SPEC: Dict[str, Any] = {
    "id": "margalla",
    "name": "Suzuki Margalla 1990",
    "dims": [4.09, 1.58, 1.38],
    "plate_text": "LHR-90",
    "plate_city": "LHR",
    "plate_style": "white",
    # Showroom ice silver-blue (Garages recolor Body_Paint dynamically)
    "paint_color": (0.64, 0.72, 0.77),
    "paint_metallic": 0.44,
    "paint_roughness": 0.20,
    # SF413 sedan wheelbase ~2.365 m with distinct longer rear boot overhang
    "wheel_z_front": 1.24,
    "wheel_z_rear": -1.125,
    "wheel_track_half": 0.705,
    "wheel_r": 0.275,
    "wheel_w": 0.165,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.025,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 14 multi-station lofted cross-sections (rear -> front) shaping a true 3-box sedan
    "stations": [
        # Rear valance & bumper mount
        {
            "z": -1.95, "y_bot": 0.220, "y_belt": 0.780, "y_top": 0.800,
            "w_bot": 0.630, "w_mid": 0.700, "w_belt": 0.680, "w_top": 0.630,
            "crown": 0.012, "crease": 0.48, "rocker_lift": 0.032,
        },
        # Rear trunk trailing lip
        {
            "z": -1.82, "y_bot": 0.198, "y_belt": 0.830, "y_top": 0.860,
            "w_bot": 0.670, "w_mid": 0.750, "w_belt": 0.720, "w_top": 0.670,
            "crown": 0.016, "crease": 0.45, "rocker_lift": 0.030,
        },
        # Mid trunk deck (clean flat 3-box boot!)
        {
            "z": -1.52, "y_bot": 0.175, "y_belt": 0.840, "y_top": 0.875,
            "w_bot": 0.690, "w_mid": 0.775, "w_belt": 0.740, "w_top": 0.690,
            "crown": 0.016, "crease": 0.42, "rocker_lift": 0.030,
        },
        # Rear glass base / C-pillar foot (cabin rear boundary)
        {
            "z": -1.25, "y_bot": 0.165, "y_belt": 0.845, "y_top": 0.865,
            "w_bot": 0.700, "w_mid": 0.785, "w_belt": 0.745, "w_top": 0.690,
            "crown": 0.014, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear roof header
        {
            "z": -0.82, "y_bot": 0.160, "y_belt": 0.842, "y_top": 1.344,
            "w_bot": 0.700, "w_mid": 0.790, "w_belt": 0.745, "w_top": 0.585,
            "crown": 0.024, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear passenger door mid
        {
            "z": -0.42, "y_bot": 0.158, "y_belt": 0.838, "y_top": 1.356,
            "w_bot": 0.700, "w_mid": 0.795, "w_belt": 0.748, "w_top": 0.595,
            "crown": 0.026, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.030,
        },
        # B-pillar / cabin crown peak
        {
            "z": 0.02, "y_bot": 0.158, "y_belt": 0.832, "y_top": 1.358,
            "w_bot": 0.700, "w_mid": 0.795, "w_belt": 0.748, "w_top": 0.595,
            "crown": 0.026, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front roof header
        {
            "z": 0.34, "y_bot": 0.160, "y_belt": 0.826, "y_top": 1.342,
            "w_bot": 0.700, "w_mid": 0.790, "w_belt": 0.742, "w_top": 0.580,
            "crown": 0.024, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Windshield base / cowl (cabin front boundary)
        {
            "z": 0.86, "y_bot": 0.165, "y_belt": 0.818, "y_top": 0.835,
            "w_bot": 0.700, "w_mid": 0.785, "w_belt": 0.740, "w_top": 0.680,
            "crown": 0.015, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front wheel arch / fender crest
        {
            "z": 1.24, "y_bot": 0.170, "y_belt": 0.772, "y_top": 0.794,
            "w_bot": 0.695, "w_mid": 0.780, "w_belt": 0.735, "w_top": 0.665,
            "crown": 0.018, "crease": 0.42, "rocker_lift": 0.030,
        },
        # Gentle sloped hood mid
        {
            "z": 1.56, "y_bot": 0.180, "y_belt": 0.720, "y_top": 0.742,
            "w_bot": 0.680, "w_mid": 0.760, "w_belt": 0.720, "w_top": 0.640,
            "crown": 0.016, "crease": 0.40, "rocker_lift": 0.030,
        },
        # Soft nose taper
        {
            "z": 1.82, "y_bot": 0.196, "y_belt": 0.658, "y_top": 0.676,
            "w_bot": 0.655, "w_mid": 0.730, "w_belt": 0.698, "w_top": 0.612,
            "crown": 0.014, "crease": 0.44, "rocker_lift": 0.032,
        },
        # Front grille / headlamp plane
        {
            "z": 1.95, "y_bot": 0.220, "y_belt": 0.615, "y_top": 0.630,
            "w_bot": 0.625, "w_mid": 0.705, "w_belt": 0.682, "w_top": 0.590,
            "crown": 0.010, "crease": 0.48, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.058,
        "b_width": 0.072,
        "c_width": 0.118,
        "d_width": 0.0,
        "b_z": -0.08,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.026,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.255,
        "headlight_h": 0.098,
        "headlight_x": 0.470,
        "headlight_y": 0.525,
        "headlight_sweep": 0.024,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.620,
        "grille_h": 0.090,
        "grille_y": 0.515,
        "grille_slats": 2,
        "bumper_y": 0.335,
        "bumper_h": 0.155,
        "bumper_depth": 0.100,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.320,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.300,
        "taillight_h": 0.118,
        "taillight_x": 0.495,
        "taillight_y": 0.688,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.352,
        "bumper_h": 0.160,
        "bumper_depth": 0.102,
        "exhaust_count": 1,
        "exhaust_x": -0.400,
        "exhaust_r": 0.027,
        "plate_y": 0.555,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.72,
        "mirror_y": 0.885,
        "door_handles": True,
        "handle_zs": [0.06, -0.60],
        "fuel_flap": True,
        "fuel_z": -1.36,
        "fuel_y": 0.73,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,  # True 3-box sedan — no rear wiper!
        "antenna": True,
        "antenna_pos": "front_left",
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


def _add_margalla_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add authentic Margalla subtle chrome sill trim, bumper signal pods, and side repeaters."""
    import bmesh

    chrome_bm = bmesh.new()
    amber_bm = bmesh.new()
    trim_bm = bmesh.new()

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    z_rear_sill = float(SPEC["wheel_z_rear"]) + float(SPEC["wheel_r"]) + float(SPEC["arch_clearance"]) + 0.04
    z_front_sill = float(SPEC["wheel_z_front"]) - float(SPEC["wheel_r"]) - float(SPEC["arch_clearance"]) - 0.04
    st_r = lib._sample_station_at_z(raw_st, z_rear_sill)
    st_f = lib._sample_station_at_z(raw_st, z_front_sill)

    for sx in (-1.0, 1.0):
        # Subtle chrome rocker/sill trim running cleanly between both wheel arches
        x_r = sx * (float(st_r["w_bot"]) + 0.012)
        x_f = sx * (float(st_f["w_bot"]) + 0.012)
        y_sill = float(st_r["y_bot"]) + 0.042
        lib._add_strut_bm(
            chrome_bm,
            (x_r, y_sill, z_rear_sill),
            (x_f, y_sill, z_front_sill),
            0.016,
            0.022,
            bevel=0.003,
        )

        # Amber fender side repeater behind front wheel arch (SF413 hallmark!)
        rep_z = float(SPEC["wheel_z_front"]) - 0.34
        rep_st = lib._sample_station_at_z(raw_st, rep_z)
        lib._add_beveled_box_bm(
            amber_bm,
            (sx * (float(rep_st["w_mid"]) + 0.008), float(rep_st["y_belt"]) - 0.165, rep_z),
            (0.016, 0.028, 0.056),
            bevel=0.004,
        )

        # Lower front bumper amber indicator pods (matches SF413 Margalla reference fascia)
        z_fb = float(raw_st[-1]["z"]) + 0.012 + float(SPEC["front"]["bumper_depth"]) * 0.87
        lib._add_beveled_box_bm(
            amber_bm,
            (sx * 0.455, float(SPEC["front"]["bumper_y"]) + 0.018, z_fb),
            (0.115, 0.038, 0.020),
            bevel=0.004,
        )

    # Thin black accent rub groove along upper body-colored bumper face (front & rear)
    z_f_front = float(raw_st[-1]["z"]) + 0.012 + float(SPEC["front"]["bumper_depth"]) * 0.86
    z_r_rear = float(raw_st[0]["z"]) - 0.012 - float(SPEC["rear"]["bumper_depth"]) * 0.86
    w_f_bump = float(raw_st[-1]["w_belt"]) * 2.0 + 0.052
    w_r_bump = float(raw_st[0]["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(
        trim_bm,
        (0.0, float(SPEC["front"]["bumper_y"]) + 0.055, z_f_front),
        (w_f_bump, 0.020, 0.018),
        bevel=0.002,
    )
    lib._add_beveled_box_bm(
        trim_bm,
        (0.0, float(SPEC["rear"]["bumper_y"]) + 0.056, z_r_rear),
        (w_r_bump, 0.020, 0.018),
        bevel=0.002,
    )

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Margalla_Chrome_Sill", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "amber_objs": [lib._finish_bmesh_object(amber_bm, "Margalla_Amber_Pods", mats["Amber_Signal"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Margalla_Bumper_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = "scratch/previews") -> Dict[str, Any]:
    """Build Suzuki Margalla and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_margalla_signature_trim(mats)

    lib._join_objects(
        body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"],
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
