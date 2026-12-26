"""Auto-rig Pakistani traditional pedestrian GLBs (pk_man.glb & pk_baloch.glb)
with a clean 13-bone humanoid armature matching the bone names expected by
vendor/people-models.js, smooth anatomical vertex weights, and natural relaxed
arms (lowered from Sketchfab's stiff A-pose and baked into rest pose).

Run:
  blender --background --python tools/blender/rig_people.py
"""
import math
import os
import bpy
from mathutils import Matrix, Vector

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(REPO_ROOT, "assets", "models", "people")
SCRATCH = r"C:\Users\all\.gemini\antigravity\brain\db435df6-6088-43f0-804d-b795b9155e0a\scratch"

DOWNLOAD_DIR = r"C:\Users\all\.gemini\antigravity\brain\db435df6-6088-43f0-804d-b795b9155e0a\browser_sandbox\downloads"

# Exact anatomical landmarks in normalized Z-up meters (minZ = 0, facing -Y in Blender -> +Z in glTF).
# Note: facing -Y means character's anatomical LEFT is +X and RIGHT is -X.
JOBS = [
    {
        "src": os.path.join(DOWNLOAD_DIR, "low-poly_pakistani_man.glb"),
        "fallback": os.path.join(OUT_DIR, "pk_man.glb"),
        "dst": "pk_man.glb",
        "max_tris": 3600,
        "target_h": 1.73,
        "arm_relax_deg": 32.0,
        "elbow_bend_deg": 10.0,
        "joints": {
            "hips":      (0.0,    0.00, 0.85),
            "waist":     (0.0,    0.00, 0.94),
            "neck":      (0.0,    0.01, 1.44),
            "crown":     (0.0,    0.01, 1.73),
            "sh_l":      (0.19,   0.02, 1.36),
            "el_l":      (0.36,   0.03, 1.13),
            "ha_l":      (0.55,  -0.02, 0.87),
            "hip_l":     (0.11,   0.00, 0.82),
            "knee_l":    (0.11,   0.01, 0.45),
            "ankle_l":   (0.125,  0.04, 0.09),
            "toe_l":     (0.125, -0.14, 0.02),
        },
        "arm_start_x": 0.165,
        "arm_min_z": 0.72,
    },
    {
        "src": os.path.join(DOWNLOAD_DIR, "baloch_men_with_turban_realistic_model.glb"),
        "fallback": os.path.join(OUT_DIR, "pk_baloch.glb"),
        "dst": "pk_baloch.glb",
        "max_tris": 4200,
        "target_h": 1.76,
        "arm_relax_deg": 30.0,
        "elbow_bend_deg": 10.0,
        "joints": {
            "hips":      (0.0,    0.00, 0.86),
            "waist":     (0.0,    0.00, 0.95),
            "neck":      (0.0,    0.01, 1.45),
            "crown":     (0.0,    0.01, 1.76),
            "sh_l":      (0.21,   0.02, 1.37),
            "el_l":      (0.37,   0.02, 1.12),
            "ha_l":      (0.53,  -0.05, 0.85),
            "hip_l":     (0.14,   0.00, 0.82),
            "knee_l":    (0.135,  0.015, 0.46),
            "ankle_l":   (0.19,   0.02, 0.09),
            "toe_l":     (0.19,  -0.15, 0.02),
        },
        "arm_start_x": 0.185,
        "arm_min_z": 0.74,
    },
]


def smoothstep(edge0, edge1, x):
    if edge1 == edge0:
        return 1.0 if x >= edge1 else 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def seg_dist(p, a, b):
    ab = b - a
    denom = ab.dot(ab)
    if denom < 1e-9:
        return (p - a).length, 0.0
    t = max(0.0, min(1.0, (p - a).dot(ab) / denom))
    proj = a + ab * t
    return (p - proj).length, t


def mirror_x(t):
    return (-t[0], t[1], t[2])


