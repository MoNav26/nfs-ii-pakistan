"""Extract and optimize 10 real hand-modeled Pakistani buildings & landmarks from
Gaon Banao's exported SketchUp GLB into lean web-ready GLBs (<250 KB each) for
Grand Trunk '97 (`assets/models/env/gb_*.glb`).

Run:
  blender --background --python tools/blender/extract_gaonbanao.py
"""
import os
import bpy
from mathutils import Vector

SRC = r"D:\OneDrive\Documents\Vibe Coding\Gaon Banao\_archive\sketchup\Gaonbanao (2).glb"
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "assets", "models", "env")
os.makedirs(OUT_DIR, exist_ok=True)

# (source node name in Assembly-57068, output filename, target_height_m, max_tris)
TARGETS = [
    ("Pakka Ghar_Pakka Ghar",   "gb_pakka_ghar.glb",   7.2,  2600),
    ("Kacha Ghar_Kacha Ghar",   "gb_kacha_ghar.glb",   5.4,  2200),
    ("Small Apt_Small Apt",     "gb_small_apt.glb",   13.5,  3000),
    ("Big Apt_Big Apt",         "gb_big_apt.glb",     19.0,  3400),
    ("Component#26_Bank",       "gb_bank.glb",        10.5,  2600),
    ("Mall2_Mall",              "gb_mall.glb",        14.5,  3400),
    ("Market",                  "gb_market.glb",       7.8,  2600),
    ("Shops",                   "gb_shops.glb",        6.8,  2400),
    ("Jama Masjid",             "gb_masjid.glb",      16.0,  3400),
    ("Water Tower",             "gb_water_tower.glb", 14.0,  2200),
]


def collect_subtree_meshes(root_obj):
    out = []
    stack = [root_obj]
    while stack:
        cur = stack.pop()
        if cur.type == "MESH":
            out.append(cur)
        stack.extend(cur.children)
    return out


def downscale_images(objs, max_dim=256):
    used = set()
    for o in objs:
        for slot in o.material_slots:
            mat = slot.material
            if not mat or not mat.use_nodes:
                continue
            for n in mat.node_tree.nodes:
                if n.type == "TEX_IMAGE" and n.image:
                    used.add(n.image)
    for img in used:
        w, h = img.size[0], img.size[1]
        if w > max_dim or h > max_dim:
            sc = max_dim / max(w, h)
            try:
                img.scale(max(16, int(w * sc)), max(16, int(h * sc)))
                img.pack()
            except Exception:
                pass


def export_target(src_name, dst_name, target_h, max_tris):
    root = bpy.data.objects.get(src_name)
    if not root:
        print(f"SKIP missing node: {src_name}")
        return
    meshes = collect_subtree_meshes(root)
    if not meshes:
        print(f"SKIP empty mesh subtree: {src_name}")
        return

    # Duplicate meshes into a temporary scene collection so we don't mutate the master import
    bpy.ops.object.select_all(action="DESELECT")
    dups = []
    for m in meshes:
        d = m.copy()
        d.data = m.data.copy()
        # Bake world transform directly
        mw = m.matrix_world.copy()
        d.parent = None
        d.matrix_world = mw
        bpy.context.collection.objects.link(d)
        dups.append(d)

    # Join all pieces into a single draw-call-friendly object
    bpy.ops.object.select_all(action="DESELECT")
    for d in dups:
        d.select_set(True)
    bpy.context.view_layer.objects.active = dups[0]
    if len(dups) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = dst_name.replace(".glb", "")

    # Center X/Y, ground minZ = 0, normalize height to target_h metres
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    if not zs:
        bpy.data.objects.remove(obj, do_unlink=True)
        return
    minz, maxz = min(zs), max(zs)
    cx = (min(xs) + max(xs)) * 0.5
    cy = (min(ys) + max(ys)) * 0.5
    sc = target_h / max(0.1, maxz - minz)
    for v in obj.data.vertices:
        v.co.x = (v.co.x - cx) * sc
        v.co.y = (v.co.y - cy) * sc
        v.co.z = (v.co.z - minz) * sc
    obj.data.update()

    # Decimate cleanly if above budget
    obj.data.calc_loop_triangles()
    orig_tris = len(obj.data.loop_triangles)
    if orig_tris > max_tris:
        mod = obj.modifiers.new("Dec", "DECIMATE")
        mod.ratio = max(0.12, max_tris / orig_tris)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
        obj.data.calc_loop_triangles()
    final_tris = len(obj.data.loop_triangles)

    downscale_images([obj], max_dim=256)

    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    out_path = os.path.join(OUT_DIR, dst_name)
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
        export_jpeg_quality=72,
    )
    print(f"EXTRACTED {dst_name:20s}: {orig_tris:6d}t -> {final_tris:5d}t | {os.path.getsize(out_path)/1024:6.1f} KB")
    bpy.data.objects.remove(obj, do_unlink=True)


def main():
    print(f"Loading {SRC} ...")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SRC)
    print("Import complete. Extracting 10 assets...")
    for src_name, dst_name, target_h, max_tris in TARGETS:
        try:
            export_target(src_name, dst_name, target_h, max_tris)
        except Exception as e:
            print(f"ERR {dst_name}: {e}")


if __name__ == "__main__":
    main()
