"""NFS II: Pakistan — Blender 4.5 LTS Builder: Toyota Corolla 7th Gen (AE100, 1993).

Original 1997 street-tribute stylized-realistic conservative Pakistani sedan.
Smooth rounded-90s AE100/AE101 silhouette, slightly plumper upright greenhouse
than the Civic EG, rectangular-swept headlamps flanking a clean horizontal
slatted grille with central oval chrome badge, wraparound amber corners, wide
red/amber trunk-spanning tail garnish, body-colored bumpers with black impact
strips, and factory multi-spoke alloy wheels.

Run headlessly:
    blender --background --python tools/blender/build_corolla.py
Exports:
    assets/models/corolla.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Toyota Corolla 7th gen AE100/AE101 (1993) — dims [L, W, H] = [4.37, 1.68, 1.37]
SPEC: Dict[str, Any] = {
    "id": "corolla",
    "name": "Toyota Corolla AE100 1993",
    "dims": [4.37, 1.68, 1.37],
    "plate_text": "LHR-93",
    "plate_city": "LHR",
    "plate_style": "white",
    # Iconic Pakistani Indus-era champagne beige-silver (Garage recolors dynamically)
    "paint_color": (0.76, 0.68, 0.52),
    "paint_metallic": 0.42,
    "paint_roughness": 0.21,
    # AE100 wheelbase ~2.465 m
    "wheel_z_front": 1.255,
    "wheel_z_rear": -1.210,
    "wheel_track_half": 0.745,
    "wheel_r": 0.280,
    "wheel_w": 0.175,
    "wheel_style": "mesh",  # factory multi-spoke GLi/XE wheel style
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.024,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): smooth plump rounded 90s family sedan
    "stations": [
        # Rear bumper valance
        {
            "z": -2.10, "y_bot": 0.212, "y_belt": 0.812, "y_top": 0.832,
            "w_bot": 0.668, "w_mid": 0.752, "w_belt": 0.722, "w_top": 0.665,
            "crown": 0.016, "crease": 0.34, "rocker_lift": 0.032,
        },
        # Rounded trunk trailing lip
        {
            "z": -1.90, "y_bot": 0.188, "y_belt": 0.842, "y_top": 0.870,
            "w_bot": 0.708, "w_mid": 0.805, "w_belt": 0.770, "w_top": 0.708,
            "crown": 0.018, "crease": 0.32, "rocker_lift": 0.030,
        },
        # Full rounded rear boot deck
        {
            "z": -1.55, "y_bot": 0.165, "y_belt": 0.855, "y_top": 0.884,
            "w_bot": 0.735, "w_mid": 0.830, "w_belt": 0.792, "w_top": 0.725,
            "crown": 0.018, "crease": 0.30, "rocker_lift": 0.030,
        },
        # Backlight base / upright rear cabin boundary
        {
            "z": -1.24, "y_bot": 0.155, "y_belt": 0.858, "y_top": 0.876,
            "w_bot": 0.742, "w_mid": 0.838, "w_belt": 0.798, "w_top": 0.732,
            "crown": 0.016, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear roof header (plumper more upright greenhouse than EG8)
        {
            "z": -0.80, "y_bot": 0.150, "y_belt": 0.852, "y_top": 1.334,
            "w_bot": 0.745, "w_mid": 0.844, "w_belt": 0.802, "w_top": 0.628,
            "crown": 0.025, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear door mid
        {
            "z": -0.36, "y_bot": 0.148, "y_belt": 0.842, "y_top": 1.345,
            "w_bot": 0.746, "w_mid": 0.846, "w_belt": 0.804, "w_top": 0.635,
            "crown": 0.026, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.030,
        },
        # B-pillar / roof peak
        {
            "z": 0.05, "y_bot": 0.148, "y_belt": 0.832, "y_top": 1.346,
            "w_bot": 0.746, "w_mid": 0.846, "w_belt": 0.804, "w_top": 0.635,
            "crown": 0.026, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front roof header
        {
            "z": 0.42, "y_bot": 0.150, "y_belt": 0.822, "y_top": 1.332,
            "w_bot": 0.745, "w_mid": 0.842, "w_belt": 0.800, "w_top": 0.620,
            "crown": 0.024, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Windshield base / cowl (cabin front boundary)
        {
            "z": 0.92, "y_bot": 0.155, "y_belt": 0.806, "y_top": 0.824,
            "w_bot": 0.740, "w_mid": 0.836, "w_belt": 0.794, "w_top": 0.722,
            "crown": 0.016, "crease": 0.32, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front wheel arch / fender crest
        {
            "z": 1.255, "y_bot": 0.160, "y_belt": 0.768, "y_top": 0.792,
            "w_bot": 0.735, "w_mid": 0.830, "w_belt": 0.788, "w_top": 0.708,
            "crown": 0.018, "crease": 0.32, "rocker_lift": 0.030,
        },
        # Rounded gently sloped hood mid
        {
            "z": 1.62, "y_bot": 0.172, "y_belt": 0.712, "y_top": 0.738,
            "w_bot": 0.715, "w_mid": 0.808, "w_belt": 0.770, "w_top": 0.682,
            "crown": 0.018, "crease": 0.32, "rocker_lift": 0.030,
        },
        # Soft rounded nose taper
        {
            "z": 1.92, "y_bot": 0.188, "y_belt": 0.652, "y_top": 0.674,
            "w_bot": 0.685, "w_mid": 0.774, "w_belt": 0.742, "w_top": 0.650,
            "crown": 0.016, "crease": 0.36, "rocker_lift": 0.032,
        },
        # Front AE100 grille / headlamp plane
        {
            "z": 2.10, "y_bot": 0.212, "y_belt": 0.624, "y_top": 0.640,
            "w_bot": 0.652, "w_mid": 0.738, "w_belt": 0.718, "w_top": 0.628,
            "crown": 0.012, "crease": 0.40, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.060,
        "b_width": 0.074,
        "c_width": 0.122,
        "d_width": 0.0,
        "b_z": -0.05,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.026,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.265,
        "headlight_h": 0.105,
        "headlight_x": 0.475,
        "headlight_y": 0.525,
        "headlight_sweep": 0.014,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.595,
        "grille_h": 0.095,
        "grille_y": 0.518,
        "grille_slats": 2,
        "bumper_y": 0.325,
        "bumper_h": 0.162,
        "bumper_depth": 0.086,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.312,
        "emblem_chrome": False,  # Replaced with crisp oval chrome Toyota emblem!
    },
    "rear": {
        "taillight_style": "bar",
        "taillight_w": 0.305,
        "taillight_h": 0.116,
        "taillight_x": 0.505,
        "taillight_y": 0.695,
        "light_bar": True,  # Signature wide AE100 trunk-spanning red/amber garnish!
        "chmsl": True,
        "bumper_y": 0.345,
        "bumper_h": 0.162,
        "bumper_depth": 0.086,
        "exhaust_count": 1,
        "exhaust_x": -0.420,
        "exhaust_r": 0.028,
        "plate_y": 0.530,  # Cleanly positioned below wide trunk-spanning tail garnish
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.78,
        "mirror_y": 0.870,
        "door_handles": True,
        "handle_zs": [0.06, -0.62],
        "fuel_flap": True,
        "fuel_z": -1.48,
        "fuel_y": 0.720,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "rear_left",
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": True,
        "rub_strips": True,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_corolla_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add AE100 oval chrome emblem, grille chrome bar, black bumper impact strips, and amber tail garnish."""
    import bmesh

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()
    amber_bm = bmesh.new()

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    z_f = float(raw_st[-1]["z"]) + 0.012
    fcfg = SPEC["front"]
    gr_w = float(fcfg["grille_w"])
    gr_h = float(fcfg["grille_h"])
    gr_y = float(fcfg["grille_y"])

    # 1) Subtle chrome grille upper lip + oval chrome central Toyota-style badge
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y + gr_h * 0.48, z_f + 0.015), (gr_w + 0.020, 0.012, 0.016), bevel=0.002)
    lib._add_cylinder_bm(chrome_bm, (0.0, gr_y, z_f + 0.020), 0.032, 0.030, 0.014, segments=16, axis="z")
    lib._add_cylinder_bm(trim_bm, (0.0, gr_y, z_f + 0.024), 0.020, 0.020, 0.010, segments=14, axis="z")

    # 2) Black mid-bumper impact strips wrapping front & rear body-colored bumpers
    z_f_bump = z_f + float(fcfg["bumper_depth"]) * 0.85
    w_f_bump = float(raw_st[-1]["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.048, z_f_bump), (w_f_bump, 0.030, 0.020), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            trim_bm,
            (sx * (w_f_bump * 0.5 - 0.008), float(fcfg["bumper_y"]) + 0.048, z_f - 0.11),
            (0.020, 0.030, 0.26),
            bevel=0.003,
        )

    # Lower bumper amber turn pods (classic Indus AE100 bumper detail)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            amber_bm,
            (sx * 0.455, float(fcfg["bumper_y"]) - 0.022, z_f_bump + 0.002),
            (0.118, 0.038, 0.022),
            bevel=0.004,
        )
        # Fender side repeater
        rep_z = float(SPEC["wheel_z_front"]) - 0.35
        rep_st = lib._sample_station_at_z(raw_st, rep_z)
        lib._add_beveled_box_bm(
            amber_bm,
            (sx * (float(rep_st["w_mid"]) + 0.007), float(rep_st["y_belt"]) - 0.155, rep_z),
            (0.015, 0.025, 0.050),
            bevel=0.003,
        )

    rcfg = SPEC["rear"]
    z_r = float(raw_st[0]["z"]) - 0.012
    z_r_bump = z_r - float(rcfg["bumper_depth"]) * 0.85
    w_r_bump = float(raw_st[0]["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.048, z_r_bump), (w_r_bump, 0.030, 0.020), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            trim_bm,
            (sx * (w_r_bump * 0.5 - 0.008), float(rcfg["bumper_y"]) + 0.048, z_r + 0.11),
            (0.020, 0.030, 0.26),
            bevel=0.003,
        )

    # 3) Subtle thin amber band across lower-middle edge of wide AE100 tail garnish
    lib._add_beveled_box_bm(amber_bm, (0.0, float(rcfg["taillight_y"]) - 0.016, z_r - 0.009), (0.640, 0.022, 0.012), bevel=0.003)

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Corolla_Chrome_Emblem", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Corolla_Bumper_Moldings", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "amber_objs": [lib._finish_bmesh_object(amber_bm, "Corolla_Amber_Accents", mats["Amber_Signal"], sharp_angle_deg=42.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = "C:\\scratch\\previews") -> Dict[str, Any]:
    """Build Toyota Corolla AE100 (1993) and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_corolla_signature_trim(mats)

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
