"""NFS II: Pakistan — Blender 4.5 LTS Builder: Audi 100 C3 / Type 44 (1990).

Original 1997 street-tribute stylized-realistic aerodynamic Euro GT saloon.
Built strictly `+Z` forward (permanently fixing the old backwards community GLB!).
Signature cues:
  - Long planted sleek Type 44 aerodynamic wedge with heavily raked flush glass
  - Flush wide swept glass headlamps flanking horizontal slatted grille
  - Four interlocking chrome rings emblem centered on the grille
  - Full-width continuous red rear light band across the high sculpted tail deck
  - Subtle chrome greenhouse window beltline trim, clean aero multi-spoke alloys
  - Sleek gunmetal silver metallic lacquer, ICT-90 Islamabad plate

Run headlessly:
    blender --background --python tools/blender/build_audi100.py
Exports:
    assets/models/audi100.glb
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Any, Dict

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Audi 100 C3 / Type 44 (1990) — dims [L, W, H] = [4.79, 1.81, 1.42]
SPEC: Dict[str, Any] = {
    "id": "audi100",
    "name": "Audi 100 C3 1990",
    "dims": [4.79, 1.81, 1.42],
    "plate_text": "ICT-90",
    "plate_city": "ICT",
    "plate_style": "white",
    # Sleek Stone/Gunmetal Silver Metallic (classic Islamabad C3 flagship look)
    "paint_color": (0.43, 0.47, 0.53),
    "paint_metallic": 0.62,
    "paint_roughness": 0.16,
    # Long planted aerodynamic executive wheelbase (~2.69 m)
    "wheel_z_front": 1.38,
    "wheel_z_rear": -1.31,
    "wheel_track_half": 0.785,
    "wheel_r": 0.305,
    "wheel_w": 0.205,
    "wheel_style": "mesh",  # Aero multi-spoke executive alloys
    "rim_finish": "alloy",
    "arch_clearance": 0.042,
    "arch_flare": 0.026,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): sleek high-tail aero wedge
    "stations": [
        # High smooth aero rear tail
        {
            "z": -2.29, "y_bot": 0.220, "y_belt": 0.875, "y_top": 0.900,
            "w_bot": 0.720, "w_mid": 0.825, "w_belt": 0.790, "w_top": 0.730,
            "crown": 0.016, "crease": 0.42, "rocker_lift": 0.030,
        },
        # Wide sculpted trunk lip
        {
            "z": -2.08, "y_bot": 0.195, "y_belt": 0.910, "y_top": 0.942,
            "w_bot": 0.755, "w_mid": 0.865, "w_belt": 0.822, "w_top": 0.755,
            "crown": 0.018, "crease": 0.40, "rocker_lift": 0.030,
        },
        # High aero rear deck mid
        {
            "z": -1.68, "y_bot": 0.175, "y_belt": 0.918, "y_top": 0.950,
            "w_bot": 0.782, "w_mid": 0.892, "w_belt": 0.842, "w_top": 0.768,
            "crown": 0.018, "crease": 0.38, "rocker_lift": 0.030,
        },
        # Smooth raked backlight base
        {
            "z": -1.32, "y_bot": 0.165, "y_belt": 0.916, "y_top": 0.935,
            "w_bot": 0.792, "w_mid": 0.902, "w_belt": 0.848, "w_top": 0.772,
            "crown": 0.016, "crease": 0.38, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Heavily swept rear roof header
        {
            "z": -0.78, "y_bot": 0.160, "y_belt": 0.906, "y_top": 1.384,
            "w_bot": 0.796, "w_mid": 0.908, "w_belt": 0.852, "w_top": 0.650,
            "crown": 0.028, "crease": 0.38, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Flush arched greenhouse mid-rear
        {
            "z": -0.30, "y_bot": 0.158, "y_belt": 0.890, "y_top": 1.402,
            "w_bot": 0.798, "w_mid": 0.910, "w_belt": 0.854, "w_top": 0.658,
            "crown": 0.032, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Roof peak
        {
            "z": 0.14, "y_bot": 0.158, "y_belt": 0.872, "y_top": 1.404,
            "w_bot": 0.798, "w_mid": 0.910, "w_belt": 0.854, "w_top": 0.658,
            "crown": 0.032, "crease": 0.36, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front roof header (sleek rounded C3 brow)
        {
            "z": 0.50, "y_bot": 0.160, "y_belt": 0.854, "y_top": 1.382,
            "w_bot": 0.794, "w_mid": 0.904, "w_belt": 0.848, "w_top": 0.640,
            "crown": 0.028, "crease": 0.38, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Low heavily raked windshield base / cowl
        {
            "z": 1.06, "y_bot": 0.166, "y_belt": 0.822, "y_top": 0.842,
            "w_bot": 0.788, "w_mid": 0.896, "w_belt": 0.840, "w_top": 0.762,
            "crown": 0.018, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front axle sweeping aero fender
        {
            "z": 1.40, "y_bot": 0.172, "y_belt": 0.775, "y_top": 0.805,
            "w_bot": 0.780, "w_mid": 0.888, "w_belt": 0.832, "w_top": 0.745,
            "crown": 0.020, "crease": 0.40, "rocker_lift": 0.030,
        },
        # Smooth downward-sloping wedge hood
        {
            "z": 1.82, "y_bot": 0.184, "y_belt": 0.715, "y_top": 0.746,
            "w_bot": 0.762, "w_mid": 0.866, "w_belt": 0.816, "w_top": 0.720,
            "crown": 0.018, "crease": 0.40, "rocker_lift": 0.030,
        },
        # Rounded wedge nose taper
        {
            "z": 2.15, "y_bot": 0.200, "y_belt": 0.658, "y_top": 0.684,
            "w_bot": 0.735, "w_mid": 0.832, "w_belt": 0.790, "w_top": 0.688,
            "crown": 0.014, "crease": 0.44, "rocker_lift": 0.032,
        },
        # Low sleek C3 front fascia
        {
            "z": 2.29, "y_bot": 0.214, "y_belt": 0.625, "y_top": 0.648,
            "w_bot": 0.708, "w_mid": 0.800, "w_belt": 0.768, "w_top": 0.665,
            "crown": 0.012, "crease": 0.48, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.072,
        "c_width": 0.118,
        "d_width": 0.0,
        "b_z": 0.02,
        "b_blackout": True,
        "glass_inset": 0.012,  # Flush Type 44 aero glass!
        "roof_crown": 0.032,
        "drip_rails": False,  # Iconic flush drip-rail-free C3 aero roofline!
        "rhd": True,
    },
    "front": {
        "headlight_style": "slim",
        "headlight_w": 0.340,
        "headlight_h": 0.140,
        "headlight_x": 0.505,
        "headlight_y": 0.535,
        "headlight_sweep": 0.026,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.620,
        "grille_h": 0.130,
        "grille_y": 0.530,
        "grille_slats": 3,
        "bumper_y": 0.335,
        "bumper_h": 0.165,
        "bumper_depth": 0.125,
        "air_dam": True,
        "fog_lamps": True,
        "fog_style": "rect",
        "plate_y": 0.310,
        "emblem_chrome": False,  # Replaced by iconic 4 interlocking chrome rings!
    },
    "rear": {
        "taillight_style": "bar",
        "taillight_w": 0.340,
        "taillight_h": 0.135,
        "taillight_x": 0.545,
        "taillight_y": 0.725,
        "light_bar": True,  # Signature continuous C3 full-width red rear light band!
        "chmsl": True,
        "bumper_y": 0.355,
        "bumper_h": 0.165,
        "bumper_depth": 0.125,
        "exhaust_count": 2,
        "exhaust_x": 0.435,
        "exhaust_r": 0.029,
        "plate_y": 0.560,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.86,
        "mirror_y": 0.890,
        "door_handles": True,
        "handle_zs": [0.10, -0.68],
        "fuel_flap": True,
        "fuel_z": -1.62,
        "fuel_y": 0.76,
        "fuel_side": -1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "rear_left",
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


def _add_audi100_signature_trim(mats: Dict[str, Any]) -> Dict[str, Any]:
    """Add iconic four interlocking chrome grille rings, chrome window trim, and sleek bumper rub moldings."""
    import bmesh

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st, rear_st = raw_st[-1], raw_st[0]
    z_f = float(front_st["z"]) + 0.015
    z_r = float(rear_st["z"]) - 0.015
    fcfg, rcfg = SPEC["front"], SPEC["rear"]

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()

    # 1) Four interlocking chrome rings centered on the horizontal grille
    ring_r = 0.032
    ring_y = float(fcfg["grille_y"])
    ring_z = z_f + 0.026
    for idx in range(4):
        cx = (idx - 1.5) * (ring_r * 1.48)
        for k in range(12):
            a0 = 2.0 * math.pi * k / 12.0
            a1 = 2.0 * math.pi * (k + 1) / 12.0
            lib._add_strut_bm(
                chrome_bm,
                (cx + math.cos(a0) * ring_r, ring_y + math.sin(a0) * ring_r, ring_z),
                (cx + math.cos(a1) * ring_r, ring_y + math.sin(a1) * ring_r, ring_z),
                0.007, 0.007, bevel=0.001,
            )

    # Subtle chrome surround around the Audi 100 slatted grille
    gr_w, gr_h = float(fcfg["grille_w"]), float(fcfg["grille_h"])
    for sy in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (0.0, ring_y + sy * gr_h * 0.50, z_f + 0.014), (gr_w + 0.020, 0.012, 0.018), bevel=0.002)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (sx * (gr_w * 0.50 + 0.006), ring_y, z_f + 0.014), (0.012, gr_h + 0.012, 0.018), bevel=0.002)

    # 2) Subtle chrome greenhouse window trim along beltline & upper arc
    cab_start, cab_end = lib._default_cabin_bounds(raw_st)
    cab_st = raw_st[cab_start : cab_end + 1]
    roof_st = [s for s in cab_st if float(s["y_top"]) - float(s["y_belt"]) > 0.18] or cab_st
    for sx in (-1.0, 1.0):
        for k in range(len(cab_st) - 1):
            c0, c1 = cab_st[k], cab_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(c0["w_belt"]) - 0.002), float(c0["y_belt"]) + 0.008, float(c0["z"])),
                (sx * (float(c1["w_belt"]) - 0.002), float(c1["y_belt"]) + 0.008, float(c1["z"])),
                0.015, 0.012, bevel=0.002,
            )
        for k in range(len(roof_st) - 1):
            r0, r1 = roof_st[k], roof_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(r0["w_top"]) + 0.004), float(r0["y_top"]) - 0.024, float(r0["z"])),
                (sx * (float(r1["w_top"]) + 0.004), float(r1["y_top"]) - 0.024, float(r1["z"])),
                0.014, 0.012, bevel=0.002,
            )

    # 3) Sleek black mid-bumper aero impact strips wrapping front & rear bumpers
    w_fb = float(front_st["w_belt"]) * 2.0 + 0.044
    w_rb = float(rear_st["w_belt"]) * 2.0 + 0.044
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.052, z_f + float(fcfg["bumper_depth"]) * 0.86), (w_fb, 0.032, 0.020), bevel=0.004)
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.052, z_r - float(rcfg["bumper_depth"]) * 0.86), (w_rb, 0.032, 0.020), bevel=0.004)

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Audi100_Chrome_Trim", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Audi100_Trim_Matte", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build Audi 100 C3 (1990) facing strictly +Z forward and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_audi100_signature_trim(mats)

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
