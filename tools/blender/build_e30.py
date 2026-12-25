"""NFS II: Pakistan — Blender 4.5 LTS Builder: BMW 320i E30 (1990).

Original 1997 street-tribute stylized-realistic compact Euro sport saloon.
Signature cues:
  - Crisp boxy 3-box shark-nose rake & taut planted compact proportions
  - TALL vertical DUAL KIDNEY GRILLES centered between dark grille fascia
  - Twin-round QUAD headlamps (4 classic warm halogen lenses!)
  - Classic basketweave/mesh alloy wheels, subtle body-colored rear lip spoiler
  - Shadowline matte black window trim, black bumper rub strips, dual chrome tips
  - Iconic BMW Brilliant Red lacquer, LHR-90 regional Punjab plate

Run headlessly:
    blender --background --python tools/blender/build_e30.py
Exports:
    assets/models/e30.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic BMW 320i E30 (1990) — dims [L, W, H] = [4.32, 1.65, 1.38]
SPEC: Dict[str, Any] = {
    "id": "e30",
    "name": "BMW 320i E30 1990",
    "dims": [4.32, 1.65, 1.38],
    "plate_text": "LHR-90",
    "plate_city": "LHR",
    "plate_style": "white",
    # Iconic E30 Brilliant Red (Zinnoberrot/Brillantrot tribute)
    "paint_color": (0.76, 0.08, 0.08),
    "paint_metallic": 0.36,
    "paint_roughness": 0.17,
    # Taut sporty E30 wheelbase (~2.57 m)
    "wheel_z_front": 1.29,
    "wheel_z_rear": -1.28,
    "wheel_track_half": 0.720,
    "wheel_r": 0.288,
    "wheel_w": 0.195,
    "wheel_style": "mesh",  # Classic E30 BBS basketweave mesh alloys!
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.026,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): crisp boxy 3-box shark-nose rake
    "stations": [
        # Upright square E30 rear tail
        {
            "z": -2.06, "y_bot": 0.220, "y_belt": 0.840, "y_top": 0.860,
            "w_bot": 0.675, "w_mid": 0.745, "w_belt": 0.720, "w_top": 0.668,
            "crown": 0.012, "crease": 0.56, "rocker_lift": 0.028,
        },
        # Crisp trunk trailing lip
        {
            "z": -1.88, "y_bot": 0.195, "y_belt": 0.866, "y_top": 0.888,
            "w_bot": 0.700, "w_mid": 0.778, "w_belt": 0.748, "w_top": 0.692,
            "crown": 0.014, "crease": 0.54, "rocker_lift": 0.028,
        },
        # Compact squared deck mid
        {
            "z": -1.55, "y_bot": 0.175, "y_belt": 0.874, "y_top": 0.896,
            "w_bot": 0.720, "w_mid": 0.800, "w_belt": 0.768, "w_top": 0.708,
            "crown": 0.014, "crease": 0.52, "rocker_lift": 0.028,
        },
        # Backlight base / rear cabin boundary
        {
            "z": -1.16, "y_bot": 0.165, "y_belt": 0.876, "y_top": 0.892,
            "w_bot": 0.728, "w_mid": 0.808, "w_belt": 0.775, "w_top": 0.715,
            "crown": 0.013, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Upright crisp E30 rear roof header
        {
            "z": -0.74, "y_bot": 0.160, "y_belt": 0.874, "y_top": 1.345,
            "w_bot": 0.732, "w_mid": 0.814, "w_belt": 0.780, "w_top": 0.608,
            "crown": 0.024, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear door mid
        {
            "z": -0.32, "y_bot": 0.158, "y_belt": 0.866, "y_top": 1.356,
            "w_bot": 0.734, "w_mid": 0.816, "w_belt": 0.782, "w_top": 0.614,
            "crown": 0.025, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / roof peak
        {
            "z": 0.08, "y_bot": 0.158, "y_belt": 0.858, "y_top": 1.358,
            "w_bot": 0.734, "w_mid": 0.816, "w_belt": 0.782, "w_top": 0.614,
            "crown": 0.025, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header
        {
            "z": 0.44, "y_bot": 0.160, "y_belt": 0.848, "y_top": 1.342,
            "w_bot": 0.732, "w_mid": 0.812, "w_belt": 0.778, "w_top": 0.600,
            "crown": 0.022, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Windshield base / crisp cowl
        {
            "z": 0.86, "y_bot": 0.165, "y_belt": 0.838, "y_top": 0.855,
            "w_bot": 0.728, "w_mid": 0.808, "w_belt": 0.774, "w_top": 0.708,
            "crown": 0.016, "crease": 0.52, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front axle boxy fender crest
        {
            "z": 1.29, "y_bot": 0.172, "y_belt": 0.812, "y_top": 0.838,
            "w_bot": 0.722, "w_mid": 0.802, "w_belt": 0.768, "w_top": 0.698,
            "crown": 0.018, "crease": 0.54, "rocker_lift": 0.028,
        },
        # Long athletic hood section
        {
            "z": 1.70, "y_bot": 0.184, "y_belt": 0.772, "y_top": 0.798,
            "w_bot": 0.706, "w_mid": 0.786, "w_belt": 0.754, "w_top": 0.684,
            "crown": 0.018, "crease": 0.54, "rocker_lift": 0.028,
        },
        # Crisp shark-nose lead-in
        {
            "z": 1.98, "y_bot": 0.198, "y_belt": 0.735, "y_top": 0.758,
            "w_bot": 0.684, "w_mid": 0.762, "w_belt": 0.738, "w_top": 0.668,
            "crown": 0.014, "crease": 0.58, "rocker_lift": 0.030,
        },
        # Upright E30 shark-nose front face
        {
            "z": 2.08, "y_bot": 0.212, "y_belt": 0.715, "y_top": 0.734,
            "w_bot": 0.668, "w_mid": 0.745, "w_belt": 0.724, "w_top": 0.654,
            "crown": 0.010, "crease": 0.62, "rocker_lift": 0.030,
        },
    ],
    "pillars": {
        "a_width": 0.050,
        "b_width": 0.068,
        "c_width": 0.122,  # Iconic wide boxy E30 C-pillar
        "d_width": 0.0,
        "b_z": 0.00,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.024,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        # Signature quad twin-round headlamps!
        "headlight_style": "twin_round",
        "headlight_w": 0.260,
        "headlight_h": 0.132,
        "headlight_x": 0.455,
        "headlight_y": 0.585,
        "headlight_sweep": 0.0,
        "corner_signal": False,  # E30 signals sit cleanly on the front bumper below!
        "grille_style": "slats_h",
        "grille_w": 1.240,  # Continuous full-width dark BMW E30 grille mask across entire nose
        "grille_h": 0.175,
        "grille_y": 0.585,
        "grille_slats": 3,
        "bumper_y": 0.345,
        "bumper_h": 0.145,
        "bumper_depth": 0.120,
        "air_dam": True,
        "fog_lamps": True,
        "fog_style": "rect",
        "plate_y": 0.335,
        "emblem_chrome": False,  # Replaced by iconic dual kidney grilles!
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.310,
        "taillight_h": 0.125,
        "taillight_x": 0.485,
        "taillight_y": 0.655,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.355,
        "bumper_h": 0.145,
        "bumper_depth": 0.120,
        "exhaust_count": 2,
        "exhaust_x": 0.360,
        "exhaust_r": 0.028,
        "plate_y": 0.640,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.68,
        "mirror_y": 0.905,
        "door_handles": True,
        "handle_zs": [0.12, -0.58],
        "fuel_flap": True,
        "fuel_z": -1.48,
        "fuel_y": 0.72,
        "fuel_side": -1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "rear_left",
        "spoiler": None,  # Custom flush seated E30 iS trunk lip added in _add_e30_signature_trim
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": False,
        "rub_strips": True,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_e30_signature_trim(mats: Dict[str, Any]) -> Dict[str, Any]:
    """Add iconic tall E30 dual kidney grilles, front bumper turn signals, shadowline strips, and Hofmeister kink."""
    import bmesh

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st, rear_st = raw_st[-1], raw_st[0]
    z_f = float(front_st["z"]) + 0.014
    z_r = float(rear_st["z"]) - 0.014
    fcfg, rcfg = SPEC["front"], SPEC["rear"]

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()
    amber_bm = bmesh.new()

    # 1) Iconic tall vertical DUAL KIDNEY GRILLES protruding slightly forward on the nose center
    kw, kh, ky = 0.092, 0.220, float(fcfg["grille_y"]) + 0.012
    kz = z_f + 0.032
    for sx in (-1.0, 1.0):
        kx = sx * 0.064
        # Outer chrome kidney ring frame
        for sy in (-1.0, 1.0):
            lib._add_beveled_box_bm(chrome_bm, (kx, ky + sy * kh * 0.48, kz), (kw, 0.016, 0.026), bevel=0.005)
        for ex in (-1.0, 1.0):
            lib._add_beveled_box_bm(chrome_bm, (kx + ex * kw * 0.46, ky, kz), (0.015, kh, 0.026), bevel=0.005)
        # Recessed dark vertical slats inside each kidney
        lib._add_beveled_box_bm(trim_bm, (kx, ky, kz - 0.006), (kw - 0.018, kh - 0.022, 0.020), bevel=0.002)
        for si in range(5):
            st_x = kx + ((si / 4.0) * 2.0 - 1.0) * (kw * 0.30)
            lib._add_beveled_box_bm(trim_bm, (st_x, ky, kz + 0.005), (0.008, kh - 0.032, 0.014), bevel=0.001)

    # Roundel badge sitting right above the twin kidneys
    lib._add_cylinder_bm(chrome_bm, (0.0, ky + kh * 0.5 + 0.036, z_f + 0.014), 0.028, 0.028, 0.010, segments=14, axis="z")

    # 2) Signature E30 amber corner turn signals recessed cleanly into the front bumper
    bump_z = z_f + float(fcfg["bumper_depth"]) * 0.88
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(amber_bm, (sx * 0.515, float(fcfg["bumper_y"]) + 0.030, bump_z), (0.125, 0.038, 0.018), bevel=0.004)

    # 3) Matte black bumper impact strips (front & rear) + subtle front IS chin splitter lip
    w_fb = float(front_st["w_belt"]) * 2.0 + 0.044
    w_rb = float(rear_st["w_belt"]) * 2.0 + 0.044
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.030, bump_z - 0.004), (w_fb, 0.034, 0.018), bevel=0.004)
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.030, z_r - float(rcfg["bumper_depth"]) * 0.88), (w_rb, 0.034, 0.018), bevel=0.004)
    # Lower subtle sport front chin lip spoiler
    lib._add_beveled_box_bm(trim_bm, (0.0, float(front_st["y_bot"]) + 0.010, z_f + 0.055), (w_fb * 0.94, 0.034, 0.095), bevel=0.008)

    # 4) Subtle forward-leaning hood center crease line + Hofmeister-kink C-pillar trim wedge
    lib._add_strut_bm(trim_bm, (0.0, 0.838, 0.92), (0.0, 0.735, 2.02), 0.012, 0.008, bevel=0.001)
    for sx in (-1.0, 1.0):
        # Hofmeister-kink crisp dark trim notch at lower rear C-pillar window corner
        lib._add_strut_bm(trim_bm, (sx * 0.752, 0.892, -1.04), (sx * 0.768, 0.960, -0.94), 0.022, 0.024, bevel=0.002)

    # 5) Flush-seated E30 iS rear trunk lip spoiler (zero gap against decklid)
    body_bm = bmesh.new()
    lib._add_beveled_box_bm(body_bm, (0.0, 0.884, -1.96), (1.41, 0.044, 0.140), rot_x=-0.06, bevel=0.010, bevel_segments=1)

    return {
        "body_objs": [lib._finish_bmesh_object(body_bm, "E30_Trunk_Lip", mats["Body_Paint"], sharp_angle_deg=38.0)],
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "E30_Chrome_Kidneys", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "E30_Trim_Matte", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "amber": lib._finish_bmesh_object(amber_bm, "E30_Amber_Bumper", mats["Amber_Signal"], sharp_angle_deg=42.0),
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build BMW 320i E30 (1990) and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_e30_signature_trim(mats)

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
        [front["amber"], rear["amber"], sig["amber"]],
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
