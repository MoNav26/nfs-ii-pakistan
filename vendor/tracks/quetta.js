/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/quetta.js
 * Quetta — Hanna Lake & Bolan Approach (AFTERNOON, weather: 'dust')
 * UMD/IIFE track detail module compatible with Three.js 0.149.0.
 * Zero external dependencies. Every procedural CanvasTexture sets _nfsOwned = true.
 * Shared geometries/materials set userData._nfsShared = true.
 * ============================================================================ */
(function () {
  'use strict';

  function getTHREE(THREE, ctx) {
    return THREE || (ctx && ctx.THREE) || (typeof window !== 'undefined' && window.THREE);
  }

  function makeRng(seed) {
    let s = ((seed | 0) * 1664525 + 1013904223) | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeCanvas(w, h) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  }

  function ownTex(THREE, cv, repeatX, repeatY) {
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    if (repeatX || repeatY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (tex.repeat && typeof tex.repeat.set === 'function') {
        tex.repeat.set(repeatX || 1, repeatY || 1);
      }
    }
    tex.needsUpdate = true;
    tex._nfsOwned = true;
    return tex;
  }

  // ---- Module Caches ----
  const _cache = {
    T: null,
    geo: new Map(),
    mat: new Map(),
    tex: new Map(),
    waterMat: null,
    waterStart: 0
  };

  function ensureCache(T) {
    if (_cache.T !== T) {
      _cache.T = T;
      _cache.geo.clear();
      _cache.mat.clear();
      _cache.tex.clear();
      _cache.waterMat = null;
    }
  }

  function cachedGeo(T, key, factory) {
    ensureCache(T);
    let g = _cache.geo.get(key);
    if (!g) {
      g = factory();
      g.userData = g.userData || {};
      g.userData._nfsShared = true;
      _cache.geo.set(key, g);
    }
    return g;
  }

  function cachedMat(T, key, factory) {
    ensureCache(T);
    let m = _cache.mat.get(key);
    if (!m) {
      m = factory();
      m.userData = m.userData || {};
      m.userData._nfsShared = true;
      _cache.mat.set(key, m);
    }
    return m;
  }

  function cachedTex(T, key, factory) {
    ensureCache(T);
    if (_cache.tex.has(key)) return _cache.tex.get(key);
    const t = factory();
    if (t) _cache.tex.set(key, t);
    return t;
  }

  function lamb(T, hex, extra) {
    const key = 'L|' + hex + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      return new T.MeshLambertMaterial(Object.assign({ color: hex }, extra || {}));
    });
  }

  function std(T, hex, rough, metal, extra) {
    const key = 'S|' + hex + '|' + rough + '|' + metal + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      return new T.MeshStandardMaterial(Object.assign({
        color: hex,
        roughness: rough !== undefined ? rough : 0.72,
        metalness: metal !== undefined ? metal : 0.08
      }, extra || {}));
    });
  }

  function basic(T, hex, extra) {
    const key = 'B|' + hex + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      return new T.MeshBasicMaterial(Object.assign({ color: hex }, extra || {}));
    });
  }

  function markNight(m) {
    if (m) {
      m.userData = m.userData || {};
      m.userData.nightEmissive = true;
    }
    return m;
  }

  function markAnim(m) {
    if (m) {
      m.userData = m.userData || {};
      m.userData.animated = true;
      m.userData.keepSeparate = true;
    }
    return m;
  }

  function addBox(T, p, w, h, d, mat, x, y, z, rx, ry, rz) {
    const g = cachedGeo(T, 'B|' + w.toFixed(3) + '|' + h.toFixed(3) + '|' + d.toFixed(3), function () {
      return new T.BoxGeometry(w, h, d);
    });
    const m = new T.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    p.add(m);
    return m;
  }

  function addCyl(T, p, rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    const g = cachedGeo(T, 'C|' + rt.toFixed(3) + '|' + rb.toFixed(3) + '|' + h.toFixed(3) + '|' + segs, function () {
      return new T.CylinderGeometry(rt, rb, h, segs);
    });
    const m = new T.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    p.add(m);
    return m;
  }

  function addSphere(T, p, r, ws, hs, mat, x, y, z, sx, sy, sz) {
    const g = cachedGeo(T, 'S|' + r.toFixed(3) + '|' + ws + '|' + hs, function () {
      return new T.SphereGeometry(r, ws, hs);
    });
    const m = new T.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (sx !== undefined) m.scale.set(sx, sy !== undefined ? sy : sx, sz !== undefined ? sz : sx);
    p.add(m);
    return m;
  }

  // ---- Compact Procedural Textures (<= 256px, cached) ----

  function makeStrataTexture(THREE, palette) {
    const key = 'strata|' + (palette ? palette.join(',') : 'def');
    return cachedTex(THREE, key, function () {
      const cv = makeCanvas(256, 256);
      const c = cv.getContext('2d');
      const cols = palette || ['#b8834d', '#9e5d38', '#c99b63', '#844b2f', '#d4ae79', '#73442b'];
      c.fillStyle = cols[0];
      c.fillRect(0, 0, 256, 256);
      let y = 0, i = 0;
      while (y < 256) {
        const h = 10 + ((i * 19) % 24);
        c.fillStyle = cols[i % cols.length];
        c.fillRect(0, y, 256, h);
        c.fillStyle = 'rgba(42,24,14,0.28)';
        c.fillRect(0, y + h - 2, 256, 2);
        c.fillStyle = 'rgba(255,228,185,0.16)';
        c.fillRect(0, y, 256, 1);
        y += h;
        i++;
      }
      for (let k = 0; k < 240; k++) {
        c.fillStyle = k % 2 ? 'rgba(255,235,205,0.12)' : 'rgba(52,30,18,0.18)';
        c.fillRect((k * 73) % 256, (k * 131) % 256, 3, 2);
      }
      return ownTex(THREE, cv, 1, 1);
    });
  }

  function makeWaterTexture(THREE) {
    return cachedTex(THREE, 'qWater', function () {
      const cv = makeCanvas(256, 256);
      const c = cv.getContext('2d');
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#1c7c8c');
      g.addColorStop(0.5, '#269aa6');
      g.addColorStop(1, '#196978');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 48; i++) {
        const x = (i * 47) % 256, y = (i * 29) % 256, w = 22 + (i % 4) * 14;
        c.fillStyle = i % 3 === 0 ? 'rgba(215,250,252,0.32)' : 'rgba(130,224,230,0.2)';
        c.fillRect(x, y, w, 2);
      }
      return ownTex(THREE, cv, 2, 2);
    });
  }

  function makeMudWallTexture(THREE, baseHex) {
    const key = 'mud|' + (baseHex || '#c69e6d');
    return cachedTex(THREE, key, function () {
      const cv = makeCanvas(128, 128);
      const c = cv.getContext('2d');
      c.fillStyle = baseHex || '#c69e6d';
      c.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 16) {
        c.fillStyle = 'rgba(65,42,24,0.16)';
        c.fillRect(0, y, 128, 1);
        const off = (y / 16) % 2 ? 16 : 0;
        for (let x = off; x < 128; x += 32) c.fillRect(x, y, 1, 16);
      }
      for (let k = 0; k < 140; k++) {
        c.fillStyle = k % 2 ? 'rgba(255,240,210,0.10)' : 'rgba(70,45,24,0.14)';
        c.fillRect((k * 43) % 128, (k * 67) % 128, 2, 2);
      }
      return ownTex(THREE, cv, 1, 1);
    });
  }

  function getOrchardLeafTex(T, variant) {
    const key = 'qLeaf|' + variant;
    return cachedTex(T, key, function () {
      const cv = makeCanvas(256, 256);
      const c = cv.getContext('2d');
      c.clearRect(0, 0, 256, 256);
      // Woody twigs
      c.strokeStyle = '#4e3c28';
      c.lineWidth = 3;
      for (let t = 0; t < 4; t++) {
        const a = -Math.PI * 0.5 + (t - 1.5) * 0.45;
        c.beginPath();
        c.moveTo(128, 224);
        c.lineTo(128 + Math.cos(a) * 84, 126 + Math.sin(a) * 52);
        c.stroke();
      }
      const cols = variant === 'apricot'
        ? ['#5f7842', '#708a4c', '#7f9954', '#e8a27c', '#d85b3a']
        : variant === 'juniper'
          ? ['#3f593b', '#4d6a44', '#5b774f', '#354b32']
          : ['#5f7344', '#728554', '#81915f', '#6b7e4c'];
      const rng = makeRng(variant === 'apricot' ? 191 : variant === 'juniper' ? 337 : 97);
      for (let i = 0; i < 58; i++) {
        const a = rng() * Math.PI * 2;
        const rad = Math.pow(rng(), 0.7) * 86;
        const x = 128 + Math.cos(a) * rad;
        const y = 126 + Math.sin(a) * rad * 0.82;
        const isDot = (variant === 'apricot' && i % 9 === 0);
        c.fillStyle = isDot ? cols[4] : cols[i % (variant === 'apricot' ? 3 : cols.length)];
        c.beginPath();
        c.ellipse(x, y, isDot ? 8 : (11 + rng() * 14), isDot ? 8 : (6 + rng() * 8), a, 0, Math.PI * 2);
        c.fill();
      }
      return ownTex(T, cv);
    });
  }

  function getDryPalmFrondTex(T) {
    return cachedTex(T, 'qDryFrond', function () {
      const cv = makeCanvas(128, 256);
      const c = cv.getContext('2d');
      c.clearRect(0, 0, 128, 256);
      c.strokeStyle = '#5c5830';
      c.lineWidth = 6;
      c.beginPath(); c.moveTo(64, 254); c.lineTo(64, 10); c.stroke();
      for (let i = 0; i < 20; i++) {
        const t = i / 19;
        const y = 236 - t * 212;
        const len = 16 + Math.sin(Math.pow(t, 0.78) * Math.PI * 0.92 + 0.14) * 42;
        c.fillStyle = i % 2 === 0 ? '#4e6939' : '#617a42';
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(64, y + 3);
          c.quadraticCurveTo(64 + s * len * 0.55, y - 4, 64 + s * len, y + 8);
          c.quadraticCurveTo(64 + s * len * 0.52, y + 4, 64, y - 1);
          c.closePath();
          c.fill();
        }
      }
      return ownTex(T, cv);
    });
  }

  function getArchedFrondGeo(T, len, halfW, archRise, droopDrop) {
    const key = 'QPF|' + len.toFixed(2) + '|' + halfW.toFixed(2);
    return cachedGeo(T, key, function () {
      const segs = 5, pos = [], uvs = [], idx = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const z = t * len;
        const y = Math.sin(t * Math.PI * 0.78) * archRise - (t * t) * droopDrop;
        const w = halfW * (0.35 + 0.65 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.92 + 0.1));
        const dip = -w * 0.28 * (0.4 + 0.6 * t);
        pos.push(-w, y + dip, z, 0, y, z, w, y + dip, z);
        uvs.push(0, t, 0.5, t, 1, t);
        if (i < segs) {
          const a = i * 3, b = (i + 1) * 3;
          idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    });
  }

  function makeSignTexture(THREE, title, subtitle, opts) {
    const o = opts || {};
    const key = 'qSign|' + title + '|' + (subtitle || '') + '|' + (o.bg || '');
    return cachedTex(THREE, key, function () {
      const cv = makeCanvas(256, 128);
      const c = cv.getContext('2d');
      c.fillStyle = o.bg || '#146455';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = o.border || '#f4ead2';
      c.lineWidth = 6;
      c.strokeRect(5, 5, 246, 118);
      if (o.accentBar) { c.fillStyle = o.accentBar; c.fillRect(8, 8, 240, 16); }
      c.fillStyle = o.fg || '#ffffff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 28px sans-serif';
      c.fillText(title, 128, subtitle ? 50 : 64);
      if (subtitle) {
        c.fillStyle = o.subFg || '#f5d98a';
        c.font = 'bold 17px sans-serif';
        c.fillText(subtitle, 128, 88);
      }
      return ownTex(THREE, cv);
    });
  }

  function makeChevronTexture(THREE) {
    return cachedTex(THREE, 'qChev', function () {
      const cv = makeCanvas(128, 64);
      const c = cv.getContext('2d');
      c.fillStyle = '#f2b705';
      c.fillRect(0, 0, 128, 64);
      c.fillStyle = '#1b1b1b';
      for (let x = -16; x < 128; x += 38) {
        c.beginPath();
        c.moveTo(x, 0); c.lineTo(x + 20, 0); c.lineTo(x + 36, 32); c.lineTo(x + 20, 64); c.lineTo(x, 64); c.lineTo(x + 16, 32);
        c.closePath(); c.fill();
      }
      return ownTex(THREE, cv);
    });
  }

  function makeFlagTexture(THREE, variant) {
    return cachedTex(THREE, 'qFlag|' + variant, function () {
      const cv = makeCanvas(128, 80);
      const c = cv.getContext('2d');
      if (variant === 'bazaar') {
        const stripes = ['#1c8a91', '#d97a2b', '#e6b83a', '#9c3e2a'];
        for (let i = 0; i < 4; i++) { c.fillStyle = stripes[i]; c.fillRect(0, i * 20, 128, 20); }
        c.fillStyle = 'rgba(255,248,225,0.45)';
        c.fillRect(0, 36, 128, 8);
      } else {
        c.fillStyle = '#0c5a32'; c.fillRect(0, 0, 128, 80);
        c.fillStyle = '#f4f6f4'; c.fillRect(0, 0, 34, 80);
        c.beginPath(); c.arc(82, 40, 20, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0c5a32'; c.beginPath(); c.arc(89, 36, 17, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f4f6f4'; c.beginPath(); c.arc(96, 29, 4.5, 0, Math.PI * 2); c.fill();
      }
      return ownTex(THREE, cv);
    });
  }

  function makeShopSignStrip(THREE, text, bg, fg) {
    return cachedTex(THREE, 'qStrip|' + text, function () {
      const cv = makeCanvas(256, 64);
      const c = cv.getContext('2d');
      c.fillStyle = bg || '#1d6975';
      c.fillRect(0, 0, 256, 64);
      c.strokeStyle = '#e8c166';
      c.lineWidth = 4;
      c.strokeRect(3, 3, 250, 58);
      c.fillStyle = fg || '#fff5df';
      c.font = 'bold 26px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(text, 128, 33);
      return ownTex(THREE, cv);
    });
  }

  // ---- Hanna Lake Shimmering Turquoise Water Material ----
  function getHannaLakeMaterial(T) {
    ensureCache(T);
    if (_cache.waterMat) return _cache.waterMat;
    if (typeof window !== 'undefined' && window.NFSThreeShaders && typeof window.NFSThreeShaders.createWaterMaterial === 'function') {
      const wm = window.NFSThreeShaders.createWaterMaterial(T, {
        preset: 'lake',
        color: 0x269aa6,
        deepColor: 0x0e5868,
        foamColor: 0xe6f8f5,
        waveHeight: 0.09,
        waveSpeed: 0.9,
        edgeFoam: 0.35,
        side: T.DoubleSide
      });
      wm.userData = wm.userData || {};
      wm.userData._nfsShared = true;
      _cache.waterMat = wm;
      return wm;
    }
    const fb = std(T, 0x22929e, 0.22, 0.35, { map: makeWaterTexture(T) });
    _cache.waterMat = fb;
    return fb;
  }

  function bindLakeTick(mesh, mat) {
    if (!mat) return;
    const sh = (typeof window !== 'undefined') && window.NFSThreeShaders;
    if (sh && typeof sh.updateWaterMaterial === 'function') {
      mesh.onBeforeRender = function (_r, scene) {
        const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (!_cache.waterStart) _cache.waterStart = now;
        sh.updateWaterMaterial(mat, (now - _cache.waterStart) * 0.001, {
          fogColor: (scene && scene.fog && scene.fog.color) || undefined,
          fogDensity: (scene && scene.fog && scene.fog.density) || undefined
        });
      };
    }
  }

  // ---- Dry Plateau Scrub Helper ----
  function addScrubBush(T, parent, x, y, z, scale, seed) {
    const s = scale || 1.0;
    const mA = lamb(T, 0x6f7548);
    const mB = lamb(T, 0x8a8252);
    const mDry = lamb(T, 0x9b8658);
    addSphere(T, parent, 0.48 * s, 6, 4, mA, x, y + 0.24 * s, z, 1.3, 0.62, 1.15);
    addSphere(T, parent, 0.36 * s, 6, 4, seed % 2 ? mB : mDry, x + 0.3 * s, y + 0.28 * s, z - 0.16 * s, 1.15, 0.6, 1.0);
    addSphere(T, parent, 0.32 * s, 6, 4, mB, x - 0.26 * s, y + 0.22 * s, z + 0.18 * s, 1.1, 0.56, 1.05);
  }

  // ---- Signs / Billboards copy ----
  const SIGN_PRESETS = [
    { title: 'HANNA LAKE', subtitle: 'QUETTA · 10 KM', bg: '#166f7d', accentBar: '#d4a36a' },
    { title: 'URAK VALLEY', subtitle: 'APPLE ORCHARDS', bg: '#2f6a3e', accentBar: '#e2b659' },
    { title: 'JINNAH ROAD', subtitle: 'KANDAHARI BAZAAR', bg: '#1d4f6e', accentBar: '#d97a2b' },
    { title: 'BOLAN PASS', subtitle: 'DRIVE SLOW · CURVES', bg: '#b8501c', accentBar: '#f2b705' },
    { title: 'QUETTA', subtitle: 'VALLEY OF ORCHARDS', bg: '#146455', accentBar: '#e8c166' },
    { title: 'BALOCHI SAJJI', subtitle: 'CHAI & KAHWA STOP', bg: '#7d3422', accentBar: '#f0b849' }
  ];

  // ---- Zones ----
  const zones = [
    {
      id: 'hanna-lake',
      name: 'Hanna Lake Basin',
      subtitle: 'Turquoise highland water & dry limestone shore',
      startFrac: 0.0,
      endFrac: 0.2,
      props: ['rock', 'gazebo', 'dhaba', 'wall', 'tree', 'parkedCar', 'clutter'],
      billboards: ['HANNA LAKE', 'QUETTA'],
      sideBias: {
        left: ['rock', 'wall', 'tree', 'cliffOutcrop', 'clutter'],
        right: ['gazebo', 'dhaba', 'tree', 'parkedCar', 'rock', 'wall']
      },
      accent: '#289aa6',
      lampStyle: 'solar'
    },
    {
      id: 'urak-valley',
      name: 'Urak Valley Orchards',
      subtitle: 'Terraced stone walls & mudbrick farmsteads',
      startFrac: 0.2,
      endFrac: 0.4,
      props: ['wall', 'orchardTree', 'mudCompound', 'sign', 'flag', 'clutter', 'parkedCar'],
      billboards: ['URAK VALLEY', 'QUETTA'],
      sideBias: {
        left: ['orchardTree', 'wall', 'mudCompound', 'flag', 'orchardTree'],
        right: ['orchardTree', 'sign', 'wall', 'parkedCar', 'mudCompound', 'billboard']
      },
      accent: '#8ca05b',
      lampStyle: 'sodium'
    },
    {
      id: 'jinnah-road',
      name: 'Jinnah Road & Kandahari Bazaar',
      subtitle: 'Sun-bleached plaster, awnings & Balochi sajji',
      startFrac: 0.4,
      endFrac: 0.62,
      props: ['mudCompound', 'dhaba', 'wire', 'barrier', 'billboard', 'flag', 'parkedCar', 'overheadBanner', 'clutter'],
      billboards: ['JINNAH ROAD', 'BALOCHI SAJJI'],
      sideBias: {
        left: ['mudCompound', 'dhaba', 'parkedCar', 'wire', 'overheadBanner', 'clutter'],
        right: ['dhaba', 'mudCompound', 'billboard', 'flag', 'parkedCar', 'barrier']
      },
      accent: '#d97a2b',
      lampStyle: 'bazaar'
    },
    {
      id: 'bolan-pass',
      name: 'Bolan Pass Canyon Approach',
      subtitle: 'Stratified ochre cliffs & sweeping canyon curves',
      startFrac: 0.62,
      endFrac: 0.82,
      props: ['cliffOutcrop', 'barrier', 'sign', 'wall', 'rock', 'overheadBanner', 'clutter'],
      billboards: ['BOLAN PASS', 'DRIVE SLOW · CURVES'],
      sideBias: {
        left: ['cliffOutcrop', 'wall', 'barrier', 'rock', 'clutter'],
        right: ['cliffOutcrop', 'sign', 'barrier', 'rock', 'overheadBanner']
      },
      accent: '#b85c32',
      lampStyle: 'sodium'
    },
    {
      id: 'koh-e-murdar',
      name: 'Koh-e-Murdar & Fort Ridge',
      subtitle: 'Jagged crags, boulders & windswept ridge shrine',
      startFrac: 0.82,
      endFrac: 1.0,
      props: ['cliffOutcrop', 'rock', 'shrine', 'flag', 'sign', 'parkedCar', 'clutter'],
      billboards: ['QUETTA', 'BOLAN PASS'],
      sideBias: {
        left: ['cliffOutcrop', 'rock', 'flag', 'clutter'],
        right: ['shrine', 'rock', 'cliffOutcrop', 'sign', 'parkedCar', 'flag']
      },
      accent: '#9c6340',
      lampStyle: 'solar'
    }
  ];

  // ---- Landmarks ----
  const landmarkPlacements = [
    { id: 'hanna', frac: 0.08, side: 'right', offsetX: 34, offsetY: -0.6, yawOffset: 0 },
    { id: 'bolancrags', frac: 0.69, side: 'left', offsetX: -46, offsetY: -1.0, yawOffset: 0.25 },
    { id: 'fort', frac: 0.90, side: 'right', offsetX: 36, offsetY: 1.2, yawOffset: -0.4 }
  ];

  function buildRowboat(T, waterY) {
    const bg = new T.Group();
    const hullMat = lamb(T, 0x6b4528);
    const trimMat = lamb(T, 0x1e7d8a);
    const hull = addBox(T, bg, 1.35, 0.52, 3.3, hullMat, 0, 0.14, 0);
    addBox(T, bg, 1.42, 0.12, 3.38, trimMat, 0, 0.42, 0);
    addBox(T, bg, 1.22, 0.1, 0.36, lamb(T, 0x8b5f3c), 0, 0.28, -0.5);
    addBox(T, bg, 1.22, 0.1, 0.36, lamb(T, 0x8b5f3c), 0, 0.28, 0.5);
    markAnim(bg);
    bg.traverse(function (ch) { if (ch.isMesh) markAnim(ch); });
    bg.position.y = waterY;
    // Attach to hull Mesh because Three.js r149 never invokes Group.onBeforeRender
    hull.onBeforeRender = function () {
      const t = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) * 0.001;
      bg.position.y = waterY + Math.sin(t * 1.4 + 0.8) * 0.07;
      bg.rotation.z = Math.sin(t * 1.1) * 0.04;
    };
    return bg;
  }

  function buildLandmark(THREE, id, ctx) {
    THREE = getTHREE(THREE, ctx);
    const g = new THREE.Group();
    g.userData.landmarkId = id;

    if (id === 'hanna') {
      // Animated shimmering turquoise Hanna Lake basin plane
      const waterMat = getHannaLakeMaterial(THREE);
      const lakeGeo = cachedGeo(THREE, 'hnLakeDisc', function () {
        return new THREE.CylinderGeometry(36, 36, 0.35, 22);
      });
      const lake = new THREE.Mesh(lakeGeo, waterMat);
      lake.scale.set(1.2, 1, 0.82);
      lake.position.set(10, -0.45, 0);
      markAnim(lake);
      bindLakeTick(lake, waterMat);
      g.add(lake);

      // Dry pale limestone shore bank
      const shoreMat = lamb(THREE, 0xcab084);
      const shoreGeo = cachedGeo(THREE, 'hnShore', function () {
        return new THREE.CylinderGeometry(40, 44, 0.85, 20);
      });
      const shore = new THREE.Mesh(shoreGeo, shoreMat);
      shore.scale.set(1.22, 1, 0.85);
      shore.position.set(10, -0.95, 0);
      g.add(shore);

      // Wooden lakeside jetty on timber pilings + bobbing rowboat
      const woodMat = lamb(THREE, 0x6f4a2d);
      addBox(THREE, g, 9.2, 0.28, 2.4, woodMat, -6.2, 0.55, 4.0);
      for (const px of [-10.0, -6.2, -2.4]) {
        for (const pz of [3.0, 5.0]) addCyl(THREE, g, 0.14, 0.18, 2.0, 6, woodMat, px, -0.25, pz);
      }
      const boat = buildRowboat(THREE, -0.28);
      boat.position.set(-0.2, -0.28, 7.6);
      boat.rotation.y = 0.65;
      g.add(boat);

      // Stratified ochre cliffs framing far bank
      const strataTex = makeStrataTexture(THREE);
      const strataMat = cachedMat(THREE, 'hnStrata', function () {
        return new THREE.MeshLambertMaterial({ map: strataTex });
      });
      const cliffGeo = cachedGeo(THREE, 'hnCliff', function () { return new THREE.DodecahedronGeometry(1, 0); });
      const cliffSpecs = [[24, 9, -24, 24, 18, 14], [4, 12, -28, 22, 24, 16], [36, 7.5, -10, 16, 15, 18], [-12, 6, -20, 14, 12, 14]];
      for (let i = 0; i < cliffSpecs.length; i++) {
        const s = cliffSpecs[i];
        const m = new THREE.Mesh(cliffGeo, strataMat);
        m.scale.set(s[3] * 0.65, s[4] * 0.55, s[5] * 0.55);
        m.position.set(s[0], s[1] * 0.45, s[2]);
        m.rotation.y = i * 0.85;
        g.add(m);
      }

      // Grounded lakeside pavilion with turquoise dome
      const stoneMat = lamb(THREE, 0xd5ba92);
      addBox(THREE, g, 9.2, 1.3, 6.8, stoneMat, -10, 0.65, 10);
      for (const px of [-3.3, 3.3]) {
        for (const pz of [-2.2, 2.2]) addCyl(THREE, g, 0.28, 0.34, 4.0, 8, stoneMat, -10 + px, 3.2, 10 + pz);
      }
      addBox(THREE, g, 9.4, 0.45, 7.0, lamb(THREE, 0x8f5b34), -10, 5.4, 10);
      const domeGeo = cachedGeo(THREE, 'hnPavDome', function () {
        return new THREE.SphereGeometry(2.3, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
      });
      const dome = new THREE.Mesh(domeGeo, std(THREE, 0x228f9b, 0.38, 0.12));
      dome.position.set(-10, 5.55, 10);
      g.add(dome);
      const finGeo = cachedGeo(THREE, 'hnFin', function () { return new THREE.ConeGeometry(0.18, 1.1, 6); });
      const fin = new THREE.Mesh(finGeo, std(THREE, 0xe3b852, 0.35, 0.6));
      fin.position.set(-10, 8.2, 10);
      g.add(fin);
      return g;
    }

    if (id === 'fort') {
      const mudTex = makeMudWallTexture(THREE, '#c49764');
      const mudMat = cachedMat(THREE, 'qFortMud', function () { return new THREE.MeshLambertMaterial({ map: mudTex }); });
      const darkStone = lamb(THREE, 0x7d5d3f);

      addCyl(THREE, g, 18, 26, 6.2, 12, darkStone, 0, 2.1, 0);
      addBox(THREE, g, 20, 8.5, 14, mudMat, 0, 8.4, 0);
      for (const bx of [-10, 10]) {
        for (const bz of [-7, 7]) {
          addCyl(THREE, g, 2.8, 3.4, 10.6, 8, mudMat, bx, 9.2, bz);
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            addBox(THREE, g, 0.95, 1.2, 0.7, mudMat, bx + Math.cos(a) * 2.55, 15.0, bz + Math.sin(a) * 2.55, 0, -a, 0);
          }
        }
      }
      for (let mx = -7.5; mx <= 7.5; mx += 2.5) {
        addBox(THREE, g, 1.3, 1.15, 0.9, mudMat, mx, 13.1, 6.7);
        addBox(THREE, g, 1.3, 1.15, 0.9, mudMat, mx, 13.1, -6.7);
      }
      addBox(THREE, g, 4.4, 5.2, 1.2, lamb(THREE, 0x2c1d13), 0, 6.9, 6.85);
      addBox(THREE, g, 6.8, 9.5, 6.8, mudMat, -2.5, 16.5, -1.5);
      addBox(THREE, g, 7.6, 0.85, 7.6, darkStone, -2.5, 21.4, -1.5);
      addCyl(THREE, g, 0.1, 0.14, 7.5, 6, lamb(THREE, 0x4b4640), -2.5, 25.4, -1.5);
      const flag = new THREE.Mesh(
        cachedGeo(THREE, 'qFortFlag', function () { return new THREE.PlaneGeometry(3.6, 2.2); }),
        cachedMat(THREE, 'qFortFMat', function () { return new THREE.MeshBasicMaterial({ map: makeFlagTexture(THREE, 'pk'), side: THREE.DoubleSide }); })
      );
      flag.position.set(-0.7, 27.6, -1.5);
      g.add(flag);
      return g;
    }

    // Stratified red-brown Bolan crags with scree base skirts
    const strataA = cachedMat(THREE, 'bcStrataA', function () {
      return new THREE.MeshLambertMaterial({ map: makeStrataTexture(THREE, ['#b57540', '#8f4b2c', '#c9935b', '#703821', '#d6a972']) });
    });
    const strataB = cachedMat(THREE, 'bcStrataB', function () {
      return new THREE.MeshLambertMaterial({ map: makeStrataTexture(THREE, ['#9e5f36', '#7b3e24', '#be824c', '#5f301d']) });
    });
    const peaks = [
      { x: 0, z: 0, r: 16, h: 36, mat: strataA, rot: 0.2 },
      { x: -18, z: 8, r: 13, h: 26, mat: strataB, rot: 1.1 },
      { x: 19, z: -6, r: 15, h: 30, mat: strataB, rot: 2.3 },
      { x: -8, z: -14, r: 12, h: 22, mat: strataA, rot: 0.7 },
      { x: 12, z: 12, r: 10, h: 17, mat: strataA, rot: 1.8 }
    ];
    for (let i = 0; i < peaks.length; i++) {
      const p = peaks[i];
      const cone = new THREE.Mesh(cachedGeo(THREE, 'pkC|' + p.r + '|' + p.h, function () { return new THREE.ConeGeometry(p.r, p.h, 7); }), p.mat);
      cone.position.set(p.x, p.h * 0.42, p.z);
      cone.rotation.y = p.rot;
      cone.scale.set(1.18, 1, 0.85);
      g.add(cone);
      const skirt = new THREE.Mesh(cachedGeo(THREE, 'pkS|' + i, function () { return new THREE.DodecahedronGeometry(p.r * 0.65, 0); }), p.mat);
      skirt.position.set(p.x + (i % 2 ? 3.5 : -3.5), p.h * 0.14, p.z + 2.5);
      skirt.scale.set(1.35, 0.62, 0.95);
      g.add(skirt);
    }
    return g;
  }

  // ---- Roadside Props ----
  function buildProp(THREE, kind, ctx) {
    THREE = getTHREE(THREE, ctx);
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;
    const rng = makeRng(seed + kind.length * 17);
    const g = new THREE.Group();
    g.userData.kind = kind;

    if (kind === 'rock') {
      // Stratified red-brown boulders + dry scrub tuft grounded cleanly
      const strataTex = makeStrataTexture(THREE, ['#a96d44', '#86482b', '#c2905a', '#6d3b24']);
      const rockMat = cachedMat(THREE, 'qRockSt', function () { return new THREE.MeshLambertMaterial({ map: strataTex }); });
      const bGeo = cachedGeo(THREE, 'qBldGeo', function () { return new THREE.DodecahedronGeometry(1.0, 0); });
      const count = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < count; i++) {
        const rad = 0.85 + rng() * 0.95;
        const b = new THREE.Mesh(bGeo, rockMat);
        b.scale.set(rad * (1.2 + rng() * 0.4), rad * (0.5 + rng() * 0.25), rad * (0.95 + rng() * 0.35));
        b.position.set((i - 0.7) * 1.55, rad * 0.26, (rng() - 0.5) * 1.2);
        b.rotation.set(rng() * 0.22, rng() * 3.1, rng() * 0.18);
        g.add(b);
      }
      addScrubBush(THREE, g, 1.35, 0, 0.85, 0.85, seed);
      return g;
    }

    if (kind === 'cliffOutcrop') {
      // Stratified stepped red-brown limestone outcrop + scree skirt + scrub
      const strataTex = makeStrataTexture(THREE, ['#b5733e', '#8e4c2a', '#c9965d', '#733a22', '#d6a972']);
      const strataMat = cachedMat(THREE, 'qOutSt', function () { return new THREE.MeshLambertMaterial({ map: strataTex }); });
      const mainH = 7.2 + rng() * 4.5;
      const baseSkirt = addCyl(THREE, g, 4.2, 5.6, 1.5, 8, lamb(THREE, 0x9c724c), 0.3, 0.75, 0);
      baseSkirt.scale.set(1.2, 1.0, 0.95);
      const main = new THREE.Mesh(cachedGeo(THREE, 'qOutM', function () { return new THREE.DodecahedronGeometry(3.2, 0); }), strataMat);
      main.scale.set(1.42, mainH * 0.18, 1.0);
      main.position.set(0, mainH * 0.44, 0);
      main.rotation.y = rng() * Math.PI;
      g.add(main);
      const flank = new THREE.Mesh(cachedGeo(THREE, 'qOutF', function () { return new THREE.ConeGeometry(2.9, 1.0, 7); }), strataMat);
      flank.scale.set(1, mainH * 0.88, 1);
      flank.position.set(2.3, mainH * 0.42, -0.7);
      flank.rotation.y = rng() * 2.0;
      g.add(flank);
      addBox(THREE, g, 4.2, 1.0, 3.0, lamb(THREE, 0xc2935e), -0.5, mainH * 0.84, 0.2, 0, 0, (rng() - 0.5) * 0.18);
      addScrubBush(THREE, g, -2.6, 0, 1.8, 1.05, seed + 3);
      return g;
    }

    if (kind === 'palm') {
      // Hardy desert date-palm: curved ringed trunk + V-folded drooping dry-olive fronds
      const trunkMat = lamb(THREE, 0x6f5138);
      const ringMat = lamb(THREE, 0x523925);
      const stoneMat = lamb(THREE, 0xb89c78);
      addCyl(THREE, g, 0.88, 1.02, 0.32, 8, stoneMat, 0, 0.16, 0);

      const lean = 0.14 + rng() * 0.10;
      const segs = 6;
      const sh = 1.05 + rng() * 0.18;
      let cx = 0, cy = 0.28;
      for (let i = 0; i < segs; i++) {
        const t = i / (segs - 1);
        const slope = lean * (0.4 + t * 0.85);
        const seg = addCyl(THREE, g, 0.22 - t * 0.08, 0.25 - t * 0.08, sh * 1.1, 7, trunkMat,
          cx + Math.sin(slope) * sh * 0.45, cy + sh * 0.5, 0, 0, 0, -slope);
        addCyl(THREE, g, (0.25 - t * 0.08) * 1.08, (0.25 - t * 0.08) * 1.02, 0.1, 7, ringMat, cx, cy + 0.05, 0, 0, 0, -slope * 0.8);
        cx += Math.sin(slope) * sh * 0.88;
        cy += Math.cos(slope) * sh * 0.88;
        void seg;
      }
      const fTex = getDryPalmFrondTex(THREE);
      const fMat = cachedMat(THREE, 'qDryFMat', function () {
        return new THREE.MeshLambertMaterial({ map: fTex, alphaTest: 0.36, side: THREE.DoubleSide });
      });
      const gUp = getArchedFrondGeo(THREE, 2.2, 0.52, 0.85, 0.65);
      const gMid = getArchedFrondGeo(THREE, 2.6, 0.6, 0.58, 1.25);
      for (let f = 0; f < 5; f++) {
        const m1 = new THREE.Mesh(gUp, fMat);
        m1.position.set(cx, cy, 0);
        m1.rotation.order = 'YXZ';
        m1.rotation.y = (f / 5) * Math.PI * 2;
        m1.rotation.x = -0.28;
        g.add(m1);
        const m2 = new THREE.Mesh(gMid, fMat);
        m2.position.set(cx, cy - 0.08, 0);
        m2.rotation.order = 'YXZ';
        m2.rotation.y = (f / 5) * Math.PI * 2 + 0.6;
        m2.rotation.x = 0.08;
        g.add(m2);
      }
      addScrubBush(THREE, g, -0.95, 0, 0.6, 0.72, seed);
      return g;
    }

    if (kind === 'orchardTree') {
      // Hardy plateau olive / apricot / juniper tree: forked bark trunk + layered alpha-cutout leaf sprays!
      const variant = seed % 3 === 0 ? 'apricot' : (seed % 3 === 1 ? 'juniper' : 'olive');
      const stoneMat = lamb(THREE, 0xb09674);
      const soilMat = lamb(THREE, 0x5c4732);
      const barkMat = lamb(THREE, 0x57402c);
      addCyl(THREE, g, 0.95, 1.08, 0.28, 8, stoneMat, 0, 0.14, 0);
      addCyl(THREE, g, 0.82, 0.86, 0.08, 8, soilMat, 0, 0.28, 0);

      // Gnarled lower trunk + 3 forked angled branches
      addCyl(THREE, g, 0.20, 0.30, 2.0, 7, barkMat, 0, 1.25, 0, 0, 0, (rng() - 0.5) * 0.14);
      const lTex = getOrchardLeafTex(THREE, variant);
      const lMat = cachedMat(THREE, 'qLeafM|' + variant, function () {
        return new THREE.MeshLambertMaterial({ map: lTex, alphaTest: 0.34, side: THREE.DoubleSide });
      });
      const cardGeo = cachedGeo(THREE, 'qLeafCard', function () { return new THREE.PlaneGeometry(2.5, 2.3); });

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + rng() * 0.6;
        const tilt = 0.52 + rng() * 0.2;
        const bl = 1.6 + rng() * 0.4;
        const bx = Math.cos(a) * Math.sin(tilt) * bl * 0.5;
        const bz = Math.sin(a) * Math.sin(tilt) * bl * 0.5;
        const by = 2.0 + Math.cos(tilt) * bl * 0.45;
        const br = addCyl(THREE, g, 0.08, 0.14, bl, 6, barkMat, bx, by, bz);
        br.rotation.order = 'YXZ';
        br.rotation.y = -a + Math.PI * 0.5;
        br.rotation.x = tilt;

        const tx = bx * 1.85, tz = bz * 1.85, ty = 2.0 + Math.cos(tilt) * bl * 0.85;
        for (let c = 0; c < 3; c++) {
          const card = new THREE.Mesh(cardGeo, lMat);
          const sc = 0.8 + rng() * 0.25;
          card.scale.set(sc, sc * 0.86, 1);
          card.position.set(tx, ty + (c === 2 ? 0.36 : 0.12), tz);
          if (c === 2) { card.rotation.x = -Math.PI * 0.42; card.rotation.y = a; }
          else { card.rotation.y = a + c * Math.PI * 0.5; card.rotation.x = (rng() - 0.5) * 0.24; }
          g.add(card);
        }
      }
      addScrubBush(THREE, g, 0.9, 0, -0.75, 0.65, seed + 5);
      return g;
    }

    if (kind === 'gazebo') {
      const woodMat = lamb(THREE, 0x7c4f2b);
      addCyl(THREE, g, 3.2, 3.5, 0.55, 8, lamb(THREE, 0xbfa074), 0, 0.275, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addCyl(THREE, g, 0.1, 0.12, 3.0, 6, woodMat, Math.cos(a) * 2.5, 1.95, Math.sin(a) * 2.5);
      }
      addCyl(THREE, g, 2.58, 2.58, 0.25, 6, woodMat, 0, 1.15, 0);
      const roof = new THREE.Mesh(cachedGeo(THREE, 'gzRoof', function () { return new THREE.ConeGeometry(3.6, 1.9, 6); }), std(THREE, 0x1e8390, 0.45, 0.08));
      roof.position.y = 4.3;
      g.add(roof);
      markNight(addSphere(THREE, g, 0.22, 6, 6, basic(THREE, 0xffd27a), 0, 3.15, 0));
      return g;
    }

    if (kind === 'dhaba') {
      const mudTex = makeMudWallTexture(THREE, '#d5ba92');
      const plaster = cachedMat(THREE, 'qDhPlast', function () { return new THREE.MeshLambertMaterial({ map: mudTex }); });
      const plinthMat = lamb(THREE, 0xa89274);
      const awningColor = seed % 2 === 0 ? 0x1d7d8a : 0xc86b28;
      const woodMat = lamb(THREE, 0x5c3a22);

      addBox(THREE, g, 6.4, 0.34, 5.4, plinthMat, 0, 0.17, 0.7);
      addBox(THREE, g, 5.6, 3.1, 3.5, plaster, 0, 1.88, 0);
      addBox(THREE, g, 6.4, 0.22, 2.2, lamb(THREE, awningColor), 0, 2.85, 2.35, 0.22);
      for (const px of [-2.8, 2.8]) addCyl(THREE, g, 0.075, 0.085, 2.65, 6, woodMat, px, 1.65, 3.25);
      // Balochi Sajji grill drum + charpoy bench
      addCyl(THREE, g, 0.48, 0.48, 0.85, 8, lamb(THREE, 0x3b3835), -1.6, 0.78, 2.45);
      addBox(THREE, g, 1.6, 0.45, 0.85, woodMat, 1.5, 0.56, 2.45);

      const sTex = makeShopSignStrip(THREE, seed % 2 === 0 ? 'BALOCHI SAJJI' : 'QUETTA CHAI', awningColor === 0x1d7d8a ? '#165f6b' : '#8a3e19');
      const sMat = cachedMat(THREE, 'qDhS|' + (seed % 2), function () { return new THREE.MeshBasicMaterial({ map: sTex, side: THREE.DoubleSide }); });
      const sign = new THREE.Mesh(cachedGeo(THREE, 'qDhSignP', function () { return new THREE.PlaneGeometry(4.6, 1.05); }), sMat);
      sign.position.set(0, 3.7, 1.78);
      g.add(markNight(sign));

      const bulbMat = basic(THREE, 0xffd170);
      for (let bx = -2.2; bx <= 2.2; bx += 1.1) markNight(addSphere(THREE, g, 0.12, 6, 6, bulbMat, bx, 2.52, 3.1));
      addBox(THREE, g, 1.15, 2.1, 0.14, lamb(THREE, 0x3b2618), -1.0, 1.38, 1.76);
      return g;
    }

    if (kind === 'mudCompound') {
      const baseHex = seed % 2 ? '#cda676' : '#d9c3a0';
      const wallTex = makeMudWallTexture(THREE, baseHex);
      const wallMat = cachedMat(THREE, 'qMudC|' + baseHex, function () { return new THREE.MeshLambertMaterial({ map: wallTex }); });
      const plinthMat = lamb(THREE, 0x9c8262);
      const darkWood = lamb(THREE, 0x4b311e);

      addBox(THREE, g, 7.6, 0.4, 4.8, plinthMat, 0, 0.2, 0);
      addBox(THREE, g, 7.2, 3.4, 4.4, wallMat, 0, 2.05, 0);
      addBox(THREE, g, 3.8, 2.6, 3.2, wallMat, -1.4, 5.05, -0.3);
      addBox(THREE, g, 7.45, 0.45, 4.65, lamb(THREE, 0x9c7246), 0, 3.92, 0);
      // Recessed timber 2.1m door + Kandahari awning
      addBox(THREE, g, 1.1, 2.1, 0.14, darkWood, -2.0, 1.4, 2.22);
      addBox(THREE, g, 3.6, 0.18, 1.6, lamb(THREE, seed % 2 ? 0x1e6f84 : 0xc98a2c), 1.5, 2.62, 2.8, 0.22);
      // Rooftop solar panel tilted south + blue water tank
      addBox(THREE, g, 1.6, 0.08, 1.1, std(THREE, 0x183c6b, 0.28, 0.65), 1.8, 4.45, -0.4, 0.45);
      addCyl(THREE, g, 0.58, 0.58, 1.1, 8, std(THREE, 0x1d6896, 0.42, 0.06), -2.4, 6.85, -0.3);

      const winDark = basic(THREE, 0x362417);
      const winLit = basic(THREE, 0xffd17a);
      for (let wi = 0; wi < 3; wi++) {
        const isLit = (seed + wi) % 2 === 0;
        const w = addBox(THREE, g, 0.95, 1.15, 0.14, isLit ? winLit : winDark, -1.9 + wi * 2.0, 2.15, 2.21);
        if (isLit) markNight(w);
      }
      return g;
    }

    if (kind === 'wall') {
      const stoneTex = makeMudWallTexture(THREE, '#ae8d65');
      const stoneMat = cachedMat(THREE, 'qWallSt', function () { return new THREE.MeshLambertMaterial({ map: stoneTex }); });
      addBox(THREE, g, 7.1, 0.35, 1.35, lamb(THREE, 0x8f7556), 0, 0.175, 0);
      addBox(THREE, g, 6.8, 1.35, 0.9, stoneMat, 0, 0.88, 0);
      addBox(THREE, g, 7.0, 0.26, 1.12, lamb(THREE, 0xcab089), 0, 1.66, 0);
      for (const px of [-3.1, 0, 3.1]) addBox(THREE, g, 0.72, 1.9, 1.2, stoneMat, px, 1.05, 0);
      addScrubBush(THREE, g, 2.0, 0, 0.95, 0.68, seed);
      return g;
    }

    if (kind === 'barrier') {
      const concMat = lamb(THREE, 0xc2b7a6);
      const chevMat = cachedMat(THREE, 'qChevM', function () { return new THREE.MeshBasicMaterial({ map: makeChevronTexture(THREE) }); });
      addBox(THREE, g, 4.8, 0.55, 0.85, concMat, 0, 0.275, 0);
      addBox(THREE, g, 4.8, 0.65, 0.42, concMat, 0, 0.82, 0);
      addBox(THREE, g, 4.6, 0.24, 0.46, chevMat, 0, 0.92, 0);
      return g;
    }

    if (kind === 'sign') {
      const poleMat = lamb(THREE, 0x5c5750);
      if (seed % 2 === 1) {
        for (const px of [-0.9, 0.9]) addCyl(THREE, g, 0.07, 0.08, 3.1, 6, poleMat, px, 1.55, 0);
        const chevMat = cachedMat(THREE, 'qChevM', function () { return new THREE.MeshBasicMaterial({ map: makeChevronTexture(THREE) }); });
        addBox(THREE, g, 2.6, 1.2, 0.14, chevMat, 0, 2.65, 0);
      } else {
        const preset = SIGN_PRESETS[seed % SIGN_PRESETS.length];
        for (const px of [-1.4, 1.4]) addCyl(THREE, g, 0.09, 0.11, 4.4, 6, poleMat, px, 2.2, 0);
        const sMat = cachedMat(THREE, 'qSig|' + preset.title, function () { return new THREE.MeshBasicMaterial({ map: makeSignTexture(THREE, preset.title, preset.subtitle, preset) }); });
        addBox(THREE, g, 3.8, 1.9, 0.16, sMat, 0, 3.7, 0);
      }
      return g;
    }

    if (kind === 'billboard') {
      const preset = SIGN_PRESETS[(seed + 2) % SIGN_PRESETS.length];
      const legMat = lamb(THREE, 0x4b4742);
      const padMat = lamb(THREE, 0x9c8e7c);
      for (const lx of [-2.4, 2.4]) {
        addBox(THREE, g, 0.85, 0.42, 0.85, padMat, lx, 0.21, 0);
        addCyl(THREE, g, 0.14, 0.18, 6.2, 6, legMat, lx, 3.3, 0);
      }
      addBox(THREE, g, 6.8, 3.4, 0.28, lamb(THREE, 0x302c28), 0, 5.6, 0);
      const fMat = cachedMat(THREE, 'qBB|' + preset.title, function () { return new THREE.MeshBasicMaterial({ map: makeSignTexture(THREE, preset.title, preset.subtitle, preset), side: THREE.DoubleSide }); });
      const pGeo = cachedGeo(THREE, 'qBBP', function () { return new THREE.PlaneGeometry(6.4, 3.0); });
      const f1 = new THREE.Mesh(pGeo, fMat); f1.position.set(0, 5.6, 0.16); g.add(f1);
      const f2 = new THREE.Mesh(pGeo, fMat); f2.position.set(0, 5.6, -0.16); f2.rotation.y = Math.PI; g.add(f2);
      return g;
    }

    if (kind === 'wire') {
      const poleMat = lamb(THREE, 0x4d4640);
      for (const px of [-3.2, 3.2]) {
        addCyl(THREE, g, 0.11, 0.15, 7.6, 6, poleMat, px, 3.8, 0);
        addBox(THREE, g, 0.22, 0.18, 1.8, poleMat, px, 7.1, 0);
      }
      const wMat = basic(THREE, 0x222222);
      for (const wz of [-0.65, 0, 0.65]) addCyl(THREE, g, 0.025, 0.025, 6.6, 4, wMat, 0, 6.85, wz, 0, 0, Math.PI * 0.5);
      return g;
    }

    if (kind === 'shrine') {
      const whiteMat = lamb(THREE, 0xebe0cd);
      addBox(THREE, g, 5.2, 0.5, 5.2, lamb(THREE, 0x9c8b76), 0, 0.25, 0);
      addBox(THREE, g, 4.4, 3.0, 4.4, whiteMat, 0, 1.95, 0);
      addCyl(THREE, g, 1.75, 1.9, 1.0, 10, whiteMat, 0, 3.85, 0);
      const domeGeo = cachedGeo(THREE, 'qShDome', function () { return new THREE.SphereGeometry(1.82, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58); });
      const dome = new THREE.Mesh(domeGeo, std(THREE, 0x1e8f9a, 0.35, 0.15));
      dome.position.y = 4.3;
      g.add(dome);
      const fin = new THREE.Mesh(cachedGeo(THREE, 'qShFin', function () { return new THREE.ConeGeometry(0.14, 1.0, 6); }), std(THREE, 0xe3b852, 0.3, 0.65));
      fin.position.y = 6.45;
      g.add(fin);
      addBox(THREE, g, 1.35, 2.0, 0.2, lamb(THREE, 0x2c2018), 0, 1.45, 2.22);
      return g;
    }

    if (kind === 'flag') {
      addCyl(THREE, g, 0.26, 0.36, 0.38, 6, lamb(THREE, 0x8f8070), 0, 0.19, 0);
      addCyl(THREE, g, 0.06, 0.09, 6.2, 6, lamb(THREE, 0x524c46), 0, 3.3, 0);
      const variant = seed % 2 === 0 ? 'bazaar' : 'pk';
      const cloth = new THREE.Mesh(
        cachedGeo(THREE, 'qFlagP', function () { return new THREE.PlaneGeometry(2.3, 1.35); }),
        cachedMat(THREE, 'qFlagM|' + variant, function () { return new THREE.MeshBasicMaterial({ map: makeFlagTexture(THREE, variant), side: THREE.DoubleSide }); })
      );
      cloth.position.set(1.15, 5.65, 0);
      cloth.rotation.y = 0.18;
      g.add(cloth);
      return g;
    }

    if (kind === 'parkedCar') {
      // Reference scale: ~4.1m x 1.7m x 1.4m sedan or ~3.5m Bolan van
      const bodyMat = std(THREE, [0xe8e2d5, 0x9fa8ad, 0x1f6b75, 0xb85e32, 0xd8b25a][seed % 5], 0.58, 0.2);
      const glassMat = std(THREE, 0x26323a, 0.25, 0.5);
      const wheelMat = lamb(THREE, 0x1e1e1e);
      const isVan = seed % 3 === 0;
      const bodyLen = isVan ? 3.45 : 4.1;
      addBox(THREE, g, 1.7, 0.66, bodyLen, bodyMat, 0, 0.6, 0);
      addBox(THREE, g, 1.5, isVan ? 0.72 : 0.54, isVan ? 2.55 : 2.0, bodyMat, 0, isVan ? 1.24 : 1.15, isVan ? 0.1 : -0.14);
      addBox(THREE, g, 1.54, isVan ? 0.44 : 0.36, isVan ? 2.2 : 1.7, glassMat, 0, isVan ? 1.28 : 1.17, isVan ? 0.1 : -0.14);
      for (const wx of [-0.8, 0.8]) {
        for (const wz of [-1.22, 1.22]) addCyl(THREE, g, 0.31, 0.31, 0.2, 8, wheelMat, wx, 0.31, wz, 0, 0, Math.PI * 0.5);
      }
      const tailMat = basic(THREE, 0xd93a2b);
      for (const tx of [-0.56, 0.56]) markNight(addBox(THREE, g, 0.28, 0.14, 0.08, tailMat, tx, 0.66, bodyLen * 0.5 + 0.02));
      return g;
    }

    if (kind === 'overheadBanner') {
      const poleMat = lamb(THREE, 0x4f4942);
      const bt = [
        { t: 'KANDAHARI BAZAAR', sub: 'WELCOME TO QUETTA', bg: '#166f7d' },
        { t: 'BALOCHI SAJJI', sub: 'HANNA & URAK STOP', bg: '#9c3d22' },
        { t: 'BOLAN PASS ROUTE', sub: 'DRIVE SAFE · 40 KM/H', bg: '#b85c1d' },
        { t: 'QUETTA ORCHARD', sub: 'FRESH APPLES & GRAPES', bg: '#2f6a3e' }
      ][seed % 4];
      for (const px of [-2.4, 2.4]) {
        addBox(THREE, g, 0.6, 0.36, 0.6, lamb(THREE, 0x8f8272), px, 0.18, 0);
        addCyl(THREE, g, 0.09, 0.12, 5.8, 6, poleMat, px, 3.1, 0);
      }
      const bMat = cachedMat(THREE, 'qOB|' + bt.t, function () {
        return new THREE.MeshBasicMaterial({ map: makeSignTexture(THREE, bt.t, bt.sub, { bg: bt.bg, accentBar: '#f0c36a' }) });
      });
      markNight(addBox(THREE, g, 4.8, 1.35, 0.12, bMat, 0, 5.1, 0));
      const penCols = [0x28a3b0, 0xf0c36a, 0xd96b2b, 0x1e8f56];
      const penGeo = cachedGeo(THREE, 'qPenT', function () { return new THREE.ConeGeometry(0.24, 0.45, 3); });
      for (let i = 0; i < 6; i++) {
        const pen = new THREE.Mesh(penGeo, basic(THREE, penCols[(i + seed) % penCols.length]));
        pen.rotation.x = Math.PI;
        pen.position.set(-1.95 + i * 0.78, 4.22, 0);
        g.add(pen);
      }
      return g;
    }

    if (kind === 'clutter') {
      const variant = seed % 3;
      if (variant === 0) {
        addBox(THREE, g, 2.0, 0.24, 2.0, lamb(THREE, 0x8f7d68), 0, 0.12, 0);
        addBox(THREE, g, 1.7, 1.3, 1.7, lamb(THREE, 0xb08d63), 0, 0.85, 0);
        addCyl(THREE, g, 0.76, 0.76, 1.45, 10, std(THREE, 0x1d6896, 0.42, 0.05), 0, 2.22, 0);
        addCyl(THREE, g, 0.32, 0.36, 0.16, 8, lamb(THREE, 0x143d57), 0, 3.02, 0);
      } else if (variant === 1) {
        addBox(THREE, g, 2.0, 0.25, 1.4, lamb(THREE, 0x9c9284), 0, 0.125, 0);
        addBox(THREE, g, 1.45, 1.75, 0.95, std(THREE, 0x5c6266, 0.65, 0.35), 0, 1.12, 0);
        const chevMat = cachedMat(THREE, 'qChevM', function () { return new THREE.MeshBasicMaterial({ map: makeChevronTexture(THREE) }); });
        addBox(THREE, g, 0.55, 0.25, 0.06, chevMat, 0, 1.3, 0.49);
      } else {
        const crateMat = lamb(THREE, 0x9b6b3c);
        for (let ci = 0; ci < 3; ci++) {
          addBox(THREE, g, 0.85, 0.55, 0.65, crateMat, (ci - 1) * 0.9, 0.28 + (ci === 1 ? 0.55 : 0), (ci % 2) * 0.15, 0, (rng() - 0.5) * 0.22, 0);
        }
        for (let ki = -1; ki <= 1; ki++) addBox(THREE, g, 1.1, 0.32, 0.38, lamb(THREE, ki === 0 ? 0xf2e8d4 : 0x2a2622), ki * 1.12, 0.16, 1.1);
      }
      return g;
    }

    addSphere(THREE, g, 1.2, 6, 5, lamb(THREE, 0xaa8256), 0, 0.45, 0, 1.2, 0.65, 1.0);
    return g;
  }

  // ---- Midground Continuous Backdrop Layer ----
  function buildBackdrop(THREE, zone, ctx) {
    THREE = getTHREE(THREE, ctx);
    const zId = (zone && zone.id) || 'jinnah-road';
    const side = (ctx && ctx.side === -1) ? -1 : 1;
    const faceDir = side > 0 ? -1 : 1;
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;
    const rng = makeRng(seed + zId.length * 31 + (side > 0 ? 11 : 7));
    const g = new THREE.Group();
    g.userData.backdropZone = zId;

    if (zId === 'hanna-lake' && side === 1) {
      // Shimmering animated turquoise Hanna Lake basin strip & ochre far shore
      const bankMat = lamb(THREE, 0xcab082);
      addBox(THREE, g, 5.2, 0.95, 22.4, bankMat, -4.6, 0.15, 0);
      const waterMat = getHannaLakeMaterial(THREE);
      const waterGeo = cachedGeo(THREE, 'qLakeBd', function () {
        const wg = new THREE.PlaneGeometry(34, 22.6, 10, 8);
        wg.rotateX(-Math.PI * 0.5);
        return wg;
      });
      const water = new THREE.Mesh(waterGeo, waterMat);
      water.position.set(14.5, -0.25, 0);
      markAnim(water);
      bindLakeTick(water, waterMat);
      g.add(water);

      const farHillTex = makeStrataTexture(THREE);
      const farHillMat = cachedMat(THREE, 'qHBFar', function () { return new THREE.MeshLambertMaterial({ map: farHillTex }); });
      const hGeo = cachedGeo(THREE, 'qHBFarC', function () { return new THREE.ConeGeometry(8.5, 1.0, 6); });
      for (let i = 0; i < 2; i++) {
        const h = 9 + rng() * 6;
        const hill = new THREE.Mesh(hGeo, farHillMat);
        hill.scale.set(1.05, h, 1.3);
        hill.position.set(28.5, h * 0.4, (i === 0 ? -5.8 : 5.8));
        g.add(hill);
      }
      return g;
    }

    if (zId === 'bolan-pass' || zId === 'koh-e-murdar' || (zId === 'hanna-lake' && side === -1)) {
      const palette = zId === 'bolan-pass'
        ? ['#b5733e', '#8e4c2a', '#c9965d', '#733a22', '#d6a972']
        : ['#b8834d', '#9e5d38', '#c99b63', '#844b2f', '#d4ae79'];
      const strataTex = makeStrataTexture(THREE, palette);
      const strataMat = cachedMat(THREE, 'qBdSt|' + zId, function () { return new THREE.MeshLambertMaterial({ map: strataTex }); });
      addBox(THREE, g, 8.8, 9.5 + rng() * 3.5, 21.5, strataMat, side * 1.5, 4.5, 0);
      const cragGeo = cachedGeo(THREE, 'qBdCrag', function () { return new THREE.ConeGeometry(6.0, 1.0, 6); });
      for (let i = -1; i <= 1; i++) {
        const pkH = 12 + rng() * 6;
        const crag = new THREE.Mesh(cragGeo, strataMat);
        crag.scale.set(0.95, pkH, 1.2);
        crag.position.set(side * (2.4 + rng() * 1.4), pkH * 0.48, i * 6.4);
        crag.rotation.y = rng() * Math.PI;
        g.add(crag);
      }
      if (zId === 'koh-e-murdar' && side === 1 && seed % 2 === 0) {
        addBox(THREE, g, 3.2, 4.2, 3.2, lamb(THREE, 0xc8a173), side * 1.0, 10.5, 0);
        markNight(addBox(THREE, g, 0.9, 0.9, 0.25, basic(THREE, 0xffcf70), 0, 11.0, 1.6));
      }
      return g;
    }

    if (zId === 'urak-valley') {
      const stoneTex = makeMudWallTexture(THREE, '#b39066');
      const stoneMat = cachedMat(THREE, 'qUrStone', function () { return new THREE.MeshLambertMaterial({ map: stoneTex }); });
      addBox(THREE, g, 6.2, 2.4, 22, stoneMat, 0, 1.2, 0);
      const leafTex = getOrchardLeafTex(THREE, seed % 2 === 0 ? 'apricot' : 'olive');
      const leafMat = cachedMat(THREE, 'qUrLeaf|' + (seed % 2), function () {
        return new THREE.MeshLambertMaterial({ map: leafTex, alphaTest: 0.34, side: THREE.DoubleSide });
      });
      const cardGeo = cachedGeo(THREE, 'qUrCard', function () { return new THREE.PlaneGeometry(5.6, 4.6); });
      for (let i = -2; i <= 2; i++) {
        const card = new THREE.Mesh(cardGeo, leafMat);
        card.position.set(side * 1.2, 4.3 + rng() * 0.9, i * 4.0);
        card.rotation.y = Math.PI * 0.5 + (rng() - 0.5) * 0.4;
        g.add(card);
      }
      addBox(THREE, g, 5.5, 5.2, 6.2, cachedMat(THREE, 'qUrFarm', function () { return new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, '#cfa878') }); }), side * 3.2, 4.6, (rng() - 0.5) * 6);
      markNight(addBox(THREE, g, 0.9, 0.9, 0.2, basic(THREE, 0xffd27a), side * 0.4, 5.0, 0.8));
      return g;
    }

    // Default / 'jinnah-road': continuous Kandahari Bazaar street wall with inward awnings & solar panels
    const wallPalette = ['#d5bc96', '#c8a172', '#dfc9a6', '#be9668'];
    const winLitMat = basic(THREE, 0xffd175);
    const winDarkMat = basic(THREE, 0x2f2015);
    const solarMat = std(THREE, 0x183c6b, 0.28, 0.65);
    const tankMat = std(THREE, 0x1d6896, 0.42, 0.05);
    for (let i = 0; i < 3; i++) {
      const bz = -6.8 + i * 6.8;
      const bh = 3.8 + (1 + ((seed + i) % 2)) * 3.2; // 7.0m or 10.2m
      const hex = wallPalette[(seed + i) % wallPalette.length];
      const wMat = cachedMat(THREE, 'qJB|' + hex, function () { return new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, hex) }); });
      addBox(THREE, g, 6.5, 0.42, 6.6, lamb(THREE, 0x8d7b64), -faceDir * 1.2, 0.21, bz);
      addBox(THREE, g, 6.2, bh, 6.4, wMat, -faceDir * 1.2, bh * 0.5 + 0.35, bz);
      addBox(THREE, g, 1.4, 0.2, 5.6, lamb(THREE, (seed + i) % 2 === 0 ? 0x1c7885 : 0xc86b28), -faceDir * 1.2 + faceDir * 3.6, 3.2, bz);
      if (i === 1) addCyl(THREE, g, 0.85, 0.85, 1.5, 8, tankMat, -faceDir * 1.0, bh + 1.1, bz);
      if (i === 0) addBox(THREE, g, 1.9, 0.08, 1.3, solarMat, -faceDir * 1.0, bh + 0.68, bz, 0.38);

      const faceX = -faceDir * 1.2 + faceDir * 3.14;
      const rows = bh > 8 ? 2 : 1;
      for (let row = 0; row < rows; row++) {
        for (let col = -1; col <= 1; col += 2) {
          const isLit = (seed + i + row + col) % 2 === 0;
          const w = addBox(THREE, g, 0.14, 1.15, 0.95, isLit ? winLitMat : winDarkMat, faceX, 5.0 + row * 3.0, bz + col * 1.55);
          if (isLit) markNight(w);
        }
      }
    }
    return g;
  }

  // ---- Lamps ----
  function buildLamp(THREE, style, ctx) {
    THREE = getTHREE(THREE, ctx);
    const g = new THREE.Group();
    const s = style || 'sodium';
    const poleMat = std(THREE, s === 'bazaar' ? 0x3b4448 : 0x57524a, 0.65, 0.45);
    addBox(THREE, g, 0.56, 0.32, 0.56, lamb(THREE, 0x948776), 0, 0.16, 0);
    addCyl(THREE, g, 0.09, 0.13, 6.2, 8, poleMat, 0, 3.3, 0);
    addBox(THREE, g, 1.65, 0.13, 0.13, poleMat, 0.76, 6.3, 0);
    const bulbColor = s === 'solar' ? 0xffe49c : s === 'bazaar' ? 0xffc668 : 0xffb35c;
    markNight(addBox(THREE, g, 0.46, 0.16, 0.28, basic(THREE, bulbColor), 1.48, 6.18, 0));
    if (s === 'solar') {
      addBox(THREE, g, 1.1, 0.08, 0.72, std(THREE, 0x1c3a5e, 0.28, 0.55), -0.25, 6.65, 0, 0, 0, 0.36);
    }
    g.userData.lampStyle = s;
    return g;
  }

  // ---- Export ----
  const root = typeof window !== 'undefined' ? window : globalThis;
  root.NFSTracks = root.NFSTracks || {};
  root.NFSTracks.quetta = {
    id: 'quetta',
    city: 'Quetta',
    gantryStyle: {
      primary: '#1f7c8a',
      secondary: '#183c47',
      accent: '#f0c36a',
      textTop: 'START · FINISH',
      textBottom: 'HANNA & BOLAN · QUETTA',
      bgTop: '#10222a',
      bgBot: '#1b3e48',
      textColor: '#f8fafc',
      bgHex: '#12262e',
      borderHex: '#28a3b0'
    },
    zones: zones,
    landmarkPlacements: landmarkPlacements,
    buildLandmark: buildLandmark,
    buildProp: buildProp,
    buildBackdrop: buildBackdrop,
    buildLamp: buildLamp,
    potholeProfile: { density: 0.75, size: 1.25, muddy: false },
    dayNight: {
      startPhase: 0.32,
      endPhase: 0.92,
      sunColor: '#ffe2ad',
      duskColor: '#e07a3f',
      nightColor: '#6d83b5',
      skyNight: ['#070b18', '#111b33', '#2a2230'],
      fogNight: '#121828'
    }
  };
})();
