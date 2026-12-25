"""NFS II: Pakistan — Blender 4.5 LTS Builder: Honda Accord 4th Gen (CB7, 1990).

Original 1997 street-tribute stylized-realistic low, wide GT saloon.
Signature razor-slim swept-back headlamps with amber wrap corners, thin chrome
horizontal grille, crisp wide rear light bar, body-colored bumpers with black
impact rub molding, multi-spoke alloy wheels, full chrome greenhouse window
trim, dual chrome exhaust tips, and subtle rectangular bumper fog lamps.

Run headlessly:
    blender --background --python tools/blender/build_accord.py
Exports:
    assets/models/accord.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Honda Accord 4th gen (CB7, 1990) — dims [L, W, H] = [4.68, 1.72, 1.38]
SPEC: Dict[str, Any] = {
    "id": "accord",
    "name": "Honda Accord CB7 1990",
    "dims": [4.68, 1.72, 1.38],
    "plate_text": "ICT-90",
    "plate_city": "ICT",
    "plate_style": "white",
    # Classic CB7 Bordeaux Red / Burgundy showroom finish (Garages recolor dynamically)
    "paint_color": (0.54, 0.125, 0.16),
    "paint_metallic": 0.48,
    "paint_roughness": 0.18,
    # Long planted CB7 executive wheelbase (~2.72 m)
    "wheel_z_front": 1.39,
    "wheel_z_rear": -1.33,
    "wheel_track_half": 0.765,
    "wheel_r": 0.295,
    "wheel_w": 0.190,
    "wheel_style": "mesh",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.028,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): low cowl, wide taut GT saloon
    "stations": [
        # Rear bumper valance plane
        {
            "z": -2.24, "y_bot": 0.210, "y_belt": 0.780, "y_top": 0.800,
            "w_bot": 0.680, "w_mid": 0.770, "w_belt": 0.740, "w_top": 0.680,
            "crown": 0.012, "crease": 0.48, "rocker_lift": 0.030,
        },
        # Rear deck trailing edge
        {
            "z": -2.06, "y_bot": 0.185, "y_belt": 0.840, "y_top": 0.870,
            "w_bot": 0.720, "w_mid": 0.820, "w_belt": 0.785, "w_top": 0.720,
            "crown": 0.015, "crease": 0.46, "rocker_lift": 0.028,
        },
        # Wide executive trunk mid
        {
            "z": -1.70, "y_bot": 0.160, "y_belt": 0.852, "y_top": 0.882,
            "w_bot": 0.750, "w_mid": 0.845, "w_belt": 0.805, "w_top": 0.740,
            "crown": 0.015, "crease": 0.44, "rocker_lift": 0.028,
        },
        # Backlight base / rear cabin boundary
        {
            "z": -1.36, "y_bot": 0.150, "y_belt": 0.856, "y_top": 0.872,
            "w_bot": 0.760, "w_mid": 0.855, "w_belt": 0.812, "w_top": 0.745,
            "crown": 0.014, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear roof header
        {
            "z": -0.84, "y_bot": 0.145, "y_belt": 0.852, "y_top": 1.340,
            "w_bot": 0.765, "w_mid": 0.862, "w_belt": 0.815, "w_top": 0.635,
            "crown": 0.024, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear door mid
        {
            "z": -0.42, "y_bot": 0.142, "y_belt": 0.842, "y_top": 1.352,
            "w_bot": 0.765, "w_mid": 0.865, "w_belt": 0.818, "w_top": 0.642,
            "crown": 0.026, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / roof peak
        {
            "z": 0.02, "y_bot": 0.142, "y_belt": 0.830, "y_top": 1.354,
            "w_bot": 0.765, "w_mid": 0.865, "w_belt": 0.818, "w_top": 0.642,
            "crown": 0.026, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header
        {
            "z": 0.42, "y_bot": 0.145, "y_belt": 0.818, "y_top": 1.338,
            "w_bot": 0.765, "w_mid": 0.860, "w_belt": 0.812, "w_top": 0.625,
            "crown": 0.024, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Signature low Honda cowl / windshield base
        {
            "z": 0.98, "y_bot": 0.150, "y_belt": 0.802, "y_top": 0.818,
            "w_bot": 0.760, "w_mid": 0.855, "w_belt": 0.805, "w_top": 0.735,
            "crown": 0.015, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front axle fender crest
        {
            "z": 1.39, "y_bot": 0.155, "y_belt": 0.752, "y_top": 0.774,
            "w_bot": 0.755, "w_mid": 0.848, "w_belt": 0.800, "w_top": 0.720,
            "crown": 0.016, "crease": 0.44, "rocker_lift": 0.028,
        },
        # Long sleek hood mid
        {
            "z": 1.78, "y_bot": 0.165, "y_belt": 0.680, "y_top": 0.706,
            "w_bot": 0.735, "w_mid": 0.825, "w_belt": 0.785, "w_top": 0.695,
            "crown": 0.015, "crease": 0.42, "rocker_lift": 0.028,
        },
        # Swept front nose taper
        {
            "z": 2.08, "y_bot": 0.180, "y_belt": 0.618, "y_top": 0.640,
            "w_bot": 0.705, "w_mid": 0.790, "w_belt": 0.760, "w_top": 0.665,
            "crown": 0.013, "crease": 0.46, "rocker_lift": 0.030,
        },
        # Low wide CB7 front nose plane
        {
            "z": 2.24, "y_bot": 0.205, "y_belt": 0.585, "y_top": 0.602,
            "w_bot": 0.670, "w_mid": 0.755, "w_belt": 0.735, "w_top": 0.640,
            "crown": 0.010, "crease": 0.50, "rocker_lift": 0.030,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.072,
        "c_width": 0.116,
        "d_width": 0.0,
        "b_z": -0.06,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.026,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "slim",
        "headlight_w": 0.300,
        "headlight_h": 0.095,  # slim factor 0.72 -> crisp 0.068 m CB7 razor slit
        "headlight_x": 0.500,
        "headlight_y": 0.495,
        "headlight_sweep": 0.032,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.620,
        "grille_h": 0.072,
        "grille_y": 0.488,
        "grille_slats": 1,
        "bumper_y": 0.320,
        "bumper_h": 0.160,
        "bumper_depth": 0.115,
        "air_dam": True,
        "fog_lamps": True,
        "fog_style": "rect",
        "plate_y": 0.300,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "bar",
        "taillight_w": 0.320,
        "taillight_h": 0.110,
        "taillight_x": 0.540,
        "taillight_y": 0.695,
        "light_bar": True,
        "chmsl": True,
        "bumper_y": 0.340,
        "bumper_h": 0.160,
        "bumper_depth": 0.115,
        "exhaust_count": 2,
        "exhaust_x": 0.420,
        "exhaust_r": 0.029,
        "plate_y": 0.535,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",  # Body-colored aero mirrors on CB7
        "mirror_z": 0.80,
        "mirror_y": 0.865,
        "door_handles": True,
        "handle_zs": [0.06, -0.68],
        "fuel_flap": True,
        "fuel_z": -1.62,
        "fuel_y": 0.72,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "rear_left",  # Iconic CB7 rear-quarter power antenna
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": True,  # Subtle factory Honda mudflaps
        "rub_strips": True,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_accord_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add CB7 chrome greenhouse window surrounds, chrome grille frame, and black bumper impact strips."""
    import bmesh

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    cab_start, cab_end = lib._default_cabin_bounds(raw_st)
    cab_st = raw_st[cab_start : cab_end + 1]
    roof_st = [s for s in cab_st if float(s["y_top"]) - float(s["y_belt"]) > 0.18] or cab_st

    s_rear_base = cab_st[0]
    s_front_base = cab_st[-1]
    s_roof_r = roof_st[0]
    s_roof_f = roof_st[-1]

    # 1) Full chrome window trim frame (beltline sill + upper roof arch + A/C outer edges)
    for sx in (-1.0, 1.0):
        # Upper chrome roof-rail trim along side windows
        for k in range(len(roof_st) - 1):
            r0, r1 = roof_st[k], roof_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(r0["w_top"]) + 0.008), float(r0["y_top"]) - 0.024, float(r0["z"])),
                (sx * (float(r1["w_top"]) + 0.008), float(r1["y_top"]) - 0.024, float(r1["z"])),
                0.015,
                0.014,
                bevel=0.002,
            )
        # Lower chrome beltline window molding
        for k in range(len(cab_st) - 1):
            c0, c1 = cab_st[k], cab_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(c0["w_belt"]) - 0.002), float(c0["y_belt"]) + 0.010, float(c0["z"])),
                (sx * (float(c1["w_belt"]) - 0.002), float(c1["y_belt"]) + 0.010, float(c1["z"])),
                0.016,
                0.013,
                bevel=0.002,
            )
        # Outer chrome A-pillar edge accent
        lib._add_strut_bm(
            chrome_bm,
            (sx * (float(s_front_base["w_belt"]) - 0.002), float(s_front_base["y_belt"]) + 0.008, float(s_front_base["z"]) - 0.02),
            (sx * (float(s_roof_f["w_top"]) + 0.008), float(s_roof_f["y_top"]) - 0.024, float(s_roof_f["z"]) - 0.02),
            0.014,
            0.014,
            bevel=0.002,
        )
        # Outer chrome C-pillar window edge accent (swept CB7 kick)
        lib._add_strut_bm(
            chrome_bm,
            (sx * (float(s_rear_base["w_belt"]) - 0.002), float(s_rear_base["y_belt"]) + 0.008, float(s_rear_base["z"]) + 0.03),
            (sx * (float(s_roof_r["w_top"]) + 0.008), float(s_roof_r["y_top"]) - 0.024, float(s_roof_r["z"]) + 0.02),
            0.015,
            0.014,
            bevel=0.002,
        )

    # 2) Signature thin chrome frame around the CB7 horizontal grille
    z_f = float(raw_st[-1]["z"]) + 0.012
    fcfg = SPEC["front"]
    gr_w = float(fcfg["grille_w"])
    gr_h = float(fcfg["grille_h"])
    gr_y = float(fcfg["grille_y"])
    for sy in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            chrome_bm,
            (0.0, gr_y + sy * gr_h * 0.50, z_f + 0.014),
            (gr_w + 0.020, 0.010, 0.016),
            bevel=0.002,
        )
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            chrome_bm,
            (sx * (gr_w * 0.50 + 0.004), gr_y, z_f + 0.014),
            (0.012, gr_h + 0.010, 0.016),
            bevel=0.002,
        )

    # 3) Matte black mid-bumper impact strips wrapping front & rear bumpers (iconic CB7 detail!)
    z_f_bump = z_f + float(fcfg["bumper_depth"]) * 0.86
    w_f_bump = float(raw_st[-1]["w_belt"]) * 2.0 + 0.056
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.048, z_f_bump), (w_f_bump, 0.032, 0.020), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            trim_bm,
            (sx * (w_f_bump * 0.5 - 0.008), float(fcfg["bumper_y"]) + 0.048, z_f - 0.13),
            (0.020, 0.032, 0.31),
            bevel=0.003,
        )

    rcfg = SPEC["rear"]
    z_r = float(raw_st[0]["z"]) - 0.012
    z_r_bump = z_r - float(rcfg["bumper_depth"]) * 0.86
    w_r_bump = float(raw_st[0]["w_belt"]) * 2.0 + 0.056
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.048, z_r_bump), (w_r_bump, 0.032, 0.020), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            trim_bm,
            (sx * (w_r_bump * 0.5 - 0.008), float(rcfg["bumper_y"]) + 0.048, z_r + 0.13),
            (0.020, 0.032, 0.31),
            bevel=0.003,
        )

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Accord_Chrome_Window_Trim", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Accord_Bumper_Moldings", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = "scratch/previews") -> Dict[str, Any]:
    """Build Honda Accord CB7 and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_accord_signature_trim(mats)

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
