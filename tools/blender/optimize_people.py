import os, sys, bpy
from mathutils import Vector

OUT = os.path.abspath("assets/models/people")
JOBS = [
    (r"C:\Users\all\.gemini\antigravity\brain\db435df6-6088-43f0-804d-b795b9155e0a\browser_sandbox\downloads\low-poly_pakistani_man.glb",
     "pk_man.glb", 3600, 1.73),
    (r"C:\Users\all\.gemini\antigravity\brain\db435df6-6088-43f0-804d-b795b9155e0a\browser_sandbox\downloads\baloch_men_with_turban_realistic_model.glb",
     "pk_baloch.glb", 4200, 1.76),
]

for src, dst_name, max_tris, target_h in JOBS:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    # Remove non-mesh junk
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    # Downscale embedded textures to max 512px for lean web GLBs
    for img in bpy.data.images:
        if img.size[0] > 512 or img.size[1] > 512:
            img.scale(min(512, img.size[0]), min(512, img.size[1]))
            try:
                img.pack()
            except Exception:
                pass
    # Compute total bounds & height
    bpy.context.view_layer.update()
    mins = Vector((1e9, 1e9, 1e9))
    maxs = Vector((-1e9, -1e9, -1e9))
    total_tris = 0
    for o in meshes:
        o.data.calc_loop_triangles()
        total_tris += len(o.data.loop_triangles)
        for c in o.bound_box:
            wc = o.matrix_world @ Vector(c)
            mins.x, mins.y, mins.z = min(mins.x, wc.x), min(mins.y, wc.y), min(mins.z, wc.z)
            maxs.x, maxs.y, maxs.z = max(maxs.x, wc.x), max(maxs.y, wc.y), max(maxs.z, wc.z)
    h = max(0.01, maxs.z - mins.z)
    sc = target_h / h
    cx, cy = (mins.x + maxs.x) * 0.5, (mins.y + maxs.y) * 0.5
    # Wrap under root transform or scale top-level objects
    roots = [o for o in bpy.data.objects if o.parent is None]
    for r in roots:
        r.location.x -= cx
        r.location.y -= cy
        r.location.z -= mins.z
        r.scale *= sc
    bpy.context.view_layer.update()
    if total_tris > max_tris:
        ratio = max(0.25, max_tris / total_tris)
        for o in meshes:
            if len(o.data.loop_triangles) > 800:
                mod = o.modifiers.new("Dec", 'DECIMATE')
                mod.ratio = ratio
                bpy.context.view_layer.objects.active = o
                bpy.ops.object.modifier_apply(modifier=mod.name)
    out_path = os.path.join(OUT, dst_name)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='JPEG',
        export_jpeg_quality=78,
    )
    final_tris = sum(len(o.data.loop_triangles) for o in meshes if o.name in bpy.data.objects)
    print(f"OPT {dst_name}: orig={total_tris}t -> {final_tris}t | {os.path.getsize(out_path)/1024:.1f} KB")