def normalize_and_bake(src_path, target_h, max_tris):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src_path)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    if not meshes:
        raise RuntimeError(f"No meshes in {src_path}")

    # Downscale oversized embedded textures cleanly to max 512px
    for img in bpy.data.images:
        if img.size[0] > 512 or img.size[1] > 512:
            img.scale(min(512, img.size[0]), min(512, img.size[1]))
            try:
                img.pack()
            except Exception:
                pass

    # Join all meshes into one clean mesh & clear parenting/transforms
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    mesh = bpy.context.view_layer.objects.active
    mesh.name = "CharacterMesh"
    # Bake world matrix directly into vertices & detach any empty parents
    mw = mesh.matrix_world.copy()
    mesh.parent = None
    mesh.matrix_world = Matrix.Identity(4)
    for v in mesh.data.vertices:
        v.co = mw @ v.co

    # Delete leftover empties
    for o in list(bpy.data.objects):
        if o != mesh:
            bpy.data.objects.remove(o, do_unlink=True)

    # Decimate if needed (preserves UVs & textures)
    mesh.data.calc_loop_triangles()
    orig_tris = len(mesh.data.loop_triangles)
    if orig_tris > max_tris:
        mod = mesh.modifiers.new("Dec", "DECIMATE")
        mod.ratio = max(0.25, max_tris / orig_tris)
        bpy.context.view_layer.objects.active = mesh
        bpy.ops.object.modifier_apply(modifier=mod.name)

    # Normalize height & center X/Y with soles grounded exactly at Z = 0
    xs = [v.co.x for v in mesh.data.vertices]
    ys = [v.co.y for v in mesh.data.vertices]
    zs = [v.co.z for v in mesh.data.vertices]
    minz, maxz = min(zs), max(zs)
    cx = (min(xs) + max(xs)) * 0.5
    cy = (min(ys) + max(ys)) * 0.5
    sc = target_h / max(0.01, maxz - minz)
    for v in mesh.data.vertices:
        v.co.x = (v.co.x - cx) * sc
        v.co.y = (v.co.y - cy) * sc
        v.co.z = (v.co.z - minz) * sc
    mesh.data.update()
    mesh.data.calc_loop_triangles()
    return mesh, orig_tris, len(mesh.data.loop_triangles)


