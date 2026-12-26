"""Build realistic, alpha-cutout textured Pakistani tree & shrub GLBs in
Blender 4.5.10 LTS (replacing primitive Cone/Icosahedron/Dodecahedron blobs).

Generates:
  assets/models/env/tree_palm.glb     (Karachi coastal date/coconut palm)
  assets/models/env/tree_neem.glb     (Lahore/Islamabad/Peshawar shade tree)
  assets/models/env/tree_pine.glb     (Murree/Islamabad deodar cedar/pine)
  assets/models/env/tree_olive.glb    (Quetta/Peshawar gnarled olive/pistachio)
  assets/models/env/bush_cluster.glb  (Flowering roadside shrub cluster)

All foliage uses MASK alpha-cutout PNG textures baked inside the GLB for crisp
organic silhouettes and zero z-sorting flicker at 60 fps in Three.js r149.

Run:
  blender --background --python tools/blender/build_trees_and_props.py
"""
import math
import os
import random
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "assets", "models", "env")
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_bark_material(name, dark_col, light_col, ring_freq=18.0, horiz=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.88
    bsdf.inputs["Specular IOR Level"].default_value = 0.15

    # Procedural bark texture baked to a small seamless 256x256 image for tiny GLB size
    w, h = 256, 256
    img = bpy.data.images.new(name + "_tex", width=w, height=h, alpha=False)
    rng = random.Random(hash(name) & 0xFFFF)
    noise = [rng.random() for _ in range(w * h)]
    pixels = [0.0] * (w * h * 4)
    for y in range(h):
        for x in range(w):
            u, v = x / w, y / h
            if horiz:
                # Palm trunk rings
                ridge = 0.5 + 0.5 * math.sin(v * math.tau * ring_freq + math.sin(u * math.tau * 3) * 0.45)
                ridge = ridge ** 0.7
                grain = math.sin(u * math.tau * 10 + v * math.tau * 2) * 0.12
            else:
                # Vertical furrowed bark
                ridge = 0.5 + 0.5 * math.sin(u * math.tau * ring_freq + math.sin(v * math.tau * 4) * 1.1)
                grain = math.sin(u * math.tau * 37 + v * math.tau * 6) * 0.15
            n = (noise[y * w + x] - 0.5) * 0.18
            t = max(0.0, min(1.0, ridge * 0.75 + grain + n + 0.1))
            idx = (y * w + x) * 4
            pixels[idx] = dark_col[0] + (light_col[0] - dark_col[0]) * t
            pixels[idx + 1] = dark_col[1] + (light_col[1] - dark_col[1]) * t
            pixels[idx + 2] = dark_col[2] + (light_col[2] - dark_col[2]) * t
            pixels[idx + 3] = 1.0
    img.pixels.foreach_set(pixels)
    img.pack()

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def make_alpha_material(name, img):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = False
    mat.blend_method = "CLIP" if hasattr(mat, "blend_method") else "OPAQUE"
    if hasattr(mat, "alpha_threshold"):
        mat.alpha_threshold = 0.42
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.68
    bsdf.inputs["Specular IOR Level"].default_value = 0.18
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "CLIP"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    # Math GREATER_THAN ensures glTF exporter emits alphaMode=MASK cleanly in Blender 4.5
    math_n = nt.nodes.new("ShaderNodeMath")
    math_n.operation = "GREATER_THAN"
    math_n.inputs[1].default_value = 0.40
    nt.links.new(tex.outputs["Alpha"], math_n.inputs[0])
    nt.links.new(math_n.outputs["Value"], bsdf.inputs["Alpha"])
    return mat


def paint_palm_frond_tex(name="palm_frond"):
    w, h = 256, 512
    img = bpy.data.images.new(name, width=w, height=h, alpha=True)
    px = [0.0] * (w * h * 4)
    rng = random.Random(42)

    def put(x, y, r, g, b, a=1.0):
        if 0 <= x < w and 0 <= y < h:
            i = (y * w + x) * 4
            px[i], px[i + 1], px[i + 2], px[i + 3] = r, g, b, a

    # Central rachis stem from bottom (v=0) to tip (v=1)
    for y in range(h):
        v = y / (h - 1)
        sw = max(1, int((1.0 - v * 0.78) * 5))
        for dx in range(-sw, sw + 1):
            put(w // 2 + dx, y, 0.34 + 0.12 * v, 0.40 + 0.12 * v, 0.16, 1.0)

    # 22 pairs of tapered feathered leaflets curving smoothly outward & forward
    pairs = 22
    for p in range(pairs):
        v0 = 0.06 + (p / pairs) * 0.89
        # Leaflets longest in the middle, shorter at base and tip
        env = math.sin(max(0.05, min(0.98, (v0 - 0.04) / 0.94)) * math.pi)
        length = (34 + 88 * env) * (0.94 + rng.random() * 0.12)
        for side in (-1, 1):
            steps = int(length * 1.4)
            hue_shift = (rng.random() - 0.5) * 0.08
            for s in range(steps):
                t = s / max(1, steps - 1)
                lx = w * 0.5 + side * (t * length)
                ly = v0 * h + t * (26 + 24 * v0) - (t * t) * 14
                half_w = max(1.0, (1.0 - t * 0.85) * (5.2 * (0.55 + 0.45 * env)))
                base_r = 0.16 + 0.14 * t + hue_shift
                base_g = 0.32 + 0.22 * t + hue_shift * 0.6
                base_b = 0.09 + 0.05 * t
                for dy in range(-int(half_w), int(half_w) + 1):
                    put(int(lx), int(ly + dy), max(0, min(1, base_r)), max(0, min(1, base_g)), max(0, min(1, base_b)), 1.0)

    img.pixels.foreach_set(px)
    img.pack()
    return img


def paint_leaf_cluster_tex(name, col_dark, col_mid, col_tip, flowers=None, count=110, seed=7):
    w, h = 256, 256
    img = bpy.data.images.new(name, width=w, height=h, alpha=True)
    px = [0.0] * (w * h * 4)
    rng = random.Random(seed)

    def put_ellipse(cx, cy, rx, ry, ang, col):
        ca, sa = math.cos(ang), math.sin(ang)
        rmax = int(max(rx, ry)) + 2
        for dy in range(-rmax, rmax + 1):
            for dx in range(-rmax, rmax + 1):
                u = dx * ca + dy * sa
                v = -dx * sa + dy * ca
                if (u * u) / (rx * rx + 1e-4) + (v * v) / (ry * ry + 1e-4) <= 1.0:
                    xx, yy = int(cx + dx), int(cy + dy)
                    if 0 <= xx < w and 0 <= yy < h:
                        i = (yy * w + xx) * 4
                        px[i], px[i + 1], px[i + 2], px[i + 3] = col[0], col[1], col[2], 1.0

    # Organic leafy twig cluster leaving lacy sky holes around the silhouette
    for k in range(count):
        r = math.sqrt(rng.random()) * 0.42
        a = rng.random() * math.tau
        cx = w * (0.5 + math.cos(a) * r)
        cy = h * (0.5 + math.sin(a) * r * 0.92)
        rx = 10 + rng.random() * 14
        ry = 5 + rng.random() * 7
        ang = a + (rng.random() - 0.5) * 1.4
        shade = 0.0 if r < 0.16 else (1.0 if r > 0.30 else 0.5)
        jit = (rng.random() - 0.5) * 0.07
        c = [
            col_dark[m] + (col_tip[m] - col_dark[m]) * shade + (col_mid[m] - col_dark[m]) * 0.25 + jit
            for m in range(3)
        ]
        c = [max(0.0, min(1.0, v)) for v in c]
        put_ellipse(cx, cy, rx, ry, ang, c)

    if flowers:
        for _ in range(flowers["n"]):
            r = math.sqrt(rng.random()) * 0.38
            a = rng.random() * math.tau
            put_ellipse(w * (0.5 + math.cos(a) * r), h * (0.5 + math.sin(a) * r * 0.9), 5.5, 4.5, rng.random() * math.tau, flowers["col"])

    img.pixels.foreach_set(px)
    img.pack()
    return img


def paint_pine_bough_tex(name="pine_bough"):
    w, h = 256, 256
    img = bpy.data.images.new(name, width=w, height=h, alpha=True)
    px = [0.0] * (w * h * 4)
    rng = random.Random(99)

    def put(x, y, col):
        if 0 <= x < w and 0 <= y < h:
            i = (y * w + x) * 4
            px[i], px[i + 1], px[i + 2], px[i + 3] = col[0], col[1], col[2], 1.0

    # Fanning cedar/pine branchlet spraying outward from bottom-center (w/2, 16)
    for branch in range(9):
        ang = -math.pi * 0.42 + (branch / 8.0) * (math.pi * 0.84) + (rng.random() - 0.5) * 0.08
        blen = 125 + rng.random() * 78 - abs(branch - 4) * 10
        steps = int(blen)
        for s in range(steps):
            t = s / max(1, steps - 1)
            bx = w * 0.5 + math.sin(ang) * s
            by = 18 + math.cos(ang) * s
            # Brownish woody twig center
            if t < 0.72:
                put(int(bx), int(by), (0.20, 0.14, 0.09))
            # Needle tufts flaring off both sides of the branchlet
            if s % 3 == 0:
                nlen = (1.0 - t * 0.58) * (20 + rng.random() * 14)
                for side in (-1, 1):
                    na = ang + side * (0.78 + rng.random() * 0.45)
                    shade = 0.25 + 0.75 * t
                    col = (0.07 + 0.09 * shade, 0.16 + 0.17 * shade, 0.10 + 0.07 * shade)
                    for ns in range(int(nlen)):
                        nx = bx + math.sin(na) * ns
                        ny = by + math.cos(na) * ns
                        put(int(nx), int(ny), col)
                        put(int(nx) + 1, int(ny), col)

    img.pixels.foreach_set(px)
    img.pack()
    return img


def make_curved_tube(name, points, radii, sides, mat):
    bm = bmesh.new()
    rings = []
    n = len(points)
    for i, (pt, rad) in enumerate(zip(points, radii)):
        if i == 0:
            tan = (points[1] - points[0]).normalized()
        elif i == n - 1:
            tan = (points[-1] - points[-2]).normalized()
        else:
            tan = (points[i + 1] - points[i - 1]).normalized()
        ref = Vector((0, 1, 0)) if abs(tan.y) < 0.9 else Vector((1, 0, 0))
        u = tan.cross(ref).normalized()
        v = tan.cross(u).normalized()
        ring = []
        for s in range(sides):
            a = (s / sides) * math.tau
            p = pt + (u * math.cos(a) + v * math.sin(a)) * rad
            ring.append(bm.verts.new(p))
        rings.append(ring)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0, v1 = i / max(1, n - 1), (i + 1) / max(1, n - 1)
        for s in range(sides):
            sn = (s + 1) % sides
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.smooth = True
            u0, u1 = s / sides, (s + 1) / sides
            uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
            for loop, uv in zip(f.loops, uvs):
                loop[uv_layer].uv = uv

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    return obj


def add_card(bm, uv_layer, center, right, up, w, h, bend=0.0):
    hw, hh = w * 0.5, h * 0.5
    fwd = right.cross(up).normalized()
    # 2x2 arched quad (better 3D parallax than flat billboard card!)
    p00 = center - right * hw - up * hh
    p10 = center + right * hw - up * hh
    p0m = center - right * hw + fwd * bend
    p1m = center + right * hw + fwd * bend
    p01 = center - right * hw + up * hh
    p11 = center + right * hw + up * hh
    v00, v10 = bm.verts.new(p00), bm.verts.new(p10)
    v0m, v1m = bm.verts.new(p0m), bm.verts.new(p1m)
    v01, v11 = bm.verts.new(p01), bm.verts.new(p11)
    for quad, uvs in (
        ((v00, v10, v1m, v0m), ((0, 0), (1, 0), (1, 0.5), (0, 0.5))),
        ((v0m, v1m, v11, v01), ((0, 0.5), (1, 0.5), (1, 1), (0, 1))),
    ):
        f = bm.faces.new(quad)
        f.smooth = True
        for loop, uv in zip(f.loops, uvs):
            loop[uv_layer].uv = uv


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
    )
    tris = 0
    for o in bpy.data.objects:
        if o.type == "MESH":
            o.data.calc_loop_triangles()
            tris += len(o.data.loop_triangles)
    print(f"BUILT {filename}: {tris} tris | {os.path.getsize(path)/1024:.1f} KB")


def build_palm():
    clear_scene()
    bark = make_bark_material("PalmBark", (0.24, 0.18, 0.12), (0.46, 0.36, 0.25), ring_freq=22.0, horiz=True)
    frond_mat = make_alpha_material("PalmFrond", paint_palm_frond_tex())

    # Gently curved ringed coconut/date palm trunk (~9.6m tall) with flared root base
    pts, rads = [], []
    steps = 11
    for i in range(steps):
        t = i / (steps - 1)
        z = t * 9.4
        lean = math.sin(t * math.pi * 0.65) * 0.72
        pts.append(Vector((lean, lean * 0.18, z)))
        flare = 0.24 * math.exp(-t * 14.0)
        rads.append(0.16 + 0.12 * (1.0 - t) + flare)
    make_curved_tube("PalmTrunk", pts, rads, 8, bark)

    crown = pts[-1]
    # Small coconut cluster under crown
    coco_mat = bpy.data.materials.new("Coconuts")
    coco_mat.use_nodes = True
    coco_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.28, 0.22, 0.08, 1.0)
    coco_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.75
    for k in range(5):
        a = (k / 5.0) * math.tau
        bpy.ops.mesh.primitive_uv_sphere_add(segments=7, ring_count=5, radius=0.14, location=crown + Vector((math.cos(a) * 0.22, math.sin(a) * 0.22, -0.25)))
        bpy.context.active_object.data.materials.append(coco_mat)

    # 14 gracefully arched V-section fronds fanning outward in 2 tiers
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    rng = random.Random(101)
    for tier, count, pitch0, droop, flen, fw in (
        (0, 6, 0.55, 0.85, 3.6, 1.55),   # upper airy crown
        (1, 8, 0.15, 1.55, 4.1, 1.72),   # lower sweeping fronds
    ):
        for i in range(count):
            az = (i / count) * math.tau + tier * 0.42 + (rng.random() - 0.5) * 0.20
            dir_h = Vector((math.cos(az), math.sin(az), 0.0))
            side = Vector((-math.sin(az), math.cos(az), 0.0))
            segs = 5
            rows = []
            for s in range(segs + 1):
                t = s / segs
                dist = t * flen
                elev = math.sin(pitch0) * dist - droop * (t * t) * 1.45
                mid = crown + dir_h * dist + Vector((0, 0, elev))
                hw = fw * 0.5 * (0.45 + 0.55 * math.sin(max(0.08, min(0.95, t)) * math.pi))
                vl = bm.verts.new(mid - side * hw - Vector((0, 0, 0.14 * hw)))
                vm = bm.verts.new(mid + Vector((0, 0, 0.05)))
                vr = bm.verts.new(mid + side * hw - Vector((0, 0, 0.14 * hw)))
                rows.append((vl, vm, vr, t))
            for s in range(segs):
                a0, m0, b0, t0 = rows[s]
                a1, m1, b1, t1 = rows[s + 1]
                for quad, uvs in (
                    ((a0, m0, m1, a1), ((0.0, t0), (0.5, t0), (0.5, t1), (0.0, t1))),
                    ((m0, b0, b1, m1), ((0.5, t0), (1.0, t0), (1.0, t1), (0.5, t1))),
                ):
                    f = bm.faces.new(quad)
                    f.smooth = True
                    for loop, c_uv in zip(f.loops, uvs):
                        loop[uv].uv = c_uv

    fm = bpy.data.meshes.new("PalmFronds")
    bm.to_mesh(fm)
    bm.free()
    fo = bpy.data.objects.new("PalmFronds", fm)
    fo.data.materials.append(frond_mat)
    bpy.context.collection.objects.link(fo)
    export_glb("tree_palm.glb")


