"""NFS II: Pakistan — Blender 4.5 LTS Builder: Mitsubishi Lancer 6th Gen (CB/CD, 1992).

Original 1997 street-tribute athletic low-slung 90s rally sedan wedge.
Slanted pointed nose with slim horizontal headlamps + wrap amber corners,
center chrome grille divider, sculpted front aero air dam with round fog lamps,
curved low greenhouse, side aero skirts, subtle trunk lip spoiler, crisp
red/amber tail clusters, rally 6-spoke alloys, mudflaps, PEW plates.

Run headlessly:
    blender --background --python tools/blender/build_lancer.py
Exports:
    assets/models/lancer.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Mitsubishi Lancer 6th gen (CB/CD, 1992) — dims [L, W, H] = [4.27, 1.69, 1.35]
SPEC: Dict[str, Any] = {
    "id": "lancer",
    "name": "Mitsubishi Lancer (1992)",
    "dims": [4.27, 1.69, 1.35],
    "plate_text": "PEW-92",
    "plate_city": "PEW",
    "plate_style": "white",
    # Classic 1992 rally gunmetal metallic lacquer
    "paint_color": (0.30, 0.34, 0.39),
    "paint_metallic": 0.56,
    "paint_roughness": 0.19,
    # Balanced rally CB/CD wheelbase (~2.50 m)
    "wheel_z_front": 1.25,
    "wheel_z_rear": -1.25,
    "wheel_track_half": 0.748,
    "wheel_r": 0.286,
    "wheel_w": 0.186,
    "wheel_style": "rally",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.032,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 athletic lofted stations rear (-Z) -> front (+Z): low sleek pointed rally wedge
    "stations": [
        {
            "z": -2.055, "y_bot": 0.205, "y_belt": 0.790, "y_top": 0.812,
            "w_bot": 0.675, "w_mid": 0.762, "w_belt": 0.735, "w_top": 0.675,
            "crown": 0.013, "crease": 0.44, "rocker_lift": 0.030,
        },
        # Taut rear trunk lip line
        {
            "z": -1.86, "y_bot": 0.182, "y_belt": 0.840, "y_top": 0.868,
            "w_bot": 0.715, "w_mid": 0.812, "w_belt": 0.774, "w_top": 0.708,
            "crown": 0.015, "crease": 0.42, "rocker_lift": 0.028,
        },
        # Athletic short rear deck
        {
            "z": -1.56, "y_bot": 0.160, "y_belt": 0.850, "y_top": 0.876,
            "w_bot": 0.742, "w_mid": 0.834, "w_belt": 0.792, "w_top": 0.725,
            "crown": 0.015, "crease": 0.40, "rocker_lift": 0.028,
        },
        # Swept rear backlight base
        {
            "z": -1.25, "y_bot": 0.150, "y_belt": 0.848, "y_top": 0.858,
            "w_bot": 0.752, "w_mid": 0.842, "w_belt": 0.798, "w_top": 0.730,
            "crown": 0.014, "crease": 0.38, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Low curved rear roof header
        {
            "z": -0.78, "y_bot": 0.145, "y_belt": 0.840, "y_top": 1.310,
            "w_bot": 0.758, "w_mid": 0.848, "w_belt": 0.802, "w_top": 0.618,
            "crown": 0.024, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear door mid
        {
            "z": -0.36, "y_bot": 0.142, "y_belt": 0.828, "y_top": 1.324,
            "w_bot": 0.758, "w_mid": 0.850, "w_belt": 0.804, "w_top": 0.625,
            "crown": 0.026, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / roof peak
        {
            "z": 0.06, "y_bot": 0.142, "y_belt": 0.816, "y_top": 1.324,
            "w_bot": 0.758, "w_mid": 0.850, "w_belt": 0.804, "w_top": 0.625,
            "crown": 0.026, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header (sleek aero rake)
        {
            "z": 0.44, "y_bot": 0.145, "y_belt": 0.802, "y_top": 1.306,
            "w_bot": 0.755, "w_mid": 0.845, "w_belt": 0.798, "w_top": 0.612,
            "crown": 0.022, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Low cowl / windshield base
        {
            "z": 0.94, "y_bot": 0.148, "y_belt": 0.778, "y_top": 0.785,
            "w_bot": 0.750, "w_mid": 0.838, "w_belt": 0.790, "w_top": 0.720,
            "crown": 0.016, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Over front axle
        {
            "z": 1.25, "y_bot": 0.152, "y_belt": 0.735, "y_top": 0.756,
            "w_bot": 0.745, "w_mid": 0.836, "w_belt": 0.784, "w_top": 0.710,
            "crown": 0.018, "crease": 0.40, "rocker_lift": 0.028,
        },
        # Slanted hood slope
        {
            "z": 1.64, "y_bot": 0.165, "y_belt": 0.660, "y_top": 0.685,
            "w_bot": 0.718, "w_mid": 0.806, "w_belt": 0.760, "w_top": 0.682,
            "crown": 0.016, "crease": 0.40, "rocker_lift": 0.030,
        },
        # Aggressive tapered nose
        {
            "z": 1.90, "y_bot": 0.180, "y_belt": 0.602, "y_top": 0.622,
            "w_bot": 0.684, "w_mid": 0.768, "w_belt": 0.730, "w_top": 0.648,
            "crown": 0.014, "crease": 0.44, "rocker_lift": 0.032,
        },
        # Sharp pointed CB/CD Lancer nose face
        {
            "z": 2.055, "y_bot": 0.200, "y_belt": 0.572, "y_top": 0.588,
            "w_bot": 0.648, "w_mid": 0.728, "w_belt": 0.702, "w_top": 0.618,
            "crown": 0.012, "crease": 0.50, "rocker_lift": 0.034,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.072,
        "c_width": 0.122,
        "d_width": 0.0,
        "b_z": -0.02,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.026,
        "drip_rails": False,
        "rhd": True,
    },
    "front": {
        "headlight_style": "slim",
        "headlight_w": 0.275,
        "headlight_h": 0.098,  # slim -> sharp 0.071 m rally eyes
        "headlight_x": 0.470,
        "headlight_y": 0.488,
        "headlight_sweep": 0.036,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.585,
        "grille_h": 0.076,
        "grille_y": 0.484,
        "grille_slats": 2,
        "bumper_y": 0.320,
        "bumper_h": 0.172,
        "bumper_depth": 0.088,
        "air_dam": True,
        "fog_lamps": True,
        "fog_style": "round",
        "plate_y": 0.292,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.335,
        "taillight_h": 0.112,
        "taillight_x": 0.515,
        "taillight_y": 0.660,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.340,
        "bumper_h": 0.170,
        "bumper_depth": 0.088,
        "exhaust_count": 1,
        "exhaust_x": 0.415,
        "exhaust_r": 0.032,
        "plate_y": 0.545,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.76,
        "mirror_y": 0.845,
        "door_handles": True,
        "handle_zs": [0.06, -0.66],
        "fuel_flap": True,
        "fuel_z": -1.52,
        "fuel_y": 0.71,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "rear_left",
        "spoiler": "lip",
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": True,  # Rally heritage mudflaps
        "rub_strips": True,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_lancer_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add Lancer CB/CD front lower aero chin, intercooler slats, center grille bar & side skirts."""
    import bmesh

    body_bm = bmesh.new()
    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st = raw_st[-1]
    fcfg = SPEC["front"]

    # 1) Sculpted front lower aero air dam chin & wide intercooler grille mouth
    z_f = float(front_st["z"]) + 0.012
    z_f_face = z_f + float(fcfg["bumper_depth"]) * 0.86 - 0.006
    lib._add_beveled_box_bm(body_bm, (0.0, 0.212, z_f_face - 0.018), (1.36, 0.044, 0.095), bevel=0.010)
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.268, z_f_face), (0.72, 0.068, 0.020), bevel=0.003)
    # Horizontal splitter slat across lower intake (clears Plate_Front)
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.252, z_f_face + 0.004), (0.70, 0.010, 0.012), bevel=0.002)

    # 2) Subtle center grille vertical divider + chrome diamond emblem backing
    gr_y = float(fcfg["grille_y"])
    gr_h = float(fcfg["grille_h"])
    lib._add_beveled_box_bm(body_bm, (0.0, gr_y, z_f + 0.008), (0.065, gr_h + 0.012, 0.026), bevel=0.004)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y, z_f + 0.022), (0.036, 0.036, 0.010), rot_z=0.785, bevel=0.002)

    # 3) Body-colored sporty side rocker skirts between wheel arches
    arch_r = float(SPEC["wheel_r"]) + float(SPEC["arch_clearance"])
    z_r_end = float(SPEC["wheel_z_rear"]) + arch_r + 0.03
    z_f_end = float(SPEC["wheel_z_front"]) - arch_r - 0.03
    z_mid = (z_r_end + z_f_end) * 0.5
    skirt_len = z_f_end - z_r_end
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            body_bm,
            (sx * 0.778, 0.168, z_mid),
            (0.060, 0.068, skirt_len),
            bevel=0.012,
        )

    # 4) Subtle crisp trunk lip rear spoiler dark base strip
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.878, -1.91), (1.30, 0.014, 0.065), bevel=0.003)

    return {
        "body_objs": [lib._finish_bmesh_object(body_bm, "Lancer_Aero_Body", mats["Body_Paint"], sharp_angle_deg=38.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Lancer_Aero_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Lancer_Emblem", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build Mitsubishi Lancer CB/CD and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_lancer_signature_trim(mats)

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
        [front["amber"], rear["amber"]],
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
