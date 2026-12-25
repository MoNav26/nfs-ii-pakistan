"""NFS II: Pakistan — Blender 4.5 LTS Builder: Mercedes-Benz 230 W114 (1970).

Original 1997 street-tribute stylized-realistic classic Euro executive saloon.
Signature cues:
  - Iconic W114 VERTICAL stacked twin headlamp pods with chrome bezels
  - Tall upright chrome radiator grille with horizontal mesh & standing star emblem
  - Classic chrome blade bumpers with black rubber overriders & impact strips
  - Full chrome greenhouse window surrounds & lower rocker sill brightwork
  - Ribbed horizontal vintage red/amber tail lamps, single chrome exhaust
  - Classic ivory cream lacquer, KHI-70 regional Sindh plate, vintage wheels

Run headlessly:
    blender --background --python tools/blender/build_merc70.py
Exports:
    assets/models/merc70.glb
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Any, Dict, List

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

import nfs_style_lib as lib  # noqa: E402


# Authentic Mercedes-Benz 230 W114 (1970) — dims [L, W, H] = [4.68, 1.77, 1.44]
SPEC: Dict[str, Any] = {
    "id": "merc70",
    "name": "Mercedes-Benz 230 W114 1970",
    "dims": [4.68, 1.77, 1.44],
    "plate_text": "KHI-70",
    "plate_city": "KHI",
    "plate_style": "white",
    # Heritage Classic Ivory Cream lacquer (Karachi diplomatic/classic W114 icon)
    "paint_color": (0.89, 0.85, 0.74),
    "paint_metallic": 0.24,
    "paint_roughness": 0.19,
    # Stately upright 1970 wheelbase (~2.75 m)
    "wheel_z_front": 1.41,
    "wheel_z_rear": -1.34,
    "wheel_track_half": 0.755,
    "wheel_r": 0.305,
    "wheel_w": 0.185,
    "wheel_style": "steel",
    "rim_finish": "alloy",
    "arch_clearance": 0.052,
    "arch_flare": 0.018,
    "subsurf_level": 1,
    "bumper_style": "chrome",
    "body_style": "sedan",
    # 13 multi-station lofted cross-sections (rear -> front): crisp upright 1970 3-box notchback
    "stations": [
        # Upright rear tail valance
        {
            "z": -2.23, "y_bot": 0.245, "y_belt": 0.845, "y_top": 0.865,
            "w_bot": 0.715, "w_mid": 0.790, "w_belt": 0.765, "w_top": 0.715,
            "crown": 0.014, "crease": 0.56, "rocker_lift": 0.030,
        },
        # Formal rear deck corner
        {
            "z": -2.04, "y_bot": 0.215, "y_belt": 0.880, "y_top": 0.905,
            "w_bot": 0.745, "w_mid": 0.825, "w_belt": 0.795, "w_top": 0.740,
            "crown": 0.016, "crease": 0.54, "rocker_lift": 0.030,
        },
        # Long formal trunk mid
        {
            "z": -1.66, "y_bot": 0.195, "y_belt": 0.892, "y_top": 0.920,
            "w_bot": 0.768, "w_mid": 0.848, "w_belt": 0.812, "w_top": 0.752,
            "crown": 0.016, "crease": 0.52, "rocker_lift": 0.030,
        },
        # Rear glass base / rear cabin boundary
        {
            "z": -1.28, "y_bot": 0.185, "y_belt": 0.898, "y_top": 0.916,
            "w_bot": 0.778, "w_mid": 0.858, "w_belt": 0.822, "w_top": 0.758,
            "crown": 0.014, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Upright rear roof header
        {
            "z": -0.84, "y_bot": 0.180, "y_belt": 0.898, "y_top": 1.402,
            "w_bot": 0.782, "w_mid": 0.864, "w_belt": 0.825, "w_top": 0.650,
            "crown": 0.028, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Rear passenger door mid
        {
            "z": -0.38, "y_bot": 0.178, "y_belt": 0.896, "y_top": 1.416,
            "w_bot": 0.784, "w_mid": 0.866, "w_belt": 0.826, "w_top": 0.656,
            "crown": 0.030, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # B-pillar / roof peak
        {
            "z": 0.08, "y_bot": 0.178, "y_belt": 0.892, "y_top": 1.418,
            "w_bot": 0.784, "w_mid": 0.866, "w_belt": 0.826, "w_top": 0.656,
            "crown": 0.030, "crease": 0.48, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Tall airy front roof header
        {
            "z": 0.50, "y_bot": 0.180, "y_belt": 0.888, "y_top": 1.400,
            "w_bot": 0.782, "w_mid": 0.862, "w_belt": 0.822, "w_top": 0.642,
            "crown": 0.026, "crease": 0.50, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Upright windshield base / cowl
        {
            "z": 0.90, "y_bot": 0.185, "y_belt": 0.882, "y_top": 0.900,
            "w_bot": 0.778, "w_mid": 0.858, "w_belt": 0.818, "w_top": 0.750,
            "crown": 0.018, "crease": 0.52, "is_cabin": True, "rocker_lift": 0.030,
        },
        # Front axle tall classic fender line
        {
            "z": 1.41, "y_bot": 0.192, "y_belt": 0.865, "y_top": 0.892,
            "w_bot": 0.772, "w_mid": 0.852, "w_belt": 0.812, "w_top": 0.738,
            "crown": 0.022, "crease": 0.54, "rocker_lift": 0.030,
        },
        # Formal hood forward section
        {
            "z": 1.84, "y_bot": 0.205, "y_belt": 0.838, "y_top": 0.868,
            "w_bot": 0.758, "w_mid": 0.836, "w_belt": 0.798, "w_top": 0.720,
            "crown": 0.022, "crease": 0.54, "rocker_lift": 0.030,
        },
        # Square shoulder nose lead-in
        {
            "z": 2.12, "y_bot": 0.220, "y_belt": 0.810, "y_top": 0.840,
            "w_bot": 0.735, "w_mid": 0.812, "w_belt": 0.782, "w_top": 0.700,
            "crown": 0.018, "crease": 0.58, "rocker_lift": 0.032,
        },
        # Upright W114 nose face
        {
            "z": 2.24, "y_bot": 0.235, "y_belt": 0.785, "y_top": 0.808,
            "w_bot": 0.715, "w_mid": 0.792, "w_belt": 0.768, "w_top": 0.680,
            "crown": 0.014, "crease": 0.62, "rocker_lift": 0.032,
        },
    ],
    "pillars": {
        "a_width": 0.052,
        "b_width": 0.068,
        "c_width": 0.118,
        "d_width": 0.0,
        "b_z": 0.00,
        "b_blackout": False,  # Classic painted pillars on W114
        "glass_inset": 0.014,
        "roof_crown": 0.030,
        "drip_rails": True,
        "rhd": True,
    },
    "front": {
        # Custom W114 stacked vertical headlamps replace default Headlights mesh below
        "headlight_style": "rect",
        "headlight_w": 0.165,
        "headlight_h": 0.260,
        "headlight_x": 0.605,
        "headlight_y": 0.615,
        "headlight_sweep": 0.0,
        "corner_signal": False,
        "grille_style": "mesh",
        "grille_w": 0.560,
        "grille_h": 0.340,
        "grille_y": 0.625,
        "grille_slats": 5,
        "bumper_y": 0.355,
        "bumper_h": 0.115,
        "bumper_depth": 0.125,
        "air_dam": False,
        "fog_lamps": False,
        "plate_y": 0.340,
        "emblem_chrome": False,  # Replaced by iconic standing Mercedes hood ring & star
    },
    "rear": {
        "taillight_style": "cluster",
        "taillight_w": 0.365,
        "taillight_h": 0.130,
        "taillight_x": 0.545,
        "taillight_y": 0.665,
        "light_bar": False,
        "chmsl": False,  # Authentic 1970 classic without modern CHMSL
        "bumper_y": 0.365,
        "bumper_h": 0.115,
        "bumper_depth": 0.125,
        "exhaust_count": 1,
        "exhaust_x": 0.440,
        "exhaust_r": 0.028,
        "plate_y": 0.600,
    },
    "accessories": {
        "mirrors": True,
        "mirror_style": "chrome",  # Classic chrome wing mirrors
        "mirror_z": 0.72,
        "mirror_y": 0.945,
        "door_handles": True,
        "handle_zs": [0.16, -0.62],
        "fuel_flap": True,
        "fuel_z": -1.56,
        "fuel_y": 0.75,
        "fuel_side": -1,
        "wipers_front": True,
        "wiper_rear": False,
        "antenna": True,
        "antenna_pos": "front_left",
        "spoiler": None,
        "roof_rack": None,
        "spare_tire": False,
        "fender_flares": False,
        "mudflaps": False,
        "rub_strips": False,  # Replaced by signature chrome + rubber side trim below
        "pinstripe": None,
        "sliding_door_track": False,
    },
}


def _add_merc70_signature_trim(mats: Dict[str, Any]) -> Dict[str, Any]:
    """Build iconic W114 stacked vertical headlamps, upright chrome grille + star, blade bumpers, and brightwork."""
    import bmesh

    raw_st = sorted(SPEC["stations"], key=lambda s: float(s["z"]))
    front_st = raw_st[-1]
    rear_st = raw_st[0]
    z_f = float(front_st["z"]) + 0.015
    z_r = float(rear_st["z"]) - 0.015

    chrome_bm = bmesh.new()
    trim_bm = bmesh.new()
    head_bm = bmesh.new()
    amber_bm = bmesh.new()

    # 1) Iconic W114 VERTICAL STACKED twin headlamp pods (chrome housing + 2 round halogen bulbs + lower amber strip)
    hx_abs = 0.595
    hy_mid = 0.625
    pod_w, pod_h = 0.175, 0.295
    for sx in (-1.0, 1.0):
        hx = sx * hx_abs
        # Outer chrome bezel pod
        lib._add_beveled_box_bm(chrome_bm, (hx, hy_mid, z_f + 0.012), (pod_w + 0.032, pod_h + 0.030, 0.044), bevel=0.016, bevel_segments=2)
        # Inner dark reflector recess
        lib._add_beveled_box_bm(trim_bm, (hx, hy_mid, z_f + 0.022), (pod_w, pod_h, 0.028), bevel=0.012)
        # Upper & lower stacked warm halogen glass rounds
        for dy, rad in ((0.068, 0.066), (-0.035, 0.058)):
            lib._add_cylinder_bm(chrome_bm, (hx, hy_mid + dy, z_f + 0.030), rad + 0.010, rad + 0.010, 0.016, segments=18, axis="z")
            lib._add_cylinder_bm(head_bm, (hx, hy_mid + dy, z_f + 0.036), rad, rad * 0.94, 0.018, segments=18, axis="z")
        # Lower vertical-pod amber indicator bar
        lib._add_beveled_box_bm(amber_bm, (hx, hy_mid - 0.118, z_f + 0.032), (pod_w * 0.88, 0.042, 0.018), bevel=0.005)
        # Subtle glass vertical trim divider bar
        lib._add_beveled_box_bm(chrome_bm, (hx + sx * 0.095, hy_mid, z_f + 0.030), (0.012, pod_h * 0.92, 0.016), bevel=0.002)

    # 2) Tall upright classic Mercedes chrome radiator grille standing proud on nose
    gr_w, gr_h, gr_y = 0.560, 0.365, 0.650
    gr_z = z_f + 0.022
    # Chrome perimeter shell (tall proud crown arch)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y + gr_h * 0.50, gr_z), (gr_w + 0.048, 0.044, 0.048), bevel=0.012)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y - gr_h * 0.50, gr_z), (gr_w + 0.038, 0.034, 0.042), bevel=0.008)
    for sx in (-1.0, 1.0):
        lib._add_beveled_box_bm(chrome_bm, (sx * gr_w * 0.50, gr_y, gr_z), (0.038, gr_h + 0.030, 0.046), bevel=0.008)
    # Recessed dark mesh + chrome vertical center spine + 6 crisp horizontal chrome slats
    lib._add_beveled_box_bm(trim_bm, (0.0, gr_y, gr_z - 0.004), (gr_w - 0.01, gr_h - 0.01, 0.032), bevel=0.004)
    lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y, gr_z + 0.016), (0.018, gr_h - 0.01, 0.018), bevel=0.003)
    for i in range(6):
        t = ((i + 1) / 7.0) * 2.0 - 1.0
        lib._add_beveled_box_bm(chrome_bm, (0.0, gr_y + t * gr_h * 0.44, gr_z + 0.014), (gr_w - 0.02, 0.010, 0.016), bevel=0.002)

    # Standing Mercedes hood ornament (pedestal + chrome ring + 3-pointed star)
    em_y = gr_y + gr_h * 0.50 + 0.064
    em_z = gr_z - 0.010
    lib._add_cylinder_bm(chrome_bm, (0.0, em_y - 0.032, em_z), 0.012, 0.007, 0.036, segments=10, axis="y")
    ring_r = 0.034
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

    # 3) Classic rubber bumper strips & vertical overriders (front & rear)
    fcfg = SPEC["front"]
    rcfg = SPEC["rear"]
    w_fb = float(front_st["w_belt"]) * 2.0 + 0.050
    w_rb = float(rear_st["w_belt"]) * 2.0 + 0.050
    for sx in (-1.0, 1.0):
        # Front vertical rubber overriders
        lib._add_beveled_box_bm(trim_bm, (sx * 0.34, float(fcfg["bumper_y"]), z_f + float(fcfg["bumper_depth"]) * 0.94), (0.044, 0.145, 0.046), bevel=0.008)
        # Rear vertical rubber overriders
        lib._add_beveled_box_bm(trim_bm, (sx * 0.38, float(rcfg["bumper_y"]), z_r - float(rcfg["bumper_depth"]) * 0.94), (0.044, 0.145, 0.046), bevel=0.008)
    # Thin horizontal black rubber strip along blade bumpers
    lib._add_beveled_box_bm(trim_bm, (0.0, float(fcfg["bumper_y"]), z_f + float(fcfg["bumper_depth"]) * 0.88), (w_fb, 0.030, 0.020), bevel=0.004)
    lib._add_beveled_box_bm(trim_bm, (0.0, float(rcfg["bumper_y"]), z_r - float(rcfg["bumper_depth"]) * 0.88), (w_rb, 0.030, 0.020), bevel=0.004)

    # 4) Full chrome greenhouse window surrounds + chrome side strip + lower rocker sill trim
    cab_start, cab_end = lib._default_cabin_bounds(raw_st)
    cab_st = raw_st[cab_start : cab_end + 1]
    roof_st = [s for s in cab_st if float(s["y_top"]) - float(s["y_belt"]) > 0.18] or cab_st
    s_rear_base, s_front_base = cab_st[0], cab_st[-1]
    s_roof_r, s_roof_f = roof_st[0], roof_st[-1]

    for sx in (-1.0, 1.0):
        # Upper roof drip-rail chrome
        for k in range(len(roof_st) - 1):
            r0, r1 = roof_st[k], roof_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(r0["w_top"]) + 0.006), float(r0["y_top"]) - 0.026, float(r0["z"])),
                (sx * (float(r1["w_top"]) + 0.006), float(r1["y_top"]) - 0.026, float(r1["z"])),
                0.016, 0.015, bevel=0.002,
            )
        # Beltline chrome molding
        for k in range(len(cab_st) - 1):
            c0, c1 = cab_st[k], cab_st[k + 1]
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(c0["w_belt"]) - 0.002), float(c0["y_belt"]) + 0.008, float(c0["z"])),
                (sx * (float(c1["w_belt"]) - 0.002), float(c1["y_belt"]) + 0.008, float(c1["z"])),
                0.016, 0.014, bevel=0.002,
            )
        # Chrome A & C pillar outer accent strips
        lib._add_strut_bm(
            chrome_bm,
            (sx * (float(s_front_base["w_belt"]) - 0.006), float(s_front_base["y_belt"]) + 0.004, float(s_front_base["z"]) - 0.016),
            (sx * (float(s_roof_f["w_top"]) + 0.002), float(s_roof_f["y_top"]) - 0.026, float(s_roof_f["z"]) - 0.016),
            0.014, 0.014, bevel=0.002,
        )
        lib._add_strut_bm(
            chrome_bm,
            (sx * (float(s_rear_base["w_belt"]) - 0.006), float(s_rear_base["y_belt"]) + 0.004, float(s_rear_base["z"]) + 0.024),
            (sx * (float(s_roof_r["w_top"]) + 0.002), float(s_roof_r["y_top"]) - 0.026, float(s_roof_r["z"]) + 0.024),
            0.014, 0.014, bevel=0.002,
        )
        # Side chrome + black body trim spear running between bumpers
        for zi in range(8):
            za = lib._lerp(-2.06, 2.08, zi / 8.0)
            zb = lib._lerp(-2.06, 2.08, (zi + 1) / 8.0)
            sa = lib._sample_station_at_z(raw_st, za)
            sb = lib._sample_station_at_z(raw_st, zb)
            ya = lib._lerp(float(sa["y_bot"]), float(sa["y_belt"]), 0.60)
            yb = lib._lerp(float(sb["y_bot"]), float(sb["y_belt"]), 0.60)
            lib._add_strut_bm(
                chrome_bm,
                (sx * (float(sa["w_mid"]) + 0.006), ya, za),
                (sx * (float(sb["w_mid"]) + 0.006), yb, zb),
                0.018, 0.022, bevel=0.002,
            )
        # Lower chrome rocker sill molding between wheel arches
        lib._add_strut_bm(chrome_bm, (sx * 0.788, 0.220, -0.96), (sx * 0.788, 0.220, 1.03), 0.018, 0.020, bevel=0.002)

    # 5) Subtle horizontal ribs across vintage W114 tail lamps
    tl_x = float(rcfg["taillight_x"])
    tl_y = float(rcfg["taillight_y"])
    tl_w = float(rcfg["taillight_w"])
    for sx in (-1.0, 1.0):
        for ry_off in (-0.030, 0.0, 0.030):
            lib._add_beveled_box_bm(trim_bm, (sx * tl_x, tl_y + ry_off, z_r - 0.016), (tl_w * 0.96, 0.008, 0.008), bevel=0.001)
    # Chrome trunk lid handle strip above rear plate
    lib._add_beveled_box_bm(chrome_bm, (0.0, float(rcfg["plate_y"]) + 0.085, z_r - 0.012), (0.34, 0.020, 0.018), bevel=0.003)

    return {
        "chrome_objs": [lib._finish_bmesh_object(chrome_bm, "Merc70_Chrome_Trim", mats["Chrome_Trim"], sharp_angle_deg=42.0)],
        "trim_objs": [lib._finish_bmesh_object(trim_bm, "Merc70_Trim_Matte", mats["Trim_Matte"], sharp_angle_deg=38.0)],
        "headlights": lib._finish_bmesh_object(head_bm, "Headlights", mats["Headlights"], sharp_angle_deg=45.0),
        "amber": lib._finish_bmesh_object(amber_bm, "Merc70_Amber_Front", mats["Amber_Signal"], sharp_angle_deg=42.0),
    }


def build(out_glb: str | None = None, preview_dir: str | None = r"C:\scratch\previews") -> Dict[str, Any]:
    """Build Mercedes-Benz 230 W114 (1970) and export standardized `.glb`."""
    lib.reset_scene()
    car_id = str(SPEC["id"])
    dims = SPEC["dims"]
    mats = lib.make_materials(SPEC)

    body = lib.build_sculpted_body(SPEC, mats)
    front = lib.build_fascia_front(SPEC, mats)
    rear = lib.build_fascia_rear(SPEC, mats)
    acc = lib.build_accessories(SPEC, mats)
    sig = _add_merc70_signature_trim(mats)

    # Replace default rectangular Headlights mesh with iconic stacked vertical twin pods
    import bpy
    bpy.data.objects.remove(front["headlights"], do_unlink=True)
    sig["headlights"].name = "Headlights"
    sig["headlights"].data.name = "Headlights"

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
        [front["amber"], rear["amber"], sig["amber"]],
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