def build_broadleaf(filename, seed, height, spread, trunk_dark, trunk_light, leaf_dark, leaf_mid, leaf_tip, twin=False, cards=30):
    clear_scene()
    bark = make_bark_material(filename + "_bark", trunk_dark, trunk_light, ring_freq=14.0)
    leaf_img = paint_leaf_cluster_tex(filename + "_leaf", leaf_dark, leaf_mid, leaf_tip, count=118, seed=seed)
    leaf_mat = make_alpha_material(filename + "_foliage", leaf_img)
    rng = random.Random(seed)

    # Main trunk + 4–5 crooked spreading branches
    trunk_pts = [
        Vector((0, 0, 0)),
        Vector((0.08 if not twin else -0.18, 0.04, height * 0.22)),
        Vector((-0.06 if not twin else -0.26, -0.05, height * 0.44)),
        Vector((0.02 if not twin else -0.14, 0.06, height * 0.60)),
    ]
    make_curved_tube("Trunk", trunk_pts, [0.42, 0.29, 0.23, 0.16], 7, bark)

    tips = [trunk_pts[-1] + Vector((0, 0, height * 0.18))]
    bcount = 5
    for b in range(bcount):
        az = (b / bcount) * math.tau + (rng.random() - 0.5) * 0.45
        start = trunk_pts[2 if b % 2 == 0 else 3]
        blen = spread * (0.58 + rng.random() * 0.32)
        mid = start + Vector((math.cos(az) * blen * 0.52, math.sin(az) * blen * 0.52, height * 0.16))
        end = start + Vector((math.cos(az) * blen, math.sin(az) * blen, height * (0.28 + rng.random() * 0.12)))
        make_curved_tube(f"Branch_{b}", [start, mid, end], [0.16, 0.11, 0.06], 5, bark)
        tips.append(end)

    if twin:
        t2 = [
            Vector((0.05, 0, 0)),
            Vector((0.28, -0.08, height * 0.26)),
            Vector((0.52, -0.15, height * 0.50)),
        ]
        make_curved_tube("Trunk2", t2, [0.30, 0.21, 0.12], 6, bark)
        tips.append(t2[-1] + Vector((0.35, -0.1, 0.65)))

    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    for ci in range(cards):
        tip = tips[ci % len(tips)]
        off = Vector(((rng.random() - 0.5) * 2.2, (rng.random() - 0.5) * 2.2, (rng.random() - 0.35) * 1.6))
        center = tip + off
        rot = Euler((rng.random() * 0.9 - 0.45, rng.random() * 0.9 - 0.45, rng.random() * math.tau), "XYZ").to_matrix()
        right = rot @ Vector((1, 0, 0))
        up = rot @ Vector((0, 0, 1))
        sz = (2.15 + rng.random() * 1.45) * (spread / 3.4)
        add_card(bm, uv, center, right, up, sz, sz * 0.92, bend=0.22)
    mesh = bpy.data.meshes.new("Canopy")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("Canopy", mesh)
    obj.data.materials.append(leaf_mat)
    bpy.context.collection.objects.link(obj)
    export_glb(filename)