def build_armature(name, j, relax_mode=False):
    arm_data = bpy.data.armatures.new(name + "_Data")
    arm = bpy.data.objects.new(name, arm_data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")

    eb = arm_data.edit_bones

    def add_bone(bname, head, tail, parent=None, connect=False, roll_vec=None):
        b = eb.new(bname)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent is not None:
            b.parent = eb[parent]
            b.use_connect = connect
        if roll_vec is not None:
            b.align_roll(Vector(roll_vec))
        return b

    front = (0.0, -1.0, 0.0)
    add_bone("Hips", j["hips"], j["waist"], None, False, front)
    add_bone("Torso", j["waist"], j["neck"], "Hips", True, front)
    add_bone("Head", j["neck"], j["crown"], "Torso", True, front)

    for suffix, flip in (("L", False), ("R", True)):
        sh = mirror_x(j["sh_l"]) if flip else j["sh_l"]
        el = mirror_x(j["el_l"]) if flip else j["el_l"]
        ha = mirror_x(j["ha_l"]) if flip else j["ha_l"]
        hp = mirror_x(j["hip_l"]) if flip else j["hip_l"]
        kn = mirror_x(j["knee_l"]) if flip else j["knee_l"]
        ak = mirror_x(j["ankle_l"]) if flip else j["ankle_l"]
        to = mirror_x(j["toe_l"]) if flip else j["toe_l"]

        add_bone(f"UpperArm.{suffix}", sh, el, "Torso", False, front)
        add_bone(f"LowerArm.{suffix}", el, ha, f"UpperArm.{suffix}", True, front)
        add_bone(f"UpperLeg.{suffix}", hp, kn, "Hips", False, front)
        add_bone(f"LowerLeg.{suffix}", kn, ak, f"UpperLeg.{suffix}", True, front)
        add_bone(f"Foot.{suffix}", ak, to, f"LowerLeg.{suffix}", True, (0.0, 0.0, 1.0))

    bpy.ops.object.mode_set(mode="OBJECT")
    return arm


def assign_anatomical_weights(mesh, arm, job):
    j = job["joints"]
    sh_l, el_l, ha_l = Vector(j["sh_l"]), Vector(j["el_l"]), Vector(j["ha_l"])
    sh_r, el_r, ha_r = Vector(mirror_x(j["sh_l"])), Vector(mirror_x(j["el_l"])), Vector(mirror_x(j["ha_l"]))
    arm_start_x = job["arm_start_x"]
    arm_min_z = job["arm_min_z"]
    neck_z = j["neck"][2]
    hip_z = j["hips"][2]
    waist_z = j["waist"][2]
    knee_z = j["knee_l"][2]
    ankle_z = j["ankle_l"][2]

    bone_names = [b.name for b in arm.data.bones]
    vgroups = {bn: mesh.vertex_groups.new(name=bn) for bn in bone_names}

    for v in mesh.data.vertices:
        p = v.co
        ax = abs(p.x)
        w = {}

        # 1) Determine how much this vertex belongs to an arm vs body/legs
        arm_w = 0.0
        is_left = p.x >= 0.0
        if p.z >= arm_min_z and p.z <= sh_l.z + 0.14 and ax >= arm_start_x * 0.78:
            sh = sh_l if is_left else sh_r
            el = el_l if is_left else el_r
            ha = ha_l if is_left else ha_r
            d_u, t_u = seg_dist(p, sh, el)
            d_l, t_l = seg_dist(p, el, ha)
            d_arm = min(d_u, d_l)
            # Outside shoulder X: definitely arm; near armpit: blend by distance to arm vs vertical height
            x_ramp = smoothstep(arm_start_x * 0.80, arm_start_x + 0.075, ax)
            dist_ramp = 1.0 - smoothstep(0.085, 0.155, d_arm)
            if p.z < 1.08 and ax > 0.28:
                # Forearm/hand hangs clear of hips — force 100% arm!
                arm_w = 1.0
            elif ax > sh_l.x + 0.085:
                arm_w = 1.0
            else:
                arm_w = max(x_ramp * dist_ramp, smoothstep(arm_start_x + 0.04, arm_start_x + 0.11, ax))

            # Protect head/turban
            if p.z > neck_z + 0.01:
                arm_w *= 1.0 - smoothstep(neck_z, neck_z + 0.05, p.z)

            if arm_w > 0.001:
                # Blend upper arm vs forearm smoothly around elbow
                elbow_t = smoothstep(el.z + 0.07, el.z - 0.07, p.z) if abs(el.z - sh.z) > 0.1 else 0.5
                # Even better: blend by distance along shoulder -> elbow -> hand
                u_len = (el - sh).length
                proj_u = (p - sh).dot((el - sh).normalized())
                bend = smoothstep(u_len - 0.06, u_len + 0.06, proj_u)
                # Ensure outer forearm/hand goes 100% to LowerArm
                if d_l + 0.025 < d_u and ax > el.x - 0.02:
                    bend = max(bend, smoothstep(el.x - 0.04, el.x + 0.05, ax))
                suf = "L" if is_left else "R"
                w[f"UpperArm.{suf}"] = arm_w * (1.0 - bend)
                w[f"LowerArm.{suf}"] = arm_w * bend

        body_w = 1.0 - arm_w
        if body_w > 0.001:
            # 2) Head + neck (includes turban on pk_baloch)
            head_f = smoothstep(neck_z - 0.06, neck_z + 0.03, p.z)
            # 3) Torso (waist/hips up to neck)
            torso_f = (1.0 - head_f) * smoothstep(hip_z - 0.12, waist_z + 0.10, p.z)
            # 4) Lower body (hips + legs + feet)
            lower_f = max(0.0, 1.0 - head_f - torso_f)

            if head_f > 0.001:
                w["Head"] = w.get("Head", 0.0) + body_w * head_f
            if torso_f > 0.001:
                w["Torso"] = w.get("Torso", 0.0) + body_w * torso_f

            if lower_f > 0.001:
                # Blend kameez skirt cleanly near hip height so legs step smoothly without spiky stretching
                hip_core = smoothstep(hip_z - 0.18, hip_z + 0.06, p.z)
                leg_part = lower_f * (1.0 - hip_core)
                if lower_f * hip_core > 0.001:
                    w["Hips"] = w.get("Hips", 0.0) + body_w * lower_f * hip_core
                if leg_part > 0.001:
                    # Smooth L/R split across x=0 so shalwar drapes nicely between legs
                    lr_blend = smoothstep(-0.045, 0.045, p.x)
                    foot_f = smoothstep(ankle_z + 0.035, ankle_z - 0.035, p.z)
                    shin_f = (1.0 - foot_f) * smoothstep(knee_z + 0.065, knee_z - 0.065, p.z)
                    thigh_f = max(0.0, 1.0 - foot_f - shin_f)
                    for suf, sf in (("L", lr_blend), ("R", 1.0 - lr_blend)):
                        if sf < 0.001:
                            continue
                        if thigh_f > 0.001:
                            w[f"UpperLeg.{suf}"] = w.get(f"UpperLeg.{suf}", 0.0) + body_w * leg_part * sf * thigh_f
                        if shin_f > 0.001:
                            w[f"LowerLeg.{suf}"] = w.get(f"LowerLeg.{suf}", 0.0) + body_w * leg_part * sf * shin_f
                        if foot_f > 0.001:
                            w[f"Foot.{suf}"] = w.get(f"Foot.{suf}", 0.0) + body_w * leg_part * sf * foot_f

        # Normalize strictly to sum=1.0, keep top 4 influences (glTF standard!)
        items = sorted([(k, val) for k, val in w.items() if val > 0.001], key=lambda x: -x[1])[:4]
        if not items:
            items = [("Torso", 1.0)]
        total = sum(val for _, val in items)
        for k, val in items:
            vgroups[k].add([v.index], val / total, "REPLACE")

    # Parent mesh to armature with Armature modifier
    mesh.parent = arm
    mod = mesh.modifiers.new("Armature", "ARMATURE")
    mod.object = arm


def bake_relaxed_arms(mesh, arm, job):
    """Lower A-pose arms naturally toward the sides and bake into mesh + rest pose
    so exported GLBs look relaxed in ANY viewer AND animate cleanly around X/Z."""
    arm_rad = math.radians(job["arm_relax_deg"])
    el_rad = math.radians(job["elbow_bend_deg"])

    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    pb = arm.pose.bones
    # World axis Y is back-to-front; rotating around world -Y lowers +X (L) arm toward body!
    # We'll apply world-space delta rotation directly on pose bone matrices for exact control.
    def rotate_world_axis(bone, axis, angle):
        mat = Matrix.Rotation(angle, 4, axis)
        # pivot around bone head in armature space
        h = bone.head.copy()
        bone.matrix = Matrix.Translation(h) @ mat @ Matrix.Translation(-h) @ bone.matrix
        bpy.context.view_layer.update()

    # Rotate L (+X) down: around +Y axis by +arm_rad? Check right-hand rule:
    # (+1,0,0) rotated around (0,+1,0) by +theta goes toward (cos, 0, -sin) -> DOWN (-Z)!
    rotate_world_axis(pb["UpperArm.L"], Vector((0, 1, 0)), +arm_rad)
    # Rotate R (-X) down: around (0,+1,0) by -arm_rad -> (-cos, 0, -sin) -> DOWN (-Z)!
    rotate_world_axis(pb["UpperArm.R"], Vector((0, 1, 0)), -arm_rad)
    # Subtle natural forward elbow bend (around +X swings -Z forward toward -Y)
    rotate_world_axis(pb["LowerArm.L"], Vector((1, 0, 0)), -el_rad)
    rotate_world_axis(pb["LowerArm.R"], Vector((1, 0, 0)), -el_rad)

    bpy.ops.object.mode_set(mode="OBJECT")

    # Bake current pose straight into the mesh geometry
    bpy.context.view_layer.objects.active = mesh
    bpy.ops.object.modifier_apply(modifier="Armature")

    # Capture new relaxed joint positions from posed bones, then rebuild clean rest armature
    # Wait: even easier — apply pose as rest pose directly on armature!
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="POSE")
    bpy.ops.pose.armature_apply(selected=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Re-add Armature modifier referencing the updated rest-pose armature
    mod = mesh.modifiers.new("Armature", "ARMATURE")
    mod.object = arm

    # Re-ground minZ = 0 just in case relaxed fingers/etc. shifted bounds (unlikely)
    zs = [v.co.z for v in mesh.data.vertices]
    dz = -min(zs)
    if abs(dz) > 1e-4:
        for v in mesh.data.vertices:
            v.co.z += dz
        mesh.data.update()
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode="EDIT")
        for b in arm.data.edit_bones:
            b.head.z += dz
            b.tail.z += dz
        bpy.ops.object.mode_set(mode="OBJECT")


