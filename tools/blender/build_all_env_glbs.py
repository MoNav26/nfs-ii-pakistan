"""
Grand Trunk '97 — All-6-Cities Blender 4.5.10 LTS Hero Environment Builder
Exports 14 lightweight, grounded, dusk-lit PBR GLB assets into assets/models/env/:
  Karachi:   karachi_teen_talwar, karachi_clifton_apt, karachi_saddar_arcade, karachi_lamp
  Lahore:    lahore_minar, lahore_badshahi, lahore_mall_brick
  Islamabad: islamabad_faisal, islamabad_blue_area
  Peshawar:  peshawar_bab_khyber, peshawar_jharoka
  Quetta:    quetta_fort, quetta_compound
  Murree:    murree_gpo, murree_cottage

Run:
  "C:/Program Files/Blender Foundation/Blender 4.5/blender.exe" --background --python tools/blender/build_all_env_glbs.py
"""
import json
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_DIR = os.path.join(REPO_ROOT, "assets", "models", "env")
DEMO_DIR = os.path.join(REPO_ROOT, "demo-blender")
if DEMO_DIR not in sys.path:
    sys.path.insert(0, DEMO_DIR)

# Reuse proven, bevelled helpers & Karachi builders from build_karachi_demo.py
import build_karachi_demo as K


def export_env_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_lights=False,
        export_cameras=False,
    )
    tris = 0
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    for o in bpy.data.objects:
        if o.type != 'MESH':
            continue
        mesh = o.data
        mesh.calc_loop_triangles()
        tris += len(mesh.loop_triangles)
        for corner in o.bound_box:
            wc = o.matrix_world @ Vector(corner)
            mins.x, mins.y, mins.z = min(mins.x, wc.x), min(mins.y, wc.y), min(mins.z, wc.z)
            maxs.x, maxs.y, maxs.z = max(maxs.x, wc.x), max(maxs.y, wc.y), max(maxs.z, wc.z)
    kb = round(os.path.getsize(path) / 1024.0, 1)
    dim = [round(maxs.x - mins.x, 2), round(maxs.y - mins.y, 2), round(maxs.z - mins.z, 2)]
    print(f"EXPORTED {filename}: {kb} KB | {tris} tris | size={dim}")
    return {"file": filename, "kb": kb, "tris": tris, "dims_m": dim}