def build_pine():
    clear_scene()
    bark = make_bark_material("PineBark", (0.14, 0.09, 0.06), (0.28, 0.19, 0.13), ring_freq=18.0)
    bough_mat = make_alpha_material("PineBough", paint_pine_bough_tex())

    pts = [Vector((0, 0, 0)), Vector((0.06, -0.04, 4.2)), Vector((-0.05, 0.05, 8.4)), Vector((0.0, 0.0, 12.2))]
    make_curved_tube("PineTrunk", pts, [0.42, 0.28, 0.16, 0.05], 7, bark)

    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    rng = random.Random(303)
    tiers = 8
    for tier in range(tiers):
        t = tier / (tiers - 1)
        z = 2.4 + t * 9.3
        boughs = max(4, int(7 - t * 3))
        blen = (1.0 - t * 0.68) * 3.8 + 0.65
        bw = blen * 0.92
        for i in range(boughs):
            az = (i / boughs) * math.tau + tier * 0.72 + (rng.random() - 0.5) * 0.25
            dir_h = Vector((math.cos(az), math.sin(az), 0.0))
            side = Vector((-math.sin(az), math.cos(az), 0.0))
            up_dir = (dir_h * 0.92 + Vector((0, 0, -0.34 + t * 0.28))).normalized()
            center = Vector((0, 0, z)) + up_dir * (blen * 0.48)
            add_card(bm, uv, center, side, up_dir, bw, blen, bend=-0.22)
    mesh = bpy.data.meshes.new("PineBoughs")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("PineBoughs", mesh)
    obj.data.materials.append(bough_mat)
    bpy.context.collection.objects.link(obj)
    export_glb("tree_pine.glb")


