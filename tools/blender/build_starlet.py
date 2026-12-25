"""Toyota Starlet (EP80, 1990) — Original 1997 street-tribute Blender builder.

Chassis reference: 3.72 m L x 1.60 m W x 1.38 m H, 2.30 m wheelbase, FWD hot-hatch.
Distinctive cues: rounder taut early-90s hot-hatch silhouette with fuller curved
roof/shoulders, sculpted body-colored bumpers, swept headlamps with wraparound amber
corners, alloy wheels, rear hatch lip spoiler, rear wiper, roof whip antenna, ICT plates.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nfs_style_lib import build_car_from_spec


SPEC = {
    "id": "starlet",
    "name": "Toyota Starlet (1990)",
    "dims": [3.72, 1.60, 1.38],
    "plate_text": "ICT-90",
    "plate_city": "ICT",
    "plate_style": "white",
    # Taut early-90s crimson-ruby hot-hatch lacquer
    "paint_color": (0.66, 0.14, 0.17),
    "paint_metallic": 0.44,
    "paint_roughness": 0.19,
    "wheel_z_front": 1.15,
    "wheel_z_rear": -1.15,
    "wheel_track_half": 0.695,
    "wheel_r": 0.278,
    "wheel_w": 0.175,
    "wheel_style": "alloy",
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.032,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "hatch",
    # 13 rounder lofted stations rear (-Z) -> front (+Z); softer creases & fuller crown
    "stations": [
        {"z": -1.75, "y_bot": 0.22, "y_belt": 0.80, "y_top": 0.80, "w_bot": 0.66, "w_mid": 0.74, "w_belt": 0.715, "w_top": 0.66, "crown": 0.018, "crease": 0.36, "is_cabin": False, "rocker_lift": 0.04},
        {"z": -1.66, "y_bot": 0.195, "y_belt": 0.825, "y_top": 0.825, "w_bot": 0.695, "w_mid": 0.77, "w_belt": 0.74, "w_top": 0.67, "crown": 0.018, "crease": 0.34, "is_cabin": True,  "rocker_lift": 0.035},
        # Curved EP80 rear hatch header
        {"z": -1.36, "y_bot": 0.175, "y_belt": 0.835, "y_top": 1.335, "w_bot": 0.71, "w_mid": 0.785, "w_belt": 0.745, "w_top": 0.595, "crown": 0.028, "crease": 0.30, "is_cabin": True, "rocker_lift": 0.03},
        # Over rear axle
        {"z": -1.15, "y_bot": 0.16, "y_belt": 0.835, "y_top": 1.355, "w_bot": 0.715, "w_mid": 0.79, "w_belt": 0.75, "w_top": 0.60, "crown": 0.032, "crease": 0.28, "is_cabin": True, "rocker_lift": 0.03},
        # Rear cabin crown
        {"z": -0.62, "y_bot": 0.155, "y_belt": 0.825, "y_top": 1.365, "w_bot": 0.715, "w_mid": 0.792, "w_belt": 0.752, "w_top": 0.605, "crown": 0.034, "crease": 0.26, "is_cabin": True, "rocker_lift": 0.03},
        # B-pillar center
        {"z": -0.06, "y_bot": 0.155, "y_belt": 0.815, "y_top": 1.36, "w_bot": 0.715, "w_mid": 0.792, "w_belt": 0.752, "w_top": 0.605, "crown": 0.034, "crease": 0.26, "is_cabin": True, "rocker_lift": 0.03},
        # Front roof header (smooth curved EP80 windscreen transition)
        {"z":  0.22, "y_bot": 0.155, "y_belt": 0.805, "y_top": 1.335, "w_bot": 0.715, "w_mid": 0.788, "w_belt": 0.748, "w_top": 0.595, "crown": 0.028, "crease": 0.28, "is_cabin": True, "rocker_lift": 0.03},
        # Windshield cowl base
        {"z":  0.70, "y_bot": 0.155, "y_belt": 0.79, "y_top": 0.79, "w_bot": 0.71, "w_mid": 0.785, "w_belt": 0.745, "w_top": 0.695, "crown": 0.022, "crease": 0.34, "is_cabin": True, "rocker_lift": 0.03},
        # Smooth sculpted hood plateau
        {"z":  0.90, "y_bot": 0.16, "y_belt": 0.77, "y_top": 0.79, "w_bot": 0.708, "w_mid": 0.785, "w_belt": 0.742, "w_top": 0.69, "crown": 0.024, "crease": 0.30, "is_cabin": False, "rocker_lift": 0.03},
        # Over front axle
        {"z":  1.15, "y_bot": 0.165, "y_belt": 0.745, "y_top": 0.765, "w_bot": 0.70, "w_mid": 0.785, "w_belt": 0.74, "w_top": 0.685, "crown": 0.022, "crease": 0.30, "is_cabin": False, "rocker_lift": 0.03},
        # Soft rounded front quarter taper
        {"z":  1.54, "y_bot": 0.185, "y_belt": 0.70, "y_top": 0.715, "w_bot": 0.67, "w_mid": 0.748, "w_belt": 0.718, "w_top": 0.665, "crown": 0.018, "crease": 0.34, "is_cabin": False, "rocker_lift": 0.035},
        # Taut rounded EP80 nose
        {"z":  1.75, "y_bot": 0.21, "y_belt": 0.665, "y_top": 0.675, "w_bot": 0.625, "w_mid": 0.705, "w_belt": 0.685, "w_top": 0.635, "crown": 0.015, "crease": 0.40, "is_cabin": False, "rocker_lift": 0.04},
    ],
    "pillars": {
        "a_width": 0.058,
        "b_width": 0.074,
        "c_width": 0.132,
        "d_width": 0.0,
        "b_z": -0.06,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.034,
        "drip_rails": False,  # Flush early-90s rounded rain channels
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.245,
        "headlight_h": 0.125,
        "headlight_x": 0.48,
        "headlight_y": 0.56,
        "headlight_sweep": 0.038,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.64,
        "grille_h": 0.105,
        "grille_y": 0.555,
        "grille_slats": 2,
        "bumper_y": 0.345,
        "bumper_h": 0.165,
        "bumper_depth": 0.115,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.32,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.31,
        "taillight_h": 0.125,
        "taillight_x": 0.495,
        "taillight_y": 0.61,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.355,
        "bumper_h": 0.165,
        "bumper_depth": 0.115,
        "exhaust_count": 1,
        "exhaust_x": 0.40,
        "exhaust_r": 0.029,
        "plate_y": 0.55,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",  # Body-colored rounded EP80 wing mirrors
        "mirror_z": 0.55,
        "mirror_y": 0.85,
        "door_handles": True,
        "handle_zs": [0.08, -0.68],
        "fuel_flap": True,
        "fuel_z": -1.44,
        "fuel_y": 0.69,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": True,
        "antenna": True,
        "antenna_pos": "roof_center",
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
