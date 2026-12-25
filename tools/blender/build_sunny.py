"""NFS II: Pakistan — Nissan Sunny B13 / Sentra (1990) 3D Builder.

Original 1997 street-tribute stylized-realistic sculpted model built on top of
`tools/blender/nfs_style_lib.py` following `assets/models/STYLE_GUIDE.md`.

Proportions: [L, W, H] = [4.39, 1.69, 1.38] m
Signature cues:
  - Crisp, slightly boxy early-90s Japanese 3-box family sedan
  - Flat tidy hood with clean rectangular glass headlamps + flush amber corners
  - Horizontal 2-slat grille with chrome accent emblem & lower bumper air dam
  - Upright C-pillar, clean squared trunk deck, subtle black side rub strips
  - Tidy rectangular red/amber tail clusters bridged by a subtle chrome garnish
  - Factory 5-spoke silver alloy wheels, single chrome exhaust, KHI-90 plates
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_THIS_DIR = Path(__file__).resolve().parent
if str(_THIS_DIR) not in sys.path:
    sys.path.insert(0, str(_THIS_DIR))

import nfs_style_lib as lib  # noqa: E402


SPEC: Dict[str, Any] = {
    "id": "sunny",
    "name": "Nissan Sunny B13 1990",
    "dims": [4.39, 1.69, 1.38],
    "plate_text": "KHI-90",
    "plate_city": "KHI",
    "plate_style": "white",
    # Clean early-90s slate blue-silver metallic (Garages recolor dynamically)
    "paint_color": (0.58, 0.65, 0.72),
    "paint_metallic": 0.48,
    "paint_roughness": 0.19,
    # Authentic B13 stance (~2.43 m wheelbase)
    "wheel_z_front": 1.24,
    "wheel_z_rear": -1.19,
    "wheel_track_half": 0.735,
    "wheel_r": 0.285,
    "wheel_w": 0.175,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.020,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front), z=[-2.09, +2.09] + bumpers -> ~4.39 m
    "stations": [
        # Rear bumper valance / lower tail plane
        {
            "z": -2.09, "y_bot": 0.220, "y_belt": 0.805, "y_top": 0.830,
            "w_bot": 0.690, "w_mid": 0.770, "w_belt": 0.750, "w_top": 0.695,
            "crown": 0.012, "crease": 0.54, "rocker_lift": 0.030,
        },
        # Crisp squared trunk trailing edge
        {
            "z": -1.94, "y_bot": 0.195, "y_belt": 0.870, "y_top": 0.892,
            "w_bot": 0.720, "w_mid": 0.805, "w_belt": 0.778, "w_top": 0.722,
            "crown": 0.014, "crease": 0.52, "rocker_lift": 0.028,
        },
        # Flat squared B13 trunk deck mid
        {
            "z": -1.62, "y_bot": 0.172, "y_belt": 0.882, "y_top": 0.902,
            "w_bot": 0.742, "w_mid": 0.822, "w_belt": 0.790, "w_top": 0.732,
            "crown": 0.014, "crease": 0.50, "rocker_lift": 0.028,
        },
        # Rear backlight base (upright C-pillar start)
        {
            "z": -1.32, "y_bot": 0.160, "y_belt": 0.885, "y_top": 0.900,
            "w_bot": 0.748, "w_mid": 0.828, "w_belt": 0.796, "w_top": 0.736,
            "crown": 0.014, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Upright rear roof header
        {
            "z": -0.90, "y_bot": 0.155, "y_belt": 0.878, "y_top": 1.338,
            "w_bot": 0.752, "w_mid": 0.832, "w_belt": 0.798, "w_top": 0.630,
            "crown": 0.022, "crease": 0.46, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear door mid
        {
            "z": -0.44, "y_bot": 0.152, "y_belt": 0.866, "y_top": 1.354,
            "w_bot": 0.752, "w_mid": 0.835, "w_belt": 0.800, "w_top": 0.635,
            "crown": 0.024, "crease": 0.46, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / roof peak
        {
            "z": -0.02, "y_bot": 0.152, "y_belt": 0.854, "y_top": 1.354,
            "w_bot": 0.752, "w_mid": 0.835, "w_belt": 0.800, "w_top": 0.635,
            "crown": 0.024, "crease": 0.46, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header
        {
            "z": 0.36, "y_bot": 0.155, "y_belt": 0.840, "y_top": 1.336,
            "w_bot": 0.750, "w_mid": 0.830, "w_belt": 0.795, "w_top": 0.620,
            "crown": 0.022, "crease": 0.46, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Windshield base / crisp cowl
        {
            "z": 0.86, "y_bot": 0.160, "y_belt": 0.822, "y_top": 0.838,
            "w_bot": 0.746, "w_mid": 0.824, "w_belt": 0.790, "w_top": 0.725,
            "crown": 0.014, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front axle fender crest
        {
            "z": 1.24, "y_bot": 0.165, "y_belt": 0.785, "y_top": 0.808,
            "w_bot": 0.740, "w_mid": 0.818, "w_belt": 0.784, "w_top": 0.715,
            "crown": 0.014, "crease": 0.50, "rocker_lift": 0.028,
        },
        # Flat tidy B13 hood mid
        {
            "z": 1.62, "y_bot": 0.175, "y_belt": 0.740, "y_top": 0.764,
            "w_bot": 0.725, "w_mid": 0.800, "w_belt": 0.770, "w_top": 0.695,
            "crown": 0.014, "crease": 0.50, "rocker_lift": 0.028,
        },
        # Front hood brow taper
        {
            "z": 1.94, "y_bot": 0.192, "y_belt": 0.695, "y_top": 0.718,
            "w_bot": 0.700, "w_mid": 0.775, "w_belt": 0.750, "w_top": 0.670,
            "crown": 0.012, "crease": 0.52, "rocker_lift": 0.030,
        },
        # Upright rectangular headlamp plane
        {
            "z": 2.09, "y_bot": 0.215, "y_belt": 0.655, "y_top": 0.675,
            "w_bot": 0.675, "w_mid": 0.750, "w_belt": 0.730, "w_top": 0.648,
            "crown": 0.010, "crease": 0.56, "rocker_lift": 0.030,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.074,
        "c_width": 0.125,
        "d_width": 0.0,
        "b_z": -0.10,
        "b_blackout": True,
        "glass_inset": 0.014,
        "roof_crown": 0.024,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.275,
        "headlight_h": 0.108,
        "headlight_x": 0.485,
        "headlight_y": 0.545,
        "headlight_sweep": 0.010,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.585,
        "grille_h": 0.102,
        "grille_y": 0.545,
        "grille_slats": 2,
        "bumper_y": 0.345,
        "bumper_h": 0.165,
        "bumper_depth": 0.108,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.335,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.295,
        "taillight_h": 0.118,
        "taillight_x": 0.520,
        "taillight_y": 0.725,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.365,
        "bumper_h": 0.165,
        "bumper_depth": 0.108,
        "exhaust_count": 1,
        "exhaust_x": 0.420,
        "exhaust_r": 0.026,
        "plate_y": 0.690,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.72,
        "mirror_y": 0.875,
        "door_handles": True,
        "handle_zs": [0.02, -0.72],
        "fuel_flap": True,
        "fuel_z": -1.52,
        "fuel_y": 0.74,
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


def _add_sunny_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add B13 matte bumper impact strips, chrome trunk garnish bar & fender repeaters."""
    import bmesh

    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    amber_bm = bmesh.new()

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    z_f = float(raw_st[-1]["z"]) + 0.012
    z_r = float(raw_st[0]["z"]) - 0.012
    fcfg = SPEC["front"]
    rcfg = SPEC["rear"]

    # 1) Matte black mid-bumper rub molding wrapping front & rear bumpers
    wf = float(raw_st[-1]["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.048, z_f + float(fcfg["bumper_depth"]) * 0.86), (wf, 0.030, 0.018), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * (wf * 0.5 - 0.008), float(fcfg["bumper_y"]) + 0.048, z_f - 0.12), (0.018, 0.030, 0.28), bevel=0.003)

    wr = float(raw_st[0]["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.048, z_r - float(rcfg["bumper_depth"]) * 0.86), (wr, 0.030, 0.018), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * (wr * 0.5 - 0.008), float(rcfg["bumper_y"]) + 0.048, z_r + 0.12), (0.018, 0.030, 0.28), bevel=0.003)

    # 2) Subtle chrome rear trunk garnish strip & recessed emblem frame above plate
    lib._add_beveled_box_bm(chrome_bm, (0.0, 0.785, z_r - 0.010), (0.64, 0.018, 0.016), bevel=0.003)
    lib._add_beveled_box_bm(chrome_bm, (0.0, 0.822, z_r - 0.012), (0.052, 0.030, 0.010), bevel=0.002)

    # 3) Subtle chrome upper bar across the B13 horizontal grille
    lib._add_beveled_box_bm(chrome_bm, (0.0, float(fcfg["grille_y"]) + 0.022, z_f + 0.016), (float(fcfg["grille_w"]) * 0.94, 0.012, 0.014), bevel=0.002)

    # 4) Classic amber front-fender side repeater lenses
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(amber_bm, (sx * 0.822, 0.615, 0.94), (0.014, 0.026, 0.052), bevel=0.003)

    return {
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Sunny_Sig_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Sunny_Sig_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "amber_objs": [lib._finish_bmesh_object(amber_bm, "Sunny_Sig_Amber", mats["Amber_Signal"], sharp_angle_deg=42.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    if not lib._HAS_BPY:
        raise RuntimeError("build_sunny.py must be run inside Blender (`blender --background --python ...`).")

    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_sunny_signature_trim(mats)

    body_parts = body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"]
    lib._join_objects(body_parts, "Body_Paint", sharp_angle_deg=40.0)

    trim_parts = (
        body["trim_objs"]
        + [front["trim"], rear["trim"]]
        + front["trim_objs"]
        + rear["trim_objs"]
        + acc["trim_objs"]
        + sig["trim_objs"]
    )
    lib._join_objects(trim_parts, "Trim_Matte", sharp_angle_deg=38.0)

    chrome_parts = (
        [front["chrome"], rear["chrome"]]
        + front["chrome_objs"]
        + rear["chrome_objs"]
        + acc["chrome_objs"]
        + sig["chrome_objs"]
    )
    lib._join_objects(chrome_parts, "Chrome_Trim", sharp_angle_deg=42.0)

    lib._join_objects([front["amber"], rear["amber"]] + sig["amber_objs"], "Amber_Signals", sharp_angle_deg=42.0)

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