def build_bush():
    clear_scene()
    leaf_img = paint_leaf_cluster_tex(
        "bush_leaf",
        (0.08, 0.20, 0.08),
        (0.16, 0.34, 0.12),
        (0.26, 0.46, 0.16),
        flowers={"n": 18, "col": (0.86, 0.28, 0.42)},
        count=105,
        seed=51,
    )
    mat = make_alpha_material("BushFoliage", leaf_img)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    rng = random.Random(51)
    for i in range(11):
        a = (i / 11.0) * math.tau + rng.random() * 0.3
        r = 0.25 + rng.random() * 0.55
        center = Vector((math.cos(a) * r, math.sin(a) * r, 0.55 + rng.random() * 0.32))
        rot = Euler((rng.random() * 0.65 - 0.32, rng.random() * 0.65 - 0.32, a + 1.2), "XYZ").to_matrix()
        add_card(bm, uv, center, rot @ Vector((1, 0, 0)), rot @ Vector((0, 0, 1)), 1.35, 1.15, bend=0.18)
    mesh = bpy.data.meshes.new("Bush")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("Bush", mesh)
    obj.data.materials.append(mat)
    bpy.context.collection.objects.link(obj)
    export_glb("bush_cluster.glb")


def main():
    build_palm()
    build_broadleaf(
        "tree_neem.glb",
        seed=17, height=8.8, spread=3.5,
        trunk_dark=(0.18, 0.13, 0.09), trunk_light=(0.34, 0.25, 0.18),
        leaf_dark=(0.07, 0.20, 0.06), leaf_mid=(0.16, 0.36, 0.10), leaf_tip=(0.28, 0.48, 0.15),
        cards=32,
    )
    build_broadleaf(
        "tree_olive.glb",
        seed=29, height=6.4, spread=3.1,
        trunk_dark=(0.22, 0.18, 0.14), trunk_light=(0.40, 0.34, 0.27),
        leaf_dark=(0.18, 0.25, 0.16), leaf_mid=(0.32, 0.39, 0.26), leaf_tip=(0.46, 0.52, 0.36),
        twin=True, cards=26,
    )
    build_pine()
    build_bush()


if __name__ == "__main__":
    main()
