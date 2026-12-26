/* ============================================================================
 * Grand Trunk '97 — vendor/people-models.js
 * Hybrid real 3D character crowd loader & bone animator:
 *  - 2 real Pakistani traditional Shalwar Kameez GLBs (CC BY 4.0, @ALVIDGD):
 *      pk_man.glb    (off-white shalwar kameez, 3.5k tris, 224 KB)
 *      pk_baloch.glb (cream shalwar kameez + turban + shawl, 4.2k tris, 481 KB)
 *  - 5 rigged CC0 Quaternius humans (re-tinted to authentic South Asian skin &
 *    muted Pakistani clothing palettes, driven with smooth walk/arm bone cycles):
 *      q_man_casual, q_man_casual2, q_man_worker, q_woman_casual, q_woman_formal
 * Capped at 16 pooled real actors nearest the camera for silky 60 fps.
 * ============================================================================ */
(function () {
  'use strict';

  const BASE = './assets/models/people/';
  const MAX_ACTORS = 16;

  const DEFS = [
    { key: 'pk_man',         file: 'pk_man.glb',         kind: 'rigged', role: 'man',    height: 1.73, tint: false, weight: 3, armDrop: 0 },
    { key: 'pk_baloch',      file: 'pk_baloch.glb',      kind: 'rigged', role: 'man',    height: 1.76, tint: false, weight: 3, armDrop: 0 },
    { key: 'q_man_casual',   file: 'q_man_casual.glb',   kind: 'rigged', role: 'man',    height: 1.73, tint: true,  weight: 2, armDrop: 1.22 },
    { key: 'q_man_casual2',  file: 'q_man_casual2.glb',  kind: 'rigged', role: 'man',    height: 1.71, tint: true,  weight: 2, armDrop: 1.22 },
    { key: 'q_man_worker',   file: 'q_man_worker.glb',   kind: 'rigged', role: 'worker', height: 1.74, tint: true,  weight: 1, armDrop: 1.22 },
    { key: 'q_woman_casual', file: 'q_woman_casual.glb', kind: 'rigged', role: 'woman',  height: 1.63, tint: true,  weight: 2, armDrop: 1.22 },
    { key: 'q_woman_formal', file: 'q_woman_formal.glb', kind: 'rigged', role: 'woman',  height: 1.64, tint: true,  weight: 2, armDrop: 1.22 }
  ];

  const SKIN_HEXES = [0xc99672, 0xb8825d, 0xa36e4c, 0xd4a682, 0x8f5d3e];
  const OUTFIT_HEXES = [0xe8e0cf, 0xd3c4a8, 0x4b5c49, 0x3b4d63, 0x6e3230, 0x7a593f, 0x4f4e4a, 0x8f7e5e, 0x2f5a57];

  const TEMPLATES = new Map(); // key -> { def, scene }
  let loadingStarted = false;
  let readyCount = 0;

  // Pool of live scene actors: array of { key, group, bones, def, active, usedFrame }
  const POOL = [];
  let frameTag = 0;
  let parentScene = null;
  let poolGroup = null;

  function cloneSkinned(source) {
    const sourceLookup = new Map();
    const cloneLookup = new Map();
    const clone = source.clone();

    function parallelTraverse(a, b, cb) {
      cb(a, b);
      for (let i = 0; i < a.children.length; i++) {
        if (b.children[i]) parallelTraverse(a.children[i], b.children[i], cb);
      }
    }
    parallelTraverse(source, clone, (srcNode, clnNode) => {
      sourceLookup.set(clnNode, srcNode);
      cloneLookup.set(srcNode, clnNode);
    });
    clone.traverse(node => {
      if (!node.isSkinnedMesh) return;
      const srcMesh = sourceLookup.get(node);
      if (!srcMesh || !srcMesh.skeleton) return;
      const srcBones = srcMesh.skeleton.bones;
      const clnBones = srcBones.map(b => cloneLookup.get(b) || b);
      node.skeleton = srcMesh.skeleton.clone();
      node.skeleton.bones = clnBones;
      node.bind(node.skeleton, srcMesh.bindMatrix);
    });
    return clone;
  }

  function normalizeModel(raw, def) {
    const THREE = window.THREE;
    const wrap = new THREE.Group();
    wrap.add(raw);
    wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(raw);
    const sz = new THREE.Vector3();
    const ct = new THREE.Vector3();
    box.getSize(sz);
    box.getCenter(ct);
    const h = Math.max(0.05, sz.y);
    const sc = def.height / h;
    raw.scale.multiplyScalar(sc);
    wrap.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(raw);
    const c2 = new THREE.Vector3();
    b2.getCenter(c2);
    raw.position.x -= c2.x;
    raw.position.z -= c2.z;
    raw.position.y -= b2.min.y;
    wrap.traverse(ch => {
      if (!ch.isMesh) return;
      ch.castShadow = false;
      ch.receiveShadow = true;
      ch.frustumCulled = false; // animated skinned bounds can drift from bind box
    });
    return wrap;
  }

  function tintActor(group, def, seed) {
    const clonedMats = [];
    if (!def.tint) return clonedMats;
    const skin = SKIN_HEXES[Math.abs(seed * 3) % SKIN_HEXES.length];
    const clothA = OUTFIT_HEXES[Math.abs(seed * 7 + 1) % OUTFIT_HEXES.length];
    const clothB = OUTFIT_HEXES[Math.abs(seed * 5 + 3) % OUTFIT_HEXES.length];
    const matMap = new Map();
    group.traverse(ch => {
      if (!ch.isMesh || !ch.material) return;
      const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
      const next = mats.map(m => {
        if (!m || !m.color || !m.clone) return m;
        const mn = String(m.name || '').toLowerCase();
        if (matMap.has(m)) return matMap.get(m);
        const c = m.clone();
        if (mn.includes('skin')) c.color.setHex(skin);
        else if (/eye|eyebrow|hair|black|grey|brown/.test(mn)) { /* keep natural */ }
        else if (/purple|limegreen|red|red_dark|worker_yellow|white|lightbrown|gold/.test(mn)) {
          c.color.setHex(/white|lightbrown/.test(mn) ? clothB : clothA);
        }
        matMap.set(m, c);
        clonedMats.push(c);
        return c;
      });
      ch.material = Array.isArray(ch.material) ? next : next[0];
    });
    return clonedMats;
  }

  function disposeActor(actor) {
    if (!actor) return;
    if (actor.group && actor.group.parent) actor.group.parent.remove(actor.group);
    if (actor.clonedMats) {
      for (const m of actor.clonedMats) {
        try { if (m && m.dispose) m.dispose(); } catch (_) {}
      }
      actor.clonedMats.length = 0;
    }
  }

  function findBones(group) {
    const THREE = window.THREE;
    const bones = {};
    group.updateMatrixWorld(true);
    group.traverse(n => {
      if (!n.name) return;
      // Three.js GLTFLoader runs PropertyBinding.sanitizeNodeName(), stripping dots
      // so "UpperArm.L" becomes "UpperArmL" (match both forms to be safe).
      const nm = n.name.replace(/\./g, '');
      if (nm === 'UpperLegL') bones.legL = n;
      else if (nm === 'UpperLegR') bones.legR = n;
      else if (nm === 'LowerLegL') bones.shinL = n;
      else if (nm === 'LowerLegR') bones.shinR = n;
      else if (nm === 'UpperArmL') bones.armL = n;
      else if (nm === 'UpperArmR') bones.armR = n;
      else if (nm === 'LowerArmL') bones.foreL = n;
      else if (nm === 'LowerArmR') bones.foreR = n;
      else if (nm === 'Torso') bones.torso = n;
      else if (nm === 'Head') bones.head = n;
    });
    for (const k in bones) {
      const b = bones[k];
      b.userData._restQuat = b.quaternion.clone();
      const pw = new THREE.Quaternion();
      if (b.parent) b.parent.getWorldQuaternion(pw);
      b.userData._parentWorldRest = pw;
      b.userData._parentWorldRestInv = pw.clone().invert();
    }
    return bones;
  }

  // Reusable scratch math objects (zero GC per frame)
  let _AX = null, _AY = null, _AZ = null, _Q1 = null, _Q2 = null, _Q3 = null;
  function applyCharRot(bone, rx, ry, rz) {
    if (!bone || !bone.userData._restQuat) return;
    const THREE = window.THREE;
    if (!_AX) {
      _AX = new THREE.Vector3(1, 0, 0);
      _AY = new THREE.Vector3(0, 1, 0);
      _AZ = new THREE.Vector3(0, 0, 1);
      _Q1 = new THREE.Quaternion();
      _Q2 = new THREE.Quaternion();
      _Q3 = new THREE.Quaternion();
    }
    // Compose character-space delta quaternion: Z FIRST (drop T-pose arms to sides),
    // THEN X (swing limb forward/back), THEN Y (twist/turn).
    _Q1.set(0, 0, 0, 1);
    if (rz) { _Q2.setFromAxisAngle(_AZ, rz); _Q1.premultiply(_Q2); }
    if (rx) { _Q2.setFromAxisAngle(_AX, rx); _Q1.premultiply(_Q2); }
    if (ry) { _Q2.setFromAxisAngle(_AY, ry); _Q1.premultiply(_Q2); }
    // Convert char-space delta into parent-local delta: inv(pw) * Q1 * pw * localRest
    _Q3.copy(bone.userData._parentWorldRestInv).multiply(_Q1).multiply(bone.userData._parentWorldRest).multiply(bone.userData._restQuat);
    bone.quaternion.copy(_Q3);
  }

  function ensureLoading() {
    if (loadingStarted || !window.THREE || !window.THREE.GLTFLoader) return;
    loadingStarted = true;
    const loader = new window.THREE.GLTFLoader();
    for (const def of DEFS) {
      loader.load(
        BASE + def.file + '?v=29',
        gltf => {
          const norm = normalizeModel(gltf.scene, def);
          TEMPLATES.set(def.key, { def, scene: norm });
          readyCount++;
        },
        undefined,
        err => console.warn('[NFSPeopleModels] failed:', def.file, err)
      );
    }
  }

  function ensurePool(scene) {
    if (!scene || !window.THREE) return null;
    if (parentScene !== scene) {
      if (poolGroup && poolGroup.parent) poolGroup.parent.remove(poolGroup);
      poolGroup = new window.THREE.Group();
      poolGroup.name = 'RealPeoplePool';
      scene.add(poolGroup);
      parentScene = scene;
      POOL.length = 0;
    }
    return poolGroup;
  }

  function pickDef(person, seed, cityId) {
    if (!readyCount) return null;
    const wantWoman = !!person.female;
    const candidates = [];
    for (const { def } of TEMPLATES.values()) {
      if (wantWoman && def.role !== 'woman') continue;
      if (!wantWoman && def.role === 'woman') continue;
      let w = def.weight;
      // Favor authentic Baloch turban model in Quetta & Peshawar, Pakistani shalwar kameez everywhere!
      if (def.key === 'pk_baloch' && (cityId === 'quetta' || cityId === 'peshawar')) w += 4;
      if (def.key === 'pk_man') w += (cityId === 'murree' || cityId === 'lahore' ? 4 : 2);
      for (let i = 0; i < w; i++) candidates.push(def);
    }
    if (!candidates.length) {
      for (const { def } of TEMPLATES.values()) candidates.push(def);
    }
    return candidates[Math.abs(seed) % candidates.length] || null;
  }

  function acquireActor(def, seed) {
    // Reuse idle actor with matching model key first
    let idleIdx = -1;
    for (let i = 0; i < POOL.length; i++) {
      const a = POOL[i];
      if (a.usedFrame !== frameTag) {
        if (a.key === def.key) {
          a.usedFrame = frameTag;
          return a;
        }
        if (idleIdx === -1) idleIdx = i;
      }
    }
    const tpl = TEMPLATES.get(def.key);
    if (!tpl) return null;
    if (POOL.length < MAX_ACTORS) {
      const cloned = def.kind === 'rigged' ? cloneSkinned(tpl.scene) : tpl.scene.clone(true);
      const clonedMats = tintActor(cloned, def, seed);
      const bones = def.kind === 'rigged' ? findBones(cloned) : null;
      poolGroup.add(cloned);
      const actor = { key: def.key, group: cloned, bones, def, clonedMats, usedFrame: frameTag };
      POOL.push(actor);
      return actor;
    }
    // Pool full: recycle an idle slot with a different model so slots never deadlock
    if (idleIdx !== -1) {
      disposeActor(POOL[idleIdx]);
      const cloned = def.kind === 'rigged' ? cloneSkinned(tpl.scene) : tpl.scene.clone(true);
      const clonedMats = tintActor(cloned, def, seed);
      const bones = def.kind === 'rigged' ? findBones(cloned) : null;
      poolGroup.add(cloned);
      const actor = { key: def.key, group: cloned, bones, def, clonedMats, usedFrame: frameTag };
      POOL[idleIdx] = actor;
      return actor;
    }
    return null;
  }

  function beginFrame(scene) {
    ensureLoading();
    ensurePool(scene);
    frameTag++;
  }

  function place(person, x, y, z, yaw, gaitPhase, walkAmp, idlePhase, seed, cityId) {
    if (!poolGroup || !readyCount || person.seated) return false;
    const def = pickDef(person, seed, cityId);
    if (!def) return false;
    const actor = acquireActor(def, seed);
    if (!actor) return false;
    const g = actor.group;
    g.visible = true;
    const amp = Math.max(0, Math.min(1, Number(walkAmp) || 0));
    const s = Math.sin(gaitPhase) * amp;
    const c = Math.cos(gaitPhase) * amp;
    const breath = Math.sin(idlePhase * 0.65) * 0.025 * (1 - amp * 0.6);
    // Inverted-pendulum walk bob: highest at passing (cos=±1), lowest at full split (sin=±1)
    const bob = amp > 0.02 ? Math.abs(Math.cos(gaitPhase)) * 0.026 * amp : Math.sin(idlePhase * 0.6) * 0.005;
    const sway = Math.sin(gaitPhase) * 0.012 * amp;
    g.position.set(x, y + bob, z);
    g.rotation.set(0, yaw, sway);
    const hs = (person.height || def.height) / def.height;
    g.scale.setScalar(Math.max(0.68, Math.min(1.12, hs)));

    // Animate ALL 7 real skeletons in character-space axes (+X left, +Y up, +Z front).
    // Speed-matched gait: both phase rate AND swing amplitude taper smoothly with ground speed.
    // Negative rx swings a downward limb forward (+Z); positive rx bends knees backward (-Z).
    const b = actor.bones;
    if (b) {
      const drop = def.armDrop || 0;

      // Legs + anatomically correct swing-phase knee bend (knee bends when passing forward!)
      applyCharRot(b.legL, -s * 0.44, 0, 0);
      applyCharRot(b.legR,  s * 0.44, 0, 0);
      applyCharRot(b.shinL, Math.max(0,  c) * 0.44 + Math.max(0, -s) * 0.12, 0, 0);
      applyCharRot(b.shinR, Math.max(0, -c) * 0.44 + Math.max(0,  s) * 0.12, 0, 0);

      // Left arm (+X): drop from T-pose (-drop around Z) + natural contralateral swing
      applyCharRot(b.armL, s * 0.34 + breath, 0, -drop);
      if (b.foreL) applyCharRot(b.foreL, -0.08 * (1 - amp) - (0.14 + Math.max(0, -s) * 0.28) * amp, 0, 0);

      // Right arm (-X): drop from T-pose (+drop around Z), or raise cleanly forward to hold umbrella
      if (person.umbrella) {
        applyCharRot(b.armR, -0.95, 0, drop * 0.92);
        if (b.foreR) applyCharRot(b.foreR, -0.55, 0, drop * 0.25);
      } else {
        applyCharRot(b.armR, -s * 0.34 - breath, 0, drop);
        if (b.foreR) applyCharRot(b.foreR, -0.08 * (1 - amp) - (0.14 + Math.max(0, s) * 0.28) * amp, 0, 0);
      }

      // Subtle forward lean + counter-twist scaled by walk speed; gentle head scan when idle
      applyCharRot(b.torso, 0.038 * amp + breath * 0.28, s * 0.085, 0);
      applyCharRot(b.head, 0, -s * 0.055 + Math.sin(idlePhase * 0.45) * 0.14 * (1 - amp * 0.8), 0);
    }
    return true;
  }

  function endFrame() {
    for (const a of POOL) {
      if (a.usedFrame !== frameTag) a.group.visible = false;
    }
  }

  function dispose() {
    for (let i = 0; i < POOL.length; i++) disposeActor(POOL[i]);
    if (poolGroup && poolGroup.parent) poolGroup.parent.remove(poolGroup);
    poolGroup = null;
    parentScene = null;
    POOL.length = 0;
  }

  window.NFSPeopleModels = {
    beginFrame,
    place,
    endFrame,
    dispose,
    readyCount: () => readyCount,
    totalModels: DEFS.length
  };
})();
