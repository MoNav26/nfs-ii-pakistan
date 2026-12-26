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
      ['karachi_lamp', 'karachi_lamp.glb']
    ],
    lahore: [
      ['lahore_minar', 'lahore_minar.glb'],
      ['lahore_badshahi', 'lahore_badshahi.glb'],
      ['lahore_mall_brick', 'lahore_mall_brick.glb']
    ],
    islamabad: [
      ['islamabad_faisal', 'islamabad_faisal.glb'],
      ['islamabad_blue_area', 'islamabad_blue_area.glb']
    ],
    peshawar: [
      ['peshawar_bab_khyber', 'peshawar_bab_khyber.glb'],
      ['peshawar_jharoka', 'peshawar_jharoka.glb']
    ],
    quetta: [
      ['quetta_fort', 'quetta_fort.glb'],
      ['quetta_compound', 'quetta_compound.glb']
    ],
    murree: [
      ['murree_gpo', 'murree_gpo.glb'],
      ['murree_cottage', 'murree_cottage.glb']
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

  function normalizeScene(rawScene, key) {
    const THREE = window.THREE;
    const wrap = new THREE.Group();
    wrap.add(rawScene);
    wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rawScene);
    const center = new THREE.Vector3();
    box.getCenter(center);
    rawScene.position.set(-center.x, -box.min.y, -center.z);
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
          BASE + file + '?v=24',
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

  window.NFSEnvModels = {
    preload,
    getVersion,
    getLandmark,
    getProp,
    getLamp,
    getBackdrop,
    listLoaded,
    STAGE_FILES
  };
})();
