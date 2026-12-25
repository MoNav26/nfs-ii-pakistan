"""NFS II: Pakistan — Blender 4.5 LTS Builder: Honda Civic 6th Gen (EK/EJ, 1996).

Original 1997 street-tribute stylized-realistic sharper 6th-gen VTi sedan.
Clearly distinct from the razor-low grill-less EG8 (`civic95`): taller sharper
nose, noticeably larger swept headlamps, defined chrome-surrounded front grille
opening with dark honeycomb mesh, crisper shoulder crease, taller upright
greenhouse & trunk deck with wide red/white/amber EK tail clusters, body-colored
mirrors & door handles, sporty 6-spoke VTi alloys, and chrome exhaust tip.

Run headlessly:
    blender --background --python tools/blender/build_civic96.py
Exports:
    assets/models/civic96.glb
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Honda Civic 6th gen EK/EJ sedan (1996) — dims [L, W, H] = [4.45, 1.70, 1.39]
SPEC: Dict[str, Any] = {
    "id": "civic96",
    "name": "Honda Civic EK 1996",
    "dims": [4.45, 1.70, 1.39],
    "plate_text": "LHR-96",
    "plate_city": "LHR",
    "plate_style": "white",
    # Classic Pakistani VTi Vogue Silver metallic (distinct from teal EG8 & champagne AE100!)
    "paint_color": (0.68, 0.74, 0.79),
    "paint_metallic": 0.50,
    "paint_roughness": 0.18,
    # EK sedan wheelbase ~2.62 m, slightly taller stance than EG8
    "wheel_z_front": 1.34,
    "wheel_z_rear": -1.28,
    "wheel_track_half": 0.755,
    "wheel_r": 0.290,
    "wheel_w": 0.185,
    "wheel_style": "rally",  # crisp 6-spoke classic EK VTi/SiR alloy feel
    "rim_finish": "alloy",
    "arch_clearance": 0.044,
    "arch_flare": 0.026,
    "subsurf_level": 1,
    "bumper_style": "body",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): sharper EK shoulder & taller nose
    "stations": [
        # Rear bumper valance
        {
            "z": -2.14, "y_bot": 0.215, "y_belt": 0.822, "y_top": 0.840,
            "w_bot": 0.680, "w_mid": 0.768, "w_belt": 0.738, "w_top": 0.680,
            "crown": 0.012, "crease": 0.56, "rocker_lift": 0.032,
        },
        # Crisp squared EK trunk tail lip
        {
            "z": -1.94, "y_bot": 0.190, "y_belt": 0.862, "y_top": 0.888,
            "w_bot": 0.720, "w_mid": 0.820, "w_belt": 0.785, "w_top": 0.720,
            "crown": 0.014, "crease": 0.56, "rocker_lift": 0.030,
        },
        # Taller flat EK boot deck mid
        {
            "z": -1.58, "y_bot": 0.165, "y_belt": 0.875, "y_top": 0.900,
            "w_bot": 0.746, "w_mid": 0.842, "w_belt": 0.804, "w_top": 0.738,
            "crown": 0.014, "crease": 0.55, "rocker_lift": 0.030,
        },
        # Backlight base / C-pillar foot (cabin rear boundary)
        {
            "z": -1.26, "y_bot": 0.155, "y_belt": 0.875, "y_top": 0.892,
            "w_bot": 0.755, "w_mid": 0.850, "w_belt": 0.812, "w_top": 0.744,
            "crown": 0.013, "crease": 0.55, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear roof header (taller EK upright C-pillar)
        {
            "z": -0.78, "y_bot": 0.150, "y_belt": 0.868, "y_top": 1.350,
            "w_bot": 0.758, "w_mid": 0.856, "w_belt": 0.814, "w_top": 0.630,
            "crown": 0.025, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear door mid
        {
            "z": -0.36, "y_bot": 0.148, "y_belt": 0.856, "y_top": 1.363,
            "w_bot": 0.758, "w_mid": 0.858, "w_belt": 0.816, "w_top": 0.638,
            "crown": 0.026, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.030,
        },
        # B-pillar / roof peak
        {
            "z": 0.04, "y_bot": 0.148, "y_belt": 0.844, "y_top": 1.364,
            "w_bot": 0.758, "w_mid": 0.858, "w_belt": 0.816, "w_top": 0.638,
            "crown": 0.026, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front roof header
        {
            "z": 0.42, "y_bot": 0.150, "y_belt": 0.830, "y_top": 1.348,
            "w_bot": 0.758, "w_mid": 0.854, "w_belt": 0.810, "w_top": 0.622,
            "crown": 0.024, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Windshield base / cowl (cabin front boundary)
        {
            "z": 0.94, "y_bot": 0.155, "y_belt": 0.812, "y_top": 0.830,
            "w_bot": 0.752, "w_mid": 0.848, "w_belt": 0.804, "w_top": 0.732,
            "crown": 0.015, "crease": 0.56, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front axle fender crest
        {
            "z": 1.34, "y_bot": 0.160, "y_belt": 0.770, "y_top": 0.794,
            "w_bot": 0.745, "w_mid": 0.840, "w_belt": 0.798, "w_top": 0.718,
            "crown": 0.016, "crease": 0.55, "rocker_lift": 0.030,
        },
        # Crisp higher EK hood slope
        {
            "z": 1.70, "y_bot": 0.172, "y_belt": 0.715, "y_top": 0.740,
            "w_bot": 0.725, "w_mid": 0.816, "w_belt": 0.780, "w_top": 0.692,
            "crown": 0.016, "crease": 0.55, "rocker_lift": 0.030,
        },
        # Sharper EK nose shoulder
        {
            "z": 1.97, "y_bot": 0.188, "y_belt": 0.678, "y_top": 0.700,
            "w_bot": 0.695, "w_mid": 0.782, "w_belt": 0.752, "w_top": 0.664,
            "crown": 0.013, "crease": 0.58, "rocker_lift": 0.032,
        },
        # Taller bold EK front nose plane (7 cm taller than EG8!)
        {
            "z": 2.14, "y_bot": 0.212, "y_belt": 0.642, "y_top": 0.658,
            "w_bot": 0.662, "w_mid": 0.748, "w_belt": 0.728, "w_top": 0.638,
            "crown": 0.010, "crease": 0.60, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.058,
        "b_width": 0.072,
        "c_width": 0.118,
        "d_width": 0.0,
        "b_z": -0.04,
        "b_blackout": True,
        "glass_inset": 0.015,
        "roof_crown": 0.026,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        # Larger swept oval-corner EK headlamps (clearly bigger & taller than EG8!)
        "headlight_style": "rect",
        "headlight_w": 0.305,
        "headlight_h": 0.118,
        "headlight_x": 0.495,
        "headlight_y": 0.550,
        "headlight_sweep": 0.030,
        "corner_signal": False,  # Integrated clean EK headlamp unit w/ subtle side amber sliver
        # Signature defined EK front grille opening with dark honeycomb mesh!
        "grille_style": "mesh",
        "grille_w": 0.560,
        "grille_h": 0.105,
        "grille_y": 0.543,
        "grille_slats": 2,
        "bumper_y": 0.325,
        "bumper_h": 0.165,
        "bumper_depth": 0.086,
        "air_dam": True,
        "fog_lamps": True,
        "fog_style": "rect",
        "plate_y": 0.320,
        "emblem_chrome": True,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.340,
        "taillight_h": 0.132,
        "taillight_x": 0.505,
        "taillight_y": 0.708,
        "light_bar": False,
        "chmsl": True,
        "bumper_y": 0.348,
        "bumper_h": 0.165,
        "bumper_depth": 0.086,
        "exhaust_count": 1,
        "exhaust_x": -0.440,
        "exhaust_r": 0.031,
        "plate_y": 0.555,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "body",
        "mirror_z": 0.80,
        "mirror_y": 0.875,
        "door_handles": False,  # We add body-colored EK VTi handles in signature trim!
        "handle_zs": [0.06, -0.64],
        "fuel_flap": True,
        "fuel_z": -1.52,
        "fuel_y": 0.735,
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


def _add_civic96_signature_trim(mats: Dict[str, Any]) -> Dict[str, List[Any]]:
    """Add EK chrome grille surround + bar, body-colored door handles, and red/white/amber tail clusters."""
    import bmesh

    chrome_bm = bmesh.new()
    body_bm = bmesh.new()
    rev_bm = bmesh.new()
    amber_bm = bmesh.new()
    trim_bm = bmesh.new()

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    z_f = float(raw_st[-1]["z"]) + 0.012
    fcfg = SPEC["front"]
    gr_w = float(fcfg["grille_w"])
    gr_h = float(fcfg["grille_h"])
    gr_y = float(fcfg["grille_y"])

    # 1) Iconic thick chrome EK grille surround frame + crisp center horizontal blade
    for sy in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            chrome_bm,
            (0.0, gr_y + sy * gr_h * 0.50, z_f + 0.015),
            (gr_w + 0.028, 0.016, 0.020),
            bevel=0.003,
        )
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            chrome_bm,
            (sx * (gr_w * 0.50 + 0.006), gr_y, z_f + 0.015),
            (0.016, gr_h + 0.016, 0.020),
            bevel=0.003,
        )
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y, z_f + 0.015), (gr_w * 0.94, 0.013, 0.016), bevel=0.002)

    # Corner outer amber reflector slivers tucked into EK swept headlamps
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(
            amber_bm,
            (sx * 0.668, float(fcfg["headlight_y"]) - 0.005, z_f + 0.002),
            (0.056, 0.098, 0.028),
            rot_y=-sx * 0.24,
            bevel=0.006,
        )
        # Side brake-cooling bumper corner creases
        lib._add_beveled_box_bm(
            trim_bm,
            (sx * 0.560, float(fcfg["bumper_y"]) - 0.026, z_f + float(fcfg["bumper_depth"]) * 0.85),
            (0.155, 0.072, 0.024),
            bevel=0.005,
        )

    # 2) Body-colored EK VTi door handles over subtle recessed matte pockets
    for hz in (0.06, -0.64):
        hst = lib._sample_station_at_z(raw_st, hz)
        hy = float(hst["y_belt"]) - 0.115
        for sx in (-1.0, 1.0):
            hx = sx * (float(hst["w_mid"]) + 0.006)
            lib._add_beveled_box_bm(trim_bm, (hx - sx * 0.002, hy, hz), (0.012, 0.044, 0.128), bevel=0.003)
            lib._add_beveled_box_bm(body_bm, (hx + sx * 0.005, hy, hz), (0.018, 0.028, 0.106), bevel=0.004)

    # 3) Distinct wide EK red/white/amber upper trunk tail strips (clear reverse + amber inner bar!)
    z_r = float(raw_st[0]["z"]) - 0.012
    rcfg = SPEC["rear"]
    tl_y = float(rcfg["taillight_y"])
    tl_x = float(rcfg["taillight_x"])
    for sx in (-1.0, 1.0):
        # Prominent upper inner clear/white EK reverse strip
        lib._add_beveled_box_bm(rev_bm, (sx * (tl_x - 0.095), tl_y + 0.042, z_r - 0.013), (0.140, 0.036, 0.016), bevel=0.004)
        # Upper outer amber corner stripe
        lib._add_beveled_box_bm(amber_bm, (sx * (tl_x + 0.088), tl_y + 0.042, z_r - 0.013), (0.140, 0.036, 0.016), bevel=0.004)

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Civic96_Grille_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "body_objs": [lib._finish_bmesh_object(body_bm, "Civic96_Body_Handles", mats["Body_Paint"], sharp_angle_deg=38.0)],
        "rev_objs": [lib._finish_bmesh_object(rev_bm, "Civic96_EK_Reverse", mats["Reverse_Lamp"], sharp_angle_deg=42.0)],
        "amber_objs": [lib._finish_bmesh_object(amber_bm, "Civic96_EK_Amber", mats["Amber_Signal"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Civic96_Trim_Accents", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = "C:\\scratch\\previews") -> Dict[str, Any]:
    """Build Honda Civic EK (1996) and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_civic96_signature_trim(mats)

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
        [front["amber"], rear["amber"]] + sig["amber_objs"],
        "Amber_Signals",
        sharp_angle_deg=42.0,
    )
    lib._join_objects(
        [rear["reverse"]] + sig["rev_objs"],
        "Reverse_Lamps",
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
