"""Optimize the sliced Gaon Banao SketchUp GLBs (tools/blender/gb_raw/*.glb)
into lean web-ready GLBs (`assets/models/env/gb_*.glb`, ~100–350 KB each):
  - Join sub-meshes cleanly
  - Center X/Y, ground minZ = 0, normalize height
  - Decimate to tight game budgets
  - Downscale embedded SketchUp 4K textures to 256px JPEG

Run:
  blender --background --python tools/blender/optimize_gb_buildings.py
"""
import os
import bpy

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RAW_DIR = os.path.join(REPO_ROOT, "tools", "blender", "gb_raw")
OUT_DIR = os.path.join(REPO_ROOT, "assets", "models", "env")
os.makedirs(OUT_DIR, exist_ok=True)

JOBS = [
    ("gb_pakka_ghar.glb",   7.2,  2400),
    ("gb_kacha_ghar.glb",   5.4,  2000),
    ("gb_small_apt.glb",   13.5,  2800),
    ("gb_big_apt.glb",     18.5,  3200),
    ("gb_bank.glb",        10.5,  2400),
    ("gb_market.glb",       7.8,  2400),
    ("gb_shops.glb",        6.8,  2200),
    ("gb_masjid.glb",      16.0,  3200),
    ("gb_water_tower.glb", 14.0,  2000),
]


def optimize_one(fname, target_h, max_tris):
    src = os.path.join(RAW_DIR, fname)
    if not os.path.exists(src):
        print(f"SKIP missing {fname}")
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    if not meshes:
        print(f"SKIP empty {fname}")
        return

    # Downscale images BEFORE join/export for speed & tiny GLB output
    for img in bpy.data.images:
        w, h = img.size[0], img.size[1]
        if w > 256 or h > 256:
            sc = 256.0 / max(w, h)
            try:
                img.scale(max(16, int(w * sc)), max(16, int(h * sc)))
                img.pack()
            except Exception:
                pass

    # Join into a single draw-call object with world transforms baked
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = fname.replace(".glb", "")

    for o in list(bpy.data.objects):
        if o != obj:
            bpy.data.objects.remove(o, do_unlink=True)

    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    minz, maxz = min(zs), max(zs)
    cx = (min(xs) + max(xs)) * 0.5
    cy = (min(ys) + max(ys)) * 0.5
    sc = target_h / max(0.1, maxz - minz)
    for v in obj.data.vertices:
        v.co.x = (v.co.x - cx) * sc
        v.co.y = (v.co.y - cy) * sc
        v.co.z = (v.co.z - minz) * sc
    obj.data.update()

    obj.data.calc_loop_triangles()
    orig_tris = len(obj.data.loop_triangles)
    if orig_tris > max_tris:
        mod = obj.modifiers.new("Dec", "DECIMATE")
        mod.ratio = max(0.10, max_tris / orig_tris)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
        obj.data.calc_loop_triangles()
    final_tris = len(obj.data.loop_triangles)

    out_path = os.path.join(OUT_DIR, fname)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_jpeg_quality=70,
    )
    print(f"OPT {fname:20s}: {orig_tris:6d}t -> {final_tris:5d}t | {os.path.getsize(out_path)/1024:6.1f} KB", flush=True)


for fname, th, mt in JOBS:
    try:
        optimize_one(fname, th, mt)
    except Exception as e:
        print(f"ERR {fname}: {e}", flush=True)
