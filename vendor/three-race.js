/* ============================================================================
 * NFS II — PAKISTAN : vendor/three-race.js
 * Hardened Three.js WebGL 3D racing renderer (UMD 0.149.0).
 * - ACESFilmic tone mapping + per-stage procedural PMREM environment
 * - Full 360° un-mirrored sky cylinder with no ceiling seam
 * - Un-mirrored START · FINISH gantry anchored at segment 0
 * - ID-keyed trafficPool + full disposeObj() VRAM cleanup
 * - webglcontextlost recovery, dt-driven pause-safe camera/rain/wheel spin
 * - Pakistani crescent-and-star flag, auto-fitted billboards, slope normals
 * - Outward body lean, squat/bounce/hill pitch, 3D-projected exhaust backfire
 * ============================================================================ */
(function () {
  'use strict';

  const ROAD_SEG_LEN = 2.4;
  const ROAD_HALF_W = 7.6;
  const LOOK_AHEAD = 145;
  const LOOK_BEHIND = 10;
  const TOTAL_SEGS = LOOK_AHEAD + LOOK_BEHIND;

  // Deterministic 0..1 hash for world-anchored grass, grates, delineators & puddle rings
  function seeded01(a, b) {
    let h = Math.imul((a | 0) + 17, 374761393) ^ Math.imul((b | 0) + 31, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // City-specific grounded biome palettes (grass/scrub, berm soil, dust motes, mist, fireflies)
  const CITY_BIOME = {
    Karachi:   { grass: 0x9b9256, grassAlt: 0xb5a662, berm: '#b49a70', dust: false, dustCol: 0xffd29a, mist: false, fireflies: false, grates: true },
    Lahore:    { grass: 0x43742d, grassAlt: 0x5d8a3c, berm: '#5d5345', dust: false, dustCol: 0xffd8a8, mist: false, fireflies: true,  grates: true },
    Islamabad: { grass: 0x3b7d31, grassAlt: 0x589844, berm: '#585c52', dust: false, dustCol: 0xffe0b0, mist: false, fireflies: true,  grates: true },
    Peshawar:  { grass: 0x7c7545, grassAlt: 0x948752, berm: '#7d6950', dust: true,  dustCol: 0xffc684, mist: false, fireflies: false, grates: true },
    Quetta:    { grass: 0x82704a, grassAlt: 0x9c8456, berm: '#856b50', dust: true,  dustCol: 0xffc992, mist: false, fireflies: false, grates: false },
    Murree:    { grass: 0x24552f, grassAlt: 0x386e40, berm: '#464d42', dust: false, dustCol: 0xd0d8e0, mist: true,  fireflies: true,  grates: false }
  };

  // Persistent path buffers (zero per-frame Float32Array allocations!)
  const BUF = {
    xs: new Float32Array(TOTAL_SEGS + 1),
    ys: new Float32Array(TOTAL_SEGS + 1),
    zs: new Float32Array(TOTAL_SEGS + 1),
    yaws: new Float32Array(TOTAL_SEGS + 1),
    pitches: new Float32Array(TOTAL_SEGS + 1),
    fwdX: new Float32Array(LOOK_AHEAD + 1),
    fwdY: new Float32Array(LOOK_AHEAD + 1),
    fwdZ: new Float32Array(LOOK_AHEAD + 1)
  };

  const S = {
    ok: false,
    canvas: null,
    overlayCanvas: null,
    overlayCtx: null,
    renderer: null,
    scene: null,
    camera: null,
    stageKey: '',
    sun: null,
    hemi: null,
    envTex: null,
    skyMesh: null,
    groundMesh: null,
    roadGeo: null,
    roadMat: null,
    postFx: null,
    leftRumbleGeo: null,
    rightRumbleGeo: null,
    rumbleMat: null,
    leftBermGeo: null,
    rightBermGeo: null,
    bermMat: null,
    grassMesh: null,
    grassMat: null,
    grateMesh: null,
    grateMat: null,
    delinPostMesh: null,
    delinCapMesh: null,
    delinCapMat: null,
    baseRoadRoughness: 0.78,
    baseRoadMetalness: 0.08,
    baseRoadNormalScale: 0.16,
    activeBiome: null,
    sunScreen: null,
    lastRainAmt: 0,
    gantryGroup: null,
    playerGroup: null,
    playerKey: '',
    rivalPool: [],
    trafficMap: new Map(),
    lampPool: [],
    propPool: [],
    stageMod: null,
    stageObj: null,
    currentZone: null,
    wsPropMap: new Map(),
    wsLampMap: new Map(),
    wsBackdropMap: new Map(),
    smashedSet: new Set(),
    flyingProps: [],
    debrisPool: [],
    debrisGeo: null,
    smashCd: 0,
    visibleProps: [],
    visibleLamps: [],
    visibleBackdrops: [],
    nightEmissiveMats: new Set(),
    landmarkPool: [],
    potholePool: [],
    potholeGeo: null,
    potholeRimGeo: null,
    potholeDryMat: null,
    potholeMudMat: null,
    potholeRimMat: null,
    chevronPool: [],
    chevronGeo: null,
    chevronPoleGeo: null,
    chevronPoleMat: null,
    chevronMat: null,
    rivalPips: [],
    sunOrb: null,
    sunHalo: null,
    moonOrb: null,
    starPoints: null,
    playerHeadGlow: null,
    todColors: null,
    dayNightCfg: null,
    todState: { progress: 0.15, nightFactor: 0, label: 'MORNING' },
    lastNightFac: -1,
    lastTrackN: 0,
    rainLines: null,
    rainFarLines: null,
    splashPool: [],
    splashGeo: null,
    splashTex: null,
    dustPoints: null,
    dustSeeds: null,
    fireflyPoints: null,
    fireflySeeds: null,
    mistPool: [],
    mistGeo: null,
    mistMat: null,
    lampHaloPool: [],
    lampHaloGeo: null,
    lampHaloMat: null,
    lampHaloTex: null,
    softGlowTex: null,
    mistTex: null,
    tmpObj: null,
    tmpColor: null,
    tmpColor2: null,
    billboardCache: new Map(),
    // Smooth dt-damped state
    camX: 0,
    camLookX: 0,
    camRoll: 0,
    skyYaw: 0,
    wheelSpin: 0,
    lastFov: 60,
    lastCamMode: '',
    lastW: 0,
    lastH: 0,
    lastDpr: 0,
    isMob: false,
    lastPz: null,
    totalZ: 0,
    tmpVec: null
  };

  let _cachedSupport = null;
  let _lastError = '';
  function isSupported() {
    if (!window.THREE) { _lastError = 'three.min.js missing'; return false; }
    if (_cachedSupport !== null) return _cachedSupport;
    try {
      const t = document.createElement('canvas');
      const gl = t.getContext('webgl2', { failIfMajorPerformanceCaveat: false })
              || t.getContext('webgl', { failIfMajorPerformanceCaveat: false })
              || t.getContext('experimental-webgl');
      if (gl) {
        // Immediately release probe context so Android never hits simultaneous-context limits!
        const ext = gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
        _cachedSupport = true;
        return true;
      }
      _lastError = 'No WebGL context';
    } catch (e) { _lastError = String(e && e.message || e); }
    _cachedSupport = false;
    return false;
  }

  function disposeObj(obj) {
    if (!obj) return;
    obj.traverse(child => {
      const geoShared = child.geometry && (child.geometry._nfsShared || (child.geometry.userData && child.geometry.userData._nfsShared));
      if (child.geometry && !geoShared) child.geometry.dispose();
      if (child.material) {
        const list = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of list) {
          const matShared = m && (m._nfsShared || (m.userData && m.userData._nfsShared));
          if (!m || matShared) continue;
          if (m.map && m.map._nfsOwned && !(m.map.userData && m.map.userData._nfsShared)) m.map.dispose();
          if (m.roughnessMap && m.roughnessMap._nfsOwned && !(m.roughnessMap.userData && m.roughnessMap.userData._nfsShared)) m.roughnessMap.dispose();
          m.dispose();
        }
      }
    });
  }

  function disposeEnvDetails() {
    const rmAndDispose = (obj) => {
      if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      disposeObj(obj);
    };
    rmAndDispose(S.grassMesh);
    rmAndDispose(S.grateMesh);
    rmAndDispose(S.delinPostMesh);
    rmAndDispose(S.delinCapMesh);
    rmAndDispose(S.rainFarLines);
    rmAndDispose(S.dustPoints);
    rmAndDispose(S.fireflyPoints);
    for (const sp of S.splashPool) if (sp && sp.mesh) rmAndDispose(sp.mesh);
    for (const mp of S.mistPool) if (mp && mp.mesh) rmAndDispose(mp.mesh);
    for (const lh of S.lampHaloPool) if (lh) rmAndDispose(lh);
    if (S.leftBermGeo) S.leftBermGeo.dispose();
    if (S.rightBermGeo) S.rightBermGeo.dispose();
    if (S.bermMat) {
      if (S.bermMat.map && S.bermMat.map._nfsOwned) S.bermMat.map.dispose();
      S.bermMat.dispose();
    }
    if (S.splashGeo) S.splashGeo.dispose();
    if (S.splashTex) S.splashTex.dispose();
    if (S.mistGeo) S.mistGeo.dispose();
    if (S.mistMat) S.mistMat.dispose();
    if (S.lampHaloGeo) S.lampHaloGeo.dispose();
    if (S.lampHaloMat) S.lampHaloMat.dispose();
    if (S.lampHaloTex) S.lampHaloTex.dispose();
    if (S.softGlowTex) S.softGlowTex.dispose();
    if (S.mistTex) S.mistTex.dispose();
    if (S.grassMat) S.grassMat.dispose();
    if (S.grateMat) {
      if (S.grateMat.map && S.grateMat.map._nfsOwned) S.grateMat.map.dispose();
      S.grateMat.dispose();
    }
    S.grassMesh = null; S.grassMat = null;
    S.grateMesh = null; S.grateMat = null;
    S.delinPostMesh = null; S.delinCapMesh = null; S.delinCapMat = null;
    S.leftBermGeo = null; S.rightBermGeo = null; S.bermMat = null;
    S.rainFarLines = null;
    S.splashPool = []; S.splashGeo = null; S.splashTex = null;
    S.dustPoints = null; S.dustSeeds = null;
    S.fireflyPoints = null; S.fireflySeeds = null;
    S.mistPool = []; S.mistGeo = null; S.mistMat = null; S.mistTex = null;
    S.lampHaloPool = []; S.lampHaloGeo = null; S.lampHaloMat = null; S.lampHaloTex = null;
    S.softGlowTex = null;
    S.tmpObj = null; S.tmpColor = null; S.tmpColor2 = null;
    S.sunScreen = null;
  }

  function makeRoadTexture(isRain) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = isRain ? '#181e26' : '#292c33';
    c.fillRect(0, 0, 512, 256);
    // Subtle dark rubberized tire tracks
    c.fillStyle = isRain ? 'rgba(8,10,14,0.34)' : 'rgba(10,12,16,0.22)';
    for (const tx of [100, 185, 325, 410]) c.fillRect(tx - 16, 0, 32, 256);
    // Asphalt aggregate grain
    for (let i = 0; i < 1600; i++) {
      const x = (i * 97.3) % 512, y = (i * 53.7) % 256;
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.036)' : 'rgba(0,0,0,0.09)';
      c.fillRect(x, y, 2, 2);
    }
    // Edge lines & center dashes
    c.fillStyle = 'rgba(245,238,215,0.78)';
    c.fillRect(10, 0, 10, 256);
    c.fillRect(492, 0, 10, 256);
    c.fillStyle = 'rgba(245,238,215,0.36)';
    c.fillRect(170, 0, 6, 128);
    c.fillRect(336, 0, 6, 128);
    c.fillStyle = '#f2e5bd';
    c.fillRect(250, 0, 12, 138);
    const tex = new window.THREE.CanvasTexture(cv);
    tex.wrapS = window.THREE.RepeatWrapping;
    tex.wrapT = window.THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex._nfsOwned = true;
    return tex;
  }

  function makeWetRoughnessMap() {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#707070'; // damp asphalt base
    c.fillRect(0, 0, 256, 256);
    // Glossy puddles (dark = smooth mirror sheen)
    for (let i = 0; i < 14; i++) {
      const px = (i * 73) % 220 + 18, py = (i * 119) % 220 + 18;
      const r = 18 + (i % 5) * 10;
      const g = c.createRadialGradient(px, py, 2, px, py, r);
      g.addColorStop(0, '#141414'); g.addColorStop(1, 'rgba(112,112,112,0)');
      c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
    }
    const tex = new window.THREE.CanvasTexture(cv);
    tex.wrapS = window.THREE.RepeatWrapping;
    tex.wrapT = window.THREE.RepeatWrapping;
    tex._nfsOwned = true;
    return tex;
  }

  function makeRumbleTexture(colA, colB) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 256;
    const c = cv.getContext('2d');
    const a = colA || '#f0e6ce', b = colB || '#b82a30';
    // Painted concrete kerb blocks with mortar seams, grit & rubber scuff marks
    c.fillStyle = a; c.fillRect(0, 0, 128, 128);
    c.fillStyle = b; c.fillRect(0, 128, 128, 128);
    for (let i = 0; i < 650; i++) {
      const gx = (i * 53.7) % 128, gy = (i * 31.3) % 256;
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(18,14,12,0.12)';
      c.fillRect(gx, gy, 2.5, 2.5);
    }
    // Concrete block joint lines + beveled edge highlight
    c.fillStyle = 'rgba(15,12,10,0.42)';
    c.fillRect(0, 0, 128, 4); c.fillRect(0, 126, 128, 4); c.fillRect(0, 252, 128, 4);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.fillRect(0, 0, 8, 256);
    c.fillStyle = 'rgba(10,10,12,0.28)';
    c.fillRect(114, 0, 14, 256);
    // Diagonal tire scrub streaks
    c.fillStyle = 'rgba(12,12,14,0.22)';
    for (const sy of [38, 168]) {
      c.fillRect(14, sy, 68, 7);
      c.fillRect(28, sy + 11, 52, 4);
    }
    const tex = new window.THREE.CanvasTexture(cv);
    if (window.THREE.sRGBEncoding !== undefined) tex.encoding = window.THREE.sRGBEncoding;
    tex.wrapS = window.THREE.RepeatWrapping;
    tex.wrapT = window.THREE.RepeatWrapping;
    tex.anisotropy = PERF.tier === 'low' ? 1 : PERF.tier === 'med' ? 2 : 8;
    tex._nfsOwned = true;
    return tex;
  }

  function makeBermTexture(baseHex) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = baseHex || '#5f5648';
    c.fillRect(0, 0, 128, 128);
    // Subtle concrete-edge curb strip on inner side (x: 0..22) blending into compacted gravel/earth
    const g = c.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0.0, 'rgba(195,190,178,0.28)');
    g.addColorStop(0.18, 'rgba(140,132,118,0.12)');
    g.addColorStop(0.75, 'rgba(18,16,12,0.12)');
    g.addColorStop(1.0, 'rgba(10,12,8,0.34)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) {
      const gx = (i * 47.3) % 128, gy = (i * 29.7) % 128;
      c.fillStyle = i % 3 === 0 ? 'rgba(255,245,220,0.10)' : 'rgba(12,10,8,0.14)';
      c.fillRect(gx, gy, 2, 2);
    }
    const tex = new window.THREE.CanvasTexture(cv);
    if (window.THREE.sRGBEncoding !== undefined) tex.encoding = window.THREE.sRGBEncoding;
    tex.wrapS = window.THREE.ClampToEdgeWrapping;
    tex.wrapT = window.THREE.RepeatWrapping;
    tex.anisotropy = PERF.tier === 'low' ? 1 : 2;
    tex._nfsOwned = true;
    return tex;
  }

  function makeGrateTexture() {
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#3a3d42'; c.fillRect(0, 0, 64, 128);
    c.strokeStyle = '#5c6068'; c.lineWidth = 5; c.strokeRect(2, 2, 60, 124);
    c.fillStyle = '#090b0f';
    for (let y = 12; y < 116; y += 14) {
      c.fillRect(10, y, 44, 7);
    }
    // Subtle center rib
    c.fillStyle = '#484c52';
    c.fillRect(29, 4, 6, 120);
    const tex = new window.THREE.CanvasTexture(cv);
    tex._nfsOwned = true;
    return tex;
  }

  function makeSoftGlowTexture(innerRgba, midRgba, outerRgba) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, innerRgba || 'rgba(255,244,210,0.95)');
    g.addColorStop(0.42, midRgba || 'rgba(255,198,118,0.38)');
    g.addColorStop(1, outerRgba || 'rgba(255,140,60,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    const tex = new window.THREE.CanvasTexture(cv);
    tex._nfsOwned = true;
    return tex;
  }

  function makeSplashRingTexture() {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 128;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, 128, 128);
    const g = c.createRadialGradient(64, 64, 26, 64, 64, 58);
    g.addColorStop(0.0, 'rgba(210,235,255,0)');
    g.addColorStop(0.55, 'rgba(215,238,255,0.28)');
    g.addColorStop(0.76, 'rgba(235,246,255,0.88)');
    g.addColorStop(0.90, 'rgba(190,222,250,0.22)');
    g.addColorStop(1.0, 'rgba(190,222,250,0)');
    c.fillStyle = g; c.beginPath(); c.arc(64, 64, 60, 0, Math.PI * 2); c.fill();
    // Subtle inner ripple ring
    c.strokeStyle = 'rgba(230,245,255,0.52)';
    c.lineWidth = 2.5;
    c.beginPath(); c.arc(64, 64, 28, 0, Math.PI * 2); c.stroke();
    const tex = new window.THREE.CanvasTexture(cv);
    tex._nfsOwned = true;
    return tex;
  }

  // Lightweight 3-plane crossed grass/scrub tuft (9 tris, grounded at y=0, vertex AO root->tip)
  function makeGrassTuftGeometry() {
    const THREE = window.THREE;
    const pos = [];
    const col = [];
    const norm = [];
    const blades = [
      { a: 0.0,  w: 0.24, h: 0.56, lean: 0.09 },
      { a: 1.05, w: 0.20, h: 0.48, lean: 0.14 },
      { a: 2.15, w: 0.22, h: 0.62, lean: 0.11 }
    ];
    for (const b of blades) {
      const ca = Math.cos(b.a), sa = Math.sin(b.a);
      const nx = -sa, nz = ca;
      const hw = b.w * 0.5;
      const x0 = -ca * hw, z0 = -sa * hw;
      const x1 =  ca * hw, z1 =  sa * hw;
      const tx = nx * b.lean, tz = nz * b.lean;
      // Split into 2 angled side-leaf triangles + 1 tall central blade triangle
      const pushV = (x, y, z, r, g, bl) => {
        pos.push(x, y, z);
        col.push(r, g, bl);
        norm.push(nx * 0.35, 0.92, nz * 0.35);
      };
      // Central tall blade
      pushV(x0, 0, z0, 0.38, 0.38, 0.34);
      pushV(x1, 0, z1, 0.38, 0.38, 0.34);
      pushV(tx, b.h, tz, 1.0, 1.0, 0.92);
      // Left fanning blade
      pushV(x0, 0, z0, 0.36, 0.36, 0.32);
      pushV(x0 * 0.2, 0, z0 * 0.2, 0.40, 0.40, 0.36);
      pushV(x0 * 1.9 + tx * 0.5, b.h * 0.72, z0 * 1.9 + tz * 0.5, 0.92, 0.94, 0.85);
      // Right fanning blade
      pushV(x1 * 0.2, 0, z1 * 0.2, 0.40, 0.40, 0.36);
      pushV(x1, 0, z1, 0.36, 0.36, 0.32);
      pushV(x1 * 1.9 - tx * 0.5, b.h * 0.68, z1 * 1.9 - tz * 0.5, 0.92, 0.94, 0.85);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    return geo;
  }

  function makeStageEnv(renderer, stage) {
    const THREE = window.THREE;
    const p = (stage && stage.palette) || {};
    const sky = p.sky || ['#0c1530', '#5e3c72', '#e89d5a'];
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(sky[1] || sky[0]);
    const addBand = (y, w, h, z, col, rx) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col }));
      m.position.set(0, y, z); m.rotation.x = rx || 0; envScene.add(m);
    };
    addBand(9, 28, 12, 0, p.sun || '#ffd08c', Math.PI / 2);
    addBand(3, 28, 6, 12, sky[2] || '#e8a268', Math.PI);
    addBand(3, 28, 6, -12, sky[0] || '#121b38', 0);
    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  function makeGroundTexture(stage) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d');
    const p = (stage && stage.palette) || {};
    const baseHex = p.ground || '#2e3124';
    const city = (stage && stage.city) || '';
    const isKarachi = city === 'Karachi';
    const isMurree = city === 'Murree';
    const isQuetta = city === 'Quetta';

    c.fillStyle = baseHex;
    c.fillRect(0, 0, 512, 512);

    // Deterministic seeded noise so textures are consistent & tile cleanly (wrap across 0/512)
    let seed = 1337;
    for (let i = 0; i < (stage && stage.id ? stage.id.length : 0); i++) seed = (seed * 31 + stage.id.charCodeAt(i)) | 0;
    const rnd = () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const drawWrapped = (fn, x, y, r) => {
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          const px = x + ox, py = y + oy;
          if (px + r < 0 || px - r > 512 || py + r < 0 || py - r > 512) continue;
          fn(px, py);
        }
      }
    };

    // Broad organic soil/sand/moss patches
    const lightPatch = isKarachi ? 'rgba(255,232,188,0.11)' : isQuetta ? 'rgba(220,196,158,0.11)' : isMurree ? 'rgba(68,108,64,0.16)' : 'rgba(130,136,92,0.12)';
    const darkPatch  = isKarachi ? 'rgba(24,20,14,0.12)' : 'rgba(8,10,8,0.18)';
    for (let i = 0; i < 48; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 24 + rnd() * 58;
      const col = i % 2 === 0 ? lightPatch : darkPatch;
      drawWrapped((px, py) => {
        const g = c.createRadialGradient(px, py, r * 0.1, px, py, r);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      }, x, y, r);
    }

    // Fine directional ripples (Karachi sand) or mossy striations (Murree)
    if (isKarachi) {
      c.strokeStyle = 'rgba(255,238,200,0.06)';
      c.lineWidth = 2;
      for (let y = 0; y < 512; y += 16) {
        c.beginPath();
        for (let x = 0; x <= 512; x += 32) {
          const yy = y + Math.sin((x / 512) * Math.PI * 4) * 3.5;
          if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
        }
        c.stroke();
      }
    }

    // Gravel, pebbles, dry grass blades, or pine needles
    const speckLight = isKarachi ? 'rgba(255,240,210,0.14)' : isMurree ? 'rgba(92,138,76,0.22)' : 'rgba(215,198,162,0.13)';
    const speckDark  = 'rgba(10,12,8,0.22)';
    for (let i = 0; i < 1800; i++) {
      const x = rnd() * 512, y = rnd() * 512;
      const sz = 1.5 + rnd() * 2.8;
      c.fillStyle = i % 3 === 0 ? speckLight : speckDark;
      c.fillRect(x, y, sz, isMurree ? sz * 0.55 : sz * 0.85);
    }

    // Scattered scrub tufts / stones
    const tuftCol = isMurree ? 'rgba(34,68,38,0.34)' : isQuetta ? 'rgba(98,82,62,0.28)' : isKarachi ? 'rgba(94,102,64,0.26)' : 'rgba(54,74,38,0.30)';
    c.fillStyle = tuftCol;
    for (let i = 0; i < 110; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 3 + rnd() * 7;
      drawWrapped((px, py) => {
        c.beginPath(); c.ellipse(px, py, r * 1.2, r * 0.7, 0, 0, Math.PI * 2); c.fill();
      }, x, y, r * 1.4);
    }

    const tex = new window.THREE.CanvasTexture(cv);
    if (window.THREE.sRGBEncoding !== undefined) tex.encoding = window.THREE.sRGBEncoding;
    tex.wrapS = window.THREE.RepeatWrapping;
    tex.wrapT = window.THREE.RepeatWrapping;
    tex.repeat.set(96, 96);
    tex.anisotropy = PERF.tier === 'low' ? 1 : PERF.tier === 'med' ? 2 : 8;
    tex._nfsOwned = true;
    return tex;
  }

  function makeStageSkyTexture(stage) {
    const cv = document.createElement('canvas');
    const sw = PERF.tier === 'low' ? 1024 : PERF.tier === 'med' ? 1536 : 2048;
    const sh = PERF.tier === 'low' ? 256 : PERF.tier === 'med' ? 384 : 512;
    cv.width = sw; cv.height = sh;
    const c = cv.getContext('2d');
    c._cssW = sw; c._cssH = sh;
    const p = (stage && stage.palette) || {};
    if (window.NFSArt && window.NFSArt.drawBackground) {
      window.NFSArt.drawBackground(c, stage, { t: 0, horizon: 0.62, scroll: 0, curve: 0, ambient: false, seamless: true });
      const gg = c.createLinearGradient(0, sh * 0.61, 0, sh);
      gg.addColorStop(0, p.ground || '#2a2d24');
      gg.addColorStop(1, p.ground || '#1a1d18');
      c.fillStyle = gg; c.fillRect(0, sh * 0.62, sw, sh * 0.38);
    } else {
      const sky = p.sky || ['#0c1530', '#5e3c72', '#e89d5a'];
      const g = c.createLinearGradient(0, 0, 0, sh);
      g.addColorStop(0, sky[0]); g.addColorStop(0.55, sky[1] || sky[0]); g.addColorStop(0.62, sky[2] || '#d89060'); g.addColorStop(1, p.ground || '#242620');
      c.fillStyle = g; c.fillRect(0, 0, sw, sh);
    }
    const tex = new window.THREE.CanvasTexture(cv);
    tex.wrapS = window.THREE.RepeatWrapping;
    tex.anisotropy = PERF.tier === 'low' ? 1 : PERF.tier === 'med' ? 2 : 4;
    tex._nfsOwned = true;
    return tex;
  }

  function makeBillboardTex(label, sub) {
    const key = label + '|' + sub;
    if (S.billboardCache.has(key)) return S.billboardCache.get(key);
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#faf0d6'); g.addColorStop(0.55, '#ead8b0'); g.addColorStop(1, '#cfb382');
    c.fillStyle = g; c.fillRect(0, 0, 512, 256);
    // Subtle retro halftone paper grain
    for (let i = 0; i < 600; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.08)' : 'rgba(60,40,20,0.06)';
      c.fillRect((i * 73) % 512, (i * 41) % 256, 3, 2);
    }
    const hdr = c.createLinearGradient(0, 0, 512, 0);
    hdr.addColorStop(0, '#8e1e28'); hdr.addColorStop(0.5, '#c22e3c'); hdr.addColorStop(1, '#8e1e28');
    c.fillStyle = hdr; c.fillRect(0, 0, 512, 38);
    c.fillStyle = '#0e6b40'; c.fillRect(0, 224, 512, 32);
    c.fillStyle = '#f8e9b8'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('PAKISTAN · EST. 1997', 256, 19);
    c.strokeStyle = '#1c222b'; c.lineWidth = 8; c.strokeRect(4, 4, 504, 248);
    // Corner bolts / frame rivets
    c.fillStyle = '#5a6270';
    for (const [bx, by] of [[16, 16], [496, 16], [16, 240], [496, 240]]) {
      c.beginPath(); c.arc(bx, by, 4, 0, Math.PI * 2); c.fill();
    }
    // Headline with crisp drop shadow
    c.font = 'bold 62px "Arial Narrow", Arial, sans-serif';
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.fillText(label || '101 FM', 259, 121, 460);
    c.fillStyle = '#161d28';
    c.fillText(label || '101 FM', 256, 118, 460);
    c.fillStyle = '#0e6b40'; c.font = 'bold 30px sans-serif';
    c.fillText(sub || 'PAKISTAN ZINDABAD', 256, 186, 450);
    const tex = new window.THREE.CanvasTexture(cv);
    if (window.THREE.sRGBEncoding !== undefined) tex.encoding = window.THREE.sRGBEncoding;
    tex.anisotropy = 8;
    S.billboardCache.set(key, tex);
    return tex;
  }

  function makePakistanFlagTex() {
    const cv = document.createElement('canvas');
    cv.width = 320; cv.height = 200;
    const c = cv.getContext('2d');
    c.fillStyle = '#f5f1e6'; c.fillRect(0, 0, 80, 200);
    c.fillStyle = '#0b6639'; c.fillRect(80, 0, 240, 200);
    // White crescent
    c.fillStyle = '#f5f1e6';
    c.beginPath(); c.arc(196, 100, 48, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#0b6639';
    c.beginPath(); c.arc(210, 90, 40, 0, Math.PI * 2); c.fill();
    // White 5-point star
    c.fillStyle = '#f5f1e6';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = i % 2 === 0 ? 18 : 8;
      const x = 236 + Math.cos(a) * r, y = 74 + Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.fill();
    // Soft cloth fold shading & woven fiber texture
    const fg = c.createLinearGradient(0, 0, 320, 0);
    fg.addColorStop(0, 'rgba(0,0,0,0.12)');
    fg.addColorStop(0.28, 'rgba(255,255,255,0.08)');
    fg.addColorStop(0.55, 'rgba(0,0,0,0.14)');
    fg.addColorStop(0.8, 'rgba(255,255,255,0.06)');
    fg.addColorStop(1, 'rgba(0,0,0,0.10)');
    c.fillStyle = fg; c.fillRect(0, 0, 320, 200);
    c.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < 200; y += 4) c.fillRect(0, y, 320, 1);
    const tex = new window.THREE.CanvasTexture(cv);
    if (window.THREE.sRGBEncoding !== undefined) tex.encoding = window.THREE.sRGBEncoding;
    tex._nfsOwned = true;
    return tex;
  }

  function makeGantryMesh(stage, mod) {
    const THREE = window.THREE;
    const g = new THREE.Group();
    const gs = (mod && mod.gantryStyle) || {};
    const accentCol = gs.accent || gs.accentColor || gs.trimColor || (stage && stage.palette && stage.palette.accent) || '#ff9a2e';
    const trimCol = gs.trimColor || gs.borderHex || gs.primaryColor || gs.primary || accentCol;
    const pillarCol = gs.pillarColor != null ? gs.pillarColor : (gs.postColor != null ? gs.postColor : (gs.pillar != null ? gs.pillar : 0x383e48));
    const beamCol = gs.beamColor != null ? gs.beamColor : (gs.trussColor != null ? gs.trussColor : (gs.secondary != null ? gs.secondary : pillarCol));
    const bannerTop = gs.bannerBg || gs.bgTop || gs.secondaryColor || gs.bgHex || '#10141c';
    const bannerBot = gs.bgBot || gs.bannerBg || gs.secondaryColor || gs.primary || '#10141c';
    const titleText = gs.title || gs.topText || gs.textTop || 'START  ·  FINISH';
    const subText = gs.subtitle || gs.bottomText || gs.textBottom || (typeof gs.subText === 'string' && !gs.subText.startsWith('#') ? gs.subText : '');
    const textCol = gs.text || gs.textColor || gs.bannerText || '#f5ecd4';
    const subCol = gs.subColor || (typeof gs.subText === 'string' && gs.subText.startsWith('#') ? gs.subText : accentCol);
    const checkA = gs.checkA || '#eee6d4';
    const checkB = gs.checkB || '#16191f';

    const pillarMat = new THREE.MeshStandardMaterial({ color: pillarCol, metalness: 0.55, roughness: 0.48 });
    const beamMat = new THREE.MeshStandardMaterial({ color: beamCol, metalness: 0.62, roughness: 0.44 });
    const trimMat = new THREE.MeshStandardMaterial({ color: trimCol, metalness: 0.35, roughness: 0.55 });
    const span = ROAD_HALF_W * 2 + 3.2;
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.55, 0.55), pillarMat);
      post.position.set(sx * (span / 2), 2.775, 0);
      g.add(post);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.76), trimMat);
      collar.position.set(sx * (span / 2), 5.05, 0);
      g.add(collar);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 0.6, 0.44, 0.52), beamMat);
    beam.position.set(0, 5.4, 0);
    g.add(beam);

    if (gs.glowLights) {
      const glowMat = new THREE.MeshBasicMaterial({ color: gs.glowColor != null ? gs.glowColor : accentCol });
      for (let i = -2; i <= 2; i++) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), glowMat);
        bulb.position.set(i * (span * 0.16), 4.55, -0.34);
        g.add(bulb);
      }
    }

    // Properly oriented START · FINISH banner facing the player (toward -Z) at crisp 2x DPI!
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 224;
    const c = cv.getContext('2d');
    const bg = c.createLinearGradient(0, 0, 0, 224);
    bg.addColorStop(0, bannerTop);
    bg.addColorStop(1, bannerBot);
    c.fillStyle = bg; c.fillRect(0, 0, 1024, 224);
    // Subtle dark scrim so ivory lettering always stays legible against sky & sun glare
    c.fillStyle = 'rgba(6, 10, 20, 0.42)';
    c.fillRect(0, 18, 1024, 188);
    c.fillStyle = accentCol;
    c.fillRect(0, 0, 1024, 18); c.fillRect(0, 206, 1024, 18);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0, 0, 0, 0.82)';
    c.shadowBlur = 10;
    c.shadowOffsetY = 3;
    if (subText) {
      c.fillStyle = textCol;
      c.font = 'italic bold 80px "Arial Narrow", Arial, sans-serif';
      c.fillText(titleText, 512, 88, 960);
      c.fillStyle = subCol;
      c.font = 'bold 42px "Arial Narrow", Arial, sans-serif';
      c.fillText(subText, 512, 164, 940);
    } else {
      c.fillStyle = textCol;
      c.font = 'italic bold 88px "Arial Narrow", Arial, sans-serif';
      c.fillText(titleText, 512, 112, 960);
    }
    c.shadowColor = 'transparent';
    c.shadowBlur = 0;
    const signTex = new THREE.CanvasTexture(cv);
    signTex.anisotropy = 8;
    signTex._nfsOwned = true;
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, transparent: false, opacity: 1.0 });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(span * 0.78, 1.72), signMat);
    sign.position.set(0, 5.38, -0.30);
    sign.rotation.y = Math.PI; // Faces -Z (player approaching along +Z) WITHOUT mirroring!
    g.add(sign);

    // Checkered tarmac strip at segment 0
    const ck = document.createElement('canvas');
    ck.width = 256; ck.height = 64;
    const kc = ck.getContext('2d');
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 10; col++) {
        kc.fillStyle = (r + col) % 2 === 0 ? checkA : checkB;
        kc.fillRect(col * 25.6, r * 32, 25.6, 32);
      }
    }
    const ckTex = new THREE.CanvasTexture(ck); ckTex._nfsOwned = true;
    const ckMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_HALF_W * 2, 2.2),
      new THREE.MeshBasicMaterial({ map: ckTex, polygonOffset: true, polygonOffsetFactor: -2 })
    );
    ckMesh.rotation.x = -Math.PI / 2; ckMesh.position.y = 0.04;
    g.add(ckMesh);
    return g;
  }

  function getZoneForFrac(mod, frac) {
    if (!mod || !mod.zones || !mod.zones.length) return null;
    const f = ((frac % 1) + 1) % 1;
    for (let i = 0; i < mod.zones.length; i++) {
      const z = mod.zones[i];
      if (f >= z.startFrac && f < z.endFrac) return z;
    }
    return mod.zones[mod.zones.length - 1];
  }

  function pickZonePropKind(zone, sideKey, ws) {
    if (!zone) return 'neem';
    const bias = zone.sideBias && zone.sideBias[sideKey];
    const rawList = (bias && bias.length) ? bias : (zone.props || []);
    const list = rawList.filter(k => !String(k || '').toLowerCase().includes('parked'));
    if (!list.length) return 'neem';
    const salt = sideKey === 'left' ? 17 : 53;
    const h = Math.abs(Math.imul(ws + 13, 2654435761) ^ (salt * 97));
    return list[h % list.length];
  }

  function propOffsetForKind(kind, ws) {
    const k = String(kind || '').toLowerCase();
    if (k.includes('dhaba') || k.includes('tower') || k.includes('office') || k.includes('facade') ||
        k.includes('house') || k.includes('cottage') || k.includes('compound') || k.includes('arcade') ||
        k.includes('shrine') || k.includes('gazebo') || k.includes('hut') || k.includes('shelter')) {
      return ROAD_HALF_W + 8.6 + ((ws * 7) % 3);
    }
    if (k === 'overheadbanner') {
      const sid = S.stageObj && S.stageObj.id;
      return sid === 'murree' ? 13.4 : sid === 'quetta' ? 13.1 : 12.9;
    }
    if (k.includes('cliff')) {
      return ROAD_HALF_W + 9.8 + ((ws * 5) % 3);
    }
    if (k.includes('wire') || k.includes('lanternarch') || k.includes('pennants')) {
      return ROAD_HALF_W + 5.6 + ((ws * 3) % 2);
    }
    if (k.includes('stall') || k.includes('wall') || k.includes('rock') || k.includes('pillar')) {
      return ROAD_HALF_W + 7.2 + ((ws * 5) % 3);
    }
    if (k.includes('lamp')) {
      return ROAD_HALF_W + 5.1;
    }
    if (k.includes('barrier') || k.includes('sign') || k.includes('cart') || k.includes('beacon')) {
      return ROAD_HALF_W + 5.8 + ((ws * 3) % 2);
    }
    if (k.includes('parked')) {
      return ROAD_HALF_W + 6.4 + ((ws * 3) % 2) * 0.6;
    }
    return ROAD_HALF_W + 6.0 + ((ws * 7) % 4);
  }

  function isSpanningProp(kind) {
    const k = String(kind || '').toLowerCase();
    // Utility poles ('wire'), narrow arches ('lanternarch'), and 'pennants'
    // have ground poles inside ±4.5m and MUST sit off-road on the shoulders.
    return k.includes('bunting');
  }

  // Push any roadside prop or building outward once at build time so the road
  // AND the entire raised footpath (7.97..12.57m) stay completely clear for pedestrians.
  function ensureRoadClearance(obj, side, baseOff, yaw, isLamp) {
    if (!obj || !window.THREE) return baseOff;
    const minClear = isLamp ? 12.6 : 12.85;
    obj.position.set(baseOff, 0, 0);
    obj.rotation.y = yaw || 0;
    obj.updateMatrixWorld(true);
    const box = new window.THREE.Box3();
    let push = 0;
    obj.traverse(ch => {
      if (!ch.isMesh) return;
      box.setFromObject(ch);
      if (box.min.y >= 3.8) return;
      if (side < 0 && box.max.x > -minClear) push = Math.max(push, box.max.x + minClear);
      if (side > 0 && box.min.x < minClear) push = Math.max(push, minClear - box.min.x);
    });
    return baseOff + (side < 0 ? -push : push);
  }

  function buildBackdropFallback(zone, seed, side, stage) {
    const THREE = window.THREE;
    const g = new THREE.Group();
    const city = (stage && stage.city) || '';
    const isHill = city === 'Murree' || city === 'Quetta';
    const isCoast = city === 'Karachi' && side > 0;
    const h = isCoast ? 4.2 : isHill ? 13 + (seed % 6) : 10 + (seed % 7);
    const col = isCoast ? 0x264860 : isHill ? (city === 'Murree' ? 0x243b24 : 0x6b5642) : (seed % 2 ? 0x5c4f44 : 0x4c525c);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, h, 18.5),
      new THREE.MeshLambertMaterial({ color: col })
    );
    body.position.y = h * 0.5;
    g.add(body);
    if (!isHill && !isCoast) {
      const winMat = new THREE.MeshStandardMaterial({ color: 0x303846, emissive: 0xffc864, emissiveIntensity: 0.25, roughness: 0.4 });
      for (let r = 0; r < 2; r++) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 14.0), winMat);
        strip.position.set(side > 0 ? -3.3 : 3.3, 3.2 + r * 3.4, 0);
        strip.userData.nightEmissive = true;
        g.add(strip);
      }
    }
    return g;
  }

  function buildModBackdrop(mod, zone, seed, side, stage) {
    const THREE = window.THREE;
    const zid = String((zone && zone.id) || '').toLowerCase();
    const sid = String((stage && stage.id) || '').toLowerCase();
    // Preserve natural coastal sea, lake & cliff backdrops ONLY on the sea/water side (side > 0);
    // allow real Blender & Gaon Banao 3D buildings on the city side (side < 0)!
    const isSeaSide = /clifton|dodarya|hanna/.test(zid) && side > 0;
    const isNatural = isSeaSide || /iqbal|bolan|urak|koh|daman|margalla|nathia|expressway|galiyat|ridge|valley/.test(zid);
    if (!isNatural && window.NFSEnvModels && window.NFSEnvModels.getBackdrop && (seed % 2 === 0)) {
      const glb = window.NFSEnvModels.getBackdrop(sid, seed);
      if (glb) {
        // All Blender env GLBs author their front facade on +Z (from Blender -Y):
        // rotate +90° on left-of-world (-X) to face +X, and -90° on right-of-world (+X) to face -X!
        const inner = glb.children[0] || glb;
        inner.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        const hScale = 0.86 + ((Math.abs(seed * 29) % 100) * 0.0038);
        glb.scale.set(0.96 + (seed % 2) * 0.12, hScale, 0.94 + (seed % 3) * 0.08);
        glb.userData._nfsEnvGLB = true;
        return glb;
      }
    }
    if (mod && typeof mod.buildBackdrop === 'function') {
      try {
        const m = mod.buildBackdrop(THREE, zone, { THREE, seed, zone, side, stage });
        if (m) return m;
      } catch (err) {
        console.warn('[NFSThreeRace] buildBackdrop failed:', err);
      }
    }
    return buildBackdropFallback(zone, seed, side, stage);
  }

  function buildModProp(mod, kind, seed, zone, side, stage) {
    const THREE = window.THREE;
    if (window.NFSEnvModels && window.NFSEnvModels.getProp) {
      const glb = window.NFSEnvModels.getProp(stage && stage.id, kind, seed);
      if (glb) {
        if (!glb.userData._isFoliageGLB) {
          const inner = glb.children[0] || glb;
          inner.rotation.y = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        }
        glb.userData.kind = kind;
        glb.userData._nfsEnvGLB = true;
        return glb;
      }
    }
    try {
      const m = mod.buildProp(THREE, kind, { THREE, seed, zone, side, stage });
      if (m) {
        m.userData.kind = kind;
        return m;
      }
    } catch (err) {
      console.warn('[NFSThreeRace] buildProp failed:', kind, err);
    }
    return buildPropMesh(kind, seed);
  }

  function clearStageMaps() {
    for (const pair of S.wsPropMap.values()) {
      if (pair.left) { S.scene.remove(pair.left); disposeObj(pair.left); }
      if (pair.right) { S.scene.remove(pair.right); disposeObj(pair.right); }
    }
    S.wsPropMap.clear();
    S.visibleProps.length = 0;

    for (const entry of S.wsLampMap.values()) {
      if (entry.obj) { S.scene.remove(entry.obj); disposeObj(entry.obj); }
    }
    S.wsLampMap.clear();
    S.visibleLamps.length = 0;

    for (const pair of S.wsBackdropMap.values()) {
      if (pair.left) { S.scene.remove(pair.left); disposeObj(pair.left); }
      if (pair.right) { S.scene.remove(pair.right); disposeObj(pair.right); }
    }
    S.wsBackdropMap.clear();
    S.visibleBackdrops.length = 0;
    S.smashedSet.clear();
    for (const fp of S.flyingProps) { if (fp.obj && fp.obj.parent) fp.obj.parent.remove(fp.obj); }
    S.flyingProps.length = 0;
    for (const db of S.debrisPool) { db.active = false; if (db.mesh) db.mesh.visible = false; }
    S.nightEmissiveMats.clear();
    if (S.chevronMat) S.nightEmissiveMats.add(S.chevronMat);
    if (S.delinCapMat) S.nightEmissiveMats.add(S.delinCapMat);

    for (const lm of S.landmarkPool) {
      if (lm.obj) { S.scene.remove(lm.obj); disposeObj(lm.obj); }
    }
    S.landmarkPool = [];
  }

  function buildPropMesh(kind, seed) {
    const THREE = window.THREE;
    if (window.NFSThreeShaders && window.NFSThreeShaders.makeFoliageTree && (kind === 'palm' || kind === 'pine' || kind === 'neem')) {
      return window.NFSThreeShaders.makeFoliageTree(THREE, kind, seed);
    }
    const g = new THREE.Group();
    if (kind === 'palm') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.30, 7.2, 7), new THREE.MeshLambertMaterial({ color: 0x5c4632 }));
      trunk.position.y = 3.6; trunk.rotation.z = (seed % 2 ? 0.07 : -0.06); g.add(trunk);
      const frondMat = new THREE.MeshLambertMaterial({ color: 0x224a2b, side: THREE.DoubleSide });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fr = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.6, 4), frondMat);
        fr.position.set(Math.cos(a) * 1.35, 6.7, Math.sin(a) * 1.35);
        fr.rotation.z = -Math.cos(a) * 1.25; fr.rotation.x = Math.sin(a) * 1.25;
        g.add(fr);
      }
    } else if (kind === 'neem') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 4.2, 7), new THREE.MeshLambertMaterial({ color: 0x3b2c1f }));
      trunk.position.y = 2.1; g.add(trunk);
      const crownMat = new THREE.MeshLambertMaterial({ color: 0x214025 });
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), crownMat); c1.position.y = 5.0; g.add(c1);
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), crownMat); c2.position.set(1.2, 4.4, 0.4); g.add(c2);
    } else if (kind === 'billboard') {
      const steel = new THREE.MeshLambertMaterial({ color: 0x3a3e46 });
      for (const sx of [-1.8, 1.8]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 0.25), steel);
        p.position.set(sx, 2.1, 0); g.add(p);
      }
      const texts = [['101 FM', 'PAKISTAN ZINDABAD'], ['CHAI DHABA', 'OPEN ALL NIGHT'], ['KARACHI GT', 'STREET RACING'], ['AUTO BAZAAR', 'GENUINE PARTS']];
      const pick = texts[Math.abs(seed) % texts.length];
      // Solid backing box + front-only mapped plane facing -Z!
      const backing = new THREE.Mesh(new THREE.BoxGeometry(6.9, 3.3, 0.22), steel);
      backing.position.set(0, 5.4, 0); g.add(backing);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.0), new THREE.MeshBasicMaterial({ map: makeBillboardTex(pick[0], pick[1]) }));
      face.position.set(0, 5.4, -0.14); face.rotation.y = Math.PI; g.add(face);
    } else if (kind === 'flag') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.4, 6), new THREE.MeshLambertMaterial({ color: 0x454a52 }));
      pole.position.y = 3.2; g.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.35), new THREE.MeshBasicMaterial({ map: makePakistanFlagTex(), side: THREE.DoubleSide }));
      flag.position.set(1.1, 5.65, 0); g.add(flag);
    } else if (kind === 'dhaba') {
      const hut = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 3.4), new THREE.MeshLambertMaterial({ color: 0x3b2d22 }));
      hut.position.y = 1.3; g.add(hut);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 4.2), new THREE.MeshLambertMaterial({ color: 0x6b4528 }));
      roof.position.y = 2.74; g.add(roof);
      // Warm fairy light bulbs under the awning
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });
      for (let i = -2; i <= 2; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), bulbMat);
        b.position.set(i * 1.1, 2.52, -2.0); g.add(b);
      }
    } else {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.6, 7), new THREE.MeshLambertMaterial({ color: 0x3a2a1e }));
      trunk.position.y = 1.8; g.add(trunk);
      const mat = new THREE.MeshLambertMaterial({ color: 0x1b3725 });
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1 - i * 0.45, 3.0, 7), mat);
        cone.position.y = 3.8 + i * 1.45; g.add(cone);
      }
    }
    g.userData.kind = kind;
    return g;
  }

  function makeRibbonGeo(segCount) {
    const THREE = window.THREE;
    const verts = new Float32Array((segCount + 1) * 2 * 3);
    const normals = new Float32Array((segCount + 1) * 2 * 3);
    const uvs = new Float32Array((segCount + 1) * 2 * 2);
    const idx = [];
    for (let i = 0; i <= segCount; i++) {
      normals[i * 6 + 1] = 1; normals[i * 6 + 4] = 1;
      uvs[i * 4 + 0] = 0; uvs[i * 4 + 1] = i * 0.5;
      uvs[i * 4 + 2] = 1; uvs[i * 4 + 3] = i * 0.5;
      if (i < segCount) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    return geo;
  }

  // ---------- Performance: device tier, adaptive resolution, shared resources ----------
  const PERF = {
    tier: 'med', resScale: 1, minScale: 0.67, ahead: 1, lampSkip: false, skyDetail: 64,
    ft: new Float32Array(60), fti: 0, ftn: 0, lastT: 0, lastChange: 0, evalCount: 0, floorStrikes: 0, fps: 0,
    dprCap: 1.5
  };
  const TIER_CFG = {
    low:  { dprCap: 1.0,  ahead: 0.5,  lampSkip: true,  propStep: 9, backdropStep: 16, skyDetail: 20, fogMul: 1.3, aa: false },
    med:  { dprCap: 1.5,  ahead: 0.78, lampSkip: false, propStep: 7, backdropStep: 12, skyDetail: 36, fogMul: 1.1, aa: false },
    high: { dprCap: 2.0,  ahead: 1.0,  lampSkip: false, propStep: 6, backdropStep: 12, skyDetail: 64, fogMul: 1.0, aa: true }
  };
  function applyTier(t) {
    PERF.tier = t;
    const c = TIER_CFG[t];
    PERF.dprCap = c.dprCap; PERF.ahead = c.ahead; PERF.lampSkip = c.lampSkip;
    PERF.propStep = c.propStep; PERF.backdropStep = c.backdropStep; PERF.skyDetail = c.skyDetail;
  }
  function detectTier() {
    const ua = navigator.userAgent || '';
    const mob = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform || ''));
    let score = mob ? 2 : 4;
    const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency || 4;
    if (mem) score += mem >= 8 ? 1 : mem <= 2 ? -2 : 0;
    score += cores >= 8 ? 1 : cores <= 2 ? -1 : 0;
    const px = (screen.width || 1280) * (screen.height || 720) * Math.pow(window.devicePixelRatio || 1, 2);
    if (px > 8e6) score -= 1;
    try {
      const c = document.createElement('canvas');
      const g = c.getContext('webgl') || c.getContext('experimental-webgl');
      const ext = g && g.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      if (/SwiftShader|llvmpipe|Software|Mali-4|Mali-T[0-6]|Adreno \(TM\) [2-4]\d\d|PowerVR SGX|VideoCore/i.test(r)) score -= 3;
      else if (/Mali-G[3-5]\d|Adreno \(TM\) 5\d\d|Apple GPU/i.test(r) && mob) score += 0;
      const lose = g && g.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    } catch (e) { /* ignore */ }
    return score <= 1 ? 'low' : score <= 3 ? 'med' : 'high';
  }
  function fit1080Dpr(w, h) {
    const cw = Math.max(1, w || window.innerWidth || 1280);
    const ch = Math.max(1, h || window.innerHeight || 720);
    const maxW = ch > cw ? 1080 : 1920;
    const maxH = ch > cw ? 1920 : 1080;
    return Math.min(maxW / cw, maxH / ch);
  }
  function effectiveDpr(w, h) {
    const dev = window.devicePixelRatio || 1;
    const max1080 = fit1080Dpr(w, h);
    const mobCap = S.isMob ? Math.min(1.5, PERF.dprCap) : PERF.dprCap;
    // Desktop high tier targets crisp 1080p even on 720p/900p screens, while strictly capping 1440p/4K at 1080p.
    const want = (!S.isMob && PERF.tier === 'high') ? max1080 : Math.min(dev, mobCap);
    const base = Math.min(want, max1080, mobCap);
    const scaled = Math.min(max1080, Math.max(0.5, base * PERF.resScale));
    return Math.floor(scaled * 1000) / 1000;
  }
  // Rolling frame-time average with hysteresis; never changes faster than every 2.5s.
  function perfFrame(nowMs) {
    const last = PERF.lastT; PERF.lastT = nowMs;
    if (!last) return;
    const d = nowMs - last;
    if (d > 250 || d <= 0) return; // tab switch / stall, ignore
    PERF.ft[PERF.fti] = d; PERF.fti = (PERF.fti + 1) % 60; if (PERF.ftn < 60) PERF.ftn++;
    if (PERF.ftn < 30) return;
    let sum = 0; for (let i = 0; i < PERF.ftn; i++) sum += PERF.ft[i];
    const avg = sum / PERF.ftn;
    PERF.fps = 1000 / avg;
    if (++PERF.evalCount % 20 !== 0 || nowMs - PERF.lastChange < 2500) return;
    if (avg > 24 && PERF.resScale > PERF.minScale + 0.001) {
      PERF.resScale = Math.max(PERF.minScale, PERF.resScale - 0.1); PERF.lastChange = nowMs; PERF.ftn = 0; PERF.fti = 0; PERF.floorStrikes = 0;
    } else if (avg > 24) {
      if (++PERF.floorStrikes >= 3 && PERF.tier !== 'low') { applyTier(PERF.tier === 'high' ? 'med' : 'low'); PERF.lastChange = nowMs; PERF.ftn = 0; PERF.fti = 0; PERF.floorStrikes = 0; }
    } else if (avg < 16.2 && PERF.resScale < 1) {
      PERF.resScale = Math.min(1, PERF.resScale + 0.05); PERF.lastChange = nowMs; PERF.ftn = 0; PERF.fti = 0;
    }
  }
  // Share identical geometries/materials across props (fewer VRAM objects, program/state switches).
  const _geoCache = new Map(), _matCache = new Map();
  function shareResources(root) {
    if (!root) return root;
    root.traverse(ch => {
      if (ch.geometry && ch.geometry.parameters && !ch.geometry.userData._nfsShared) {
        const g = ch.geometry;
        const key = g.type + JSON.stringify(g.parameters);
        const hit = _geoCache.get(key);
        if (hit) { if (hit !== g) { g.dispose(); ch.geometry = hit; } }
        else { g.userData._nfsShared = true; _geoCache.set(key, g); }
      }
      const m = ch.material;
      if (m && !Array.isArray(m) && !m.map && m.onBeforeCompile === window.THREE.Material.prototype.onBeforeCompile && !m.userData._nfsShared && !m.alphaMap && !m.emissiveMap && !m.vertexColors) {
        const neTag = (ch.userData && ch.userData.nightEmissive) ? '1' : '0';
        const key = [m.type, m.color && m.color.getHex(), m.emissive && m.emissive.getHex(), m.emissiveIntensity, m.roughness, m.metalness, m.opacity, m.transparent, m.side, m.flatShading, m.fog, m.depthWrite, neTag].join('|');
        const hit = _matCache.get(key);
        if (hit) { if (hit !== m) { m.dispose(); ch.material = hit; } }
        else { m.userData._nfsShared = true; if (neTag === '1') m.userData._nfsNightEmissive = true; _matCache.set(key, m); }
      }
      if (ch.userData && ch.userData.nightEmissive && ch.material) {
        const list = Array.isArray(ch.material) ? ch.material : [ch.material];
        for (const mat of list) {
          if (mat.userData) mat.userData._nfsNightEmissive = true;
          S.nightEmissiveMats.add(mat);
        }
      }
    });
    return root;
  }

  // Safely merge static sibling/nested meshes that share the same material into one BufferGeometry
  // to cut draw calls on multi-part props, lamps, and landmarks without altering visuals.
  function mergeStaticGroup(root) {
    const THREE = window.THREE;
    if (!root || !THREE || !THREE.BufferGeometry) return root;
    try {
      root.updateMatrixWorld(true);
      const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
      const buckets = new Map();
      root.traverse(ch => {
        if (!ch.isMesh || ch.isSkinnedMesh || ch.isInstancedMesh) return;
        if (ch.userData && (ch.userData.animated || ch.userData.keepSeparate || ch.userData.wheels)) return;
        if (!ch.geometry || !ch.material || Array.isArray(ch.material)) return;
        const pos = ch.geometry.attributes && ch.geometry.attributes.position;
        if (!pos || !pos.count) return;
        let list = buckets.get(ch.material);
        if (!list) { list = []; buckets.set(ch.material, list); }
        list.push(ch);
      });
      const tmpMat = new THREE.Matrix4();
      const tmpNormMat = new THREE.Matrix3();
      const v3 = new THREE.Vector3();
      for (const [mat, meshes] of buckets.entries()) {
        if (meshes.length < 2) continue;
        // Require consistent normal/uv presence across bucket for clean attribute merge
        const hasNorm = meshes.every(m => !!m.geometry.attributes.normal);
        const hasUv = meshes.every(m => !!m.geometry.attributes.uv);
        let totalVerts = 0;
        const prepared = [];
        for (const m of meshes) {
          const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
          const pAttr = g.attributes.position;
          if (!pAttr) continue;
          totalVerts += pAttr.count;
          prepared.push({ mesh: m, geo: g, tempGeo: g !== m.geometry });
        }
        if (prepared.length < 2 || totalVerts === 0) {
          for (const it of prepared) if (it.tempGeo) it.geo.dispose();
          continue;
        }
        const posOut = new Float32Array(totalVerts * 3);
        const normOut = hasNorm ? new Float32Array(totalVerts * 3) : null;
        const uvOut = hasUv ? new Float32Array(totalVerts * 2) : null;
        let off = 0;
        for (const it of prepared) {
          tmpMat.multiplyMatrices(rootInv, it.mesh.matrixWorld);
          if (normOut) tmpNormMat.getNormalMatrix(tmpMat);
          const pA = it.geo.attributes.position;
          const nA = normOut ? it.geo.attributes.normal : null;
          const uA = uvOut ? it.geo.attributes.uv : null;
          for (let i = 0; i < pA.count; i++) {
            v3.fromBufferAttribute(pA, i).applyMatrix4(tmpMat);
            const o3 = (off + i) * 3;
            posOut[o3] = v3.x; posOut[o3 + 1] = v3.y; posOut[o3 + 2] = v3.z;
            if (normOut && nA) {
              v3.fromBufferAttribute(nA, i).applyMatrix3(tmpNormMat).normalize();
              normOut[o3] = v3.x; normOut[o3 + 1] = v3.y; normOut[o3 + 2] = v3.z;
            }
            if (uvOut && uA) {
              const o2 = (off + i) * 2;
              uvOut[o2] = uA.getX(i); uvOut[o2 + 1] = uA.getY(i);
            }
          }
          off += pA.count;
          if (it.tempGeo) it.geo.dispose();
        }
        const mergedGeo = new THREE.BufferGeometry();
        mergedGeo.setAttribute('position', new THREE.BufferAttribute(posOut, 3));
        if (normOut) mergedGeo.setAttribute('normal', new THREE.BufferAttribute(normOut, 3));
        if (uvOut) mergedGeo.setAttribute('uv', new THREE.BufferAttribute(uvOut, 2));
        mergedGeo.computeBoundingSphere();
        const mergedMesh = new THREE.Mesh(mergedGeo, mat);
        for (const it of prepared) {
          if (it.mesh.parent) it.mesh.parent.remove(it.mesh);
          if (it.mesh.geometry && !it.mesh.geometry.userData._nfsShared) it.mesh.geometry.dispose();
        }
        root.add(mergedMesh);
      }
    } catch (e) { /* keep original meshes on any unexpected geometry layout */ }
    return root;
  }

  function optimizeProp(root) {
    shareResources(root);
    mergeStaticGroup(root);
    return root;
  }

  function teardownForRestore() {
    window.StreetLife?.dispose();
    disposeEnvDetails();
    try { if (S.postFx) S.postFx.dispose(); } catch (e) { /* ignore */ }
    try { if (S.envTex) S.envTex.dispose(); } catch (e) { /* ignore */ }
    try { if (S.renderer) S.renderer.dispose(); } catch (e) { /* ignore */ }
    if (S.canvas && S.canvas.parentNode) S.canvas.parentNode.removeChild(S.canvas);
    if (S.overlayCanvas && S.overlayCanvas.parentNode) S.overlayCanvas.parentNode.removeChild(S.overlayCanvas);
    S.renderer = null; S.scene = null; S.camera = null; S.canvas = null; S.overlayCanvas = null; S.overlayCtx = null;
    S.postFx = null;
    S.envTex = null; S.stageKey = ''; S.playerKey = ''; S.playerGroup = null; S.gantryGroup = null;
    S.rivalPool = []; S.trafficMap.clear(); S.propPool = []; S.lampPool = []; S.hazardPool = []; S.potholePool = []; S.chevronPool = [];
    S.rivalPips = [];
    S.wsPropMap.clear(); S.wsLampMap.clear(); S.wsBackdropMap.clear();
    S.visibleProps.length = 0; S.visibleLamps.length = 0; S.visibleBackdrops.length = 0; S.nightEmissiveMats.clear();
    S.landmarkPool = [];
    S.billboardCache.clear(); S.lastTrackN = 0; S.lastW = 0; S.lastH = 0; S.lastDpr = 0;
    S.rainLines = null; S.lastFov = 0; S.frustum = null; S.projScreenMat = null; S.tmpSphere = null;
    S.hazardGeo = null; S.hazardMat = null; S.baseFogDensity = 0; S.baseFogFar = 0;
    S.potholeGeo = null; S.potholeRimGeo = null; S.potholeDryMat = null; S.potholeMudMat = null; S.potholeRimMat = null;
    S.chevronGeo = null; S.chevronPoleGeo = null; S.chevronPoleMat = null; S.chevronMat = null;
    S.sunOrb = null; S.sunHalo = null; S.moonOrb = null; S.starPoints = null; S.playerHeadGlow = null;
    S.todColors = null; S.dayNightCfg = null; S.lastNightFac = -1;
    _geoCache.clear(); _matCache.clear();
    PERF.lastT = 0; PERF.ftn = 0; PERF.fti = 0;
    S.ok = false;
  }

  function ensureInit() {
    if (S.ok) return true;
    if (S.lost) return false;
    if (!PERF.detected) { PERF.detected = true; applyTier(detectTier()); }
    if (!isSupported()) return false;
    const THREE = window.THREE;

    try {
      const canvas = document.createElement('canvas');
      canvas.id = 'threeRaceCanvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:none;pointer-events:none;z-index:6;';
      const overlay = document.createElement('canvas');
      overlay.id = 'threeRaceOverlay';
      overlay.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:none;pointer-events:none;z-index:7;';
      const app = document.getElementById('app');
      document.body.insertBefore(canvas, app || null);
      document.body.insertBefore(overlay, app || null);

      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); S.ok = false; S.lost = true; }, false);
      canvas.addEventListener('webglcontextrestored', () => { teardownForRestore(); S.lost = false; }, false);

      const isMob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      const glOpts = {
        antialias: !isMob && TIER_CFG[PERF.tier].aa,
        alpha: false,
        depth: true,
        stencil: false,
        powerPreference: isMob ? 'default' : 'high-performance',
        failIfMajorPerformanceCaveat: false
      };
      // Try WebGL2/default first; fall back explicitly to WebGL1 on older/restricted Android WebViews
      let gl = canvas.getContext('webgl2', glOpts)
            || canvas.getContext('webgl', glOpts)
            || canvas.getContext('experimental-webgl', glOpts);
      if (!gl) {
        _lastError = 'WebGL disabled in browser/WebView';
        S.ok = false;
        return false;
      }
      const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: glOpts.antialias, powerPreference: glOpts.powerPreference });
      S.isMob = isMob;
      const dpr = effectiveDpr();
      renderer.setPixelRatio(dpr);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      if (PERF.tier !== 'low' && renderer.shadowMap) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.2, 1000);

      const hemi = new THREE.HemisphereLight(0xdfefff, 0x223240, 0.55);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xfff0d2, 2.35);
      sun.position.set(28, 42, 36);
      if (PERF.tier !== 'low' && sun.shadow && sun.shadow.camera) {
        const sm = PERF.tier === 'high' ? 2048 : 512;
        sun.castShadow = true;
        sun.shadow.mapSize.set(sm, sm);
        sun.shadow.camera.left = -28; sun.shadow.camera.right = 28;
        sun.shadow.camera.top = 28; sun.shadow.camera.bottom = -28;
        sun.shadow.camera.near = 2; sun.shadow.camera.far = 140;
        sun.shadow.bias = -0.0006;
        sun.shadow.normalBias = 0.08;
        sun.shadow.radius = 3.2;
      }
      scene.add(sun);

      // Physically-inspired GLSL atmospheric sky dome (falls back to 360° sky cylinder)
      const skyMesh = (window.NFSThreeShaders && window.NFSThreeShaders.makeAtmosphericSkyMesh)
        ? window.NFSThreeShaders.makeAtmosphericSkyMesh(THREE)
        : (function () {
            const skyGeo = new THREE.CylinderGeometry(480, 480, 420, PERF.skyDetail, 1, true);
            const m = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side: THREE.BackSide }));
            m.position.set(0, 78, 0);
            return m;
          })();
      scene.add(skyMesh);

      const groundMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1800, 1800),
        new THREE.MeshLambertMaterial({ color: 0x2e3124 })
      );
      groundMesh.rotation.x = -Math.PI / 2;
      groundMesh.position.y = -2.0;
      scene.add(groundMesh);

      const roadGeo = makeRibbonGeo(TOTAL_SEGS);
      const roadMat = new THREE.MeshStandardMaterial({ map: makeRoadTexture(false), roughness: 0.78, metalness: 0.08, side: THREE.DoubleSide });
      const roadMesh = new THREE.Mesh(roadGeo, roadMat);
      roadMesh.frustumCulled = false;
      roadMesh.receiveShadow = true;
      scene.add(roadMesh);

      const leftRumbleGeo = makeRibbonGeo(TOTAL_SEGS);
      const rightRumbleGeo = makeRibbonGeo(TOTAL_SEGS);
      const rumbleMat = new THREE.MeshLambertMaterial({ map: makeRumbleTexture('#f0e6ce', '#b82a30'), side: THREE.DoubleSide });
      const leftRumble = new THREE.Mesh(leftRumbleGeo, rumbleMat);
      const rightRumble = new THREE.Mesh(rightRumbleGeo, rumbleMat);
      leftRumble.frustumCulled = false; rightRumble.frustumCulled = false;
      scene.add(leftRumble); scene.add(rightRumble);

      const lampPool = [];
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x383c44, metalness: 0.5, roughness: 0.6 });
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd584 });
      const poleGeo = new THREE.BoxGeometry(0.18, 6.2, 0.18), armGeo = new THREE.BoxGeometry(1.7, 0.14, 0.14), bulbGeo = new THREE.BoxGeometry(0.45, 0.16, 0.28);
      for (const o of [poleMat, bulbMat, poleGeo, armGeo, bulbGeo]) o.userData._nfsShared = true;
      for (let i = 0; i < 16; i++) {
        const lg = new THREE.Group();
        const pole = new THREE.Mesh(poleGeo, poleMat); pole.position.y = 3.1; lg.add(pole);
        const arm = new THREE.Mesh(armGeo, poleMat); arm.position.set(0.75, 6.1, 0); lg.add(arm);
        const bulb = new THREE.Mesh(bulbGeo, bulbMat); bulb.position.set(1.45, 5.98, 0); lg.add(bulb);
        lg.visible = false; scene.add(lg); lampPool.push(lg);
      }

      const rainCount = PERF.tier === 'low' ? 120 : PERF.tier === 'med' ? 240 : 360;
      const rPos = new Float32Array(rainCount * 6);
      for (let i = 0; i < rainCount; i++) {
        const rx = (Math.random() - 0.5) * 65, ry = Math.random() * 26, rz = Math.random() * 75 - 6;
        rPos[i * 6 + 0] = rx; rPos[i * 6 + 1] = ry; rPos[i * 6 + 2] = rz;
        rPos[i * 6 + 3] = rx - 0.22; rPos[i * 6 + 4] = ry - 1.5; rPos[i * 6 + 5] = rz - 0.65;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
      const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xd4ecff, transparent: true, opacity: 0.58 }));
      rainLines.visible = false; scene.add(rainLines);

      S.ok = true;
      S.canvas = canvas;
      S.overlayCanvas = overlay;
      S.overlayCtx = overlay.getContext('2d');
      S.renderer = renderer;
      S.scene = scene;
      S.camera = camera;
      S.hemi = hemi;
      S.sun = sun;
      S.skyMesh = skyMesh;
      S.groundMesh = groundMesh;
      S.roadGeo = roadGeo;
      S.roadMat = roadMat;
      S.postFx = window.NFSThreePostFX ? window.NFSThreePostFX.create(renderer) : null;
      S.leftRumbleGeo = leftRumbleGeo;
      S.rightRumbleGeo = rightRumbleGeo;
      S.rumbleMat = rumbleMat;
      S.lampPool = lampPool;
      S.rainLines = rainLines;
      S.lastDpr = dpr;
      S.isMob = isMob;
      S.tmpVec = new THREE.Vector3();
      S.frustum = new THREE.Frustum();
      S.projScreenMat = new THREE.Matrix4();
      S.tmpSphere = new THREE.Sphere();
      S.hazardPool = [];
      S.hazardGeo = new THREE.DodecahedronGeometry(1, 0);
      S.hazardGeo.userData._nfsShared = true;
      S.hazardMat = new THREE.MeshLambertMaterial({ color: 0x6b6156, flatShading: true });
      S.hazardMat.userData._nfsShared = true;

      // Pooled 3D road pothole decals (high-contrast pale crumbled rim + deep core so readable at speed)
      S.potholePool = [];
      S.potholeGeo = new THREE.CircleGeometry(1, 10);
      S.potholeGeo.rotateX(-Math.PI / 2);
      S.potholeGeo.userData._nfsShared = true;
      S.potholeRimGeo = new THREE.RingGeometry(0.82, 1.32, 10);
      S.potholeRimGeo.rotateX(-Math.PI / 2);
      S.potholeRimGeo.userData._nfsShared = true;
      S.potholeDryMat = new THREE.MeshLambertMaterial({ color: 0x090a0d, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      S.potholeMudMat = new THREE.MeshStandardMaterial({ color: 0x1d1711, roughness: 0.12, metalness: 0.45, emissive: 0x1c2836, emissiveIntensity: 0.18, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      S.potholeRimMat = new THREE.MeshLambertMaterial({ color: 0xa4967d, emissive: 0x262119, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      S.potholeDryMat.userData._nfsShared = true; S.potholeMudMat.userData._nfsShared = true; S.potholeRimMat.userData._nfsShared = true;

      // Pooled 3D outside-corner reflective chevron signboards
      const chCv = document.createElement('canvas'); chCv.width = 128; chCv.height = 96;
      const chc = chCv.getContext('2d');
      chc.fillStyle = '#181a1f'; chc.fillRect(0, 0, 128, 96);
      chc.strokeStyle = '#ffbf36'; chc.lineWidth = 5; chc.strokeRect(3, 3, 122, 90);
      chc.fillStyle = '#ffbf36';
      chc.beginPath(); chc.moveTo(28, 12); chc.lineTo(66, 12); chc.lineTo(104, 48); chc.lineTo(66, 84); chc.lineTo(28, 84); chc.lineTo(66, 48); chc.closePath(); chc.fill();
      const chTex = new THREE.CanvasTexture(chCv); chTex._nfsOwned = true;
      S.chevronPool = [];
      S.chevronGeo = new THREE.BoxGeometry(1.45, 1.05, 0.08);
      S.chevronGeo.userData._nfsShared = true;
      S.chevronPoleGeo = new THREE.CylinderGeometry(0.055, 0.065, 1.9, 6);
      S.chevronPoleGeo.userData._nfsShared = true;
      S.chevronPoleMat = new THREE.MeshLambertMaterial({ color: 0x565a62 });
      S.chevronPoleMat.userData._nfsShared = true;
      S.chevronMat = new THREE.MeshStandardMaterial({ map: chTex, emissiveMap: chTex, emissive: 0xffd058, emissiveIntensity: 0.48, roughness: 0.35, metalness: 0.1 });
      S.chevronMat.userData._nfsShared = true;
      S.nightEmissiveMats.add(S.chevronMat);
      for (let i = 0; i < 12; i++) {
        const g = new THREE.Group();
        const pole = new THREE.Mesh(S.chevronPoleGeo, S.chevronPoleMat); pole.position.y = 0.95;
        const board = new THREE.Mesh(S.chevronGeo, S.chevronMat); board.position.y = 1.68;
        g.add(pole); g.add(board); g.visible = false;
        scene.add(g); S.chevronPool.push(g);
      }

      // Celestial Day-to-Night rig: Sun orb + additive halo + Moon orb + Night starfield + Headlight ground glow
      const haloCv = document.createElement('canvas'); haloCv.width = 128; haloCv.height = 128;
      const hc = haloCv.getContext('2d');
      const hg = hc.createRadialGradient(64, 64, 4, 64, 64, 64);
      hg.addColorStop(0, 'rgba(255,244,210,0.95)');
      hg.addColorStop(0.35, 'rgba(255,190,110,0.45)');
      hg.addColorStop(1, 'rgba(255,120,60,0)');
      hc.fillStyle = hg; hc.fillRect(0, 0, 128, 128);
      const haloTex = new THREE.CanvasTexture(haloCv); haloTex._nfsOwned = true;
      S.sunOrb = new THREE.Mesh(new THREE.SphereGeometry(16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff2c8, fog: false }));
      S.sunHalo = new THREE.Mesh(new THREE.PlaneGeometry(92, 92), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      S.sunOrb.add(S.sunHalo);
      S.sunOrb.position.set(-80, 150, 410);
      scene.add(S.sunOrb);

      S.moonOrb = new THREE.Mesh(new THREE.SphereGeometry(11, 12, 10), new THREE.MeshBasicMaterial({ color: 0xdce8ff, fog: false }));
      S.moonOrb.position.set(110, -40, 410);
      S.moonOrb.visible = false;
      scene.add(S.moonOrb);

      const starCount = PERF.tier === 'low' ? 90 : 210;
      const sPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const a = (i * 2.399963) % (Math.PI * 2);
        const el = 0.14 + ((i * 73) % 100) / 100 * 0.72;
        const r = 445;
        sPos[i * 3] = Math.cos(a) * Math.cos(el) * r;
        sPos[i * 3 + 1] = Math.sin(el) * r;
        sPos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * r;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      S.starPoints = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xeef4ff, size: 3.4, transparent: true, opacity: 0, fog: false, depthWrite: false }));
      S.starPoints.visible = false;
      scene.add(S.starPoints);

      // Realistic twin-beam asymmetric halogen low-beam road pool for dusk/night
      const beamCv = document.createElement('canvas'); beamCv.width = 256; beamCv.height = 256;
      const bc = beamCv.getContext('2d');
      bc.clearRect(0, 0, 256, 256);
      bc.globalCompositeOperation = 'lighter';
      for (const [cx, spread] of [[96, 62], [160, 62]]) {
        const rg = bc.createRadialGradient(cx, 240, 4, cx, 118, spread * 1.9);
        rg.addColorStop(0.0, 'rgba(255,244,214,0.82)');
        rg.addColorStop(0.28, 'rgba(255,232,185,0.34)');
        rg.addColorStop(0.65, 'rgba(255,218,162,0.08)');
        rg.addColorStop(1.0, 'rgba(255,210,150,0.0)');
        bc.fillStyle = rg;
        bc.save();
        bc.translate(cx, 240);
        bc.scale(0.68, 1.95);
        bc.beginPath(); bc.arc(0, -60, 74, 0, Math.PI * 2); bc.fill();
        bc.restore();
      }
      // Smooth longitudinal fade to zero at bumper & horizon tip
      bc.globalCompositeOperation = 'destination-in';
      const fadeY = bc.createLinearGradient(0, 256, 0, 0);
      fadeY.addColorStop(0.0, 'rgba(255,255,255,0)');
      fadeY.addColorStop(0.10, 'rgba(255,255,255,0.95)');
      fadeY.addColorStop(0.58, 'rgba(255,255,255,0.42)');
      fadeY.addColorStop(1.0, 'rgba(255,255,255,0)');
      bc.fillStyle = fadeY;
      bc.fillRect(0, 0, 256, 256);
      const beamTex = new THREE.CanvasTexture(beamCv); beamTex._nfsOwned = true;
      const beamGeo = new THREE.PlaneGeometry(6.8, 22); beamGeo.rotateX(-Math.PI / 2);
      S.playerHeadGlow = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
      S.playerHeadGlow.visible = false;
      scene.add(S.playerHeadGlow);

      S.todColors = {
        skyDay: new THREE.Color(0xffffff),
        skyDusk: new THREE.Color(0xffb880),
        skyNight: new THREE.Color(0x283558),
        bgDay: new THREE.Color(0x0b1330),
        bgDusk: new THREE.Color(0x4a2538),
        bgNight: new THREE.Color(0x060916),
        fogDay: new THREE.Color(0x6c5a52),
        fogDusk: new THREE.Color(0x88483c),
        fogNight: new THREE.Color(0x0d1224),
        sunDay: new THREE.Color(0xffe0ad),
        sunDusk: new THREE.Color(0xff7e3a),
        sunNight: new THREE.Color(0x526ea8),
        hemiDay: new THREE.Color(0xdce8ff),
        hemiNight: new THREE.Color(0x223056),
        tmp1: new THREE.Color(),
        tmp2: new THREE.Color()
      };
      S.lastNightFac = -1;

      // Grounded environment pools: shoulder berms, instanced grass tufts, drainage grates,
      // reflector delineators, far misty rain curtain, puddle splashes, dust motes, fireflies,
      // valley mist wisps, and sodium-lamp glow halos (tier-aware for smooth 60 fps!)
      S.tmpObj = new THREE.Object3D();
      S.tmpColor = new THREE.Color();
      S.tmpColor2 = new THREE.Color();

      S.leftBermGeo = makeRibbonGeo(TOTAL_SEGS);
      S.rightBermGeo = makeRibbonGeo(TOTAL_SEGS);
      S.bermMat = new THREE.MeshLambertMaterial({ map: makeBermTexture('#5f5648'), side: THREE.DoubleSide });
      const leftBerm = new THREE.Mesh(S.leftBermGeo, S.bermMat);
      const rightBerm = new THREE.Mesh(S.rightBermGeo, S.bermMat);
      leftBerm.frustumCulled = false; rightBerm.frustumCulled = false;
      leftBerm.receiveShadow = true; rightBerm.receiveShadow = true;
      scene.add(leftBerm); scene.add(rightBerm);

      // 3D Instanced Grass Tufts / Coastal Grass / Arid Scrub (1 draw call!)
      const grassCap = PERF.tier === 'low' ? 140 : PERF.tier === 'med' ? 280 : 460;
      const grassGeo = makeGrassTuftGeometry();
      S.grassMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide });
      S.grassMesh = new THREE.InstancedMesh(grassGeo, S.grassMat, grassCap);
      S.grassMesh.count = 0;
      S.grassMesh.frustumCulled = false;
      S.grassMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // Pre-initialize instanceColor buffer so setColorAt never reallocates mid-race
      S.grassMesh.setColorAt(0, new THREE.Color(0xffffff));
      scene.add(S.grassMesh);

      // Curbside Iron Drainage Grates (1 draw call, flush in road gutter)
      const grateCap = PERF.tier === 'low' ? 14 : PERF.tier === 'med' ? 24 : 34;
      const grateGeo = new THREE.PlaneGeometry(0.62, 1.15);
      grateGeo.rotateX(-Math.PI / 2);
      S.grateMat = new THREE.MeshStandardMaterial({
        map: makeGrateTexture(), roughness: 0.55, metalness: 0.68,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      S.grateMesh = new THREE.InstancedMesh(grateGeo, S.grateMat, grateCap);
      S.grateMesh.count = 0;
      S.grateMesh.frustumCulled = false;
      S.grateMesh.renderOrder = 1;
      S.grateMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(S.grateMesh);

      // Slim Highway Reflector Delineator Posts along outer shoulder berm (2 draw calls total)
      const delinCap = PERF.tier === 'low' ? 30 : PERF.tier === 'med' ? 52 : 76;
      const delinPostGeo = new THREE.BoxGeometry(0.11, 0.88, 0.08);
      const delinPostMat = new THREE.MeshLambertMaterial({ color: 0xd8d4ca });
      const delinTipGeo = new THREE.BoxGeometry(0.125, 0.16, 0.095);
      S.delinCapMat = new THREE.MeshStandardMaterial({
        color: 0xffb83c, emissive: 0xffa028, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.2
      });
      S.nightEmissiveMats.add(S.delinCapMat);
      S.delinPostMesh = new THREE.InstancedMesh(delinPostGeo, delinPostMat, delinCap);
      S.delinCapMesh = new THREE.InstancedMesh(delinTipGeo, S.delinCapMat, delinCap);
      S.delinPostMesh.count = 0; S.delinCapMesh.count = 0;
      S.delinPostMesh.frustumCulled = false; S.delinCapMesh.frustumCulled = false;
      S.delinPostMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      S.delinCapMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(S.delinPostMesh); scene.add(S.delinCapMesh);

      // Far misty angled rain curtain (layered depth behind close fast streaks)
      const rainFarCount = PERF.tier === 'low' ? 80 : PERF.tier === 'med' ? 165 : 260;
      const rfPos = new Float32Array(rainFarCount * 6);
      for (let i = 0; i < rainFarCount; i++) {
        const rx = (Math.random() - 0.5) * 110, ry = Math.random() * 34, rz = 12 + Math.random() * 115;
        rfPos[i * 6 + 0] = rx; rfPos[i * 6 + 1] = ry; rfPos[i * 6 + 2] = rz;
        rfPos[i * 6 + 3] = rx - 0.35; rfPos[i * 6 + 4] = ry - 2.6; rfPos[i * 6 + 5] = rz - 0.5;
      }
      const rainFarGeo = new THREE.BufferGeometry();
      rainFarGeo.setAttribute('position', new THREE.BufferAttribute(rfPos, 3));
      S.rainFarLines = new THREE.LineSegments(rainFarGeo, new THREE.LineBasicMaterial({ color: 0xa8c6df, transparent: true, opacity: 0.28, depthWrite: false }));
      S.rainFarLines.visible = false;
      scene.add(S.rainFarLines);

      // Wet-road puddle splash rings ahead of car (pooled shared geometry + texture)
      S.splashGeo = new THREE.PlaneGeometry(1, 1);
      S.splashGeo.rotateX(-Math.PI / 2);
      S.splashGeo.userData._nfsShared = true;
      S.splashTex = makeSplashRingTexture();
      S.splashPool = [];
      const splashCap = PERF.tier === 'low' ? 8 : PERF.tier === 'med' ? 16 : 24;
      for (let i = 0; i < splashCap; i++) {
        const smat = new THREE.MeshBasicMaterial({ map: S.splashTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
        const sm = new THREE.Mesh(S.splashGeo, smat);
        sm.visible = false;
        sm.renderOrder = 3;
        scene.add(sm);
        S.splashPool.push({
          mesh: sm,
          life: (i / splashCap) % 1,
          speed: 1.65 + (i % 5) * 0.28,
          lat: ((seeded01(i, 11) - 0.5) * 1.72),
          dist: 3 + seeded01(i, 29) * 34,
          rad: 0.42 + seeded01(i, 47) * 0.55
        });
      }

      // Soft shared textures for dust motes, fireflies, lamp halos, and valley mist wisps
      S.softGlowTex = makeSoftGlowTexture('rgba(255,244,206,0.96)', 'rgba(255,194,108,0.40)', 'rgba(255,130,50,0)');
      S.mistTex = makeSoftGlowTexture('rgba(218,228,236,0.42)', 'rgba(198,210,222,0.20)', 'rgba(180,196,212,0)');

      // Golden floating dust motes (Peshawar, Quetta, Karachi sunset / dust squalls)
      const dustCap = PERF.tier === 'low' ? 40 : PERF.tier === 'med' ? 85 : 140;
      const dPos = new Float32Array(dustCap * 3);
      S.dustSeeds = new Float32Array(dustCap * 3);
      for (let i = 0; i < dustCap; i++) {
        const sx0 = (seeded01(i, 3) - 0.5) * 52;
        const sy0 = 0.8 + seeded01(i, 7) * 9.5;
        const sz0 = 2 + seeded01(i, 13) * 68;
        dPos[i * 3] = sx0; dPos[i * 3 + 1] = sy0; dPos[i * 3 + 2] = sz0;
        S.dustSeeds[i * 3] = sx0; S.dustSeeds[i * 3 + 1] = sy0; S.dustSeeds[i * 3 + 2] = sz0;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      S.dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({
        map: S.softGlowTex, color: 0xffd29a, size: 0.16, transparent: true, opacity: 0.18,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: true
      }));
      S.dustPoints.visible = false;
      scene.add(S.dustPoints);

      // Warm twilight fireflies along lush verdant shoulders (Murree, Islamabad, Lahore)
      const ffCap = PERF.tier === 'low' ? 16 : PERF.tier === 'med' ? 32 : 54;
      const ffPos = new Float32Array(ffCap * 3);
      S.fireflySeeds = new Float32Array(ffCap * 3);
      for (let i = 0; i < ffCap; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const fx0 = side * (ROAD_HALF_W + 1.8 + seeded01(i, 61) * 9.5);
        const fy0 = 0.6 + seeded01(i, 67) * 3.8;
        const fz0 = 3 + seeded01(i, 71) * 58;
        ffPos[i * 3] = fx0; ffPos[i * 3 + 1] = fy0; ffPos[i * 3 + 2] = fz0;
        S.fireflySeeds[i * 3] = fx0; S.fireflySeeds[i * 3 + 1] = fy0; S.fireflySeeds[i * 3 + 2] = fz0;
      }
      const ffGeo = new THREE.BufferGeometry();
      ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
      S.fireflyPoints = new THREE.Points(ffGeo, new THREE.PointsMaterial({
        map: S.softGlowTex, color: 0xffea7c, size: 0.48, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: true
      }));
      S.fireflyPoints.visible = false;
      scene.add(S.fireflyPoints);

      // Drifting translucent valley mist wisps (Murree & foggy conditions)
      S.mistGeo = new THREE.PlaneGeometry(24, 9);
      S.mistGeo.userData._nfsShared = true;
      S.mistMat = new THREE.MeshBasicMaterial({ map: S.mistTex, transparent: true, opacity: 0.24, depthWrite: false, fog: false, side: THREE.DoubleSide });
      S.mistMat.userData._nfsShared = true;
      S.mistPool = [];
      const mistCap = PERF.tier === 'low' ? 5 : PERF.tier === 'med' ? 9 : 13;
      for (let i = 0; i < mistCap; i++) {
        const mm = new THREE.Mesh(S.mistGeo, S.mistMat);
        mm.visible = false;
        scene.add(mm);
        S.mistPool.push({
          mesh: mm,
          side: i % 2 === 0 ? -1 : 1,
          offX: 11 + seeded01(i, 83) * 18,
          offY: 1.6 + seeded01(i, 89) * 4.8,
          baseZ: 14 + i * 9.5,
          phase: seeded01(i, 97) * Math.PI * 2
        });
      }

      // Subtle tight warm additive streetlamp glow halos near closest lamps at dusk/night
      const lhCv = document.createElement('canvas'); lhCv.width = 128; lhCv.height = 128;
      const lhc = lhCv.getContext('2d');
      const lhg = lhc.createRadialGradient(64, 64, 1, 64, 64, 58);
      lhg.addColorStop(0.0,  'rgba(255,244,212,0.88)');
      lhg.addColorStop(0.22, 'rgba(255,204,122,0.34)');
      lhg.addColorStop(0.52, 'rgba(255,152,68,0.08)');
      lhg.addColorStop(0.82, 'rgba(255,118,36,0.0)');
      lhc.fillStyle = lhg; lhc.fillRect(0, 0, 128, 128);
      S.lampHaloTex = new THREE.CanvasTexture(lhCv);
      S.lampHaloTex._nfsOwned = true;
      S.lampHaloGeo = new THREE.PlaneGeometry(1.85, 1.85);
      S.lampHaloGeo.userData._nfsShared = true;
      S.lampHaloMat = new THREE.MeshBasicMaterial({
        map: S.lampHaloTex, color: 0xffd288, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: true
      });
      S.lampHaloMat.userData._nfsShared = true;
      S.lampHaloPool = [];
      const haloCap = PERF.tier === 'low' ? 6 : PERF.tier === 'med' ? 12 : 18;
      for (let i = 0; i < haloCap; i++) {
        const hm = new THREE.Mesh(S.lampHaloGeo, S.lampHaloMat);
        hm.visible = false;
        scene.add(hm);
        S.lampHaloPool.push(hm);
      }

      return true;
    } catch (err) {
      console.warn('[NFSThreeRace] WebGL init failed:', err);
      S.ok = false;
      return false;
    }
  }

  function resetDestructibles() {
    S.smashedSet.clear();
    for (const fp of S.flyingProps) { if (fp.obj && fp.obj.parent) fp.obj.parent.remove(fp.obj); }
    S.flyingProps.length = 0;
    for (const db of S.debrisPool) { db.active = false; if (db.mesh) db.mesh.visible = false; }
    S.lastPz = null;
    S.totalZ = 0;
    try { window.StreetLife && window.StreetLife.reset && window.StreetLife.reset(); } catch (e) {}
  }

  function applyStage(stage) {
    const key = stage.id || 'default';
    if (S.stageKey === key) return;
    S.stageKey = key;
    S.envModelVer = (window.NFSEnvModels && window.NFSEnvModels.getVersion) ? (window.NFSEnvModels.getVersion(key) || 0) : 0;
    if (window.NFSEnvModels && window.NFSEnvModels.preload) {
      try { window.NFSEnvModels.preload(key); } catch (e) {}
    }
    S.camX = 0; S.camLookX = 0; S.camRoll = 0; S.skyYaw = 0;
    S.lastPz = null; S.totalZ = 0;
    const p = stage.palette || {};
    const isRain = stage.weather === 'rain';

    // Dispose old stage resources cleanly
    if (S.skyMesh.material && S.skyMesh.material.map) S.skyMesh.material.map.dispose();
    if (S.groundMesh.material.map) S.groundMesh.material.map.dispose();
    if (S.roadMat.map) S.roadMat.map.dispose();
    if (S.roadMat.normalMap) { S.roadMat.normalMap.dispose(); S.roadMat.normalMap = null; }
    if (S.roadMat.roughnessMap) { S.roadMat.roughnessMap.dispose(); S.roadMat.roughnessMap = null; }
    if (S.rumbleMat.map) S.rumbleMat.map.dispose();
    if (S.envTex) S.envTex.dispose();

    S.envTex = makeStageEnv(S.renderer, stage);
    S.scene.environment = S.envTex;
    S.scene.background = new window.THREE.Color((p.sky && p.sky[0]) || '#0b1330');
    if (S.skyMesh.userData && S.skyMesh.userData.isAtmosphericSky && S.skyMesh.material.uniforms) {
      const u = S.skyMesh.material.uniforms;
      const sk = p.sky || ['#131b3d', '#7b3f6e', '#f2a65a'];
      u.uSkyTop.value.set(sk[0] || '#131b3d');
      u.uSkyMid.value.set(sk[1] || sk[0] || '#7b3f6e');
      u.uSkyHor.value.set(sk[2] || p.haze || '#f2a65a');
      u.uSunColor.value.set(p.sun || '#ffd27a');
      u.uCloudDensity.value = isRain ? 0.85 : stage.weather === 'dust' ? 0.52 : 0.36;
    } else {
      S.skyMesh.material.map = makeStageSkyTexture(stage);
      S.skyMesh.material.needsUpdate = true;
    }
    const fogCol = p.fog || p.haze || '#6c5a52';
    S.baseFogDensity = (isRain ? 0.0068 : 0.0036) * TIER_CFG[PERF.tier].fogMul;
    S.baseFogFar = isRain ? 185 : 310;
    if (PERF.tier === 'low') {
      S.scene.fog = new window.THREE.Fog(fogCol, 28, S.baseFogFar);
    } else {
      S.scene.fog = new window.THREE.FogExp2(fogCol, S.baseFogDensity);
    }
    S.groundMesh.material.color.set(0xffffff);
    S.groundMesh.material.map = makeGroundTexture(stage);
    S.groundMesh.material.needsUpdate = true;
    S.sun.color.set(p.sun || '#ffe0ad');
    S.sun.intensity = isRain ? 1.05 : 2.15;
    S.hemi.intensity = isRain ? 0.50 : 0.52;
    if (window.NFSThreeShaders && window.NFSThreeShaders.makeRoadPBR) {
      const pbr = window.NFSThreeShaders.makeRoadPBR(window.THREE, stage);
      S.roadMat.map = pbr.map;
      S.roadMat.normalMap = pbr.normalMap;
      S.roadMat.normalScale.setScalar(isRain ? 0.05 : 0.07);
      S.roadMat.roughnessMap = pbr.roughnessMap;
      S.roadMat.roughness = isRain ? 0.62 : 0.88;
      S.roadMat.metalness = isRain ? 0.38 : 0.12;
      S.baseRoadNormalScale = isRain ? 0.05 : 0.07;
    } else {
      S.roadMat.map = makeRoadTexture(isRain);
      S.roadMat.roughnessMap = isRain ? makeWetRoughnessMap() : null;
      S.roadMat.roughness = isRain ? 0.85 : 0.82;
      S.roadMat.metalness = isRain ? 0.25 : 0.08;
      S.baseRoadNormalScale = 0.07;
    }
    S.baseRoadRoughness = S.roadMat.roughness;
    S.baseRoadMetalness = S.roadMat.metalness;
    S.lastRainAmt = isRain ? 0.85 : 0;
    S.roadMat.needsUpdate = true;
    S.rumbleMat.map = makeRumbleTexture(p.rumbleA || '#f0e6ce', p.rumbleB || '#b82a30');
    S.rumbleMat.needsUpdate = true;
    S.rainLines.visible = isRain;
    if (S.rainFarLines) S.rainFarLines.visible = isRain;

    // Configure city biome colors for berm soil, grass tufts, dust motes, fireflies, mist & grates
    const biome = CITY_BIOME[stage.city] || CITY_BIOME.Lahore;
    S.activeBiome = biome;
    if (S.bermMat) {
      if (S.bermMat.map && S.bermMat.map._nfsOwned) S.bermMat.map.dispose();
      S.bermMat.map = makeBermTexture(biome.berm);
      S.bermMat.needsUpdate = true;
    }
    if (S.dustPoints && S.dustPoints.material) {
      S.dustPoints.material.color.setHex(biome.dustCol);
    }
    if (S.grateMesh) S.grateMesh.visible = !!biome.grates;
    for (const sp of S.splashPool) if (sp.mesh) sp.mesh.visible = false;
    for (const mp of S.mistPool) if (mp.mesh) mp.mesh.visible = false;
    for (const lh of S.lampHaloPool) if (lh) lh.visible = false;

    const mod = (window.NFSTracks && stage && stage.id && window.NFSTracks[stage.id]) || null;
    S.stageMod = mod;
    S.stageObj = stage;
    S.lastTrackN = 0;

    // Cache stage day-to-night cycle colors (zero per-frame Color allocs)
    const dn = (mod && mod.dayNight) || {};
    S.dayNightCfg = {
      startPhase: ({ karachi: .6, lahore: .68 })[stage.id] ?? dn.startPhase ?? .15,
      endPhase: typeof dn.endPhase === 'number' ? dn.endPhase : 0.92,
      baseSunInt: isRain ? 1.05 : 2.15,
      baseHemiInt: isRain ? 0.50 : 0.52
    };
    if (S.todColors) {
      S.todColors.bgDay.set((p.sky && p.sky[0]) || '#0b1330');
      S.todColors.bgNight.set((dn.skyNight && dn.skyNight[0]) || '#060916');
      S.todColors.skyNight.set((dn.skyNight && dn.skyNight[1]) || '#243054');
      S.todColors.skyDay.set(p.sky[0]);
      S.todColors.skyDusk.set(p.sky[1]);
      S.todColors.fogDusk.set(p.sky[2]);
      S.todColors.fogDay.set(fogCol);
      S.todColors.fogNight.set(dn.fogNight || '#0d1224');
      S.todColors.sunDay.set(dn.sunColor || p.sun || '#ffe0ad');
      S.todColors.sunDusk.set(dn.duskColor || '#ff7b3b');
      S.todColors.sunNight.set(dn.nightColor || '#5874b0');
    }
    S.lastNightFac = -1;
    const z0 = mod && mod.zones && mod.zones[0];
    S.currentZone = z0 ? { id: z0.id, name: z0.name, subtitle: z0.subtitle || '', accent: z0.accent || '' } : null;

    if (S.gantryGroup) { S.scene.remove(S.gantryGroup); disposeObj(S.gantryGroup); }
    S.gantryGroup = optimizeProp(makeGantryMesh(stage, mod));
    S.scene.add(S.gantryGroup);

    clearStageMaps();
    for (const lg of S.lampPool) { lg.visible = false; lg.userData.assignedWs = -1; }
    for (const pr of S.propPool) { S.scene.remove(pr); disposeObj(pr); }
    S.propPool = [];

    if (mod && typeof mod.buildLandmark === 'function' && Array.isArray(mod.landmarkPlacements)) {
      const THREE = window.THREE;
      for (const lp of mod.landmarkPlacements) {
        try {
          const obj = mod.buildLandmark(THREE, lp.id, { THREE, seed: Math.round((lp.frac || 0) * 1000), placement: lp, stage });
          if (!obj) continue;
          const side = (lp.side === 'left' || lp.side === -1) ? -1 : 1;
          let offsetX;
          if (typeof lp.offsetX === 'number') offsetX = lp.offsetX;
          else if (typeof lp.lateralOffset === 'number') offsetX = side * Math.abs(lp.lateralOffset);
          else if (typeof lp.lateral === 'number') offsetX = side * Math.abs(lp.lateral);
          else if (typeof lp.offset === 'number') offsetX = side * Math.abs(lp.offset);
          else offsetX = side * 28;
          const scale = typeof lp.scale === 'number' ? lp.scale : 1;
          if (scale !== 1) obj.scale.set(scale, scale, scale);
          optimizeProp(obj);
          const _lmBox = new THREE.Box3().setFromObject(obj);
          const _lmSph = new THREE.Sphere();
          _lmBox.getBoundingSphere(_lmSph);
          const lmRadius = Math.max(12, (_lmSph.radius || 24) * 1.15);
          obj.visible = false;
          obj.userData.landmarkId = lp.id;
          S.scene.add(obj);
          S.landmarkPool.push({
            id: lp.id,
            frac: lp.frac || 0,
            side,
            offsetX,
            offsetY: typeof lp.offsetY === 'number' ? lp.offsetY : 0,
            yawOffset: typeof lp.yawOffset === 'number' ? lp.yawOffset : 0,
            radius: lmRadius,
            obj
          });
        } catch (err) {
          console.warn('[NFSThreeRace] buildLandmark failed:', lp.id, err);
        }
      }
    }

    if (!mod) {
      const paletteKinds = stage.city === 'Karachi'
        ? ['palm', 'palm', 'billboard', 'palm', 'flag', 'dhaba']
        : stage.city === 'Murree'
        ? ['pine', 'pine', 'pine', 'flag', 'pine', 'dhaba']
        : stage.city === 'Islamabad'
        ? ['pine', 'neem', 'flag', 'billboard', 'pine', 'flag']
        : ['neem', 'billboard', 'dhaba', 'flag', 'neem', 'palm'];
      for (let i = 0; i < 24; i++) {
        const kind = paletteKinds[i % paletteKinds.length];
        const m = buildPropMesh(kind, i);
        m.userData.kind = kind;
        m.userData.assignedWs = -1;
        m.visible = false; S.scene.add(m); S.propPool.push(m);
      }
    }

    // Clear traffic map so new stage builds fresh pools cleanly
    for (const mesh of S.trafficMap.values()) { S.scene.remove(mesh); disposeObj(mesh); }
    S.trafficMap.clear();
  }

  function sampleTrackPath(track, baseIdx, basePct) {
    const N = track.N;
    const { xs, ys, zs, yaws, pitches, fwdX, fwdY, fwdZ } = BUF;
    const seg0 = track.segments[baseIdx];
    const seg1 = track.segments[(baseIdx + 1) % N];
    const baseY = seg0.y * (1 - basePct) + seg1.y * basePct;
    const elevation = ['murree','quetta','islamabad'].includes(S.stageObj.id) ? .055 : .027;
    const K_X = 0.048;
    const K_DX = 0.28;

    // Continuous piecewise-constant curvature integration from player's exact position s0 = baseIdx + basePct
    // where x(s0) = 0, dx(s0) = 0, y(s0) = 0, z(s0) = 0.
    let x = 0;
    let dx = 0;
    for (let n = 0; n < LOOK_AHEAD; n++) {
      const idx = (baseIdx + n) % N;
      const nextIdx = (baseIdx + n + 1) % N;
      const c = track.segments[idx].curve;
      const h = n === 0 ? (1 - basePct) : 1;
      x += K_X * (dx * h + 0.5 * K_DX * c * h * h);
      dx += K_DX * c * h;
      fwdX[n + 1] = -x;
      fwdY[n + 1] = (track.segments[nextIdx].y - baseY) * elevation;
      fwdZ[n + 1] = (n + 1 - basePct) * ROAD_SEG_LEN;
    }

    // Point k = 0 sits at segment baseIdx (h = -basePct behind s0).
    let bx = 0;
    let bdx = 0;
    {
      const c0 = seg0.curve;
      const h = -basePct;
      bx += K_X * (bdx * h + 0.5 * K_DX * c0 * h * h);
      bdx += K_DX * c0 * h;
    }
    fwdX[0] = -bx;
    fwdY[0] = (seg0.y - baseY) * elevation;
    fwdZ[0] = -basePct * ROAD_SEG_LEN;

    let minY = 0;
    for (let i = LOOK_BEHIND; i <= TOTAL_SEGS; i++) {
      const k = i - LOOK_BEHIND;
      xs[i] = fwdX[k];
      ys[i] = fwdY[k];
      zs[i] = fwdZ[k];
      if (ys[i] < minY) minY = ys[i];
    }

    // True backward integration along the actual preceding track segments.
    let rx = bx;
    let rdx = bdx;
    for (let k = -1; k >= -LOOK_BEHIND; k--) {
      const idx = ((baseIdx + k) % N + N) % N;
      const c = track.segments[idx].curve;
      const h = -1;
      rx += K_X * (rdx * h + 0.5 * K_DX * c * h * h);
      rdx += K_DX * c * h;
      const i = k + LOOK_BEHIND;
      xs[i] = -rx;
      ys[i] = (track.segments[idx].y - baseY) * elevation;
      zs[i] = (k - basePct) * ROAD_SEG_LEN;
      if (ys[i] < minY) minY = ys[i];
    }

    for (let i = 0; i <= TOTAL_SEGS; i++) {
      const a = Math.max(0, i - 1), b = Math.min(TOTAL_SEGS, i + 1);
      const dz = Math.max(0.001, zs[b] - zs[a]);
      yaws[i] = Math.atan2(xs[b] - xs[a], dz);
      pitches[i] = -Math.atan2(ys[b] - ys[a], dz);
    }
    return minY;
  }

  function updateRibbons(baseIdx) {
    const { xs, ys, zs } = BUF;
    const rPos = S.roadGeo.attributes.position.array;
    const rNorm = S.roadGeo.attributes.normal.array;
    const rUv = S.roadGeo.attributes.uv.array;
    const lPos = S.leftRumbleGeo.attributes.position.array;
    const rMPos = S.rightRumbleGeo.attributes.position.array;
    const lUv = S.leftRumbleGeo.attributes.uv.array;
    const rMUv = S.rightRumbleGeo.attributes.uv.array;
    const rumbleW = 0.38;
    const bermW = 2.25;
    const lbPos = S.leftBermGeo ? S.leftBermGeo.attributes.position.array : null;
    const rbPos = S.rightBermGeo ? S.rightBermGeo.attributes.position.array : null;
    const lbUv = S.leftBermGeo ? S.leftBermGeo.attributes.uv.array : null;
    const rbUv = S.rightBermGeo ? S.rightBermGeo.attributes.uv.array : null;

    for (let i = 0; i <= TOTAL_SEGS; i++) {
      const cx = xs[i], cy = ys[i], cz = zs[i];
      // Lock texture V coordinate to integer world segment index matching this vertex's position
      const worldSeg = baseIdx + (i - LOOK_BEHIND);
      const v = worldSeg * 0.125;
      rPos[i * 6 + 0] = cx - ROAD_HALF_W; rPos[i * 6 + 1] = cy; rPos[i * 6 + 2] = cz;
      rPos[i * 6 + 3] = cx + ROAD_HALF_W; rPos[i * 6 + 4] = cy; rPos[i * 6 + 5] = cz;
      rUv[i * 4 + 0] = 0; rUv[i * 4 + 1] = v;
      rUv[i * 4 + 2] = 1; rUv[i * 4 + 3] = v;

      // True slope normal along hill pitch so sunlight illuminates crests & valleys!
      const a = Math.max(0, i - 1), b = Math.min(TOTAL_SEGS, i + 1);
      const dy = ys[b] - ys[a], dz = Math.max(0.001, zs[b] - zs[a]);
      const nl = Math.hypot(dy, dz);
      const ny = dz / nl, nz = -dy / nl;
      rNorm[i * 6 + 0] = 0; rNorm[i * 6 + 1] = ny; rNorm[i * 6 + 2] = nz;
      rNorm[i * 6 + 3] = 0; rNorm[i * 6 + 4] = ny; rNorm[i * 6 + 5] = nz;

      lPos[i * 6 + 0] = cx - ROAD_HALF_W - rumbleW; lPos[i * 6 + 1] = cy + 0.028; lPos[i * 6 + 2] = cz;
      lPos[i * 6 + 3] = cx - ROAD_HALF_W;           lPos[i * 6 + 4] = cy + 0.028; lPos[i * 6 + 5] = cz;
      rMPos[i * 6 + 0] = cx + ROAD_HALF_W;           rMPos[i * 6 + 1] = cy + 0.028; rMPos[i * 6 + 2] = cz;
      rMPos[i * 6 + 3] = cx + ROAD_HALF_W + rumbleW; rMPos[i * 6 + 4] = cy + 0.028; rMPos[i * 6 + 5] = cz;

      lUv[i * 4 + 0] = 0; lUv[i * 4 + 1] = worldSeg * 0.35;
      lUv[i * 4 + 2] = 1; lUv[i * 4 + 3] = worldSeg * 0.35;
      rMUv[i * 4 + 0] = 0; rMUv[i * 4 + 1] = worldSeg * 0.35;
      rMUv[i * 4 + 2] = 1; rMUv[i * 4 + 3] = worldSeg * 0.35;

      // Grounded shoulder berm apron sloping gently from curb down into terrain
      if (lbPos && rbPos) {
        const innerX = ROAD_HALF_W + rumbleW;
        const outerX = innerX + bermW;
        lbPos[i * 6 + 0] = cx - outerX; lbPos[i * 6 + 1] = cy - 0.14;  lbPos[i * 6 + 2] = cz;
        lbPos[i * 6 + 3] = cx - innerX; lbPos[i * 6 + 4] = cy + 0.015; lbPos[i * 6 + 5] = cz;
        rbPos[i * 6 + 0] = cx + innerX; rbPos[i * 6 + 1] = cy + 0.015; rbPos[i * 6 + 2] = cz;
        rbPos[i * 6 + 3] = cx + outerX; rbPos[i * 6 + 4] = cy - 0.14;  rbPos[i * 6 + 5] = cz;
        lbUv[i * 4 + 0] = 1; lbUv[i * 4 + 1] = worldSeg * 0.25;
        lbUv[i * 4 + 2] = 0; lbUv[i * 4 + 3] = worldSeg * 0.25;
        rbUv[i * 4 + 0] = 0; rbUv[i * 4 + 1] = worldSeg * 0.25;
        rbUv[i * 4 + 2] = 1; rbUv[i * 4 + 3] = worldSeg * 0.25;
      }
    }
    S.roadGeo.attributes.position.needsUpdate = true;
    S.roadGeo.attributes.normal.needsUpdate = true;
    S.roadGeo.attributes.uv.needsUpdate = true;
    S.leftRumbleGeo.attributes.position.needsUpdate = true;
    S.leftRumbleGeo.attributes.uv.needsUpdate = true;
    S.rightRumbleGeo.attributes.position.needsUpdate = true;
    S.rightRumbleGeo.attributes.uv.needsUpdate = true;
    if (lbPos && rbPos) {
      S.leftBermGeo.attributes.position.needsUpdate = true;
      S.leftBermGeo.attributes.uv.needsUpdate = true;
      S.rightBermGeo.attributes.position.needsUpdate = true;
      S.rightBermGeo.attributes.uv.needsUpdate = true;
    }
  }

  function renderOverlay(race, camMode, now, W, H, exhaustScreen) {
    const ctx = S.overlayCtx;
    if (!ctx) return;
    const p = race.player, stage = race.stage;
    const topSpd = Math.max(95, (p.eff || p.car || {}).topSpeed || 180);
    const spdFrac = (p.speed || 0) / topSpd;
    const hasSpeedFx = spdFrac >= 0.62 || !!p.nitroActive || (p.slingshotTimer || 0) > 0;
    const hasDraft = (p.draftCharge || 0) > 0.08 && !p.nitroActive;
    const hasSmoke = camMode !== 'hood' && p.smoke && p.smoke.length > 0;
    const hasBackfire = camMode !== 'hood' && p.backfire > 0 && !!exhaustScreen;
    const hasSparks = race.sparks && race.sparks.length > 0;
    const hasPips = S.rivalPips && S.rivalPips.length > 0;
    const hasCritDmg = (p.damage || 0) >= 3.6 && (p.wreckTimer || 0) <= 0;
    const hasRainGlass = camMode === 'hood' && (S.lastRainAmt > 0.08 || (stage && stage.weather === 'rain'));
    const hasSunFlare = !!(S.sunScreen && S.sunScreen.alpha > 0.02);
    const hasFx = camMode === 'hood' || hasSpeedFx || hasDraft || hasSmoke || hasBackfire || hasSparks || hasPips || hasCritDmg || hasRainGlass || hasSunFlare;

    if (S.lastCamMode === 'hood' && camMode !== 'hood') {
      if (typeof ctx.reset === 'function') ctx.reset();
      else { const cw = S.overlayCanvas.width; S.overlayCanvas.width = cw; }
    }
    S.lastCamMode = camMode;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);

    if (!hasFx) {
      if (S.overlayCanvas) S.overlayCanvas.style.display = 'none';
      return;
    }
    if (S.overlayCanvas) S.overlayCanvas.style.display = 'block';

    if (camMode === 'hood') {
      const carCol = p.color || '#d8d4c8';
      const shade = (window.NFSArt && window.NFSArt.shade) || (c => c);
      const hood = ctx.createLinearGradient(0, H * 0.80, 0, H);
      hood.addColorStop(0, shade(carCol, 0.92)); hood.addColorStop(0.55, shade(carCol, 0.66)); hood.addColorStop(1, shade(carCol, 0.36));
      ctx.fillStyle = hood;
      ctx.beginPath();
      ctx.moveTo(-20, H); ctx.lineTo(W * 0.04, H * 0.94); ctx.quadraticCurveTo(W * 0.5, H * 0.81, W * 0.96, H * 0.94); ctx.lineTo(W + 20, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.83); ctx.lineTo(W * 0.5, H); ctx.stroke();

      const raining = stage.weather === 'rain' || S.lastRainAmt > 0.2;
      const wipeCycle = raining ? (Math.sin(now * 0.0052) * 0.5 + 0.5) : 0;
      if (raining) {
        // Noticeable diagonal windshield raindrop streaks + clinging beads + wiper-swept trail
        const rainStrength = Math.max(stage.weather === 'rain' ? 0.85 : 0.4, S.lastRainAmt);
        const dropCount = PERF.tier === 'low' ? 28 : PERF.tier === 'med' ? 52 : 76;
        const speedMul = 0.45 + spdFrac * 1.25;
        ctx.save();
        // Faint translucent wet-glass sheen along outer top corners
        const wg = ctx.createRadialGradient(W * 0.5, H * 0.86, H * 0.22, W * 0.5, H * 0.52, Math.max(W, H) * 0.72);
        wg.addColorStop(0, 'rgba(180,215,245,0)');
        wg.addColorStop(1, `rgba(145,188,225,${(0.11 * rainStrength).toFixed(3)})`);
        ctx.fillStyle = wg;
        ctx.fillRect(0, 0, W, H);
        // Diagonal streaks sweeping outward/downward across the windshield
        for (let i = 0; i < dropCount; i++) {
          const sx0 = seeded01(i, 101);
          const sy0 = (seeded01(i, 107) + (now * 0.00028 * (0.65 + (i % 5) * 0.16) * speedMul)) % 1;
          const dx = sx0 * W;
          const dy = sy0 * H * 0.88;
          // Softly clear drops inside the swept lower-center wiper zone
          const wx = (dx - W * 0.5) / (W * 0.40);
          const wy = (dy - H * 0.90) / (H * 0.48);
          const distW = Math.hypot(wx, wy);
          const sweptFade = distW < 0.90 && dy > H * 0.40 ? 0.24 + wipeCycle * 0.30 : 1.0;
          const len = (20 + (i % 5) * 9) * (0.65 + spdFrac * 0.85);
          const slant = -10 + (sx0 - 0.5) * 28 * (0.5 + spdFrac * 0.7);
          ctx.globalAlpha = rainStrength * (0.34 + (i % 3) * 0.14) * sweptFade;
          ctx.strokeStyle = 'rgba(220,242,255,0.92)';
          ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx + slant, dy + len);
          ctx.stroke();
          // Crisp gleaming water droplet head
          ctx.fillStyle = 'rgba(242,252,255,0.88)';
          ctx.beginPath();
          ctx.arc(dx + slant, dy + len, i % 4 === 0 ? 2.6 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
        // Clinging windshield beads along upper glass & side edges
        const beadCount = PERF.tier === 'low' ? 10 : 18;
        for (let i = 0; i < beadCount; i++) {
          const edge = i % 2 === 0 ? seeded01(i, 211) * 0.22 : 1 - seeded01(i, 223) * 0.22;
          const bx = edge * W;
          const by = (seeded01(i, 227) * 0.72 + ((now * 0.00004) % 0.18)) * H;
          const r = 2.0 + (i % 3) * 1.4;
          ctx.globalAlpha = rainStrength * 0.46;
          ctx.fillStyle = 'rgba(215,240,255,0.65)';
          ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath(); ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.32, 0, Math.PI * 2); ctx.fill();
        }
        // Subtle swept arc meniscus edges showing where wipers just passed
        ctx.globalAlpha = rainStrength * 0.18;
        ctx.strokeStyle = 'rgba(220,242,255,0.75)';
        ctx.lineWidth = 2.0;
        for (const sx of [-1, 1]) {
          const px = W * 0.5 + sx * W * 0.04;
          const py = H * 0.92;
          const rArc = Math.min(W * 0.34, H * 0.50);
          ctx.beginPath();
          ctx.arc(px, py, rArc, sx < 0 ? Math.PI * 1.04 : Math.PI * 1.50, sx < 0 ? Math.PI * 1.50 : Math.PI * 1.96);
          ctx.stroke();
        }
        ctx.restore();
      }
      // Dual sweeping windshield wiper arms & rubber blades
      const bladeLen = Math.min(W * 0.33, H * 0.48);
      for (const sx of [-1, 1]) {
        const baseX = W * 0.5 + sx * W * 0.05;
        const baseY = H * 0.92;
        const restAng = sx < 0 ? -Math.PI + 0.14 : -0.14;
        const sweepAng = sx < 0 ? -Math.PI * 0.52 : -Math.PI * 0.48;
        const ang = raining ? restAng + (sweepAng - restAng) * wipeCycle : restAng;
        ctx.save();
        ctx.translate(baseX, baseY);
        ctx.rotate(ang);
        ctx.strokeStyle = 'rgba(12,14,20,0.92)';
        ctx.lineWidth = raining ? 5.5 : 4.0;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bladeLen * 0.58, 0); ctx.stroke();
        ctx.lineWidth = raining ? 4.2 : 3.2;
        ctx.beginPath(); ctx.moveTo(bladeLen * 0.36, -3); ctx.lineTo(bladeLen, 0); ctx.stroke();
        ctx.strokeStyle = 'rgba(195,212,230,0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(bladeLen * 0.38, -4); ctx.lineTo(bladeLen * 0.96, -1); ctx.stroke();
        ctx.restore();
      }
      // Slim, non-claustrophobic A-pillars
      const pw = W < 600 ? 0.022 : 0.028;
      ctx.fillStyle = 'rgba(4,7,12,.90)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * pw, 0); ctx.lineTo(W * (pw + 0.035), H * 0.62); ctx.lineTo(0, H * 0.68); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * (1 - pw), 0); ctx.lineTo(W * (1 - pw - 0.035), H * 0.62); ctx.lineTo(W, H * 0.68); ctx.closePath(); ctx.fill();
      ctx.fillRect(0, 0, W, H * 0.018);
    }

    // Subtle golden sun flare / glow halo + 2 soft lens ghosts (skips behind hills, fades at dusk/night)
    if (hasSunFlare) {
      const sf = S.sunScreen;
      const sa = sf.alpha;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rMain = Math.min(W, H) * 0.28;
      const sg = ctx.createRadialGradient(sf.x, sf.y, 2, sf.x, sf.y, rMain);
      sg.addColorStop(0.0, `rgba(255,244,210,${(0.36 * sa).toFixed(3)})`);
      sg.addColorStop(0.28, `rgba(255,198,118,${(0.18 * sa).toFixed(3)})`);
      sg.addColorStop(0.65, `rgba(255,148,72,${(0.06 * sa).toFixed(3)})`);
      sg.addColorStop(1.0, 'rgba(255,120,40,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sf.x, sf.y, rMain, 0, Math.PI * 2); ctx.fill();
      // Subtle horizontal anamorphic streak
      const ag = ctx.createLinearGradient(sf.x - rMain * 1.15, sf.y, sf.x + rMain * 1.15, sf.y);
      ag.addColorStop(0.0, 'rgba(255,220,160,0)');
      ag.addColorStop(0.5, `rgba(255,232,184,${(0.14 * sa).toFixed(3)})`);
      ag.addColorStop(1.0, 'rgba(255,220,160,0)');
      ctx.fillStyle = ag;
      ctx.fillRect(sf.x - rMain * 1.15, sf.y - 3, rMain * 2.3, 6);
      // 2 delicate axis lens ghosts toward screen center
      const cx = W * 0.5, cy = H * 0.5;
      const vx = cx - sf.x, vy = cy - sf.y;
      for (const [t, rad, col] of [[0.55, 16, 'rgba(255,212,148,'], [1.18, 28, 'rgba(180,224,255,']]) {
        const gx = sf.x + vx * t, gy = sf.y + vy * t;
        const gg = ctx.createRadialGradient(gx, gy, 1, gx, gy, rad);
        gg.addColorStop(0, col + (0.12 * sa).toFixed(3) + ')');
        gg.addColorStop(1, col + '0)');
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(gx, gy, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    if (window.NFSArt) {
      const fxPct = Math.min(1, Math.max(spdFrac * 0.92, p.nitroActive ? 0.98 : 0, (p.slingshotTimer || 0) > 0 ? 0.88 : 0));
      window.NFSArt.drawSpeedFx(ctx, fxPct, now / 1000);
      if (camMode !== 'hood' && p.smoke && p.smoke.length) window.NFSArt.drawTireSmoke(ctx, p.smoke);
    }
    // Slipstream drafting wind ribbons converging toward car nose
    if (hasDraft) {
      const da = Math.min(1, p.draftCharge / 0.8);
      ctx.save();
      ctx.strokeStyle = `rgba(110,232,255,${0.28 + da * 0.42})`;
      ctx.lineWidth = 1.6 + da * 1.4;
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const ph = ((now * 0.0045 + i * 0.31) % 1);
        const y0 = H * (0.48 + ph * 0.28);
        const x0 = W * 0.5 + side * (W * 0.02 + ph * W * 0.09);
        ctx.globalAlpha = (1 - ph) * (0.35 + da * 0.45);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + side * 18, y0 + 28); ctx.stroke();
      }
      ctx.restore();
    }
    // Critical damage pulsing red edge vignette (4+/5 hits)
    if (hasCritDmg) {
      const pulse = 0.22 + Math.sin(now * 0.011) * 0.14;
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.68);
      vg.addColorStop(0, 'rgba(255,30,45,0)');
      vg.addColorStop(1, `rgba(255,30,45,${pulse.toFixed(3)})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }
    // Floating rival position + name pips ahead on the road (anti-overlap vertical nudge)
    if (hasPips) {
      ctx.save();
      ctx.font = '800 10px "Segoe UI",system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const placed = [];
      for (const pip of S.rivalPips) {
        const txt = pip.ghost ? 'GHOST' : `#${pip.pos} ${pip.name}`;
        const tw = Math.max(36, ctx.measureText(txt).width + 12);
        const px = pip.x;
        let py = Math.max(58, pip.y);
        for (let tries = 0; tries < 4; tries++) {
          const hit = placed.some(q => Math.abs(q.x - px) < (q.w + tw) * 0.52 && Math.abs(q.y - py) < 20);
          if (!hit) break;
          py = Math.max(58, py - 21);
        }
        placed.push({ x: px, y: py, w: tw });
        ctx.globalAlpha = pip.alpha;
        ctx.fillStyle = pip.ghost ? 'rgba(20,60,82,0.78)' : 'rgba(10,14,26,0.78)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(px - tw / 2, py - 9, tw, 17, 4); else ctx.rect(px - tw / 2, py - 9, tw, 17);
        ctx.fill();
        ctx.strokeStyle = pip.ghost ? 'rgba(94,231,255,0.75)' : 'rgba(255,179,71,0.75)';
        ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = pip.ghost ? '#9ef0ff' : '#fff6e0';
        ctx.fillText(txt, px, py);
      }
      ctx.restore();
    }
    // Exhaust backfire projected directly from the car's REAL 3D exhaust tip!
    if (camMode !== 'hood' && p.backfire > 0 && exhaustScreen) {
      const bf = p.backfire / 0.16;
      const fg = ctx.createRadialGradient(exhaustScreen.x, exhaustScreen.y, 1, exhaustScreen.x, exhaustScreen.y, 24 * bf + 6);
      fg.addColorStop(0, `rgba(255,250,220,${0.92 * bf})`);
      fg.addColorStop(0.45, `rgba(255,150,40,${0.72 * bf})`);
      fg.addColorStop(1, 'rgba(60,140,255,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(exhaustScreen.x, exhaustScreen.y, 24 * bf + 6, 0, Math.PI * 2); ctx.fill();
    }
    if (race.sparks && race.sparks.length) {
      ctx.save();
      for (const sp of race.sparks) {
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
        ctx.strokeStyle = sp.col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(sp.x - sp.vx * 0.032, sp.y - sp.vy * 0.032); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function render(race, camMode, braking, now, segLen, dt, paused) {
    if (!race || !ensureInit()) return false;
    if (document.hidden) { PERF.lastT = 0; return true; } // pause rendering while tab hidden
    if (window.NFSPlatform && typeof window.NFSPlatform.get === 'function') {
      const q = window.NFSPlatform.get('quality');
      if (q === 'low' || q === 'med' || q === 'high') {
        if (PERF.tier !== q) { applyTier(q); PERF.resScale = 1; }
      } else {
        perfFrame(performance.now());
      }
    } else {
      perfFrame(performance.now());
    }
    const stepDt = paused ? 0 : Math.min(0.05, Math.max(0.001, dt || 0.016));
    const track = race.track, p = race.player;
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    const dpr = effectiveDpr(w, h);
    if (w !== S.lastW || h !== S.lastH || dpr !== S.lastDpr) {
      S.lastW = w; S.lastH = h; S.lastDpr = dpr;
      S.renderer.setPixelRatio(dpr);
      S.renderer.setSize(w, h, false);
      S.camera.aspect = w / h;
      S.camera.updateProjectionMatrix();
      S.overlayCanvas.width = w; S.overlayCanvas.height = h;
      S.overlayCtx._cssW = w; S.overlayCtx._cssH = h;
      if (S.postFx) S.postFx.resize(w, h, dpr);
    }

    applyStage(race.stage);

    const pVer = (window.NFSCarModels && window.NFSCarModels.getModelVersion) ? window.NFSCarModels.getModelVersion(p.car.id) : 0;
    const pKey = p.car.id + '|' + (p.color || '') + '|v' + pVer;
    if (pKey !== S.playerKey) {
      if (S.playerGroup) { S.scene.remove(S.playerGroup); disposeObj(S.playerGroup); }
      S.playerGroup = window.NFSCarModels.buildCar(p.car, p.color, { detail: 'race', isPlayer: true });
      if (PERF.tier !== 'low') {
        S.playerGroup.traverse((o) => { if (o.isMesh && !o.material?.transparent) o.castShadow = true; });
      }
      S.scene.add(S.playerGroup);
      S.playerKey = pKey;
    }

    const baseIdx = ((Math.floor(p.z / segLen) % track.N) + track.N) % track.N;
    const basePct = (((p.z % segLen) + segLen) % segLen) / segLen;
    // Continuous unwrapped distance so road/rumble/ground UVs never snap across the Start/Finish lap seam
    if (S.lastPz === null) {
      S.lastPz = p.z;
      S.totalZ = p.z;
    } else {
      let dpz = p.z - S.lastPz;
      if (dpz < -track.length * 0.5) dpz += track.length;
      else if (dpz > track.length * 0.5) dpz -= track.length;
      S.totalZ += dpz;
      S.lastPz = p.z;
    }
    const contBaseIdx = Math.round(S.totalZ / segLen - basePct);
    const minY = sampleTrackPath(track, baseIdx, basePct);
    updateRibbons(contBaseIdx);

    // Keep ground plane strictly beneath the lowest visible downhill segment & scroll texture locked to road!
    S.groundMesh.position.y = Math.min(-0.6, minY - 0.5);
    if (S.groundMesh.material.map) {
      S.groundMesh.material.map.offset.y = -((S.totalZ / segLen) * ROAD_SEG_LEN / 18.75) % 1;
    }

    const targetPx = -p.x * ROAD_HALF_W * 0.90;
    const pWreckSpin = (p.wreckTimer || 0) > 0 ? (1.6 - p.wreckTimer) * 7.5 : 0;
    S.playerGroup.position.set(targetPx, (p.bounce || 0) * 0.015, 0);
    S.playerGroup.rotation.y = -(p.bodyYaw || 0) * 0.45 + pWreckSpin;
    // Outward body roll under centrifugal cornering force!
    S.playerGroup.rotation.z = -(p.lean || 0) * 0.52;
    S.playerGroup.rotation.x = -(p.squat || 0) * 1.4;
    const bm = S.playerGroup.userData.brakeMats;
    if (bm && bm[0]) bm[0].emissiveIntensity = braking ? 2.4 : 0.48;
    const pBlink = (p.respawnGhost || 0) > 0 && Math.floor(race.time * 12) % 2 === 0;
    S.playerGroup.visible = camMode !== 'hood' && !pBlink;

    // Spin wheels proportionally to speed * dt!
    const wr = S.playerGroup.userData.wheelR || 0.33;
    S.wheelSpin += ((p.speed || 0) / 3.6) * stepDt / Math.max(0.15, wr);
    if (S.playerGroup.userData.wheels) {
      for (const wg of S.playerGroup.userData.wheels) wg.rotation.x = S.wheelSpin;
    }

    // dt-driven horizon parallax (smooth, never reveals a seam on full 360° sky cylinder!)
    if (!paused) {
      const curCurve = track.segments[baseIdx].curve || 0;
      S.skyYaw = (S.skyYaw + curCurve * 0.075 * ((p.speed || 0) / 100) * stepDt) % (Math.PI * 2);
    }
    S.skyMesh.rotation.y = S.skyYaw + Math.PI;

    const { xs, ys, zs, yaws, pitches } = BUF;
    const relDist = (zA, zB) => {
      let d = zA - zB;
      if (d > track.length / 2) d -= track.length;
      if (d < -track.length / 2) d += track.length;
      return d;
    };

    const project = (z, lateral) => {
      const f = LOOK_BEHIND + relDist(z, p.z) / segLen + basePct;
      if (f < 0 || f >= TOTAL_SEGS) return null;
      const i = Math.floor(f), t = f - i;
      const at = a => a[i] + (a[i+1] - a[i]) * t;
      return { x: at(xs) - lateral * ROAD_HALF_W, y: at(ys) + 0.14, z: at(zs), yaw: at(yaws) };
    };
    window.Districts?.update(window.THREE, S.scene, race, BUF, LOOK_BEHIND, baseIdx, PERF.tier, S.todState.nightFactor, project);
    // Pedestrian spacing, walking speed and reaction distances are in scene metres.
    const metres = ROAD_SEG_LEN / segLen;
    window.StreetLife?.update(window.THREE, S.scene, {
      stage:race.stage, track: {length: track.length * metres},
      player: {x:p.x*.9, z:p.z*metres, speed:p.speed}
    }, now, (z,x)=>project(z/metres,x));

    // Start/finish gantry
    if (S.gantryGroup) {
      const gSeg = relDist(0, p.z) / segLen;
      const gBuf = LOOK_BEHIND + gSeg + basePct;
      if (gSeg > -0.7 && gBuf >= 1 && gBuf <= TOTAL_SEGS - 1) {
        const pi = Math.max(0, Math.min(TOTAL_SEGS - 1, Math.floor(gBuf)));
        const pf = gBuf - pi;
        S.gantryGroup.visible = true;
        S.gantryGroup.position.set(
          xs[pi] + (xs[pi + 1] - xs[pi]) * pf,
          ys[pi] + (ys[pi + 1] - ys[pi]) * pf,
          zs[pi] + (zs[pi + 1] - zs[pi]) * pf
        );
        S.gantryGroup.rotation.y = yaws[pi] + (yaws[pi + 1] - yaws[pi]) * pf;
      } else {
        S.gantryGroup.visible = false;
      }
    }

    // Helper: stably keep each visible world segment pinned to its assigned pool mesh
    // so props & lamps never swap types, blink, or shift offsets as the player moves!
    const updatePoolByWorldSeg = (pool, step, placeFn) => {
      const visibleWs = new Map();
      for (let k = -LOOK_BEHIND; k <= LOOK_AHEAD; k++) {
        const ws = ((baseIdx + k) % track.N + track.N) % track.N;
        if (ws % step !== 0) continue;
        visibleWs.set(ws, k + LOOK_BEHIND);
      }
      // First pass: release entries that scrolled out of view; keep visible ones pinned
      const pinned = new Set();
      for (const obj of pool) {
        const aws = obj.userData.assignedWs;
        if (aws !== undefined && aws >= 0 && visibleWs.has(aws) && !pinned.has(aws)) {
          pinned.add(aws);
          obj.visible = true;
          placeFn(obj, aws, visibleWs.get(aws));
        } else {
          obj.visible = false;
          obj.userData.assignedWs = -1;
        }
      }
      // Second pass: assign newly visible world segments to free pool meshes
      for (const [ws, pi] of visibleWs) {
        if (pinned.has(ws)) continue;
        let chosen = null;
        for (const obj of pool) {
          if (obj.userData.assignedWs === -1) { chosen = obj; break; }
        }
        if (!chosen) continue;
        chosen.userData.assignedWs = ws;
        chosen.visible = true;
        placeFn(chosen, ws, pi);
      }
    };

    // Streetlamps, zone-aware roadside props & landmarks aligned to road curve yaw!
    if (S.stageMod) {
      if (S.lastTrackN && S.lastTrackN !== track.N) clearStageMaps();
      S.lastTrackN = track.N;

      const curZ = getZoneForFrac(S.stageMod, baseIdx / Math.max(1, track.N));
      if (curZ) {
        S.currentZone = { id: curZ.id, name: curZ.name, subtitle: curZ.subtitle || '', accent: curZ.accent || '' };
      }

      const LAMP_STEP = 14;
      const PROP_STEP = PERF.propStep || 6;
      const BACKDROP_STEP = PERF.backdropStep || 12;
      const THREE = window.THREE;

      for (const obj of S.visibleLamps) obj.visible = false;
      S.visibleLamps.length = 0;
      for (const obj of S.visibleProps) obj.visible = false;
      S.visibleProps.length = 0;
      for (const obj of S.visibleBackdrops) obj.visible = false;
      S.visibleBackdrops.length = 0;

      const aheadLim = Math.max(30, (LOOK_AHEAD * PERF.ahead) | 0);
      const behindStart = camMode === 'hood' ? 0 : -4;
      for (let k = behindStart; k <= aheadLim; k++) {
        const ws = ((baseIdx + k) % track.N + track.N) % track.N;
        const pi = k + LOOK_BEHIND;

        if (ws !== 0 && ws % LAMP_STEP === 0 && !(PERF.lampSkip && ((ws / LAMP_STEP) | 0) % 2 === 1) && typeof S.stageMod.buildLamp === 'function') {
          let le = S.wsLampMap.get(ws);
          if (!le) {
            const z = getZoneForFrac(S.stageMod, ws / Math.max(1, track.N));
            const side = ((ws / LAMP_STEP) | 0) % 2 === 0 ? -1 : 1;
            let obj = null;
            try {
              if (window.NFSEnvModels && window.NFSEnvModels.getLamp && S.stageKey === 'karachi') {
                obj = window.NFSEnvModels.getLamp(S.stageKey);
              }
              if (!obj) {
                obj = S.stageMod.buildLamp(THREE, z && z.lampStyle, { THREE, seed: ws, zone: z, side, stage: S.stageObj });
              }
            } catch (err) {
              console.warn('[NFSThreeRace] buildLamp failed:', err);
            }
            if (obj) {
              obj.userData.assignedWs = ws;
              obj.userData.side = side;
              // Tag bright lamp bulbs so day-to-night cycle brightens them at dusk/night
              obj.traverse(ch => {
                if (ch.isMesh && ch.material && !Array.isArray(ch.material)) {
                  if (ch.material.isMeshBasicMaterial || (ch.material.emissive && ch.material.emissive.getHex() > 0)) {
                    ch.userData.nightEmissive = true;
                  }
                }
              });
              optimizeProp(obj);
              obj.visible = false;
              S.scene.add(obj);
              le = { obj, side };
              S.wsLampMap.set(ws, le);
            }
          }
          if (le && le.obj) {
            if (S.smashedSet.has('LAMP_' + ws)) {
              le.obj.visible = false;
            } else {
              le.obj.visible = true;
              le.obj.userData._smashKey = 'LAMP_' + ws;
              le.obj.userData.kind = 'lamp';
              le.obj.position.set(xs[pi] + le.side * (ROAD_HALF_W + 1.4), ys[pi], zs[pi]);
              le.obj.rotation.y = yaws[pi] + (le.side < 0 ? 0 : Math.PI);
              S.visibleLamps.push(le.obj);
            }
          }
        }

        if (ws % PROP_STEP === 0 && typeof S.stageMod.buildProp === 'function') {
          let pe = S.wsPropMap.get(ws);
          if (!pe) {
            const z = getZoneForFrac(S.stageMod, ws / Math.max(1, track.N));
            const leftKind = pickZonePropKind(z, 'left', ws);
            const rightKind = pickZonePropKind(z, 'right', ws);
            const leftSpan = isSpanningProp(leftKind);
            const rightSpan = isSpanningProp(rightKind);
            const leftObj = buildModProp(S.stageMod, leftKind, ws * 2 + 1, z, -1, S.stageObj);
            optimizeProp(leftObj);
            leftObj.userData.assignedWs = ws;
            leftObj.userData.side = -1;
            leftObj.visible = false;
            S.scene.add(leftObj);
            let rightObj = null;
            if (!leftSpan) {
              rightObj = buildModProp(S.stageMod, rightKind, ws * 2 + 2, z, 1, S.stageObj);
              optimizeProp(rightObj);
              rightObj.userData.assignedWs = ws;
              rightObj.userData.side = 1;
              rightObj.visible = false;
              S.scene.add(rightObj);
            }
            const lk = String(leftKind).toLowerCase(), rk = String(rightKind).toLowerCase();
            const lYaw = leftSpan ? 0 : (lk.includes('dhaba') ? -Math.PI / 2 : 0);
            const rYaw = rightSpan ? 0 : (rk.includes('dhaba') ? Math.PI / 2 : 0);
            const rawLOff = leftSpan ? 0 : -propOffsetForKind(leftKind, ws);
            const rawROff = rightSpan ? 0 : propOffsetForKind(rightKind, ws + 3);
            pe = {
              left: leftObj,
              leftKind,
              leftSpan,
              leftOff: leftSpan ? 0 : ensureRoadClearance(leftObj, -1, rawLOff, lYaw, lk.includes('lamp')),
              leftYaw: lYaw,
              right: rightObj,
              rightKind,
              rightSpan,
              rightOff: !rightObj ? 0 : (rightSpan ? 0 : ensureRoadClearance(rightObj, 1, rawROff, rYaw, rk.includes('lamp'))),
              rightYaw: rYaw
            };
            S.wsPropMap.set(ws, pe);
          }
          if (pe.left) {
            if (S.smashedSet.has('PL_' + ws)) {
              pe.left.visible = false;
            } else {
              pe.left.visible = true;
              pe.left.userData._smashKey = 'PL_' + ws;
              pe.left.position.set(xs[pi] + pe.leftOff, ys[pi], zs[pi]);
              pe.left.rotation.y = yaws[pi] + pe.leftYaw;
              S.visibleProps.push(pe.left);
            }
          }
          if (pe.right) {
            if (S.smashedSet.has('PR_' + ws)) {
              pe.right.visible = false;
            } else {
              pe.right.visible = true;
              pe.right.userData._smashKey = 'PR_' + ws;
              pe.right.position.set(xs[pi] + pe.rightOff, ys[pi], zs[pi]);
              pe.right.rotation.y = yaws[pi] + pe.rightYaw;
              S.visibleProps.push(pe.right);
            }
          }
        }

        // Layer 3: Continuous midground street-wall backdrop on BOTH sides (eliminates empty roadside gaps!)
        if (ws % BACKDROP_STEP === 0) {
          let be = S.wsBackdropMap.get(ws);
          if (!be) {
            const z = getZoneForFrac(S.stageMod, ws / Math.max(1, track.N));
            const leftBd = buildModBackdrop(S.stageMod, z, ws * 3 + 1, -1, S.stageObj);
            optimizeProp(leftBd);
            leftBd.userData.assignedWs = ws;
            leftBd.userData.backdrop = true;
            leftBd.visible = false;
            S.scene.add(leftBd);
            const rightBd = buildModBackdrop(S.stageMod, z, ws * 3 + 2, 1, S.stageObj);
            optimizeProp(rightBd);
            rightBd.userData.assignedWs = ws;
            rightBd.userData.backdrop = true;
            rightBd.visible = false;
            S.scene.add(rightBd);
            const rawLOff = -(ROAD_HALF_W + 13.4 + ((ws * 5) % 4));
            const rawROff = ROAD_HALF_W + 13.4 + (((ws + 3) * 5) % 4);
            be = {
              left: leftBd,
              leftOff: ensureRoadClearance(leftBd, -1, rawLOff, 0),
              right: rightBd,
              rightOff: ensureRoadClearance(rightBd, 1, rawROff, 0)
            };
            S.wsBackdropMap.set(ws, be);
          }
          const vista = S.landmarkPool.find(lm => Math.abs(lm.frac * track.N - ws) < 17);
          if (be.left && !(vista && vista.offsetX < 0)) {
            be.left.visible = true;
            be.left.position.set(xs[pi] + be.leftOff, ys[pi], zs[pi]);
            be.left.rotation.y = yaws[pi];
            S.visibleBackdrops.push(be.left);
          }
          if (be.right && !(vista && vista.offsetX > 0)) {
            be.right.visible = true;
            be.right.position.set(xs[pi] + be.rightOff, ys[pi], zs[pi]);
            be.right.rotation.y = yaws[pi];
            S.visibleBackdrops.push(be.right);
          }
        }
      }

      // ---- Destructible roadside props & streetlamps (launch flying + debris burst!) ----
      const BREAKABLE_RE = /sign|barrier|billboard|stall|cart|rack|foliage|lamp|flag|beacon|clutter|kerb|dhaba|busstop|utilitypole|parked/i;
      const smashDt = Math.min(0.05, Math.max(0.008, (now - (S.lastSmashNow || now)) * 0.001));
      S.lastSmashNow = now;
      S.smashCd = Math.max(0, (S.smashCd || 0) - smashDt);

      const ensureDebris = () => {
        if (S.debrisPool.length || !window.THREE) return;
        const THREE = window.THREE;
        S.debrisGeo = new THREE.BoxGeometry(0.28, 0.22, 0.34);
        const palette = [0xd99b4a, 0x3b4858, 0xe8e0cf, 0x3b6e3c, 0xc84b36, 0xffc857];
        for (let i = 0; i < 48; i++) {
          const mat = new THREE.MeshLambertMaterial({ color: palette[i % palette.length] });
          const mesh = new THREE.Mesh(S.debrisGeo, mat);
          mesh.visible = false;
          S.scene.add(mesh);
          S.debrisPool.push({ mesh, active: false, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, age: 0 });
        }
      };

      const spawnDebrisBurst = (x, y, z, carSpd, sideSign) => {
        ensureDebris();
        let spawned = 0;
        for (let i = 0; i < S.debrisPool.length && spawned < 8; i++) {
          const d = S.debrisPool[i];
          if (d.active) continue;
          d.active = true;
          d.age = 0;
          d.mesh.visible = true;
          d.mesh.position.set(x + (Math.random() - 0.5) * 0.8, y + 0.7 + Math.random() * 1.1, z + (Math.random() - 0.5) * 0.6);
          const sp = Math.max(12, carSpd * 0.22);
          d.vx = sideSign * (2.5 + Math.random() * 6.5) + (Math.random() - 0.5) * 5.0;
          d.vy = 5.5 + Math.random() * 7.5;
          d.vz = sp * (0.45 + Math.random() * 0.65);
          d.rx = (Math.random() - 0.5) * 14;
          d.ry = (Math.random() - 0.5) * 14;
          spawned++;
        }
      };

      const testSmashList = list => {
        if (!S.playerGroup || !race.player || (race.player.speed || 0) < 16) return;
        const px = S.playerGroup.position.x;
        const pz = S.playerGroup.position.z;
        const spd = race.player.speed || 0;
        for (let i = 0; i < list.length; i++) {
          const o = list[i];
          if (!o || !o.visible) continue;
          const sk = o.userData && o.userData._smashKey;
          const kd = String((o.userData && o.userData.kind) || '');
          if (!sk || S.smashedSet.has(sk) || !BREAKABLE_RE.test(kd)) continue;
          const dz = Math.abs(o.position.z - pz);
          const dx = Math.abs(o.position.x - px);
          if (dz < 3.4 && dx < 2.35) {
            S.smashedSet.add(sk);
            o.visible = false;
            const sideSign = o.position.x >= px ? 1 : -1;
            const fly = o.clone(true);
            fly.visible = true;
            fly.position.copy(o.position);
            fly.rotation.copy(o.rotation);
            S.scene.add(fly);
            S.flyingProps.push({
              obj: fly,
              vx: sideSign * (4.0 + Math.random() * 5.5),
              vy: 6.5 + Math.min(7.5, spd * 0.045),
              vz: Math.max(10, spd * 0.28),
              rx: (Math.random() - 0.5) * 9.0,
              ry: (Math.random() - 0.5) * 8.0,
              rz: -sideSign * (4.0 + Math.random() * 5.0),
              age: 0,
              maxAge: 1.55
            });
            spawnDebrisBurst(o.position.x, o.position.y, o.position.z, spd, sideSign);
            // Arcade impact juice: light speed nibble, camera thump, sound, bonus cash!
            race.player.speed = Math.max(12, spd * 0.965);
            race.shake = Math.max(race.shake || 0, 0.28);
            race.cashEarned = (race.cashEarned || 0) + 150;
            if (race.player) race.player.stylePoints = (race.player.stylePoints || 0) + 15;
            try { if (window.NFSAudio && window.NFSAudio.crash && S.smashCd <= 0) { window.NFSAudio.crash(0.28); S.smashCd = 0.14; } } catch (_) {}
          }
        }
      };
      testSmashList(S.visibleProps);
      testSmashList(S.visibleLamps);

      // Step flying props under gravity
      for (let i = S.flyingProps.length - 1; i >= 0; i--) {
        const fp = S.flyingProps[i];
        fp.age += smashDt;
        if (fp.age >= fp.maxAge) {
          if (fp.obj) { S.scene.remove(fp.obj); }
          S.flyingProps.splice(i, 1);
          continue;
        }
        fp.vy -= 22.0 * smashDt;
        fp.obj.position.x += fp.vx * smashDt;
        fp.obj.position.y += fp.vy * smashDt;
        fp.obj.position.z += fp.vz * smashDt;
        fp.obj.rotation.x += fp.rx * smashDt;
        fp.obj.rotation.y += fp.ry * smashDt;
        fp.obj.rotation.z += fp.rz * smashDt;
      }

      // Step debris shards under gravity
      for (let i = 0; i < S.debrisPool.length; i++) {
        const d = S.debrisPool[i];
        if (!d.active) continue;
        d.age += smashDt;
        if (d.age >= 0.95 || d.mesh.position.y < -0.5) {
          d.active = false;
          d.mesh.visible = false;
          continue;
        }
        d.vy -= 24.0 * smashDt;
        d.mesh.position.x += d.vx * smashDt;
        d.mesh.position.y += d.vy * smashDt;
        d.mesh.position.z += d.vz * smashDt;
        d.mesh.rotation.x += d.rx * smashDt;
        d.mesh.rotation.y += d.ry * smashDt;
      }

      // Hot-swap newly loaded Blender 4.5.10 LTS hero landmarks, buildings & lamps once per stage load
      if (window.NFSEnvModels && window.NFSEnvModels.getVersion) {
        const curEnvVer = window.NFSEnvModels.getVersion(S.stageKey);
        if (curEnvVer > 0 && curEnvVer !== S.envModelVer) {
          S.envModelVer = curEnvVer;
          for (const lm of S.landmarkPool) {
            if (lm.obj && lm.obj.userData && lm.obj.userData._nfsEnvGLB) continue;
            const glbLm = window.NFSEnvModels.getLandmark(S.stageKey, lm.id);
            if (!glbLm) continue;
            if (lm.obj) { S.scene.remove(lm.obj); disposeObj(lm.obj); }
            glbLm.visible = false;
            glbLm.userData.landmarkId = lm.id;
            glbLm.userData._nfsEnvGLB = true;
            // Register emissive windows/lanterns for day-to-night cycle glow
            glbLm.traverse(ch => {
              if (ch.isMesh && ch.userData && ch.userData.nightEmissive && ch.material) {
                const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
                for (const m of mats) if (m && m.emissiveIntensity !== undefined) S.nightEmissiveMats.add(m);
              }
            });
            S.scene.add(glbLm);
            lm.obj = glbLm;
          }
          clearStageMaps();
        }
      }

      // Stably anchored hero landmarks from mod.landmarkPlacements
      for (const lm of S.landmarkPool) {
        const lmWs = Math.round(lm.frac * track.N) % track.N;
        const lmSeg = relDist(lmWs * segLen, p.z) / segLen;
        const lmBuf = LOOK_BEHIND + lmSeg + basePct;
        // visibility cull: skip behind camera and beyond tier draw distance (frustum culling handles the rest)
        if (lmBuf >= LOOK_BEHIND - 6 && lmBuf <= LOOK_BEHIND + Math.max(60, LOOK_AHEAD * PERF.ahead) + 20 && lmBuf <= TOTAL_SEGS - 1) {
          const pi = Math.max(0, Math.min(TOTAL_SEGS - 1, Math.floor(lmBuf)));
          const pf = lmBuf - pi;
          lm.obj.visible = true;
          lm.obj.position.set(
            xs[pi] + (xs[pi + 1] - xs[pi]) * pf + lm.offsetX,
            ys[pi] + (ys[pi + 1] - ys[pi]) * pf + lm.offsetY,
            zs[pi] + (zs[pi + 1] - zs[pi]) * pf
          );
          lm.obj.rotation.y = yaws[pi] + (yaws[pi + 1] - yaws[pi]) * pf + lm.yawOffset;
        } else {
          lm.obj.visible = false;
        }
      }
    } else {
      updatePoolByWorldSeg(S.lampPool, 14, (lg, ws, pi) => {
        if (ws === 0) { lg.visible = false; return; }
        const side = ((ws / 14) | 0) % 2 === 0 ? -1 : 1;
        lg.position.set(xs[pi] + side * (ROAD_HALF_W + 1.4), ys[pi], zs[pi]);
        lg.rotation.y = yaws[pi] + (side < 0 ? 0 : Math.PI);
      });

      updatePoolByWorldSeg(S.propPool, 11, (pr, ws, pi) => {
        const side = ((ws / 11) | 0) % 2 === 0 ? 1 : -1;
        const off = pr.userData.kind === 'dhaba' ? ROAD_HALF_W + 7.2 : ROAD_HALF_W + 5.2 + ((ws * 7) % 5);
        pr.position.set(xs[pi] + side * off, ys[pi], zs[pi]);
        pr.rotation.y = yaws[pi] + (pr.userData.kind === 'dhaba' ? (side > 0 ? Math.PI / 2 : -Math.PI / 2) : 0);
      });
    }

    // Rivals with smooth yaw, lean, braking lights, wreck spin & floating name pips
    S.rivalPips = [];
    const aliveList = race.rivals.filter(rv => !rv.ghost && !rv.eliminated).concat([p]);
    aliveList.sort((a, b) => (b.lap * track.length + b.z) - (a.lap * track.length + a.z));
    while (S.rivalPool.length < race.rivals.length) {
      const m = window.NFSCarModels.buildCar({ id: 'corolla', body: 'sedan' }, '#cccccc', { detail: 'race' });
      S.scene.add(m); S.rivalPool.push({ mesh: m, key: '' });
    }
    for (let i = 0; i < S.rivalPool.length; i++) {
      const entry = S.rivalPool[i];
      const r = race.rivals[i];
      if (!r || r.finished) { entry.mesh.visible = false; continue; }
      const rVer = (window.NFSCarModels && window.NFSCarModels.getModelVersion) ? window.NFSCarModels.getModelVersion(r.car.id) : 0;
      const rKey = r.car.id + '|' + (r.color || '') + (r.ghost ? '|G' : '') + '|v' + rVer;
      if (entry.key !== rKey) {
        S.scene.remove(entry.mesh); disposeObj(entry.mesh);
        entry.mesh = window.NFSCarModels.buildCar(r.car, r.color, { detail: 'race' });
        if (r.ghost) {
          entry.mesh.traverse(ch => {
            if (!ch.isMesh || !ch.material) return;
            const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
            const cloned = mats.map(m => {
              const cm = (m.userData && m.userData._nfsShared) ? m.clone() : m;
              cm.transparent = true; cm.opacity = 0.45; cm.depthWrite = false;
              return cm;
            });
            ch.material = Array.isArray(ch.material) ? cloned : cloned[0];
          });
        }
        S.scene.add(entry.mesh); entry.key = rKey;
      }
      const dSeg = relDist(r.z, p.z) / segLen;
      const fBuf = LOOK_BEHIND + dSeg + basePct;
      if (fBuf < 1 || fBuf > TOTAL_SEGS - 1) { entry.mesh.visible = false; continue; }
      const pi = Math.max(0, Math.min(TOTAL_SEGS - 1, Math.floor(fBuf)));
      const pf = fBuf - pi;
      const rBlink = (r.respawnGhost || 0) > 0 && Math.floor(race.time * 12) % 2 === 0;
      entry.mesh.visible = !rBlink;
      const rx = xs[pi] + (xs[pi + 1] - xs[pi]) * pf - r.x * ROAD_HALF_W * 0.90;
      const ry = ys[pi] + (ys[pi + 1] - ys[pi]) * pf + (r.bounce || 0) * 0.015;
      const rz = zs[pi] + (zs[pi + 1] - zs[pi]) * pf;
      entry.mesh.position.set(rx, ry, rz);
      const rWreckSpin = (r.wreckTimer || 0) > 0 ? (1.5 - r.wreckTimer) * 7.8 : 0;
      entry.mesh.rotation.y = yaws[pi] + (yaws[pi + 1] - yaws[pi]) * pf - (r.bodyYaw || 0) * 0.35 + rWreckSpin;
      entry.mesh.rotation.x = pitches[pi] + (pitches[pi + 1] - pitches[pi]) * pf - (r.squat || 0) * 1.1;
      entry.mesh.rotation.z = -(r.lean || 0) * 0.45;
      const rbm = entry.mesh.userData.brakeMats;
      if (rbm && rbm[0]) rbm[0].emissiveIntensity = r.braking ? 2.4 : 0.42;
      if (entry.mesh.userData.wheels) {
        for (const wg of entry.mesh.userData.wheels) wg.rotation.x += ((r.speed || 0) / 3.6) * stepDt / 0.33;
      }
      // Queue floating HUD name pip for rivals 4..26 segments ahead
      if (!r.eliminated && dSeg > 3.5 && dSeg < 26) {
        S.rivalPips.push({
          worldX: rx, worldY: ry + 2.05, worldZ: rz,
          name: (r.name || '').split(' ')[0].toUpperCase(),
          pos: aliveList.indexOf(r) + 1,
          ghost: !!r.ghost,
          alpha: Math.max(0.35, Math.min(0.95, 1 - (dSeg - 3.5) / 26))
        });
      }
    }

    // Traffic keyed stably by carLike.id (ZERO mid-race mesh rebuild thrashing!)
    for (let i = 0; i < track.traffic.length; i++) {
      const t = track.traffic[i];
      const id = (t.carLike && t.carLike.id) || ('t-' + i);
      const dSeg = relDist(t.z, p.z) / segLen;
      const fBuf = LOOK_BEHIND + dSeg + basePct;
      const inRange = fBuf >= 1 && fBuf <= TOTAL_SEGS - 1;
      let mesh = S.trafficMap.get(id);
      if (!inRange) { if (mesh) mesh.visible = false; continue; }
      if (!mesh) {
        mesh = window.NFSCarModels.buildTrafficBox(t.color, t.kind || 'van', false);
        S.scene.add(mesh); S.trafficMap.set(id, mesh);
      }
      const pi = Math.max(0, Math.min(TOTAL_SEGS - 1, Math.floor(fBuf)));
      const pf = fBuf - pi;
      mesh.visible = true;
      mesh.position.set(
        xs[pi] + (xs[pi + 1] - xs[pi]) * pf - t.x * ROAD_HALF_W * 0.90,
        ys[pi] + (ys[pi + 1] - ys[pi]) * pf,
        zs[pi] + (zs[pi + 1] - zs[pi]) * pf
      );
      mesh.rotation.y = yaws[pi] + (yaws[pi + 1] - yaws[pi]) * pf;
      mesh.rotation.x = pitches[pi] + (pitches[pi + 1] - pitches[pi]) * pf;
    }

    // Landslide hazards (pooled shared rock geometry/material, zero per-frame allocations)
    const hazards = race.hazards;
    const hLen = hazards ? hazards.length : 0;
    while (S.hazardPool.length < hLen) {
      const hm = new window.THREE.Mesh(S.hazardGeo, S.hazardMat);
      hm.visible = false;
      S.scene.add(hm);
      S.hazardPool.push(hm);
    }
    for (let i = 0; i < S.hazardPool.length; i++) {
      const hm = S.hazardPool[i];
      if (i >= hLen) { hm.visible = false; continue; }
      const hz = hazards[i];
      const dSeg = relDist(hz.z, p.z) / segLen;
      const fBuf = LOOK_BEHIND + dSeg + basePct;
      if (fBuf < 1 || fBuf > TOTAL_SEGS - 1) { hm.visible = false; continue; }
      const pi = Math.max(0, Math.min(TOTAL_SEGS - 1, Math.floor(fBuf)));
      const pf = fBuf - pi;
      const rad = hz.r || 0.75;
      hm.visible = true;
      hm.scale.set(rad * 1.15, rad * 0.85, rad);
      hm.position.set(
        xs[pi] + (xs[pi + 1] - xs[pi]) * pf - hz.x * ROAD_HALF_W * 0.90,
        ys[pi] + (ys[pi + 1] - ys[pi]) * pf + rad * 0.45,
        zs[pi] + (zs[pi + 1] - zs[pi]) * pf
      );
      hm.rotation.set((i * 1.7) % 3, (i * 2.3) % 6, 0);
    }

    // 3D Road Potholes (pooled crater + crumbled rim decals on road surface, zero per-frame allocs)
    const potholes = race.potholes;
    const phLen = potholes ? potholes.length : 0;
    while (S.potholePool.length < phLen) {
      const grp = new window.THREE.Group();
      const core = new window.THREE.Mesh(S.potholeGeo, S.potholeDryMat);
      const rim = new window.THREE.Mesh(S.potholeRimGeo, S.potholeRimMat);
      rim.position.y = -0.004;
      grp.add(rim); grp.add(core);
      grp.visible = false;
      S.scene.add(grp);
      S.potholePool.push({ group: grp, core, rim });
    }
    for (let i = 0; i < S.potholePool.length; i++) {
      const pe = S.potholePool[i];
      if (i >= phLen) { pe.group.visible = false; continue; }
      const ph = potholes[i];
      const dSeg = relDist(ph.z, p.z) / segLen;
      const fBuf = LOOK_BEHIND + dSeg + basePct;
      if (fBuf < 1 || fBuf > TOTAL_SEGS - 1) { pe.group.visible = false; continue; }
      const pi = Math.max(0, Math.min(TOTAL_SEGS - 1, Math.floor(fBuf)));
      const pf = fBuf - pi;
      const rad = ph.r || 0.85;
      pe.core.material = ph.muddy ? S.potholeMudMat : S.potholeDryMat;
      pe.group.visible = true;
      pe.group.scale.set(rad * 1.12, 1, rad * 0.82);
      pe.group.position.set(
        xs[pi] + (xs[pi + 1] - xs[pi]) * pf - ph.x * ROAD_HALF_W * 0.88,
        ys[pi] + (ys[pi + 1] - ys[pi]) * pf + 0.055,
        zs[pi] + (zs[pi + 1] - zs[pi]) * pf
      );
      pe.core.renderOrder = 2;
      pe.rim.renderOrder = 1;
      pe.rim.position.y = -0.008;
      pe.group.rotation.y = yaws[pi] + (yaws[pi + 1] - yaws[pi]) * pf;
      pe.group.rotation.x = pitches[pi] + (pitches[pi + 1] - pitches[pi]) * pf;
    }

    // World-anchored outside-corner glowing chevron boards (never strobe/jump between segments!)
    if (S.chevronPool && S.chevronPool.length) {
      let cIdx = 0;
      for (let k = 2; k <= Math.min(56, LOOK_AHEAD) && cIdx < S.chevronPool.length; k++) {
        const ws = ((baseIdx + k) % track.N + track.N) % track.N;
        if (ws % 5 !== 0) continue;
        const cv = track.segments[ws].curve || 0;
        if (Math.abs(cv) < 0.72) continue;
        const pi = k + LOOK_BEHIND;
        const outSide = cv > 0 ? -1 : 1; // outside shoulder of the turn
        const ch = S.chevronPool[cIdx++];
        ch.visible = true;
        ch.position.set(xs[pi] + outSide * (ROAD_HALF_W + 2.05), ys[pi], zs[pi]);
        ch.rotation.y = yaws[pi] + (cv > 0 ? Math.PI : 0);
      }
      for (; cIdx < S.chevronPool.length; cIdx++) S.chevronPool[cIdx].visible = false;
    }

    // World-anchored 3D grass tufts, curbside drainage grates & slim highway reflector posts
    if (S.tmpObj && S.activeBiome) {
      const dummy = S.tmpObj;
      const biome = S.activeBiome;
      const envAhead = Math.min(PERF.tier === 'low' ? 42 : PERF.tier === 'med' ? 64 : 84, LOOK_AHEAD);
      const envStart = camMode === 'hood' ? 0 : -4;
      const nightTint = S.todState ? S.todState.nightFactor : 0;

      // 1) Instanced grass tufts / coastal dune grass / arid scrub seated OUTSIDE districts.js concrete sidewalk (7.97..12.57m)
      if (S.grassMesh) {
        const cap = S.grassMesh.instanceMatrix.count;
        const tuftStep = PERF.tier === 'low' ? 2 : 1;
        const tuftsPerSide = PERF.tier === 'low' ? 1 : PERF.tier === 'med' ? 2 : 3;
        const cA = S.tmpColor.setHex(biome.grass);
        const cB = S.tmpColor2.setHex(biome.grassAlt);
        let gi = 0;
        const gDark = 1 - nightTint * 0.45;
        for (let k = envStart; k <= envAhead && gi < cap; k += tuftStep) {
          const ws = ((baseIdx + k) % track.N + track.N) % track.N;
          // Clear start/finish gantry pillar bases
          if (ws === 0 || ws === track.N - 1) continue;
          const segZone = S.stageMod ? getZoneForFrac(S.stageMod, ws / Math.max(1, track.N)) : null;
          const zoneId = segZone ? segZone.id : '';
          const isWaterZone = zoneId === 'clifton' || zoneId === 'dodarya' || zoneId === 'hanna-lake';
          const isGreenVerge = (S.stageObj && (S.stageObj.city === 'Murree' || S.stageObj.city === 'Quetta')) ||
            zoneId === 'margalla' || zoneId === 'shakarparian' || zoneId === 'iqbal_park';
          const pi = k + LOOK_BEHIND;
          const baseX = xs[pi], baseY = ys[pi], baseZ = zs[pi];
          const segYaw = yaws[pi];
          for (let side = -1; side <= 1 && gi < cap; side += 2) {
            // Never place grass on the water side (Arabian Sea / Hanna Lake)
            if (isWaterZone && side === 1) continue;
            for (let t = 0; t < tuftsPerSide && gi < cap; t++) {
              const salt = side > 0 ? 19 + t * 7 : 5 + t * 11;
              // Sparser natural outer-verge scrub in paved urban stretches; fuller on green/hill/park berms
              if (seeded01(ws, salt + 3) < (isGreenVerge ? 0.16 : 0.48)) continue;
              const offLat = 12.88 + seeded01(ws, salt + 1) * (isGreenVerge ? 2.85 : 2.10);
              const offZ = (seeded01(ws, salt + 2) - 0.5) * ROAD_SEG_LEN * 0.92;
              const sc = (isGreenVerge ? 0.78 : 0.62) + seeded01(ws, salt + 4) * 0.80;
              const scY = sc * (0.76 + seeded01(ws, salt + 5) * 0.58);
              // Ground strictly onto outer earth slab surface (~y - 0.08m behind 12.57m sidewalk)
              dummy.position.set(baseX + side * offLat, baseY - 0.085, baseZ + offZ);
              dummy.rotation.set(0, segYaw + seeded01(ws, salt + 6) * Math.PI * 2, (seeded01(ws, salt + 7) - 0.5) * 0.12);
              dummy.scale.set(sc, scY, sc);
              dummy.updateMatrix();
              S.grassMesh.setMatrixAt(gi, dummy.matrix);
              const mixT = seeded01(ws, salt + 8);
              const br = (0.85 + seeded01(ws, salt + 9) * 0.28) * gDark;
              cA.setRGB(
                (cA.r + (cB.r - cA.r) * mixT) * br,
                (cA.g + (cB.g - cA.g) * mixT) * br,
                (cA.b + (cB.b - cA.b) * mixT) * br
              );
              S.grassMesh.setColorAt(gi, cA);
              cA.setHex(biome.grass);
              gi++;
            }
          }
        }
        S.grassMesh.count = gi;
        S.grassMesh.instanceMatrix.needsUpdate = true;
        if (S.grassMesh.instanceColor) S.grassMesh.instanceColor.needsUpdate = true;
      }

      // 2) Curbside iron drainage grates flush in the gutter line (urban cities)
      if (S.grateMesh && biome.grates) {
        const cap = S.grateMesh.instanceMatrix.count;
        let ri = 0;
        for (let k = envStart; k <= Math.min(58, envAhead) && ri < cap; k++) {
          const ws = ((baseIdx + k) % track.N + track.N) % track.N;
          if (ws === 0 || ws % 18 !== 9) continue;
          const pi = k + LOOK_BEHIND;
          for (let side = -1; side <= 1 && ri < cap; side += 2) {
            dummy.position.set(xs[pi] + side * (ROAD_HALF_W - 0.42), ys[pi] + 0.024, zs[pi]);
            dummy.rotation.set(pitches[pi], yaws[pi], 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            S.grateMesh.setMatrixAt(ri++, dummy.matrix);
          }
        }
        S.grateMesh.count = ri;
        S.grateMesh.instanceMatrix.needsUpdate = true;
      }

      // 3) Slim highway reflector delineator posts along outer berm (skipping gantry & lamp posts)
      if (S.delinPostMesh && S.delinCapMesh) {
        const cap = S.delinPostMesh.instanceMatrix.count;
        let di = 0;
        for (let k = envStart; k <= envAhead && di < cap; k++) {
          const ws = ((baseIdx + k) % track.N + track.N) % track.N;
          if (ws === 0 || ws % 7 !== 3 || ws % 14 === 0) continue;
          const pi = k + LOOK_BEHIND;
          for (let side = -1; side <= 1 && di < cap; side += 2) {
            const x = xs[pi] + side * (ROAD_HALF_W + 1.05);
            const y = ys[pi] - 0.04;
            const z = zs[pi];
            dummy.position.set(x, y + 0.44, z);
            dummy.rotation.set(0, yaws[pi], 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            S.delinPostMesh.setMatrixAt(di, dummy.matrix);
            dummy.position.set(x, y + 0.72, z);
            dummy.updateMatrix();
            S.delinCapMesh.setMatrixAt(di, dummy.matrix);
            di++;
          }
        }
        S.delinPostMesh.count = di;
        S.delinCapMesh.count = di;
        S.delinPostMesh.instanceMatrix.needsUpdate = true;
        S.delinCapMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // Lap-driven Day-to-Night Cycle (smooth sunset -> starlit night + sun/moon arc + emissive glow)
    if (S.todColors && S.dayNightCfg) {
      const trackLen = track.length || (track.N * segLen) || 1;
      const rawLapProg = ((p.lap || 0) + (p.z || 0) / trackLen) / Math.max(1, race.laps || 1);
      const clampedProg = Math.max(0, Math.min(1, rawLapProg));
      const dn = S.dayNightCfg;
      const phase = Math.max(0, Math.min(1, dn.startPhase + (dn.endPhase - dn.startPhase) * clampedProg));
      const sstep = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
      const duskFac = sstep(0.30, 0.58, phase) * (1 - sstep(0.66, 0.90, phase));
      const nightFac = sstep(0.54, 0.88, phase);
      const label = phase < 0.28 ? 'MORNING' : phase < 0.48 ? 'GOLDEN' : phase < 0.64 ? 'SUNSET' : phase < 0.80 ? 'DUSK' : 'NIGHT';
      S.todState.progress = Math.round(phase * 1000) / 1000;
      S.todState.nightFactor = Math.round(nightFac * 1000) / 1000;
      S.todState.label = label;

      const tc = S.todColors;
      // Sky shader uniforms (Rayleigh/Mie dome) or fallback cylinder tint
      const sunAngle = (phase / 0.74) * Math.PI;
      const sunY = Math.sin(Math.min(Math.PI, sunAngle)) * 185 - 24;
      const sunX = -Math.cos(Math.min(Math.PI, sunAngle)) * 180;
      const isAtmo = !!(S.skyMesh.userData && S.skyMesh.userData.isAtmosphericSky && S.skyMesh.material.uniforms);
      if (isAtmo) {
        const u = S.skyMesh.material.uniforms;
        u.uSunDir.value.set(sunX, sunY, 410).normalize();
        u.uSkyTop.value.copy(tc.skyDay).lerp(tc.skyNight, nightFac);
        u.uSkyMid.value.copy(tc.skyDusk).lerp(tc.skyNight, nightFac);
        tc.tmp1.copy(tc.fogDay).lerp(tc.fogDusk, duskFac * 0.85).lerp(tc.fogNight, nightFac);
        u.uSkyHor.value.copy(tc.tmp1);
        tc.tmp1.copy(tc.sunDay).lerp(tc.sunDusk, duskFac).lerp(tc.sunNight, nightFac);
        u.uSunColor.value.copy(tc.tmp1);
        u.uNight.value = nightFac;
        u.uTime.value = (now || 0) * 0.001;
      } else {
        tc.tmp1.copy(tc.skyDay).lerp(tc.skyDusk, duskFac).lerp(tc.skyNight, nightFac);
        S.skyMesh.material.color.copy(tc.tmp1);
      }
      tc.tmp1.copy(tc.bgDay).lerp(tc.bgDusk, duskFac * 0.7).lerp(tc.bgNight, nightFac);
      S.scene.background.copy(tc.tmp1);
      if (S.scene.fog) {
        tc.tmp1.copy(tc.fogDay).lerp(tc.fogDusk, duskFac * 0.75).lerp(tc.fogNight, nightFac);
        S.scene.fog.color.copy(tc.tmp1);
      }
      // Sun & Hemisphere light color/intensity
      tc.tmp1.copy(tc.sunDay).lerp(tc.sunDusk, duskFac).lerp(tc.sunNight, nightFac);
      S.sun.color.copy(tc.tmp1);
      S.sun.intensity = dn.baseSunInt * (1 - nightFac * 0.68);
      tc.tmp1.copy(tc.hemiDay).lerp(tc.hemiNight, nightFac);
      S.hemi.color.copy(tc.tmp1);
      S.hemi.intensity = dn.baseHemiInt * (1 - nightFac * 0.52);
      // Ground slight night darkening
      const gBright = 1 - nightFac * 0.55;
      S.groundMesh.material.color.setRGB(gBright, gBright, gBright + nightFac * 0.08);

      // Sun/Moon arc & Starfield (hidden when GLSL atmospheric dome renders them seamlessly)
      if (S.sunOrb) {
        S.sunOrb.visible = !isAtmo && sunY > -22;
        S.sunOrb.position.set(sunX + Math.sin(S.skyYaw) * 60, sunY, 410);
        S.sunOrb.material.color.copy(S.sun.color);
        if (S.sunHalo) {
          S.sunHalo.material.opacity = isAtmo ? 0 : Math.max(0, (0.55 + duskFac * 0.45) * (1 - nightFac));
          S.sunHalo.lookAt(S.camera.position);
        }
      }
      if (S.moonOrb) {
        S.moonOrb.visible = !isAtmo && nightFac > 0.12;
        S.moonOrb.position.set(115 - nightFac * 55 + Math.sin(S.skyYaw) * 50, -18 + nightFac * 170, 410);
      }
      if (S.starPoints) {
        S.starPoints.visible = !isAtmo && nightFac > 0.15;
        S.starPoints.material.opacity = Math.max(0, (nightFac - 0.15) * 1.05);
        S.starPoints.rotation.y = S.skyYaw;
      }

      // Brighten nightEmissive windows/neons/lamps & headlight glow when nightFactor shifts
      if (Math.abs(nightFac - S.lastNightFac) > 0.006) {
        S.lastNightFac = nightFac;
        const emInt = 0.22 + nightFac * 2.15;
        for (const mat of S.nightEmissiveMats) {
          if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity = emInt;
        }
        const hm = S.playerGroup && S.playerGroup.userData.headMats;
        if (hm) {
          for (let i = 0; i < hm.length; i++) {
            if (hm[i] && hm[i].emissiveIntensity !== undefined) hm[i].emissiveIntensity = 0.6 + nightFac * 2.4;
          }
        }
      }
      if (S.playerGroup && S.playerGroup.userData.headCones) {
        const cones = S.playerGroup.userData.headCones;
        for (let i = 0; i < cones.length; i++) {
          cones[i].visible = nightFac > 0.14 && camMode !== 'hood';
          if (cones[i].material) cones[i].material.opacity = nightFac * 0.16;
        }
      }
      if (S.playerHeadGlow) {
        S.playerHeadGlow.visible = nightFac > 0.12;
        if (S.playerHeadGlow.visible) {
          S.playerHeadGlow.material.opacity = nightFac * 0.30;
          S.playerHeadGlow.position.set(targetPx, 0.06, 12.2);
          S.playerHeadGlow.rotation.y = -(p.bodyYaw || 0) * 0.35;
        }
      }
    }

    // Dynamic weather/FX modulation from race.fx ({fog, dust, rain, gust})
    const fx = race.fx;
    const isStageRain = !!(race.stage && race.stage.weather === 'rain');
    const rainAmt = (fx && typeof fx.rain === 'number') ? fx.rain : (isStageRain ? 0.85 : 0);
    S.lastRainAmt = rainAmt;
    if (S.skyMesh && S.skyMesh.userData && S.skyMesh.userData.isAtmosphericSky && S.skyMesh.material && S.skyMesh.material.uniforms && S.skyMesh.material.uniforms.uRain) {
      S.skyMesh.material.uniforms.uRain.value = rainAmt;
    }
    if (fx && S.scene.fog) {
      const hazeBoost = Math.max(fx.fog || 0, (fx.dust || 0) * 0.85);
      if (S.scene.fog.isFogExp2) {
        S.scene.fog.density = S.baseFogDensity * (1 + hazeBoost * 1.6);
      } else if (S.scene.fog.isFog) {
        S.scene.fog.far = Math.max(65, S.baseFogFar / (1 + hazeBoost * 1.4));
      }
    }
    const rainOn = rainAmt > 0.05 || isStageRain;
    S.rainLines.visible = rainOn;
    if (S.rainFarLines) S.rainFarLines.visible = rainOn;

    // Richer wet-road specular sheen when fx.rain > 0.25 (smooth mirror-like damp asphalt!)
    if (S.roadMat) {
      const wet = Math.max(0, Math.min(1, (rainAmt - 0.25) / 0.65));
      S.roadMat.roughness = S.baseRoadRoughness + (0.24 - S.baseRoadRoughness) * wet;
      S.roadMat.metalness = S.baseRoadMetalness + (0.56 - S.baseRoadMetalness) * wet;
      if (S.roadMat.normalMap && S.roadMat.normalScale) {
        S.roadMat.normalScale.setScalar(S.baseRoadNormalScale * (1 - wet * 0.55));
      }
    }

    // dt-driven multi-depth angled monsoon rain streaks (close fast + far misty curtain)
    const gustX = fx && typeof fx.gust === 'number' ? fx.gust * 16 : (isStageRain ? -2.2 : 0);
    if (rainOn && !paused) {
      const slantX = (gustX * 0.032) - 0.16;
      const arr = S.rainLines.geometry.attributes.position.array;
      const drop = (52 + rainAmt * 16) * stepDt, rush = (18 + (p.speed || 0) * 0.45) * stepDt;
      const gustDx = gustX * stepDt;
      for (let i = 0; i < arr.length; i += 6) {
        arr[i] += gustDx; arr[i + 3] = arr[i] + slantX;
        arr[i + 1] -= drop; arr[i + 4] = arr[i + 1] - 1.55;
        arr[i + 2] -= rush; arr[i + 5] = arr[i + 2] - 0.65;
        if (arr[i + 1] < 0 || arr[i + 2] < -10) {
          const x = (Math.random() - 0.5) * 65, y = 22 + Math.random() * 6, z = 45 + Math.random() * 35;
          arr[i] = x; arr[i + 3] = x + slantX;
          arr[i + 1] = y; arr[i + 4] = y - 1.55;
          arr[i + 2] = z; arr[i + 5] = z - 0.65;
        }
      }
      S.rainLines.geometry.attributes.position.needsUpdate = true;
      S.rainLines.position.set(targetPx, 0, 0);
      S.rainLines.material.opacity = Math.min(0.72, 0.25 + rainAmt * 0.46);

      if (S.rainFarLines) {
        const farr = S.rainFarLines.geometry.attributes.position.array;
        const fDrop = (36 + rainAmt * 10) * stepDt, fRush = (10 + (p.speed || 0) * 0.25) * stepDt;
        const fSlant = slantX * 1.45;
        for (let i = 0; i < farr.length; i += 6) {
          farr[i] += gustDx * 0.6; farr[i + 3] = farr[i] + fSlant;
          farr[i + 1] -= fDrop; farr[i + 4] = farr[i + 1] - 2.6;
          farr[i + 2] -= fRush; farr[i + 5] = farr[i + 2] - 0.45;
          if (farr[i + 1] < -2 || farr[i + 2] < 4) {
            const x = (Math.random() - 0.5) * 110, y = 28 + Math.random() * 8, z = 72 + Math.random() * 58;
            farr[i] = x; farr[i + 3] = x + fSlant;
            farr[i + 1] = y; farr[i + 4] = y - 2.6;
            farr[i + 2] = z; farr[i + 5] = z - 0.45;
          }
        }
        S.rainFarLines.geometry.attributes.position.needsUpdate = true;
        S.rainFarLines.position.set(targetPx * 0.6, 0, 0);
        S.rainFarLines.material.opacity = Math.min(0.38, 0.14 + rainAmt * 0.22);
      }
    }

    // Wet-road puddle splash rings ahead of the car during rain
    if (S.splashPool && S.splashPool.length) {
      const showSplash = rainAmt > 0.20 || isStageRain;
      const rushM = ((p.speed || 0) / 3.6) * (paused ? 0 : stepDt);
      for (let i = 0; i < S.splashPool.length; i++) {
        const sp = S.splashPool[i];
        if (!showSplash) { sp.mesh.visible = false; continue; }
        if (!paused) {
          sp.life += sp.speed * stepDt;
          sp.dist -= rushM;
          if (sp.life >= 1 || sp.dist < 1.2) {
            sp.life = sp.life >= 1 ? sp.life - 1 : 0;
            sp.dist = 14 + Math.random() * 34;
            sp.lat = (Math.random() - 0.5) * 1.72;
            sp.rad = 0.45 + Math.random() * 0.65;
          }
        }
        const fBuf = LOOK_BEHIND + sp.dist / ROAD_SEG_LEN;
        if (fBuf < 1 || fBuf >= TOTAL_SEGS - 1) { sp.mesh.visible = false; continue; }
        const pi = Math.floor(fBuf), pf = fBuf - pi;
        const sc = sp.rad * (0.28 + sp.life * 1.45);
        sp.mesh.visible = true;
        sp.mesh.position.set(
          xs[pi] + (xs[pi + 1] - xs[pi]) * pf + sp.lat * ROAD_HALF_W * 0.90,
          ys[pi] + (ys[pi + 1] - ys[pi]) * pf + 0.048,
          zs[pi] + (zs[pi + 1] - zs[pi]) * pf
        );
        sp.mesh.scale.set(sc, 1, sc);
        sp.mesh.material.opacity = (1 - sp.life) * Math.min(0.68, rainAmt * 0.72);
      }
    }

    // Floating golden dust motes (Peshawar, Quetta, Karachi sunset / dynamic fx.dust)
    if (S.dustPoints && S.activeBiome) {
      const dustLvl = Math.max(fx && fx.dust ? fx.dust : 0, (S.activeBiome.dust ? (1 - (S.todState.nightFactor || 0)) * 0.75 : 0));
      S.dustPoints.visible = dustLvl > 0.10 && !rainOn;
      if (S.dustPoints.visible) {
        S.dustPoints.material.opacity = Math.min(0.58, dustLvl * 0.52);
        const da = S.dustPoints.geometry.attributes.position.array;
        const ds = S.dustSeeds;
        const tSec = (now || 0) * 0.001;
        for (let i = 0; i < da.length; i += 3) {
          da[i] = ds[i] + Math.sin(tSec * 0.55 + i) * 2.2;
          da[i + 1] = ds[i + 1] + Math.cos(tSec * 0.38 + i * 0.7) * 0.9;
          da[i + 2] = ((ds[i + 2] - ((S.totalZ * 0.55) % 68)) + 68) % 68 + 2;
        }
        S.dustPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Twinkling twilight fireflies along lush verdant shoulders (Murree, Islamabad, Lahore)
    if (S.fireflyPoints && S.activeBiome) {
      const nf = S.todState ? S.todState.nightFactor : 0;
      const showFf = S.activeBiome.fireflies && nf > 0.24 && !rainOn;
      S.fireflyPoints.visible = showFf;
      if (showFf) {
        const tSec = (now || 0) * 0.001;
        S.fireflyPoints.material.opacity = Math.min(0.75, (nf - 0.24) * 1.1) * (0.72 + Math.sin(tSec * 2.6) * 0.28);
        const fa = S.fireflyPoints.geometry.attributes.position.array;
        const fs = S.fireflySeeds;
        for (let i = 0; i < fa.length; i += 3) {
          fa[i] = fs[i] + Math.sin(tSec * 1.1 + i) * 1.4;
          fa[i + 1] = fs[i + 1] + Math.sin(tSec * 1.8 + i * 1.3) * 0.55;
          fa[i + 2] = ((fs[i + 2] - ((S.totalZ * 0.65) % 58)) + 58) % 58 + 3;
        }
        S.fireflyPoints.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Drifting translucent valley mist wisps (Murree valleys & dense fog)
    if (S.mistPool && S.mistPool.length && S.activeBiome) {
      const mistLvl = Math.max(S.activeBiome.mist ? 0.68 : 0, fx && fx.fog ? fx.fog : 0, isStageRain ? 0.35 : 0);
      if (mistLvl <= 0.12) {
        for (let i = 0; i < S.mistPool.length; i++) S.mistPool[i].mesh.visible = false;
      } else {
        const tSec = (now || 0) * 0.001;
        S.mistMat.opacity = Math.min(0.28, mistLvl * 0.26);
        if (S.scene.fog && S.scene.fog.color) S.mistMat.color.copy(S.scene.fog.color).lerp(S.todColors.hemiDay, 0.35);
        for (let i = 0; i < S.mistPool.length; i++) {
          const mp = S.mistPool[i];
          const zRel = ((mp.baseZ - ((S.totalZ * 0.42) % 124)) + 124) % 124 + 12;
          const fBuf = LOOK_BEHIND + zRel / ROAD_SEG_LEN;
          if (fBuf < 2 || fBuf >= TOTAL_SEGS - 1) { mp.mesh.visible = false; continue; }
          const pi = Math.floor(fBuf), pf = fBuf - pi;
          mp.mesh.visible = true;
          mp.mesh.position.set(
            xs[pi] + (xs[pi + 1] - xs[pi]) * pf + mp.side * (mp.offX + Math.sin(tSec * 0.22 + mp.phase) * 3.5),
            ys[pi] + (ys[pi + 1] - ys[pi]) * pf + mp.offY + Math.cos(tSec * 0.18 + mp.phase) * 0.7,
            zs[pi] + (zs[pi + 1] - zs[pi]) * pf
          );
          mp.mesh.lookAt(S.camera.position);
        }
      }
    }

    // Frame-rate independent exponential camera damping (car-relative FOV speed rush!)
    const dampK = 1 - Math.exp(-8.5 * (paused ? 0 : stepDt));
    const pTopSpd = Math.max(95, (p.eff || p.car || {}).topSpeed || 180);
    const speedPct = Math.min(1.22, (p.speed || 0) / pTopSpd);
    const targetFov = (camMode === 'hood' ? 68 : camMode === 'close' ? 58 : 62) + speedPct * (camMode === 'close' ? 10 : 6);
    const fovK = 1 - Math.exp(-3.5 * (paused ? 0 : stepDt));
    const curFov = Number.isFinite(S.lastFov) ? S.lastFov : targetFov;
    const nextFov = curFov + (targetFov - curFov) * fovK;
    if (Math.abs(nextFov - (S.camera.fov || 0)) > 0.04) {
      S.lastFov = nextFov; S.camera.fov = nextFov; S.camera.updateProjectionMatrix();
    }

    S.camX += (targetPx * 0.88 - S.camX) * dampK;
    const lookIdx = LOOK_BEHIND + 14;
    const rawLookX = xs[lookIdx] + (xs[lookIdx + 1] - xs[lookIdx]) * basePct;
    const rawLookY = ys[lookIdx] + (ys[lookIdx + 1] - ys[lookIdx]) * basePct;
    const lookTargetX = targetPx * 0.91 + rawLookX * 0.09;
    S.camLookX += (lookTargetX - S.camLookX) * dampK;
    S.camRoll += (-(race.roll || 0) * 0.14 - S.camRoll) * dampK;

    // Smooth damped harmonic suspension thump (no random per-frame white-noise stutter!)
    const hitShake = !paused && (race.shake || 0) > 0.04 ? Math.min(0.65, race.shake) * 0.075 : 0;
    const sx = hitShake ? Math.cos(now * 0.031) * hitShake * 0.42 : 0;
    const sy = hitShake ? Math.sin(now * 0.047) * hitShake * 0.75 : 0;
    const wreckPull = (p.wreckTimer || 0) > 0 ? Math.min(1, (1.6 - p.wreckTimer) * 2.5) * 2.6 : 0;

    S.camera.rotation.set(0, 0, 0);
    if (camMode === 'hood') {
      S.camera.position.set(targetPx + sx, 1.38 + sy, 0.95);
      S.camera.lookAt(S.camLookX, 1.0 + rawLookY * 0.35, 34);
    } else if (camMode === 'close') {
      S.camera.position.set(S.camX + sx, 1.72 + sy + wreckPull * 0.3, -4.7 - wreckPull);
      S.camera.lookAt(S.camLookX, 0.96, 20);
    } else {
      S.camera.position.set(S.camX + sx, 2.85 + sy + wreckPull * 0.35, -8.8 - wreckPull);
      S.camera.lookAt(S.camLookX, 1.15, 24);
    }
    S.camera.rotateZ(S.camRoll);

    // Frustum culling for landmarks (after camera transform is final; zero per-frame allocs)
    if (S.landmarkPool.length && S.frustum && S.projScreenMat && S.tmpSphere) {
      S.camera.updateMatrixWorld();
      S.projScreenMat.multiplyMatrices(S.camera.projectionMatrix, S.camera.matrixWorldInverse);
      S.frustum.setFromProjectionMatrix(S.projScreenMat);
      for (let i = 0; i < S.landmarkPool.length; i++) {
        const lm = S.landmarkPool[i];
        if (!lm.obj.visible) continue;
        S.tmpSphere.center.copy(lm.obj.position);
        S.tmpSphere.radius = lm.radius || 28;
        if (!S.frustum.intersectsSphere(S.tmpSphere)) lm.obj.visible = false;
      }
    }

    // Project floating rival pips onto 2D screen space
    if (S.rivalPips && S.rivalPips.length) {
      const projected = [];
      for (const pip of S.rivalPips) {
        S.tmpVec.set(pip.worldX, pip.worldY, pip.worldZ).project(S.camera);
        if (S.tmpVec.z < -1 || S.tmpVec.z > 1) continue;
        const sx2 = (S.tmpVec.x * 0.5 + 0.5) * w, sy2 = (-S.tmpVec.y * 0.5 + 0.5) * h;
        if (sx2 >= 24 && sx2 <= w - 24 && sy2 >= 52 && sy2 <= h - 40) {
          projected.push({ x: sx2, y: sy2, name: pip.name, pos: pip.pos, ghost: pip.ghost, alpha: pip.alpha });
        }
      }
      S.rivalPips = projected;
    }

    // Subtle warm additive glow halos around closest visible streetlamps at dusk/night
    if (S.lampHaloPool && S.lampHaloPool.length) {
      const nf = S.todState ? S.todState.nightFactor : 0;
      if (nf <= 0.14) {
        for (let i = 0; i < S.lampHaloPool.length; i++) S.lampHaloPool[i].visible = false;
      } else {
        S.lampHaloMat.opacity = Math.min(0.36, (nf - 0.14) * 0.48);
        const lampSrc = S.stageMod ? S.visibleLamps : S.lampPool;
        let hi = 0;
        for (let i = 0; i < lampSrc.length && hi < S.lampHaloPool.length; i++) {
          const lm = lampSrc[i];
          if (!lm || !lm.visible || lm.position.z < -2 || lm.position.z > 125) continue;
          // Follow exact rotated lamp arm offset (+1.15m local X) so halos lock onto luminaires on curves!
          const ry = lm.rotation.y || 0;
          const halo = S.lampHaloPool[hi++];
          halo.visible = true;
          halo.position.set(
            lm.position.x + Math.cos(ry) * 1.15,
            lm.position.y + 5.85,
            lm.position.z - Math.sin(ry) * 1.15
          );
          halo.lookAt(S.camera.position);
        }
        for (; hi < S.lampHaloPool.length; hi++) S.lampHaloPool[hi].visible = false;
      }
    }

    // Project golden sun flare screen coordinates (fades at dusk/night & skips behind hills!)
    S.sunScreen = null;
    if (S.dayNightCfg && !isStageRain) {
      const phase = S.todState ? S.todState.progress : 0.25;
      const nf = S.todState ? S.todState.nightFactor : 0;
      const isAtmoSky = !!(S.skyMesh && S.skyMesh.userData && S.skyMesh.userData.isAtmosphericSky);
      const sunAngle = (phase / 0.74) * Math.PI;
      const sunY = Math.sin(Math.min(Math.PI, sunAngle)) * 185 - 24;
      const sunX = -Math.cos(Math.min(Math.PI, sunAngle)) * 180 + (isAtmoSky ? 0 : Math.sin(S.skyYaw) * 60);
      if (sunY > 4 && nf < 0.72) {
        S.tmpVec.set(sunX, sunY, 410).project(S.camera);
        if (S.tmpVec.z > -1 && S.tmpVec.z < 1) {
          const fx2 = (S.tmpVec.x * 0.5 + 0.5) * w;
          const fy2 = (-S.tmpVec.y * 0.5 + 0.5) * h;
          if (fx2 >= -80 && fx2 <= w + 80 && fy2 >= -60 && fy2 <= h * 0.75) {
            // Check highest hill crest elevation angle along the visible road ahead
            const sunElev = sunY / Math.max(1, Math.hypot(sunX, 410));
            let blocked = false;
            const camY = S.camera.position.y;
            for (let k = LOOK_BEHIND + 4; k <= TOTAL_SEGS; k += 4) {
              const dz = Math.max(1, zs[k] - S.camera.position.z);
              if ((ys[k] + 2.2 - camY) / dz > sunElev) { blocked = true; break; }
            }
            if (!blocked) {
              const rainFade = Math.max(0, 1 - rainAmt * 1.4);
              const edgeFade = Math.max(0, Math.min(1, 1 - Math.abs(S.tmpVec.x) * 0.55));
              const duskWarm = Math.max(0, 1 - nf * 1.45);
              S.sunScreen = { x: fx2, y: fy2, alpha: duskWarm * rainFade * edgeFade * (sunY < 28 ? sunY / 28 : 1) };
            }
          }
        }
      }
    }

    // Project actual 3D exhaust tip onto 2D overlay screen coords
    let exhaustScreen = null;
    if (p.backfire > 0 && S.playerGroup.userData.exhaustLocal) {
      const ex = S.playerGroup.userData.exhaustLocal;
      S.tmpVec.set(ex[0], ex[1], ex[2]);
      S.playerGroup.localToWorld(S.tmpVec);
      S.tmpVec.project(S.camera);
      exhaustScreen = { x: (S.tmpVec.x * 0.5 + 0.5) * w, y: (-S.tmpVec.y * 0.5 + 0.5) * h };
    }

    S.canvas.style.display = 'block';
    if (S.postFx) {
      S.postFx.render(S.renderer, S.scene, S.camera, {
        speed: p.speed || 0,
        topSpeed: pTopSpd,
        nitro: !!(p.nitroOn || p.nitroActive),
        nightFactor: S.todState ? S.todState.nightFactor : 0,
        tier: PERF.tier
      });
    } else {
      S.renderer.render(S.scene, S.camera);
    }
    renderOverlay(race, camMode, paused ? 0 : now, w, h, exhaustScreen);
    return true;
  }

  function hide() {
    if (S.canvas) S.canvas.style.display = 'none';
    if (S.overlayCanvas) S.overlayCanvas.style.display = 'none';
  }

  function getCurrentZone() {
    return S.currentZone ? Object.assign({}, S.currentZone) : null;
  }

  function getPerf() {
    const inf = S.renderer && S.renderer.info ? S.renderer.info.render : null;
    return {
      fps: Math.round(PERF.fps * 10) / 10,
      tier: PERF.tier,
      dpr: S.renderer ? S.renderer.getPixelRatio() : effectiveDpr(),
      drawCalls: inf ? inf.calls : 0,
      triangles: inf ? inf.triangles : 0
    };
  }

  function getTimeOfDay() {
    return Object.assign({}, S.todState);
  }

  window.NFSThreeRace = { isSupported, render, hide, resetDestructibles, getCurrentZone, getPerf, getTimeOfDay, supportsHazards: true, supportsPotholes: true, getError: () => _lastError };
})();
