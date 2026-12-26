/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/lahore.js
 * Lahore — Mall Road & Old City (DUSK, weather: 'clear')
 * Authentic Indo-Saracenic heritage, Anarkali & Food Street glow,
 * Liberty/Gulberg 1990s neon, Walled City jharokas, Lahore Canal reflections,
 * layered banyan/neem/pipal/gulmohar trees, and Badshahi/Minar-e-Pakistan.
 * Compatible with Three.js 0.149.0 (UMD/IIFE, zero external dependencies).
 * Every procedural CanvasTexture is marked with tex._nfsOwned = true.
 * Shared geometries/materials are marked userData._nfsShared = true.
 * ============================================================================ */
(function () {
  'use strict';

  var LAHORE_SIGNS = [
    { title: 'MALL ROAD', sub: 'HERITAGE · LAHORE', bg: '#5a1e18', fg: '#f8e6c1', accent: '#e0a848' },
    { title: 'ANARKALI', sub: 'BAZAAR & FOOD STREET', bg: '#6e2316', fg: '#ffeed2', accent: '#ff9e2c' },
    { title: 'LAKSHMI CHOWK', sub: 'KARAHI · TIKKA · CHAI', bg: '#3e1828', fg: '#ffe7be', accent: '#ff5e78' },
    { title: 'LIBERTY MARKET', sub: 'GULBERG · EST. 1966', bg: '#122238', fg: '#7df4ff', accent: '#ff48b0' },
    { title: 'LAHORE ZINDABAD', sub: 'HEART OF PAKISTAN', bg: '#0c3b24', fg: '#f4fff6', accent: '#f6d264' },
    { title: 'BADSHAHI', sub: 'GREATER IQBAL PARK', bg: '#4e1f1c', fg: '#fdf0dc', accent: '#e6b868' },
    { title: 'KULFA & LASSI', sub: 'OLD CITY SPECIAL', bg: '#4b1f3b', fg: '#fff1cc', accent: '#f5b041' }
  ];

  var NEON_TEXTS = [
    { text: 'LIBERTY MARKET', color: '#39f0ff', sub: 'GULBERG' },
    { text: 'LAKSHMI CHOWK', color: '#ff5296', sub: 'FOOD STREET' },
    { text: 'ANARKALI', color: '#ffb838', sub: 'BAZAAR' },
    { text: 'LAHORE CINEMA', color: '#a86eff', sub: 'NOW SHOWING' },
    { text: 'KULFA & LASSI', color: '#58ff9a', sub: 'OPEN LATE' }
  ];

  function hashNum(n) {
    var x = Math.sin((n + 1) * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function pick(arr, seed) {
    return arr[Math.abs(Math.floor(seed || 0)) % arr.length];
  }

  // -------------------- MODULE CACHES --------------------
  var _cache = {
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
    var g = _cache.geo.get(key);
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
    var m = _cache.mat.get(key);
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
    var t = factory();
    if (t) _cache.tex.set(key, t);
    return t;
  }

  function stdMat(T, hex, rough, metal, extra) {
    var key = 'S|' + hex + '|' + rough + '|' + metal + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      var cfg = { color: hex, roughness: rough !== undefined ? rough : 0.78, metalness: metal !== undefined ? metal : 0.06 };
      if (extra) for (var k in extra) cfg[k] = extra[k];
      return new T.MeshStandardMaterial(cfg);
    });
  }

  function lambMat(T, hex, extra) {
    var key = 'L|' + hex + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      var cfg = { color: hex };
      if (extra) for (var k in extra) cfg[k] = extra[k];
      return new T.MeshLambertMaterial(cfg);
    });
  }

  function basicMat(T, hex, extra) {
    var key = 'B|' + hex + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      var cfg = { color: hex };
      if (extra) for (var k in extra) cfg[k] = extra[k];
      return new T.MeshBasicMaterial(cfg);
    });
  }

  function addBox(T, parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    var g = cachedGeo(T, 'B|' + w.toFixed(3) + '|' + h.toFixed(3) + '|' + d.toFixed(3), function () {
      return new T.BoxGeometry(w, h, d);
    });
    var m = new T.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }

  function addCyl(T, parent, rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    var g = cachedGeo(T, 'C|' + rt.toFixed(3) + '|' + rb.toFixed(3) + '|' + h.toFixed(3) + '|' + segs, function () {
      return new T.CylinderGeometry(rt, rb, h, segs);
    });
    var m = new T.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }

  function addSphere(T, parent, r, ws, hs, mat, x, y, z, sx, sy, sz) {
    var g = cachedGeo(T, 'S|' + r.toFixed(3) + '|' + ws + '|' + hs, function () {
      return new T.SphereGeometry(r, ws, hs);
    });
    var m = new T.Mesh(g, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (sx !== undefined) m.scale.set(sx, sy !== undefined ? sy : sx, sz !== undefined ? sz : sx);
    parent.add(m);
    return m;
  }

  function markNight(mesh) {
    if (mesh) {
      mesh.userData = mesh.userData || {};
      mesh.userData.nightEmissive = true;
    }
    return mesh;
  }

  function markAnim(mesh) {
    if (mesh) {
      mesh.userData = mesh.userData || {};
      mesh.userData.animated = true;
      mesh.userData.keepSeparate = true;
    }
    return mesh;
  }

  function ownTex(canvas, THREE, opts) {
    var tex = new THREE.CanvasTexture(canvas);
    if (THREE.sRGBEncoding !== undefined && (!opts || opts.srgb !== false)) {
      tex.encoding = THREE.sRGBEncoding;
    }
    tex.anisotropy = 4;
    if (opts && opts.repeatX) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (tex.repeat && typeof tex.repeat.set === 'function') {
        tex.repeat.set(opts.repeatX, opts.repeatY || 1);
      }
    }
    tex.needsUpdate = true;
    tex._nfsOwned = true;
    return tex;
  }

  function makeCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  }

  // -------------------- PROCEDURAL TEXTURES --------------------
  function makeBrickTexture(THREE, baseHex, mortarHex, archRow) {
    var key = 'brick2|' + baseHex + '|' + mortarHex;
    return cachedTex(THREE, key, function () {
      var cv = makeCanvas(256, 256);
      var c = cv.getContext('2d');
      // Subtle recessed sandy-grey mortar (never bright thick white grid lines!)
      c.fillStyle = mortarHex && mortarHex !== '#d8c2a6' && mortarHex !== '#dfc6a8' && mortarHex !== '#e4cca9'
        ? mortarHex : '#7c6b5e';
      c.fillRect(0, 0, 256, 256);
      var rows = 32, cols = 16, rh = 256 / rows, cw = 256 / cols;
      for (var r = 0; r < rows; r++) {
        var off = (r % 2) * (cw * 0.5);
        for (var col = -1; col <= cols; col++) {
          var v = 0.80 + hashNum(r * 19 + col * 11) * 0.34;
          c.fillStyle = baseHex || '#8d3528';
          c.globalAlpha = Math.min(1, v);
          c.fillRect(col * cw + off + 0.8, r * rh + 0.8, cw - 1.4, rh - 1.4);
          if (hashNum(r * 37 + col * 23) > 0.88) {
            c.fillStyle = '#3b241d';
            c.globalAlpha = 0.24;
            c.fillRect(col * cw + off + 0.8, r * rh + 0.8, cw - 1.4, rh - 1.4);
          }
        }
      }
      c.globalAlpha = 1;
      // Gentle vertical weathering streaks so facades feel grounded & aged
      for (var s = 0; s < 10; s++) {
        var sx = hashNum(s * 53 + 7) * 256;
        c.fillStyle = s % 2 ? 'rgba(34,20,16,0.12)' : 'rgba(210,196,178,0.06)';
        c.fillRect(sx, 0, 8 + (s % 5) * 3, 256);
      }
      return ownTex(cv, THREE, { repeatX: 2, repeatY: 2 });
    });
  }

  function makeJharokaTexture(THREE) {
    return cachedTex(THREE, 'jharoka', function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#b97b56';
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = '#7e3a28';
      c.fillRect(0, 20, 128, 6);
      c.fillRect(0, 68, 128, 6);
      c.fillRect(0, 112, 128, 8);
      for (var i = 0; i < 2; i++) {
        var x = 18 + i * 56;
        c.fillStyle = '#3b1f14';
        c.fillRect(x, 30, 36, 34);
        c.fillStyle = '#f8b95b';
        c.fillRect(x + 4, 34, 28, 26);
        c.strokeStyle = '#532917';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x + 18, 34); c.lineTo(x + 18, 60);
        c.moveTo(x + 4, 47); c.lineTo(x + 32, 47);
        c.stroke();
        c.fillStyle = '#4a2315';
        c.beginPath();
        c.arc(x + 18, 88, 13, Math.PI, 0);
        c.lineTo(x + 31, 108); c.lineTo(x + 5, 108); c.closePath();
        c.fill();
        c.fillStyle = '#e79e44';
        c.fillRect(x + 11, 86, 14, 18);
      }
      return ownTex(cv, THREE);
    });
  }

  function makeBarkTex(THREE) {
    return cachedTex(THREE, 'lhrBark', function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#4d3a2c';
      c.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 36; i++) {
        var x = (i * 17) % 128;
        c.fillStyle = i % 2 ? '#3a2a1e' : '#5f4938';
        c.fillRect(x, 0, 3 + (i % 3), 128);
      }
      for (var k = 0; k < 28; k++) {
        c.fillStyle = 'rgba(28,18,12,0.45)';
        c.fillRect((k * 43) % 128, (k * 29) % 128, 10, 3);
      }
      return ownTex(cv, THREE, { repeatX: 1, repeatY: 2 });
    });
  }

  // Alpha-cutout broadleaf foliage spray (banyan / neem / pipal / gulmohar!)
  function makeLeafSprayTex(THREE, variant) {
    var key = 'leafSpray|' + variant;
    return cachedTex(THREE, key, function () {
      var cv = makeCanvas(256, 256);
      var c = cv.getContext('2d');
      c.clearRect(0, 0, 256, 256);
      var palette = variant === 'gulmohar'
        ? ['#245222', '#2f6428', '#3c7530', '#d94824', '#e8682c', '#c9341d']
        : variant === 'cypress'
          ? ['#15381d', '#1c4724', '#25562c', '#2e6334']
          : ['#1f4a21', '#2a5d29', '#366f31', '#447f36', '#265325'];
      // Fine interior twig lines
      c.strokeStyle = '#3b2b1e';
      c.lineWidth = 3;
      for (var t = 0; t < 4; t++) {
        var ang = -Math.PI * 0.5 + (t - 1.5) * 0.42;
        c.beginPath();
        c.moveTo(128, 224);
        c.lineTo(128 + Math.cos(ang) * 90, 128 + Math.sin(ang) * 55);
        c.stroke();
      }
      // Layered botanical leaf cluster oval sprays with dappled gaps
      var count = variant === 'cypress' ? 48 : 56;
      for (var i = 0; i < count; i++) {
        var a = hashNum(i * 11 + (variant === 'gulmohar' ? 7 : 3)) * Math.PI * 2;
        var radR = Math.pow(hashNum(i * 17 + 5), 0.7) * (variant === 'cypress' ? 68 : 88);
        var lx = 128 + Math.cos(a) * radR * (variant === 'cypress' ? 0.65 : 1.0);
        var ly = 128 + Math.sin(a) * radR * (variant === 'cypress' ? 1.25 : 0.85);
        var rx = 14 + hashNum(i * 23) * (variant === 'gulmohar' ? 16 : 18);
        var ry = rx * (variant === 'cypress' ? 0.45 : 0.62);
        c.fillStyle = palette[i % palette.length];
        c.beginPath();
        c.ellipse(lx, ly, rx, ry, a + hashNum(i) * 0.8, 0, Math.PI * 2);
        c.fill();
      }
      return ownTex(cv, THREE);
    });
  }

  function makeTruckArtTexture(THREE) {
    return cachedTex(THREE, 'truckArt', function () {
      var cv = makeCanvas(256, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#183a66';
      c.fillRect(0, 0, 256, 128);
      var colors = ['#ff4268', '#ffd23f', '#2ae894', '#ff8c2c', '#38d9ff'];
      for (var i = 0; i < 16; i++) {
        c.fillStyle = colors[i % colors.length];
        c.fillRect(i * 16, 0, 14, 14);
        c.fillRect(i * 16, 114, 14, 14);
      }
      var centers = [48, 128, 208];
      for (var k = 0; k < centers.length; k++) {
        var cx = centers[k], cy = 64;
        c.fillStyle = colors[(k + 1) % colors.length];
        c.beginPath(); c.arc(cx, cy, 32, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff5d6';
        c.beginPath(); c.arc(cx, cy, 22, 0, Math.PI * 2); c.fill();
        c.fillStyle = colors[(k + 3) % colors.length];
        c.beginPath(); c.arc(cx, cy, 12, 0, Math.PI * 2); c.fill();
        for (var p = 0; p < 8; p++) {
          var a = (p / 8) * Math.PI * 2;
          c.fillStyle = colors[p % colors.length];
          c.beginPath();
          c.arc(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26, 5, 0, Math.PI * 2);
          c.fill();
        }
      }
      c.fillStyle = '#fff8e0';
      c.font = 'bold 20px sans-serif';
      c.textAlign = 'center';
      c.fillText('LAHORE ZINDABAD', 128, 71);
      return ownTex(cv, THREE);
    });
  }

  function makeSignTexture(THREE, title, sub, bg, fg, accent) {
    var key = 'sign|' + title + '|' + sub + '|' + bg;
    return cachedTex(THREE, key, function () {
      var cv = makeCanvas(256, 128);
      var c = cv.getContext('2d');
      c.fillStyle = bg || '#5a1e18';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = accent || '#e0a848';
      c.lineWidth = 6;
      c.strokeRect(5, 5, 246, 118);
      c.strokeStyle = fg || '#fff2d2';
      c.lineWidth = 1.5;
      c.strokeRect(12, 12, 232, 104);
      c.fillStyle = fg || '#fff2d2';
      c.font = 'bold 26px sans-serif';
      c.textAlign = 'center';
      c.fillText(title, 128, 60);
      c.fillStyle = accent || '#e0a848';
      c.font = 'bold 14px sans-serif';
      c.fillText(sub || 'LAHORE', 128, 92);
      return ownTex(cv, THREE);
    });
  }

  function makeNeonTexture(THREE, text, color, sub) {
    var key = 'neon|' + text + '|' + color;
    return cachedTex(THREE, key, function () {
      var cv = makeCanvas(256, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#0d0c1c';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = color;
      c.lineWidth = 6;
      c.shadowColor = color;
      c.shadowBlur = 12;
      c.strokeRect(8, 8, 240, 112);
      c.fillStyle = '#ffffff';
      c.font = 'bold 25px sans-serif';
      c.textAlign = 'center';
      c.fillText(text, 128, 62);
      c.fillStyle = color;
      c.font = 'bold 16px sans-serif';
      c.fillText(sub || 'LAHORE', 128, 96);
      c.shadowBlur = 0;
      return ownTex(cv, THREE);
    });
  }

  function makeFlagTexture(THREE) {
    return cachedTex(THREE, 'pkFlag', function () {
      var cv = makeCanvas(128, 64);
      var c = cv.getContext('2d');
      c.fillStyle = '#01411C';
      c.fillRect(0, 0, 128, 64);
      c.fillStyle = '#FFFFFF';
      c.fillRect(0, 0, 32, 64);
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(78, 32, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#01411C';
      c.beginPath(); c.arc(84, 29, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      for (var i = 0; i < 10; i++) {
        var r = (i % 2 === 0) ? 7 : 3;
        var a = -Math.PI / 2 + (i * Math.PI) / 5;
        var sx = 92 + Math.cos(a) * r, sy = 25 + Math.sin(a) * r;
        if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
      }
      c.closePath();
      c.fill();
      return ownTex(cv, THREE);
    });
  }

  function makeClockTexture(THREE) {
    return cachedTex(THREE, 'clock', function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#f9ecd0';
      c.beginPath(); c.arc(64, 64, 60, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#3b2416';
      c.lineWidth = 6;
      c.stroke();
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2;
        c.beginPath();
        c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
        c.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53);
        c.lineWidth = i % 3 === 0 ? 4 : 2;
        c.stroke();
      }
      c.strokeStyle = '#1f120b';
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.stroke();
      c.lineWidth = 5;
      c.beginPath(); c.moveTo(64, 64); c.lineTo(94, 72); c.stroke();
      c.fillStyle = '#3b2416';
      c.beginPath(); c.arc(64, 64, 5, 0, Math.PI * 2); c.fill();
      return ownTex(cv, THREE);
    });
  }

  function makeAwningTexture(THREE, stripeA, stripeB) {
    var key = 'awn|' + stripeA + '|' + stripeB;
    return cachedTex(THREE, key, function () {
      var cv = makeCanvas(128, 64);
      var c = cv.getContext('2d');
      for (var i = 0; i < 8; i++) {
        c.fillStyle = (i % 2 === 0) ? stripeA : stripeB;
        c.fillRect(i * 16, 0, 16, 64);
      }
      return ownTex(cv, THREE);
    });
  }

  function makeLatticeTexture(THREE) {
    return cachedTex(THREE, 'lattice', function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#d7d2c8';
      c.fillRect(0, 0, 128, 128);
      c.strokeStyle = '#5c5852';
      c.lineWidth = 3;
      for (var y = 0; y < 128; y += 16) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke();
      }
      for (var x = 0; x < 128; x += 24) {
        c.fillStyle = '#8b8378';
        c.fillRect(x + 4, 4, 14, 120);
      }
      c.fillStyle = '#2d333b';
      for (var ry = 8; ry < 128; ry += 16) {
        for (var rx = 8; rx < 128; rx += 24) c.fillRect(rx, ry, 7, 8);
      }
      return ownTex(cv, THREE);
    });
  }

  // -------------------- ANIMATED LAHORE CANAL / REFLECTING BASIN --------------------
  function getCanalWaterMaterial(T) {
    ensureCache(T);
    if (_cache.waterMat) return _cache.waterMat;
    if (window.NFSThreeShaders && typeof window.NFSThreeShaders.createWaterMaterial === 'function') {
      var wm = window.NFSThreeShaders.createWaterMaterial(T, {
        preset: 'canal',
        waveHeight: 0.04,
        waveSpeed: 0.75,
        foamStrength: 0.25,
        edgeFoam: 0.35,
        side: T.DoubleSide
      });
      wm.userData = wm.userData || {};
      wm.userData._nfsShared = true;
      _cache.waterMat = wm;
      return wm;
    }
    if (typeof T.ShaderMaterial === 'function') {
      var mat = new T.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new T.Color(0x164a58) },
          uTint: { value: new T.Color(0x286f6e) },
          uDuskRef: { value: new T.Color(0xf0a058) },
          uGlow: { value: new T.Color(0xffd782) }
        },
        vertexShader: [
          'uniform float uTime;',
          'varying vec2 vUv;',
          'void main() {',
          '  vUv = uv;',
          '  vec3 p = position;',
          '  p.y += sin(p.z * 0.6 + uTime * 1.8) * 0.035;',
          '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
          '}'
        ].join('\n'),
        fragmentShader: [
          '#ifdef GL_FRAGMENT_PRECISION_HIGH',
          'precision highp float;',
          '#else',
          'precision mediump float;',
          '#endif',
          'uniform float uTime;',
          'uniform vec3 uDeep;',
          'uniform vec3 uTint;',
          'uniform vec3 uDuskRef;',
          'uniform vec3 uGlow;',
          'varying vec2 vUv;',
          'void main() {',
          '  float edge = min(vUv.x, 1.0 - vUv.x) * 2.0;',
          '  vec3 col = mix(uDeep, uTint, smoothstep(0.0, 0.7, edge));',
          '  float r1 = sin(vUv.y * 38.0 - uTime * 2.0 + sin(vUv.x * 16.0) * 1.2);',
          '  float r2 = sin(vUv.x * 28.0 + uTime * 1.4);',
          '  float spec = smoothstep(0.65, 0.98, r1 * 0.6 + r2 * 0.4);',
          '  col = mix(col, uDuskRef, 0.25 + 0.15 * sin(vUv.y * 9.0 + uTime * 0.6));',
          '  col += uGlow * spec * 0.38;',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n'),
        side: T.DoubleSide
      });
      mat.userData = mat.userData || {};
      mat.userData._nfsShared = true;
      _cache.waterMat = mat;
      return mat;
    }
    var fb = stdMat(T, 0x1e6068, 0.18, 0.35);
    _cache.waterMat = fb;
    return fb;
  }

  function bindCanalTick(mesh, mat) {
    if (!mat) return;
    var sh = window.NFSThreeShaders;
    if (sh && typeof sh.updateWaterMaterial === 'function' && mat.uniforms) {
      mesh.onBeforeRender = function (_r, scene) {
        var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (!_cache.waterStart) _cache.waterStart = now;
        sh.updateWaterMaterial(mat, (now - _cache.waterStart) * 0.001, {
          fogColor: (scene && scene.fog && scene.fog.color) || undefined,
          fogDensity: (scene && scene.fog && scene.fog.density) || undefined
        });
      };
      return;
    }
    if (!mat.uniforms || !mat.uniforms.uTime) return;
    mesh.onBeforeRender = function () {
      var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (!_cache.waterStart) _cache.waterStart = now;
      mat.uniforms.uTime.value = (now - _cache.waterStart) * 0.001;
    };
  }

  // -------------------- ZONES --------------------
  var ZONES = [
    {
      id: 'mall',
      name: 'The Mall & GPO Heritage',
      subtitle: 'Indo-Saracenic Red Brick & Colonial Lamps',
      startFrac: 0.0,
      endFrac: 0.2,
      props: ['brickFacade', 'neem', 'flag', 'billboard', 'parkedCar', 'overheadBanner', 'speedSign'],
      billboards: ['MALL ROAD', 'LAHORE ZINDABAD'],
      sideBias: {
        left: ['brickFacade', 'parkedCar', 'neem', 'flag', 'overheadBanner', 'brickFacade', 'billboard'],
        right: ['neem', 'brickFacade', 'speedSign', 'flag', 'parkedCar', 'neem', 'billboard']
      },
      accent: '#e09b4a',
      lampStyle: 'heritage'
    },
    {
      id: 'anarkali',
      name: 'Anarkali Bazaar & Food Street',
      subtitle: 'Glowing Shopfronts, Truck Art & Brass Lanterns',
      startFrac: 0.2,
      endFrac: 0.42,
      props: ['stall', 'dhaba', 'truckart', 'lanternArch', 'wire', 'billboard', 'chaiCart', 'overheadBanner', 'parkedCar'],
      billboards: ['ANARKALI', 'LAKSHMI CHOWK', 'KULFA & LASSI'],
      sideBias: {
        left: ['stall', 'chaiCart', 'dhaba', 'overheadBanner', 'truckart', 'parkedCar', 'lanternArch', 'billboard', 'wire'],
        right: ['dhaba', 'stall', 'parkedCar', 'lanternArch', 'chaiCart', 'truckart', 'stall', 'wire']
      },
      accent: '#ff8e3c',
      lampStyle: 'bazaar'
    },
    {
      id: 'gulberg',
      name: 'Liberty & Gulberg Neon Strip',
      subtitle: '1990s Neon Signs, Hoardings & Bus Stops',
      startFrac: 0.42,
      endFrac: 0.62,
      props: ['neon', 'billboard', 'busStop', 'truckart', 'wire', 'parkedCar', 'overheadBanner', 'speedSign'],
      billboards: ['LIBERTY MARKET', 'LAKSHMI CHOWK', 'LAHORE ZINDABAD'],
      sideBias: {
        left: ['neon', 'parkedCar', 'billboard', 'overheadBanner', 'busStop', 'neon', 'wire'],
        right: ['billboard', 'neon', 'speedSign', 'busStop', 'parkedCar', 'truckart', 'neon']
      },
      accent: '#ff48b0',
      lampStyle: 'modern'
    },
    {
      id: 'walled_city',
      name: 'Walled City & Bhati Gate',
      subtitle: 'Carved Jharoka Balconies & Sandstone Arches',
      startFrac: 0.62,
      endFrac: 0.82,
      props: ['jharokaHouse', 'stall', 'lanternArch', 'wire', 'dhaba', 'chaiCart', 'waterTank', 'parkedCar'],
      billboards: ['ANARKALI', 'KULFA & LASSI'],
      sideBias: {
        left: ['jharokaHouse', 'chaiCart', 'stall', 'waterTank', 'wire', 'jharokaHouse', 'lanternArch'],
        right: ['jharokaHouse', 'parkedCar', 'dhaba', 'lanternArch', 'jharokaHouse', 'chaiCart', 'wire']
      },
      accent: '#f0a250',
      lampStyle: 'bazaar'
    },
    {
      id: 'iqbal_park',
      name: 'Greater Iqbal Park & Badshahi Approach',
      subtitle: 'Ceremonial Avenue, Cypress Rows & Mughal Skyline',
      startFrac: 0.82,
      endFrac: 1.0,
      props: ['cypress', 'flag', 'neem', 'billboard', 'lanternArch', 'overheadBanner', 'speedSign'],
      billboards: ['BADSHAHI', 'LAHORE ZINDABAD'],
      sideBias: {
        left: ['cypress', 'flag', 'overheadBanner', 'neem', 'cypress', 'billboard'],
        right: ['cypress', 'flag', 'speedSign', 'neem', 'lanternArch', 'cypress']
      },
      accent: '#f6d264',
      lampStyle: 'mughal'
    }
  ];

  // -------------------- LANDMARK PLACEMENTS --------------------
  var LANDMARK_PLACEMENTS = [
    { id: 'empress', frac: 0.08, side: -1, offsetX: -26, yawOffset: Math.PI / 2, scale: 1.0 },
    { id: 'clocktower', frac: 0.34, side: 1, offsetX: 25, yawOffset: -Math.PI / 2, scale: 1.05 },
    { id: 'minar', frac: 0.88, side: 1, offsetX: 30, yawOffset: 0, scale: 1.15 },
    { id: 'badshahi', frac: 0.94, side: -1, offsetX: -34, yawOffset: Math.PI / 2, scale: 1.2 }
  ];

  // -------------------- REALISTIC FOLIAGE BUILDERS --------------------
  function buildNeem(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var s = 0.88 + hashNum(seed) * 0.24;
    var isGulmohar = (seed % 5 === 0);
    var isBanyan = (seed % 3 === 1);

    var barkTex = makeBarkTex(THREE);
    var trunkMat = cachedMat(THREE, 'lhrBarkMat', function () {
      return new THREE.MeshLambertMaterial({ color: barkTex ? 0xffffff : 0x4c3525, map: barkTex || null });
    });
    var curbMat = lambMat(THREE, 0x8f392c); // Classic Mall Road red-brick planter ring
    var soilMat = lambMat(THREE, 0x423225);

    // Grounded brick tree-guard planter ring + shaded low shrubs
    addCyl(THREE, g, 1.38 * s, 1.48 * s, 0.36, 10, curbMat, 0, 0.18, 0);
    addCyl(THREE, g, 1.22 * s, 1.26 * s, 0.08, 10, soilMat, 0, 0.35, 0);
    var shrubMat = lambMat(THREE, 0x2a5c28);
    var flowerMat = lambMat(THREE, isGulmohar ? 0xe05226 : 0xc93b5b);
    for (var sh = 0; sh < 3; sh++) {
      var sa = (sh / 3) * Math.PI * 2 + hashNum(seed + sh) * 0.6;
      addSphere(THREE, g, 0.42 * s, 6, 5, shrubMat, Math.cos(sa) * 0.92 * s, 0.56, Math.sin(sa) * 0.92 * s, 1.15, 0.72, 1.0);
      if (sh === 0 && (isGulmohar || seed % 2 === 0)) {
        addSphere(THREE, g, 0.22 * s, 6, 4, flowerMat, Math.cos(sa) * 0.98 * s, 0.82, Math.sin(sa) * 0.98 * s, 1.2, 0.75, 1.0);
      }
    }

    // Wide gnarled flared root buttresses
    for (var rb = 0; rb < 4; rb++) {
      var ra = (rb / 4) * Math.PI * 2 + 0.35;
      var butt = addCyl(THREE, g, 0.12 * s, 0.28 * s, 1.15 * s, 6, trunkMat,
        Math.cos(ra) * 0.32 * s, 0.65 * s, Math.sin(ra) * 0.32 * s);
      butt.rotation.z = Math.cos(ra) * 0.42;
      butt.rotation.x = -Math.sin(ra) * 0.42;
    }

    // Thick gnarled trunk splitting into 4 angled primary limbs
    var trunkH = 3.2 * s;
    var mainT = addCyl(THREE, g, 0.32 * s, 0.48 * s, trunkH, 8, trunkMat, 0, 0.3 + trunkH * 0.5, 0);
    mainT.rotation.z = (hashNum(seed + 7) - 0.5) * 0.08;

    var leafVariant = isGulmohar ? 'gulmohar' : 'neem';
    var leafTex = makeLeafSprayTex(THREE, leafVariant);
    var leafMat = cachedMat(THREE, 'leafMat|' + leafVariant, function () {
      return new THREE.MeshLambertMaterial({
        map: leafTex || null,
        color: leafTex ? 0xffffff : (isGulmohar ? 0x3b6e2e : 0x2f5a2b),
        alphaTest: leafTex ? 0.34 : 0,
        side: THREE.DoubleSide
      });
    });
    var cardGeo = cachedGeo(THREE, 'lhrLeafCard', function () { return new THREE.PlaneGeometry(3.2, 2.9); });

    // Limb count: 4 asymmetrical spreading limbs (canopy radius <= 3.0m for gantry/lamp clearance!)
    var limbCount = isBanyan ? 4 : 3;
    for (var i = 0; i < limbCount; i++) {
      var a = (i / limbCount) * Math.PI * 2 + hashNum(seed + i * 5) * 0.5;
      var tilt = 0.55 + hashNum(seed + i * 3) * 0.22;
      var lLen = (2.15 + hashNum(seed + i * 9) * 0.55) * s;
      var bx = Math.cos(a) * Math.sin(tilt) * lLen * 0.52;
      var bz = Math.sin(a) * Math.sin(tilt) * lLen * 0.52;
      var by = 0.3 + trunkH + Math.cos(tilt) * lLen * 0.42 - 0.25;

      var limb = addCyl(THREE, g, 0.11 * s, 0.20 * s, lLen, 6, trunkMat, bx, by, bz);
      limb.rotation.order = 'YXZ';
      limb.rotation.y = -a + Math.PI * 0.5;
      limb.rotation.x = tilt;

      var tipX = Math.cos(a) * Math.sin(tilt) * lLen * 0.88;
      var tipZ = Math.sin(a) * Math.sin(tilt) * lLen * 0.88;
      var tipY = 0.3 + trunkH + Math.cos(tilt) * lLen * 0.82 - 0.2;

      // Banyan hanging aerial roots on wide limbs
      if (isBanyan && i % 2 === 0) {
        var arLen = tipY - 0.4;
        addCyl(THREE, g, 0.032, 0.042, arLen, 5, trunkMat, tipX * 0.72, 0.4 + arLen * 0.5, tipZ * 0.72);
      }

      // 3 crossed layered alpha-cutout leaf cards per limb (natural dappled silhouette!)
      for (var c = 0; c < 3; c++) {
        var card = new THREE.Mesh(cardGeo, leafMat);
        var sc = (0.78 + hashNum(seed + i * 13 + c) * 0.28) * s;
        card.scale.set(sc, sc * 0.88, 1);
        card.position.set(tipX, tipY + 0.35 + (c === 2 ? 0.42 : 0), tipZ);
        if (c === 2) {
          card.rotation.x = -Math.PI * 0.42 + (hashNum(seed + c) - 0.5) * 0.2;
          card.rotation.y = a;
        } else {
          card.rotation.y = a + c * (Math.PI * 0.5);
          card.rotation.x = (hashNum(seed + c + i) - 0.5) * 0.3;
        }
        g.add(card);
      }
    }
    // Central upper crown cluster so overhead view reads full & lush
    for (var uc = 0; uc < 2; uc++) {
      var crown = new THREE.Mesh(cardGeo, leafMat);
      crown.scale.set(0.95 * s, 0.9 * s, 1);
      crown.position.set(0, (5.55 + uc * 0.4) * s, 0);
      crown.rotation.y = uc * Math.PI * 0.5 + seed * 0.7;
      crown.rotation.x = (uc === 0 ? 0.14 : -0.14);
      g.add(crown);
    }
    return g;
  }

  function buildCypress(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var s = 0.9 + hashNum(seed) * 0.28;
    var barkMat = lambMat(THREE, 0x453122);
    var curbMat = lambMat(THREE, 0xd8c3a5);
    var leafTex = makeLeafSprayTex(THREE, 'cypress');
    var leafMat = cachedMat(THREE, 'cypressMat', function () {
      return new THREE.MeshLambertMaterial({
        map: leafTex || null,
        color: leafTex ? 0xffffff : 0x1e4724,
        alphaTest: leafTex ? 0.35 : 0,
        side: THREE.DoubleSide
      });
    });

    // Mughal sandstone planter ring
    addCyl(THREE, g, 0.95 * s, 1.05 * s, 0.34, 8, curbMat, 0, 0.17, 0);
    addCyl(THREE, g, 0.16 * s, 0.26 * s, 3.2 * s, 6, barkMat, 0, 1.8 * s, 0);

    // 4 vertical crossed feathery cypress foliage cards tapering cleanly to spire
    var cGeo = cachedGeo(THREE, 'cypCard', function () { return new THREE.PlaneGeometry(2.3, 6.2); });
    for (var i = 0; i < 4; i++) {
      var card = new THREE.Mesh(cGeo, leafMat);
      card.position.set(0, 4.15 * s, 0);
      card.scale.set(s, s, 1);
      card.rotation.y = (i / 4) * Math.PI + hashNum(seed + i) * 0.15;
      g.add(card);
    }
    // Subtle lower sculpted skirt cone for depth
    var skirtGeo = cachedGeo(THREE, 'cypSkirt', function () { return new THREE.ConeGeometry(0.95, 2.2, 7); });
    var skirt = new THREE.Mesh(skirtGeo, lambMat(THREE, 0x183d1f));
    skirt.scale.set(s, s, s);
    skirt.position.y = 2.6 * s;
    g.add(skirt);
    return g;
  }

  // -------------------- ARCHITECTURE & PROP BUILDERS --------------------
  function buildBrickFacade(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var w = 7.4 + hashNum(seed) * 1.8;
    var h = 3.8 + 3.2 * 2; // 10.2m grounded 3-story heritage scale!
    var d = 5.4;

    var brickTex = makeBrickTexture(THREE, '#8e3226', '#d8c2a6', true);
    var wallMat = cachedMat(THREE, 'bfBrick', function () {
      return new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85, metalness: 0.05 });
    });
    var trimMat = stdMat(THREE, 0xecd8bc, 0.75, 0.04);
    var plinthMat = lambMat(THREE, 0x8d7b68);
    var domeMat = stdMat(THREE, 0xf4eadb, 0.55, 0.05);
    var glowMat = basicMat(THREE, 0xffb85c);

    // Grounded sandstone plinth + steps
    addBox(THREE, g, w + 0.5, 0.48, d + 0.5, plinthMat, 0, 0.24, 0);
    addBox(THREE, g, w, h, d, wallMat, 0, h * 0.5 + 0.45, 0);
    addBox(THREE, g, w + 0.45, 0.48, d + 0.45, trimMat, 0, h + 0.65, 0);
    addBox(THREE, g, w + 0.28, 0.3, d + 0.28, trimMat, 0, 4.25, 0);
    addBox(THREE, g, w + 0.24, 0.26, d + 0.24, trimMat, 0, 7.45, 0);

    // Corner chhatri turrets
    var capGeo = cachedGeo(THREE, 'bfCap', function () {
      return new THREE.SphereGeometry(0.55, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
    });
    for (var i = 0; i < 2; i++) {
      var tx = i === 0 ? -w * 0.44 : w * 0.44;
      addCyl(THREE, g, 0.45, 0.54, 1.35, 8, trimMat, tx, h + 1.45, d * 0.36);
      var cap = new THREE.Mesh(capGeo, domeMat);
      cap.position.set(tx, h + 2.1, d * 0.36);
      g.add(cap);
    }

    // Recessed framed heritage windows on front AND both side end-walls (never flat bright squares or blank slabs)
    var paneMat = stdMat(THREE, 0x222c3a, 0.25, 0.35);
    for (var a = -1; a <= 1; a++) {
      var wx = a * (w * 0.28);
      addBox(THREE, g, 1.5, 2.55, 0.16, trimMat, wx, 1.9, d * 0.5 + 0.02);
      addBox(THREE, g, 1.18, 2.22, 0.16, (a === 0 ? glowMat : paneMat), wx, 1.9, d * 0.5 + 0.06);
      addBox(THREE, g, 1.32, 1.72, 0.16, trimMat, wx, 5.7, d * 0.5 + 0.02);
      addBox(THREE, g, 1.0, 1.4, 0.16, paneMat, wx, 5.7, d * 0.5 + 0.06);
      addBox(THREE, g, 1.32, 1.72, 0.16, trimMat, wx, 8.9, d * 0.5 + 0.02);
      addBox(THREE, g, 1.0, 1.4, 0.16, (a === 1 ? glowMat : paneMat), wx, 8.9, d * 0.5 + 0.06);
    }
    for (var es = -1; es <= 1; es += 2) {
      var ex = es * (w * 0.5 + 0.02);
      for (var wy = 5.7; wy <= 9.0; wy += 3.2) {
        addBox(THREE, g, 0.16, 1.72, 1.32, trimMat, ex, wy, -1.2);
        addBox(THREE, g, 0.16, 1.4, 1.0, paneMat, ex + es * 0.04, wy, -1.2);
        addBox(THREE, g, 0.16, 1.72, 1.32, trimMat, ex, wy, 1.2);
        addBox(THREE, g, 0.16, 1.4, 1.0, paneMat, ex + es * 0.04, wy, 1.2);
      }
      addBox(THREE, g, 0.16, 2.4, 1.65, trimMat, ex, 1.85, 0);
      addBox(THREE, g, 0.16, 2.08, 1.3, paneMat, ex + es * 0.04, 1.85, 0);
    }
    return g;
  }

  function buildJharokaHouse(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var w = 4.8 + hashNum(seed + 1) * 1.2;
    var h = 3.8 + (2 + (seed % 2)) * 3.2; // 10.2m or 13.4m
    var d = 4.6;

    var tex = makeJharokaTexture(THREE);
    var wallMat = cachedMat(THREE, 'jhWall', function () {
      return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
    });
    var plinthMat = lambMat(THREE, 0x806a56);
    var woodMat = stdMat(THREE, 0x5c2f1a, 0.8, 0.04);
    var domeMat = stdMat(THREE, 0xc25d3a, 0.72, 0.04);
    var glowMat = basicMat(THREE, 0xffc062);

    addBox(THREE, g, w + 0.36, 0.45, d + 0.36, plinthMat, 0, 0.225, 0);
    addBox(THREE, g, w, h, d, wallMat, 0, h * 0.5 + 0.4, 0);

    // Carved wooden corbel brackets beneath projecting jharoka balcony
    for (var cb = -1; cb <= 1; cb++) {
      addBox(THREE, g, 0.22, 0.55, 0.85, woodMat, cb * w * 0.22, 5.2, d * 0.5 + 0.32);
    }
    addBox(THREE, g, w * 0.68, 1.9, 1.15, woodMat, 0, 6.4, d * 0.5 + 0.45);
    markNight(addBox(THREE, g, w * 0.48, 0.95, 0.12, glowMat, 0, 6.4, d * 0.5 + 1.0));
    addBox(THREE, g, w * 0.78, 0.24, 1.38, domeMat, 0, 7.45, d * 0.5 + 0.48);

    // Rooftop parapet + terracotta dome + blue water tank
    addBox(THREE, g, w + 0.24, 0.36, d + 0.24, domeMat, 0, h + 0.55, 0);
    var dmGeo = cachedGeo(THREE, 'jhDome', function () {
      return new THREE.SphereGeometry(0.95, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
    });
    var dm = new THREE.Mesh(dmGeo, domeMat);
    dm.position.y = h + 0.72;
    g.add(dm);
    // Ground-floor recessed wooden door (2.1m)
    addBox(THREE, g, 1.12, 2.1, 0.16, woodMat, -0.8, 1.48, d * 0.5 + 0.04);
    return g;
  }

  function buildStall(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var palettes = [['#d63031', '#ffeaa7'], ['#00b894', '#fff5d6'], ['#e17055', '#fdf2dc'], ['#6c5ce7', '#ffd369']];
    var pal = pick(palettes, seed);
    var awningTex = makeAwningTexture(THREE, pal[0], pal[1]);
    var awningMat = cachedMat(THREE, 'stAwn|' + pal[0], function () {
      return new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.65, side: THREE.DoubleSide });
    });
    var woodMat = stdMat(THREE, 0x5c341e, 0.85, 0.02);
    var plinthMat = lambMat(THREE, 0xa89b89);
    var glowMat = basicMat(THREE, 0xffc66e);

    addBox(THREE, g, 4.6, 0.22, 2.8, plinthMat, 0, 0.11, 0);
    addBox(THREE, g, 4.2, 1.05, 2.1, woodMat, 0, 0.74, 0);
    addBox(THREE, g, 4.2, 2.8, 0.24, woodMat, 0, 1.6, -0.96);
    markNight(addBox(THREE, g, 3.5, 1.1, 0.28, glowMat, 0, 1.98, -0.78));
    for (var px = -1.95; px <= 1.96; px += 3.9) {
      for (var pz = -0.92; pz <= 0.93; pz += 1.84) addCyl(THREE, g, 0.06, 0.06, 2.9, 6, woodMat, px, 1.65, pz);
    }
    addBox(THREE, g, 4.6, 0.14, 2.85, awningMat, 0, 3.12, 0.2, 0.22);
    var lantGeo = cachedGeo(THREE, 'brLant', function () { return new THREE.OctahedronGeometry(0.22, 0); });
    var lantern = new THREE.Mesh(lantGeo, basicMat(THREE, 0xffd270));
    lantern.position.set(0, 2.64, 0.86);
    g.add(markNight(lantern));
    return g;
  }

  function buildDhaba(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var signData = pick([LAHORE_SIGNS[1], LAHORE_SIGNS[2], LAHORE_SIGNS[6]], seed);
    var plinthMat = lambMat(THREE, 0x9b8e7e);
    var wallMat = stdMat(THREE, 0x6f2d1f, 0.82, 0.04);
    var roofMat = stdMat(THREE, 0x3b2218, 0.78, 0.05);
    var glowMat = basicMat(THREE, 0xffb347);
    var steelMat = stdMat(THREE, 0xbac2c8, 0.35, 0.75);
    var bulbMat = basicMat(THREE, 0xffe28a);

    addBox(THREE, g, 6.4, 0.32, 5.4, plinthMat, 0, 0.16, 0.6);
    addBox(THREE, g, 5.6, 3.4, 3.5, wallMat, 0, 2.0, -0.3);
    markNight(addBox(THREE, g, 4.3, 1.9, 0.18, glowMat, 0, 1.6, 1.46));
    addBox(THREE, g, 6.2, 0.2, 2.35, roofMat, 0, 3.55, 2.3, 0.14);
    for (var cp = -2.8; cp <= 2.81; cp += 5.6) addCyl(THREE, g, 0.075, 0.085, 3.1, 6, roofMat, cp, 1.85, 3.2);
    // Steel karahi/tawa counter + outdoor stools
    addBox(THREE, g, 2.8, 1.0, 0.95, steelMat, -0.9, 0.8, 2.15);
    addBox(THREE, g, 1.4, 0.46, 0.82, roofMat, 1.6, 0.55, 2.25); // low charpoy bench

    var sTex = makeSignTexture(THREE, signData.title, signData.sub, signData.bg, signData.fg, signData.accent);
    var sMat = cachedMat(THREE, 'dhS|' + signData.title, function () {
      return new THREE.MeshBasicMaterial({ map: sTex });
    });
    markNight(addBox(THREE, g, 5.0, 1.38, 0.22, sMat, 0, 4.45, 1.55));
    for (var b = -2.4; b <= 2.41; b += 0.8) markNight(addSphere(THREE, g, 0.1, 6, 5, bulbMat, b, 3.32, 3.3));
    return g;
  }

  function buildTruckArt(THREE) {
    var g = new THREE.Group();
    var artTex = makeTruckArtTexture(THREE);
    var artMat = cachedMat(THREE, 'taMat', function () {
      return new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45, metalness: 0.15 });
    });
    var pillarMat = stdMat(THREE, 0x16425b, 0.5, 0.1);
    var plinthMat = lambMat(THREE, 0x9e958a);
    var goldMat = basicMat(THREE, 0xffd23f);

    addBox(THREE, g, 1.2, 0.4, 1.2, plinthMat, -2.3, 0.2, 0);
    addBox(THREE, g, 1.2, 0.4, 1.2, plinthMat, 2.3, 0.2, 0);
    addBox(THREE, g, 0.72, 5.2, 0.72, pillarMat, -2.3, 2.8, 0);
    addBox(THREE, g, 0.72, 5.2, 0.72, pillarMat, 2.3, 2.8, 0);
    addBox(THREE, g, 5.4, 2.2, 0.55, artMat, 0, 5.4, 0);
    var finGeo = cachedGeo(THREE, 'taFin', function () { return new THREE.ConeGeometry(0.36, 0.88, 6); });
    for (var i = -1; i <= 1; i++) {
      var fin = new THREE.Mesh(finGeo, goldMat);
      fin.position.set(i * 1.9, 6.95, 0);
      g.add(fin);
    }
    return g;
  }

  function buildNeon(THREE, ctx) {
    var g = new THREE.Group();
    var nt = pick(NEON_TEXTS, ctx.seed || 0);
    var tex = makeNeonTexture(THREE, nt.text, nt.color, nt.sub);
    var panelMat = cachedMat(THREE, 'neonM|' + nt.text, function () { return new THREE.MeshBasicMaterial({ map: tex }); });
    var poleMat = stdMat(THREE, 0x2a2f3b, 0.45, 0.75);
    var plinthMat = lambMat(THREE, 0x8d9096);
    addBox(THREE, g, 0.8, 0.38, 0.8, plinthMat, 0, 0.19, 0);
    addCyl(THREE, g, 0.14, 0.18, 6.4, 8, poleMat, 0, 3.4, 0);
    markNight(addBox(THREE, g, 5.5, 2.75, 0.28, basicMat(THREE, new THREE.Color(nt.color).getHex()), 0, 6.25, 0));
    markNight(addBox(THREE, g, 5.1, 2.38, 0.34, panelMat, 0, 6.25, 0));
    return g;
  }

  function buildBillboard(THREE, ctx) {
    var g = new THREE.Group();
    var sign = pick(LAHORE_SIGNS, ctx.seed || 0);
    if (ctx.title) {
      for (var i = 0; i < LAHORE_SIGNS.length; i++) {
        if (LAHORE_SIGNS[i].title === ctx.title) { sign = LAHORE_SIGNS[i]; break; }
      }
    }
    var tex = makeSignTexture(THREE, sign.title, sign.sub, sign.bg, sign.fg, sign.accent);
    var faceMat = cachedMat(THREE, 'bbL|' + sign.title, function () { return new THREE.MeshBasicMaterial({ map: tex }); });
    var postMat = stdMat(THREE, 0x3b3f46, 0.55, 0.6);
    var plinthMat = lambMat(THREE, 0x9aa0a6);
    addBox(THREE, g, 0.8, 0.4, 0.8, plinthMat, -2.1, 0.2, 0);
    addBox(THREE, g, 0.8, 0.4, 0.8, plinthMat, 2.1, 0.2, 0);
    addCyl(THREE, g, 0.14, 0.18, 5.2, 8, postMat, -2.1, 2.8, 0);
    addCyl(THREE, g, 0.14, 0.18, 5.2, 8, postMat, 2.1, 2.8, 0);
    addBox(THREE, g, 6.2, 3.0, 0.26, faceMat, 0, 5.6, 0);
    return g;
  }

  function buildWire(THREE) {
    var g = new THREE.Group();
    var poleMat = stdMat(THREE, 0x3d3833, 0.78, 0.1);
    var wireMat = basicMat(THREE, 0x1a1715);
    var bulbMat = basicMat(THREE, 0xffd06b);
    addCyl(THREE, g, 0.1, 0.14, 6.6, 6, poleMat, 0, 3.3, 0);
    addBox(THREE, g, 2.2, 0.14, 0.14, poleMat, 0, 6.1, 0);
    for (var i = 0; i < 2; i++) addBox(THREE, g, 0.06, 0.06, 8.6, wireMat, -0.7 + i * 1.4, 5.95 - i * 0.22, 0);
    for (var z = -3.6; z <= 3.61; z += 1.2) {
      var sag = 0.35 * (1 - (z / 3.6) * (z / 3.6));
      markNight(addSphere(THREE, g, 0.11, 6, 5, bulbMat, 0, 5.8 - sag, z));
    }
    return g;
  }

  function buildBusStop(THREE) {
    var g = new THREE.Group();
    var frameMat = stdMat(THREE, 0x1f5f3b, 0.45, 0.45);
    var benchMat = stdMat(THREE, 0x7a4e28, 0.8, 0.04);
    var padMat = lambMat(THREE, 0xa8a49c);
    var glassMat = cachedMat(THREE, 'lhrBusGlass', function () {
      return new THREE.MeshStandardMaterial({ color: 0x8ad8f0, roughness: 0.2, transparent: true, opacity: 0.48 });
    });
    addBox(THREE, g, 5.8, 0.22, 2.8, padMat, 0, 0.11, 0);
    addBox(THREE, g, 5.2, 2.7, 0.12, glassMat, 0, 1.5, -0.9);
    addBox(THREE, g, 5.8, 0.24, 2.6, frameMat, 0, 3.05, 0);
    addBox(THREE, g, 0.16, 2.9, 0.16, frameMat, -2.4, 1.58, -0.9);
    addBox(THREE, g, 0.16, 2.9, 0.16, frameMat, 2.4, 1.58, -0.9);
    addBox(THREE, g, 3.8, 0.2, 0.65, benchMat, 0, 0.64, -0.35);
    var sTex = makeSignTexture(THREE, 'MALL ROAD', 'METRO BUS STOP', '#0e4a2b', '#ffffff', '#ffd264');
    var sMat = cachedMat(THREE, 'bsSign', function () { return new THREE.MeshBasicMaterial({ map: sTex }); });
    markNight(addBox(THREE, g, 3.8, 0.78, 0.16, sMat, 0, 3.55, 0.85));
    return g;
  }

  function buildFlag(THREE) {
    var g = new THREE.Group();
    var poleMat = stdMat(THREE, 0xd9dde2, 0.35, 0.8);
    var flagTex = makeFlagTexture(THREE);
    var flagMat = cachedMat(THREE, 'lhrFlagMat', function () {
      return new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.7 });
    });
    addCyl(THREE, g, 0.28, 0.38, 0.46, 8, poleMat, 0, 0.23, 0);
    addCyl(THREE, g, 0.07, 0.1, 7.6, 8, poleMat, 0, 4.0, 0);
    var cloth = new THREE.Mesh(cachedGeo(THREE, 'lhrFlagC', function () { return new THREE.PlaneGeometry(2.6, 1.48); }), flagMat);
    cloth.position.set(1.32, 6.9, 0);
    g.add(cloth);
    addSphere(THREE, g, 0.14, 8, 6, basicMat(THREE, 0xf6d264), 0, 7.86, 0);
    return g;
  }

  function buildLanternArch(THREE) {
    var g = new THREE.Group();
    var stoneMat = stdMat(THREE, 0x8d3a2c, 0.82, 0.04);
    var goldMat = stdMat(THREE, 0xd49c3d, 0.4, 0.65);
    var plinthMat = lambMat(THREE, 0xa8927c);
    var bulbMat = basicMat(THREE, 0xffd570);
    addBox(THREE, g, 0.96, 0.42, 0.96, plinthMat, -2.1, 0.21, 0);
    addBox(THREE, g, 0.96, 0.42, 0.96, plinthMat, 2.1, 0.21, 0);
    addBox(THREE, g, 0.62, 5.4, 0.62, stoneMat, -2.1, 3.0, 0);
    addBox(THREE, g, 0.62, 5.4, 0.62, stoneMat, 2.1, 3.0, 0);
    addBox(THREE, g, 5.0, 0.72, 0.66, stoneMat, 0, 5.85, 0);
    addBox(THREE, g, 5.2, 0.18, 0.76, goldMat, 0, 6.3, 0);
    var lantGeo = cachedGeo(THREE, 'laLant', function () { return new THREE.OctahedronGeometry(0.28, 0); });
    for (var lx = -1.2; lx <= 1.21; lx += 1.2) {
      var l = new THREE.Mesh(lantGeo, bulbMat);
      l.position.set(lx, 5.12, 0);
      g.add(markNight(l));
    }
    return g;
  }

  function buildParkedCar(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var variant = Math.abs(Math.floor(seed)) % 3;
    var bodyMat = stdMat(THREE, pick([0xf2f0e6, 0x8e2420, 0x1e5c3a, 0x2c4e7e, 0xd9a032, 0xb8bec4], seed), 0.42, 0.25);
    var glassMat = stdMat(THREE, 0x1e2c3a, 0.2, 0.6);
    var wheelMat = stdMat(THREE, 0x1a1c20, 0.9, 0.05);
    var headMat = basicMat(THREE, 0xfff0b8);
    var tailMat = basicMat(THREE, 0xff3b30);

    if (variant === 2) {
      addBox(THREE, g, 1.35, 1.05, 2.25, stdMat(THREE, 0x127a44, 0.5, 0.1), 0, 0.72, 0);
      addBox(THREE, g, 1.42, 0.24, 2.28, stdMat(THREE, 0xf4c430, 0.65, 0.05), 0, 1.62, 0);
      addBox(THREE, g, 1.18, 0.45, 0.12, glassMat, 0, 1.32, 1.06);
      markNight(addSphere(THREE, g, 0.12, 6, 5, headMat, 0, 0.66, 1.16));
      addCyl(THREE, g, 0.24, 0.24, 0.16, 8, wheelMat, 0, 0.24, 0.85, 0, 0, Math.PI * 0.5);
      addCyl(THREE, g, 0.24, 0.24, 0.16, 8, wheelMat, -0.62, 0.24, -0.68, 0, 0, Math.PI * 0.5);
      addCyl(THREE, g, 0.24, 0.24, 0.16, 8, wheelMat, 0.62, 0.24, -0.68, 0, 0, Math.PI * 0.5);
      return g;
    }

    var isSedan = variant === 1;
    var len = isSedan ? 4.1 : 3.3;
    var wid = isSedan ? 1.7 : 1.48;
    addBox(THREE, g, wid, 0.64, len, bodyMat, 0, 0.56, 0);
    addBox(THREE, g, wid * 0.88, 0.54, len * (isSedan ? 0.52 : 0.6), bodyMat, 0, 1.12, isSedan ? -0.14 : -0.2);
    addBox(THREE, g, wid * 0.9, 0.36, len * (isSedan ? 0.44 : 0.5), glassMat, 0, 1.14, isSedan ? -0.14 : -0.2);
    for (var s = -1; s <= 1; s += 2) {
      markNight(addBox(THREE, g, 0.32, 0.15, 0.08, headMat, s * wid * 0.32, 0.62, len * 0.5 + 0.02));
      markNight(addBox(THREE, g, 0.32, 0.15, 0.08, tailMat, s * wid * 0.32, 0.64, -len * 0.5 - 0.02));
      for (var z = -1; z <= 1; z += 2) {
        addCyl(THREE, g, 0.29, 0.29, 0.2, 8, wheelMat, s * wid * 0.48, 0.29, z * len * 0.31, 0, 0, Math.PI * 0.5);
      }
    }
    return g;
  }

  function buildOverheadBanner(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var side = ctx.side || 1;
    var bt = pick([
      { title: 'LAHORE ZINDABAD', sub: 'WELCOMES YOU', bg: '#0c3b24', fg: '#f6fff6', accent: '#f6d264' },
      { title: 'ANARKALI BAZAAR', sub: 'FOOD STREET OPEN', bg: '#702016', fg: '#fff0d4', accent: '#ffae38' },
      { title: 'LIBERTY MARKET', sub: 'GULBERG · LAHORE', bg: '#15203b', fg: '#86f6ff', accent: '#ff4ab0' },
      { title: 'MALL ROAD', sub: 'HERITAGE CORRIDOR', bg: '#562119', fg: '#fff2d8', accent: '#e8b352' }
    ], seed);
    var tex = makeSignTexture(THREE, bt.title, bt.sub, bt.bg, bt.fg, bt.accent);
    var bMat = cachedMat(THREE, 'obL|' + bt.title, function () { return new THREE.MeshBasicMaterial({ map: tex }); });
    var poleMat = stdMat(THREE, 0x2c3036, 0.55, 0.6);
    var plinthMat = lambMat(THREE, 0x9aa0a6);
    var dir = side > 0 ? -1 : 1;

    addBox(THREE, g, 0.68, 0.38, 0.68, plinthMat, 0, 0.19, 0);
    addCyl(THREE, g, 0.11, 0.15, 6.9, 8, poleMat, 0, 3.6, 0);
    addBox(THREE, g, 4.4, 0.16, 0.16, poleMat, dir * 2.1, 6.65, 0);
    markNight(addBox(THREE, g, 4.2, 1.32, 0.14, bMat, dir * 2.1, 5.92, 0));
    var bulbMat = basicMat(THREE, 0xffdc78);
    for (var i = 0; i < 4; i++) markNight(addSphere(THREE, g, 0.1, 6, 5, bulbMat, dir * (0.6 + i * 1.0), 5.15, 0.1));
    return g;
  }

  function buildWaterTank(THREE) {
    var g = new THREE.Group();
    addBox(THREE, g, 2.8, 0.24, 2.8, lambMat(THREE, 0x989086), 0, 0.12, 0);
    addBox(THREE, g, 2.5, 2.7, 2.5, stdMat(THREE, 0xb6b0a6, 0.88, 0.02), 0, 1.55, 0);
    addCyl(THREE, g, 1.05, 1.05, 1.65, 10, stdMat(THREE, 0x2e5f88, 0.55, 0.05), 0, 3.72, 0);
    addCyl(THREE, g, 0.45, 0.45, 0.25, 8, stdMat(THREE, 0x2e5f88, 0.55, 0.05), 0, 4.62, 0);
    return g;
  }

  function buildChaiCart(THREE) {
    var g = new THREE.Group();
    var woodMat = stdMat(THREE, 0x6e3d20, 0.85, 0.02);
    var brassMat = stdMat(THREE, 0xd49c3d, 0.35, 0.72);
    var awningMat = stdMat(THREE, 0xc93b2b, 0.7, 0.04);
    var wMat = stdMat(THREE, 0x241c18, 0.9, 0.02);

    addBox(THREE, g, 2.3, 1.0, 1.35, woodMat, 0, 0.85, 0);
    addCyl(THREE, g, 0.32, 0.32, 0.14, 8, wMat, -0.78, 0.32, 0.68, Math.PI * 0.5);
    addCyl(THREE, g, 0.32, 0.32, 0.14, 8, wMat, 0.78, 0.32, 0.68, Math.PI * 0.5);
    addCyl(THREE, g, 0.22, 0.28, 0.42, 8, brassMat, -0.35, 1.56, 0.1);
    addCyl(THREE, g, 0.04, 0.04, 1.5, 6, woodMat, -1.02, 2.0, -0.5);
    addCyl(THREE, g, 0.04, 0.04, 1.5, 6, woodMat, 1.02, 2.0, -0.5);
    addBox(THREE, g, 2.6, 0.12, 1.75, awningMat, 0, 2.75, 0.05);
    var lantGeo = cachedGeo(THREE, 'chLant', function () { return new THREE.OctahedronGeometry(0.18, 0); });
    var l = new THREE.Mesh(lantGeo, basicMat(THREE, 0xffcf6e));
    l.position.set(0.4, 2.38, 0.55);
    g.add(markNight(l));
    return g;
  }

  function buildSpeedSign(THREE, ctx) {
    var g = new THREE.Group();
    var speed = pick(['50', '60', '70', '80'], ctx.seed || 0);
    var tex = cachedTex(THREE, 'spd|' + speed, function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#d62828';
      c.lineWidth = 14;
      c.stroke();
      c.fillStyle = '#111111';
      c.font = 'bold 48px sans-serif';
      c.textAlign = 'center';
      c.fillText(speed, 64, 80);
      return ownTex(cv, THREE);
    });
    var poleMat = stdMat(THREE, 0x9aa2ab, 0.45, 0.65);
    addBox(THREE, g, 0.44, 0.25, 0.44, lambMat(THREE, 0x9aa0a6), 0, 0.125, 0);
    addCyl(THREE, g, 0.06, 0.08, 3.6, 6, poleMat, 0, 1.9, 0);
    var pGeo = cachedGeo(THREE, 'spdPlate', function () { return new THREE.CylinderGeometry(0.66, 0.66, 0.08, 16); });
    var pMat = cachedMat(THREE, 'spdM|' + speed, function () { return new THREE.MeshBasicMaterial({ map: tex }); });
    var plate = new THREE.Mesh(pGeo, pMat);
    plate.rotation.x = Math.PI * 0.5;
    plate.position.set(0, 3.78, 0);
    g.add(plate);
    return g;
  }

  // -------------------- CONTINUOUS MIDGROUND BACKDROP (ALWAYS FACES INWARD!) --------------------
  function buildBackdrop(THREE, zone, ctx) {
    var g = new THREE.Group();
    var c = ctx || {};
    var zid = (zone && zone.id) ? zone.id : 'mall';
    var side = (typeof c.side === 'number') ? c.side : -1;
    var faceDir = side > 0 ? -1 : 1; // points strictly inward toward the road!
    var seed = c.seed || 0;
    var widthZ = 19.5;

    if (zid === 'gulberg') {
      var concMat = stdMat(THREE, 0x3b404c, 0.72, 0.08);
      var bandMat = stdMat(THREE, 0x60697a, 0.6, 0.1);
      var plinthMat = lambMat(THREE, 0x767a82);
      var h1 = 3.8 + (2 + (seed % 3)) * 3.2;
      var h2 = 3.8 + (2 + ((seed + 1) % 2)) * 3.2;
      addBox(THREE, g, 7.2, 0.48, widthZ, plinthMat, 0, 0.24, 0);
      addBox(THREE, g, 6.4, h1, 9.6, concMat, 0, h1 * 0.5 + 0.4, -4.6);
      addBox(THREE, g, 6.0, h2, 9.4, bandMat, 0.4 * -faceDir, h2 * 0.5 + 0.4, 4.9);

      var neonStrip = addBox(THREE, g, 0.32, 1.0, widthZ * 0.88,
        basicMat(THREE, pick([0xff48b0, 0x39f0ff, 0xffbe3b], seed)), faceDir * 3.35, 4.8, 0);
      markNight(neonStrip);

      var winMat = basicMat(THREE, 0xffd894);
      for (var wy = 4.6; wy <= h1 - 1.2; wy += 3.2) {
        markNight(addBox(THREE, g, 0.2, 1.15, 7.6, winMat, faceDir * 3.25, wy, -4.6));
      }
      // Rooftop blue water tank
      addCyl(THREE, g, 0.9, 0.9, 1.5, 8, lambMat(THREE, 0x2271b3), 0, h1 + 1.15, -4.6);
      return g;
    }

    if (zid === 'iqbal_park') {
      // Grand Mughal sandstone garden wall + LAHORE reflecting canal basin!
      var sTex = makeBrickTexture(THREE, '#7c2b21', '#c79a84', true);
      var wallMat = cachedMat(THREE, 'iqWall', function () {
        return new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.85 });
      });
      var marbleMat = stdMat(THREE, 0xf0eae0, 0.45, 0.05);
      var copeMat = lambMat(THREE, 0xb87a62);
      var cypressMat = lambMat(THREE, 0x1a3f20);
      var orbMat = basicMat(THREE, 0xffdc80);

      // Reflecting basin / Mughal canal strip hugging inner side of the wall
      addBox(THREE, g, 4.8, 0.36, widthZ, copeMat, faceDir * 3.2, 0.18, 0);
      var canalGeo = cachedGeo(THREE, 'iqCanalGeo', function () {
        var cg = new THREE.PlaneGeometry(3.7, widthZ, 4, 8);
        cg.rotateX(-Math.PI * 0.5);
        return cg;
      });
      var canalMat = getCanalWaterMaterial(THREE);
      var canal = new THREE.Mesh(canalGeo, canalMat);
      canal.position.set(faceDir * 3.2, 0.38, 0);
      markAnim(canal);
      bindCanalTick(canal, canalMat);
      g.add(canal);
      // Small lotus fountain plinth in basin center
      addCyl(THREE, g, 0.52, 0.72, 0.55, 8, marbleMat, faceDir * 3.2, 0.48, 0);
      addCyl(THREE, g, 0.25, 0.12, 0.32, 8, marbleMat, faceDir * 3.2, 0.88, 0);

      // Red sandstone garden wall behind basin
      addBox(THREE, g, 4.2, 5.8, widthZ, wallMat, -faceDir * 1.4, 2.9, 0);
      addBox(THREE, g, 4.6, 0.55, widthZ, marbleMat, -faceDir * 1.4, 6.0, 0);

      var chZ = [-5.8, 5.8];
      var dmGeo = cachedGeo(THREE, 'iqChDome', function () {
        return new THREE.SphereGeometry(1.7, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
      });
      for (var ci = 0; ci < chZ.length; ci++) {
        addCyl(THREE, g, 1.5, 1.6, 3.2, 8, marbleMat, -faceDir * 1.4, 7.8, chZ[ci]);
        var dm = new THREE.Mesh(dmGeo, marbleMat);
        dm.position.set(-faceDir * 1.4, 9.5, chZ[ci]);
        g.add(dm);
        markNight(addSphere(THREE, g, 0.3, 6, 5, orbMat, -faceDir * 1.4 + faceDir * 2.25, 6.55, chZ[ci]));
      }
      var cConeGeo = cachedGeo(THREE, 'iqCyp', function () { return new THREE.ConeGeometry(1.15, 7.4, 7); });
      for (var kz = -8.0; kz <= 8.01; kz += 4.0) {
        var cy = new THREE.Mesh(cConeGeo, cypressMat);
        cy.position.set(-faceDir * 4.0, 6.2, kz);
        g.add(cy);
      }
      return g;
    }

    if (zid === 'walled_city') {
      var jTex = makeJharokaTexture(THREE);
      var jMat = cachedMat(THREE, 'wcJMat', function () {
        return new THREE.MeshStandardMaterial({ map: jTex, roughness: 0.86 });
      });
      var domeMat = stdMat(THREE, 0xbf5b37, 0.72, 0.04);
      var glowMat = basicMat(THREE, 0xffba5c);
      var wh1 = 3.8 + 2 * 3.2 + (seed % 2) * 3.2;
      var wh2 = 3.8 + 2 * 3.2;
      addBox(THREE, g, 6.2, 0.45, widthZ, lambMat(THREE, 0x7c6652), 0, 0.225, 0);
      addBox(THREE, g, 5.6, wh1, 9.8, jMat, 0, wh1 * 0.5 + 0.4, -4.8);
      addBox(THREE, g, 5.4, wh2, 9.8, jMat, 0.2 * -faceDir, wh2 * 0.5 + 0.4, 4.9);
      var dmGeo2 = cachedGeo(THREE, 'wcDome', function () {
        return new THREE.SphereGeometry(2.05, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
      });
      var rd = new THREE.Mesh(dmGeo2, domeMat);
      rd.position.set(0, wh1 + 0.5, -4.8);
      g.add(rd);
      for (var jz = -6.5; jz <= 6.51; jz += 4.3) {
        markNight(addBox(THREE, g, 0.24, 1.3, 1.8, glowMat, faceDir * 2.9, 5.4, jz));
      }
      return g;
    }

    // Default: 'mall' / 'anarkali' continuous red-brick Indo-Saracenic facade (+ Lahore Canal accent on Mall right side!)
    var isBazaar = zid === 'anarkali';
    var bTex = makeBrickTexture(THREE, isBazaar ? '#7e3022' : '#8e3226', '#d8c2a6', true);
    var brickMat = cachedMat(THREE, isBazaar ? 'bdAz' : 'bdMl', function () {
      return new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.85 });
    });
    var trimMat = stdMat(THREE, 0xecd8bc, 0.72, 0.04);
    var bDomeMat = stdMat(THREE, 0xf4eadb, 0.55, 0.04);
    var bGlowMat = basicMat(THREE, isBazaar ? 0xffaa44 : 0xffc470);

    var bh = 3.8 + (isBazaar ? 2 : 2 + (seed % 2)) * 3.2;
    addBox(THREE, g, 6.4, 0.45, widthZ, lambMat(THREE, 0x8d7b68), -faceDir * 0.4, 0.225, 0);
    addBox(THREE, g, 6.0, bh, widthZ, brickMat, -faceDir * 0.4, bh * 0.5 + 0.4, 0);
    addBox(THREE, g, 6.6, 0.65, widthZ + 0.4, trimMat, -faceDir * 0.4, bh + 0.65, 0);

    // Subtle Lahore Canal bank strip along The Mall right side
    if (zid === 'mall' && side > 0) {
      addBox(THREE, g, 3.6, 0.32, widthZ, lambMat(THREE, 0x8f4634), faceDir * 4.4, 0.16, 0);
      var mCanalGeo = cachedGeo(THREE, 'mCanalGeo', function () {
        var cg = new THREE.PlaneGeometry(2.7, widthZ, 4, 8);
        cg.rotateX(-Math.PI * 0.5);
        return cg;
      });
      var mCanalMat = getCanalWaterMaterial(THREE);
      var mc = new THREE.Mesh(mCanalGeo, mCanalMat);
      mc.position.set(faceDir * 4.4, 0.34, 0);
      markAnim(mc);
      bindCanalTick(mc, mCanalMat);
      g.add(mc);
    }

    var bdDmGeo = cachedGeo(THREE, 'bdDome', function () {
      return new THREE.SphereGeometry(1.5, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65);
    });
    for (var di = -1; di <= 1; di += 2) {
      var dm2 = new THREE.Mesh(bdDmGeo, bDomeMat);
      dm2.position.set(-faceDir * 0.4, bh + 1.0, di * 6.2);
      g.add(dm2);
    }
    var faceX = -faceDir * 0.4 + faceDir * 3.05;
    var bdPaneMat = stdMat(THREE, 0x202a36, 0.25, 0.35);
    var floors = Math.max(2, Math.round((bh - 3.8) / 3.2));
    for (var fl = 0; fl < floors; fl++) {
      var bandY = 4.2 + fl * 3.2;
      addBox(THREE, g, 6.26, 0.22, widthZ + 0.22, trimMat, -faceDir * 0.4, bandY, 0);
    }
    for (var az = -7.0; az <= 7.01; az += 3.5) {
      addBox(THREE, g, 0.22, 2.55, 2.0, trimMat, faceX, 2.5, az);
      markNight(addBox(THREE, g, 0.22, 2.2, 1.6, ((Math.round(az) & 1) ? bGlowMat : bdPaneMat), faceX + faceDir * 0.06, 2.5, az));
      for (var uf = 0; uf < floors; uf++) {
        var uy = 5.8 + uf * 3.2;
        if (uy + 1.1 > bh) continue;
        addBox(THREE, g, 0.22, 1.78, 1.42, trimMat, faceX, uy, az);
        addBox(THREE, g, 0.22, 1.45, 1.1, ((uf + Math.round(az)) % 4 === 0 ? bGlowMat : bdPaneMat), faceX + faceDir * 0.06, uy, az);
      }
    }
    // Detail both side end-walls (±Z) so approaching cars never see blank flat red slabs!
    for (var ezS = -1; ezS <= 1; ezS += 2) {
      var ezP = ezS * (widthZ * 0.5 + 0.02);
      for (var exOff = -1.6; exOff <= 1.61; exOff += 3.2) {
        addBox(THREE, g, 1.5, 2.55, 0.18, trimMat, -faceDir * 0.4 + exOff, 2.5, ezP);
        addBox(THREE, g, 1.18, 2.2, 0.18, bdPaneMat, -faceDir * 0.4 + exOff, 2.5, ezP + ezS * 0.05);
        for (var ef = 0; ef < floors; ef++) {
          var ey = 5.8 + ef * 3.2;
          if (ey + 1.1 > bh) continue;
          addBox(THREE, g, 1.38, 1.78, 0.18, trimMat, -faceDir * 0.4 + exOff, ey, ezP);
          addBox(THREE, g, 1.06, 1.45, 0.18, bdPaneMat, -faceDir * 0.4 + exOff, ey, ezP + ezS * 0.05);
        }
      }
    }
    if (isBazaar) {
      var fMat = basicMat(THREE, 0xffe082);
      for (var fz = -8.0; fz <= 8.01; fz += 2.0) {
        markNight(addSphere(THREE, g, 0.18, 6, 5, fMat, faceX + faceDir * 0.22, 4.9, fz));
      }
      // Continuous vibrant Anarkali shopfront awning
      addBox(THREE, g, 1.3, 0.16, widthZ - 0.8, lambMat(THREE, pick([0xc93b2b, 0x0d7a5f, 0xd87a24], seed)), faceX + faceDir * 0.6, 3.65, 0);
    }
    return g;
  }

  // -------------------- LAMP BUILDER --------------------
  function buildLamp(THREE, style) {
    var g = new THREE.Group();
    var st = style || 'heritage';
    var plinthMat = lambMat(THREE, 0x8f887d);

    if (st === 'modern') {
      var poleMat = stdMat(THREE, 0x3b4452, 0.4, 0.78);
      addBox(THREE, g, 0.56, 0.3, 0.56, plinthMat, 0, 0.15, 0);
      addCyl(THREE, g, 0.08, 0.12, 6.2, 8, poleMat, 0, 3.3, 0);
      addBox(THREE, g, 1.4, 0.1, 0.14, poleMat, 0.65, 6.3, 0);
      markNight(addBox(THREE, g, 0.7, 0.16, 0.34, basicMat(THREE, 0x8cf0ff), 1.22, 6.2, 0));
      return g;
    }
    if (st === 'mughal') {
      var mMat = stdMat(THREE, 0x6e2a20, 0.7, 0.06);
      var brassMat = stdMat(THREE, 0xc9963a, 0.4, 0.7);
      addBox(THREE, g, 0.66, 0.32, 0.66, plinthMat, 0, 0.16, 0);
      addCyl(THREE, g, 0.22, 0.32, 0.72, 8, mMat, 0, 0.62, 0);
      addCyl(THREE, g, 0.09, 0.14, 5.2, 8, brassMat, 0, 3.55, 0);
      var capGeo = cachedGeo(THREE, 'mghCap', function () { return new THREE.ConeGeometry(0.36, 0.55, 8); });
      var cap = new THREE.Mesh(capGeo, brassMat);
      cap.position.y = 6.72;
      g.add(cap);
      markNight(addSphere(THREE, g, 0.28, 10, 8, basicMat(THREE, 0xffe08a), 0, 6.26, 0));
      return g;
    }
    var ironMat = stdMat(THREE, 0x202724, 0.55, 0.7);
    addBox(THREE, g, 0.58, 0.3, 0.58, plinthMat, 0, 0.15, 0);
    addCyl(THREE, g, 0.18, 0.28, 0.85, 8, ironMat, 0, 0.62, 0);
    addCyl(THREE, g, 0.07, 0.11, 4.9, 8, ironMat, 0, 3.45, 0);
    addCyl(THREE, g, 0.2, 0.12, 0.25, 8, ironMat, 0, 5.88, 0);
    markNight(addSphere(THREE, g, 0.3, 10, 8, basicMat(THREE, st === 'bazaar' ? 0xffbb52 : 0xffe29c), 0, 6.28, 0));
    return g;
  }

  // -------------------- LANDMARK BUILDERS --------------------
  function buildBadshahi(THREE) {
    var g = new THREE.Group();
    var sandTex = makeBrickTexture(THREE, '#8b2f24', '#c99781', true);
    var sandMat = cachedMat(THREE, 'bsSand', function () {
      return new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.85 });
    });
    var marbleMat = stdMat(THREE, 0xf4eee4, 0.38, 0.08);
    var trimMat = stdMat(THREE, 0xdfb988, 0.55, 0.12);
    var darkArch = basicMat(THREE, 0x2b120e);
    var glowMat = basicMat(THREE, 0xffd178);

    addBox(THREE, g, 36, 3.2, 22, sandMat, 0, 1.6, 0);
    addBox(THREE, g, 26, 11.5, 11, sandMat, 0, 8.95, -2.5);
    addBox(THREE, g, 10.5, 14.5, 12.2, sandMat, 0, 10.45, -2.2);
    addBox(THREE, g, 6.8, 9.2, 0.5, darkArch, 0, 8.0, 3.9);
    addBox(THREE, g, 11.0, 0.7, 12.6, marbleMat, 0, 17.8, -2.2);

    var domeSpecs = [
      { x: 0, y: 18.2, r: 4.5, sy: 1.15 },
      { x: -8.8, y: 16.0, r: 3.1, sy: 1.1 },
      { x: 8.8, y: 16.0, r: 3.1, sy: 1.1 }
    ];
    for (var i = 0; i < domeSpecs.length; i++) {
      var ds = domeSpecs[i];
      addCyl(THREE, g, ds.r * 0.85, ds.r * 0.9, 1.8, 12, marbleMat, ds.x, ds.y - 1.2, -2.5);
      addSphere(THREE, g, ds.r, 14, 10, marbleMat, ds.x, ds.y + 1.1, -2.5, 1, ds.sy, 1);
      var fGeo = cachedGeo(THREE, 'bsFin', function () { return new THREE.ConeGeometry(0.32, 2.2, 6); });
      var f = new THREE.Mesh(fGeo, trimMat);
      f.position.set(ds.x, ds.y + ds.r * ds.sy + 1.8, -2.5);
      g.add(f);
    }
    for (var xi = -1; xi <= 1; xi += 2) {
      for (var zi = -1; zi <= 1; zi += 2) {
        addCyl(THREE, g, 1.15, 1.7, 25, 10, sandMat, xi * 16.5, 15.5, zi * 9.5);
        addCyl(THREE, g, 1.45, 1.45, 0.7, 10, marbleMat, xi * 16.5, 26.8, zi * 9.5);
        addSphere(THREE, g, 1.25, 10, 8, marbleMat, xi * 16.5, 28.4, zi * 9.5);
        markNight(addSphere(THREE, g, 0.35, 6, 5, glowMat, xi * 16.5, 27.6, zi * 9.5));
      }
    }
    return g;
  }

  function buildMinar(THREE) {
    var g = new THREE.Group();
    var latticeTex = makeLatticeTexture(THREE);
    var latticeMat = cachedMat(THREE, 'mnLat', function () {
      return new THREE.MeshStandardMaterial({ map: latticeTex, roughness: 0.75 });
    });
    var concreteMat = stdMat(THREE, 0xded9cf, 0.7, 0.04);
    var marbleMat = stdMat(THREE, 0xf4f0e8, 0.45, 0.06);
    var greenMat = stdMat(THREE, 0x1e5c35, 0.85, 0.02);
    var goldMat = basicMat(THREE, 0xf5cf6e);

    addCyl(THREE, g, 10.5, 12.2, 2.2, 10, greenMat, 0, 1.1, 0);
    var petalGeo = cachedGeo(THREE, 'mnPet', function () { return new THREE.ConeGeometry(2.1, 7.6, 5); });
    for (var i = 0; i < 10; i++) {
      var ang = (i / 10) * Math.PI * 2;
      var petal = new THREE.Mesh(petalGeo, marbleMat);
      petal.position.set(Math.cos(ang) * 4.4, 5.2, Math.sin(ang) * 4.4);
      petal.rotation.z = -Math.cos(ang) * 0.42;
      petal.rotation.x = Math.sin(ang) * 0.42;
      g.add(petal);
    }
    addCyl(THREE, g, 2.3, 4.2, 14, 10, latticeMat, 0, 10.5, 0);
    addCyl(THREE, g, 3.3, 2.8, 1.1, 10, concreteMat, 0, 17.5, 0);
    addCyl(THREE, g, 1.15, 2.2, 16, 10, latticeMat, 0, 26.0, 0);
    addCyl(THREE, g, 2.0, 1.5, 0.9, 10, marbleMat, 0, 34.2, 0);
    addSphere(THREE, g, 1.25, 10, 8, marbleMat, 0, 35.8, 0, 1, 1.4, 1);
    var spGeo = cachedGeo(THREE, 'mnSpire', function () { return new THREE.ConeGeometry(0.18, 3.6, 6); });
    var spire = new THREE.Mesh(spGeo, goldMat);
    spire.position.y = 38.6;
    g.add(spire);
    return g;
  }

  function buildClockTower(THREE) {
    var g = new THREE.Group();
    var brickTex = makeBrickTexture(THREE, '#8f3023', '#dfc6a8', false);
    var brickMat = cachedMat(THREE, 'ctBrick', function () {
      return new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
    });
    var trimMat = stdMat(THREE, 0xf1dec2, 0.72, 0.04);
    var domeMat = stdMat(THREE, 0x3b6e58, 0.45, 0.35);
    var clockTex = makeClockTexture(THREE);
    var clockMat = cachedMat(THREE, 'ctFace', function () { return new THREE.MeshBasicMaterial({ map: clockTex }); });

    addBox(THREE, g, 7.8, 0.55, 7.8, trimMat, 0, 0.275, 0);
    addBox(THREE, g, 7.2, 5.2, 7.2, brickMat, 0, 3.1, 0);
    addBox(THREE, g, 5.6, 12.0, 5.6, brickMat, 0, 11.7, 0);
    addBox(THREE, g, 6.3, 0.7, 6.3, trimMat, 0, 17.9, 0);
    addBox(THREE, g, 5.0, 4.4, 5.0, trimMat, 0, 20.3, 0);

    var faceGeo = cachedGeo(THREE, 'ctClkG', function () { return new THREE.CircleGeometry(1.55, 16); });
    var offsets = [{ x: 0, z: 2.55, ry: 0 }, { x: 0, z: -2.55, ry: Math.PI }, { x: 2.55, z: 0, ry: Math.PI / 2 }, { x: -2.55, z: 0, ry: -Math.PI / 2 }];
    for (var i = 0; i < offsets.length; i++) {
      var f = new THREE.Mesh(faceGeo, clockMat);
      f.position.set(offsets[i].x, 20.3, offsets[i].z);
      f.rotation.y = offsets[i].ry;
      g.add(markNight(f));
    }
    var cupGeo = cachedGeo(THREE, 'ctCup', function () {
      return new THREE.SphereGeometry(2.1, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65);
    });
    var cup = new THREE.Mesh(cupGeo, domeMat);
    cup.position.y = 22.5;
    g.add(cup);
    var spGeo = cachedGeo(THREE, 'ctSp', function () { return new THREE.ConeGeometry(0.22, 2.8, 6); });
    var sp = new THREE.Mesh(spGeo, trimMat);
    sp.position.y = 25.5;
    g.add(sp);
    return g;
  }

  function buildEmpress(THREE) {
    var g = new THREE.Group();
    var brickTex = makeBrickTexture(THREE, '#923526', '#e4cca9', true);
    var brickMat = cachedMat(THREE, 'emBrick', function () {
      return new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
    });
    var trimMat = stdMat(THREE, 0xf0dec4, 0.72, 0.04);
    var domeMat = stdMat(THREE, 0x3b6e58, 0.45, 0.35);
    var glowMat = basicMat(THREE, 0xffc062);

    addBox(THREE, g, 25, 0.55, 11, trimMat, 0, 0.275, 0);
    addBox(THREE, g, 24, 9.2, 10, brickMat, 0, 5.1, 0);
    addBox(THREE, g, 24.8, 0.7, 10.6, trimMat, 0, 9.9, 0);
    addBox(THREE, g, 9.0, 4.2, 9.0, brickMat, 0, 11.9, 0);
    var mDomeGeo = cachedGeo(THREE, 'emDm', function () {
      return new THREE.SphereGeometry(3.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.68);
    });
    var mDome = new THREE.Mesh(mDomeGeo, domeMat);
    mDome.position.y = 14.3;
    g.add(mDome);
    var tDomeGeo = cachedGeo(THREE, 'emTDm', function () {
      return new THREE.SphereGeometry(1.6, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68);
    });
    for (var tx = -10.2; tx <= 10.21; tx += 20.4) {
      addCyl(THREE, g, 1.4, 1.55, 11.8, 8, brickMat, tx, 6.4, 3.8);
      var td = new THREE.Mesh(tDomeGeo, domeMat);
      td.position.set(tx, 12.4, 3.8);
      g.add(td);
    }
    for (var b = -8; b <= 8; b += 4) markNight(addBox(THREE, g, 2.1, 4.2, 0.35, glowMat, b, 3.1, 5.05));
    return g;
  }

  // -------------------- DISPATCHERS --------------------
  function buildProp(THREE, kind, ctx) {
    var c = ctx || {};
    switch (kind) {
      case 'brickFacade': return buildBrickFacade(THREE, c);
      case 'jharokaHouse': return buildJharokaHouse(THREE, c);
      case 'stall': return buildStall(THREE, c);
      case 'truckart': return buildTruckArt(THREE, c);
      case 'neon': return buildNeon(THREE, c);
      case 'billboard': return buildBillboard(THREE, c);
      case 'wire': return buildWire(THREE, c);
      case 'neem': return buildNeem(THREE, c);
      case 'cypress': return buildCypress(THREE, c);
      case 'busStop': return buildBusStop(THREE, c);
      case 'flag': return buildFlag(THREE, c);
      case 'lanternArch': return buildLanternArch(THREE, c);
      case 'dhaba': return buildDhaba(THREE, c);
      case 'parkedCar': return buildParkedCar(THREE, c);
      case 'overheadBanner': return buildOverheadBanner(THREE, c);
      case 'waterTank': return buildWaterTank(THREE, c);
      case 'chaiCart': return buildChaiCart(THREE, c);
      case 'speedSign': return buildSpeedSign(THREE, c);
      default: return buildBrickFacade(THREE, c);
    }
  }

  function buildLandmark(THREE, id, ctx) {
    var c = ctx || {};
    switch (id) {
      case 'badshahi': return buildBadshahi(THREE, c);
      case 'minar': return buildMinar(THREE, c);
      case 'clocktower': return buildClockTower(THREE, c);
      case 'empress': return buildEmpress(THREE, c);
      default: return buildBadshahi(THREE, c);
    }
  }

  // -------------------- EXPORT --------------------
  window.NFSTracks = window.NFSTracks || {};
  window.NFSTracks.lahore = {
    id: 'lahore',
    city: 'Lahore',
    timeOfDay: 'DUSK',
    weather: 'clear',
    gantryStyle: {
      topText: 'START · FINISH',
      bottomText: 'MALL ROAD · LAHORE',
      primaryColor: '#8d2f24',
      secondaryColor: '#1f1628',
      accentColor: '#f6c85f',
      neonColor: '#ff7847',
      pillarColor: '#5c261d',
      textColor: '#fff4da'
    },
    zones: ZONES,
    landmarkPlacements: LANDMARK_PLACEMENTS,
    potholeProfile: {
      density: 0.55,
      size: 1.05,
      muddy: false
    },
    dayNight: {
      startPhase: 0.45,
      endPhase: 0.96,
      sunColor: '#ff9a52',
      duskColor: '#d95b43',
      nightColor: '#2c3d6e',
      skyNight: ['#070b1a', '#131d3b', '#2b1e38'],
      fogNight: '#171a2d'
    },
    buildProp: buildProp,
    buildBackdrop: buildBackdrop,
    buildLandmark: buildLandmark,
    buildLamp: buildLamp
  };
})();
