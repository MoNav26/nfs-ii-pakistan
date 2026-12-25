"""Suzuki Khyber (Cultus SA310 Mk1, 1990) — Original 1997 street-tribute Blender builder.

Chassis reference: 3.67 m L x 1.55 m W x 1.35 m H, 2.32 m wheelbase, FWD 5-door hatch.
Distinctive cues: crisp 80s boxy compact 5-door hatchback, noticeably wider & longer
stance than FX/Mehran, sloping wedge nose, slim horizontal grille, matte black bumpers,
classic alloy wheels, small hatch lip spoiler, rear wiper, KHI plates.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nfs_style_lib import build_car_from_spec


SPEC = {
    "id": "khyber",
    "name": "Suzuki Khyber (1990)",
    "dims": [3.67, 1.55, 1.35],
    "plate_text": "KHI-90",
    "plate_city": "KHI",
    "plate_style": "white",
    # Crisp 1990 slate steel-blue metallic lacquer
    "paint_color": (0.36, 0.48, 0.60),
    "paint_metallic": 0.46,
    "paint_roughness": 0.21,
    "wheel_z_front": 1.15,
    "wheel_z_rear": -1.17,
    "wheel_track_half": 0.675,
    "wheel_r": 0.270,
    "wheel_w": 0.160,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.028,
    "subsurf_level": 1,
    "bumper_style": "matte",
    "body_style": "hatch",
    # 13 lofted stations rear (-Z) -> front (+Z); wider low-slung crisp 80s wedge
    "stations": [
        {"z": -1.72, "y_bot": 0.225, "y_belt": 0.78, "y_top": 0.78, "w_bot": 0.65, "w_mid": 0.72, "w_belt": 0.70, "w_top": 0.65, "crown": 0.010, "crease": 0.62, "is_cabin": False, "rocker_lift": 0.04},
        {"z": -1.64, "y_bot": 0.20, "y_belt": 0.80, "y_top": 0.80, "w_bot": 0.68, "w_mid": 0.745, "w_belt": 0.72, "w_top": 0.66, "crown": 0.012, "crease": 0.56, "is_cabin": True,  "rocker_lift": 0.035},
        # Rear roof header (sleek angled hatch)
        {"z": -1.32, "y_bot": 0.175, "y_belt": 0.81, "y_top": 1.315, "w_bot": 0.695, "w_mid": 0.755, "w_belt": 0.725, "w_top": 0.585, "crown": 0.018, "crease": 0.46, "is_cabin": True, "rocker_lift": 0.03},
        # Over rear axle
        {"z": -1.17, "y_bot": 0.16, "y_belt": 0.81, "y_top": 1.325, "w_bot": 0.695, "w_mid": 0.76, "w_belt": 0.728, "w_top": 0.59, "crown": 0.022, "crease": 0.45, "is_cabin": True, "rocker_lift": 0.03},
        # Rear door
        {"z": -0.66, "y_bot": 0.15, "y_belt": 0.80, "y_top": 1.335, "w_bot": 0.695, "w_mid": 0.762, "w_belt": 0.73, "w_top": 0.595, "crown": 0.024, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.03},
        # B-pillar center
        {"z": -0.10, "y_bot": 0.15, "y_belt": 0.795, "y_top": 1.33, "w_bot": 0.695, "w_mid": 0.762, "w_belt": 0.73, "w_top": 0.595, "crown": 0.024, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.03},
        # Front roof header (windshield top)
        {"z":  0.18, "y_bot": 0.15, "y_belt": 0.785, "y_top": 1.31, "w_bot": 0.695, "w_mid": 0.76, "w_belt": 0.728, "w_top": 0.585, "crown": 0.020, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.03},
        # Windshield cowl base (swept 80s rake)
        {"z":  0.66, "y_bot": 0.15, "y_belt": 0.77, "y_top": 0.77, "w_bot": 0.69, "w_mid": 0.76, "w_belt": 0.728, "w_top": 0.68, "crown": 0.016, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.03},
        # Long crisp Cultus wedge hood
        {"z":  0.88, "y_bot": 0.155, "y_belt": 0.755, "y_top": 0.77, "w_bot": 0.69, "w_mid": 0.76, "w_belt": 0.725, "w_top": 0.68, "crown": 0.016, "crease": 0.48, "is_cabin": False, "rocker_lift": 0.03},
        # Over front axle
        {"z":  1.15, "y_bot": 0.16, "y_belt": 0.73, "y_top": 0.745, "w_bot": 0.685, "w_mid": 0.76, "w_belt": 0.725, "w_top": 0.675, "crown": 0.016, "crease": 0.48, "is_cabin": False, "rocker_lift": 0.03},
        # Tapered front fenders
        {"z":  1.52, "y_bot": 0.185, "y_belt": 0.685, "y_top": 0.695, "w_bot": 0.66, "w_mid": 0.735, "w_belt": 0.71, "w_top": 0.66, "crown": 0.012, "crease": 0.54, "is_cabin": False, "rocker_lift": 0.035},
        # Crisp narrow Cultus nose edge
        {"z":  1.72, "y_bot": 0.21, "y_belt": 0.655, "y_top": 0.66, "w_bot": 0.63, "w_mid": 0.705, "w_belt": 0.695, "w_top": 0.645, "crown": 0.008, "crease": 0.66, "is_cabin": False, "rocker_lift": 0.04},
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.072,
        "c_width": 0.128,
        "d_width": 0.0,
        "b_z": -0.10,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.024,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.255,
        "headlight_h": 0.115,
        "headlight_x": 0.475,
        "headlight_y": 0.54,
        "headlight_sweep": 0.022,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.62,
        "grille_h": 0.095,
        "grille_y": 0.535,
        "grille_slats": 2,
        "bumper_y": 0.34,
        "bumper_h": 0.155,
        "bumper_depth": 0.11,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.315,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.30,
        "taillight_h": 0.115,
        "taillight_x": 0.49,
        "taillight_y": 0.59,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.35,
        "bumper_h": 0.155,
        "bumper_depth": 0.11,
        "exhaust_count": 1,
        "exhaust_x": 0.39,
        "exhaust_r": 0.027,
        "plate_y": 0.53,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.52,
        "mirror_y": 0.83,
        "door_handles": True,
        "handle_zs": [0.04, -0.72],
        "fuel_flap": True,
        "fuel_z": -1.44,
        "fuel_y": 0.67,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": True,
        "antenna": True,
        "antenna_pos": "front_left",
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


if __name__ == "__main__":
    build_car_from_spec(SPEC, preview_dir="scratch/previews")
