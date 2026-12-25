"""NFS II: Pakistan — Blender 4.5 LTS Builder: Mercedes-Benz 200 W123 (1985).

Original 1997 street-tribute stylized-realistic 1980s Euro executive icon.
Clearly distinct from the 1970 W114 (`merc70`):
  - Wide HORIZONTAL glass headlamps with twin-round inner reflector feel
    & prominent wraparound amber corner turn signals (vs W114 vertical pods!)
  - Broad lower/wider upright chrome Mercedes grille + standing hood star
  - Chunky chrome-and-rubber bumpers with full-width black rubber impact pads
  - Full chrome greenhouse window trim + heavy black-and-chrome rub strips
  - Wide ribbed horizontal tail lamps, classic Bundt-style alloy wheels
  - Astral Silver-Blue metallic lacquer, KHI-85 regional Sindh plate

Run headlessly:
    blender --background --python tools/blender/build_w123.py
Exports:
    assets/models/w123.glb
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Any, Dict

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Mercedes-Benz 200 W123 (1985) — dims [L, W, H] = [4.72, 1.78, 1.44]
SPEC: Dict[str, Any] = {
    "id": "w123",
    "name": "Mercedes-Benz 200 W123 1985",
    "dims": [4.72, 1.78, 1.44],
    "plate_text": "KHI-85",
    "plate_city": "KHI",
    "plate_style": "white",
    # Signature W123 Astral Silver-Blue metallic (sharply distinct from ivory W114!)
    "paint_color": (0.56, 0.64, 0.72),
    "paint_metallic": 0.56,
    "paint_roughness": 0.18,
    # Broad sturdy W123 executive wheelbase (~2.79 m)
    "wheel_z_front": 1.42,
    "wheel_z_rear": -1.37,
    "wheel_track_half": 0.765,
    "wheel_r": 0.305,
    "wheel_w": 0.195,
    "wheel_style": "rally",  # Chunky Bundt-like multi-spoke alloy silhouette
    "rim_finish": "alloy",
    "arch_clearance": 0.050,
    "arch_flare": 0.024,
    "subsurf_level": 1,
    "bumper_style": "chrome",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): broader, heavier-shouldered 80s W123
    "stations": [
        # Rear lower valance
        {
            "z": -2.25, "y_bot": 0.235, "y_belt": 0.855, "y_top": 0.875,
            "w_bot": 0.725, "w_mid": 0.810, "w_belt": 0.785, "w_top": 0.730,
            "crown": 0.013, "crease": 0.54, "rocker_lift": 0.030,
        },
        # Wide squared trunk trailing edge
        {
            "z": -2.06, "y_bot": 0.205, "y_belt": 0.892, "y_top": 0.916,
            "w_bot": 0.755, "w_mid": 0.840, "w_belt": 0.808, "w_top": 0.748,
            "crown": 0.015, "crease": 0.52, "rocker_lift": 0.030,
        },
        # Heavy 80s trunk mid
        {
            "z": -1.68, "y_bot": 0.188, "y_belt": 0.902, "y_top": 0.928,
            "w_bot": 0.778, "w_mid": 0.862, "w_belt": 0.824, "w_top": 0.762,
            "crown": 0.016, "crease": 0.50, "rocker_lift": 0.030,
        },
        # Rear backlight base
        {
            "z": -1.30, "y_bot": 0.180, "y_belt": 0.906, "y_top": 0.922,
            "w_bot": 0.786, "w_mid": 0.870, "w_belt": 0.830, "w_top": 0.765,
            "crown": 0.014, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Thicker 80s C-pillar roof header
        {
            "z": -0.82, "y_bot": 0.175, "y_belt": 0.906, "y_top": 1.404,
            "w_bot": 0.790, "w_mid": 0.876, "w_belt": 0.834, "w_top": 0.658,
            "crown": 0.026, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear door mid
        {
            "z": -0.35, "y_bot": 0.174, "y_belt": 0.900, "y_top": 1.416,
            "w_bot": 0.792, "w_mid": 0.878, "w_belt": 0.836, "w_top": 0.664,
            "crown": 0.028, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # B-pillar / roof peak
        {
            "z": 0.10, "y_bot": 0.174, "y_belt": 0.892, "y_top": 1.418,
            "w_bot": 0.792, "w_mid": 0.878, "w_belt": 0.836, "w_top": 0.664,
            "crown": 0.028, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front roof header
        {
            "z": 0.50, "y_bot": 0.175, "y_belt": 0.884, "y_top": 1.400,
            "w_bot": 0.790, "w_mid": 0.874, "w_belt": 0.832, "w_top": 0.648,
            "crown": 0.025, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Windshield base / cowl (slightly more raked than W114)
        {
            "z": 0.96, "y_bot": 0.180, "y_belt": 0.870, "y_top": 0.888,
            "w_bot": 0.785, "w_mid": 0.868, "w_belt": 0.825, "w_top": 0.755,
            "crown": 0.018, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front axle broad fender line
        {
            "z": 1.42, "y_bot": 0.186, "y_belt": 0.835, "y_top": 0.864,
            "w_bot": 0.780, "w_mid": 0.862, "w_belt": 0.820, "w_top": 0.742,
            "crown": 0.020, "crease": 0.52, "rocker_lift": 0.030,
        },
        # Broad slightly sloped W123 hood mid
        {
            "z": 1.84, "y_bot": 0.198, "y_belt": 0.795, "y_top": 0.825,
            "w_bot": 0.764, "w_mid": 0.846, "w_belt": 0.806, "w_top": 0.725,
            "crown": 0.020, "crease": 0.52, "rocker_lift": 0.030,
        },
        # Nose lead-in
        {
            "z": 2.13, "y_bot": 0.214, "y_belt": 0.755, "y_top": 0.784,
            "w_bot": 0.742, "w_mid": 0.822, "w_belt": 0.792, "w_top": 0.708,
            "crown": 0.016, "crease": 0.56, "rocker_lift": 0.032,
        },
        # Wide lower-browed W123 nose plane
        {
            "z": 2.26, "y_bot": 0.228, "y_belt": 0.728, "y_top": 0.752,
            "w_bot": 0.722, "w_mid": 0.802, "w_belt": 0.778, "w_top": 0.692,
            "crown": 0.012, "crease": 0.58, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.056,
        "b_width": 0.074,
        "c_width": 0.132,  # Chunkier executive 80s C-pillar
        "d_width": 0.0,
        "b_z": 0.02,
        "b_blackout": False,
        "glass_inset": 0.015,
        "roof_crown": 0.028,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        "headlight_style": "rect",
        "headlight_w": 0.305,
        "headlight_h": 0.160,
        "headlight_x": 0.530,
        "headlight_y": 0.595,
        "headlight_sweep": 0.010,
        "corner_signal": True,  # Iconic wraparound amber W123 corner lamps!
        "grille_style": "slats_h",
        "grille_w": 0.630,
        "grille_h": 0.285,
        "grille_y": 0.605,
        "grille_slats": 5,
        "bumper_y": 0.345,
        "bumper_h": 0.140,
        "bumper_depth": 0.140,
        "air_dam": True,
        "fog_lamps": False,
        "plate_y": 0.320,
        "emblem_chrome": False,
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.410,
        "taillight_h": 0.145,
        "taillight_x": 0.535,
        "taillight_y": 0.675,
        "light_bar": False,
        "chmsl": False,
        "bumper_y": 0.355,
        "bumper_h": 0.140,
        "bumper_depth": 0.140,
        "exhaust_count": 1,
        "exhaust_x": 0.455,
        "exhaust_r": 0.030,
        "plate_y": 0.590,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "matte",  # Iconic W123 black textured aero mirrors
        "mirror_z": 0.74,
        "mirror_y": 0.935,
        "door_handles": True,
        "handle_zs": [0.18, -0.60],
        "fuel_flap": True,
        "fuel_z": -1.60,
        "fuel_y": 0.74,
        "fuel_side": -1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "rear_left",
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": True,
        "rub_strips": False,  # Custom thick black+chrome W123 rub molding below
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_w123_signature_trim(mats: Dict[str, Any]) -> Dict[str, Any]:
    """Add wide W123 grille frame + star, chunky rubber bumper pads, ribbed tail lamps, and chrome window trim."""
    import bmesh

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st, rear_st = raw_st[-1], raw_st[0]
    z_f = float(front_st["z"]) + 0.014
    z_r = float(rear_st["z"]) - 0.014
    fcfg, rcfg = SPEC["front"], SPEC["rear"]

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()

    # 1) Broad classic W123 upright chrome grille surround + vertical spine + hood star
    gr_w = float(fcfg["grille_w"])
    gr_h = float(fcfg["grille_h"])
    gr_y = float(fcfg["grille_y"])
    gr_z = z_f + 0.020
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y + gr_h * 0.50, gr_z), (gr_w + 0.044, 0.040, 0.046), bevel=0.010)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y - gr_h * 0.50, gr_z), (gr_w + 0.036, 0.032, 0.040), bevel=0.008)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (sx * gr_w * 0.50, gr_y, gr_z), (0.034, gr_h + 0.024, 0.044), bevel=0.008)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y, gr_z + 0.016), (0.018, gr_h - 0.01, 0.018), bevel=0.003)
    for i in range(5):
        t = ((i + 1) / 6.0) * 2.0 - 1.0
        lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y + t * gr_h * 0.42, gr_z + 0.014), (gr_w - 0.02, 0.011, 0.016), bevel=0.002)

    # Standing Mercedes star ornament
    em_y = gr_y + gr_h * 0.50 + 0.060
    em_z = gr_z - 0.012
    lib._add_cylinder_bm(chrome_bm, (0.0, em_y - 0.030, em_z), 0.011, 0.007, 0.032, segments=10, axis="y")
    ring_r = 0.032
    for k in range(12):
        a0 = 2.0 * math.pi * k / 12.0
        a1 = 2.0 * math.pi * (k + 1) / 12.0
        lib._add_strut_bm(
            chrome_bm,
            (math.cos(a0) * ring_r, em_y + math.sin(a0) * ring_r, em_z),
            (math.cos(a1) * ring_r, em_y + math.sin(a1) * ring_r, em_z),
            0.005, 0.005, bevel=0.0,
        )
    for k in range(3):
        ang = math.pi * 0.5 + k * (2.0 * math.pi / 3.0)
        lib._add_strut_bm(
            chrome_bm,
            (0.0, em_y, em_z),
            (math.cos(ang) * ring_r * 0.94, em_y + math.sin(ang) * ring_r * 0.94, em_z),
            0.005, 0.005, bevel=0.0,
        )

    # 2) Subtle chrome frames around wide horizontal W123 glass headlamps + twin-round divider feel
    hl_x, hl_y = float(fcfg["headlight_x"]), float(fcfg["headlight_y"])
    hl_w, hl_h = float(fcfg["headlight_w"]), float(fcfg["headlight_h"])
    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            lib._add_beveled_box_bm(chrome_bm, (sx * hl_x, hl_y + sy * hl_h * 0.50, z_f + 0.014), (hl_w + 0.018, 0.012, 0.022), bevel=0.003)
        # Signature inner twin-lens vertical divider line
        lib._add_beveled_box_bm(chrome_bm, (sx * hl_x, hl_y, z_f + 0.018), (0.010, hl_h * 0.92, 0.016), bevel=0.002)
        # Round fog/main inner ring hint
        lib._add_cylinder_bm(trim_bm, (sx * (hl_x - 0.068), hl_y, z_f + 0.017), 0.056, 0.056, 0.008, segments=14, axis="z")

    # 3) Chunky W123 full-width black rubber bumper pads & curved side bumper end caps
    w_fb = float(front_st["w_belt"]) * 2.0 + 0.052
    w_rb = float(rear_st["w_belt"]) * 2.0 + 0.052
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]), z_f + float(fcfg["bumper_depth"]) * 0.86), (w_fb, 0.072, 0.028), bevel=0.008)
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]), z_r - float(rcfg["bumper_depth"]) * 0.86), (w_rb, 0.072, 0.028), bevel=0.008)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(trim_bm, (sx * (w_fb * 0.5 - 0.044), float(fcfg["bumper_y"]), z_f - 0.115), (0.088, 0.118, 0.255), bevel=0.022, bevel_segments=2)
        lib._add_beveled_box_bm(trim_bm, (sx * (w_rb * 0.5 - 0.044), float(rcfg["bumper_y"]), z_r + 0.115), (0.088, 0.118, 0.255), bevel=0.022, bevel_segments=2)

    # 4) Full chrome window trim + heavy black-and-chrome W123 side body rub moldings
    cab_start, cab_end = lib._default_cabin_bounds(raw_st)
    cab_st = raw_st[cab_start : cab_end + 1]
    roof_st = [s for s in cab_st if float(s["y_top"]) - float(s["y_belt"]) > 0.18] or cab_st
    for sx in (-1.0, 1.0):
        for k in range(len(roof_st) - 1):
            r0, r1 = roof_st[k], roof_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(r0["w_top"]) + 0.006), float(r0["y_top"]) - 0.026, float(r0["z"])),
                (sx * (float(r1["w_top"]) + 0.006), float(r1["y_top"]) - 0.026, float(r1["z"])),
                0.016, 0.015, bevel=0.002,
            )
        for k in range(len(cab_st) - 1):
            c0, c1 = cab_st[k], cab_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(c0["w_belt"]) - 0.002), float(c0["y_belt"]) + 0.008, float(c0["z"])),
                (sx * (float(c1["w_belt"]) - 0.002), float(c1["y_belt"]) + 0.008, float(c1["z"])),
                0.016, 0.014, bevel=0.002,
            )
        # Wide black rub strip with thin upper chrome insert along flanks
        for zi in range(8):
            za = lib._lerp(-2.06, 2.08, zi / 8.0)
            zb = lib._lerp(-2.06, 2.08, (zi + 1) / 8.0)
            sa, sb = lib._sample_station_at_z(raw_st, za), lib._sample_station_at_z(raw_st, zb)
            ya = lib._lerp(float(sa["y_bot"]), float(sa["y_belt"]), 0.50)
            yb = lib._lerp(float(sb["y_bot"]), float(sb["y_belt"]), 0.50)
            lib._add_strut_bm(
                trim_bm,
                (sx * (float(sa["w_mid"]) + 0.008), ya, za),
                (sx * (float(sb["w_mid"]) + 0.008), yb, zb),
                0.022, 0.044, bevel=0.004,
            )
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(sa["w_mid"]) + 0.012), ya + 0.014, za),
                (sx * (float(sb["w_mid"]) + 0.012), yb + 0.014, zb),
                0.012, 0.010, bevel=0.001,
            )

    # 5) Signature wide ribbed horizontal W123 dirt-channel tail lamps
    tl_x, tl_y, tl_w = float(rcfg["taillight_x"]), float(rcfg["taillight_y"]), float(rcfg["taillight_w"])
    for sx in (-1.0, 1.0):
        for ry_off in (-0.045, -0.015, 0.015, 0.045):
            lib._add_beveled_box_bm(trim_bm, (sx * tl_x, tl_y + ry_off, z_r - 0.016), (tl_w * 0.98, 0.009, 0.009), bevel=0.001)

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "W123_Chrome_Trim", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "W123_Trim_Matte", mats["Trim_Matte"], sharp_angle_deg=38.0)],
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build Mercedes-Benz 200 W123 (1985) and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_w123_signature_trim(mats)

    lib._join_objects(
        body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"],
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
