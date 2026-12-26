"""
Grand Trunk '97 — Karachi Hero Asset Showcase Builder (Blender 4.5.10 LTS)
Builds 4 lightweight, game-ready GLB assets with clean bevels, architectural
depth, grounded bases (Z=0), and dusk-ready PBR Principled BSDF materials:
  1. karachi_teen_talwar.glb   — Teen Talwar (Three Swords) monument
  2. karachi_clifton_apt.glb   — 5-story Clifton coastal apartment
  3. karachi_saddar_arcade.glb — 3-story Saddar colonial stone arcade
  4. karachi_props_kit.glb     — Hard-surface coastal prop kit (lamp, railing, barrier, bollard)

Run:
  "C:/Program Files/Blender Foundation/Blender 4.5/blender.exe" --background --python demo-blender/build_karachi_demo.py
"""
import json
import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector

OUT_DIR = os.path.dirname(os.path.abspath(__file__))


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.7, metallic=0.0, emission=None, emit_strength=0.0):
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None and emit_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m


def add_bevel(bm, width=0.03, segments=1):
    edges = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0.0) > 0.35]
    if edges:
        bmesh.ops.bevel(bm, geom=edges, offset=width, segments=segments, affect='EDGES', clamp_overlap=True)


def finish_mesh(bm, name, mat, smooth=False):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def add_box(name, size, loc, mat, rot=(0.0, 0.0, 0.0), bevel=0.0, segs=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel > 0:
        add_bevel(bm, bevel, segs)
    obj = finish_mesh(bm, name, mat, smooth=False)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_cyl(name, r1, r2, depth, segs, loc, mat, rot=(0.0, 0.0, 0.0), smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r1, radius2=r2, depth=depth)
    obj = finish_mesh(bm, name, mat, smooth=smooth)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def add_arch_spandrel(name, w, h, depth, arch_w, arch_spring_h, loc, mat, segs=12, rot=(0.0, 0.0, 0.0)):
    """Extruded masonry wall bay with a crisp semicircular arched opening (no booleans)."""
    bm = bmesh.new()
    hw = w * 0.5
    ar = min(arch_w * 0.5, hw - 0.14)
    # Right side profile points (mirror for left)
    outer_pts = [(-hw, h), (hw, h), (hw, 0.0), (ar, 0.0)]
    arch_pts = []
    for i in range(segs + 1):
        a = (i / segs) * math.pi  # 0 (right) -> pi (left)
        arch_pts.append((ar * math.cos(a), arch_spring_h + ar * math.sin(a)))
    left_pts = [(-ar, 0.0), (-hw, 0.0)]

    # Build clean quad strips connecting arch ring to outer rectangle
    hd = depth * 0.5
    # Bottom piers (left and right of opening)
    def quad_block(x0, z0, x1, z1):
        vs = [
            bm.verts.new((x0, -hd, z0)), bm.verts.new((x1, -hd, z0)),
            bm.verts.new((x1, -hd, z1)), bm.verts.new((x0, -hd, z1)),
            bm.verts.new((x0, hd, z0)),  bm.verts.new((x1, hd, z0)),
            bm.verts.new((x1, hd, z1)),  bm.verts.new((x0, hd, z1)),
        ]
        bm.faces.new((vs[0], vs[1], vs[2], vs[3]))
        bm.faces.new((vs[7], vs[6], vs[5], vs[4]))
        bm.faces.new((vs[0], vs[4], vs[5], vs[1]))
        bm.faces.new((vs[1], vs[5], vs[6], vs[2]))
        bm.faces.new((vs[2], vs[6], vs[7], vs[3]))
        bm.faces.new((vs[3], vs[7], vs[4], vs[0]))

    quad_block(-hw, 0.0, -ar, arch_spring_h)
    quad_block(ar, 0.0, hw, arch_spring_h)

    # Spandrel ring from arch curve to outer top corners
    for i in range(segs):
        x0, z0 = arch_pts[i]
        x1, z1 = arch_pts[i + 1]
        t0 = i / segs
        t1 = (i + 1) / segs
        # Map arch angle cleanly to outer box edge above springline
        def outer_on(t):
            if t < 0.22:
                return hw, arch_spring_h + (h - arch_spring_h) * (t / 0.22)
            elif t > 0.78:
                return -hw, arch_spring_h + (h - arch_spring_h) * ((1.0 - t) / 0.22)
            else:
                return hw - 2 * hw * ((t - 0.22) / 0.56), h
        ox0, oz0 = outer_on(t0)
        ox1, oz1 = outer_on(t1)
        vf = [bm.verts.new((x0, -hd, z0)), bm.verts.new((ox0, -hd, oz0)), bm.verts.new((ox1, -hd, oz1)), bm.verts.new((x1, -hd, z1))]
        vb = [bm.verts.new((x0, hd, z0)),  bm.verts.new((ox0, hd, oz0)),  bm.verts.new((ox1, hd, oz1)),  bm.verts.new((x1, hd, z1))]
        bm.faces.new((vf[0], vf[1], vf[2], vf[3]))
        bm.faces.new((vb[3], vb[2], vb[1], vb[0]))
        bm.faces.new((vf[0], vf[3], vb[3], vb[0]))  # soffit
        bm.faces.new((vf[1], vb[1], vb[2], vf[2]))  # outer rim
    # Close side caps at springline
    if ar < hw:
        quad_block(ar, arch_spring_h, hw, arch_spring_h + 0.01)
        quad_block(-hw, arch_spring_h, -ar, arch_spring_h + 0.01)
    # Remove duplicate verts slightly
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.002)
    obj = finish_mesh(bm, name, mat, smooth=False)
    obj.location = loc
    obj.rotation_euler = rot
    return obj


