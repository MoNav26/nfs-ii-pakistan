"""NFS II: Pakistan — Suzuki Bolan (Carry/Every ST90, 1993) 3D Builder.

Original 1997 street-tribute stylized-realistic sculpted model built on top of
`tools/blender/nfs_style_lib.py` following `assets/models/STYLE_GUIDE.md`.

Proportions: [L, W, H] = [3.20, 1.40, 1.84] m
Signature cues:
  - Narrow, tall flat-nose cab-over Pakistani microvan ("Carry Daba")
  - Huge steeply upright cab-over windshield & vertical side glass panels
  - Sliding-door track crease along the rear quarter sides
  - Iconic wide matte-black front mask framing square headlamps & slatted grille
  - Matte-black front/rear bumpers with rectangular front fog/indicator pods
  - Small 12" steel wheels, rear hatch wiper, KHI regional plates
  - Tubular chrome/matte roof luggage basket hitting exact 1.84 m height
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict

_THIS_DIR = Path(__file__).resolve().parent
if str(_THIS_DIR) not in sys.path:
    sys.path.insert(0, str(_THIS_DIR))

from nfs_style_lib import (
    _HAS_BPY,
    _add_beveled_box_bm,
    _finish_bmesh_object,
    _join_objects,
    build_accessories,
    build_fascia_front,
    build_fascia_rear,
    build_sculpted_body,
    build_wheel,
    finalize_and_export,
    make_materials,
    reset_scene,
)


SPEC: Dict[str, Any] = {
    "id": "bolan",
    "name": "Suzuki Bolan 1993",
    "dims": [3.20, 1.40, 1.84],
    "plate_text": "KHI-93",
    "plate_city": "KHI",
    "plate_style": "white",
    # Iconic Pakistani Bolan Pearl White (recolored dynamically by Garage swatches)
    "paint_color": (0.90, 0.91, 0.92),
    "paint_metallic": 0.24,
    "paint_roughness": 0.22,
    # Short cab-over stance: 1.84 m wheelbase, compact 12" steel wheels
    "wheel_z_front": 0.90,
    "wheel_z_rear": -0.94,
    "wheel_track_half": 0.605,
    "wheel_r": 0.255,
    "wheel_w": 0.145,
    "wheel_style": "steel",
    "rim_finish": "steel",
    "arch_clearance": 0.048,
    "arch_flare": 0.018,
    "subsurf_level": 1,
    "bumper_style": "matte",
    "body_style": "van",
    # 14 stations sorted rear -> front (z span -1.52..+1.52 + bumpers -> ~3.20 m)
    "stations": [
        # Rear flat vertical tailgate face
        {"z": -1.52, "y_bot": 0.22, "y_belt": 0.98, "y_top": 0.99, "w_bot": 0.605, "w_mid": 0.660, "w_belt": 0.655, "w_top": 0.605, "crown": 0.014, "crease": 0.55, "is_cabin": True, "rocker_lift": 0.03},
        # Rear roof header (nearly vertical tailgate glass)
        {"z": -1.44, "y_bot": 0.21, "y_belt": 0.98, "y_top": 1.675, "w_bot": 0.620, "w_mid": 0.678, "w_belt": 0.665, "w_top": 0.590, "crown": 0.024, "crease": 0.45, "is_cabin": True, "rocker_lift": 0.03},
        # Rear quarter panel
        {"z": -1.24, "y_bot": 0.19, "y_belt": 0.98, "y_top": 1.700, "w_bot": 0.630, "w_mid": 0.688, "w_belt": 0.672, "w_top": 0.600, "crown": 0.026, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Rear axle station
        {"z": -0.94, "y_bot": 0.18, "y_belt": 0.98, "y_top": 1.710, "w_bot": 0.632, "w_mid": 0.692, "w_belt": 0.675, "w_top": 0.605, "crown": 0.026, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Rear edge of sliding side door
        {"z": -0.58, "y_bot": 0.175, "y_belt": 0.98, "y_top": 1.712, "w_bot": 0.635, "w_mid": 0.695, "w_belt": 0.675, "w_top": 0.605, "crown": 0.026, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.03},
        # Mid sliding door (high flat van roof)
        {"z": -0.10, "y_bot": 0.175, "y_belt": 0.98, "y_top": 1.712, "w_bot": 0.635, "w_mid": 0.695, "w_belt": 0.675, "w_top": 0.605, "crown": 0.026, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.03},
        # Front edge of sliding door / B-pillar
        {"z": 0.36, "y_bot": 0.175, "y_belt": 0.98, "y_top": 1.710, "w_bot": 0.635, "w_mid": 0.695, "w_belt": 0.675, "w_top": 0.602, "crown": 0.026, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.03},
        # Front cab door mid
        {"z": 0.68, "y_bot": 0.18, "y_belt": 0.98, "y_top": 1.702, "w_bot": 0.630, "w_mid": 0.690, "w_belt": 0.670, "w_top": 0.594, "crown": 0.025, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Front axle directly beneath cab seats
        {"z": 0.90, "y_bot": 0.185, "y_belt": 0.975, "y_top": 1.690, "w_bot": 0.628, "w_mid": 0.686, "w_belt": 0.665, "w_top": 0.585, "crown": 0.024, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.03},
        # Front roof header / rounded brow above huge windshield
        {"z": 1.16, "y_bot": 0.20, "y_belt": 0.968, "y_top": 1.668, "w_bot": 0.622, "w_mid": 0.678, "w_belt": 0.655, "w_top": 0.570, "crown": 0.022, "crease": 0.45, "is_cabin": True, "rocker_lift": 0.03},
        # Windshield base / steep cab-over cowl
        {"z": 1.44, "y_bot": 0.22, "y_belt": 0.955, "y_top": 0.965, "w_bot": 0.612, "w_mid": 0.662, "w_belt": 0.642, "w_top": 0.600, "crown": 0.015, "crease": 0.55, "is_cabin": True, "rocker_lift": 0.03},
        # Short flat cab-over nose shelf
        {"z": 1.49, "y_bot": 0.23, "y_belt": 0.89, "y_top": 0.93, "w_bot": 0.602, "w_mid": 0.650, "w_belt": 0.630, "w_top": 0.592, "crown": 0.012, "crease": 0.58, "is_cabin": False, "rocker_lift": 0.03},
        # Flat nose vertical headlamp/grille plane
        {"z": 1.52, "y_bot": 0.24, "y_belt": 0.78, "y_top": 0.82, "w_bot": 0.585, "w_mid": 0.632, "w_belt": 0.616, "w_top": 0.578, "crown": 0.008, "crease": 0.62, "is_cabin": False, "rocker_lift": 0.03},
    ],
    "pillars": {
        "a_width": 0.058,
        "b_width": 0.072,
        "c_width": 0.095,
        "d_width": 0.078,
        "b_z": 0.42,
        "b_blackout": False,
        "d_z": -0.62,
        "glass_inset": 0.014,
        "roof_crown": 0.026,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.175,
        "headlight_h": 0.125,
        "headlight_x": 0.445,
        "headlight_y": 0.71,
        "headlight_sweep": 0.0,
        "corner_signal": False,  # Turn/fog lenses live in the matte-black bumper pods
        "grille_style": "slats_h",
        "grille_w": 0.56,
        "grille_h": 0.145,
        "grille_y": 0.71,
        "grille_slats": 3,
        "bumper_y": 0.37,
        "bumper_h": 0.175,
        "bumper_depth": 0.095,
        "air_dam": True,
        "fog_lamps": True,
        "fog_style": "rect",
        "plate_y": 0.37,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "vertical",
        "taillight_w": 0.19,
        "taillight_h": 0.16,
        "taillight_x": 0.555,
        "taillight_y": 0.62,
        "light_bar": False,
        "chmsl": False,
        "bumper_y": 0.37,
        "bumper_h": 0.155,
        "bumper_depth": 0.095,
        "exhaust_count": 1,
        "exhaust_x": 0.36,
        "exhaust_r": 0.024,
        "plate_y": 0.60,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 1.18,
        "mirror_y": 1.05,
        "door_handles": True,
        "handle_zs": [0.64, 0.22],
        "fuel_flap": True,
        "fuel_z": -0.78,
        "fuel_y": 0.66,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": True,
        "antenna": True,
        "antenna_pos": "front_left",
        "spoiler": None,
        "roof_rack": "basket",
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": True,
        "rub_strips": False,
        "pinstripe": None,
        "sliding_door_track": True,
    },
}


def _add_bolan_signature_trim(mats: Dict[str, Any]) -> Any:
    """Add Bolan's iconic continuous matte-black front headlamp/grille visor mask & door seams."""
    import bmesh

    bm = bmesh.new()
    # Continuous dark ST90 front mask uniting left/right square headlamps & center slatted grille
    _add_beveled_box_bm(bm, (0.0, 0.71, 1.522), (1.17, 0.185, 0.026), bevel=0.012, bevel_segments=1)
    # Brow tabs slightly lifting above the square headlamp buckets
    for sx in (-1.0, 1.0):
        _add_beveled_box_bm(bm, (sx * 0.445, 0.805, 1.524), (0.23, 0.028, 0.028), bevel=0.008)
    # Vertical sliding-door lower sill runner crease & center tailgate handle trim
    for sx in (-1.0, 1.0):
        _add_beveled_box_bm(bm, (sx * 0.692, 0.40, -0.10), (0.012, 0.022, 0.96), bevel=0.003)
    _add_beveled_box_bm(bm, (0.0, 0.82, -1.530), (0.14, 0.042, 0.020), bevel=0.004)
    return _finish_bmesh_object(bm, "Bolan_Signature_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0)


def build(out_glb: str | None = None, preview_dir: str | None = "scratch/previews") -> Dict[str, Any]:
    if not _HAS_BPY:
        raise RuntimeError("build_bolan.py must be run inside Blender (`blender --background --python ...`).")

    reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = make_materials(SPEC)

    body = build_sculpted_body(SPEC, mats)
    front = build_fascia_front(SPEC, mats)
    rear = build_fascia_rear(SPEC, mats)
    acc = build_accessories(SPEC, mats)
    sig_trim = _add_bolan_signature_trim(mats)

    body_parts = body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"]
    _join_objects(body_parts, "Body_Paint", sharp_angle_deg=40.0)

    trim_parts = (
        body["trim_objs"]
        + [front["trim"], rear["trim"], sig_trim]
        + front["trim_objs"]
        + rear["trim_objs"]
        + acc["trim_objs"]
    )
    _join_objects(trim_parts, "Trim_Matte", sharp_angle_deg=38.0)

    chrome_parts = [front["chrome"], rear["chrome"]] + front["chrome_objs"] + rear["chrome_objs"] + acc["chrome_objs"]
    _join_objects(chrome_parts, "Chrome_Trim", sharp_angle_deg=42.0)

    _join_objects([front["amber"], rear["amber"]], "Amber_Signals", sharp_angle_deg=42.0)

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
        _, cal = build_wheel(wname, wpos, wheel_r, wheel_w, w_style, mats)
        cal_objs.append(cal)
    _join_objects(cal_objs, "Brakes_Static", sharp_angle_deg=40.0)

    if out_glb is None:
        out_glb = str(Path(__file__).resolve().parents[2] / "assets" / "models" / f"{car_id}.glb")
    return finalize_and_export(car_id, dims, out_glb, preview_dir=preview_dir)


if __name__ == "__main__":
    build()
