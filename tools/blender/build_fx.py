"""Suzuki FX (Alto SS80, 1988) — Original 1997 street-tribute Blender builder.

Chassis reference: 3.30 m L x 1.40 m W x 1.34 m H, 2.15 m wheelbase, FWD kei hatch.
Distinctive cues: low sleek 1st-gen boxy silhouette, thin upright A/B/C pillars,
flat gently sloped hood, horizontal slatted grille bridging 80s rectangular headlamps,
matte black wrap-around bumpers, steel wheels, no rear wiper, KHI plates.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nfs_style_lib import build_car_from_spec


SPEC = {
    "id": "fx",
    "name": "Suzuki FX (1988)",
    "dims": [3.30, 1.40, 1.34],
    "plate_text": "KHI-88",
    "plate_city": "KHI",
    "plate_style": "white",
    # Classic 1988 Karachi beige-cream lacquer
    "paint_color": (0.84, 0.78, 0.65),
    "paint_metallic": 0.24,
    "paint_roughness": 0.24,
    "wheel_z_front": 1.07,
    "wheel_z_rear": -1.08,
    "wheel_track_half": 0.605,
    "wheel_r": 0.252,
    "wheel_w": 0.140,
    "wheel_style": "steel",
    "rim_finish": "steel",
    "arch_clearance": 0.044,
    "arch_flare": 0.022,
    "subsurf_level": 1,
    "bumper_style": "matte",
    "body_style": "hatch",
    # 14 lofted cross-section stations from rear (-Z) to front (+Z)
    # Cabin spans rear hatch base (-1.48) through windshield cowl (+0.58)
    "stations": [
        # Rear valence & tailgate base
        {"z": -1.55, "y_bot": 0.23, "y_belt": 0.74, "y_top": 0.74, "w_bot": 0.57, "w_mid": 0.64, "w_belt": 0.63, "w_top": 0.58, "crown": 0.010, "crease": 0.62, "is_cabin": False, "rocker_lift": 0.04},
        {"z": -1.48, "y_bot": 0.21, "y_belt": 0.76, "y_top": 0.76, "w_bot": 0.60, "w_mid": 0.67, "w_belt": 0.65, "w_top": 0.60, "crown": 0.010, "crease": 0.58, "is_cabin": True,  "rocker_lift": 0.04},
        # Rear roof header (steep 80s hatchback rake)
        {"z": -1.25, "y_bot": 0.18, "y_belt": 0.77, "y_top": 1.30, "w_bot": 0.62, "w_mid": 0.68, "w_belt": 0.65, "w_top": 0.535, "crown": 0.018, "crease": 0.45, "is_cabin": True, "rocker_lift": 0.03},
        # Over rear axle
        {"z": -1.08, "y_bot": 0.16, "y_belt": 0.77, "y_top": 1.315, "w_bot": 0.62, "w_mid": 0.685, "w_belt": 0.655, "w_top": 0.54, "crown": 0.022, "crease": 0.44, "is_cabin": True, "rocker_lift": 0.03},
        # Rear door
        {"z": -0.62, "y_bot": 0.155, "y_belt": 0.765, "y_top": 1.325, "w_bot": 0.62, "w_mid": 0.685, "w_belt": 0.655, "w_top": 0.545, "crown": 0.024, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # B-pillar mid-cabin
        {"z": -0.10, "y_bot": 0.155, "y_belt": 0.76, "y_top": 1.32, "w_bot": 0.62, "w_mid": 0.685, "w_belt": 0.655, "w_top": 0.545, "crown": 0.022, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Front roof header (top of windshield)
        {"z":  0.14, "y_bot": 0.155, "y_belt": 0.755, "y_top": 1.30, "w_bot": 0.62, "w_mid": 0.685, "w_belt": 0.655, "w_top": 0.54, "crown": 0.018, "crease": 0.42, "is_cabin": True, "rocker_lift": 0.03},
        # Windshield base / cowl (outer cabin station: y_top == y_belt)
        {"z":  0.58, "y_bot": 0.155, "y_belt": 0.75, "y_top": 0.75, "w_bot": 0.615, "w_mid": 0.685, "w_belt": 0.655, "w_top": 0.62, "crown": 0.014, "crease": 0.52, "is_cabin": True, "rocker_lift": 0.03},
        # Rear of front fender / hood plateau
        {"z":  0.76, "y_bot": 0.16, "y_belt": 0.74, "y_top": 0.76, "w_bot": 0.615, "w_mid": 0.685, "w_belt": 0.655, "w_top": 0.62, "crown": 0.016, "crease": 0.46, "is_cabin": False, "rocker_lift": 0.03},
        # Over front axle
        {"z":  1.07, "y_bot": 0.165, "y_belt": 0.72, "y_top": 0.735, "w_bot": 0.61, "w_mid": 0.685, "w_belt": 0.65, "w_top": 0.615, "crown": 0.015, "crease": 0.46, "is_cabin": False, "rocker_lift": 0.03},
        # Forward hood slope
        {"z":  1.38, "y_bot": 0.19, "y_belt": 0.695, "y_top": 0.705, "w_bot": 0.59, "w_mid": 0.66, "w_belt": 0.64, "w_top": 0.60, "crown": 0.012, "crease": 0.52, "is_cabin": False, "rocker_lift": 0.035},
        # Crisp boxy SS80 nose panel
        {"z":  1.55, "y_bot": 0.215, "y_belt": 0.68, "y_top": 0.685, "w_bot": 0.56, "w_mid": 0.64, "w_belt": 0.635, "w_top": 0.59, "crown": 0.008, "crease": 0.66, "is_cabin": False, "rocker_lift": 0.04},
    ],
    "pillars": {
        "a_width": 0.048,
        "b_width": 0.058,
        "c_width": 0.102,
        "d_width": 0.0,
        "b_z": -0.10,
        "b_blackout": False,  # Thin body-colored pillars on classic SS80
        "glass_inset": 0.014,
        "roof_crown": 0.022,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.20,
        "headlight_h": 0.105,
        "headlight_x": 0.43,
        "headlight_y": 0.56,
        "headlight_sweep": 0.0,
        "corner_signal": True,
        "grille_style": "slats_h",
        "grille_w": 0.62,
        "grille_h": 0.125,
        "grille_y": 0.555,
        "grille_slats": 4,
        "bumper_y": 0.34,
        "bumper_h": 0.135,
        "bumper_depth": 0.105,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.33,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.26,
        "taillight_h": 0.105,
        "taillight_x": 0.44,
        "taillight_y": 0.56,
        "light_bar": False,
        "chmsl": False,
        "bumper_y": 0.35,
        "bumper_h": 0.135,
        "bumper_depth": 0.105,
        "exhaust_count": 1,
        "exhaust_x": 0.34,
        "exhaust_r": 0.024,
        "plate_y": 0.50,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",
        "mirror_z": 0.44,
        "mirror_y": 0.80,
        "door_handles": True,
        "handle_zs": [0.02, -0.72],
        "fuel_flap": True,
        "fuel_z": -1.32,
        "fuel_y": 0.64,
        "fuel_side": 1,
        "wipers_front": True,
        "wiper_rear": False,  # Authentic SS80 FX has no rear wiper
        "antenna": True,
        "antenna_pos": "front_left",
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


if __name__ == "__main__":
    build_car_from_spec(SPEC, preview_dir="scratch/previews")