def export_glb(filename):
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
    size_kb = round(os.path.getsize(path) / 1024.0, 1)
    dim = [round(maxs.x - mins.x, 2), round(maxs.y - mins.y, 2), round(maxs.z - mins.z, 2)]
    print(f"EXPORTED {filename}: {size_kb} KB | {tris} tris | size(X,Y,Z)={dim}")
    return {"file": filename, "kb": size_kb, "tris": tris, "dims_m": dim}


# =============================================================================
# 1. TEEN TALWAR (Three Swords) — Clifton, Karachi (~19.5m tall sculpted monument)
# =============================================================================
def build_teen_talwar():
    clear_scene()
    marble = make_mat("TT_Marble", (0.91, 0.88, 0.81), roughness=0.38, metallic=0.04)
    marble_dark = make_mat("TT_Marble_Rib", (0.76, 0.72, 0.64), roughness=0.44, metallic=0.05)
    stone = make_mat("TT_Stone", (0.48, 0.44, 0.39), roughness=0.78)
    granite = make_mat("TT_Granite", (0.20, 0.19, 0.18), roughness=0.52)
    brass = make_mat("TT_Brass", (0.78, 0.58, 0.22), roughness=0.28, metallic=0.88)
    turf = make_mat("TT_Turf", (0.14, 0.34, 0.13), roughness=0.92)
    shrub = make_mat("TT_Shrub", (0.11, 0.28, 0.12), roughness=0.9)
    flower = make_mat("TT_Bougainvillea", (0.76, 0.13, 0.38), roughness=0.72)
    uplight = make_mat("TT_Uplight", (1.0, 0.84, 0.52), roughness=0.15, emission=(1.0, 0.76, 0.36), emit_strength=4.5)

    # Stepped circular traffic roundabout plinth
    add_cyl("Curb_Outer", 7.6, 7.6, 0.32, 36, (0, 0, 0.16), stone)
    add_cyl("Lawn_Ring", 7.2, 7.1, 0.36, 36, (0, 0, 0.18), turf)
    add_cyl("Plinth_Step1", 5.2, 5.05, 0.52, 24, (0, 0, 0.42), stone)
    add_cyl("Plinth_Step2", 4.1, 3.92, 0.52, 24, (0, 0, 0.82), granite)
    add_cyl("Plinth_Cap", 3.65, 3.55, 0.22, 24, (0, 0, 1.12), marble)

    # Ornamental low perimeter bollards & bougainvillea accents
    for i in range(12):
        a = (i / 12.0) * math.tau
        bx, by = math.cos(a) * 6.45, math.sin(a) * 6.45
        add_cyl(f"Bollard_{i}", 0.14, 0.11, 0.72, 10, (bx, by, 0.54), marble_dark)
        if i % 2 == 0:
            sx, sy = math.cos(a + 0.22) * 5.75, math.sin(a + 0.22) * 5.75
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.58)
            bmesh.ops.scale(bm, vec=(1.1, 1.0, 0.62), verts=bm.verts)
            finish_mesh(bm, f"Shrub_{i}", shrub, smooth=False).location = (sx, sy, 0.58)
            bf = bmesh.new()
            bmesh.ops.create_icosphere(bf, subdivisions=1, radius=0.22)
            finish_mesh(bf, f"Bloom_{i}", flower, smooth=False).location = (sx + 0.22, sy - 0.12, 0.86)

    # Three sweeping curved marble sword blades (Quaid's Unity, Faith, Discipline)
    for k in range(3):
        ang = (k / 3.0) * math.tau + math.pi / 6.0
        # Sword blade loft: tall tapering diamond-section curve sweeping gently inward
        bm = bmesh.new()
        steps = 20
        rings = []
        for s in range(steps + 1):
            t = s / steps
            z = 1.15 + t * 18.2
            # Graceful scimitar-like inward arc toward apex
            rad = 2.65 - 1.35 * (t ** 1.35) + 0.28 * math.sin(t * math.pi)
            cx = math.cos(ang) * rad
            cy = math.sin(ang) * rad
            # Tangential width & radial thickness taper cleanly to sharp blade tip
            w = 0.72 * (1.0 - 0.82 * (t ** 1.55))
            d = 1.48 * (1.0 - 0.88 * (t ** 1.35))
            u_rad = Vector((math.cos(ang), math.sin(ang), 0.0))
            u_tan = Vector((-math.sin(ang), math.cos(ang), 0.0))
            # 6-point hexagonal blade profile (sharp outer & inner spines!)
            pts = [
                Vector((cx, cy, z)) + u_rad * (d * 0.58),           # outer spine
                Vector((cx, cy, z)) + u_rad * (d * 0.14) + u_tan * (w * 0.5),
                Vector((cx, cy, z)) - u_rad * (d * 0.24) + u_tan * (w * 0.42),
                Vector((cx, cy, z)) - u_rad * (d * 0.48),           # inner blade edge
                Vector((cx, cy, z)) - u_rad * (d * 0.24) - u_tan * (w * 0.42),
                Vector((cx, cy, z)) + u_rad * (d * 0.14) - u_tan * (w * 0.5),
            ]
            rings.append([bm.verts.new(p) for p in pts])
        for s in range(steps):
            r0, r1 = rings[s], rings[s + 1]
            for j in range(6):
                jn = (j + 1) % 6
                bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
        finish_mesh(bm, f"Blade_{k}", marble, smooth=False)

        # Recessed decorative hilt collar / crossguard + brass medallion plaque
        hx, hy = math.cos(ang) * 2.75, math.sin(ang) * 2.75
        add_box(f"Hilt_{k}", (1.95, 1.08, 0.55), (hx, hy, 2.35), marble_dark, rot=(0, 0, ang), bevel=0.05)
        add_box(f"Plaque_{k}", (0.12, 0.62, 0.85), (math.cos(ang) * 3.68, math.sin(ang) * 3.68, 2.0), brass, rot=(0, 0, ang), bevel=0.02)
        # Calligraphic recessed brass band rings near blade base
        for bz in [3.2, 4.1, 5.0]:
            t_b = (bz - 1.15) / 18.2
            r_b = 2.65 - 1.35 * (t_b ** 1.35) + 0.28 * math.sin(t_b * math.pi)
            add_box(f"Band_{k}_{bz}", (1.42 * (1 - 0.5 * t_b), 0.72 * (1 - 0.4 * t_b), 0.12),
                    (math.cos(ang) * r_b, math.sin(ang) * r_b, bz), brass, rot=(0, 0, ang), bevel=0.015)

        # Ground uplight fixture aiming up each sword blade
        lx, ly = math.cos(ang) * 4.55, math.sin(ang) * 4.55
        add_cyl(f"UplightBody_{k}", 0.22, 0.20, 0.36, 10, (lx, ly, 0.68), granite)
        add_cyl(f"UplightLens_{k}", 0.17, 0.17, 0.06, 10, (lx, ly, 0.87), uplight)

    # Central sculpted brass emblem podium
    add_cyl("Core_Podium", 1.15, 0.88, 1.15, 12, (0, 0, 1.62), granite)
    add_cyl("Core_Cap", 0.96, 0.96, 0.12, 12, (0, 0, 2.22), brass)

    return export_glb("karachi_teen_talwar.glb")


