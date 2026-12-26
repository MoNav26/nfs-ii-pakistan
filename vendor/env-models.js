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
      ['gb_big_apt', 'gb_big_apt.glb'],
      ['gb_small_apt', 'gb_small_apt.glb'],
      ['gb_bank', 'gb_bank.glb'],
      ['gb_shops', 'gb_shops.glb'],
      ['gb_masjid', 'gb_masjid.glb'],
      ['tree_palm', 'tree_palm.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    lahore: [
      ['lahore_minar', 'lahore_minar.glb'],
      ['lahore_badshahi', 'lahore_badshahi.glb'],
      ['lahore_mall_brick', 'lahore_mall_brick.glb'],
      ['gb_market', 'gb_market.glb'],
      ['gb_shops', 'gb_shops.glb'],
      ['gb_bank', 'gb_bank.glb'],
      ['gb_pakka_ghar', 'gb_pakka_ghar.glb'],
      ['gb_masjid', 'gb_masjid.glb'],
      ['tree_neem', 'tree_neem.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    islamabad: [
      ['islamabad_faisal', 'islamabad_faisal.glb'],
      ['islamabad_blue_area', 'islamabad_blue_area.glb'],
      ['gb_big_apt', 'gb_big_apt.glb'],
      ['gb_small_apt', 'gb_small_apt.glb'],
      ['gb_bank', 'gb_bank.glb'],
      ['gb_masjid', 'gb_masjid.glb'],
      ['tree_neem', 'tree_neem.glb'],
      ['tree_pine', 'tree_pine.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    peshawar: [
      ['peshawar_bab_khyber', 'peshawar_bab_khyber.glb'],
      ['peshawar_jharoka', 'peshawar_jharoka.glb'],
      ['gb_market', 'gb_market.glb'],
      ['gb_shops', 'gb_shops.glb'],
      ['gb_kacha_ghar', 'gb_kacha_ghar.glb'],
      ['gb_masjid', 'gb_masjid.glb'],
      ['tree_olive', 'tree_olive.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    quetta: [
      ['quetta_fort', 'quetta_fort.glb'],
      ['quetta_compound', 'quetta_compound.glb'],
      ['gb_kacha_ghar', 'gb_kacha_ghar.glb'],
      ['gb_pakka_ghar', 'gb_pakka_ghar.glb'],
      ['gb_water_tower', 'gb_water_tower.glb'],
      ['gb_masjid', 'gb_masjid.glb'],
      ['tree_olive', 'tree_olive.glb'],
      ['tree_palm', 'tree_palm.glb'],
      ['bush_cluster', 'bush_cluster.glb']
    ],
    murree: [
      ['murree_gpo', 'murree_gpo.glb'],
      ['murree_cottage', 'murree_cottage.glb'],
      ['gb_pakka_ghar', 'gb_pakka_ghar.glb'],
      ['gb_shops', 'gb_shops.glb'],
      ['gb_water_tower', 'gb_water_tower.glb'],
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
    karachi:   ['karachi_clifton_apt', 'karachi_saddar_arcade', 'gb_big_apt', 'gb_small_apt', 'gb_bank', 'gb_shops', 'gb_masjid'],
    lahore:    ['lahore_mall_brick', 'gb_market', 'gb_shops', 'gb_bank', 'gb_pakka_ghar', 'gb_masjid'],
    islamabad: ['islamabad_blue_area', 'gb_big_apt', 'gb_small_apt', 'gb_bank', 'gb_masjid'],
    peshawar:  ['peshawar_jharoka', 'gb_market', 'gb_shops', 'gb_kacha_ghar', 'gb_masjid'],
    quetta:    ['quetta_compound', 'gb_kacha_ghar', 'gb_pakka_ghar', 'gb_water_tower', 'gb_masjid'],
    murree:    ['murree_cottage', 'murree_gpo', 'gb_pakka_ghar', 'gb_shops', 'gb_water_tower']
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
        // Alpha-cutout foliage cards need DoubleSide + crisp MASK alphaTest in Three.js r149
        if (m.alphaTest > 0 || (key.startsWith('tree_') || key === 'bush_cluster') && m.map && /frond|foliage|bough/i.test(m.name || '')) {
          m.alphaTest = 0.42;
          m.transparent = false;
          m.depthWrite = true;
          m.side = THREE.DoubleSide;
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
          BASE + file + '?v=40',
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