def render_verification(mesh, arm, dst_name, out_png):
    """Render side-by-side contact sheet: relaxed rest pose (left) vs walk mid-stride (right)."""
    os.makedirs(os.path.dirname(out_png), exist_ok=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = 16
    scene.render.resolution_x = 960
    scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.world = bpy.data.worlds.new("W")
    scene.world.use_nodes = False
    scene.world.color = (0.18, 0.21, 0.26)

    # Light
    ld = bpy.data.lights.new("Sun", "SUN")
    ld.energy = 3.0
    lo = bpy.data.objects.new("Sun", ld)
    lo.rotation_euler = (math.radians(55), 0, math.radians(-30))
    bpy.context.collection.objects.link(lo)

    ld2 = bpy.data.lights.new("Fill", "SUN")
    ld2.energy = 1.2
    lo2 = bpy.data.objects.new("Fill", ld2)
    lo2.rotation_euler = (math.radians(70), 0, math.radians(150))
    bpy.context.collection.objects.link(lo2)

    # Duplicate character into mid-stride walk pose shifted +X
    arm2 = arm.copy()
    arm2.data = arm.data.copy()
    arm2.location.x = 1.05
    bpy.context.collection.objects.link(arm2)

    mesh2 = mesh.copy()
    mesh2.data = mesh.data.copy()
    mesh2.parent = arm2
    for m in mesh2.modifiers:
        if m.type == "ARMATURE":
            m.object = arm2
    bpy.context.collection.objects.link(mesh2)

    # Pose duplicate in clear walk stride (front-3/4 view)
    bpy.context.view_layer.objects.active = arm2
    bpy.ops.object.mode_set(mode="POSE")
    pb = arm2.pose.bones
    def rot_w(b, axis, ang):
        h = b.head.copy()
        b.matrix = Matrix.Translation(h) @ Matrix.Rotation(ang, 4, axis) @ Matrix.Translation(-h) @ b.matrix
        bpy.context.view_layer.update()
    rot_w(pb["UpperLeg.L"], Vector((1, 0, 0)), -0.45)   # L leg forward
    rot_w(pb["LowerLeg.L"], Vector((1, 0, 0)),  0.22)
    rot_w(pb["UpperLeg.R"], Vector((1, 0, 0)),  0.42)   # R leg back
    rot_w(pb["LowerLeg.R"], Vector((1, 0, 0)),  0.35)
    rot_w(pb["UpperArm.L"], Vector((1, 0, 0)),  0.40)   # L arm back
    rot_w(pb["UpperArm.R"], Vector((1, 0, 0)), -0.48)   # R arm forward
    rot_w(pb["LowerArm.R"], Vector((1, 0, 0)), -0.35)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Ground plane
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0.52, 0, 0))
    floor = bpy.context.active_object
    fm = bpy.data.materials.new("Floor")
    fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.30, 0.32, 0.35, 1.0)
    floor.data.materials.append(fm)

    # Camera looking at both rest (x=0) and walk-stride (x=1.05) from front-3/4
    cd = bpy.data.cameras.new("Cam")
    cd.lens = 45
    co = bpy.data.objects.new("Cam", cd)
    co.location = (1.55, -3.9, 1.15)
    target = Vector((0.52, 0.0, 0.88))
    co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(co)
    scene.camera = co
    scene.render.filepath = out_png
    bpy.ops.render.render(write_still=True)

    # Clean up preview objects before export
    for obj in (arm2, mesh2, floor, co, lo, lo2):
        bpy.data.objects.remove(obj, do_unlink=True)


def run_job(job):
    src = job["src"] if os.path.exists(job["src"]) else job["fallback"]
    dst = os.path.join(OUT_DIR, job["dst"])
    print(f"\n=== RIGGING {job['dst']} from {os.path.basename(src)} ===")
    mesh, orig_tris, final_tris = normalize_and_bake(src, job["target_h"], job["max_tris"])
    arm = build_armature(job["dst"].replace(".glb", "") + "_Rig", job["joints"])
    assign_anatomical_weights(mesh, arm, job)
    bake_relaxed_arms(mesh, arm, job)

    # Render rest vs walk-stride verification sheet
    preview_png = os.path.join(SCRATCH, f"rig_check_{job['dst'].replace('.glb', '')}.png")
    render_verification(mesh, arm, job["dst"], preview_png)
    print(f"PREVIEW: {preview_png}")

    # Export strictly mesh + armature to glTF GLB
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    mesh.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(
        filepath=dst,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_skins=True,
        export_all_influences=False,
        export_image_format="JPEG",
        export_jpeg_quality=78,
    )
    print(f"RIGGED {job['dst']}: {orig_tris}t -> {final_tris}t | {os.path.getsize(dst)/1024:.1f} KB")


for job in JOBS:
    run_job(job)
