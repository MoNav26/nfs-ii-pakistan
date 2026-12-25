"""NFS II: Pakistan — Mitsubishi Pajero L040/V20 (1990) 3D Builder.

Original 1997 street-tribute stylized-realistic sculpted model built on top of
`tools/blender/nfs_style_lib.py` following `assets/models/STYLE_GUIDE.md`.

Proportions: [L, W, H] = [4.64, 1.78, 1.87] m
Signature cues:
  - Tall commanding boxy 4-door 4x4 SUV stance with generous ground clearance
  - Iconic two-tone deep forest green body + metallic silver lower cladding
  - Bold bolted matte-black fender flares, side running boards & mudflaps
  - Tubular matte-black front bullbar/nudge guard with twin round fog lamps
  - Upright rectangular headlamps, amber corners & chrome-accent slatted grille
  - Subtle turbo-diesel hood scoop, roof rack rails & full-size tailgate spare tire
  - Vertical rear tail lamp stacks, chunky rally alloy wheels, PEW-90 plates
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
    "id": "pajero",
    "name": "Mitsubishi Pajero 1990",
    "dims": [4.64, 1.78, 1.87],
    "plate_text": "PEW-90",
    "plate_city": "PEW",
    "plate_style": "white",
    # Iconic deep Pajero forest green (two-tone silver lower cladding added below)
    "paint_color": (0.09, 0.25, 0.16),
    "paint_metallic": 0.42,
    "paint_roughness": 0.20,
    # Commanding tall 4x4 wheelbase (~2.69 m) & chunky SUV wheels
    "wheel_z_front": 1.38,
    "wheel_z_rear": -1.31,
    "wheel_track_half": 0.770,
    "wheel_r": 0.370,
    "wheel_w": 0.225,
    "wheel_style": "rally",
    "rim_finish": "alloy",
    "arch_clearance": 0.060,
    "arch_flare": 0.032,
    "subsurf_level": 1,
    "bumper_style": "matte",
    "body_style": "suv",
    # 13 lofted stations (rear -> front), z=[-2.09, +2.07] + spare tire & bullbar -> ~4.64 m
    "stations": [
        # Upright flat rear tailgate
        {
            "z": -2.09, "y_bot": 0.340, "y_belt": 1.115, "y_top": 1.125,
            "w_bot": 0.755, "w_mid": 0.815, "w_belt": 0.810, "w_top": 0.755,
            "crown": 0.014, "crease": 0.60, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Rear roof header (boxy tall SUV back glass)
        {
            "z": -1.96, "y_bot": 0.320, "y_belt": 1.115, "y_top": 1.775,
            "w_bot": 0.768, "w_mid": 0.825, "w_belt": 0.818, "w_top": 0.735,
            "crown": 0.022, "crease": 0.54, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Cargo quarter panel
        {
            "z": -1.62, "y_bot": 0.305, "y_belt": 1.110, "y_top": 1.788,
            "w_bot": 0.775, "w_mid": 0.832, "w_belt": 0.824, "w_top": 0.742,
            "crown": 0.024, "crease": 0.52, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Rear axle station
        {
            "z": -1.31, "y_bot": 0.295, "y_belt": 1.105, "y_top": 1.790,
            "w_bot": 0.778, "w_mid": 0.835, "w_belt": 0.826, "w_top": 0.745,
            "crown": 0.024, "crease": 0.52, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Rear door / D-pillar station
        {
            "z": -0.78, "y_bot": 0.290, "y_belt": 1.100, "y_top": 1.790,
            "w_bot": 0.778, "w_mid": 0.836, "w_belt": 0.826, "w_top": 0.745,
            "crown": 0.024, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.032,
        },
        # B-pillar / center cabin
        {
            "z": -0.10, "y_bot": 0.290, "y_belt": 1.095, "y_top": 1.788,
            "w_bot": 0.778, "w_mid": 0.836, "w_belt": 0.826, "w_top": 0.745,
            "crown": 0.024, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Front roof header (classic steep commanding windshield)
        {
            "z": 0.50, "y_bot": 0.295, "y_belt": 1.088, "y_top": 1.772,
            "w_bot": 0.775, "w_mid": 0.832, "w_belt": 0.822, "w_top": 0.728,
            "crown": 0.022, "crease": 0.54, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Windshield base / tall SUV cowl
        {
            "z": 0.86, "y_bot": 0.300, "y_belt": 1.078, "y_top": 1.090,
            "w_bot": 0.772, "w_mid": 0.828, "w_belt": 0.816, "w_top": 0.765,
            "crown": 0.020, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.032,
        },
        # Rear boxy hood
        {
            "z": 1.12, "y_bot": 0.305, "y_belt": 1.055, "y_top": 1.095,
            "w_bot": 0.768, "w_mid": 0.824, "w_belt": 0.812, "w_top": 0.752,
            "crown": 0.020, "crease": 0.56, "rocker_lift": 0.032,
        },
        # Front axle fender crest
        {
            "z": 1.38, "y_bot": 0.305, "y_belt": 1.032, "y_top": 1.072,
            "w_bot": 0.765, "w_mid": 0.820, "w_belt": 0.806, "w_top": 0.742,
            "crown": 0.020, "crease": 0.56, "rocker_lift": 0.032,
        },
        # Forward hood shoulder
        {
            "z": 1.78, "y_bot": 0.320, "y_belt": 1.005, "y_top": 1.042,
            "w_bot": 0.755, "w_mid": 0.810, "w_belt": 0.796, "w_top": 0.728,
            "crown": 0.018, "crease": 0.58, "rocker_lift": 0.032,
        },
        # Upright Pajero grille brow
        {
            "z": 2.02, "y_bot": 0.340, "y_belt": 0.980, "y_top": 1.012,
            "w_bot": 0.740, "w_mid": 0.796, "w_belt": 0.785, "w_top": 0.715,
            "crown": 0.014, "crease": 0.62, "rocker_lift": 0.032,
        },
        # Front headlamp/grille plane
        {
            "z": 2.07, "y_bot": 0.360, "y_belt": 0.945, "y_top": 0.972,
            "w_bot": 0.728, "w_mid": 0.784, "w_belt": 0.774, "w_top": 0.702,
            "crown": 0.012, "crease": 0.64, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.062,
        "b_width": 0.082,
        "c_width": 0.120,
        "d_width": 0.088,
        "b_z": -0.06,
        "b_blackout": True,
        "d_z": -1.04,
        "glass_inset": 0.014,
        "roof_crown": 0.024,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.255,
        "headlight_h": 0.145,
        "headlight_x": 0.525,
        "headlight_y": 0.805,
        "headlight_sweep": 0.006,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.675,
        "grille_h": 0.195,
        "grille_y": 0.805,
        "grille_slats": 3,
        "bumper_y": 0.505,
        "bumper_h": 0.155,
        "bumper_depth": 0.120,
        "air_dam": False,
        "fog_lamps": False,  # Twin rally round fogs mounted on the tubular bullbar!
        "plate_y": 0.495,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "vertical",
        "taillight_w": 0.240,
        "taillight_h": 0.195,
        "taillight_x": 0.680,
        "taillight_y": 0.785,
        "light_bar": False,
        "chmsl": False,
        "bumper_y": 0.490,
        "bumper_h": 0.150,
        "bumper_depth": 0.118,
        "exhaust_count": 1,
        "exhaust_x": 0.480,
        "exhaust_r": 0.032,
        "plate_y": 0.490,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.64,
        "mirror_y": 1.165,
        "door_handles": True,
        "handle_zs": [0.06, -0.78],
        "fuel_flap": True,
        "fuel_z": -1.72,
        "fuel_y": 0.90,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": True,
        "antenna": True,
        "antenna_pos": "front_left",
        "spoiler": None,
        "roof_rack": "rails",
        "spare_tire": True,
        "spare_radius": 0.360,
        "spare_width": 0.215,
        "spare_y": 1.120,
        "fender_flares": True,
        "mudflaps": True,
        "rub_strips": False,
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_pajero_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add Pajero two-tone silver cladding, side running boards, hood scoop, bullbar & rally fogs."""
    import bmesh

    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    head_bm = bmesh.new()
    body_bm = bmesh.new()
    silver_mat = lib._make_pbr_mat(
        "TwoTone_Silver",
        lib._hex_to_rgb_lin("#b8c0ca"),
        metallic=0.62,
        roughness=0.28,
        coat=0.75,
        coat_rough=0.08,
    )
    silver_bm = bmesh.new()

    # 1) Iconic Pajero two-tone metallic silver lower door/quarter cladding panels
    for sx in (-1.0, 1.0):
        # Center door cladding between front & rear wheel flares
        lib._add_beveled_box_bm(silver_bm, (sx * 0.835, 0.505, 0.04), (0.032, 0.310, 1.78), bevel=0.008)
        # Rear quarter lower cladding behind rear arch (aligned flush with center band)
        lib._add_beveled_box_bm(silver_bm, (sx * 0.818, 0.515, -1.91), (0.028, 0.285, 0.38), bevel=0.006)
        # Front fender lower cladding ahead of front arch (aligned flush with center band)
        lib._add_beveled_box_bm(silver_bm, (sx * 0.808, 0.525, 1.94), (0.028, 0.265, 0.28), bevel=0.006)

    # 2) Rugged side step running boards below doors
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * 0.875, 0.295, 0.04), (0.115, 0.038, 1.72), bevel=0.008)
        lib._add_beveled_box_bm(silver_bm, (sx * 0.922, 0.295, 0.04), (0.022, 0.028, 1.70), bevel=0.004)

    # 3) Turbo-diesel hood intercooler scoop (signature Pajero silhouette cue!)
    lib._add_beveled_box_bm(body_bm, (0.0, 1.095, 1.46), (0.44, 0.056, 0.42), rot_x=-0.06, bevel=0.012, bevel_segments=2)
    lib._add_beveled_box_bm(trim_bm, (0.0, 1.095, 1.665), (0.34, 0.032, 0.024), bevel=0.004)

    # 4) Tubular matte-black front bullbar / nudge guard framing the grille (clear of Plate_Front)
    z_bar = 2.295
    for sx in (-1.0, 1.0):
        # Inner main vertical A-bar uprights
        lib._add_strut_bm(trim_bm, (sx * 0.34, 0.49, 2.15), (sx * 0.34, 0.54, z_bar), 0.036, 0.036, bevel=0.005)
        lib._add_strut_bm(trim_bm, (sx * 0.34, 0.54, z_bar), (sx * 0.34, 0.93, z_bar), 0.038, 0.038, bevel=0.006)
        # Outer wraparound headlamp guard uprights
        lib._add_strut_bm(trim_bm, (sx * 0.68, 0.62, z_bar - 0.03), (sx * 0.68, 0.90, z_bar - 0.03), 0.028, 0.028, bevel=0.004)
        lib._add_strut_bm(trim_bm, (sx * 0.68, 0.62, z_bar - 0.03), (sx * 0.68, 0.54, 2.12), 0.026, 0.026, bevel=0.004)
    # Horizontal crossbars across grille & headlamps
    lib._add_strut_bm(trim_bm, (-0.34, 0.93, z_bar), (0.34, 0.93, z_bar), 0.038, 0.038, bevel=0.006)
    lib._add_strut_bm(trim_bm, (-0.68, 0.90, z_bar - 0.03), (0.68, 0.90, z_bar - 0.03), 0.028, 0.028, bevel=0.004)
    lib._add_strut_bm(trim_bm, (-0.68, 0.64, z_bar - 0.03), (0.68, 0.64, z_bar - 0.03), 0.030, 0.030, bevel=0.004)

    # 5) Twin round rally fog lamps mounted on the bullbar crossbar
    for sx in (-1.0, 1.0):
        fx = sx * 0.21
        fy = 0.725
        fz = z_bar + 0.018
        lib._add_cylinder_bm(trim_bm, (fx, fy, fz - 0.014), 0.074, 0.072, 0.044, segments=16, axis="z")
        lib._add_cylinder_bm(chrome_bm, (fx, fy, fz + 0.004), 0.068, 0.068, 0.014, segments=16, axis="z")
        lib._add_cylinder_bm(head_bm, (fx, fy, fz + 0.012), 0.060, 0.056, 0.018, segments=16, axis="z")

    # 6) Bright chrome horizontal accent bars & surround trim on the Pajero grille
    z_f = 2.082
    for dy in (-0.095, 0.0, 0.095):
        lib._add_beveled_box_bm(chrome_bm, (0.0, 0.805 + dy, z_f + 0.014), (0.69, 0.014, 0.016), bevel=0.002)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (sx * 0.345, 0.805, z_f + 0.014), (0.016, 0.205, 0.016), bevel=0.002)

    return {
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Pajero_Sig_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Pajero_Sig_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "head_objs": [lib._finish_bmesh_object(head_bm, "Pajero_Fog_Lamps", mats["Headlights"], sharp_angle_deg=45.0)],
        "body_objs": [lib._finish_bmesh_object(body_bm, "Pajero_Hood_Scoop", mats["Body_Paint"], sharp_angle_deg=38.0)],
        "extra_objs": [lib._finish_bmesh_object(silver_bm, "Cladding_TwoTone", silver_mat, sharp_angle_deg=40.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    if not lib._HAS_BPY:
        raise RuntimeError("build_pajero.py must be run inside Blender (`blender --background --python ...`).")

    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_pajero_signature_trim(mats)

    body_parts = body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"] + sig["body_objs"]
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

    # Fold bullbar fog lamps cleanly into standardized Headlights node so lamps illuminate together!
    lib._join_objects([front["headlights"]] + sig["head_objs"], "Headlights", sharp_angle_deg=45.0)
    lib._join_objects([front["amber"], rear["amber"]], "Amber_Signals", sharp_angle_deg=42.0)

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