# =============================================================================
# 2. CLIFTON COASTAL APARTMENT (5-story, 16.8m tall, balconies + roof details)
# =============================================================================
def build_clifton_apt():
    clear_scene()
    stucco = make_mat("CA_Stucco", (0.86, 0.79, 0.67), roughness=0.78)
    sandstone = make_mat("CA_Sandstone", (0.72, 0.60, 0.46), roughness=0.84)
    plinth = make_mat("CA_Plinth", (0.42, 0.39, 0.35), roughness=0.88)
    accent = make_mat("CA_Accent", (0.14, 0.46, 0.56), roughness=0.62)
    awning_a = make_mat("CA_AwningA", (0.12, 0.44, 0.54), roughness=0.85)
    awning_b = make_mat("CA_AwningB", (0.91, 0.85, 0.72), roughness=0.85)
    dark = make_mat("CA_Dark", (0.12, 0.13, 0.15), roughness=0.58, metallic=0.35)
    metal = make_mat("CA_Metal", (0.58, 0.61, 0.64), roughness=0.38, metallic=0.72)
    tank = make_mat("CA_TankBlue", (0.09, 0.34, 0.64), roughness=0.42, metallic=0.05)
    solar = make_mat("CA_Solar", (0.06, 0.11, 0.24), roughness=0.18, metallic=0.68)
    glass_lit = make_mat("CA_WinLit", (1.0, 0.80, 0.48), roughness=0.14, emission=(1.0, 0.72, 0.34), emit_strength=1.45)
    glass_dark = make_mat("CA_WinDark", (0.14, 0.22, 0.30), roughness=0.12, metallic=0.35)
    shutter = make_mat("CA_Shutter", (0.34, 0.38, 0.42), roughness=0.52, metallic=0.55)

    W, D = 14.0, 10.6
    gf_h, fl_h, n_up = 4.0, 3.15, 4
    total_h = gf_h + fl_h * n_up

    # Grounded foundation plinth + sidewalk apron
    add_box("Foundation", (W + 0.6, D + 0.6, 0.55), (0, 0, 0.275), plinth, bevel=0.04)

    # Core massing
    add_box("Core_Upper", (W - 0.6, D - 1.2, fl_h * n_up), (0, 0.5, gf_h + fl_h * n_up * 0.5), stucco, bevel=0.05)
    add_box("Core_GF", (W, D - 0.8, gf_h - 0.3), (0, 0.3, 0.5 + (gf_h - 0.3) * 0.5), sandstone, bevel=0.04)

    # Recessed Ground-Floor Shopfronts (4 bays along -Y front facade)
    bay_w = W / 4.0
    for i in range(4):
        bx = -W * 0.5 + (i + 0.5) * bay_w
        # Shop frame pillars
        add_box(f"ShopPillar_{i}", (0.48, 1.0, gf_h), (bx - bay_w * 0.5 + 0.22, -D * 0.5 + 0.25, gf_h * 0.5), sandstone, bevel=0.03)
        # Recessed shutter / lit doorway
        add_box(f"ShopRecess_{i}", (bay_w - 0.65, 0.28, 2.75), (bx, -D * 0.5 + 0.62, 1.85),
                glass_lit if i in (0, 2) else shutter)
        # Striped sloped coastal awning
        add_box(f"Awning_{i}", (bay_w - 0.35, 1.55, 0.14), (bx, -D * 0.5 - 0.42, 3.12),
                awning_a if i % 2 == 0 else awning_b, rot=(0.24, 0, 0), bevel=0.02)
        # Glowing signboard fascia band
        add_box(f"Fascia_{i}", (bay_w - 0.32, 0.22, 0.58), (bx, -D * 0.5 - 0.08, 3.68), accent, bevel=0.02)
    add_box("ShopPillar_End", (0.48, 1.0, gf_h), (W * 0.5 - 0.22, -D * 0.5 + 0.25, gf_h * 0.5), sandstone, bevel=0.03)

    # Upper floors: deep balconies, curved-feel beveled slabs, railings, mullions, AC units
    for f in range(n_up):
        fz = gf_h + f * fl_h
        # Horizontal floor slab projecting forward for deep shaded balconies
        add_box(f"Slab_{f}", (W + 0.25, D + 0.4, 0.28), (0, -0.1, fz + 0.14), sandstone, bevel=0.04)
        for i in range(4):
            bx = -W * 0.5 + (i + 0.5) * bay_w
            is_lit = ((f * 3 + i) % 3 == 0)
            # Balcony side divider wall
            add_box(f"BalDiv_{f}_{i}", (0.24, 1.45, fl_h - 0.28), (bx - bay_w * 0.5 + 0.12, -D * 0.5 + 0.25, fz + fl_h * 0.5), stucco)
            # Solid low parapet + upper slatted metal railing
            add_box(f"BalParapet_{f}_{i}", (bay_w - 0.42, 0.18, 0.72), (bx, -D * 0.5 - 0.18, fz + 0.62), stucco, bevel=0.02)
            add_box(f"BalRailTop_{f}_{i}", (bay_w - 0.38, 0.10, 0.08), (bx, -D * 0.5 - 0.18, fz + 1.18), dark)
            for rb in range(-2, 3):
                add_box(f"BalPost_{f}_{i}_{rb}", (0.05, 0.05, 0.26), (bx + rb * 0.55, -D * 0.5 - 0.18, fz + 1.06), dark)
            # Deep window + mullion frame
            add_box(f"Win_{f}_{i}", (1.95, 0.18, 1.75), (bx, -D * 0.5 + 0.96, fz + 1.65),
                    glass_lit if is_lit else glass_dark)
            add_box(f"WinMullV_{f}_{i}", (0.08, 0.24, 1.78), (bx, -D * 0.5 + 0.94, fz + 1.65), dark)
            add_box(f"WinMullH_{f}_{i}", (2.02, 0.24, 0.08), (bx, -D * 0.5 + 0.94, fz + 1.75), dark)
            # Side AC outdoor split unit on alternating bays
            if (f + i) % 2 == 1:
                add_box(f"AC_{f}_{i}", (0.78, 0.36, 0.52), (bx + bay_w * 0.28, -D * 0.5 + 0.78, fz + 2.48), metal, bevel=0.02)
                add_cyl(f"ACFan_{f}_{i}", 0.18, 0.18, 0.06, 10, (bx + bay_w * 0.28 - 0.12, -D * 0.5 + 0.59, fz + 2.48), dark, rot=(math.pi / 2, 0, 0))
            # Rear facade windows so building looks finished from all angles
            add_box(f"RWin_{f}_{i}", (1.65, 0.16, 1.35), (bx, D * 0.5 - 0.06, fz + 1.72),
                    glass_lit if (f + i) % 4 == 0 else glass_dark)
            add_box(f"RWinSill_{f}_{i}", (1.82, 0.28, 0.10), (bx, D * 0.5 + 0.02, fz + 1.02), sandstone)
        # Side wall windows
        for side_s in (-1, 1):
            add_box(f"SWin_{f}_{side_s}", (0.16, 2.2, 1.38), (side_s * (W * 0.5 - 0.24), 0.6, fz + 1.72),
                    glass_lit if f % 2 == 0 else glass_dark)
            add_box(f"SSill_{f}_{side_s}", (0.28, 2.38, 0.10), (side_s * (W * 0.5 - 0.16), 0.6, fz + 1.02), sandstone)

    # Rooftop cornice, parapet, stair mumty, twin HDPE water tanks, solar array, dish
    add_box("Cornice", (W + 0.65, D + 0.8, 0.42), (0, 0.1, total_h + 0.21), sandstone, bevel=0.05)
    add_box("Parapet_F", (W + 0.35, 0.32, 0.95), (0, -D * 0.5 - 0.08, total_h + 0.72), stucco, bevel=0.03)
    add_box("Parapet_B", (W + 0.35, 0.32, 0.95), (0, D * 0.5 + 0.28, total_h + 0.72), stucco, bevel=0.03)
    add_box("Parapet_L", (0.32, D + 0.55, 0.95), (-W * 0.5 - 0.02, 0.1, total_h + 0.72), stucco, bevel=0.03)
    add_box("Parapet_R", (0.32, D + 0.55, 0.95), (W * 0.5 + 0.02, 0.1, total_h + 0.72), stucco, bevel=0.03)

    # Stairwell mumty room
    add_box("Mumty", (3.6, 4.2, 2.6), (-3.8, 1.8, total_h + 1.5), stucco, bevel=0.04)
    add_box("MumtyCap", (4.0, 4.6, 0.22), (-3.8, 1.8, total_h + 2.86), sandstone, bevel=0.03)
    # Twin blue rooftop water tanks on brick stand
    add_box("TankStand", (3.4, 1.8, 0.9), (3.8, 1.6, total_h + 0.7), sandstone)
    for idx, tx in enumerate((2.95, 4.65)):
        add_cyl(f"WaterTank_{idx}", 0.72, 0.72, 1.45, 16, (tx, 1.6, total_h + 1.85), tank)
        add_cyl(f"TankLid_{idx}", 0.24, 0.24, 0.16, 12, (tx, 1.6, total_h + 2.62), dark)
    # Angled coastal solar panel array
    for i in range(3):
        px = -0.2 + i * 1.9
        add_box(f"SolarFrame_{i}", (1.65, 1.25, 0.08), (px, -2.0, total_h + 0.95), metal, rot=(0.42, 0, 0))
        add_box(f"SolarCell_{i}", (1.52, 1.12, 0.05), (px, -2.01, total_h + 1.0), solar, rot=(0.42, 0, 0))
    # Parabolic satellite dish
    add_cyl("DishMast", 0.07, 0.07, 1.4, 8, (5.2, -2.2, total_h + 0.95), metal)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=0.62, radius2=0.14, depth=0.28)
    d = finish_mesh(bm, "Dish", metal, smooth=True)
    d.location = (5.2, -2.35, total_h + 1.65)
    d.rotation_euler = (1.1, 0.0, 0.45)

    return export_glb("karachi_clifton_apt.glb")


