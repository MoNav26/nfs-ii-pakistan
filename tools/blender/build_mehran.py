"""Suzuki Mehran (Alto CA71/SB308, 1992) — Original 1997 street-tribute Blender builder.

Chassis reference: 3.30 m L x 1.40 m W x 1.41 m H, 2.175 m wheelbase, FWD kei hatch.
Distinctive cues: taller upright 2nd-gen iconic Pakistani kei hatch, flatter sides,
crisp horizontal slatted grille, twin rectangular headlamps with amber corners,
matte black bumpers, steel wheels, rear wiper, subtle red pinstripe, LHR plates.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nfs_style_lib import build_car_from_spec


SPEC = {
    "id": "mehran",
    "name": "Suzuki Mehran (1992)",
    "dims": [3.30, 1.40, 1.41],
    "plate_text": "LHR-92",
    "plate_city": "LHR",
    "plate_style": "white",
    # Iconic Suzuki pearl off-white with subtle red street pinstripe
    "paint_color": (0.92, 0.90, 0.85),
    "paint_metallic": 0.16,
    "paint_roughness": 0.22,
    "wheel_z_front": 1.09,
    "wheel_z_rear": -1.085,
    "wheel_track_half": 0.610,
    "wheel_r": 0.260,
    "wheel_w": 0.145,
    "wheel_style": "steel",
    "rim_finish": "steel",
    "arch_clearance": 0.046,
    "arch_flare": 0.025,
    "subsurf_level": 1,
    "bumper_style": "matte",
    "body_style": "hatch",
    # 12 lofted stations rear (-Z) -> front (+Z); noticeably taller upright cabin than FX
    "stations": [
        {"z": -1.55, "y_bot": 0.23, "y_belt": 0.80, "y_top": 0.80, "w_bot": 0.58, "w_mid": 0.65, "w_belt": 0.64, "w_top": 0.59, "crown": 0.010, "crease": 0.60, "is_cabin": False, "rocker_lift": 0.04},
        {"z": -1.49, "y_bot": 0.20, "y_belt": 0.82, "y_top": 0.82, "w_bot": 0.61, "w_mid": 0.675, "w_belt": 0.655, "w_top": 0.60, "crown": 0.010, "crease": 0.55, "is_cabin": True,  "rocker_lift": 0.035},
        # Tall upright rear hatch header
        {"z": -1.30, "y_bot": 0.18, "y_belt": 0.83, "y_top": 1.375, "w_bot": 0.625, "w_mid": 0.685, "w_belt": 0.66, "w_top": 0.55, "crown": 0.020, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.03},
        # Over rear axle
        {"z": -1.085, "y_bot": 0.165, "y_belt": 0.83, "y_top": 1.385, "w_bot": 0.625, "w_mid": 0.685, "w_belt": 0.66, "w_top": 0.555, "crown": 0.024, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Rear door
        {"z": -0.60, "y_bot": 0.16, "y_belt": 0.825, "y_top": 1.39, "w_bot": 0.625, "w_mid": 0.688, "w_belt": 0.662, "w_top": 0.56, "crown": 0.026, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.03},
        # B-pillar upright cabin center
        {"z": -0.06, "y_bot": 0.16, "y_belt": 0.82, "y_top": 1.39, "w_bot": 0.625, "w_mid": 0.688, "w_belt": 0.662, "w_top": 0.56, "crown": 0.026, "crease": 0.40, "is_cabin": True, "rocker_lift": 0.03},
        # Front roof header (slightly taller and more upright than SS80)
        {"z":  0.22, "y_bot": 0.16, "y_belt": 0.81, "y_top": 1.375, "w_bot": 0.625, "w_mid": 0.685, "w_belt": 0.66, "w_top": 0.55, "crown": 0.020, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Windshield cowl base
        {"z":  0.64, "y_bot": 0.16, "y_belt": 0.80, "y_top": 0.80, "w_bot": 0.62, "w_mid": 0.685, "w_belt": 0.66, "w_top": 0.625, "crown": 0.015, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.03},
        # Shorter, gently rounded CA71 hood
        {"z":  0.84, "y_bot": 0.165, "y_belt": 0.785, "y_top": 0.80, "w_bot": 0.62, "w_mid": 0.685, "w_belt": 0.66, "w_top": 0.625, "crown": 0.018, "crease": 0.42, "is_cabin": False, "rocker_lift": 0.03},
        # Over front axle
        {"z":  1.09, "y_bot": 0.17, "y_belt": 0.76, "y_top": 0.775, "w_bot": 0.615, "w_mid": 0.685, "w_belt": 0.658, "w_top": 0.62, "crown": 0.018, "crease": 0.42, "is_cabin": False, "rocker_lift": 0.03},
        # Rounded front corner taper
        {"z":  1.39, "y_bot": 0.195, "y_belt": 0.725, "y_top": 0.735, "w_bot": 0.595, "w_mid": 0.668, "w_belt": 0.65, "w_top": 0.61, "crown": 0.016, "crease": 0.48, "is_cabin": False, "rocker_lift": 0.035},
        # Crisp upright nose face
        {"z":  1.55, "y_bot": 0.22, "y_belt": 0.70, "y_top": 0.705, "w_bot": 0.57, "w_mid": 0.65, "w_belt": 0.642, "w_top": 0.60, "crown": 0.012, "crease": 0.60, "is_cabin": False, "rocker_lift": 0.04},
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.072,
        "c_width": 0.118,
        "d_width": 0.0,
        "b_z": -0.06,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.026,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.22,
        "headlight_h": 0.125,
        "headlight_x": 0.445,
        "headlight_y": 0.575,
        "headlight_sweep": 0.010,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.61,
        "grille_h": 0.13,
        "grille_y": 0.575,
        "grille_slats": 3,
        "bumper_y": 0.34,
        "bumper_h": 0.155,
        "bumper_depth": 0.105,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.325,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.27,
        "taillight_h": 0.115,
        "taillight_x": 0.45,
        "taillight_y": 0.585,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.35,
        "bumper_h": 0.155,
        "bumper_depth": 0.105,
        "exhaust_count": 1,
        "exhaust_x": 0.35,
        "exhaust_r": 0.025,
        "plate_y": 0.54,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.50,
        "mirror_y": 0.855,
        "door_handles": True,
        "handle_zs": [0.06, -0.68],
        "fuel_flap": True,
        "fuel_z": -1.33,
        "fuel_y": 0.68,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": True,
        "antenna": True,
        "antenna_pos": "front_left",
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": False,
        "rub_strips": True,
        # Subtle iconic crimson side pinstripe
        "pinstripe": (0.76, 0.14, 0.16),
        "sliding_door_track": False,
    },
}


if __name__ == "__main__":
    build_car_from_spec(SPEC, preview_dir="scratch/previews")
