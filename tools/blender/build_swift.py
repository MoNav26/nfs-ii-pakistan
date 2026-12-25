"""NFS II: Pakistan — Blender 4.5 LTS Builder: Suzuki Swift 2nd Gen (EA/SF413, 1990).

Original 1997 street-tribute smooth, rounded early-90s hot-hatch wedge.
Noticeably sleeker and rounder than the boxy Khyber: sculpted body-colored
bumpers with wide dark lower intake mouth, flush swept headlamps + wraparound
amber corners, side aero rocker skirts, compact hatch lip spoiler, rear wiper,
full-width dark rear hatch garnish, sporty 5-spoke alloys, ICT plates.

Run headlessly:
    blender --background --python tools/blender/build_swift.py
Exports:
    assets/models/swift.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Suzuki Swift 2nd gen (EA/SF413, 1990) — dims [L, W, H] = [3.75, 1.59, 1.35]
SPEC: Dict[str, Any] = {
    "id": "swift",
    "name": "Suzuki Swift (1990)",
    "dims": [3.75, 1.59, 1.35],
    "plate_text": "ICT-90",
    "plate_city": "ICT",
    "plate_style": "white",
    # Crisp 1990 Rally Red clearcoat (recolorable via Garage swatches)
    "paint_color": (0.76, 0.13, 0.14),
    "paint_metallic": 0.42,
    "paint_roughness": 0.19,
    # Compact go-kart EA/SF413 wheelbase (~2.265 m)
    "wheel_z_front": 1.135,
    "wheel_z_rear": -1.130,
    "wheel_track_half": 0.695,
    "wheel_r": 0.276,
    "wheel_w": 0.174,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.030,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "hatch",
    # 13 smooth rounded stations rear (-Z) -> front (+Z): sleek jellybean hatch wedge
    "stations": [
        {
            "z": -1.78, "y_bot": 0.215, "y_belt": 0.790, "y_top": 0.790,
            "w_bot": 0.655, "w_mid": 0.740, "w_belt": 0.710, "w_top": 0.655,
            "crown": 0.018, "crease": 0.30, "rocker_lift": 0.035,
        },
        {
            "z": -1.66, "y_bot": 0.190, "y_belt": 0.818, "y_top": 0.818,
            "w_bot": 0.690, "w_mid": 0.770, "w_belt": 0.735, "w_top": 0.668,
            "crown": 0.020, "crease": 0.28, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Swept rounded EA rear roof header
        {
            "z": -1.30, "y_bot": 0.165, "y_belt": 0.830, "y_top": 1.305,
            "w_bot": 0.708, "w_mid": 0.785, "w_belt": 0.745, "w_top": 0.585,
            "crown": 0.028, "crease": 0.26, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Over rear axle
        {
            "z": -1.13, "y_bot": 0.155, "y_belt": 0.828, "y_top": 1.320,
            "w_bot": 0.712, "w_mid": 0.790, "w_belt": 0.748, "w_top": 0.592,
            "crown": 0.030, "crease": 0.26, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Rear quarter mid
        {
            "z": -0.62, "y_bot": 0.148, "y_belt": 0.816, "y_top": 1.330,
            "w_bot": 0.715, "w_mid": 0.792, "w_belt": 0.750, "w_top": 0.598,
            "crown": 0.032, "crease": 0.24, "is_cabin": True, "rocker_lift": 0.028,
        },
        # B-pillar / roof peak
        {
            "z": -0.06, "y_bot": 0.148, "y_belt": 0.805, "y_top": 1.326,
            "w_bot": 0.715, "w_mid": 0.792, "w_belt": 0.750, "w_top": 0.598,
            "crown": 0.032, "crease": 0.24, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Front roof header (rounded aerodynamic windshield sweep)
        {
            "z": 0.24, "y_bot": 0.148, "y_belt": 0.792, "y_top": 1.300,
            "w_bot": 0.712, "w_mid": 0.788, "w_belt": 0.746, "w_top": 0.585,
            "crown": 0.026, "crease": 0.26, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Windshield cowl base
        {
            "z": 0.72, "y_bot": 0.148, "y_belt": 0.772, "y_top": 0.772,
            "w_bot": 0.708, "w_mid": 0.782, "w_belt": 0.740, "w_top": 0.688,
            "crown": 0.022, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.028,
        },
        # Smooth curved hood plateau
        {
            "z": 0.92, "y_bot": 0.152, "y_belt": 0.750, "y_top": 0.768,
            "w_bot": 0.705, "w_mid": 0.780, "w_belt": 0.738, "w_top": 0.684,
            "crown": 0.022, "crease": 0.28, "rocker_lift": 0.028,
        },
        # Over front axle
        {
            "z": 1.135, "y_bot": 0.158, "y_belt": 0.722, "y_top": 0.742,
            "w_bot": 0.700, "w_mid": 0.778, "w_belt": 0.734, "w_top": 0.678,
            "crown": 0.020, "crease": 0.28, "rocker_lift": 0.028,
        },
        # Tapered swept front fender
        {
            "z": 1.54, "y_bot": 0.180, "y_belt": 0.655, "y_top": 0.675,
            "w_bot": 0.665, "w_mid": 0.740, "w_belt": 0.706, "w_top": 0.648,
            "crown": 0.016, "crease": 0.32, "rocker_lift": 0.032,
        },
        # Sleek rounded EA nose edge
        {
            "z": 1.78, "y_bot": 0.205, "y_belt": 0.618, "y_top": 0.632,
            "w_bot": 0.625, "w_mid": 0.698, "w_belt": 0.672, "w_top": 0.618,
            "crown": 0.014, "crease": 0.38, "rocker_lift": 0.035,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.070,
        "c_width": 0.128,
        "d_width": 0.0,
        "b_z": -0.06,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.032,
        "drip_rails": False,
        "rhd": True,
    },
    "front": {
        "headlight_style": "slim",
        "headlight_w": 0.250,
        "headlight_h": 0.115,  # slim -> crisp 0.083 m flush swept lamps
        "headlight_x": 0.455,
        "headlight_y": 0.525,
        "headlight_sweep": 0.040,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.580,
        "grille_h": 0.080,
        "grille_y": 0.515,
        "grille_slats": 2,
        "bumper_y": 0.348,
        "bumper_h": 0.175,
        "bumper_depth": 0.086,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.305,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "bar",
        "taillight_w": 0.310,
        "taillight_h": 0.112,
        "taillight_x": 0.485,
        "taillight_y": 0.600,
        "light_bar": True,
        "chmsl": True,
        "bumper_y": 0.352,
        "bumper_h": 0.175,
        "bumper_depth": 0.086,
        "exhaust_count": 1,
        "exhaust_x": 0.400,
        "exhaust_r": 0.030,
        "plate_y": 0.375,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.56,
        "mirror_y": 0.835,
        "door_handles": True,
        "handle_zs": [0.06, -0.68],
        "fuel_flap": True,
        "fuel_z": -1.44,
        "fuel_y": 0.68,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": True,
        "antenna": True,
        "antenna_pos": "front_left",  # Authentic EA A-pillar whip keeps height compact
        "spoiler": "hatchLip",
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": False,
        "rub_strips": True,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_swift_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add Swift EA/SF413 lower bumper intake mouth, rocker skirts, bumper rub strips & rear garnish."""
    import bmesh

    body_bm = bmesh.new()
    trim_bm = bmesh.new()
    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st = raw_st[-1]
    rear_st = raw_st[0]
    fcfg = SPEC["front"]
    rcfg = SPEC["rear"]

    # 1) Sculpted body-colored sporty side rocker skirts between wheel arches
    arch_r = float(SPEC["wheel_r"]) + float(SPEC["arch_clearance"])
    z_r_end = float(SPEC["wheel_z_rear"]) + arch_r + 0.03
    z_f_end = float(SPEC["wheel_z_front"]) - arch_r - 0.03
    z_mid = (z_r_end + z_f_end) * 0.5
    skirt_len = z_f_end - z_r_end
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            body_bm,
            (sx * 0.728, 0.172, z_mid),
            (0.056, 0.068, skirt_len),
            bevel=0.012,
        )

    # 2) Wide dark lower bumper intake mouth + flanking small brake duct recesses
    z_f = float(front_st["z"]) + 0.012
    z_f_face = z_f + float(fcfg["bumper_depth"]) * 0.86 - 0.006
    lib._add_beveled_box_bm(trim_bm, (0.0, 0.275, z_f_face), (0.68, 0.072, 0.020), bevel=0.004)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * 0.47, 0.278, z_f_face - 0.008), (0.145, 0.064, 0.020), rot_y=-sx * 0.18, bevel=0.004)

    # 3) Subtle black mid-bumper rub strips wrapping front & rear bumpers (set cleanly behind plate)
    w_f_b = float(front_st["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]) + 0.048, z_f_face), (w_f_b * 0.94, 0.026, 0.016), bevel=0.003)
    z_r = float(rear_st["z"]) - 0.012
    z_r_face = z_r - float(rcfg["bumper_depth"]) * 0.86 + 0.006
    w_r_b = float(rear_st["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]) + 0.048, z_r_face), (w_r_b * 0.94, 0.026, 0.016), bevel=0.003)

    # 4) Dark rear hatch garnish frame around the full-width tail light bar
    tl_y = float(rcfg["taillight_y"])
    lib._add_beveled_box_bm(trim_bm, (0.0, tl_y, z_r + 0.003), (float(rcfg["taillight_x"]) * 2.0 + 0.06, 0.132, 0.022), bevel=0.004)

    return {
        "body_objs": [lib._finish_bmesh_object(body_bm, "Swift_Side_Skirts", mats["Body_Paint"], sharp_angle_deg=38.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Swift_Aero_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build Suzuki Swift EA/SF413 and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_swift_signature_trim(mats)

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
        [front["chrome"], rear["chrome"]] + front["chrome_objs"] + rear["chrome_objs"] + acc["chrome_objs"],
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