def add_bulbous_dome(name, r, h, loc, mat, segs=18, rings=10):
    """Authentic Mughal / Indo-Saracenic bulbous onion dome."""
    bm = bmesh.new()
    prof = []
    for i in range(rings + 1):
        t = i / rings
        # Bulbous swell around t=0.28 tapering smoothly to tip
        rad = r * math.sin(t * math.pi) ** 0.72 * (1.0 + 0.14 * math.sin(t * math.pi * 1.4))
        if i == 0:
            rad = r * 0.88
        if i == rings:
            rad = 0.02
        prof.append((max(0.015, rad), t * h))
    ring_verts = []
    for rad, z in prof:
        rv = []
        for j in range(segs):
            a = (j / segs) * math.tau
            rv.append(bm.verts.new((math.cos(a) * rad, math.sin(a) * rad, z)))
        ring_verts.append(rv)
    for i in range(rings):
        r0, r1 = ring_verts[i], ring_verts[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
    bm.faces.new(list(reversed(ring_verts[0])))
    bm.faces.new(ring_verts[-1])
    obj = K.finish_mesh(bm, name, mat, smooth=True)
    obj.location = loc
    return obj


def add_gable_roof(name, w, d, ridge_h, loc, mat, overhang=0.45):
    """Crisp pitched triangular gable roof spanning along X (ridge parallel to X)."""
    bm = bmesh.new()
    hw, hd = w * 0.5 + overhang, d * 0.5 + overhang
    v = [
        bm.verts.new((-hw, -hd, 0.0)), bm.verts.new((hw, -hd, 0.0)),
        bm.verts.new((hw, hd, 0.0)),   bm.verts.new((-hw, hd, 0.0)),
        bm.verts.new((-hw, 0.0, ridge_h)), bm.verts.new((hw, 0.0, ridge_h)),
    ]
    bm.faces.new((v[0], v[1], v[5], v[4]))
    bm.faces.new((v[2], v[3], v[4], v[5]))
    bm.faces.new((v[3], v[0], v[4]))
    bm.faces.new((v[1], v[2], v[5]))
    bm.faces.new((v[0], v[3], v[2], v[1]))
    obj = K.finish_mesh(bm, name, mat, smooth=False)
    obj.location = loc
    return obj


def add_solar_row(prefix, cx, cy, z, count, metal_mat, solar_mat, rot_x=0.42):
    for i in range(count):
        px = cx + (i - (count - 1) * 0.5) * 1.85
        K.add_box(f"{prefix}_Frame_{i}", (1.62, 1.24, 0.07), (px, cy, z), metal_mat, rot=(rot_x, 0, 0))
        K.add_box(f"{prefix}_Cell_{i}", (1.48, 1.10, 0.05), (px, cy - 0.01, z + 0.045), solar_mat, rot=(rot_x, 0, 0))


# =============================================================================
# KARACHI (reuse demo builders + standalone ornate lamp)
# =============================================================================
def build_karachi():
    K.OUT_DIR = OUT_DIR
    out = [
        K.build_teen_talwar(),
        K.build_clifton_apt(),
        K.build_saddar_arcade(),
    ]
    # Standalone ornate double-arm Clifton promenade sodium streetlamp
    K.clear_scene()
    cast_iron = K.make_mat("KL_Iron", (0.10, 0.13, 0.15), roughness=0.40, metallic=0.82)
    bulb = K.make_mat("KL_Bulb", (1.0, 0.88, 0.60), roughness=0.08, emission=(1.0, 0.76, 0.36), emit_strength=4.5)
    K.add_cyl("LampPlinth", 0.34, 0.28, 0.45, 8, (0, 0, 0.225), cast_iron)
    K.add_cyl("LampBase", 0.24, 0.16, 1.15, 10, (0, 0, 0.98), cast_iron)
    K.add_cyl("LampCollar", 0.21, 0.21, 0.14, 10, (0, 0, 1.56), cast_iron)
    K.add_cyl("LampShaft", 0.13, 0.085, 5.1, 10, (0, 0, 4.12), cast_iron)
    K.add_cyl("LampFinial", 0.11, 0.02, 0.55, 8, (0, 0, 6.88), cast_iron)
    K.add_box("LampArm", (1.45, 0.09, 0.10), (0.72, 0, 6.32), cast_iron, rot=(0, -0.14, 0), bevel=0.015)
    K.add_box("LampBrace", (0.76, 0.06, 0.06), (0.36, 0, 5.95), cast_iron, rot=(0, -0.68, 0))
    K.add_box("LampHood", (0.72, 0.36, 0.17), (1.40, 0, 6.42), cast_iron, bevel=0.025)
    K.add_box("LampBulb", (0.56, 0.24, 0.07), (1.40, 0, 6.31), bulb)
    out.append(export_env_glb("karachi_lamp.glb"))
    return out


# =============================================================================
# LAHORE: Minar-e-Pakistan, Badshahi Mosque, Mall Road Indo-Saracenic Block
# =============================================================================
def build_lahore():
    out = []

    # 1) Minar-e-Pakistan (~32m tall stylized tower)
    K.clear_scene()
    marble = K.make_mat("LM_Marble", (0.91, 0.89, 0.85), roughness=0.40)
    taxila = K.make_mat("LM_Taxila", (0.62, 0.58, 0.52), roughness=0.78)
    green = K.make_mat("LM_Turf", (0.14, 0.36, 0.14), roughness=0.92)
    brass = K.make_mat("LM_Brass", (0.82, 0.62, 0.22), roughness=0.28, metallic=0.88)
    glow = K.make_mat("LM_Glow", (1.0, 0.85, 0.52), roughness=0.12, emission=(1.0, 0.76, 0.34), emit_strength=2.8)
    water = K.make_mat("LM_Water", (0.10, 0.42, 0.46), roughness=0.12, metallic=0.25)

    K.add_cyl("Lawn", 11.5, 11.5, 0.25, 24, (0, 0, 0.125), green)
    K.add_cyl("PoolRim", 8.6, 8.6, 0.45, 20, (0, 0, 0.28), taxila)
    K.add_cyl("PoolWater", 7.9, 7.9, 0.46, 20, (0, 0, 0.30), water)
    # 5-pointed star stepped marble platform
    K.add_cyl("StarBase", 5.8, 5.2, 1.35, 10, (0, 0, 0.85), taxila)
    K.add_cyl("StarDeck", 4.6, 4.1, 0.85, 10, (0, 0, 1.90), marble)
    # Sweeping floral petals (10 curved-angle concrete-marble ribs)
    for k in range(10):
        a = (k / 10.0) * math.tau
        px, py = math.cos(a) * 3.15, math.sin(a) * 3.15
        K.add_box(f"Petal_{k}", (1.35, 0.48, 5.6), (px, py, 4.75), marble, rot=(0, -0.34, a), bevel=0.04)
    # Tall tapering fluted shaft
    K.add_cyl("ShaftLower", 1.75, 1.15, 11.0, 16, (0, 0, 9.2), marble)
    K.add_cyl("Gallery1", 2.05, 2.05, 0.55, 16, (0, 0, 14.8), taxila)
    K.add_cyl("Gallery1Glow", 1.55, 1.55, 0.72, 16, (0, 0, 15.35), glow)
    K.add_cyl("ShaftUpper", 1.12, 0.78, 9.0, 16, (0, 0, 19.8), marble)
    K.add_cyl("Gallery2", 1.65, 1.65, 0.48, 16, (0, 0, 24.4), marble)
    add_bulbous_dome("TopDome", 1.18, 2.6, (0, 0, 24.6), marble, segs=16, rings=8)
    K.add_cyl("Spire", 0.14, 0.02, 3.6, 8, (0, 0, 28.8), brass)
    out.append(export_env_glb("lahore_minar.glb"))

    # 2) Badshahi Mosque (red sandstone + 3 white marble bulbous domes + 4 minarets)
    K.clear_scene()
    red = K.make_mat("BM_RedStone", (0.60, 0.22, 0.16), roughness=0.82)
    red_trim = K.make_mat("BM_RedTrim", (0.76, 0.34, 0.24), roughness=0.76)
    white = K.make_mat("BM_Marble", (0.94, 0.92, 0.88), roughness=0.34)
    brass = K.make_mat("BM_Brass", (0.84, 0.64, 0.22), roughness=0.25, metallic=0.88)
    glow = K.make_mat("BM_Glow", (1.0, 0.82, 0.46), roughness=0.14, emission=(1.0, 0.72, 0.28), emit_strength=2.2)

    K.add_box("Plinth", (28.0, 14.0, 1.2), (0, 0, 0.6), red_trim, bevel=0.05)
    K.add_box("PrayerHall", (24.0, 10.2, 8.8), (0, 0.6, 5.4), red, bevel=0.06)
    # Grand central Pishtaq (iwan portal) with recessed arch + warm glow
    K.add_box("Pishtaq", (8.2, 1.8, 12.2), (0, -4.6, 7.1), red_trim, bevel=0.05)
    K.add_arch_spandrel("GrandIwan", 7.4, 9.6, 1.2, 5.2, 4.4, (0, -5.2, 1.2), white, segs=12)
    K.add_box("IwanGlow", (5.0, 0.3, 6.2), (0, -4.2, 4.2), glow)
    # Flanking side arched bays
    for sx in (-1, 1):
        for b in (1, 2):
            bx = sx * (5.8 + (b - 1) * 4.2)
            K.add_arch_spandrel(f"SideArch_{sx}_{b}", 3.9, 6.8, 0.9, 2.5, 2.6, (bx, -4.6, 1.2), red_trim, segs=8)
            K.add_box(f"SideGlow_{sx}_{b}", (2.3, 0.25, 3.8), (bx, -3.9, 3.1), glow)
    # White marble parapet inlay stripe
    K.add_box("ParapetWhite", (24.4, 10.6, 0.72), (0, 0.6, 9.9), white, bevel=0.03)
    # 3 iconic white bulbous marble domes
    add_bulbous_dome("DomeCenter", 4.1, 7.2, (0, 0.8, 10.0), white, segs=20, rings=10)
    K.add_cyl("FinialC", 0.16, 0.025, 2.4, 8, (0, 0.8, 18.2), brass)
    for sx in (-1, 1):
        add_bulbous_dome(f"DomeSide_{sx}", 2.75, 5.0, (sx * 7.4, 0.8, 10.0), white, segs=16, rings=9)
        K.add_cyl(f"FinialS_{sx}", 0.12, 0.02, 1.7, 6, (sx * 7.4, 0.8, 15.6), brass)
    # 4 octagonal red-sandstone corner minarets w/ white marble chhatris
    for sx in (-1, 1):
        for sy in (-1, 1):
            mx, my = sx * 13.0, sy * 6.0
            K.add_cyl(f"Min_{sx}_{sy}", 1.38, 0.98, 16.5, 8, (mx, my, 8.8), red)
            K.add_cyl(f"MinBal1_{sx}_{sy}", 1.55, 1.48, 0.55, 8, (mx, my, 9.4), white)
            K.add_cyl(f"MinBal2_{sx}_{sy}", 1.42, 1.36, 0.55, 8, (mx, my, 16.9), white)
            add_bulbous_dome(f"MinDome_{sx}_{sy}", 1.05, 2.1, (mx, my, 17.8), white, segs=12, rings=6)
            K.add_cyl(f"MinFin_{sx}_{sy}", 0.08, 0.015, 1.1, 6, (mx, my, 20.2), brass)
    out.append(export_env_glb("lahore_badshahi.glb"))

    # 3) Mall Road Indo-Saracenic Red-Brick Block (w/ jharokas, awnings, chhatri cupolas)
    K.clear_scene()
    brick = K.make_mat("LB_Brick", (0.58, 0.23, 0.17), roughness=0.84)
    cream = K.make_mat("LB_Cream", (0.90, 0.84, 0.72), roughness=0.72)
    wood = K.make_mat("LB_Wood", (0.28, 0.16, 0.09), roughness=0.68)
    aw_a = K.make_mat("LB_AwA", (0.78, 0.20, 0.14), roughness=0.86)
    aw_b = K.make_mat("LB_AwB", (0.92, 0.74, 0.24), roughness=0.86)
    win_l = K.make_mat("LB_WinLit", (1.0, 0.78, 0.40), roughness=0.18, emission=(1.0, 0.68, 0.26), emit_strength=1.55)
    win_d = K.make_mat("LB_WinDark", (0.14, 0.17, 0.22), roughness=0.16)
    tank = K.make_mat("LB_Tank", (0.09, 0.34, 0.64), roughness=0.42)

    W, D = 15.0, 10.0
    K.add_box("Plinth", (W + 0.6, D + 0.6, 0.52), (0, 0, 0.26), cream, bevel=0.03)
    K.add_box("Core", (W - 0.5, D - 1.6, 11.4), (0, 0.7, 6.1), brick, bevel=0.04)
    bw = W / 4.0
    for i in range(4):
        bx = -W * 0.5 + (i + 0.5) * bw
        K.add_arch_spandrel(f"Arch_{i}", bw, 4.1, 0.65, bw - 0.8, 2.15, (bx, -D * 0.5 + 0.32, 0.35), brick, segs=10)
        K.add_box(f"Aw_{i}", (bw - 0.32, 1.5, 0.14), (bx, -D * 0.5 - 0.35, 3.05), aw_a if i % 2 == 0 else aw_b, rot=(0.24, 0, 0))
        K.add_box(f"Shop_{i}", (bw - 1.1, 0.18, 2.55), (bx, -D * 0.5 + 1.25, 1.65), win_l if i in (0, 2, 3) else wood)
        # Projecting wooden jharoka bays on upper floors
        for fl in (0, 1):
            fz = 4.6 + fl * 3.45
            K.add_box(f"JCorb_{fl}_{i}", (1.9, 0.9, 0.26), (bx, -D * 0.5 + 0.05, fz + 0.18), wood)
            K.add_box(f"JBox_{fl}_{i}", (1.85, 0.88, 2.05), (bx, -D * 0.5 - 0.12, fz + 1.28), wood, bevel=0.02)
            K.add_box(f"JWin_{fl}_{i}", (1.28, 0.14, 1.28), (bx, -D * 0.5 - 0.54, fz + 1.38), win_l if (fl + i) % 2 == 0 else win_d)
            K.add_box(f"JRoof_{fl}_{i}", (2.25, 1.22, 0.16), (bx, -D * 0.5 - 0.24, fz + 2.40), cream, rot=(0.22, 0, 0))
    K.add_box("BandMid", (W + 0.55, D + 0.45, 0.32), (0, 0.1, 4.48), cream, bevel=0.03)
    K.add_box("BandTop", (W + 0.75, D + 0.65, 0.44), (0, 0.1, 11.75), cream, bevel=0.04)
    for sx in (-1, 1):
        cx, cy = sx * (W * 0.5 - 0.8), -D * 0.5 + 0.8
        K.add_cyl(f"CB_{sx}", 0.95, 0.9, 0.5, 8, (cx, cy, 12.15), cream)
        add_bulbous_dome(f"CD_{sx}", 0.88, 1.6, (cx, cy, 12.45), cream, segs=12, rings=6)
    K.add_cyl("Tank", 0.72, 0.72, 1.4, 12, (3.6, 2.2, 12.6), tank)
    out.append(export_env_glb("lahore_mall_brick.glb"))
    return out


# =============================================================================
# ISLAMABAD: Faisal Mosque & Blue Area Modernist Glass Tower
# =============================================================================
def build_islamabad():
    out = []

    # 1) Faisal Mosque (iconic sloping desert-tent marble sanctuary + 4 needle minarets)
    K.clear_scene()
    marble = K.make_mat("FM_Marble", (0.95, 0.94, 0.91), roughness=0.34)
    concrete = K.make_mat("FM_Conc", (0.76, 0.76, 0.74), roughness=0.68)
    gold = K.make_mat("FM_Gold", (0.86, 0.66, 0.22), roughness=0.22, metallic=0.90)
    glow = K.make_mat("FM_Glow", (1.0, 0.88, 0.60), roughness=0.14, emission=(1.0, 0.78, 0.42), emit_strength=2.2)
    pool = K.make_mat("FM_Pool", (0.12, 0.46, 0.56), roughness=0.10, metallic=0.30)

    K.add_box("Courtyard", (28.0, 22.0, 0.9), (0, 0, 0.45), marble, bevel=0.05)
    K.add_box("ReflectPool", (11.0, 5.2, 0.94), (0, -7.8, 0.48), pool)
    # 4-corner iconic triangular desert-tent sanctuary shell (pyramidal peak w/ recessed glowing walls)
    bm = bmesh.new()
    s = 8.4
    base_h = 1.0
    apex = bm.verts.new((0, 0, 15.6))
    c0 = bm.verts.new((-s, -s, base_h))
    c1 = bm.verts.new((s, -s, base_h))
    c2 = bm.verts.new((s, s, base_h))
    c3 = bm.verts.new((-s, s, base_h))
    m0 = bm.verts.new((0, -s * 0.62, 6.2))
    m1 = bm.verts.new((s * 0.62, 0, 6.2))
    m2 = bm.verts.new((0, s * 0.62, 6.2))
    m3 = bm.verts.new((-s * 0.62, 0, 6.2))
    for a, b, m in [(c0, c1, m0), (c1, c2, m1), (c2, c3, m2), (c3, c0, m3)]:
        bm.faces.new((a, m, apex))
        bm.faces.new((m, b, apex))
        bm.faces.new((a, b, m))
    K.finish_mesh(bm, "TentShell", marble, smooth=False)
    # Glowing recessed triangular entrance glazing
    for ang in (0, math.pi / 2, math.pi, -math.pi / 2):
        K.add_box(f"Glaze_{round(ang,2)}", (6.2, 0.35, 3.8), (math.sin(ang) * 5.2, -math.cos(ang) * 5.2, 2.8), glow, rot=(0, 0, ang))
    K.add_cyl("Finial", 0.18, 0.03, 2.4, 8, (0, 0, 16.5), gold)
    # 4 tall slender needle minarets with brass caps
    for sx in (-1, 1):
        for sy in (-1, 1):
            mx, my = sx * 10.6, sy * 8.6
            K.add_cyl(f"Min_{sx}_{sy}", 0.92, 0.56, 26.5, 4, (mx, my, 13.8), marble, rot=(0, 0, math.pi / 4))
            K.add_cyl(f"MinRing_{sx}_{sy}", 0.88, 0.88, 0.85, 8, (mx, my, 21.8), glow)
            K.add_cyl(f"MinCap_{sx}_{sy}", 0.62, 0.06, 2.1, 8, (mx, my, 28.0), gold)
    out.append(export_env_glb("islamabad_faisal.glb"))

    # 2) Blue Area Modernist Marble & Glass Tower
    K.clear_scene()
    marble = K.make_mat("BA_Marble", (0.89, 0.88, 0.85), roughness=0.45)
    granite = K.make_mat("BA_Granite", (0.28, 0.30, 0.34), roughness=0.60)
    glass = K.make_mat("BA_Glass", (0.12, 0.24, 0.36), roughness=0.10, metallic=0.72)
    glass_l = K.make_mat("BA_GlassLit", (1.0, 0.86, 0.62), roughness=0.12, emission=(1.0, 0.78, 0.44), emit_strength=1.35)
    metal = K.make_mat("BA_Metal", (0.56, 0.59, 0.63), roughness=0.35, metallic=0.78)
    solar = K.make_mat("BA_Solar", (0.06, 0.11, 0.24), roughness=0.18, metallic=0.68)

    W, D, H = 14.0, 10.0, 21.0
    K.add_box("SetbackPlinth", (W + 1.8, D + 1.8, 0.65), (0, 0, 0.325), granite, bevel=0.04)
    K.add_box("TowerCore", (W, D, H), (0, 0, 0.6 + H * 0.5), marble, bevel=0.04)
    # Cantilevered lobby entrance canopy
    K.add_box("Canopy", (7.6, 3.0, 0.28), (0, -D * 0.5 - 1.2, 4.15), metal, bevel=0.03)
    K.add_box("LobbyGlass", (6.8, 0.22, 3.4), (0, -D * 0.5 + 0.04, 2.3), glass_l)
    # Recessed dark glass curtain bands + crisp vertical marble brise-soleil fins
    for fl in range(5):
        fz = 5.4 + fl * 3.1
        K.add_box(f"BandF_{fl}", (W - 0.8, 0.18, 2.05), (0, -D * 0.5 + 0.04, fz), glass_l if fl in (1, 3) else glass)
        K.add_box(f"BandB_{fl}", (W - 0.8, 0.18, 2.05), (0, D * 0.5 - 0.04, fz), glass)
        for sx in (-1, 1):
            K.add_box(f"BandS_{fl}_{sx}", (0.18, D - 1.2, 2.05), (sx * (W * 0.5 - 0.04), 0, fz), glass_l if fl == 2 else glass)
    for fi in range(7):
        fx = -W * 0.5 + 1.2 + fi * ((W - 2.4) / 6.0)
        K.add_box(f"FinF_{fi}", (0.28, 0.68, H - 4.4), (fx, -D * 0.5 - 0.18, 4.6 + (H - 4.4) * 0.5), marble)
    K.add_box("RoofCap", (W + 0.6, D + 0.6, 0.55), (0, 0, H + 0.8), granite, bevel=0.04)
    K.add_box("Chiller", (4.2, 2.8, 1.8), (-3.0, 1.4, H + 1.9), metal, bevel=0.03)
    add_solar_row("ISBSol", 2.8, -1.0, H + 1.55, 3, metal, solar)
    out.append(export_env_glb("islamabad_blue_area.glb"))
    return out


# =============================================================================
# PESHAWAR: Bab-e-Khyber Fortress Gate & Qissa Khwani Jharoka House
# =============================================================================
def build_peshawar():
    out = []

    # 1) Bab-e-Khyber monumental sandstone gateway arch
    K.clear_scene()
    stone = K.make_mat("BK_Stone", (0.76, 0.62, 0.42), roughness=0.86)
    stone_d = K.make_mat("BK_StoneDark", (0.54, 0.42, 0.28), roughness=0.90)
    trim = K.make_mat("BK_Trim", (0.86, 0.74, 0.54), roughness=0.78)
    glow = K.make_mat("BK_Glow", (1.0, 0.78, 0.42), roughness=0.14, emission=(1.0, 0.68, 0.28), emit_strength=2.8)

    K.add_arch_spandrel("MainGate", 18.0, 13.8, 4.8, 9.6, 4.4, (0, 0, 0), stone, segs=12)
    K.add_box("GateCornice", (18.8, 5.4, 0.65), (0, 0, 13.9), trim, bevel=0.04)
    # Crenellated merlons across crest
    for i in range(-6, 7):
        K.add_box(f"Merlon_{i}", (0.88, 0.85, 1.15), (i * 1.4, -2.05, 14.75), stone_d)
        K.add_box(f"MerlonB_{i}", (0.88, 0.85, 1.15), (i * 1.4, 2.05, 14.75), stone_d)
    # Flanking fortress bastions
    for sx in (-1, 1):
        K.add_box(f"Bastion_{sx}", (4.4, 6.6, 15.2), (sx * 10.2, 0, 7.6), stone, bevel=0.06)
        K.add_box(f"BastionCap_{sx}", (5.0, 7.2, 0.65), (sx * 10.2, 0, 15.4), trim, bevel=0.04)
        for m in (-1, 0, 1):
            K.add_box(f"BMer_{sx}_{m}", (0.95, 0.95, 1.1), (sx * 10.2 + m * 1.65, -3.0, 16.2), stone_d)
        # Warm gateway lanterns
        K.add_cyl(f"Lantern_{sx}", 0.24, 0.18, 0.52, 8, (sx * 5.2, -2.65, 5.6), glow)
    out.append(export_env_glb("peshawar_bab_khyber.glb"))

    # 2) Qissa Khwani Bazaar Timber-and-Brick Jharoka House
    K.clear_scene()
    brick = K.make_mat("PW_Brick", (0.64, 0.42, 0.29), roughness=0.88)
    wood = K.make_mat("PW_Timber", (0.28, 0.17, 0.09), roughness=0.72)
    terra = K.make_mat("PW_Terra", (0.68, 0.31, 0.20), roughness=0.82)
    aw_a = K.make_mat("PW_AwA", (0.76, 0.36, 0.14), roughness=0.86)
    aw_b = K.make_mat("PW_AwB", (0.90, 0.78, 0.56), roughness=0.86)
    win_l = K.make_mat("PW_WinLit", (1.0, 0.78, 0.40), roughness=0.18, emission=(1.0, 0.68, 0.26), emit_strength=1.55)
    win_d = K.make_mat("PW_WinDark", (0.14, 0.15, 0.18), roughness=0.16)
    tank = K.make_mat("PW_Tank", (0.12, 0.38, 0.64), roughness=0.45)

    W, D = 12.6, 9.2
    K.add_box("Plinth", (W + 0.5, D + 0.5, 0.48), (0, 0, 0.24), wood, bevel=0.03)
    K.add_box("Core", (W, D, 9.8), (0, 0, 5.2), brick, bevel=0.04)
    # Horizontal seismic timber belt lacing
    for z in (3.6, 6.9, 9.85):
        K.add_box(f"Belt_{z}", (W + 0.24, D + 0.24, 0.22), (0, 0, z), wood)
    for i in range(3):
        bx = -4.0 + i * 4.0
        K.add_box(f"ShopDoor_{i}", (2.6, 0.22, 2.55), (bx, -D * 0.5 + 0.02, 1.65), win_l if i != 1 else wood)
        K.add_box(f"Aw_{i}", (3.4, 1.55, 0.12), (bx, -D * 0.5 - 0.65, 3.05), aw_a if i % 2 == 0 else aw_b, rot=(0.24, 0, 0))
        # Carved wooden projecting jharokas on floor 2 & 3
        for fl, fz in enumerate((4.1, 7.25)):
            K.add_box(f"Corb_{fl}_{i}", (2.1, 1.05, 0.28), (bx, -D * 0.5 - 0.25, fz), wood)
            K.add_box(f"Jhar_{fl}_{i}", (2.05, 1.0, 2.15), (bx, -D * 0.5 - 0.45, fz + 1.15), wood, bevel=0.02)
            K.add_box(f"JWin_{fl}_{i}", (1.38, 0.14, 1.25), (bx, -D * 0.5 - 0.92, fz + 1.22), win_l if (fl + i) % 2 == 0 else win_d)
            K.add_box(f"JEave_{fl}_{i}", (2.45, 1.4, 0.18), (bx, -D * 0.5 - 0.55, fz + 2.32), terra, rot=(0.24, 0, 0))
    K.add_box("Parapet", (W + 0.4, D + 0.4, 0.85), (0, 0, 10.45), brick, bevel=0.03)
    K.add_cyl("Tank", 0.68, 0.68, 1.35, 12, (3.1, 1.8, 11.2), tank)
    out.append(export_env_glb("peshawar_jharoka.glb"))
    return out


# =============================================================================
# QUETTA: Sandstone Watch Fort & Plateau Compound w/ Solar Array
# =============================================================================
def build_quetta():
    out = []

    # 1) Quetta Sandstone Watch Fort
    K.clear_scene()
    rock = K.make_mat("QF_Rock", (0.68, 0.48, 0.34), roughness=0.90)
    rock_d = K.make_mat("QF_Dark", (0.48, 0.34, 0.24), roughness=0.92)
    wood = K.make_mat("QF_Gate", (0.28, 0.18, 0.10), roughness=0.72)
    glow = K.make_mat("QF_Glow", (1.0, 0.78, 0.40), roughness=0.14, emission=(1.0, 0.68, 0.28), emit_strength=2.6)

    K.add_box("FortWall", (22.0, 12.0, 7.6), (0, 0, 3.8), rock, bevel=0.06)
    K.add_arch_spandrel("FortGate", 6.0, 6.2, 1.4, 3.6, 2.2, (0, -6.2, 0), rock_d, segs=8)
    K.add_box("FortDoor", (3.4, 0.3, 4.0), (0, -5.6, 2.0), wood)
    for i in range(-8, 9):
        K.add_box(f"Mer_{i}", (0.85, 0.85, 0.95), (i * 1.3, -5.7, 8.0), rock_d)
    for sx in (-1, 1):
        K.add_cyl(f"Tower_{sx}", 2.9, 2.55, 11.4, 12, (sx * 10.6, -4.8, 5.7), rock)
        K.add_cyl(f"TowerCap_{sx}", 3.05, 3.05, 0.55, 12, (sx * 10.6, -4.8, 11.5), rock_d)
        K.add_cyl(f"TLight_{sx}", 0.22, 0.22, 0.45, 8, (sx * 10.6, -7.4, 9.2), glow)
    out.append(export_env_glb("quetta_fort.glb"))

    # 2) Quetta Plateau Sandstone Compound (low-slung, thick parapet, solar panels)
    K.clear_scene()
    mud = K.make_mat("QC_Mud", (0.74, 0.60, 0.45), roughness=0.90)
    trim = K.make_mat("QC_Trim", (0.60, 0.46, 0.33), roughness=0.88)
    wood = K.make_mat("QC_Wood", (0.30, 0.20, 0.12), roughness=0.76)
    win_l = K.make_mat("QC_WinLit", (1.0, 0.80, 0.44), roughness=0.18, emission=(1.0, 0.70, 0.28), emit_strength=1.5)
    win_d = K.make_mat("QC_WinDark", (0.14, 0.16, 0.19), roughness=0.18)
    metal = K.make_mat("QC_Metal", (0.58, 0.61, 0.65), roughness=0.36, metallic=0.74)
    solar = K.make_mat("QC_Solar", (0.06, 0.11, 0.25), roughness=0.16, metallic=0.70)
    tank = K.make_mat("QC_Tank", (0.10, 0.36, 0.66), roughness=0.42)

    W, D, H = 13.0, 9.5, 6.8
    K.add_box("Plinth", (W + 0.6, D + 0.6, 0.52), (0, 0, 0.26), trim, bevel=0.04)
    K.add_box("Main", (W, D, H), (0, 0, 0.48 + H * 0.5), mud, bevel=0.05)
    # Recessed shaded front veranda + windows
    K.add_box("VerandaRoof", (W + 0.2, 2.2, 0.22), (0, -D * 0.5 - 0.9, 3.6), trim, rot=(0.14, 0, 0))
    for i in range(4):
        px = -W * 0.5 + 1.2 + i * ((W - 2.4) / 3.0)
        K.add_box(f"VPost_{i}", (0.28, 0.28, 3.25), (px, -D * 0.5 - 1.7, 2.05), wood)
    for i in range(3):
        wx = -3.8 + i * 3.8
        K.add_box(f"WinG_{i}", (1.55, 0.16, 1.5), (wx, -D * 0.5 - 0.01, 2.0), win_l if i != 1 else wood)
        K.add_box(f"WinU_{i}", (1.55, 0.16, 1.3), (wx, -D * 0.5 - 0.01, 5.1), win_l if i == 0 else win_d)
        K.add_box(f"Spout_{i}", (0.16, 0.85, 0.16), (wx, -D * 0.5 - 0.36, H + 0.32), wood)
    K.add_box("Parapet", (W + 0.35, D + 0.35, 0.88), (0, 0, H + 0.85), trim, bevel=0.03)
    add_solar_row("QSol", -1.6, -1.2, H + 1.45, 4, metal, solar, rot_x=0.52)
    K.add_cyl("Tank", 0.72, 0.72, 1.4, 12, (4.0, 2.2, H + 1.65), tank)
    out.append(export_env_glb("quetta_compound.glb"))
    return out


# =============================================================================
# MURREE: Heritage GPO & Hillside Gabled Tin-Roof Cottage
# =============================================================================
def build_murree():
    out = []

    # 1) Murree Mall Road Heritage GPO (green corrugated tin gable roofs + stone retaining wall)
    K.clear_scene()
    stone = K.make_mat("MG_Stone", (0.42, 0.41, 0.38), roughness=0.92)
    cream = K.make_mat("MG_Cream", (0.90, 0.86, 0.78), roughness=0.76)
    timber = K.make_mat("MG_Timber", (0.26, 0.16, 0.10), roughness=0.72)
    tin = K.make_mat("MG_TinGreen", (0.12, 0.32, 0.22), roughness=0.38, metallic=0.45)
    win_l = K.make_mat("MG_WinLit", (1.0, 0.82, 0.44), roughness=0.14, emission=(1.0, 0.72, 0.30), emit_strength=2.2)

    W, D = 14.4, 9.4
    K.add_box("RetainWall", (W + 1.2, D + 1.2, 1.8), (0, 0, 0.9), stone, bevel=0.05)
    K.add_box("MainBody", (W, D, 6.2), (0, 0, 4.9), cream, bevel=0.04)
    # Timber half-framing strips
    for sx in (-1, 0, 1):
        K.add_box(f"BeamV_{sx}", (0.24, D + 0.16, 6.25), (sx * 4.8, 0, 4.9), timber)
    K.add_box("BeamH", (W + 0.2, D + 0.2, 0.24), (0, 0, 5.2), timber)
    for i in range(4):
        wx = -5.1 + i * 3.4
        K.add_box(f"WinG_{i}", (1.5, 0.18, 1.65), (wx, -D * 0.5 - 0.02, 3.6), win_l)
        K.add_box(f"WinU_{i}", (1.45, 0.18, 1.45), (wx, -D * 0.5 - 0.02, 6.45), win_l if i % 2 == 0 else timber)
    # Front entrance porch + pitched gable roof
    K.add_box("PorchDeck", (4.6, 2.4, 0.45), (0, -D * 0.5 - 1.0, 1.95), stone)
    for sx in (-1, 1):
        K.add_box(f"PPost_{sx}", (0.24, 0.24, 2.8), (sx * 1.9, -D * 0.5 - 1.9, 3.4), timber)
    add_gable_roof("MainRoof", W, D, 3.4, (0, 0, 8.0), tin, overhang=0.65)
    add_gable_roof("ClockDormer", 3.6, 3.4, 2.0, (0, -D * 0.5 + 1.2, 8.9), tin, overhang=0.25)
    K.add_cyl("ClockFace", 0.68, 0.68, 0.22, 16, (0, -D * 0.5 - 0.48, 9.6), win_l, rot=(math.pi / 2, 0, 0))
    K.add_box("Chimney", (1.2, 1.2, 3.4), (5.2, 1.8, 9.8), stone, bevel=0.03)
    out.append(export_env_glb("murree_gpo.glb"))

    # 2) Murree Hillside Gabled Cottage (deep stone foundation, red tin roof, timber veranda)
    K.clear_scene()
    stone = K.make_mat("MC_Stone", (0.40, 0.40, 0.36), roughness=0.92)
    plaster = K.make_mat("MC_Plaster", (0.86, 0.80, 0.68), roughness=0.80)
    timber = K.make_mat("MC_Timber", (0.28, 0.17, 0.10), roughness=0.72)
    tin_red = K.make_mat("MC_TinRed", (0.56, 0.16, 0.14), roughness=0.38, metallic=0.45)
    win_l = K.make_mat("MC_WinLit", (1.0, 0.82, 0.44), roughness=0.14, emission=(1.0, 0.72, 0.30), emit_strength=2.3)

    W, D = 10.2, 8.0
    K.add_box("StoneBase", (W + 1.0, D + 1.4, 2.4), (0, -0.2, 1.2), stone, bevel=0.05)
    K.add_box("Body", (W, D - 1.0, 4.8), (0, 0.4, 4.8), plaster, bevel=0.04)
    # Timber veranda + railing
    K.add_box("VerandaDeck", (W + 0.4, 2.0, 0.28), (0, -D * 0.5 + 0.1, 2.52), timber)
    K.add_box("VRail", (W + 0.2, 0.12, 0.10), (0, -D * 0.5 - 0.78, 3.42), timber)
    for i in range(4):
        px = -W * 0.5 + 0.6 + i * ((W - 1.2) / 3.0)
        K.add_box(f"VPost_{i}", (0.22, 0.22, 4.4), (px, -D * 0.5 - 0.78, 4.75), timber)
    for i in range(3):
        wx = -3.0 + i * 3.0
        K.add_box(f"Win_{i}", (1.55, 0.18, 1.65), (wx, -D * 0.5 + 0.88, 4.35), win_l if i != 1 else timber)
    add_gable_roof("Roof", W + 0.2, D + 0.8, 3.2, (0, -0.05, 7.15), tin_red, overhang=0.6)
    K.add_box("Chimney", (1.05, 1.05, 3.6), (-3.4, 1.6, 8.9), stone, bevel=0.03)
    K.add_cyl("ChimPot", 0.24, 0.20, 0.55, 8, (-3.4, 1.6, 10.95), tin_red)
    out.append(export_env_glb("murree_cottage.glb"))
    return out


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    all_assets = []
    all_assets.extend(build_karachi())
    all_assets.extend(build_lahore())
    all_assets.extend(build_islamabad())
    all_assets.extend(build_peshawar())
    all_assets.extend(build_quetta())
    all_assets.extend(build_murree())
    manifest = {"assets": all_assets}
    mp = os.path.join(OUT_DIR, "manifest.json")
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    total_kb = sum(a["kb"] for a in all_assets)
    total_tris = sum(a["tris"] for a in all_assets)
    print(f"ALL DONE: {len(all_assets)} GLBs | {total_kb:.1f} KB total | {total_tris:,} tris total -> {mp}")


if __name__ == "__main__":
    main()
