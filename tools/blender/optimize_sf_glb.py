"""Inspect, optimize (decimate + cap textures), and preview Sketchfab GLB cars.

Usage:
  blender --background --python tools/blender/optimize_sf_glb.py -- \
    <in_glb> <out_glb> <preview_png> [--target-tris 42000] [--max-tex 1024] [--yaw-deg 0] [--strip-below-y 0]
"""

from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import List, Tuple

import bpy
from mathutils import Matrix, Vector


def _parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    in_glb = argv[0]
    out_glb = argv[1]
    preview_png = argv[2]
    target_tris = 42000
    max_tex = 1024
    yaw_deg = 0.0
    pitch_deg = 0.0
    i = 3
    while i < len(argv):
        if argv[i] == "--target-tris":
            target_tris = int(argv[i + 1]); i += 2
        elif argv[i] == "--max-tex":
            max_tex = int(argv[i + 1]); i += 2
        elif argv[i] == "--yaw-deg":
            yaw_deg = float(argv[i + 1]); i += 2
        elif argv[i] == "--pitch-deg":
            pitch_deg = float(argv[i + 1]); i += 2
        else:
            i += 1
    return in_glb, out_glb, preview_png, target_tris, max_tex, yaw_deg, pitch_deg


def _clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _mesh_tris(obj: bpy.types.Object) -> int:
    me = obj.data
    return sum(max(0, len(p.vertices) - 2) for p in me.polygons)


def _scene_bounds(objs: List[bpy.types.Object]) -> Tuple[Vector, Vector]:
    mn = Vector((1e9, 1e9, 1e9))
    mx = Vector((-1e9, -1e9, -1e9))
    for obj in objs:
        for c in obj.bound_box:
            wc = obj.matrix_world @ Vector(c)
            mn.x = min(mn.x, wc.x); mn.y = min(mn.y, wc.y); mn.z = min(mn.z, wc.z)
            mx.x = max(mx.x, wc.x); mx.y = max(mx.y, wc.y); mx.z = max(mx.z, wc.z)
    return mn, mx


def _cap_images(max_tex: int) -> int:
    resized = 0
    for img in list(bpy.data.images):
        if img.size[0] <= 0 or img.size[1] <= 0:
            continue
        w, h = img.size[0], img.size[1]
        if max(w, h) > max_tex:
            scale = max_tex / float(max(w, h))
            nw = max(64, int(round(w * scale)))
            nh = max(64, int(round(h * scale)))
            img.scale(nw, nh)
            img.pack()
            resized += 1
    return resized


def _decimate_meshes(objs: List[bpy.types.Object], target_tris: int) -> Tuple[int, int]:
    """Smart per-mesh decimation: crush hyper-dense lugnuts/treads/spokes while leaving
    clean low/mid-poly body panels, glass, lamps, and trim completely untouched."""
    total = sum(_mesh_tris(o) for o in objs)
    if total <= target_tris or total == 0:
        return total, total

    # Keep meshes under 8k tris untouched unless total still exceeds budget after capping
    # huge outliers (>8k tris) down to sane game budgets.
    per_mesh_cap = 3500
    for obj in objs:
        t = _mesh_tris(obj)
        nm = (obj.name + " " + " ".join(m.name for m in obj.data.materials if m)).lower()
        is_tiny_detail = any(k in nm for k in ("lugnut", "bolt", "screw", "spoke", "nut", "caliper", "disc", "tire", "tyre", "array_1"))
        is_body_or_glass = any(k in nm for k in ("carpaint", "body", "chasis", "chassis", "glass", "window", "hood", "door", "roof", "bumper"))
        cap = 1800 if is_tiny_detail else (14000 if is_body_or_glass else per_mesh_cap)
        if t <= cap:
            continue
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        mod = obj.modifiers.new("Dec", "DECIMATE")
        mod.decimate_type = "COLLAPSE"
        mod.ratio = max(0.02, min(1.0, cap / float(t)))
        mod.delimit = {'UV', 'SEAM'}
        mod.use_collapse_triangulate = False
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception:
            pass

    after = sum(_mesh_tris(o) for o in objs)
    return total, after