# =============================================================================
# 3. SADDAR COLONIAL STONE ARCADE (3-story sandstone heritage block)
# =============================================================================
def build_saddar_arcade():
    clear_scene()
    sand = make_mat("SA_Sandstone", (0.76, 0.65, 0.48), roughness=0.82)
    sand_trim = make_mat("SA_Trim", (0.87, 0.78, 0.62), roughness=0.76)
    sand_dark = make_mat("SA_Plinth", (0.48, 0.41, 0.32), roughness=0.90)
    wood = make_mat("SA_Teak", (0.28, 0.16, 0.09), roughness=0.68)
    iron = make_mat("SA_Iron", (0.11, 0.12, 0.14), roughness=0.45, metallic=0.75)
    win_lit = make_mat("SA_WinLit", (1.0, 0.78, 0.42), roughness=0.18, emission=(1.0, 0.68, 0.28), emit_strength=1.55)
    win_dark = make_mat("SA_WinDark", (0.16, 0.19, 0.24), roughness=0.16, metallic=0.3)
    lamp_glow = make_mat("SA_LampGlow", (1.0, 0.85, 0.52), roughness=0.1, emission=(1.0, 0.72, 0.30), emit_strength=3.6)

    W, D = 15.0, 9.6
    gf_h, f1_h, f2_h = 4.3, 3.4, 3.3
    top_h = gf_h + f1_h + f2_h

    # Grounded dressed stone plinth & recessed dark colonnade walkway
    add_box("Plinth", (W + 0.5, D + 0.6, 0.52), (0, 0, 0.26), sand_dark, bevel=0.04)
    add_box("ArcadeBackWall", (W - 0.6, D - 2.3, top_h - 0.3), (0, 1.05, 0.45 + (top_h - 0.3) * 0.5), sand, bevel=0.04)

    # 5-bay ground-floor stone arcade with true semicircular arch spandrels + columns
    bays = 5
    bw = W / bays
    for i in range(bays):
        bx = -W * 0.5 + (i + 0.5) * bw
        add_arch_spandrel(f"Arch_{i}", bw, gf_h - 0.3, 0.58, bw - 0.78, 2.35, (bx, -D * 0.5 + 0.28, 0.32), sand, segs=10)
        # Molded keystone at arch crown
        add_box(f"Keystone_{i}", (0.34, 0.66, 0.46), (bx, -D * 0.5 + 0.25, 3.72), sand_trim, bevel=0.02)
        # Fluted pier column bases/capitals on inner side
        add_cyl(f"ColBase_{i}", 0.36, 0.30, 0.45, 10, (bx - bw * 0.5 + 0.16, -D * 0.5 + 0.28, 0.56), sand_dark)
        add_cyl(f"ColCap_{i}", 0.28, 0.36, 0.30, 10, (bx - bw * 0.5 + 0.16, -D * 0.5 + 0.28, 2.66), sand_trim)
        # Recessed timber shop door glowing warmly inside the shaded colonnade
        add_box(f"ShopDoor_{i}", (1.65, 0.16, 2.55), (bx, -D * 0.5 + 2.02, 1.65),
                win_lit if i in (1, 3) else wood)
        # Hanging colonnade lantern sconce
        add_cyl(f"Lantern_{i}", 0.14, 0.12, 0.28, 8, (bx, -D * 0.5 + 1.15, 3.05), lamp_glow)

    # Molded stringcourse cornices between floors
    add_box("Band_1", (W + 0.55, D + 0.45, 0.34), (0, 0.0, gf_h + 0.12), sand_trim, bevel=0.04)
    add_box("Band_2", (W + 0.55, D + 0.45, 0.30), (0, 0.0, gf_h + f1_h + 0.10), sand_trim, bevel=0.04)

    # Upper floors: louvered wooden arched bays, pilasters, Juliet iron balconies
    for fl_idx, (fz, fh) in enumerate([(gf_h + 0.24, f1_h - 0.16), (gf_h + f1_h + 0.24, f2_h - 0.16)]):
        add_box(f"UpperFace_{fl_idx}", (W, 2.0, fh), (0, -D * 0.5 + 1.0, fz + fh * 0.5), sand, bevel=0.03)
        for i in range(bays):
            bx = -W * 0.5 + (i + 0.5) * bw
            # Pilaster dividers
            add_box(f"Pil_{fl_idx}_{i}", (0.36, 0.26, fh), (bx - bw * 0.5 + 0.12, -D * 0.5 - 0.02, fz + fh * 0.5), sand_trim, bevel=0.02)
            # Recessed arched window + louvered shutters + glowing pane
            is_lit = ((fl_idx * 2 + i) % 3 == 1)
            add_box(f"UWin_{fl_idx}_{i}", (1.36, 0.14, 1.98), (bx, -D * 0.5 - 0.01, fz + 1.52), win_lit if is_lit else win_dark)
            add_box(f"ShutterL_{fl_idx}_{i}", (0.38, 0.12, 1.98), (bx - 0.88, -D * 0.5 - 0.05, fz + 1.52), wood)
            add_box(f"ShutterR_{fl_idx}_{i}", (0.38, 0.12, 1.98), (bx + 0.88, -D * 0.5 - 0.05, fz + 1.52), wood)
            add_box(f"Lintel_{fl_idx}_{i}", (2.15, 0.26, 0.22), (bx, -D * 0.5 - 0.08, fz + 2.62), sand_trim, bevel=0.02)
            # Wrought-iron Juliet balcony
            add_box(f"BalSill_{fl_idx}_{i}", (1.92, 0.48, 0.16), (bx, -D * 0.5 - 0.22, fz + 0.44), sand_trim, bevel=0.02)
            add_box(f"BalTop_{fl_idx}_{i}", (1.88, 0.08, 0.07), (bx, -D * 0.5 - 0.42, fz + 1.12), iron)
            for b in range(-3, 4):
                add_box(f"BalBar_{fl_idx}_{i}_{b}", (0.04, 0.04, 0.62), (bx + b * 0.28, -D * 0.5 - 0.42, fz + 0.80), iron)
        add_box(f"PilEnd_{fl_idx}", (0.36, 0.26, fh), (W * 0.5 - 0.12, -D * 0.5 - 0.02, fz + fh * 0.5), sand_trim, bevel=0.02)

    # Grand dentil cornice + heritage corner turret cupolas (chhatris)
    add_box("TopCornice", (W + 0.85, D + 0.75, 0.46), (0, 0.0, top_h + 0.22), sand_trim, bevel=0.04)
    add_box("TopParapet", (W + 0.3, D + 0.2, 0.75), (0, 0.0, top_h + 0.75), sand, bevel=0.03)
    for sx in (-1, 1):
        cx, cy = sx * (W * 0.5 - 0.55), -D * 0.5 + 0.55
        add_cyl(f"ChhatriBase_{sx}", 0.92, 0.86, 0.55, 8, (cx, cy, top_h + 1.25), sand_trim)
        for p in range(4):
            pa = (p / 4.0) * math.tau + math.pi / 4.0
            add_cyl(f"ChhatriCol_{sx}_{p}", 0.11, 0.10, 1.35, 8, (cx + math.cos(pa) * 0.58, cy + math.sin(pa) * 0.58, top_h + 2.15), sand_trim)
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.82)
        bmesh.ops.scale(bm, vec=(1.0, 1.0, 0.88), verts=bm.verts)
        finish_mesh(bm, f"ChhatriDome_{sx}", sand_trim, smooth=True).location = (cx, cy, top_h + 2.95)
        add_cyl(f"Finial_{sx}", 0.08, 0.015, 0.75, 6, (cx, cy, top_h + 3.85), wood)

    return export_glb("karachi_saddar_arcade.glb")


