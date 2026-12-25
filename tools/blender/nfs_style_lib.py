"""NFS II: Pakistan — Blender 4.5 LTS Stylized-Realistic Car Library.

Original 1997 street-tribute automotive modeling library for exporting lean,
cohesive, arcade-readable `.glb` vehicles matching `assets/models/STYLE_GUIDE.md`.

AXIS & COORDINATE CONTRACT
--------------------------
Every function in this module accepts coordinates in **glTF car-space** (meters):
  - X : Left (+) / Right (-) when seated inside the car facing forward (RHD driver is at -X)
  - Y : Up (+) from ground plane `Y = 0.00` (tires rest strictly on Y = 0.00)
  - Z : Forward (+) front bumper at `+L/2`, rear bumper at `-L/2`

Internally, `gltf_to_blender(x, y, z)` maps car-space to Blender Z-up right-handed space:
  - `bx =  x`
  - `by = -z`   (so Blender `-Y` is the FRONT of the car!)
  - `bz =  y`   (so Blender `+Z` is UP, ground is `bz = 0.00`!)

When exported via `bpy.ops.export_scene.gltf(..., export_yup=True)`:
  - Blender applies `(bx, by, bz) -> (bx, bz, -by) = (x, y, z)`.
  - Result in `.glb`: exact `+Z` forward, `+Y` up, centered at `X=0, Z=0`, tires on `Y=0.00`.

REQUIRED EXPORTED NODE NAMES
----------------------------
`Body_Paint`, `Glass_Windshield`, `Glass_Rear`, `Glass_Sides`,
`Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR` (origin strictly at axle center),
`Headlights`, `Taillights`, `BrakeLights`, `Plate_Front`, `Plate_Rear`.
Additional clean static nodes: `Trim_Matte`, `Chrome_Trim`, `Amber_Signals`,
`Reverse_Lamps`, `Interior`, `Brakes_Static`.

BLENDER 4.5 LTS COMPATIBILITY
-----------------------------
- Uses modern Principled BSDF input names (`Coat Weight`, `Coat Roughness`,
  `Specular IOR Level`, `Emission Color`, `Emission Strength`) with graceful fallback.
- Never touches deprecated `mesh.use_auto_smooth` or `mat.blend_method` directly;
  smooth shading + sharp edge splits export clean normals to glTF.
- Uses `bm.edges.layers.float` `"crease_edge"` for Subdivision Surface creasing.
- Headless preview rendering tries `BLENDER_EEVEE_NEXT`, then `CYCLES`, then `BLENDER_WORKBENCH`.
"""

from __future__ import annotations

import math
import os
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

try:
    import bpy
    import bmesh
    from mathutils import Matrix, Vector
    _HAS_BPY = True
except ImportError:  # Allow `python -m py_compile` / inspection outside Blender
    bpy = None  # type: ignore
    bmesh = None  # type: ignore
    Matrix = None  # type: ignore
    Vector = None  # type: ignore
    _HAS_BPY = False


# =============================================================================
# 1. Axis Conversion & Small Utilities
# =============================================================================

Vec3 = Tuple[float, float, float]


def gltf_to_blender(x: float, y: float, z: float) -> Vec3:
    """Convert glTF car-space `(x=left+, y=up+, z=fwd+)` to Blender `(bx=x, by=-z, bz=y)`."""
    return (float(x), float(-z), float(y))


def blender_to_gltf(bx: float, by: float, bz: float) -> Vec3:
    """Convert Blender Z-up coordinates back to glTF car-space `(x, y, z)`."""
    return (float(bx), float(bz), float(-by))


def _v(x: float, y: float, z: float) -> "Vector":
    """Return a Blender `Vector` from glTF car-space coordinates."""
    return Vector(gltf_to_blender(x, y, z))


def _clamp(val: float, lo: float, hi: float) -> float:
    return lo if val < lo else (hi if val > hi else val)


def _lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def _ensure_collection(name: str = "CarExport") -> "bpy.types.Collection":
    scene = bpy.context.scene
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col


def _link_object(obj: "bpy.types.Object", collection_name: str = "CarExport") -> "bpy.types.Object":
    col = _ensure_collection(collection_name)
    if obj.name not in col.objects:
        col.objects.link(obj)
    for c in list(obj.users_collection):
        if c != col:
            c.objects.unlink(obj)
    return obj


def _ensure_object_mode() -> None:
    if bpy.context.active_object and bpy.context.active_object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")


def _select_only(obj: "bpy.types.Object") -> None:
    _ensure_object_mode()
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def _assign_material(obj: "bpy.types.Object", mat: "bpy.types.Material") -> None:
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)


def _get_or_create_mat_slot(obj: "bpy.types.Object", mat: "bpy.types.Material") -> int:
    for idx, m in enumerate(obj.data.materials):
        if m == mat:
            return idx
    obj.data.materials.append(mat)
    return len(obj.data.materials) - 1


def _get_crease_layer(bm: "bmesh.types.BMesh"):
    """Blender 4.0–4.5 compatible edge crease float layer."""
    layer = bm.edges.layers.float.get("crease_edge")
    if layer is None:
        if hasattr(bm.edges.layers, "float"):
            layer = bm.edges.layers.float.new("crease_edge")
        elif hasattr(bm.edges.layers, "crease"):  # Legacy Blender 3.x safety
            layer = bm.edges.layers.crease.verify()
    return layer


def _set_smooth_all(mesh: "bpy.types.Mesh", smooth: bool = True) -> None:
    if len(mesh.polygons) > 0:
        mesh.polygons.foreach_set("use_smooth", [smooth] * len(mesh.polygons))
    mesh.update()


def _mark_sharp_by_angle(bm: "bmesh.types.BMesh", angle_deg: float = 38.0) -> None:
    thresh = math.radians(angle_deg)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2:
            if e.calc_face_angle(0.0) >= thresh:
                e.smooth = False
            else:
                e.smooth = True
        else:
            e.smooth = False


def _finish_bmesh_object(
    bm: "bmesh.types.BMesh",
    name: str,
    mat: Optional["bpy.types.Material"] = None,
    sharp_angle_deg: float = 38.0,
    recalc_normals: bool = True,
    origin_gltf: Optional[Vec3] = None,
    collection_name: str = "CarExport",
) -> "bpy.types.Object":
    """Convert `bm` into a linked Blender object with clean normals and optional origin."""
    bm.normal_update()
    if recalc_normals and len(bm.faces) > 0:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    _mark_sharp_by_angle(bm, sharp_angle_deg)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    _link_object(obj, collection_name)
    if mat is not None:
        _assign_material(obj, mat)
    if origin_gltf is not None:
        obx, oby, obz = gltf_to_blender(*origin_gltf)
        obj.location = (obx, oby, obz)
    mesh.update()
    return obj


def _add_beveled_box_bm(
    bm: "bmesh.types.BMesh",
    center_gltf: Vec3,
    size_gltf: Vec3,
    rot_x: float = 0.0,
    rot_y: float = 0.0,
    rot_z: float = 0.0,
    bevel: float = 0.008,
    bevel_segments: int = 1,
    mat_index: int = 0,
    uv_front_rear: Optional[str] = None,
) -> None:
    """Safely append a beveled box via temp BMesh so bevel verts transform cleanly."""
    tbm = bmesh.new()
    sx, sy, sz = size_gltf
    bsx, bsy, bsz = max(0.001, sx), max(0.001, sz), max(0.001, sy)
    bmesh.ops.create_cube(tbm, size=1.0)
    bmesh.ops.scale(tbm, vec=(bsx, bsy, bsz), verts=tbm.verts)
    if bevel > 0.0:
        max_b = min(bsx, bsy, bsz) * 0.42
        bmesh.ops.bevel(
            tbm,
            geom=list(tbm.edges),
            offset=min(bevel, max_b),
            segments=max(1, bevel_segments),
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
    if uv_front_rear is not None:
        uv_lay = tbm.loops.layers.uv.verify()
        for f in tbm.faces:
            for loop in f.loops:
                lv = loop.vert.co
                u = (lv.x / bsx) + 0.5
                if uv_front_rear == "rear":
                    u = 1.0 - u
                v_c = (lv.z / bsz) + 0.5
                loop[uv_lay].uv = (_clamp(u, 0.0, 1.0), _clamp(v_c, 0.0, 1.0))

    rot_mat = (
        Matrix.Rotation(-rot_z, 4, "Y")
        @ Matrix.Rotation(rot_y, 4, "Z")
        @ Matrix.Rotation(rot_x, 4, "X")
    )
    bmesh.ops.transform(tbm, matrix=Matrix.Translation(Vector(gltf_to_blender(*center_gltf))) @ rot_mat, verts=tbm.verts)
    for f in tbm.faces:
        f.material_index = mat_index
    _merge_bmesh_into(tbm, bm)
    tbm.free()


def _add_cylinder_bm(
    bm: "bmesh.types.BMesh",
    center_gltf: Vec3,
    radius1: float,
    radius2: float,
    depth: float,
    segments: int = 16,
    axis: str = "x",
    mat_index: int = 0,
    cap_ends: bool = True,
) -> None:
    """Append a cylinder aligned to glTF `'x'`, `'y'`, or `'z'` axis."""
    tbm = bmesh.new()
    bmesh.ops.create_cone(
        tbm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=segments,
        radius1=max(0.0005, radius1),
        radius2=max(0.0005, radius2),
        depth=max(0.0005, depth),
    )
    if axis == "x":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "Y")
    elif axis == "z":
        rot = Matrix.Rotation(math.pi * 0.5, 4, "X")
    else:  # 'y' (car up -> Blender Z)
        rot = Matrix.Identity(4)
    bmesh.ops.transform(tbm, matrix=Matrix.Translation(Vector(gltf_to_blender(*center_gltf))) @ rot, verts=tbm.verts)
    for f in tbm.faces:
        f.material_index = mat_index
    _merge_bmesh_into(tbm, bm)
    tbm.free()


def _add_strut_bm(
    bm: "bmesh.types.BMesh",
    p0_gltf: Vec3,
    p1_gltf: Vec3,
    width_x: float,
    depth_z: float,
    mat_index: int = 0,
    bevel: float = 0.004,
) -> None:
    """Append a structural 3D pillar/strut connecting `p0` to `p1` (glTF coords)."""
    a = Vector(gltf_to_blender(*p0_gltf))
    b = Vector(gltf_to_blender(*p1_gltf))
    delta = b - a
    length = delta.length
    if length < 1e-4:
        return
    z_axis = delta.normalized()
    ref = Vector((1.0, 0.0, 0.0)) if abs(z_axis.x) < 0.9 else Vector((0.0, 1.0, 0.0))
    y_axis = z_axis.cross(ref).normalized()
    x_axis = y_axis.cross(z_axis).normalized()
    rot = Matrix((
        (x_axis.x, y_axis.x, z_axis.x, 0.0),
        (x_axis.y, y_axis.y, z_axis.y, 0.0),
        (x_axis.z, y_axis.z, z_axis.z, 0.0),
        (0.0, 0.0, 0.0, 1.0),
    ))
    mid = (a + b) * 0.5
    tbm = bmesh.new()
    bmesh.ops.create_cube(tbm, size=1.0)
    bmesh.ops.scale(tbm, vec=(max(0.002, width_x), max(0.002, depth_z), length), verts=tbm.verts)
    if bevel > 0.0:
        max_b = min(width_x, depth_z, length) * 0.35
        bmesh.ops.bevel(
            tbm,
            geom=list(tbm.edges),
            offset=min(bevel, max_b),
            segments=1,
            profile=0.5,
            affect="EDGES",
            clamp_overlap=True,
        )
    bmesh.ops.transform(tbm, matrix=Matrix.Translation(mid) @ rot, verts=tbm.verts)
    for f in tbm.faces:
        f.material_index = mat_index
    _merge_bmesh_into(tbm, bm)
    tbm.free()


def _merge_bmesh_into(src: "bmesh.types.BMesh", dst: "bmesh.types.BMesh") -> None:
    """Copy verts, faces, material_index, and UVs from `src` into `dst`."""
    src_uv = src.loops.layers.uv.active
    dst_uv = dst.loops.layers.uv.verify() if src_uv is not None else dst.loops.layers.uv.active
    vmap = {v: dst.verts.new(v.co) for v in src.verts}
    dst.verts.ensure_lookup_table()
    for f in src.faces:
        try:
            nf = dst.faces.new([vmap[v] for v in f.verts])
        except ValueError:
            continue
        nf.material_index = f.material_index
        nf.smooth = f.smooth
        if src_uv is not None and dst_uv is not None:
            for sl, dl in zip(f.loops, nf.loops):
                dl[dst_uv].uv = sl[src_uv].uv