def _render_preview(objs: List[bpy.types.Object], out_png: str):
    scene = bpy.context.scene
    mn, mx = _scene_bounds(objs)
    center = (mn + mx) * 0.5
    size = mx - mn
    span = max(size.x, size.y, size.z, 1.0)

    # Studio backdrop floor
    bpy.ops.mesh.primitive_plane_add(size=span * 6.0, location=(center.x, center.y, mn.z - 0.002))
    floor = bpy.context.active_object
    fmat = bpy.data.materials.new("PreviewFloor")
    fmat.use_nodes = True
    bsdf = fmat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.14, 0.17, 0.22, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.72
    floor.data.materials.append(fmat)

    world = bpy.data.worlds.new("PreviewWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.26, 0.30, 0.36, 1.0)
        bg.inputs["Strength"].default_value = 1.0

    # Key, fill, rim area/sun lights
    for name, loc, energy in (
        ("Key", (center.x + span * 1.4, center.y - span * 1.6, center.z + span * 1.4), span * span * 26),
        ("Fill", (center.x - span * 1.5, center.y - span * 0.8, center.z + span * 0.9), span * span * 12),
        ("Rim", (center.x, center.y + span * 1.8, center.z + span * 1.2), span * span * 16),
    ):
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy = energy
        ld.size = span * 0.8
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        direction = center - lo.location
        lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 45
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam

    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 640
    scene.render.resolution_y = 480
    scene.render.image_settings.file_format = "PNG"

    # 4 angles: front-left 3/4, side, rear-right 3/4, front (assuming Blender -Y = forward)
    angles = [
        ("fl", Vector((center.x + span * 0.95, center.y - span * 1.22, center.z + span * 0.42))),
        ("side", Vector((center.x + span * 1.65, center.y, center.z + span * 0.14))),
        ("rr", Vector((center.x - span * 0.98, center.y + span * 1.22, center.z + span * 0.42))),
        ("front", Vector((center.x, center.y - span * 1.65, center.z + span * 0.16))),
    ]
    out_dir = Path(out_png).parent
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = Path(out_png).stem
    shots = []
    for tag, loc in angles:
        cam.location = loc
        cam.rotation_euler = (center - loc).to_track_quat("-Z", "Y").to_euler()
        p = str(out_dir / f"{stem}_{tag}.png")
        scene.render.filepath = p
        bpy.ops.render.render(write_still=True)
        shots.append(p)

    # Remove preview helpers before exporting!
    for o in [floor, cam] + [obj for obj in scene.objects if obj.type == "LIGHT"]:
        bpy.data.objects.remove(o, do_unlink=True)

    # Stitch 2x2 contact sheet using Blender image API (no PIL required inside Blender!)
    imgs = [bpy.data.images.load(p) for p in shots]
    w, h = 640, 480
    sheet = bpy.data.images.new("Sheet", width=w * 2, height=h * 2, alpha=False)
    import numpy as np
    canvas = np.zeros((h * 2, w * 2, 4), dtype=np.float32)
    coords = [(0, h), (w, h), (0, 0), (w, 0)]  # top-left fl, top-right side, bot-left rr, bot-right front
    for im, (ox, oy) in zip(imgs, coords):
        px = np.array(im.pixels[:], dtype=np.float32).reshape((h, w, 4))
        canvas[oy : oy + h, ox : ox + w, :] = px
    sheet.pixels[:] = canvas.ravel().tolist()
    sheet.filepath_raw = out_png
    sheet.file_format = "PNG"
    sheet.save()


def main():
    in_glb, out_glb, preview_png, target_tris, max_tex, yaw_deg, pitch_deg = _parse_args()
    _clear_scene()
    bpy.ops.import_scene.gltf(filepath=in_glb)

    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not objs:
        raise RuntimeError(f"No mesh objects in {in_glb}")

    # Optional pitch fix around Blender X axis (for models exported standing on their nose!)
    if abs(pitch_deg) > 1e-4:
        rot = Matrix.Rotation(math.radians(pitch_deg), 4, "X")
        for o in bpy.context.scene.objects:
            if o.parent is None:
                o.matrix_world = rot @ o.matrix_world
        bpy.context.view_layer.update()

    # Optional yaw fix around Blender Z axis
    if abs(yaw_deg) > 1e-4:
        rot = Matrix.Rotation(math.radians(yaw_deg), 4, "Z")
        for o in bpy.context.scene.objects:
            if o.parent is None:
                o.matrix_world = rot @ o.matrix_world
        bpy.context.view_layer.update()

    # Auto-rescale centimeter/millimeter imports down to real car meters (~4.2m length)
    mn0, mx0 = _scene_bounds(objs)
    span0 = max((mx0 - mn0).x, (mx0 - mn0).y, (mx0 - mn0).z)
    if span0 > 20.0:
        sc = 4.5 / span0
        smat = Matrix.Scale(sc, 4)
        for o in bpy.context.scene.objects:
            if o.parent is None:
                o.matrix_world = smat @ o.matrix_world
        bpy.context.view_layer.update()

    mn, mx = _scene_bounds(objs)
    size = mx - mn
    # Center X/Y at 0 and sit on Z=0
    center_xy = Vector(((mn.x + mx.x) * 0.5, (mn.y + mx.y) * 0.5, mn.z))
    for o in bpy.context.scene.objects:
        if o.parent is None:
            o.location -= center_xy
    bpy.context.view_layer.update()

    n_img = _cap_images(max_tex)
    t_before, t_after = _decimate_meshes(objs, target_tris)

    _render_preview(objs, preview_png)

    # Export clean GLB (no Draco, web-ready)
    Path(out_glb).parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_image_format="JPEG",
        export_jpeg_quality=82,
    )
    out_bytes = Path(out_glb).stat().st_size
    in_bytes = Path(in_glb).stat().st_size
    mn2, mx2 = _scene_bounds(objs)
    sz2 = mx2 - mn2
    print(f"[optimize_sf] {Path(in_glb).name}: {in_bytes/1e6:.2f}MB -> {out_bytes/1e6:.2f}MB | "
          f"tris {t_before} -> {t_after} | tex_resized={n_img} | "
          f"BlenderXYZ=({sz2.x:.2f}, {sz2.y:.2f}, {sz2.z:.2f}) | meshes={len(objs)}")


if __name__ == "__main__":
    main()