# =============================================================================
# 4. HARD-SURFACE COASTAL PROP KIT (Sculta-style crisp parametric street props)
# =============================================================================
def build_props_kit():
    clear_scene()
    cast_iron = make_mat("PK_CastIron", (0.10, 0.13, 0.15), roughness=0.40, metallic=0.82)
    sandstone = make_mat("PK_Sandstone", (0.78, 0.69, 0.54), roughness=0.82)
    concrete = make_mat("PK_Concrete", (0.64, 0.63, 0.60), roughness=0.88)
    steel = make_mat("PK_Steel", (0.66, 0.69, 0.72), roughness=0.30, metallic=0.85)
    amber = make_mat("PK_Amber", (0.98, 0.62, 0.12), roughness=0.28, emission=(0.98, 0.58, 0.10), emit_strength=1.8)
    bulb = make_mat("PK_Bulb", (1.0, 0.88, 0.60), roughness=0.08, emission=(1.0, 0.76, 0.36), emit_strength=4.8)

    # A) Ornate Double-Arm Clifton Promenade Streetlamp (x = -3.8)
    lx = -3.8
    add_cyl("LampPlinth", 0.34, 0.28, 0.45, 8, (lx, 0, 0.225), cast_iron)
    add_cyl("LampBase", 0.24, 0.16, 1.15, 10, (lx, 0, 0.98), cast_iron)
    add_cyl("LampCollar", 0.21, 0.21, 0.14, 10, (lx, 0, 1.56), cast_iron)
    add_cyl("LampShaft", 0.13, 0.085, 5.1, 10, (lx, 0, 4.12), cast_iron)
    add_cyl("LampFinial", 0.11, 0.02, 0.55, 8, (lx, 0, 6.88), cast_iron)
    for sx in (-1, 1):
        add_box(f"LampArm_{sx}", (1.35, 0.09, 0.10), (lx + sx * 0.72, 0, 6.32), cast_iron, rot=(0, sx * -0.14, 0), bevel=0.015)
        add_box(f"LampBrace_{sx}", (0.72, 0.06, 0.06), (lx + sx * 0.34, 0, 5.95), cast_iron, rot=(0, sx * -0.68, 0))
        add_box(f"LampHood_{sx}", (0.68, 0.34, 0.16), (lx + sx * 1.38, 0, 6.42), cast_iron, bevel=0.025)
        add_box(f"LampBulb_{sx}", (0.52, 0.22, 0.06), (lx + sx * 1.38, 0, 6.32), bulb)

    # B) Sandstone & Twin-Rail Sea View Promenade Balustrade Module (x = 0.0)
    add_box("RailCurb", (4.0, 0.58, 0.32), (0.0, 0, 0.16), sandstone, bevel=0.03)
    for px in (-1.8, 0.0, 1.8):
        add_box(f"RailPier_{px}", (0.42, 0.44, 1.08), (px, 0, 0.68), sandstone, bevel=0.03)
        add_box(f"RailCap_{px}", (0.50, 0.52, 0.11), (px, 0, 1.25), sandstone, bevel=0.02)
    add_cyl("RailTop", 0.042, 0.042, 3.65, 10, (0.0, 0, 1.04), steel, rot=(0, math.pi / 2, 0))
    add_cyl("RailMid", 0.032, 0.032, 3.65, 10, (0.0, 0, 0.68), steel, rot=(0, math.pi / 2, 0))

    # C) Beveled Concrete Jersey Barrier w/ Reflective Amber Marker (x = 3.5)
    bm = bmesh.new()
    prof = [(-0.34, 0.0), (0.34, 0.0), (0.32, 0.12), (0.16, 0.42), (0.12, 0.94), (-0.12, 0.94), (-0.16, 0.42), (-0.32, 0.12)]
    hd = 1.15
    vf = [bm.verts.new((px, -hd, pz)) for px, pz in prof]
    vb = [bm.verts.new((px, hd, pz)) for px, pz in prof]
    for i in range(len(prof)):
        j = (i + 1) % len(prof)
        bm.faces.new((vf[i], vb[i], vb[j], vf[j]))
    bm.faces.new(list(reversed(vf)))
    bm.faces.new(vb)
    b = finish_mesh(bm, "JerseyBarrier", concrete, smooth=False)
    b.location = (3.5, 0, 0)
    b.rotation_euler = (0, 0, math.pi / 2)
    add_box("BarrierRefl_F", (0.28, 0.04, 0.16), (3.5, -0.145, 0.80), amber)
    add_box("BarrierRefl_B", (0.28, 0.04, 0.16), (3.5, 0.145, 0.80), amber)

    # D) Carved Coastal Stone Bollard (x = 5.4)
    add_cyl("BollardBase", 0.22, 0.18, 0.18, 12, (5.4, 0, 0.09), sandstone)
    add_cyl("BollardBody", 0.15, 0.13, 0.72, 12, (5.4, 0, 0.54), sandstone)
    add_cyl("BollardBand", 0.142, 0.142, 0.08, 12, (5.4, 0, 0.76), amber)
    bm_cap = bmesh.new()
    bmesh.ops.create_uvsphere(bm_cap, u_segments=12, v_segments=6, radius=0.13)
    finish_mesh(bm_cap, "BollardCap", sandstone, smooth=True).location = (5.4, 0, 0.90)

    return export_glb("karachi_props_kit.glb")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    results = [
        build_teen_talwar(),
        build_clifton_apt(),
        build_saddar_arcade(),
        build_props_kit(),
    ]
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump({"assets": results}, f, indent=2)
    print(f"Wrote {manifest_path}")


if __name__ == "__main__":
    main()
