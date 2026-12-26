/* ============================================================================
 * Grand Trunk '97 — vendor/env-models.js
 * Lazy per-city Blender 4.5.10 LTS hero landmark, building & prop GLB loader.
 * Zero per-frame allocations; caches shared geometries & materials cleanly;
 * falls back gracefully to procedural Three.js models if a GLB isn't loaded yet.
 * ============================================================================ */
(function () {
  'use strict';

  const BASE = './assets/models/env/';
  const CACHE = new Map();       // key -> THREE.Group (centered, grounded at y=0)
  const LOADING = new Map();     // key -> Promise
  const STAGE_VERSION = new Map(); // stageId -> int (incremented when a GLB resolves)

  const STAGE_FILES = {
    karachi: [
      ['karachi_teen_talwar', 'karachi_teen_talwar.glb'],
      ['karachi_clifton_apt', 'karachi_clifton_apt.glb'],
      ['karachi_saddar_arcade', 'karachi_saddar_arcade.glb'],
      ['karachi_lamp', 'karachi_lamp.glb'],
      ['tree_palm', 'tree_palm.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    lahore: [
      ['lahore_minar', 'lahore_minar.glb'],
      ['lahore_badshahi', 'lahore_badshahi.glb'],
      ['lahore_mall_brick', 'lahore_mall_brick.glb'],
      ['tree_neem', 'tree_neem.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    islamabad: [
      ['islamabad_faisal', 'islamabad_faisal.glb'],
      ['islamabad_blue_area', 'islamabad_blue_area.glb'],
      ['tree_neem', 'tree_neem.glb'],
      ['tree_pine', 'tree_pine.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    peshawar: [
      ['peshawar_bab_khyber', 'peshawar_bab_khyber.glb'],
      ['peshawar_jharoka', 'peshawar_jharoka.glb'],
      ['tree_olive', 'tree_olive.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    quetta: [
      ['quetta_fort', 'quetta_fort.glb'],
      ['quetta_compound', 'quetta_compound.glb'],
      ['tree_olive', 'tree_olive.glb'],
      ['tree_palm', 'tree_palm.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    murree: [
      ['murree_gpo', 'murree_gpo.glb'],
      ['murree_cottage', 'murree_cottage.glb'],
      ['tree_pine', 'tree_pine.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ]
  };

  // Landmark ID -> { key, scale }
  const LANDMARK_MAP = {
    karachi:   { teentalwar: { key: 'karachi_teen_talwar', scale: 1.05 } },
    lahore:    { minar: { key: 'lahore_minar', scale: 1.15 }, badshahi: { key: 'lahore_badshahi', scale: 1.25 } },
    islamabad: { faisal: { key: 'islamabad_faisal', scale: 1.22 } },
    peshawar:  { babkhyber: { key: 'peshawar_bab_khyber', scale: 1.15 } },
    quetta:    { fort: { key: 'quetta_fort', scale: 1.15 } },
    murree:    { murree: { key: 'murree_gpo', scale: 1.25 } }
  };

  // Shared organic alpha-cutout foliage replacements (replaces primitive Cone/Icosahedron blobs)
  const FOLIAGE_MAP = {
    palm:           { key: 'tree_palm',     scale: 1.05, cluster: false },
    palmcluster:    { key: 'tree_palm',     scale: 1.00, cluster: true },
    neem:           { key: 'tree_neem',     scale: 1.08, cluster: false },
    jacaranda:      { key: 'tree_neem',     scale: 1.02, cluster: false },
    cypress:        { key: 'tree_neem',     scale: 0.96, cluster: false },
    acacia:         { key: 'tree_olive',    scale: 1.06, cluster: false },
    orchardtree:    { key: 'tree_olive',    scale: 1.12, cluster: false },
    pine:           { key: 'tree_pine',     scale: 1.05, cluster: false },
    tallcedar:      { key: 'tree_pine',     scale: 1.28, cluster: false },
    pinecluster:    { key: 'tree_pine',     scale: 1.02, cluster: true },
    foliagecluster: { key: 'bush_cluster',  scale: 1.18, cluster: true }
  };

  // Building / streetlamp prop mappings
  const PROP_MAP = {
    karachi:   { tower: 'karachi_clifton_apt', arcade: 'karachi_saddar_arcade', beachhut: null },
    lahore:    { brickfacade: 'lahore_mall_brick', jharokahouse: 'lahore_mall_brick' },
    islamabad: { officeblock: 'islamabad_blue_area', marketarcade: 'islamabad_blue_area' },
    peshawar:  { timberbalcony: 'peshawar_jharoka', mudhouse: 'peshawar_jharoka' },
    quetta:    { mudcompound: 'quetta_compound' },
    murree:    { cottage: 'murree_cottage' }
  };

  const BACKDROP_MAP = {
    karachi:   ['karachi_clifton_apt', 'karachi_saddar_arcade'],
    lahore:    ['lahore_mall_brick'],
    islamabad: ['islamabad_blue_area'],
    peshawar:  ['peshawar_jharoka'],
    quetta:    ['quetta_compound'],
    murree:    ['murree_cottage', 'murree_gpo']
  };

  function getLoader() {
    if (!window.THREE || !window.THREE.GLTFLoader) return null;
    if (!window._nfsEnvGltfLoader) window._nfsEnvGltfLoader = new window.THREE.GLTFLoader();
    return window._nfsEnvGltfLoader;
  }

  // Per-model scale overrides (empty while using cohesive city-built Blender GLBs only)
  const BUILDING_SCALES = {};

  // Shared 256px seamless neutral detail textures (zero extra downloads) to unify
  // flat Blender hero buildings with textured Gaon Banao SketchUp buildings.
  let _detailTexCache = null;
  function getDetailTex(THREE, kind) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    if (!_detailTexCache) _detailTexCache = {};
    if (_detailTexCache[kind]) return _detailTexCache[kind];
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#efefef';
    c.fillRect(0, 0, 256, 256);
    if (kind === 'brick') {
      // Fine realistic masonry courses (32 rows × 16 cols per tile)
      for (let row = 0; row < 32; row++) {
        const y = row * 8;
        c.fillStyle = 'rgba(130,122,116,0.20)';
        c.fillRect(0, y, 256, 1);
        const off = (row % 2) * 8;
        for (let col = -1; col < 17; col++) {
          const v = 220 + (((row * 31 + col * 17) & 15) * 2);
          c.fillStyle = `rgb(${v},${v - 4},${v - 6})`;
          c.fillRect(col * 16 + off + 1, y + 1, 14, 6);
        }
      }
    } else if (kind === 'adobe') {
      for (let i = 0; i < 650; i++) {
        const x = (i * 73) % 256, y = (i * 137) % 256;
        c.fillStyle = (i % 2) ? 'rgba(165,148,125,0.16)' : 'rgba(255,248,236,0.16)';
        c.fillRect(x, y, 4 + (i % 5), 2 + (i % 3));
      }
    } else if (kind === 'concrete') {
      for (let y = 0; y < 256; y += 32) {
        c.fillStyle = 'rgba(120,125,132,0.14)';
        c.fillRect(0, y, 256, 2);
      }
      for (let i = 0; i < 520; i++) {
        const x = (i * 97) % 256, y = (i * 53) % 256;
        c.fillStyle = (i % 2) ? 'rgba(110,115,120,0.10)' : 'rgba(255,255,255,0.10)';
        c.fillRect(x, y, 3, 3);
      }
    } else {
      // plaster / stucco
      for (let i = 0; i < 480; i++) {
        const x = (i * 89) % 256, y = (i * 67) % 256;
        c.fillStyle = (i % 2) ? 'rgba(155,148,140,0.10)' : 'rgba(255,252,246,0.12)';
        c.fillRect(x, y, 5 + (i % 4), 4);
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.RepeatWrapping !== undefined) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(kind === 'brick' ? 5 : 4, kind === 'brick' ? 5 : 4);
    }
    tex.anisotropy = 4;
    tex.userData = { _nfsShared: true };
    _detailTexCache[kind] = tex;
    return tex;
  }

  function pickDetailKind(key) {
    if (/lahore_mall_brick|lahore_badshahi/.test(key)) return 'brick';
    if (/quetta_|peshawar_/.test(key)) return 'adobe';
    if (/islamabad_blue_area|karachi_clifton_apt/.test(key)) return 'concrete';
    return 'plaster';
  }

  function normalizeScene(rawScene, key) {
    const THREE = window.THREE;
    const isFoliage = key.startsWith('tree_') || key === 'bush_cluster';
    const isLamp = key.includes('lamp');
    const isBuilding = !isFoliage && !isLamp;
    const wrap = new THREE.Group();
    const scArr = BUILDING_SCALES[key];
    if (scArr) rawScene.scale.set(scArr[0], scArr[1], scArr[2]);
    wrap.add(rawScene);
    wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rawScene);
    const center = new THREE.Vector3();
    box.getCenter(center);
    rawScene.position.set(-center.x, -box.min.y, -center.z);
    const detailTex = isBuilding ? getDetailTex(THREE, pickDetailKind(key)) : null;
    // Mark all geometries/materials shared so cloning & eviction never dispose shared GPU buffers
    wrap.traverse(ch => {
      if (!ch.isMesh) return;
      ch.receiveShadow = true;
      ch.castShadow = false;
      if (ch.geometry) {
        if (!ch.geometry.userData) ch.geometry.userData = {};
        ch.geometry.userData._nfsShared = true;
      }
      const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
      for (const m of mats) {
        if (!m) continue;
        if (!m.userData) m.userData = {};
        m.userData._nfsShared = true;
        // Alpha-cutout foliage cards need DoubleSide + crisp MASK alphaTest in Three.js r149
        if (m.alphaTest > 0 || isFoliage && m.map && /frond|foliage|bough/i.test(m.name || '')) {
          m.alphaTest = 0.42;
          m.transparent = false;
          m.depthWrite = true;
          m.side = THREE.DoubleSide;
        }
        // Unified PBR material coherence across Blender hero & Gaon Banao SketchUp buildings
        if (isBuilding && m.isMeshStandardMaterial) {
          const mn = String(m.name || '').toLowerCase();
          const isGlass = /glass|win|mirror|glaze/.test(mn) || (m.transparent && m.opacity < 0.85);
          if (isGlass) {
            m.roughness = 0.24;
            m.metalness = 0.35;
          } else {
            m.roughness = Math.max(0.78, Math.min(0.90, m.roughness != null ? m.roughness : 0.84));
            m.metalness = Math.min(0.06, m.metalness != null ? m.metalness : 0.04);
            if (!m.map && detailTex && ch.geometry && ch.geometry.attributes && ch.geometry.attributes.uv) {
              m.map = detailTex;
              m.needsUpdate = true;
            }
          }
        }
        if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.18) {
          ch.userData.nightEmissive = true;
          if (m.emissiveIntensity !== undefined) m.userData._baseEmit = m.emissiveIntensity;
        }
      }
    });
    wrap.userData._nfsEnvKey = key;
    return wrap;
  }

  function preload(stageId) {
    const sid = String(stageId || '').toLowerCase();
    const list = STAGE_FILES[sid];
    const loader = getLoader();
    if (!list || !loader) return Promise.resolve(0);
    const jobs = list.map(([key, file]) => {
      if (CACHE.has(key)) return Promise.resolve();
      if (LOADING.has(key)) return LOADING.get(key);
      const p = new Promise(resolve => {
        loader.load(
          BASE + file + '?v=44',
          gltf => {
            try {
              const norm = normalizeScene(gltf.scene, key);
              CACHE.set(key, norm);
              STAGE_VERSION.set(sid, (STAGE_VERSION.get(sid) || 0) + 1);
            } catch (e) {
              console.warn('[NFSEnvModels] normalize failed:', key, e);
            }
            LOADING.delete(key);
            resolve();
          },
          undefined,
          err => {
            console.warn('[NFSEnvModels] failed to load:', file, err);
            LOADING.delete(key);
            resolve();
          }
        );
      });
      LOADING.set(key, p);
      return p;
    });
    return Promise.all(jobs);
  }

  function cloneKey(key) {
    const src = CACHE.get(key);
    if (!src) return null;
    const c = src.clone(true);
    c.userData._nfsEnvKey = key;
    c.userData._nfsEnvGLB = true;
    return c;
  }

  function getVersion(stageId) {
    return STAGE_VERSION.get(String(stageId || '').toLowerCase()) || 0;
  }

  function getLandmark(stageId, landmarkId) {
    const sid = String(stageId || '').toLowerCase();
    const lid = String(landmarkId || '').toLowerCase();
    const entry = LANDMARK_MAP[sid] && LANDMARK_MAP[sid][lid];
    if (!entry) return null;
    const obj = cloneKey(entry.key);
    if (!obj) return null;
    obj.scale.setScalar(entry.scale || 1.0);
    return obj;
  }

  function getProp(stageId, kind, seed) {
    const sid = String(stageId || '').toLowerCase();
    const k = String(kind || '').toLowerCase();
    const s = Math.abs(seed | 0);
    // 1. Check real textured alpha-cutout foliage GLBs first!
    const fEntry = FOLIAGE_MAP[k];
    if (fEntry) {
      const primary = cloneKey(fEntry.key);
      if (!primary) return null;
      const jitter = 0.88 + ((s * 37) % 100) * 0.0036; // 0.88..1.24 natural variation
      const yaw = ((s * 73) % 360) * (Math.PI / 180);
      const inner = primary.children[0] || primary;
      inner.rotation.y = yaw;
      if (!fEntry.cluster) {
        primary.scale.setScalar(fEntry.scale * jitter);
        primary.userData._isFoliageGLB = true;
        return primary;
      }
      const grp = new window.THREE.Group();
      primary.scale.setScalar(fEntry.scale * jitter);
      grp.add(primary);
      const second = cloneKey(fEntry.key);
      if (second) {
        const i2 = second.children[0] || second;
        i2.rotation.y = yaw + 2.15;
        second.position.set(1.65 * (s % 2 ? 1 : -1), 0, -1.85);
        second.scale.setScalar(fEntry.scale * jitter * 0.78);
        grp.add(second);
      }
      grp.userData._nfsEnvGLB = true;
      grp.userData._isFoliageGLB = true;
      return grp;
    }
    // 2. City-specific building / prop GLBs
    const key = PROP_MAP[sid] && PROP_MAP[sid][k];
    if (!key) return null;
    return cloneKey(key);
  }

  function getLamp(stageId) {
    if (String(stageId || '').toLowerCase() === 'karachi') {
      return cloneKey('karachi_lamp');
    }
    return null;
  }

  function getBackdrop(stageId, seed) {
    const sid = String(stageId || '').toLowerCase();
    const list = BACKDROP_MAP[sid];
    if (!list || !list.length) return null;
    const key = list[Math.abs(seed | 0) % list.length];
    return cloneKey(key);
  }

  function listLoaded() {
    return Array.from(CACHE.keys());
  }

  function hasFoliage(stageId) {
    const sid = String(stageId || '').toLowerCase();
    const list = STAGE_FILES[sid];
    if (!list) return false;
    return list.some(([key]) => (key.startsWith('tree_') || key === 'bush_cluster') && CACHE.has(key));
  }

  window.NFSEnvModels = {
    preload,
    getVersion,
    getLandmark,
    getProp,
    getLamp,
    getBackdrop,
    listLoaded,
    hasFoliage,
    STAGE_FILES
  };
})();