def _join_objects(objs: Sequence["bpy.types.Object"], name: str, sharp_angle_deg: float = 38.0) -> Optional["bpy.types.Object"]:
    """Join multiple mesh objects into one cleanly named object (preserving materials)."""
    valid = [o for o in objs if o is not None and o.type == "MESH"]
    if not valid:
        return None
    if len(valid) == 1:
        obj = valid[0]
        obj.name = name
        obj.data.name = name
        return obj
    _ensure_object_mode()
    bpy.ops.object.select_all(action="DESELECT")
    for o in valid:
        o.select_set(True)
    bpy.context.view_layer.objects.active = valid[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = name
    joined.data.name = name
    bm = bmesh.new()
    bm.from_mesh(joined.data)
    _mark_sharp_by_angle(bm, sharp_angle_deg)
    bm.to_mesh(joined.data)
    bm.free()
    joined.data.update()
    return joined


def _apply_modifiers(obj: "bpy.types.Object") -> None:
    if not obj.modifiers:
        return
    _select_only(obj)
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def reset_scene() -> None:
    """Clear default cube/camera/light and purge orphan data blocks."""
    if not _HAS_BPY:
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _ensure_collection("CarExport")


# =============================================================================
# 2. Standardized Materials & Procedural Pakistani Plate Texture
# =============================================================================

def _set_bsdf(bsdf, names: Sequence[str], value: Any) -> None:
    for n in names:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = value
            return


def _make_pbr_mat(
    name: str,
    color: Sequence[float],
    metallic: float = 0.0,
    roughness: float = 0.5,
    coat: float = 0.0,
    coat_rough: float = 0.05,
    specular: float = 0.5,
    alpha: float = 1.0,
    emission: Optional[Sequence[float]] = None,
    emission_strength: float = 0.0,
    double_sided: bool = False,
) -> "bpy.types.Material":
    if name in bpy.data.materials:
        mat = bpy.data.materials[name]
    else:
        mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    mat.use_backface_culling = not double_sided

    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    out.location = (300, 0)
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (0, 0)
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    rgba = (float(color[0]), float(color[1]), float(color[2]), 1.0)
    _set_bsdf(bsdf, ("Base Color",), rgba)
    _set_bsdf(bsdf, ("Metallic",), float(metallic))
    _set_bsdf(bsdf, ("Roughness",), float(roughness))
    _set_bsdf(bsdf, ("Specular IOR Level", "Specular"), float(specular))
    _set_bsdf(bsdf, ("Coat Weight", "Clearcoat"), float(coat))
    _set_bsdf(bsdf, ("Coat Roughness", "Clearcoat Roughness"), float(coat_rough))
    _set_bsdf(bsdf, ("Alpha",), float(alpha))

    if emission is not None and emission_strength > 0.0:
        ergba = (float(emission[0]), float(emission[1]), float(emission[2]), 1.0)
        _set_bsdf(bsdf, ("Emission Color", "Emission"), ergba)
        _set_bsdf(bsdf, ("Emission Strength",), float(emission_strength))

    if alpha < 0.999:
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
        if hasattr(mat, "surface_render_method"):
            try:
                mat.surface_render_method = "BLENDED"
            except Exception:
                pass
    return mat


def _hex_to_rgb_lin(hex_str: str) -> Tuple[float, float, float]:
    """Convert `#rrggbb` sRGB hex to approximate linear RGB for Blender Principled BSDF."""
    s = hex_str.lstrip("#")
    rgb = [int(s[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]

    def to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(rgb[0]), to_lin(rgb[1]), to_lin(rgb[2]))


def _srgb_to_lin_rgb(rgb: Sequence[float]) -> Tuple[float, float, float]:
    def to_lin(c: float) -> float:
        c = _clamp(float(c), 0.0, 1.0)
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(rgb[0]), to_lin(rgb[1]), to_lin(rgb[2]))


# Minimal 3x5 bitmap glyphs for embossed Pakistani regional plates (pure Python, zero deps)
_GLYPHS_3X5: Dict[str, List[str]] = {
    "A": ["010", "101", "111", "101", "101"],
    "B": ["110", "101", "110", "101", "110"],
    "C": ["011", "100", "100", "100", "011"],
    "D": ["110", "101", "101", "101", "110"],
    "E": ["111", "100", "110", "100", "111"],
    "F": ["111", "100", "110", "100", "100"],
    "G": ["011", "100", "101", "101", "011"],
    "H": ["101", "101", "111", "101", "101"],
    "I": ["111", "010", "010", "010", "111"],
    "J": ["001", "001", "001", "101", "010"],
    "K": ["101", "101", "110", "101", "101"],
    "L": ["100", "100", "100", "100", "111"],
    "M": ["101", "111", "111", "101", "101"],
    "N": ["101", "111", "111", "111", "101"],
    "O": ["010", "101", "101", "101", "010"],
    "P": ["110", "101", "110", "100", "100"],
    "Q": ["010", "101", "101", "111", "011"],
    "R": ["110", "101", "110", "101", "101"],
    "S": ["011", "100", "010", "001", "110"],
    "T": ["111", "010", "010", "010", "010"],
    "U": ["101", "101", "101", "101", "111"],
    "V": ["101", "101", "101", "010", "010"],
    "W": ["101", "101", "111", "111", "101"],
    "X": ["101", "101", "010", "101", "101"],
    "Y": ["101", "101", "010", "010", "010"],
    "Z": ["111", "001", "010", "100", "111"],
    "0": ["111", "101", "101", "101", "111"],
    "1": ["010", "110", "010", "010", "111"],
    "2": ["111", "001", "111", "100", "111"],
    "3": ["111", "001", "111", "001", "111"],
    "4": ["101", "101", "111", "001", "001"],
    "5": ["111", "100", "111", "001", "111"],
    "6": ["111", "100", "111", "101", "111"],
    "7": ["111", "001", "010", "010", "010"],
    "8": ["111", "101", "111", "101", "111"],
    "9": ["111", "101", "111", "001", "111"],
    "-": ["000", "000", "111", "000", "000"],
    " ": ["000", "000", "000", "000", "000"],
}


def _create_plate_image(plate_text: str, plate_city: str, plate_style: str) -> "bpy.types.Image":
    """Generate a compact 256x64 embossed Pakistani regional plate texture."""
    w, h = 256, 64
    img_name = f"Plate_PK_{plate_city}_{plate_style}_{plate_text}"
    if img_name in bpy.data.images:
        return bpy.data.images[img_name]

    img = bpy.data.images.new(img_name, width=w, height=h, alpha=False)
    # Colors in linear-ish RGBA (sRGB looked crisp enough on diffuse base)
    if plate_style == "yellow":
        bg = (0.94, 0.78, 0.16, 1.0)
        ink = (0.06, 0.07, 0.09, 1.0)
    elif plate_style == "green":
        bg = (0.07, 0.36, 0.18, 1.0)
        ink = (0.95, 0.96, 0.94, 1.0)
    else:
        bg = (0.93, 0.92, 0.87, 1.0)
        ink = (0.07, 0.09, 0.12, 1.0)

    # Regional accent strip (left band)
    city_colors = {
        "KHI": (0.05, 0.36, 0.18, 1.0),  # Sindh emerald
        "LHR": (0.08, 0.24, 0.56, 1.0),  # Punjab royal blue
        "ICT": (0.06, 0.42, 0.38, 1.0),  # Islamabad teal
        "PEW": (0.56, 0.12, 0.12, 1.0),  # KPK crimson
        "QTA": (0.48, 0.32, 0.08, 1.0),  # Balochistan ochre
    }
    stripe = city_colors.get(plate_city.upper(), (0.05, 0.36, 0.18, 1.0))
    border = (0.10, 0.12, 0.15, 1.0)
    bolt = (0.55, 0.58, 0.62, 1.0)

    pixels = [0.0] * (w * h * 4)

    def put_px(px: int, py: int, col: Tuple[float, float, float, float]) -> None:
        if 0 <= px < w and 0 <= py < h:
            idx = (py * w + px) * 4
            pixels[idx : idx + 4] = col

    # Background + embossed border + left regional band
    for y in range(h):
        for x in range(w):
            if x < 4 or x >= w - 4 or y < 4 or y >= h - 4:
                put_px(x, y, border)
            elif x < 42:
                put_px(x, y, stripe)
            else:
                put_px(x, y, bg)

    # Stylized crescent on left regional band
    cx, cy = 22, 32
    for y in range(cy - 13, cy + 14):
        for x in range(cx - 13, cx + 14):
            d1 = (x - cx) ** 2 + (y - cy) ** 2
            d2 = (x - (cx + 4)) ** 2 + (y - (cy + 1)) ** 2
            if d1 <= 115 and d2 >= 78:
                put_px(x, y, (0.96, 0.96, 0.92, 1.0))

    # Corner mounting bolts
    for bx, by in ((10, 10), (10, h - 10), (w - 10, 10), (w - 10, h - 10)):
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if dx * dx + dy * dy <= 5:
                    put_px(bx + dx, by + dy, bolt)

    # Embossed plate text centered in main plate area (x = 48..244)
    txt = (plate_text or f"{plate_city}-97").upper()[:9]
    scale_x, scale_y = 5, 6
    char_w = 4 * scale_x
    total_w = len(txt) * char_w - scale_x
    start_x = 48 + max(4, (196 - total_w) // 2)
    start_y = (h - 5 * scale_y) // 2
    for ci, ch in enumerate(txt):
        glyph = _GLYPHS_3X5.get(ch, _GLYPHS_3X5[" "])
        ox = start_x + ci * char_w
        for gy, row in enumerate(glyph):
            # Image row 0 is bottom in Blender
            py_base = start_y + (4 - gy) * scale_y
            for gx, bit in enumerate(row):
                if bit == "1":
                    for sy in range(scale_y):
                        for sx in range(scale_x):
                            put_px(ox + gx * scale_x + sx, py_base + sy, ink)

    img.pixels.foreach_set(pixels)
    try:
        img.pack()
    except Exception:
        pass
    return img


def make_materials(spec: Optional[Dict[str, Any]] = None) -> Dict[str, "bpy.types.Material"]:
    """Create standardized STYLE_GUIDE.md materials for glTF 2.0 PBR export."""
    spec = spec or {}
    raw_paint = spec.get("paint_color", (0.76, 0.14, 0.12))
    # paint_color in spec is intuitive sRGB (0..1); convert cleanly to linear.
    paint_lin = _srgb_to_lin_rgb(raw_paint)
    paint_met = float(spec.get("paint_metallic", 0.42))
    paint_rough = float(spec.get("paint_roughness", 0.20))

    rim_finish = str(spec.get("rim_finish", "alloy")).lower()
    rim_map = {
        "steel": ("#8d97a3", 0.80, 0.34),
        "alloy": ("#d4dce6", 0.88, 0.20),
        "gold": ("#cfb468", 0.86, 0.24),
    }
    rim_hex, rim_met, rim_rough = rim_map.get(rim_finish, rim_map["alloy"])

    mats: Dict[str, "bpy.types.Material"] = {
        "Body_Paint": _make_pbr_mat(
            "Body_Paint",
            paint_lin,
            metallic=paint_met,
            roughness=paint_rough,
            coat=1.0,
            coat_rough=0.04,
            specular=0.58,
        ),
        "Glass_Tinted": _make_pbr_mat(
            "Glass_Tinted",
            _hex_to_rgb_lin("#0a1929"),
            metallic=0.86,
            roughness=0.05,
            coat=1.0,
            coat_rough=0.03,
            alpha=0.74,
            double_sided=True,
        ),
        "Trim_Matte": _make_pbr_mat(
            "Trim_Matte",
            _hex_to_rgb_lin("#161920"),
            metallic=0.06,
            roughness=0.68,
            specular=0.35,
        ),
        "Chrome_Trim": _make_pbr_mat(
            "Chrome_Trim",
            _hex_to_rgb_lin("#e6ecf4"),
            metallic=0.96,
            roughness=0.10,
            specular=0.75,
        ),
        "Headlights": _make_pbr_mat(
            "Headlights",
            _hex_to_rgb_lin("#fff5da"),
            metallic=0.15,
            roughness=0.10,
            coat=0.85,
            coat_rough=0.04,
            emission=_hex_to_rgb_lin("#ffe3a8"),
            emission_strength=1.25,
        ),
        "BrakeLights": _make_pbr_mat(
            "BrakeLights",
            _hex_to_rgb_lin("#9e0b10"),
            metallic=0.18,
            roughness=0.16,
            coat=0.8,
            coat_rough=0.05,
            emission=_hex_to_rgb_lin("#ff1f1a"),
            emission_strength=0.95,
        ),
        "Amber_Signal": _make_pbr_mat(
            "Amber_Signal",
            _hex_to_rgb_lin("#ffa62e"),
            metallic=0.10,
            roughness=0.22,
            coat=0.6,
            emission=_hex_to_rgb_lin("#ff8814"),
            emission_strength=0.45,
        ),
        "Reverse_Lamp": _make_pbr_mat(
            "Reverse_Lamp",
            _hex_to_rgb_lin("#f4f6fa"),
            metallic=0.12,
            roughness=0.14,
            coat=0.7,
            emission=_hex_to_rgb_lin("#e4ecfa"),
            emission_strength=0.28,
        ),
        "Tire_Rubber": _make_pbr_mat(
            "Tire_Rubber",
            _hex_to_rgb_lin("#121418"),
            metallic=0.02,
            roughness=0.92,
            specular=0.25,
        ),
        "Rim_Metal": _make_pbr_mat(
            "Rim_Metal",
            _hex_to_rgb_lin(rim_hex),
            metallic=rim_met,
            roughness=rim_rough,
            coat=0.35 if rim_finish != "steel" else 0.0,
            coat_rough=0.12,
        ),
        "Rim_Barrel": _make_pbr_mat(
            "Rim_Barrel",
            _hex_to_rgb_lin("#1a1e26"),
            metallic=0.55,
            roughness=0.50,
        ),
        "Disc_Metal": _make_pbr_mat(
            "Disc_Metal",
            _hex_to_rgb_lin("#7e8692"),
            metallic=0.88,
            roughness=0.30,
        ),
        "Caliper_Red": _make_pbr_mat(
            "Caliper_Red",
            _hex_to_rgb_lin("#b82424"),
            metallic=0.32,
            roughness=0.34,
            coat=0.5,
        ),
        "Interior_Dark": _make_pbr_mat(
            "Interior_Dark",
            _hex_to_rgb_lin("#101218"),
            metallic=0.02,
            roughness=0.85,
            specular=0.2,
        ),
        "Mirror_Glass": _make_pbr_mat(
            "Mirror_Glass",
            _hex_to_rgb_lin("#d4e4f4"),
            metallic=0.98,
            roughness=0.04,
        ),
    }

    # Optional pinstripe accent material
    pinstripe = (spec.get("accessories") or {}).get("pinstripe")
    if pinstripe:
        mats["Pinstripe"] = _make_pbr_mat(
            "Pinstripe",
            _srgb_to_lin_rgb(pinstripe),
            metallic=0.28,
            roughness=0.24,
            coat=0.8,
        )

    # Plate_PK with procedural regional texture
    plate_city = str(spec.get("plate_city", "LHR"))
    plate_text = str(spec.get("plate_text", f"{plate_city}-97"))
    plate_style = str(spec.get("plate_style", "white"))
    plate_mat = _make_pbr_mat(
        "Plate_PK",
        (0.92, 0.91, 0.86),
        metallic=0.14,
        roughness=0.38,
        specular=0.45,
    )
    img = _create_plate_image(plate_text, plate_city, plate_style)
    nodes = plate_mat.node_tree.nodes
    links = plate_mat.node_tree.links
    bsdf = next(n for n in nodes if n.type == "BSDF_PRINCIPLED")
    tex_node = nodes.new("ShaderNodeTexImage")
    tex_node.image = img
    tex_node.location = (-300, 120)
    links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    mats["Plate_PK"] = plate_mat

    return mats


# =============================================================================
# 3. Real Multi-Station Lofted Sculpted Hull & Greenhouse Builder
# =============================================================================

def _interp_station(a: Dict[str, Any], b: Dict[str, Any], z: float) -> Dict[str, Any]:
    span = b["z"] - a["z"]
    t = 0.0 if abs(span) < 1e-6 else _clamp((z - a["z"]) / span, 0.0, 1.0)
    keys = ("y_bot", "y_belt", "y_top", "w_bot", "w_mid", "w_belt", "w_top", "crown", "crease", "rocker_lift")
    out: Dict[str, Any] = {"z": z}
    for k in keys:
        va = float(a.get(k, 0.014 if k == "crown" else (0.03 if k == "rocker_lift" else 0.0)))
        vb = float(b.get(k, 0.014 if k == "crown" else (0.03 if k == "rocker_lift" else 0.0)))
        out[k] = _lerp(va, vb, t)
    out["is_cabin"] = bool(a.get("is_cabin", False) and b.get("is_cabin", False))
    return out


def _sample_station_at_z(stations: List[Dict[str, Any]], z: float) -> Dict[str, Any]:
    if z <= stations[0]["z"]:
        return dict(stations[0], z=z)
    if z >= stations[-1]["z"]:
        return dict(stations[-1], z=z)
    for i in range(len(stations) - 1):
        if stations[i]["z"] <= z <= stations[i + 1]["z"]:
            return _interp_station(stations[i], stations[i + 1], z)
    return dict(stations[-1], z=z)


def _refine_stations_for_arches(
    raw_stations: List[Dict[str, Any]],
    wheel_zs: Sequence[float],
    arch_r: float,
) -> List[Dict[str, Any]]:
    """Insert intermediate stations around wheel arches so cutouts are smoothly curved."""
    zs = [float(s["z"]) for s in raw_stations]
    z_min, z_max = min(zs), max(zs)
    extra_zs: List[float] = []
    # 7 crisp angular samples across each wheel-arch semicircle
    for wz in wheel_zs:
        for frac in (-1.04, -0.92, -0.68, -0.34, 0.0, 0.34, 0.68, 0.92, 1.04):
            cand = wz + frac * arch_r
            if z_min + 0.03 < cand < z_max - 0.03:
                extra_zs.append(cand)

    # Merge unique zs (respecting minimum spacing so zero degenerate skinny quads)
    all_zs = sorted(zs + extra_zs)
    merged_zs: List[float] = []
    for z in all_zs:
        if not merged_zs or abs(z - merged_zs[-1]) > 0.028:
            merged_zs.append(z)
    if abs(merged_zs[-1] - z_max) > 0.005:
        merged_zs.append(z_max)

    out: List[Dict[str, Any]] = []
    for z in merged_zs:
        # Preserve exact authored station when close
        match = min(raw_stations, key=lambda s: abs(float(s["z"]) - z))
        if abs(float(match["z"]) - z) < 0.014:
            st = dict(match)
            st["z"] = float(match["z"])
        else:
            st = _sample_station_at_z(raw_stations, z)
        out.append(st)
    return out


def _arch_lift_at(z: float, wheel_zs: Sequence[float], arch_r: float) -> Tuple[float, float]:
    """Return `(lift_height, proximity_0_to_1)` for semicircular wheel-arch shaping."""
    best_h = 0.0
    best_p = 0.0
    for wz in wheel_zs:
        dz = abs(z - wz)
        if dz < arch_r:
            h = math.sqrt(max(0.0, arch_r * arch_r - dz * dz))
            if h > best_h:
                best_h = h
                best_p = _clamp(h / arch_r, 0.0, 1.0)
    return best_h, best_p


def _default_cabin_bounds(stations: List[Dict[str, Any]]) -> Tuple[int, int]:
    idxs = [i for i, s in enumerate(stations) if s.get("is_cabin", False)]
    if idxs:
        return min(idxs), max(idxs)
    # Fallback: middle 50% of stations
    n = len(stations)
    return max(1, n // 4), min(n - 2, (3 * n) // 4)


def _hull_half_profile(
    st: Dict[str, Any],
    wheel_zs: Sequence[float],
    arch_r: float,
    wheel_cy: float,
    arch_flare: float,
    is_cabin_zone: bool,
) -> List[Tuple[float, float, float]]:
    """Return 8-point +X half cross-section `(x, y, crease_weight)` from bottom centerline to top centerline."""
    z = float(st["z"])
    y_bot = float(st["y_bot"])
    y_belt = float(st["y_belt"])
    y_top = float(st["y_top"])
    w_bot = max(0.02, float(st["w_bot"]))
    w_mid = max(w_bot, float(st["w_mid"]))
    w_belt = max(0.02, float(st["w_belt"]))
    w_top = max(0.01, float(st["w_top"]))
    crown = float(st.get("crown", 0.014))
    rocker_lift = float(st.get("rocker_lift", 0.03))
    crease_base = float(st.get("crease", 0.35))

    arch_h, arch_p = _arch_lift_at(z, wheel_zs, arch_r)
    arch_edge_y = y_bot
    flare_x = 0.0
    if arch_p > 0.0:
        arch_target = wheel_cy + arch_h
        arch_edge_y = max(y_bot, min(y_belt - 0.055, arch_target))
        # Subtle sculpted arcade shoulder flare over each wheel arch
        flare_x = arch_flare * math.sin(arch_p * math.pi * 0.65)

    # Lower body cross-section height interpolation
    side_span = max(0.08, y_belt - arch_edge_y)
    y_rocker = min(y_belt - 0.04, arch_edge_y + min(rocker_lift, side_span * 0.25))
    y_mid = arch_edge_y + side_span * 0.56
    y_shoulder = y_belt - min(0.045, side_span * 0.16)

    # Top deck height: on cabin stations, drop lower hull top to an interior sill pan
    # so the greenhouse windows are genuinely open and show dash/headrests inside!
    if is_cabin_zone:
        sill_y = y_belt - 0.025
        pts = [
            (0.0, y_bot, 0.0),                                         # 0: underbody center
            (w_bot * 0.72, y_bot, 0.35),                               # 1: underbody outer
            (w_bot + flare_x * 0.65, arch_edge_y, 0.68 if arch_p > 0 else 0.52),  # 2: arch/rocker lip
            (w_bot + flare_x * 0.90, y_rocker, 0.35),                  # 3: lower bevel
            (w_mid + flare_x, y_mid, 0.12),                            # 4: sculpted door/fender bulge
            (w_belt + flare_x * 0.28, y_shoulder, 0.42),               # 5: upper shoulder crease
            (w_belt * 0.97, y_belt, max(0.58, crease_base)),           # 6: crisp beltline sill
            (w_belt * 0.80, sill_y, 0.45),                             # 7: interior window ledge
            (0.0, sill_y - 0.03, 0.0),                                 # 8: cabin deck center
        ]
    else:
        hood_mid_y = _lerp(y_belt, y_top, 0.55) + crown * 0.55
        pts = [
            (0.0, y_bot, 0.0),                                         # 0: underbody center
            (w_bot * 0.72, y_bot, 0.35),                               # 1: underbody outer
            (w_bot + flare_x * 0.65, arch_edge_y, 0.68 if arch_p > 0 else 0.52),  # 2: arch/rocker lip
            (w_bot + flare_x * 0.90, y_rocker, 0.35),                  # 3: lower bevel
            (w_mid + flare_x, y_mid, 0.15),                            # 4: sculpted fender bulge
            (w_belt + flare_x * 0.28, y_shoulder, 0.40),               # 5: fender shoulder bevel
            (w_belt * 0.96, y_belt, max(0.55, crease_base)),           # 6: hood/trunk belt edge
            (w_top * 0.58, hood_mid_y, 0.12),                          # 7: hood/deck curve mid
            (0.0, y_top + crown, 0.0),                                 # 8: hood/deck center crown
        ]
    return pts


def build_sculpted_body(spec: Dict[str, Any], mats: Dict[str, "bpy.types.Material"]) -> Dict[str, Any]:
    """Build real multi-station lofted body hull + open sculpted greenhouse + wheel wells.

    Returns dict `{ 'body_objs': [...], 'trim_objs': [...], 'glass_windshield': obj,
                    'glass_rear': obj, 'glass_sides': obj, 'interior': obj, 'info': {...} }`.
    """
    raw_stations = sorted(spec["stations"], key=lambda s: float(s["z"]))
    wheel_r = float(spec.get("wheel_r", 0.27))
    arch_clearance = float(spec.get("arch_clearance", 0.048))
    arch_r = wheel_r + arch_clearance
    arch_flare = float(spec.get("arch_flare", 0.024))
    wheel_zs = (float(spec["wheel_z_rear"]), float(spec["wheel_z_front"]))
    track_half = float(spec.get("wheel_track_half", spec["dims"][1] * 0.44))
    wheel_w = float(spec.get("wheel_w", 0.16))

    stations = _refine_stations_for_arches(raw_stations, wheel_zs, arch_r)
    cab_start_raw, cab_end_raw = _default_cabin_bounds(raw_stations)
    cab_z_min = float(raw_stations[cab_start_raw]["z"])
    cab_z_max = float(raw_stations[cab_end_raw]["z"])

    # ---- 1) Multi-station lofted lower hull (+X half, mirrored across X) ----
    bm = bmesh.new()
    crease_lay = _get_crease_layer(bm)
    rings: List[List["bmesh.types.BMVert"]] = []
    ring_creases: List[List[float]] = []

    for st in stations:
        z = float(st["z"])
        # Open cabin zone strictly inside [cab_z_min, cab_z_max] (endpoints close into cowl/deck)
        in_cab = (cab_z_min + 0.015) < z < (cab_z_max - 0.015)
        prof = _hull_half_profile(st, wheel_zs, arch_r, wheel_r, arch_flare, in_cab)
        r_verts: List["bmesh.types.BMVert"] = []
        r_cr: List[float] = []
        for x, y, cr in prof:
            v = bm.verts.new(_v(x, y, z))
            r_verts.append(v)
            r_cr.append(cr)
        rings.append(r_verts)
        ring_creases.append(r_cr)

    n_rings = len(rings)
    n_prof = len(rings[0])
    for i in range(n_rings - 1):
        for j in range(n_prof - 1):
            v00 = rings[i][j]
            v10 = rings[i + 1][j]
            v11 = rings[i + 1][j + 1]
            v01 = rings[i][j + 1]
            try:
                f = bm.faces.new((v00, v10, v11, v01))
                f.smooth = True
            except ValueError:
                pass

    # Cap rear (i=0) and front (i=-1) bumper faces cleanly to centerline x=0
    for end_idx, reverse in ((0, True), (-1, False)):
        ring = rings[end_idx]
        z_end = float(stations[end_idx]["z"])
        # Subtle outward rounded bumper nose bulge for organic silhouette
        z_bulge = z_end + (-0.025 if reverse else 0.025)
        y_mid = (float(stations[end_idx]["y_bot"]) + float(stations[end_idx]["y_top"])) * 0.5
        center_v = bm.verts.new(_v(0.0, y_mid, z_bulge))
        for j in range(n_prof - 1):
            va = ring[j]
            vb = ring[j + 1]
            verts_tri = (center_v, vb, va) if reverse else (center_v, va, vb)
            try:
                f = bm.faces.new(verts_tri)
                f.smooth = True
            except ValueError:
                pass

    # Assign edge creases along longitudinal character lines (rocker/arch, beltline, nose/tail)
    bm.edges.ensure_lookup_table()
    if crease_lay is not None:
        for i in range(n_rings):
            for j in range(n_prof - 1):
                if i < n_rings - 1:
                    va, vb = rings[i][j], rings[i + 1][j]
                    e = bm.edges.get((va, vb))
                    if e is not None:
                        cw = max(ring_creases[i][j], ring_creases[i + 1][j])
                        if cw > 0.01:
                            e[crease_lay] = cw
                # Crisp crease on very front and very rear bumper rings
                if i == 0 or i == n_rings - 1:
                    e = bm.edges.get((rings[i][j], rings[i][j + 1]))
                    if e is not None:
                        e[crease_lay] = 0.65

    hull_obj = _finish_bmesh_object(bm, "Body_Hull_Half", mats["Body_Paint"], sharp_angle_deg=42.0)

    # Mirror X cleanly (with weld/merge) + Subdivision Surface level 1 for silky fender highlights
    mir = hull_obj.modifiers.new("Mirror_X", "MIRROR")
    mir.use_axis = (True, False, False)
    mir.use_clip = True
    mir.merge_threshold = 0.002

    subsurf_lvl = int(spec.get("subsurf_level", 1))
    if subsurf_lvl > 0:
        sub = hull_obj.modifiers.new("Subsurf", "SUBSURF")
        sub.levels = subsurf_lvl
        sub.render_levels = subsurf_lvl
        sub.boundary_smooth = "PRESERVE_CORNERS"

    _apply_modifiers(hull_obj)

    # Re-apply crisp angle-based smooth/sharp split normals after Subsurf
    hbm = bmesh.new()
    hbm.from_mesh(hull_obj.data)
    bmesh.ops.recalc_face_normals(hbm, faces=list(hbm.faces))
    _mark_sharp_by_angle(hbm, 40.0)
    hbm.to_mesh(hull_obj.data)
    hbm.free()
    hull_obj.data.update()

    # ---- 2) Recessed dark inner wheel-well liners + floor underbody pan ----
    well_bm = bmesh.new()
    well_depth = wheel_w + 0.14
    for wz in wheel_zs:
        for sx in (-1.0, 1.0):
            wx = sx * (track_half - 0.03)
            # Half-cylinder dark arch shield behind each wheel
            segs = 12
            prev_pts = None
            for k in range(segs + 1):
                ang = math.pi * (k / segs)
                pz = wz + math.cos(ang) * (arch_r - 0.008)
                py = max(0.08, wheel_r + math.sin(ang) * (arch_r - 0.008))
                x_in = wx - sx * (well_depth * 0.55)
                x_out = wx + sx * (wheel_w * 0.42)
                vi = well_bm.verts.new(_v(x_in, py, pz))
                vo = well_bm.verts.new(_v(x_out, py, pz))
                if prev_pts is not None:
                    try:
                        well_bm.faces.new((prev_pts[0], prev_pts[1], vo, vi))
                    except ValueError:
                        pass
                prev_pts = (vi, vo)
            # Inner flat bulkhead disc sealing the wheel well from seeing across the car
            bulks = [
                well_bm.verts.new(
                    _v(
                        wx - sx * (well_depth * 0.55),
                        max(0.08, wheel_r + math.sin(math.pi * k / segs) * (arch_r - 0.008)),
                        wz + math.cos(math.pi * k / segs) * (arch_r - 0.008),
                    )
                )
                for k in range(segs + 1)
            ]
            bulks.append(well_bm.verts.new(_v(wx - sx * (well_depth * 0.55), 0.14, wz)))
            try:
                well_bm.faces.new(bulks)
            except ValueError:
                pass

    # Underbody floor pan preventing upward light leak
    z_front_pan = float(raw_stations[-1]["z"]) - 0.16
    z_rear_pan = float(raw_stations[0]["z"]) + 0.16
    pan_w = min(s["w_bot"] for s in raw_stations if abs(s["z"]) < max(abs(z_front_pan), abs(z_rear_pan)) * 0.7) * 1.55
    pan_y = min(float(s["y_bot"]) for s in raw_stations) + 0.03
    _add_beveled_box_bm(well_bm, (0.0, pan_y, (z_front_pan + z_rear_pan) * 0.5), (pan_w, 0.04, z_front_pan - z_rear_pan), bevel=0.0)
    wells_obj = _finish_bmesh_object(well_bm, "Wheel_Wells_Trim", mats["Trim_Matte"], sharp_angle_deg=45.0)

    # ---- 3) Sculpted Greenhouse (Roof + A/B/C/D Pillars + Tinted Glass + Interior) ----
    gh = _build_greenhouse(spec, raw_stations, cab_start_raw, cab_end_raw, mats)

    return {
        "body_objs": [hull_obj] + gh["body_objs"],
        "trim_objs": [wells_obj] + gh["trim_objs"],
        "glass_windshield": gh["glass_windshield"],
        "glass_rear": gh["glass_rear"],
        "glass_sides": gh["glass_sides"],
        "interior": gh["interior"],
        "info": {
            "stations": stations,
            "raw_stations": raw_stations,
            "arch_r": arch_r,
            "wheel_zs": wheel_zs,
            "cab_start_raw": cab_start_raw,
            "cab_end_raw": cab_end_raw,
        },
    }


def _build_greenhouse(
    spec: Dict[str, Any],
    raw_stations: List[Dict[str, Any]],
    cab_start_idx: int,
    cab_end_idx: int,
    mats: Dict[str, "bpy.types.Material"],
) -> Dict[str, Any]:
    """Build arched roof panel, structural A/B/C(/D) pillars, smoked glass, and subtle interior."""
    pcfg = spec.get("pillars") or {}
    a_w = float(pcfg.get("a_width", 0.062))
    b_w = float(pcfg.get("b_width", 0.075))
    c_w = float(pcfg.get("c_width", 0.125))
    d_w = float(pcfg.get("d_width", 0.0))
    b_blackout = bool(pcfg.get("b_blackout", True))
    glass_inset = float(pcfg.get("glass_inset", 0.015))
    roof_crown = float(pcfg.get("roof_crown", 0.028))
    drip_rails = bool(pcfg.get("drip_rails", True))
    rhd = bool(pcfg.get("rhd", True))

    cab_stations = raw_stations[cab_start_idx : cab_end_idx + 1]
    if len(cab_stations) < 2:
        cab_stations = raw_stations[1:-1]

    # Separate roof stations (where y_top significantly exceeds y_belt)
    roof_stations = [s for s in cab_stations if float(s["y_top"]) - float(s["y_belt"]) > 0.18]
    if len(roof_stations) < 2:
        roof_stations = cab_stations

    # raw_stations is sorted REAR (index 0) -> FRONT (index -1)
    s_rear_base = cab_stations[0]                 # bottom of rear glass / hatch base
    s_front_base = cab_stations[-1]               # base of windshield (cowl)
    s_roof_r = roof_stations[0]                   # rear roof header
    s_roof_f = roof_stations[-1]                  # front roof header

    # ---- Roof panel (exact corner-preserving multi-station arched slab with beveled rails) ----
    roof_bm = bmesh.new()
    roof_rings = []
    roof_thick = 0.048
    for rs in roof_stations:
        rz = float(rs["z"])
        rw = max(0.25, float(rs["w_top"]))
        ry = float(rs["y_top"])
        rc = float(rs.get("crown", roof_crown))
        # Smooth 7-point arched crown + crisp rolled drip shoulder + headliner underside
        prof = [
            (0.0, ry + rc),
            (rw * 0.36, ry + rc * 0.88),
            (rw * 0.72, ry + rc * 0.50),
            (rw * 0.96, ry + rc * 0.12),
            (rw, ry - roof_thick * 0.32),
            (rw * 0.94, ry - roof_thick),
            (0.0, ry - roof_thick + rc * 0.30),
        ]
        roof_rings.append([roof_bm.verts.new(_v(px, py, rz)) for px, py in prof])

    np_r = len(roof_rings[0])
    for i in range(len(roof_rings) - 1):
        for j in range(np_r - 1):
            try:
                f = roof_bm.faces.new((roof_rings[i][j], roof_rings[i + 1][j], roof_rings[i + 1][j + 1], roof_rings[i][j + 1]))
                f.smooth = True
            except ValueError:
                pass
    # Close rear and front header faces cleanly
    for end_i, rev in ((0, True), (-1, False)):
        ring = roof_rings[end_i]
        pairs = ((0, 6), (1, 5), (2, 5), (3, 4))
        for p_i in range(len(pairs) - 1):
            a0, a1 = pairs[p_i]
            b0, b1 = pairs[p_i + 1]
            if a1 == b1:
                tri = (ring[a0], ring[b0], ring[a1]) if not rev else (ring[a0], ring[a1], ring[b0])
                try:
                    roof_bm.faces.new(tri)
                except ValueError:
                    pass
            else:
                quad = (ring[a0], ring[b0], ring[b1], ring[a1]) if not rev else (ring[a0], ring[a1], ring[b1], ring[b0])
                try:
                    roof_bm.faces.new(quad)
                except ValueError:
                    pass

    roof_obj = _finish_bmesh_object(roof_bm, "Body_Roof_Half", mats["Body_Paint"], sharp_angle_deg=38.0)
    mir = roof_obj.modifiers.new("Mirror_X", "MIRROR")
    mir.use_axis = (True, False, False)
    mir.use_clip = True
    mir.merge_threshold = 0.002
    _apply_modifiers(roof_obj)
    rbm = bmesh.new()
    rbm.from_mesh(roof_obj.data)
    bmesh.ops.recalc_face_normals(rbm, faces=list(rbm.faces))
    _mark_sharp_by_angle(rbm, 38.0)
    rbm.to_mesh(roof_obj.data)
    rbm.free()
    roof_obj.data.update()

    # ---- Structural Pillars (A, B, C, optional D) + solid roof cantrail/header frame ----
    pillar_body_bm = bmesh.new()
    pillar_trim_bm = bmesh.new()

    def _interp_roof(z_val: float) -> Dict[str, Any]:
        return _sample_station_at_z(roof_stations, z_val)

    def _interp_base(z_val: float) -> Dict[str, Any]:
        return _sample_station_at_z(cab_stations, z_val)

    z_rf = float(s_roof_f["z"])
    z_rr = float(s_roof_r["z"])
    w_rf = max(0.25, float(s_roof_f["w_top"]))
    w_rr = max(0.25, float(s_roof_r["w_top"]))
    y_rf = float(s_roof_f["y_top"])
    y_rr = float(s_roof_r["y_top"])
    b_z = float(pcfg.get("b_z", _lerp(z_rr, z_rf, 0.50)))
    b_z_top = _clamp(b_z - 0.02, z_rr + 0.12, z_rf - 0.12)

    # Solid painted front & rear roof headers so pillars & glass seat watertightly
    _add_beveled_box_bm(
        pillar_body_bm,
        (0.0, y_rf - 0.024, z_rf - 0.028),
        (w_rf * 1.94, 0.048, 0.056),
        bevel=0.010,
    )
    _add_beveled_box_bm(
        pillar_body_bm,
        (0.0, y_rr - 0.024, z_rr + 0.028),
        (w_rr * 1.94, 0.048, 0.056),
        bevel=0.010,
    )

    for sx in (-1.0, 1.0):
        # Solid painted side cantrail / upper window header linking A -> B -> C/D
        for k in range(len(roof_stations) - 1):
            r0, r1 = roof_stations[k], roof_stations[k + 1]
            _add_strut_bm(
                pillar_body_bm,
                (sx * (max(0.25, float(r0["w_top"])) - 0.022), float(r0["y_top"]) - 0.026, float(r0["z"]) + (0.018 if k == 0 else 0.0)),
                (sx * (max(0.25, float(r1["w_top"])) - 0.022), float(r1["y_top"]) - 0.026, float(r1["z"]) - (0.018 if k == len(roof_stations) - 2 else 0.0)),
                0.044,
                0.046,
                bevel=0.008,
            )

        # A-pillar (front windshield frame — tucked seamlessly INSIDE roof header & cowl)
        _add_strut_bm(
            pillar_body_bm,
            (sx * (float(s_front_base["w_belt"]) - a_w * 0.42), float(s_front_base["y_belt"]) - 0.032, float(s_front_base["z"]) - a_w * 0.28),
            (sx * (w_rf - a_w * 0.48), y_rf - 0.030, z_rf - max(0.028, a_w * 0.46)),
            a_w * 0.86,
            a_w * 0.80,
            bevel=0.006,
        )
        # C-pillar (rear windshield frame — tucked seamlessly INSIDE rear roof header & quarter deck)
        _add_strut_bm(
            pillar_body_bm,
            (sx * (float(s_rear_base["w_belt"]) - c_w * 0.34), float(s_rear_base["y_belt"]) - 0.032, float(s_rear_base["z"]) + c_w * 0.32),
            (sx * (w_rr - c_w * 0.38), y_rr - 0.030, z_rr + max(0.032, c_w * 0.52)),
            c_w * 0.58,
            c_w * 0.84,
            bevel=0.008,
        )
        # B-pillar (either matte blackout or body colored)
        b_base = _interp_base(b_z)
        b_top = _interp_roof(b_z_top)
        target_b_bm = pillar_trim_bm if b_blackout else pillar_body_bm
        _add_strut_bm(
            target_b_bm,
            (sx * (float(b_base["w_belt"]) - 0.028), float(b_base["y_belt"]) - 0.018, b_z),
            (sx * (max(0.25, float(b_top["w_top"])) - 0.026), float(b_top["y_top"]) - 0.030, b_z_top),
            0.036,
            b_w,
            bevel=0.004,
        )
        # Optional D-pillar (microvans, tall SUVs)
        if d_w > 0.005:
            d_z = float(pcfg.get("d_z") or _lerp(z_rr, b_z, 0.52))
            d_base = _interp_base(d_z)
            d_top = _interp_roof(d_z)
            _add_strut_bm(
                pillar_trim_bm if b_blackout else pillar_body_bm,
                (sx * (float(d_base["w_belt"]) - 0.028), float(d_base["y_belt"]) - 0.018, d_z),
                (sx * (max(0.25, float(d_top["w_top"])) - 0.026), float(d_top["y_top"]) - 0.030, d_z),
                0.036,
                d_w,
                bevel=0.004,
            )
        # Crisp window rubber sill gasket & subtle drip rail along roof edge
        if drip_rails:
            for k in range(len(roof_stations) - 1):
                r0, r1 = roof_stations[k], roof_stations[k + 1]
                _add_strut_bm(
                    pillar_trim_bm,
                    (sx * (max(0.25, float(r0["w_top"])) - 0.006), float(r0["y_top"]) - 0.026, float(r0["z"]) + (0.015 if k == 0 else 0.0)),
                    (sx * (max(0.25, float(r1["w_top"])) - 0.006), float(r1["y_top"]) - 0.026, float(r1["z"]) - (0.015 if k == len(roof_stations) - 2 else 0.0)),
                    0.014,
                    0.018,
                    bevel=0.002,
                )
        for k in range(len(cab_stations) - 1):
            c0, c1 = cab_stations[k], cab_stations[k + 1]
            _add_strut_bm(
                pillar_trim_bm,
                (sx * (float(c0["w_belt"]) - 0.014), float(c0["y_belt"]) + 0.006, float(c0["z"])),
                (sx * (float(c1["w_belt"]) - 0.014), float(c1["y_belt"]) + 0.006, float(c1["z"])),
                0.024,
                0.020,
                bevel=0.002,
            )

    # ---- Curved Tinted Glass: Windshield, Rear Backlight, Left/Right Side Glass ----
    def _build_curved_pane(s_bot: Dict[str, Any], s_top: Dict[str, Any], is_front: bool) -> "bmesh.types.BMesh":
        gbm = bmesh.new()
        nx, ny = 6, 3
        grid = []
        sign_z = -1.0 if is_front else 1.0  # inset cleanly inside pillars/header
        for iy in range(ny + 1):
            vt = iy / ny
            row = []
            w_cur = _lerp(float(s_bot["w_belt"]), float(s_top["w_top"]), vt) - 0.048
            y_cur = _lerp(float(s_bot["y_belt"]) + 0.002, float(s_top["y_top"]) - 0.036, vt)
            z_cur = _lerp(float(s_bot["z"]), float(s_top["z"]), vt) + sign_z * (glass_inset + 0.010)
            for ix in range(nx + 1):
                ut = (ix / nx) * 2.0 - 1.0
                # Gentle windshield/backlight wrap curvature across width
                bow = (1.0 - ut * ut) * 0.018 * (-sign_z)
                row.append(gbm.verts.new(_v(ut * w_cur, y_cur, z_cur + bow)))
            grid.append(row)
        for iy in range(ny):
            for ix in range(nx):
                v00, v10, v11, v01 = grid[iy][ix], grid[iy][ix + 1], grid[iy + 1][ix + 1], grid[iy + 1][ix]
                quad = (v00, v10, v11, v01) if is_front else (v00, v01, v11, v10)
                f = gbm.faces.new(quad)
                f.smooth = True
        return gbm

    ws_bm = _build_curved_pane(s_front_base, s_roof_f, is_front=True)
    rg_bm = _build_curved_pane(s_rear_base, s_roof_r, is_front=False)

    # Windshield & rear perimeter rubber seals
    for s_b, s_t, is_f in ((s_front_base, s_roof_f, True), (s_rear_base, s_roof_r, False)):
        sz_off = -0.018 if is_f else 0.018
        _add_strut_bm(
            pillar_trim_bm,
            (-float(s_b["w_belt"]) + 0.04, float(s_b["y_belt"]) + 0.002, float(s_b["z"]) + sz_off),
            (float(s_b["w_belt"]) - 0.04, float(s_b["y_belt"]) + 0.002, float(s_b["z"]) + sz_off),
            0.026,
            0.020,
            bevel=0.002,
        )
        _add_strut_bm(
            pillar_trim_bm,
            (-float(s_t["w_top"]) + 0.036, float(s_t["y_top"]) - 0.034, float(s_t["z"]) + sz_off),
            (float(s_t["w_top"]) - 0.036, float(s_t["y_top"]) - 0.034, float(s_t["z"]) + sz_off),
            0.026,
            0.022,
            bevel=0.002,
        )

    # Side glass panes (tumblehome-angled panels tucked flush inside cantrail & pillars)
    sg_bm = bmesh.new()
    for sx in (-1.0, 1.0):
        n_seg = 6
        bot_row = []
        top_row = []
        for k in range(n_seg + 1):
            t = k / n_seg
            zb = _lerp(float(s_rear_base["z"]) + 0.045, float(s_front_base["z"]) - 0.045, t)
            zt = _lerp(float(s_roof_r["z"]) + 0.045, float(s_roof_f["z"]) - 0.045, t)
            sb = _interp_base(zb)
            st = _interp_roof(zt)
            bot_row.append(sg_bm.verts.new(_v(sx * (float(sb["w_belt"]) - 0.032), float(sb["y_belt"]) + 0.002, zb)))
            top_row.append(sg_bm.verts.new(_v(sx * (max(0.25, float(st["w_top"])) - 0.032), float(st["y_top"]) - 0.034, zt)))
        for k in range(n_seg):
            v0, v1, v2, v3 = bot_row[k], bot_row[k + 1], top_row[k + 1], top_row[k]
            quad = (v0, v1, v2, v3) if sx > 0 else (v0, v3, v2, v1)
            f = sg_bm.faces.new(quad)
            f.smooth = True

    pillars_body_obj = _finish_bmesh_object(pillar_body_bm, "Body_Pillars", mats["Body_Paint"], sharp_angle_deg=36.0)
    pillars_trim_obj = _finish_bmesh_object(pillar_trim_bm, "Greenhouse_Trim", mats["Trim_Matte"], sharp_angle_deg=42.0)
    ws_obj = _finish_bmesh_object(ws_bm, "Glass_Windshield", mats["Glass_Tinted"], sharp_angle_deg=60.0, recalc_normals=False)
    rg_obj = _finish_bmesh_object(rg_bm, "Glass_Rear", mats["Glass_Tinted"], sharp_angle_deg=60.0, recalc_normals=False)
    sg_obj = _finish_bmesh_object(sg_bm, "Glass_Sides", mats["Glass_Tinted"], sharp_angle_deg=60.0, recalc_normals=False)

    # ---- Subtle Dark Interior (dash + binnacle + RHD steering + seatbacks/headrests + rearview mirror) ----
    int_bm = bmesh.new()
    cab_w = float(s_front_base["w_belt"]) * 1.62
    dash_y = float(s_front_base["y_belt"]) - 0.07
    dash_z = float(s_front_base["z"]) - 0.22
    _add_beveled_box_bm(int_bm, (0.0, dash_y, dash_z), (cab_w, 0.20, 0.34), bevel=0.025, bevel_segments=1)
    # Instrument cluster binnacle + steering wheel (Pakistan is RHD -> -X!)
    drv_x = (-cab_w * 0.27) if rhd else (cab_w * 0.27)
    _add_beveled_box_bm(int_bm, (drv_x, dash_y + 0.11, dash_z + 0.03), (0.30, 0.09, 0.20), bevel=0.02)
    # Steering wheel rim approximated as 12-seg torus ring
    sw_cx, sw_cy, sw_cz = drv_x, dash_y + 0.05, dash_z - 0.20
    sw_r = 0.145
    for k in range(12):
        a0 = 2.0 * math.pi * k / 12.0
        a1 = 2.0 * math.pi * (k + 1) / 12.0
        p0 = (sw_cx + math.cos(a0) * sw_r, sw_cy + math.sin(a0) * sw_r * 0.90, sw_cz + math.sin(a0) * sw_r * 0.42)
        p1 = (sw_cx + math.cos(a1) * sw_r, sw_cy + math.sin(a1) * sw_r * 0.90, sw_cz + math.sin(a1) * sw_r * 0.42)
        _add_strut_bm(int_bm, p0, p1, 0.022, 0.022, bevel=0.002)

    # Front seats + headrests
    seat_z = _lerp(float(s_rear_base["z"]), float(s_front_base["z"]), 0.56)
    seat_y_top = float(s_front_base["y_belt"]) + 0.02
    for sx in (-1.0, 1.0):
        stx = sx * cab_w * 0.25
        _add_beveled_box_bm(int_bm, (stx, seat_y_top - 0.18, seat_z), (cab_w * 0.30, 0.40, 0.11), rot_x=-0.20, bevel=0.025)
        _add_beveled_box_bm(int_bm, (stx, seat_y_top + 0.08, seat_z - 0.06), (cab_w * 0.15, 0.14, 0.08), bevel=0.02)

    # Rear bench top + twin headrests
    rseat_z = _lerp(float(s_rear_base["z"]), float(s_front_base["z"]), 0.24)
    rseat_y = float(s_rear_base["y_belt"]) - 0.05
    _add_beveled_box_bm(int_bm, (0.0, rseat_y - 0.12, rseat_z), (cab_w * 0.88, 0.30, 0.13), rot_x=-0.16, bevel=0.02)
    for sx in (-1.0, 1.0):
        _add_beveled_box_bm(int_bm, (sx * cab_w * 0.24, rseat_y + 0.07, rseat_z - 0.03), (cab_w * 0.14, 0.11, 0.07), bevel=0.015)

    # Full dark interior floor tub + rear parcel shelf / cargo deck (closes hollow view through Glass_Rear)
    cab_span_z = max(0.3, float(s_front_base["z"]) - float(s_rear_base["z"]) - 0.06)
    cab_mid_z = (float(s_front_base["z"]) + float(s_rear_base["z"])) * 0.5
    tub_y = min(float(s_rear_base["y_belt"]), float(s_front_base["y_belt"])) - 0.22
    _add_beveled_box_bm(int_bm, (0.0, tub_y, cab_mid_z), (cab_w * 0.94, 0.06, cab_span_z), bevel=0.01)
    shelf_z0 = float(s_rear_base["z"]) + 0.02
    shelf_z1 = max(shelf_z0 + 0.08, rseat_z - 0.02)
    _add_beveled_box_bm(
        int_bm,
        (0.0, rseat_y - 0.06, (shelf_z0 + shelf_z1) * 0.5),
        (cab_w * 0.92, 0.06, shelf_z1 - shelf_z0),
        bevel=0.01,
    )
    # Rear inner bulkhead wall sealing cargo area cleanly
    _add_beveled_box_bm(int_bm, (0.0, tub_y + 0.09, shelf_z0 + 0.03), (cab_w * 0.92, 0.20, 0.06), bevel=0.01)

    # Center rear-view mirror suspended from windshield header
    rm_y = float(s_roof_f["y_top"]) - 0.10
    rm_z = float(s_roof_f["z"]) - 0.08
    _add_strut_bm(int_bm, (0.0, rm_y + 0.06, rm_z + 0.02), (0.0, rm_y, rm_z - 0.01), 0.016, 0.016, bevel=0.0)
    _add_beveled_box_bm(int_bm, (0.0, rm_y, rm_z - 0.02), (0.14, 0.045, 0.020), bevel=0.004)

    int_obj = _finish_bmesh_object(int_bm, "Interior", mats["Interior_Dark"], sharp_angle_deg=42.0)

    return {
        "body_objs": [roof_obj, pillars_body_obj],
        "trim_objs": [pillars_trim_obj],
        "glass_windshield": ws_obj,
        "glass_rear": rg_obj,
        "glass_sides": sg_obj,
        "interior": int_obj,
    }


# =============================================================================
# 4. Standardized Wheel Builder (Origin STRICTLY at Axle Center!)
# =============================================================================

def build_wheel(
    name: str,
    pos_gltf: Vec3,
    radius: float,
    width: float,
    style: str,
    mats: Dict[str, "bpy.types.Material"],
) -> Tuple["bpy.types.Object", "bpy.types.Object"]:
    """Build a detailed wheel assembly centered STRICTLY at `pos_gltf` (axle origin).

    Returns `(wheel_obj, caliper_obj)`:
      - `wheel_obj` (`name`, e.g. `Wheel_FL`): tire shoulder torus, tread band,
        recessed dark inner barrel, outer rim lip, styled spokes (`steel`/`alloy`/`mesh`/`rally`),
        center hub cap + lug nuts, and brake rotor disc. Origin is strictly `(0,0,0)` in local mesh
        space placed at `gltf_to_blender(*pos_gltf)`.
      - `caliper_obj`: stationary red brake caliper positioned just inside the outer spokes.
    """
    side = 1.0 if pos_gltf[0] >= 0.0 else -1.0  # +1 left side faces +X outward
    bm = bmesh.new()
    # Material slot order: 0=Tire_Rubber, 1=Rim_Metal, 2=Rim_Barrel, 3=Disc_Metal, 4=Chrome_Trim
    mat_list = [mats["Tire_Rubber"], mats["Rim_Metal"], mats["Rim_Barrel"], mats["Disc_Metal"], mats["Chrome_Trim"]]

    rim_r = radius * 0.62
    hw = width * 0.5
    segs = 24

    # 1) Rounded tire shoulder + tread profile revolved around Blender X axis
    tire_prof = [
        (-hw * 0.88, rim_r * 0.98),
        (-hw * 1.00, _lerp(rim_r, radius, 0.38)),
        (-hw * 0.92, _lerp(rim_r, radius, 0.84)),
        (-hw * 0.72, radius),
        (0.0, radius + 0.003),
        (hw * 0.72, radius),
        (hw * 0.92, _lerp(rim_r, radius, 0.84)),
        (hw * 1.00, _lerp(rim_r, radius, 0.38)),
        (hw * 0.88, rim_r * 0.98),
    ]
    t_rings = []
    for k in range(segs):
        ang = 2.0 * math.pi * k / segs
        ca, sa = math.cos(ang), math.sin(ang)
        ring = []
        for ax_x, rr in tire_prof:
            ring.append(bm.verts.new((ax_x, ca * rr, sa * rr)))
        t_rings.append(ring)
    np_t = len(tire_prof)
    for k in range(segs):
        r0 = t_rings[k]
        r1 = t_rings[(k + 1) % segs]
        for j in range(np_t - 1):
            f = bm.faces.new((r0[j], r1[j], r1[j + 1], r0[j + 1]))
            f.material_index = 0
            f.smooth = True

    # 2) Recessed dark inner rim barrel + bright outer rim lip
    barrel_r = rim_r * 0.94
    lip_x = side * hw * 0.84
    in_x = -side * hw * 0.80
    b_rings = []
    barrel_prof = [
        (in_x, barrel_r),
        (side * hw * 0.48, barrel_r * 0.94),
        (side * hw * 0.62, rim_r * 0.98),
        (lip_x, rim_r * 1.02),
        (lip_x - side * 0.015, rim_r * 0.92),
        (side * hw * 0.42, rim_r * 0.88),
    ]
    for k in range(segs):
        ang = 2.0 * math.pi * k / segs
        ca, sa = math.cos(ang), math.sin(ang)
        b_rings.append([bm.verts.new((px, ca * rr, sa * rr)) for px, rr in barrel_prof])
    for k in range(segs):
        r0 = b_rings[k]
        r1 = b_rings[(k + 1) % segs]
        for j in range(len(barrel_prof) - 1):
            quad = (r0[j], r1[j], r1[j + 1], r0[j + 1])
            f = bm.faces.new(quad)
            f.material_index = 2 if j < 1 else 1
            f.smooth = True

    # 3) Wheel face / spokes by style
    st = (style or "alloy").lower()
    face_x = side * hw * 0.56
    if st == "steel":
        # Classic dished stamped steel wheel with 8 ventilation slots
        _add_cylinder_bm(bm, (face_x, 0.0, 0.0), rim_r * 0.90, rim_r * 0.90, 0.018, segments=20, axis="x", mat_index=1)
        for k in range(8):
            ang = 2.0 * math.pi * k / 8.0
            sy_p = math.sin(ang) * rim_r * 0.66
            sz_p = math.cos(ang) * rim_r * 0.66
            _add_beveled_box_bm(
                bm,
                (face_x + side * 0.010, sy_p, sz_p),
                (0.014, rim_r * 0.16, rim_r * 0.19),
                rot_x=-ang,
                bevel=0.002,
                mat_index=2,
            )
    elif st == "mesh":
        n_spokes = 10
        for k in range(n_spokes):
            ang = 2.0 * math.pi * k / n_spokes
            for spread in (-0.16, 0.16):
                a2 = ang + spread
                p0 = (face_x - side * 0.012, math.sin(ang) * rim_r * 0.24, math.cos(ang) * rim_r * 0.24)
                p1 = (face_x + side * 0.016, math.sin(a2) * rim_r * 0.90, math.cos(a2) * rim_r * 0.90)
                _add_strut_bm(bm, p0, p1, 0.020, 0.022, mat_index=1, bevel=0.002)
    elif st == "rally":
        n_spokes = 6
        for k in range(n_spokes):
            ang = 2.0 * math.pi * k / n_spokes
            p0 = (face_x - side * 0.010, math.sin(ang) * rim_r * 0.24, math.cos(ang) * rim_r * 0.24)
            p1 = (face_x + side * 0.020, math.sin(ang) * rim_r * 0.90, math.cos(ang) * rim_r * 0.90)
            _add_strut_bm(bm, p0, p1, 0.026, 0.052, mat_index=1, bevel=0.004)
    else:  # 'alloy' crisp 5-spoke classic 90s alloy
        n_spokes = 5
        for k in range(n_spokes):
            ang = 2.0 * math.pi * k / n_spokes
            p0 = (face_x - side * 0.008, math.sin(ang) * rim_r * 0.23, math.cos(ang) * rim_r * 0.23)
            p1 = (face_x + side * 0.018, math.sin(ang) * rim_r * 0.90, math.cos(ang) * rim_r * 0.90)
            _add_strut_bm(bm, p0, p1, 0.024, 0.044, mat_index=1, bevel=0.004)

    # Center hub cap + 4 chrome lug nuts
    _add_cylinder_bm(bm, (face_x + side * 0.016, 0.0, 0.0), rim_r * 0.24, rim_r * 0.22, 0.036, segments=14, axis="x", mat_index=4)
    for k in range(4):
        ang = 2.0 * math.pi * k / 4.0 + math.pi * 0.25
        _add_cylinder_bm(
            bm,
            (face_x + side * 0.020, math.sin(ang) * rim_r * 0.145, math.cos(ang) * rim_r * 0.145),
            0.010,
            0.010,
            0.024,
            segments=6,
            axis="x",
            mat_index=4,
        )

    # 4) Brake rotor disc inside barrel
    disc_x = side * hw * 0.18
    _add_cylinder_bm(bm, (disc_x, 0.0, 0.0), rim_r * 0.72, rim_r * 0.72, 0.022, segments=20, axis="x", mat_index=3)

    wheel_obj = _finish_bmesh_object(bm, name, None, sharp_angle_deg=42.0, origin_gltf=pos_gltf)
    for m in mat_list:
        wheel_obj.data.materials.append(m)

    # 5) Separate stationary red brake caliper positioned toward rear of front rotor / front of rear rotor
    cbm = bmesh.new()
    cal_z_dir = -1.0 if pos_gltf[2] >= 0.0 else 1.0
    cal_pos = (
        pos_gltf[0] + side * hw * 0.22,
        pos_gltf[1] + rim_r * 0.22,
        pos_gltf[2] + cal_z_dir * rim_r * 0.56,
    )
    _add_beveled_box_bm(cbm, cal_pos, (0.048, rim_r * 0.36, rim_r * 0.28), bevel=0.008)
    cal_obj = _finish_bmesh_object(cbm, f"Caliper_{name}", mats["Caliper_Red"], sharp_angle_deg=40.0)
    return wheel_obj, cal_obj


# =============================================================================
# 5. Front & Rear Fascia Builders
# =============================================================================

def _bumper_material_key(spec: Dict[str, Any]) -> str:
    style = str(spec.get("bumper_style", "matte")).lower()
    if style == "body":
        return "Body_Paint"
    if style == "chrome":
        return "Chrome_Trim"
    return "Trim_Matte"


def build_fascia_front(spec: Dict[str, Any], mats: Dict[str, "bpy.types.Material"]) -> Dict[str, Any]:
    """Build recessed grille, headlights, amber corner signals, sculpted bumper, air dam, fogs, Plate_Front."""
    raw_st = sorted(spec["stations"], key=lambda s: float(s["z"]))
    front_st = raw_st[-1]
    z_f = float(front_st["z"]) + 0.012
    w_f = float(front_st["w_belt"]) * 2.0
    fcfg = spec.get("front") or {}

    hl_style = str(fcfg.get("headlight_style", "rect")).lower()
    hl_w = float(fcfg.get("headlight_w", w_f * 0.19))
    hl_h = float(fcfg.get("headlight_h", 0.105))
    hl_x = float(fcfg.get("headlight_x", w_f * 0.34))
    hl_y = float(fcfg.get("headlight_y", _lerp(float(front_st["y_bot"]), float(front_st["y_belt"]), 0.62)))
    hl_sweep = float(fcfg.get("headlight_sweep", 0.015))
    corner_sig = bool(fcfg.get("corner_signal", True))

    gr_style = str(fcfg.get("grille_style", "slats_h")).lower()
    gr_w = float(fcfg.get("grille_w", max(0.32, hl_x * 2.0 - hl_w - 0.08)))
    gr_h = float(fcfg.get("grille_h", hl_h * 1.05))
    gr_y = float(fcfg.get("grille_y", hl_y - 0.01))
    gr_slats = int(fcfg.get("grille_slats", 3))

    b_y = float(fcfg.get("bumper_y", float(front_st["y_bot"]) + 0.09))
    b_h = float(fcfg.get("bumper_h", 0.15))
    b_d = float(fcfg.get("bumper_depth", 0.10))
    air_dam = bool(fcfg.get("air_dam", True))
    fog_lamps = bool(fcfg.get("fog_lamps", False))
    fog_style = str(fcfg.get("fog_style", "round")).lower()
    plate_y = float(fcfg.get("plate_y", b_y - 0.01))
    emblem = bool(fcfg.get("emblem_chrome", True))

    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    head_bm = bmesh.new()
    amber_bm = bmesh.new()
    plate_bm = bmesh.new()
    bump_bm = bmesh.new()

    # Recessed dark grille opening + slats / mesh
    _add_beveled_box_bm(trim_bm, (0.0, gr_y, z_f - 0.008), (gr_w, gr_h, 0.032), bevel=0.005)
    # Surround bezel
    for sy in (-1.0, 1.0):
        _add_beveled_box_bm(trim_bm, (0.0, gr_y + sy * gr_h * 0.50, z_f + 0.006), (gr_w + 0.024, 0.018, 0.026), bevel=0.003)
    if gr_style == "slats_v":
        n_v = max(5, gr_slats)
        for i in range(n_v):
            t = (i / max(1, n_v - 1)) * 2.0 - 1.0
            _add_beveled_box_bm(trim_bm, (t * gr_w * 0.44, gr_y, z_f + 0.008), (0.014, gr_h * 0.86, 0.020), bevel=0.002)
    elif gr_style == "mesh":
        for i in range(max(2, gr_slats)):
            t = ((i + 1) / (gr_slats + 1)) * 2.0 - 1.0
            _add_beveled_box_bm(trim_bm, (0.0, gr_y + t * gr_h * 0.42, z_f + 0.006), (gr_w * 0.94, 0.008, 0.016), bevel=0.001)
        for i in range(7):
            t = (i / 6.0) * 2.0 - 1.0
            _add_beveled_box_bm(trim_bm, (t * gr_w * 0.42, gr_y, z_f + 0.006), (0.008, gr_h * 0.88, 0.016), bevel=0.001)
    elif gr_style == "slats_h":
        for i in range(max(1, gr_slats)):
            t = 0.0 if gr_slats == 1 else ((i + 1) / (gr_slats + 1)) * 2.0 - 1.0
            _add_beveled_box_bm(trim_bm, (0.0, gr_y + t * gr_h * 0.40, z_f + 0.008), (gr_w * 0.94, 0.013, 0.020), bevel=0.002)

    if emblem:
        _add_beveled_box_bm(chrome_bm, (0.0, gr_y, z_f + 0.018), (0.056, 0.036, 0.012), bevel=0.003)

    # Headlight housings + warm halogen lenses + corner amber turn signals
    for sx in (-1.0, 1.0):
        yaw = -sx * hl_sweep * 2.2
        hx = sx * hl_x
        if hl_style in ("round", "twin_round"):
            offsets = (0.0,) if hl_style == "round" else (-0.068, 0.068)
            rad = hl_h * (0.62 if hl_style == "round" else 0.48)
            for off in offsets:
                _add_cylinder_bm(trim_bm, (hx + sx * off, hl_y, z_f - 0.004), rad + 0.018, rad + 0.016, 0.032, segments=16, axis="z")
                _add_cylinder_bm(chrome_bm, (hx + sx * off, hl_y, z_f + 0.004), rad + 0.008, rad + 0.008, 0.016, segments=16, axis="z")
                _add_cylinder_bm(head_bm, (hx + sx * off, hl_y, z_f + 0.012), rad, rad * 0.92, 0.020, segments=16, axis="z")
        else:
            lh = hl_h * (0.72 if hl_style == "slim" else 1.0)
            _add_beveled_box_bm(trim_bm, (hx, hl_y, z_f - 0.004), (hl_w + 0.022, lh + 0.022, 0.034), rot_y=yaw, bevel=0.005)
            _add_beveled_box_bm(head_bm, (hx, hl_y, z_f + 0.010), (hl_w, lh, 0.024), rot_y=yaw, bevel=0.006)
            # Crisp thin inner reflector bar
            _add_beveled_box_bm(chrome_bm, (hx, hl_y - lh * 0.50, z_f + 0.013), (hl_w * 0.92, 0.009, 0.012), rot_y=yaw, bevel=0.002)

        if corner_sig:
            sig_x = sx * (hl_x + hl_w * 0.5 + 0.038)
            sig_w = max(0.052, hl_w * 0.28)
            sig_h = hl_h * (0.68 if hl_style == "slim" else 0.85)
            _add_beveled_box_bm(amber_bm, (sig_x, hl_y - 0.004, z_f - 0.002), (sig_w, sig_h, 0.028), rot_y=-sx * 0.22, bevel=0.005)

    # Molded front bumper with gently tapered beveled corner wraps
    bw_tot = w_f + 0.036
    _add_beveled_box_bm(bump_bm, (0.0, b_y, z_f + b_d * 0.32), (bw_tot, b_h, b_d), bevel=0.028, bevel_segments=2)
    for sx in (-1.0, 1.0):
        _add_beveled_box_bm(
            bump_bm,
            (sx * (bw_tot * 0.5 - 0.056), b_y, z_f - 0.115),
            (0.074, b_h * 0.92, 0.25),
            rot_y=-sx * 0.06,
            bevel=0.024,
            bevel_segments=2,
        )
    if air_dam:
        _add_beveled_box_bm(trim_bm, (0.0, b_y - b_h * 0.28, z_f + b_d * 0.72), (bw_tot * 0.46, b_h * 0.34, 0.036), bevel=0.004)
    if fog_lamps:
        for sx in (-1.0, 1.0):
            fx = sx * bw_tot * 0.33
            fy = b_y - b_h * 0.16
            fz = z_f + b_d * 0.86
            if fog_style == "rect":
                _add_beveled_box_bm(trim_bm, (fx, fy, fz - 0.006), (0.115, 0.064, 0.024), bevel=0.004)
                _add_beveled_box_bm(head_bm, (fx, fy, fz + 0.004), (0.094, 0.046, 0.016), bevel=0.004)
            else:
                _add_cylinder_bm(trim_bm, (fx, fy, fz - 0.006), 0.044, 0.044, 0.024, segments=14, axis="z")
                _add_cylinder_bm(head_bm, (fx, fy, fz + 0.004), 0.034, 0.032, 0.018, segments=14, axis="z")

    # Front regional Pakistani license plate (`Plate_Front`)
    plate_w = min(0.44, w_f * 0.30)
    plate_z = z_f + b_d * 0.88
    _add_beveled_box_bm(plate_bm, (0.0, plate_y, plate_z), (plate_w, 0.105, 0.014), bevel=0.002, uv_front_rear="front")

    bump_mat_key = _bumper_material_key(spec)
    res: Dict[str, Any] = {
        "headlights": _finish_bmesh_object(head_bm, "Headlights", mats["Headlights"], sharp_angle_deg=45.0),
        "amber": _finish_bmesh_object(amber_bm, "Amber_Front", mats["Amber_Signal"], sharp_angle_deg=42.0),
        "trim": _finish_bmesh_object(trim_bm, "Fascia_Front_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0),
        "chrome": _finish_bmesh_object(chrome_bm, "Fascia_Front_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0),
        "plate_front": _finish_bmesh_object(plate_bm, "Plate_Front", mats["Plate_PK"], sharp_angle_deg=45.0),
        "body_objs": [],
        "trim_objs": [],
        "chrome_objs": [],
    }
    bump_obj = _finish_bmesh_object(bump_bm, "Bumper_Front", mats[bump_mat_key], sharp_angle_deg=36.0)
    if bump_mat_key == "Body_Paint":
        res["body_objs"].append(bump_obj)
    elif bump_mat_key == "Chrome_Trim":
        res["chrome_objs"].append(bump_obj)
    else:
        res["trim_objs"].append(bump_obj)
    return res


def build_fascia_rear(spec: Dict[str, Any], mats: Dict[str, "bpy.types.Material"]) -> Dict[str, Any]:
    """Build taillight clusters, brake lights, CHMSL, amber/reverse lamps, bumper, exhaust, Plate_Rear."""
    raw_st = sorted(spec["stations"], key=lambda s: float(s["z"]))
    rear_st = raw_st[0]
    z_r = float(rear_st["z"]) - 0.012
    w_r = float(rear_st["w_belt"]) * 2.0
    rcfg = spec.get("rear") or {}

    tl_style = str(rcfg.get("taillight_style", "cluster")).lower()
    tl_w = float(rcfg.get("taillight_w", w_r * 0.21))
    tl_h = float(rcfg.get("taillight_h", 0.115))
    tl_x = float(rcfg.get("taillight_x", w_r * 0.34))
    tl_y = float(rcfg.get("taillight_y", _lerp(float(rear_st["y_bot"]), float(rear_st["y_belt"]), 0.68)))
    light_bar = bool(rcfg.get("light_bar", False))
    chmsl = bool(rcfg.get("chmsl", True))

    b_y = float(rcfg.get("bumper_y", float(rear_st["y_bot"]) + 0.10))
    b_h = float(rcfg.get("bumper_h", 0.15))
    b_d = float(rcfg.get("bumper_depth", 0.10))
    exh_count = int(rcfg.get("exhaust_count", 1))
    exh_x = float(rcfg.get("exhaust_x", w_r * 0.26))
    exh_r = float(rcfg.get("exhaust_r", 0.028))
    plate_y = float(rcfg.get("plate_y", tl_y - 0.12))

    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    tail_bm = bmesh.new()
    brake_bm = bmesh.new()
    amber_bm = bmesh.new()
    rev_bm = bmesh.new()
    plate_bm = bmesh.new()
    bump_bm = bmesh.new()

    # Taillight clusters
    for sx in (-1.0, 1.0):
        tx = sx * tl_x
        if tl_style == "vertical":
            _add_beveled_box_bm(trim_bm, (tx, tl_y, z_r + 0.004), (tl_w * 0.44, tl_h * 1.65, 0.032), bevel=0.005)
            _add_beveled_box_bm(brake_bm, (tx, tl_y + tl_h * 0.30, z_r - 0.008), (tl_w * 0.34, tl_h * 0.68, 0.022), bevel=0.005)
            _add_beveled_box_bm(amber_bm, (tx, tl_y - tl_h * 0.20, z_r - 0.008), (tl_w * 0.34, tl_h * 0.28, 0.020), bevel=0.004)
            _add_beveled_box_bm(rev_bm, (tx, tl_y - tl_h * 0.50, z_r - 0.008), (tl_w * 0.34, tl_h * 0.26, 0.020), bevel=0.004)
        elif tl_style == "round":
            for off in (-0.062, 0.062):
                _add_cylinder_bm(trim_bm, (tx + sx * off, tl_y, z_r + 0.004), 0.056, 0.056, 0.028, segments=14, axis="z")
                _add_cylinder_bm(brake_bm, (tx + sx * off, tl_y, z_r - 0.008), 0.044, 0.042, 0.018, segments=14, axis="z")
            _add_beveled_box_bm(amber_bm, (tx + sx * 0.14, tl_y, z_r - 0.006), (0.044, 0.055, 0.018), bevel=0.004)
            _add_beveled_box_bm(rev_bm, (tx - sx * 0.14, tl_y, z_r - 0.006), (0.046, 0.045, 0.018), bevel=0.004)
        else:  # 'cluster' or 'bar'
            _add_beveled_box_bm(trim_bm, (tx, tl_y, z_r + 0.004), (tl_w + 0.022, tl_h + 0.022, 0.032), bevel=0.005)
            # Ruby brake lens (main outer/upper band) + base Taillights housing lip
            _add_beveled_box_bm(tail_bm, (tx, tl_y, z_r - 0.005), (tl_w * 0.98, tl_h * 0.96, 0.018), bevel=0.004)
            _add_beveled_box_bm(brake_bm, (tx + sx * tl_w * 0.12, tl_y + tl_h * 0.14, z_r - 0.012), (tl_w * 0.72, tl_h * 0.56, 0.018), bevel=0.005)
            _add_beveled_box_bm(amber_bm, (tx + sx * tl_w * 0.24, tl_y - tl_h * 0.26, z_r - 0.012), (tl_w * 0.44, tl_h * 0.30, 0.016), bevel=0.004)
            _add_beveled_box_bm(rev_bm, (tx - sx * tl_w * 0.26, tl_y - tl_h * 0.26, z_r - 0.012), (tl_w * 0.38, tl_h * 0.30, 0.016), bevel=0.004)

    # Full-width reflector / light bar (Accord CB7, sports sedans)
    if light_bar:
        span_w = max(0.32, tl_x * 2.0 - tl_w * 0.4)
        _add_beveled_box_bm(tail_bm, (0.0, tl_y, z_r - 0.007), (span_w, tl_h * 0.62, 0.018), bevel=0.004)
        _add_beveled_box_bm(brake_bm, (0.0, tl_y + tl_h * 0.12, z_r - 0.011), (span_w * 0.94, tl_h * 0.24, 0.012), bevel=0.002)

    # Rear high-mount center stop lamp (CHMSL) seated flush inside rear roof header / parcel shelf
    if chmsl:
        cab_idxs = [i for i, s in enumerate(raw_st) if s.get("is_cabin", False)]
        if cab_idxs:
            cab_all = [raw_st[i] for i in cab_idxs]
            roof_all = [s for s in cab_all if float(s["y_top"]) - float(s["y_belt"]) > 0.18] or cab_all
            body_st = str(spec.get("body_style", "hatch")).lower()
            if body_st == "sedan":
                rs_b = cab_all[0]
                cy_s = float(rs_b["y_belt"]) + 0.030
                cz_s = float(rs_b["z"]) + 0.055
            else:
                rs_top = roof_all[0]
                cy_s = float(rs_top["y_top"]) - 0.058
                cz_s = float(rs_top["z"]) + 0.042
            _add_beveled_box_bm(trim_bm, (0.0, cy_s, cz_s + 0.008), (0.24, 0.030, 0.020), bevel=0.003)
            _add_beveled_box_bm(brake_bm, (0.0, cy_s, cz_s - 0.003), (0.22, 0.022, 0.014), bevel=0.002)

    # Ensure Taillights node is always non-empty
    if len(tail_bm.faces) == 0:
        for sx in (-1.0, 1.0):
            _add_beveled_box_bm(tail_bm, (sx * tl_x, tl_y, z_r - 0.004), (tl_w * 0.5, tl_h * 0.45, 0.012), bevel=0.002)

    # Molded rear bumper with gently tapered beveled corner wraps
    bw_tot = w_r + 0.036
    _add_beveled_box_bm(bump_bm, (0.0, b_y, z_r - b_d * 0.32), (bw_tot, b_h, b_d), bevel=0.028, bevel_segments=2)
    for sx in (-1.0, 1.0):
        _add_beveled_box_bm(
            bump_bm,
            (sx * (bw_tot * 0.5 - 0.056), b_y, z_r + 0.115),
            (0.074, b_h * 0.92, 0.25),
            rot_y=sx * 0.06,
            bevel=0.024,
            bevel_segments=2,
        )

    # Chrome exhaust tip(s) (hollow look with dark inner bore)
    for e_i in range(max(1, exh_count)):
        ex = exh_x + e_i * (exh_r * 2.8)
        ey = max(0.18, b_y - b_h * 0.52)
        ez = z_r - b_d * 0.72
        _add_cylinder_bm(chrome_bm, (ex, ey, ez), exh_r, exh_r, 0.15, segments=12, axis="z")
        _add_cylinder_bm(trim_bm, (ex, ey, ez - 0.072), exh_r * 0.76, exh_r * 0.76, 0.020, segments=10, axis="z")

    # Rear regional Pakistani license plate (`Plate_Rear`) + recessed dark surround
    plate_w = min(0.44, w_r * 0.30)
    plate_z = (z_r - b_d * 0.88) if plate_y < b_y + b_h * 0.65 else (z_r - 0.014)
    _add_beveled_box_bm(trim_bm, (0.0, plate_y, plate_z + 0.008), (plate_w + 0.026, 0.125, 0.012), bevel=0.002)
    _add_beveled_box_bm(plate_bm, (0.0, plate_y, plate_z), (plate_w, 0.105, 0.014), bevel=0.002, uv_front_rear="rear")

    bump_mat_key = _bumper_material_key(spec)
    res: Dict[str, Any] = {
        "taillights": _finish_bmesh_object(tail_bm, "Taillights", mats["BrakeLights"], sharp_angle_deg=42.0),
        "brakelights": _finish_bmesh_object(brake_bm, "BrakeLights", mats["BrakeLights"], sharp_angle_deg=42.0),
        "amber": _finish_bmesh_object(amber_bm, "Amber_Rear", mats["Amber_Signal"], sharp_angle_deg=42.0),
        "reverse": _finish_bmesh_object(rev_bm, "Reverse_Lamps", mats["Reverse_Lamp"], sharp_angle_deg=42.0),
        "trim": _finish_bmesh_object(trim_bm, "Fascia_Rear_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0),
        "chrome": _finish_bmesh_object(chrome_bm, "Fascia_Rear_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0),
        "plate_rear": _finish_bmesh_object(plate_bm, "Plate_Rear", mats["Plate_PK"], sharp_angle_deg=45.0),
        "body_objs": [],
        "trim_objs": [],
        "chrome_objs": [],
    }
    bump_obj = _finish_bmesh_object(bump_bm, "Bumper_Rear", mats[bump_mat_key], sharp_angle_deg=36.0)
    if bump_mat_key == "Body_Paint":
        res["body_objs"].append(bump_obj)
    elif bump_mat_key == "Chrome_Trim":
        res["chrome_objs"].append(bump_obj)
    else:
        res["trim_objs"].append(bump_obj)
    return res


# =============================================================================
# 6. Standardized Accessories Builder
# =============================================================================

def build_accessories(spec: Dict[str, Any], mats: Dict[str, "bpy.types.Material"]) -> Dict[str, Any]:
    """Build mirrors, door handles, fuel flap, wipers, antenna, spoiler, roof rack, spare, flares, mudflaps."""
    raw_st = sorted(spec["stations"], key=lambda s: float(s["z"]))
    acc = spec.get("accessories") or {}
    cab_start, cab_end = _default_cabin_bounds(raw_st)
    cab_st = raw_st[cab_start : cab_end + 1]
    roof_st = [s for s in cab_st if float(s["y_top"]) - float(s["y_belt"]) > 0.18] or cab_st

    body_bm = bmesh.new()
    trim_bm = bmesh.new()
    chrome_bm = bmesh.new()
    tire_bm = bmesh.new()
    rim_bm = bmesh.new()
    pin_bm = bmesh.new()

    def _bm_for_style(st_name: str):
        if st_name == "body":
            return body_bm
        if st_name == "chrome":
            return chrome_bm
        return trim_bm

    # 1) Compact wing mirrors tucked closer to A-pillar corner (matches real width dims)
    if acc.get("mirrors", True):
        m_z = float(acc.get("mirror_z", float(cab_st[-1]["z"]) - 0.10))
        m_st = _sample_station_at_z(raw_st, m_z)
        m_y = float(acc.get("mirror_y", float(m_st["y_belt"]) + 0.055))
        m_bm = _bm_for_style(str(acc.get("mirror_style", "matte")).lower())
        for sx in (-1.0, 1.0):
            base_x = sx * float(m_st["w_belt"])
            _add_strut_bm(trim_bm, (base_x - sx * 0.012, m_y - 0.022, m_z), (base_x + sx * 0.042, m_y + 0.006, m_z - 0.008), 0.022, 0.030, bevel=0.004)
            _add_beveled_box_bm(m_bm, (base_x + sx * 0.062, m_y + 0.014, m_z - 0.016), (0.088, 0.068, 0.066), bevel=0.014, bevel_segments=1)
            # Reflective rear-facing glass face
            _add_beveled_box_bm(chrome_bm, (base_x + sx * 0.062, m_y + 0.014, m_z - 0.050), (0.072, 0.050, 0.008), bevel=0.002)

    # 2) Door handles
    if acc.get("door_handles", True):
        handle_zs = acc.get("handle_zs", [0.05, -0.58])
        for hz in handle_zs:
            hst = _sample_station_at_z(raw_st, float(hz))
            hy = float(hst["y_belt"]) - 0.11
            for sx in (-1.0, 1.0):
                hx = sx * (float(hst["w_mid"]) + 0.006)
                _add_beveled_box_bm(trim_bm, (hx, hy, float(hz)), (0.018, 0.034, 0.115), bevel=0.004)

    # 3) Subtle flush Body_Paint fuel-filler flap with hairline dark seam border
    if acc.get("fuel_flap", True):
        fz = float(acc.get("fuel_z", float(spec["wheel_z_rear"]) - 0.24))
        fst = _sample_station_at_z(raw_st, fz)
        fy = float(acc.get("fuel_y", float(fst["y_belt"]) - 0.12))
        fside = float(acc.get("fuel_side", 1.0))
        fx_base = fside * (float(fst["w_mid"]) + 0.002)
        _add_beveled_box_bm(trim_bm, (fx_base, fy, fz), (0.006, 0.104, 0.114), bevel=0.002)
        _add_beveled_box_bm(body_bm, (fx_base + fside * 0.003, fy, fz), (0.007, 0.090, 0.100), bevel=0.002)

    # 4) Front wipers (+ optional rear wiper on hatches/vans/SUVs)
    if acc.get("wipers_front", True):
        s_front = cab_st[-1]
        wy = float(s_front["y_belt"]) + 0.018
        wz = float(s_front["z"]) - 0.025
        for wx_off in (-0.28, 0.12):
            _add_strut_bm(trim_bm, (wx_off - 0.18, wy, wz), (wx_off + 0.18, wy + 0.042, wz - 0.055), 0.012, 0.014, bevel=0.001)
    if acc.get("wiper_rear", False):
        s_rear = cab_st[0]
        ry = float(s_rear["y_belt"]) + 0.035
        rz = float(s_rear["z"]) + 0.018
        _add_strut_bm(trim_bm, (0.0, ry, rz), (0.28, ry + 0.06, rz + 0.045), 0.012, 0.014, bevel=0.001)

    # 5) Compact raked chrome whip radio antenna (keeps total bounding height realistic)
    if acc.get("antenna", True):
        apos = str(acc.get("antenna_pos", "front_left")).lower()
        if apos == "roof_center":
            s_rf = roof_st[-1]
            p0 = (0.0, float(s_rf["y_top"]) + float(s_rf.get("crown", 0.02)) * 0.8, float(s_rf["z"]) - 0.14)
            p1 = (0.0, p0[1] + 0.115, p0[2] - 0.21)
        elif apos == "rear_left":
            s_rr = raw_st[1]
            p0 = (float(s_rr["w_belt"]) - 0.06, float(s_rr["y_belt"]) + 0.01, float(s_rr["z"]))
            p1 = (float(s_rr["w_belt"]) - 0.06, float(s_rr["y_belt"]) + 0.30, float(s_rr["z"]) - 0.16)
        else:  # 'front_left'
            s_fl = cab_st[-1]
            p0 = (float(s_fl["w_belt"]) - 0.05, float(s_fl["y_belt"]) + 0.01, float(s_fl["z"]) + 0.14)
            p1 = (float(s_fl["w_belt"]) - 0.05, float(s_fl["y_belt"]) + 0.32, float(s_fl["z"]) - 0.12)
        _add_cylinder_bm(trim_bm, p0, 0.013, 0.009, 0.020, segments=8, axis="y")
        _add_strut_bm(chrome_bm, p0, p1, 0.006, 0.006, bevel=0.0)

    # 6) Optional rear spoiler ('hatchLip' | 'lip' | 'wing')
    spoiler = acc.get("spoiler")
    if spoiler:
        sp = str(spoiler).lower()
        if sp == "hatchlip":
            sr = roof_st[0]
            _add_beveled_box_bm(
                body_bm,
                (0.0, float(sr["y_top"]) + 0.012, float(sr["z"]) - 0.065),
                (float(sr["w_top"]) * 1.92, 0.036, 0.135),
                rot_x=0.14,
                bevel=0.008,
            )
        elif sp == "lip":
            s_tail = raw_st[1]
            _add_beveled_box_bm(
                body_bm,
                (0.0, float(s_tail["y_top"]) + 0.028, float(s_tail["z"]) - 0.04),
                (float(s_tail["w_belt"]) * 1.84, 0.038, 0.11),
                rot_x=-0.10,
                bevel=0.008,
            )
        elif sp == "wing":
            s_tail = raw_st[1]
            wy_base = float(s_tail["y_top"]) + 0.02
            ww = float(s_tail["w_belt"]) * 1.88
            for sx in (-1.0, 1.0):
                _add_strut_bm(body_bm, (sx * ww * 0.34, wy_base, float(s_tail["z"])), (sx * ww * 0.34, wy_base + 0.14, float(s_tail["z"]) - 0.05), 0.028, 0.085, bevel=0.004)
                _add_beveled_box_bm(body_bm, (sx * ww * 0.50, wy_base + 0.145, float(s_tail["z"]) - 0.06), (0.018, 0.072, 0.22), bevel=0.003)
            _add_beveled_box_bm(body_bm, (0.0, wy_base + 0.155, float(s_tail["z"]) - 0.065), (ww, 0.028, 0.19), rot_x=-0.12, bevel=0.006)

    # 7) Optional roof rack ('basket' | 'bars' | 'rails')
    rack = acc.get("roof_rack")
    if rack:
        rk = str(rack).lower()
        r_front = roof_st[-1]
        r_rear = roof_st[0]
        rz_f = float(r_front["z"]) - 0.14
        rz_r = float(r_rear["z"]) + 0.14
        ry_r = max(float(r_front["y_top"]), float(r_rear["y_top"])) + float(r_front.get("crown", 0.02)) + 0.015
        rw_r = min(float(r_front["w_top"]), float(r_rear["w_top"])) * 0.90
        if rk in ("rails", "bars", "basket"):
            for sx in (-1.0, 1.0):
                _add_strut_bm(trim_bm, (sx * rw_r, ry_r + 0.04, rz_r), (sx * rw_r, ry_r + 0.04, rz_f), 0.022, 0.022, bevel=0.003)
                # Stanchion feet
                for zf in (rz_r, _lerp(rz_r, rz_f, 0.5), rz_f):
                    _add_strut_bm(trim_bm, (sx * rw_r, ry_r - 0.03, zf), (sx * rw_r, ry_r + 0.04, zf), 0.020, 0.024, bevel=0.002)
        if rk in ("bars", "basket"):
            n_bars = 5 if rk == "basket" else 2
            for bi in range(n_bars):
                bz = _lerp(rz_r, rz_f, bi / max(1, n_bars - 1))
                _add_strut_bm(trim_bm, (-rw_r, ry_r + 0.045, bz), (rw_r, ry_r + 0.045, bz), 0.020, 0.020, bevel=0.002)
        if rk == "basket":
            rh = 0.095
            for sx in (-1.0, 1.0):
                _add_strut_bm(chrome_bm, (sx * rw_r, ry_r + rh, rz_r), (sx * rw_r, ry_r + rh, rz_f), 0.016, 0.016, bevel=0.002)
                for bi in range(4):
                    bz = _lerp(rz_r, rz_f, bi / 3.0)
                    _add_strut_bm(chrome_bm, (sx * rw_r, ry_r + 0.04, bz), (sx * rw_r, ry_r + rh, bz), 0.014, 0.014, bevel=0.001)
            for ez in (rz_r, rz_f):
                _add_strut_bm(chrome_bm, (-rw_r, ry_r + rh, ez), (rw_r, ry_r + rh, ez), 0.016, 0.016, bevel=0.002)

    # 8) Optional tailgate rear spare tire (Potohar / Pajero)
    if acc.get("spare_tire", False):
        sr_t = raw_st[0]
        sp_r = float(acc.get("spare_radius", float(spec.get("wheel_r", 0.28))))
        sp_w = float(acc.get("spare_width", float(spec.get("wheel_w", 0.19))))
        sp_y = float(acc.get("spare_y", _lerp(float(sr_t["y_bot"]), float(sr_t["y_top"]), 0.56)))
        sp_z = float(sr_t["z"]) - sp_w * 0.52 - 0.02
        _add_cylinder_bm(tire_bm, (0.0, sp_y, sp_z), sp_r, sp_r, sp_w, segments=22, axis="z")
        _add_cylinder_bm(rim_bm, (0.0, sp_y, sp_z - sp_w * 0.28), sp_r * 0.58, sp_r * 0.58, sp_w * 0.52, segments=16, axis="z")
        _add_cylinder_bm(trim_bm, (0.0, sp_y, sp_z - sp_w * 0.55), sp_r * 0.22, sp_r * 0.20, 0.022, segments=12, axis="z")

    # 9) Optional bolted matte fender flares & mudflaps (Potohar/Hilux/4x4/rally)
    wheel_r = float(spec.get("wheel_r", 0.27))
    arch_r = wheel_r + float(spec.get("arch_clearance", 0.048))
    wheel_zs = (float(spec["wheel_z_rear"]), float(spec["wheel_z_front"]))
    if acc.get("fender_flares", False):
        for wz in wheel_zs:
            wst = _sample_station_at_z(raw_st, wz)
            for sx in (-1.0, 1.0):
                wx = sx * (float(wst["w_mid"]) + 0.022)
                for k in range(8):
                    a0 = math.pi * (k / 8.0)
                    a1 = math.pi * ((k + 1) / 8.0)
                    p0 = (wx, wheel_r + math.sin(a0) * (arch_r + 0.015), wz + math.cos(a0) * (arch_r + 0.015))
                    p1 = (wx, wheel_r + math.sin(a1) * (arch_r + 0.015), wz + math.cos(a1) * (arch_r + 0.015))
                    _add_strut_bm(trim_bm, p0, p1, 0.055, 0.044, bevel=0.006)
    if acc.get("mudflaps", False):
        track_h = float(spec.get("wheel_track_half", spec["dims"][1] * 0.44))
        ww = float(spec.get("wheel_w", 0.17))
        for wz in wheel_zs:
            for sx in (-1.0, 1.0):
                _add_beveled_box_bm(
                    trim_bm,
                    (sx * track_h * 0.96, wheel_r * 0.50, wz - wheel_r * 1.05),
                    (ww * 1.02, wheel_r * 0.48, 0.016),
                    rot_x=0.08,
                    bevel=0.003,
                )

    # 10) Side rub strips + optional sliding-door rail crease (Bolan) + optional pinstripe
    if acc.get("rub_strips", True):
        z0 = float(wheel_zs[0]) + arch_r + 0.06
        z1 = float(wheel_zs[1]) - arch_r - 0.06
        if z1 > z0 + 0.15:
            st0 = _sample_station_at_z(raw_st, z0)
            st1 = _sample_station_at_z(raw_st, z1)
            ry_strip = _lerp(float(st0["y_bot"]), float(st0["y_belt"]), 0.44)
            for sx in (-1.0, 1.0):
                _add_strut_bm(
                    trim_bm,
                    (sx * (float(st0["w_mid"]) + 0.008), ry_strip, z0),
                    (sx * (float(st1["w_mid"]) + 0.008), ry_strip, z1),
                    0.022,
                    0.036,
                    bevel=0.004,
                )
    if acc.get("sliding_door_track", False):
        z0 = float(raw_st[1]["z"]) + 0.08
        z1 = float(wheel_zs[0]) + 0.16
        st0 = _sample_station_at_z(raw_st, z0)
        ty = float(st0["y_belt"]) - 0.08
        for sx in (-1.0, 1.0):
            _add_strut_bm(trim_bm, (sx * (float(st0["w_mid"]) + 0.006), ty, z0), (sx * (float(st0["w_mid"]) + 0.006), ty, z1), 0.018, 0.024, bevel=0.003)
    if acc.get("pinstripe") and "Pinstripe" in mats:
        z0 = float(raw_st[1]["z"]) + 0.10
        z1 = float(raw_st[-2]["z"]) - 0.10
        for sx in (-1.0, 1.0):
            for zi in range(12):
                za = _lerp(z0, z1, zi / 12.0)
                zb = _lerp(z0, z1, (zi + 1) / 12.0)
                sa = _sample_station_at_z(raw_st, za)
                sb = _sample_station_at_z(raw_st, zb)
                _add_strut_bm(
                    pin_bm,
                    (sx * (float(sa["w_belt"]) + 0.008), float(sa["y_belt"]) - 0.048, za),
                    (sx * (float(sb["w_belt"]) + 0.008), float(sb["y_belt"]) - 0.048, zb),
                    0.010,
                    0.014,
                    bevel=0.001,
                )

    out: Dict[str, Any] = {"body_objs": [], "trim_objs": [], "chrome_objs": [], "extra_objs": []}
    if len(body_bm.faces):
        out["body_objs"].append(_finish_bmesh_object(body_bm, "Acc_Body", mats["Body_Paint"], sharp_angle_deg=38.0))
    else:
        body_bm.free()
    if len(trim_bm.faces):
        out["trim_objs"].append(_finish_bmesh_object(trim_bm, "Acc_Trim", mats["Trim_Matte"], sharp_angle_deg=38.0))
    else:
        trim_bm.free()
    if len(chrome_bm.faces):
        out["chrome_objs"].append(_finish_bmesh_object(chrome_bm, "Acc_Chrome", mats["Chrome_Trim"], sharp_angle_deg=42.0))
    else:
        chrome_bm.free()
    if len(tire_bm.faces):
        out["extra_objs"].append(_finish_bmesh_object(tire_bm, "Spare_Tire", mats["Tire_Rubber"], sharp_angle_deg=42.0))
    else:
        tire_bm.free()
    if len(rim_bm.faces):
        out["extra_objs"].append(_finish_bmesh_object(rim_bm, "Spare_Rim", mats["Rim_Metal"], sharp_angle_deg=42.0))
    else:
        rim_bm.free()
    if len(pin_bm.faces) and "Pinstripe" in mats:
        out["extra_objs"].append(_finish_bmesh_object(pin_bm, "Accent_Pinstripe", mats["Pinstripe"], sharp_angle_deg=42.0))
    else:
        pin_bm.free()
    return out


# =============================================================================
# 7. Finalize, Grounding, Triangle Audit, Preview Render & GLB Export
# =============================================================================

def _mesh_tri_count(obj: "bpy.types.Object") -> int:
    if obj.type != "MESH":
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def _scene_bounds_blender(objs: Sequence["bpy.types.Object"]) -> Tuple["Vector", "Vector"]:
    xs, ys, zs = [], [], []
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.type != "MESH":
            continue
        mw = o.matrix_world
        for corner in o.bound_box:
            wc = mw @ Vector(corner)
            xs.append(wc.x)
            ys.append(wc.y)
            zs.append(wc.z)
    if not xs:
        return Vector((0, 0, 0)), Vector((0, 0, 0))
    return Vector((min(xs), min(ys), min(zs))), Vector((max(xs), max(ys), max(zs)))


def render_preview_sheet(car_id: str, out_png: str, resolution: int = 960) -> Optional[str]:
    """Render a clean 2x2 studio preview sheet (3/4 front, side, 3/4 rear, top-front) to PNG."""
    scene = bpy.context.scene
    objs = [o for o in scene.objects if o.type == "MESH"]
    if not objs:
        return None
    bmin, bmax = _scene_bounds_blender(objs)
    center = (bmin + bmax) * 0.5
    size = bmax - bmin
    radius = max(size.x, size.y, size.z) * 0.65

    # Choose best available Blender 4.5 LTS render engine gracefully
    for eng in ("BLENDER_EEVEE_NEXT", "CYCLES", "BLENDER_WORKBENCH"):
        try:
            scene.render.engine = eng
            break
        except TypeError:
            continue
    if scene.render.engine == "CYCLES":
        scene.cycles.device = "CPU"
        scene.cycles.samples = 16
        scene.cycles.use_denoising = False

    # Clean studio sky background + 3-point lights + subtle ground disc
    world = bpy.data.worlds.new("PreviewWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.14, 0.16, 0.21, 1.0)
        bg.inputs["Strength"].default_value = 1.0

    # Key, fill, rim lights
    lights_cfg = [
        ("KeyLight", "AREA", (4.2, -5.0, 5.2), 260.0, (1.0, 0.94, 0.86)),
        ("FillLight", "AREA", (-4.8, -3.5, 3.2), 110.0, (0.76, 0.86, 1.0)),
        ("RimLight", "AREA", (1.2, 5.6, 3.8), 180.0, (1.0, 0.82, 0.68)),
    ]
    temp_objs = []
    for lname, ltype, loc, energy, col in lights_cfg:
        ld = bpy.data.lights.new(lname, type=ltype)
        ld.energy = energy
        ld.color = col
        if hasattr(ld, "size"):
            ld.size = 3.2
        lo = bpy.data.objects.new(lname, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        direction = center - lo.location
        lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        temp_objs.append(lo)

    # Studio floor plane
    fbm = bmesh.new()
    bmesh.ops.create_grid(fbm, x_segments=1, y_segments=1, size=14.0)
    fmesh = bpy.data.meshes.new("PreviewFloor")
    fbm.to_mesh(fmesh)
    fbm.free()
    fobj = bpy.data.objects.new("PreviewFloor", fmesh)
    fobj.location = (0.0, 0.0, -0.002)
    fobj.data.materials.append(_make_pbr_mat("PreviewFloorMat", (0.08, 0.09, 0.12), metallic=0.1, roughness=0.45))
    scene.collection.objects.link(fobj)
    temp_objs.append(fobj)

    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = 48.0
    cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    temp_objs.append(cam_obj)

    half = max(320, resolution // 2)
    scene.render.resolution_x = half
    scene.render.resolution_y = half
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    # Blender -Y is front!
    angles = [
        ("fl", Vector((radius * 1.9, -radius * 2.2, radius * 1.05))),
        ("side", Vector((radius * 2.75, 0.0, center.z + 0.18))),
        ("rr", Vector((-radius * 1.9, radius * 2.2, radius * 1.05))),
        ("front", Vector((0.0, -radius * 2.75, center.z + 0.35))),
    ]

    out_path = Path(out_png)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    quad_paths: List[Path] = []
    for tag, cam_pos in angles:
        cam_obj.location = cam_pos
        cam_obj.rotation_euler = (center - cam_pos).to_track_quat("-Z", "Y").to_euler()
        qp = out_path.parent / f"{car_id}_preview_{tag}.png"
        scene.render.filepath = str(qp)
        try:
            bpy.ops.render.render(write_still=True)
        except Exception:
            # Headless fallback when EEVEE Next lacks a GL context
            if scene.render.engine != "CYCLES":
                scene.render.engine = "CYCLES"
                scene.cycles.device = "CPU"
                scene.cycles.samples = 12
                scene.cycles.use_denoising = False
                bpy.ops.render.render(write_still=True)
            else:
                scene.render.engine = "BLENDER_WORKBENCH"
                bpy.ops.render.render(write_still=True)
        quad_paths.append(qp)

    # Composite 2x2 contact sheet using Blender Image pixels (zero external deps!)
    sheet = bpy.data.images.new(f"{car_id}_sheet", width=half * 2, height=half * 2, alpha=True)
    out_px = [0.0] * (half * 2 * half * 2 * 4)
    offsets = [(0, half), (half, half), (0, 0), (half, 0)]
    for qp, (ox, oy) in zip(quad_paths, offsets):
        qi = bpy.data.images.load(str(qp))
        q_px = list(qi.pixels)
        for y in range(half):
            src_s = y * half * 4
            dst_s = ((oy + y) * (half * 2) + ox) * 4
            out_px[dst_s : dst_s + half * 4] = q_px[src_s : src_s + half * 4]
        bpy.data.images.remove(qi)
        try:
            qp.unlink()
        except OSError:
            pass
    sheet.pixels.foreach_set(out_px)
    sheet.filepath_raw = str(out_path)
    sheet.file_format = "PNG"
    sheet.save()
    bpy.data.images.remove(sheet)

    # Remove temp studio objects before GLB export
    for t in temp_objs:
        bpy.data.objects.remove(t, do_unlink=True)
    return str(out_path)


def finalize_and_export(
    car_id: str,
    dims: Sequence[float],
    out_glb: str,
    preview_dir: Optional[str] = None,
) -> Dict[str, Any]:
    """Scale/ground/center car to exact `dims = [L, W, H]`, audit nodes/tris, and export `.glb`."""
    target_l, target_w, target_h = float(dims[0]), float(dims[1]), float(dims[2])
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not objs:
        raise RuntimeError(f"No mesh objects found to export for {car_id}")

    # Measure current bounds (Blender: X=width, Y=length(-Y fwd), Z=height)
    bmin, bmax = _scene_bounds_blender(objs)
    cur_w = max(1e-4, bmax.x - bmin.x)
    cur_l = max(1e-4, bmax.y - bmin.y)
    cur_h = max(1e-4, bmax.z - bmin.z)

    # Uniform scale to exact target length (preserves realistic chassis aspect ratio!)
    scale_f = target_l / cur_l
    cx = (bmin.x + bmax.x) * 0.5
    cy = (bmin.y + bmax.y) * 0.5
    gz = bmin.z  # lowest tire bottom sits strictly on Z=0.00!

    for o in objs:
        # Preserve wheel origins strictly at their axle centers while scaling/shifting globally
        o.location.x = (o.location.x - cx) * scale_f
        o.location.y = (o.location.y - cy) * scale_f
        o.location.z = (o.location.z - gz) * scale_f
        o.scale *= scale_f

    # Bake scale only on mesh vertices (do NOT bake location into wheel pivots!)
    for o in objs:
        _select_only(o)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    # Verify final bounds & triangle count
    bmin2, bmax2 = _scene_bounds_blender(objs)
    fin_w = bmax2.x - bmin2.x
    fin_l = bmax2.y - bmin2.y
    fin_h = bmax2.z - bmin2.z
    total_tris = sum(_mesh_tri_count(o) for o in objs)

    # Verify required nodes exist
    required = {
        "Body_Paint",
        "Glass_Windshield",
        "Glass_Rear",
        "Glass_Sides",
        "Wheel_FL",
        "Wheel_FR",
        "Wheel_RL",
        "Wheel_RR",
        "Headlights",
        "Taillights",
        "BrakeLights",
        "Plate_Front",
        "Plate_Rear",
    }
    present = {o.name for o in objs}
    missing = sorted(required - present)

    # Export preview contact sheet BEFORE exporting GLB (temp lights/cam get cleaned up)
    preview_path = None
    if preview_dir:
        preview_path = render_preview_sheet(car_id, str(Path(preview_dir) / f"{car_id}_sheet.png"))

    out_path = Path(out_glb)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)

    bpy.ops.export_scene.gltf(
        filepath=str(out_path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_extras=False,
        export_cameras=False,
        export_lights=False,
        use_selection=True,
    )

    stats = {
        "id": car_id,
        "out_glb": str(out_path),
        "bytes": out_path.stat().st_size if out_path.exists() else 0,
        "tris": total_tris,
        "target_dims_LWH": [round(target_l, 3), round(target_w, 3), round(target_h, 3)],
        "final_dims_LWH": [round(fin_l, 3), round(fin_w, 3), round(fin_h, 3)],
        "min_y_gltf": round(bmin2.z, 4),
        "missing_nodes": missing,
        "node_count": len(objs),
        "preview_png": preview_path,
    }
    print(
        f"[nfs_style_lib] {car_id}: {stats['bytes']:,} B | {total_tris:,} tris | "
        f"LWH={stats['final_dims_LWH']} (target {stats['target_dims_LWH']}) | "
        f"minY={stats['min_y_gltf']} | missing={missing}"
    )
    return stats


# =============================================================================
# 8. High-Level One-Call Car Builder Entrypoint
# =============================================================================

def build_car_from_spec(
    spec: Dict[str, Any],
    out_glb: Optional[str] = None,
    preview_dir: Optional[str] = None,
) -> Dict[str, Any]:
    """Build a complete stylized-realistic car from `spec` and export `.glb`.

    If `out_glb` is omitted, exports to `<repo_root>/assets/models/<id>.glb`.
    """
    if not _HAS_BPY:
        raise RuntimeError("build_car_from_spec must be executed inside Blender (`blender --background --python ...`).")

    reset_scene()
    car_id = str(spec["id"])
    dims = spec["dims"]
    mats = make_materials(spec)

    # 1) Lofted sculpted body + greenhouse + wheel wells
    body = build_sculpted_body(spec, mats)

    # 2) Front & rear fascias
    front = build_fascia_front(spec, mats)
    rear = build_fascia_rear(spec, mats)

    # 3) Era-accurate & Pakistani street accessories
    acc = build_accessories(spec, mats)

    # 4) Join grouped static materials into clean standardized node names
    body_parts = body["body_objs"] + front["body_objs"] + rear["body_objs"] + acc["body_objs"]
    _join_objects(body_parts, "Body_Paint", sharp_angle_deg=40.0)

    trim_parts = body["trim_objs"] + [front["trim"], rear["trim"]] + front["trim_objs"] + rear["trim_objs"] + acc["trim_objs"]
    _join_objects(trim_parts, "Trim_Matte", sharp_angle_deg=38.0)

    chrome_parts = [front["chrome"], rear["chrome"]] + front["chrome_objs"] + rear["chrome_objs"] + acc["chrome_objs"]
    _join_objects(chrome_parts, "Chrome_Trim", sharp_angle_deg=42.0)

    _join_objects([front["amber"], rear["amber"]], "Amber_Signals", sharp_angle_deg=42.0)

    # 5) Four wheels with strict axle-center origins + stationary red calipers
    wheel_r = float(spec.get("wheel_r", 0.27))
    wheel_w = float(spec.get("wheel_w", 0.16))
    track_h = float(spec.get("wheel_track_half", dims[1] * 0.44))
    wz_f = float(spec["wheel_z_front"])
    wz_r = float(spec["wheel_z_rear"])
    w_style = str(spec.get("wheel_style", "alloy"))

    cal_objs = []
    wheel_defs = (
        ("Wheel_FL", (track_h, wheel_r, wz_f)),
        ("Wheel_FR", (-track_h, wheel_r, wz_f)),
        ("Wheel_RL", (track_h, wheel_r, wz_r)),
        ("Wheel_RR", (-track_h, wheel_r, wz_r)),
    )
    for wname, wpos in wheel_defs:
        _, cal = build_wheel(wname, wpos, wheel_r, wheel_w, w_style, mats)
        cal_objs.append(cal)
    _join_objects(cal_objs, "Brakes_Static", sharp_angle_deg=40.0)

    # 6) Export GLB (+ optional preview sheet)
    if out_glb is None:
        repo_root = Path(__file__).resolve().parents[2]
        out_glb = str(repo_root / "assets" / "models" / f"{car_id}.glb")
    return finalize_and_export(car_id, dims, out_glb, preview_dir=preview_dir)


if __name__ == "__main__":
    print("nfs_style_lib.py — import this module from tools/blender/build_<car>.py scripts.")
