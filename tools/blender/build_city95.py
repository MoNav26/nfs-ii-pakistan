"""NFS II: Pakistan — Blender 4.5 LTS Builder: Honda City 3rd Gen (SX8, 1995).

Original 1997 street-tribute compact tall-cabin Japanese subcompact sedan.
Sloped clean hood, thin horizontal Honda chrome grille bar, swept clear/amber
headlamps, tall tidy greenhouse and short rear trunk deck with crisp red/amber
tail clusters, body-colored bumpers with subtle black rub strips, 5-spoke alloys,
ICT plates.

Run headlessly:
    blender --background --python tools/blender/build_city95.py
Exports:
    assets/models/city95.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Honda City 3rd gen (SX8, 1995) — dims [L, W, H] = [4.23, 1.69, 1.39]
SPEC: Dict[str, Any] = {
    "id": "city95",
    "name": "Honda City (1995)",
    "dims": [4.23, 1.69, 1.39],
    "plate_text": "ICT-95",
    "plate_city": "ICT",
    "plate_style": "white",
    # Crisp 1995 satin metallic silver
    "paint_color": (0.72, 0.75, 0.79),
    "paint_metallic": 0.62,
    "paint_roughness": 0.20,
    # Compact subcompact sedan wheelbase (~2.50 m)
    "wheel_z_front": 1.25,
    "wheel_z_rear": -1.25,
    "wheel_track_half": 0.740,
    "wheel_r": 0.285,
    "wheel_w": 0.180,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.025,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 lofted stations rear (-Z) -> front (+Z): tall airy cabin & tidy short trunk deck
    "stations": [
        {
            "z": -2.035, "y_bot": 0.210, "y_belt": 0.805, "y_top": 0.825,
            "w_bot": 0.675, "w_mid": 0.760, "w_belt": 0.735, "w_top": 0.675,
            "crown": 0.014, "crease": 0.42, "rocker_lift": 0.032,
        },
        # Short tidy SX8 trunk trailing edge
        {
            "z": -1.84, "y_bot": 0.188, "y_belt": 0.855, "y_top": 0.880,
            "w_bot": 0.715, "w_mid": 0.808, "w_belt": 0.772, "w_top": 0.708,
            "crown": 0.016, "crease": 0.38, "rocker_lift": 0.030,
        },
        # Short trunk mid
        {
            "z": -1.56, "y_bot": 0.165, "y_belt": 0.865, "y_top": 0.888,
            "w_bot": 0.740, "w_mid": 0.828, "w_belt": 0.788, "w_top": 0.722,
            "crown": 0.016, "crease": 0.36, "rocker_lift": 0.030,
        },
        # Rear backlight base (tall upright rear glass base)
        {
            "z": -1.26, "y_bot": 0.155, "y_belt": 0.868, "y_top": 0.876,
            "w_bot": 0.750, "w_mid": 0.838, "w_belt": 0.794, "w_top": 0.728,
            "crown": 0.015, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Tall SX8 rear roof header
        {
            "z": -0.82, "y_bot": 0.150, "y_belt": 0.860, "y_top": 1.350,
            "w_bot": 0.755, "w_mid": 0.842, "w_belt": 0.798, "w_top": 0.625,
            "crown": 0.025, "crease": 0.34, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear door mid
        {
            "z": -0.40, "y_bot": 0.148, "y_belt": 0.850, "y_top": 1.362,
            "w_bot": 0.755, "w_mid": 0.845, "w_belt": 0.800, "w_top": 0.630,
            "crown": 0.028, "crease": 0.34, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / roof peak
        {
            "z": 0.04, "y_bot": 0.148, "y_belt": 0.840, "y_top": 1.364,
            "w_bot": 0.755, "w_mid": 0.845, "w_belt": 0.800, "w_top": 0.630,
            "crown": 0.028, "crease": 0.34, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header (spacious tall cabin)
        {
            "z": 0.42, "y_bot": 0.150, "y_belt": 0.828, "y_top": 1.348,
            "w_bot": 0.755, "w_mid": 0.840, "w_belt": 0.795, "w_top": 0.618,
            "crown": 0.024, "crease": 0.34, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Low Honda windshield cowl base
        {
            "z": 0.92, "y_bot": 0.155, "y_belt": 0.805, "y_top": 0.812,
            "w_bot": 0.750, "w_mid": 0.836, "w_belt": 0.788, "w_top": 0.722,
            "crown": 0.016, "crease": 0.38, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Over front axle
        {
            "z": 1.25, "y_bot": 0.160, "y_belt": 0.762, "y_top": 0.780,
            "w_bot": 0.745, "w_mid": 0.832, "w_belt": 0.782, "w_top": 0.712,
            "crown": 0.016, "crease": 0.38, "rocker_lift": 0.028,
        },
        # Clean sloped hood mid
        {
            "z": 1.62, "y_bot": 0.172, "y_belt": 0.692, "y_top": 0.715,
            "w_bot": 0.720, "w_mid": 0.806, "w_belt": 0.762, "w_top": 0.688,
            "crown": 0.015, "crease": 0.38, "rocker_lift": 0.030,
        },
        # Tapered front corner
        {
            "z": 1.88, "y_bot": 0.188, "y_belt": 0.640, "y_top": 0.658,
            "w_bot": 0.690, "w_mid": 0.772, "w_belt": 0.735, "w_top": 0.656,
            "crown": 0.013, "crease": 0.42, "rocker_lift": 0.032,
        },
        # Tidy rounded SX8 nose face
        {
            "z": 2.035, "y_bot": 0.210, "y_belt": 0.612, "y_top": 0.625,
            "w_bot": 0.658, "w_mid": 0.738, "w_belt": 0.712, "w_top": 0.630,
            "crown": 0.011, "crease": 0.46, "rocker_lift": 0.034,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.072,
        "c_width": 0.118,
        "d_width": 0.0,
        "b_z": -0.04,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.028,
        "drip_rails": False,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.275,
        "headlight_h": 0.105,
        "headlight_x": 0.470,
        "headlight_y": 0.515,
        "headlight_sweep": 0.032,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.580,
        "grille_h": 0.076,
        "grille_y": 0.510,
        "grille_slats": 1,
        "bumper_y": 0.335,
        "bumper_h": 0.172,
        "bumper_depth": 0.086,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.305,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.330,
        "taillight_h": 0.118,
        "taillight_x": 0.515,
        "taillight_y": 0.680,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.352,
        "bumper_h": 0.172,
        "bumper_depth": 0.086,
        "exhaust_count": 1,
        "exhaust_x": 0.400,
        "exhaust_r": 0.027,
        "plate_y": 0.560,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.74,
        "mirror_y": 0.870,
        "door_handles": True,
        "handle_zs": [0.06, -0.66],
        "fuel_flap": True,
        "fuel_z": -1.50,
        "fuel_y": 0.72,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "front_left",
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


def _add_city95_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add SX8 chrome Honda grille bar, lower intake vents, bumper rub strips & beltline molding."""
    import bmesh

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()
    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st = raw_st[-1]
    rear_st = raw_st[0]
    fcfg = SPEC["front"]
    rcfg = SPEC["rear"]

    # 1) Thin horizontal chrome Honda grille accent bar & subtle upper frame
    z_f = float(front_st["z"]) + 0.012
    gr_w = float(fcfg["grille_w"])
    gr_h = float(fcfg["grille_h"])
    gr_y = float(fcfg["grille_y"])
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y + gr_h * 0.44, z_f + 0.016), (gr_w + 0.018, 0.012, 0.018), bevel=0.002)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y, z_f + 0.016), (gr_w * 0.94, 0.010, 0.016), bevel=0.002)

    # 2) Subtle black bumper impact rub strips front & rear (recessed cleanly behind license plate)
    z_f_b = z_f + float(fcfg["bumper_depth"]) * 0.86 - 0.006
    w_f_b = float(front_st["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.048, z_f_b), (w_f_b * 0.94, 0.026, 0.016), bevel=0.003)
    # Lower horizontal slats inside air dam + tiny corner vent slots
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.258, z_f_b), (0.62, 0.052, 0.018), bevel=0.003)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * 0.49, 0.268, z_f_b - 0.008), (0.14, 0.044, 0.016), rot_y=-sx * 0.16, bevel=0.003)

    z_r = float(rear_st["z"]) - 0.012
    z_r_b = z_r - float(rcfg["bumper_depth"]) * 0.86 + 0.006
    w_r_b = float(rear_st["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.048, z_r_b), (w_r_b * 0.94, 0.026, 0.016), bevel=0.003)

    # 3) Clean thin chrome window beltline trim & rear trunk garnish accent
    cab_start, cab_end = lib._default_cabin_bounds(raw_st)
    cab_st = raw_st[cab_start : cab_end + 1]
    for sx in (-1.0, 1.0):
        for k in range(len(cab_st) - 1):
            c0, c1 = cab_st[k], cab_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(c0["w_belt"]) - 0.004), float(c0["y_belt"]) + 0.010, float(c0["z"])),
                (sx * (float(c1["w_belt"]) - 0.004), float(c1["y_belt"]) + 0.010, float(c1["z"])),
                0.014,
                0.012,
                bevel=0.002,
            )
    lib._add_beveled_box_bm(chrome_bm, (0.0, 0.655, z_r - 0.010), (0.50, 0.016, 0.018), bevel=0.002)

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "City95_Chrome_Trim", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "City95_Bumper_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build Honda City SX8 and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_city95_signature_trim(mats)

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
