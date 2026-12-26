/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/murree.js
 * Track detail module: Murree — Mall Road Hill Climb (RAIN / misty highland)
 * Compatible with Three.js 0.149.0 (UMD/IIFE, zero external dependencies).
 * Every procedural CanvasTexture is marked tex._nfsOwned = true; cached
 * geometries & materials carry userData._nfsShared = true.
 * ============================================================================ */
(function () {
  'use strict';

  function getTHREE(THREE, ctx) {
    return THREE || (ctx && ctx.THREE) || (typeof window !== 'undefined' && window.THREE);
  }

  function hashSeed(v) {
    var n = (v === undefined || v === null ? 1 : Number(v)) | 0;
    n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
    n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
    return ((n ^ (n >>> 16)) >>> 0);
  }

  function makeRng(seed) {
    var s = hashSeed(seed) || 1995;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- Lightweight per-module resource cache ----------
  var _texCache = new Map();
  var _geoCache = new Map();
  var _matCache = new Map();

  function cachedTex(key, factory) {
    if (_texCache.has(key)) return _texCache.get(key);
    var t = factory();
    if (t) {
      t._nfsOwned = true;
      _texCache.set(key, t);
    }
    return t;
  }

  function cachedGeo(key, factory) {
    if (_geoCache.has(key)) return _geoCache.get(key);
    var g = factory();
    if (g) {
      g.userData = g.userData || {};
      g.userData._nfsShared = true;
      _geoCache.set(key, g);
    }
    return g;
  }

  function cachedMat(key, factory) {
    if (_matCache.has(key)) return _matCache.get(key);
    var m = factory();
    if (m) {
      m.userData = m.userData || {};
      m.userData._nfsShared = true;
      _matCache.set(key, m);
    }
    return m;
  }

  function tagNight(mesh) {
    mesh.userData = mesh.userData || {};
    mesh.userData.nightEmissive = true;
    return mesh;
  }

  function createOwnedTexture(T, cv) {
    var tex = new T.CanvasTexture(cv);
    if (T.sRGBEncoding !== undefined) tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 4;
    tex._nfsOwned = true;
    return tex;
  }

  function makeCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  }

  // ---------- Procedural textures (all <=256px, cached, _nfsOwned) ----------

  function getDeodarBarkTex(T) {
    return cachedTex('mur_deodar_bark', function () {
      var cv = makeCanvas(64, 128);
      var c = cv.getContext('2d');
      var rng = makeRng(3031);
      c.fillStyle = '#2d221c';
      c.fillRect(0, 0, 64, 128);
      // Deep damp bark furrows + green moss sheen streaks
      for (var i = 0; i < 46; i++) {
        c.fillStyle = (i % 5 === 0) ? '#253d29' : (i % 2 === 0 ? '#1e1612' : '#3f3026');
        c.fillRect(rng() * 64, rng() * 128, 3 + rng() * 4, 16 + rng() * 32);
      }
      var tex = createOwnedTexture(T, cv);
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.RepeatWrapping;
      return tex;
    });
  }

  function getDeodarWhorlTex(T, variant) {
    var key = 'mur_whorl_' + variant;
    return cachedTex(key, function () {
      var cv = makeCanvas(256, 256);
      var c = cv.getContext('2d');
      var rng = makeRng(variant === 'cedar' ? 7109 : 7219);
      c.clearRect(0, 0, 256, 256);
      var cx = 128, cy = 128;
      var cols = variant === 'cedar'
        ? ['#0f2b22', '#15382c', '#1c4636', '#255542', '#123128']
        : ['#183a2c', '#20493a', '#295a48', '#336a55', '#153328'];

      var spokes = variant === 'cedar' ? 10 : 8;
      for (var b = 0; b < spokes; b++) {
        var a = (b / spokes) * Math.PI * 2 + (rng() - 0.5) * 0.25;
        var len = 76 + rng() * 40;
        c.strokeStyle = '#2c211a';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        c.stroke();

        // Drooping layered Himalayan needle sprays
        for (var s = 0.20; s <= 1.02; s += 0.14) {
          var bx = cx + Math.cos(a) * len * s;
          var by = cy + Math.sin(a) * len * s;
          var r = (1.18 - s * 0.34) * 28;
          for (var n = 0; n < 13; n++) {
            var na = a + (rng() - 0.5) * 2.1;
            var nl = r * (0.55 + rng() * 0.65);
            c.strokeStyle = cols[(b + n) % cols.length];
            c.lineWidth = 2.8 + rng() * 1.4;
            c.beginPath();
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(na) * nl, by + Math.sin(na) * nl);
            c.stroke();
          }
        }
      }
      // Wet emerald inner core
      for (var i = 0; i < 30; i++) {
        var ca = rng() * Math.PI * 2;
        var cr = rng() * 34;
        c.fillStyle = cols[i % cols.length];
        c.beginPath();
        c.ellipse(cx + Math.cos(ca) * cr, cy + Math.sin(ca) * cr, 15, 10, ca, 0, Math.PI * 2);
        c.fill();
      }
      return createOwnedTexture(T, cv);
    });
  }

  function getFernTex(T) {
    return cachedTex('mur_fern', function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      var rng = makeRng(5501);
      c.clearRect(0, 0, 128, 128);
      var cols = ['#1a4326', '#245832', '#2e6a3a', '#153620'];
      for (var f = 0; f < 5; f++) {
        var ang = -0.85 + f * 0.42;
        var fx = 64 + Math.sin(ang) * 48;
        var fy = 120 - Math.cos(ang) * 92;
        c.strokeStyle = '#183d22';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(64, 122);
        c.quadraticCurveTo(64 + Math.sin(ang) * 20, 74, fx, fy);
        c.stroke();
        for (var p = 1; p < 10; p++) {
          var t = p / 10;
          var px = 64 + Math.sin(ang) * (48 * t);
          var py = 120 - Math.cos(ang) * (92 * t);
          var pl = (1.1 - t * 0.65) * 18;
          c.fillStyle = cols[(f + p) % cols.length];
          for (var sd = -1; sd <= 1; sd += 2) {
            c.beginPath();
            c.ellipse(px + sd * pl * 0.5, py, pl * 0.65, 3.8 + rng() * 1.5, ang + sd * 0.6, 0, Math.PI * 2);
            c.fill();
          }
        }
      }
      return createOwnedTexture(T, cv);
    });
  }

  function getCorrugatedRoofTex(T, baseHex, darkHex, hiHex) {
    var key = 'mur_tin_' + baseHex;
    return cachedTex(key, function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = baseHex;
      c.fillRect(0, 0, 128, 128);
      // Standing vertical corrugated ribs + wet rain sheen
      for (var x = 0; x < 128; x += 8) {
        c.fillStyle = darkHex;
        c.fillRect(x, 0, 3, 128);
        c.fillStyle = hiHex;
        c.fillRect(x + 3, 0, 2, 128);
      }
      // Subtle horizontal overlap seam & moss weathering at eaves
      c.fillStyle = 'rgba(10,16,14,0.30)';
      c.fillRect(0, 62, 128, 3);
      c.fillStyle = 'rgba(30,58,34,0.22)';
      c.fillRect(0, 108, 128, 20);
      var tex = createOwnedTexture(T, cv);
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.RepeatWrapping;
      return tex;
    });
  }

  function getLitWindowTex(T) {
    return cachedTex('mur_cottage_win', function () {
      var cv = makeCanvas(64, 64);
      var c = cv.getContext('2d');
      var g = c.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, '#ffe8a8');
      g.addColorStop(0.55, '#ffb94d');
      g.addColorStop(1, '#d97a26');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      c.strokeStyle = '#3b2618';
      c.lineWidth = 4;
      c.strokeRect(2, 2, 60, 60);
      c.beginPath();
      c.moveTo(32, 0); c.lineTo(32, 64);
      c.moveTo(0, 32); c.lineTo(64, 32);
      c.stroke();
      return createOwnedTexture(T, cv);
    });
  }

  function makeSignTex(T, title, subtitle, opts) {
    opts = opts || {};
    var key = 'mur_sign_' + [title, subtitle, opts.bg, opts.accent].join('|');
    return cachedTex(key, function () {
      var cv = makeCanvas(256, 128);
      var c = cv.getContext('2d');
      var bg = opts.bg || '#193b2d';
      var border = opts.border || '#f2e8cf';
      var accent = opts.accent || '#ffb347';
      var fg = opts.fg || '#f6f1e4';
      var subFg = opts.subFg || '#ffe0a3';
      c.fillStyle = bg;
      c.fillRect(0, 0, 256, 128);
      c.fillStyle = 'rgba(220,235,245,0.06)';
      for (var i = 0; i < 14; i++) {
        c.fillRect((i * 23) % 256, 0, 2, 128);
      }
      if (accent) {
        c.fillStyle = accent;
        c.fillRect(0, 0, 256, 14);
        c.fillRect(0, 114, 256, 14);
      }
      c.strokeStyle = border;
      c.lineWidth = 6;
      c.strokeRect(4, 4, 248, 120);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = fg;
      c.font = 'bold 28px "Arial Narrow", Arial, sans-serif';
      c.fillText(title || 'MALL ROAD', 128, subtitle ? 52 : 64, 226);
      if (subtitle) {
        c.fillStyle = subFg;
        c.font = 'bold 16px sans-serif';
        c.fillText(subtitle, 128, 88, 224);
      }
      return createOwnedTexture(T, cv);
    });
  }

  function makeHairpinTex(T, seed) {
    var v = seed % 2;
    return cachedTex('mur_hp_' + v, function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = '#f2b705';
      c.fillRect(0, 0, 128, 128);
      c.strokeStyle = '#181a1e';
      c.lineWidth = 8;
      c.strokeRect(6, 6, 116, 116);
      c.strokeStyle = '#141618';
      c.lineWidth = 12;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      if (v === 0) {
        c.moveTo(40, 102);
        c.lineTo(40, 52);
        c.quadraticCurveTo(40, 26, 66, 26);
        c.quadraticCurveTo(92, 26, 92, 54);
        c.lineTo(92, 84);
        c.stroke();
        c.fillStyle = '#141618';
        c.beginPath();
        c.moveTo(92, 100);
        c.lineTo(76, 76);
        c.lineTo(108, 76);
        c.closePath();
        c.fill();
      } else {
        c.moveTo(44, 26);
        c.bezierCurveTo(26, 50, 62, 74, 42, 102);
        c.moveTo(84, 26);
        c.bezierCurveTo(66, 50, 102, 74, 82, 102);
        c.stroke();
      }
      return createOwnedTexture(T, cv);
    });
  }

  function makeChevronTex(T) {
    return cachedTex('mur_chev', function () {
      var cv = makeCanvas(128, 64);
      var c = cv.getContext('2d');
      c.fillStyle = '#f2b705';
      c.fillRect(0, 0, 128, 64);
      c.fillStyle = '#15181c';
      for (var x = -32; x < 160; x += 48) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 24, 0);
        c.lineTo(x + 48, 32);
        c.lineTo(x + 24, 64);
        c.lineTo(x, 64);
        c.lineTo(x + 24, 32);
        c.closePath();
        c.fill();
      }
      return createOwnedTexture(T, cv);
    });
  }

  function makeStoneTex(T, baseHex, mortarHex) {
    var key = 'mur_stone_' + baseHex + '_' + mortarHex;
    return cachedTex(key, function () {
      var cv = makeCanvas(128, 128);
      var c = cv.getContext('2d');
      c.fillStyle = mortarHex || '#222b28';
      c.fillRect(0, 0, 128, 128);
      var shades = [baseHex || '#4a5552', '#3f4948', '#56605d', '#37413f'];
      for (var row = 0; row < 8; row++) {
        var off = (row % 2) * 8;
        for (var col = -1; col < 9; col++) {
          c.fillStyle = shades[(row * 5 + col + 4) % shades.length];
          c.fillRect(col * 16 + off + 1, row * 16 + 1, 14, 14);
          // Subtle damp green moss clinging to lower ashlar edges
          c.fillStyle = 'rgba(34,76,40,0.30)';
          c.fillRect(col * 16 + off + 1, row * 16 + 10, 14, 5);
        }
      }
      var tex = createOwnedTexture(T, cv);
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.RepeatWrapping;
      if (tex.repeat && tex.repeat.set) tex.repeat.set(2, 2);
      return tex;
    });
  }

  function makeFlagTex(T, variant) {
    var v = Math.abs(variant || 0) % 3;
    return cachedTex('mur_flag_' + v, function () {
      var cv = makeCanvas(128, 80);
      var c = cv.getContext('2d');
      if (v === 0) {
        c.fillStyle = '#e5e2d8';
        c.fillRect(0, 0, 32, 80);
        c.fillStyle = '#0d5f36';
        c.fillRect(32, 0, 96, 80);
        c.fillStyle = '#e5e2d8';
        c.beginPath(); c.arc(78, 40, 18, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0d5f36';
        c.beginPath(); c.arc(84, 36, 15, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#e5e2d8';
        c.beginPath();
        for (var i = 0; i < 10; i++) {
          var a = -Math.PI / 2 + i * (Math.PI / 5);
          var r = i % 2 === 0 ? 7 : 3;
          var px = 95 + Math.cos(a) * r;
          var py = 30 + Math.sin(a) * r;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
        c.fill();
      } else if (v === 1) {
        c.fillStyle = '#8e2a24';
        c.fillRect(0, 0, 128, 80);
        c.fillStyle = '#f2b84b';
        c.fillRect(0, 26, 128, 28);
        c.fillStyle = '#241b16';
        c.font = 'bold 16px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MALL ROAD', 64, 40, 114);
      } else {
        c.fillStyle = '#184e42';
        c.fillRect(0, 0, 128, 80);
        c.fillStyle = '#f4ead2';
        c.font = 'bold 18px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MURREE', 64, 32, 114);
        c.fillStyle = '#ffbe55';
        c.font = 'bold 13px sans-serif';
        c.fillText('7,500 FT', 64, 54, 110);
      }
      return createOwnedTexture(T, cv);
    });
  }

  function makeStainedGlassTex(T) {
    return cachedTex('mur_stained', function () {
      var cv = makeCanvas(64, 128);
      var c = cv.getContext('2d');
      var g = c.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, '#ffe394');
      g.addColorStop(0.55, '#ffaa38');
      g.addColorStop(1, '#c45b1c');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 128);
      c.strokeStyle = '#1e1a18';
      c.lineWidth = 4;
      c.strokeRect(2, 2, 60, 124);
      c.beginPath();
      c.moveTo(32, 0); c.lineTo(32, 128);
      c.moveTo(0, 42); c.lineTo(64, 42);
      c.moveTo(0, 84); c.lineTo(64, 84);
      c.stroke();
      return createOwnedTexture(T, cv);
    });
  }

  function makeGlowTex(T, innerColor, midColor) {
    var key = 'mur_glow_' + innerColor + '_' + midColor;
    return cachedTex(key, function () {
      var cv = makeCanvas(64, 64);
      var c = cv.getContext('2d');
      var g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
      g.addColorStop(0, innerColor || 'rgba(255,220,130,0.92)');
      g.addColorStop(0.35, midColor || 'rgba(255,165,65,0.40)');
      g.addColorStop(1, 'rgba(255,140,40,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      return createOwnedTexture(T, cv);
    });
  }

  function makeBarrierTex(T) {
    return cachedTex('mur_bar', function () {
      var cv = makeCanvas(128, 32);
      var c = cv.getContext('2d');
      c.fillStyle = '#e8e5dc';
      c.fillRect(0, 0, 128, 32);
      c.fillStyle = '#bf262a';
      for (var x = -16; x < 144; x += 32) {
        c.beginPath();
        c.moveTo(x, 0); c.lineTo(x + 16, 0);
        c.lineTo(x + 4, 32); c.lineTo(x - 12, 32);
        c.closePath();
        c.fill();
      }
      return createOwnedTexture(T, cv);
    });
  }

  var BILLBOARD_COPY = [
    ['MALL ROAD', 'MURREE 7,500 FT'],
    ['LOWER TOPA', 'SLIPPERY ROAD'],
    ['SUNNY BANK', 'HILLSIDE COTTAGES'],
    ['KASHMIR POINT', 'SCENIC RIDGE'],
    ['PINDI POINT', 'CHAIRLIFT CREST'],
    ['GARAM CHAI & PAKORAY', 'OPEN IN THE RAIN']
  ];

  // ---------- Helpers ----------

  function addFernCluster(T, g, x, y, z, scale) {
    var s = scale || 1.0;
    var mat = cachedMat('mur_fern_mat', function () {
      return new T.MeshLambertMaterial({
        map: getFernTex(T),
        alphaTest: 0.36,
        side: T.DoubleSide
      });
    });
    var plane = cachedGeo('mur_unit_plane', function () { return new T.PlaneGeometry(1, 1); });
    for (var i = 0; i < 2; i++) {
      var m = new T.Mesh(plane, mat);
      m.scale.set(1.25 * s, 0.95 * s, 1);
      m.position.set(x, y + 0.42 * s, z);
      m.rotation.y = i * Math.PI * 0.5 + 0.4;
      g.add(m);
    }
  }

  function addPitchedGableRoof(T, g, width, depth, yBase, pitchH, roofMat, gableMat, trimMat) {
    // True pitched colonial corrugated tin gable roof (two angled slopes + ridge cap + overhanging eaves)
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var halfW = width * 0.5;
    var slopeLen = Math.hypot(halfW, pitchH) + 0.38;
    var angle = Math.atan2(pitchH, halfW);

    for (var side = -1; side <= 1; side += 2) {
      var slope = new T.Mesh(unitBox, roofMat);
      slope.scale.set(slopeLen, 0.16, depth + 0.72);
      slope.position.set(side * (halfW * 0.5 + 0.08), yBase + pitchH * 0.5 - 0.02, 0);
      slope.rotation.z = -side * angle;
      g.add(slope);
    }

    // Ridge beam cap
    var ridge = new T.Mesh(unitBox, trimMat);
    ridge.scale.set(0.28, 0.22, depth + 0.76);
    ridge.position.set(0, yBase + pitchH + 0.06, 0);
    g.add(ridge);

    // Triangular front/back timber gable ends
    var triGeo = cachedGeo('mur_gable_tri', function () {
      var geom = new T.BufferGeometry();
      var verts = new Float32Array([
        -0.5, 0, 0,   0.5, 0, 0,   0, 1, 0
      ]);
      geom.setAttribute('position', new T.BufferAttribute(verts, 3));
      geom.computeVertexNormals();
      return geom;
    });
    for (var gz = -1; gz <= 1; gz += 2) {
      var gMesh = new T.Mesh(triGeo, gableMat);
      gMesh.scale.set(width - 0.08, pitchH, 1);
      gMesh.position.set(0, yBase, gz * (depth * 0.5));
      if (gz < 0) gMesh.rotation.y = Math.PI;
      g.add(gMesh);
    }
  }

  // ---------- Lamp builder ----------

  function buildLamp(THREE, style, ctx) {
    var T = getTHREE(THREE, ctx);
    var g = new T.Group();
    var isFog = (style === 'fog');
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });

    var ironMat = cachedMat('mur_lp_iron_' + (isFog ? 'f' : 'c'), function () {
      return new T.MeshStandardMaterial({
        color: isFog ? 0x262f33 : 0x1e2528,
        metalness: 0.65,
        roughness: 0.38
      });
    });
    var glassMat = cachedMat('mur_lp_glass_' + (isFog ? 'f' : 'c'), function () {
      return new T.MeshBasicMaterial({ color: isFog ? 0xff9f38 : 0xffcf70 });
    });

    var plinth = new T.Mesh(cachedGeo('mur_lp_pl', function () { return new T.CylinderGeometry(0.22, 0.32, 0.72, 6); }), ironMat);
    plinth.position.y = 0.36;
    g.add(plinth);
    var collar = new T.Mesh(cachedGeo('mur_lp_co', function () { return new T.CylinderGeometry(0.16, 0.24, 0.22, 6); }), ironMat);
    collar.position.y = 0.80;
    g.add(collar);

    var poleH = isFog ? 5.6 : 5.2;
    var pole = new T.Mesh(cachedGeo('mur_lp_p_' + poleH, function () { return new T.CylinderGeometry(0.06, 0.11, poleH, 7); }), ironMat);
    pole.position.y = 0.72 + poleH * 0.5;
    g.add(pole);

    if (isFog) {
      var band = new T.Mesh(
        cachedGeo('mur_lp_band', function () { return new T.CylinderGeometry(0.095, 0.102, 0.55, 7); }),
        cachedMat('mur_yel_b', function () { return new T.MeshBasicMaterial({ color: 0xf2b705 }); })
      );
      band.position.y = 2.6;
      g.add(band);
    }

    var topY = 0.72 + poleH;
    var armLen = isFog ? 1.15 : 1.35;
    var arm = new T.Mesh(unitBox, ironMat);
    arm.scale.set(armLen, 0.08, 0.08);
    arm.position.set(armLen * 0.45, topY - 0.12, 0);
    arm.rotation.z = 0.14;
    g.add(arm);

    var brace = new T.Mesh(unitBox, ironMat);
    brace.scale.set(0.9, 0.05, 0.05);
    brace.position.set(0.35, topY - 0.48, 0);
    brace.rotation.z = 0.75;
    g.add(brace);

    var lx = armLen * 0.9;
    var ly = topY - 0.30;

    var cap = new T.Mesh(cachedGeo('mur_lp_cap', function () { return new T.ConeGeometry(0.34, 0.28, 6); }), ironMat);
    cap.position.set(lx, ly + 0.28, 0);
    g.add(cap);
    var lantern = new T.Mesh(cachedGeo('mur_lp_lan', function () { return new T.CylinderGeometry(0.18, 0.14, 0.36, 6); }), glassMat);
    lantern.position.set(lx, ly, 0);
    g.add(lantern);
    var baseRim = new T.Mesh(cachedGeo('mur_lp_rim', function () { return new T.CylinderGeometry(0.16, 0.08, 0.12, 6); }), ironMat);
    baseRim.position.set(lx, ly - 0.22, 0);
    g.add(baseRim);

    var glowTex = makeGlowTex(
      T,
      isFog ? 'rgba(255,190,85,0.95)' : 'rgba(255,226,145,0.88)',
      isFog ? 'rgba(255,130,30,0.42)' : 'rgba(255,175,70,0.34)'
    );
    var halo = new T.Sprite(cachedMat('mur_lp_halo_' + (isFog ? 'f' : 'c'), function () {
      return new T.SpriteMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
    }));
    var haloSize = isFog ? 3.8 : 3.1;
    halo.scale.set(haloSize, haloSize, 1);
    halo.position.set(lx, ly, 0);
    g.add(halo);

    g.userData.kind = 'lamp';
    g.userData.style = style || 'colonial';
    return g;
  }

  // ---------- Prop builders ----------

  function buildPine(T, seed, isCedar) {
    // Tall tiered Himalayan deodar cedar / blue pine using layered alpha-cutout branch whorls
    var g = new T.Group();
    var h = hashSeed(seed);
    var scaleH = isCedar ? (1.22 + (h % 20) * 0.015) : (0.98 + (h % 18) * 0.014);

    var trunkMat = cachedMat('mur_deodar_bark_mat', function () {
      return new T.MeshStandardMaterial({
        map: getDeodarBarkTex(T),
        roughness: 0.62,
        metalness: 0.08
      });
    });
    var whorlMat = cachedMat('mur_whorl_mat_' + (isCedar ? 'cedar' : 'blue'), function () {
      return new T.MeshStandardMaterial({
        map: getDeodarWhorlTex(T, isCedar ? 'cedar' : 'blue'),
        alphaTest: 0.34,
        side: T.DoubleSide,
        roughness: 0.46, // Subtle wet rain sheen on Himalayan pine needles
        metalness: 0.06
      });
    });

    var trunkH = (isCedar ? 8.2 : 6.4) * scaleH;
    var trunk = new T.Mesh(cachedGeo('mur_unit_trunk', function () { return new T.CylinderGeometry(0.11, 0.30, 1, 7); }), trunkMat);
    trunk.scale.set(isCedar ? 1.1 : 0.9, trunkH, isCedar ? 1.1 : 0.9);
    trunk.position.y = trunkH * 0.5;
    trunk.rotation.z = ((h % 5) - 2) * 0.016;
    g.add(trunk);

    var plane = cachedGeo('mur_unit_plane', function () { return new T.PlaneGeometry(1, 1); });
    var tiers = isCedar ? 6 : 5;
    var baseY = isCedar ? 2.65 * scaleH : 2.35 * scaleH;
    var topY = trunkH * 0.96;

    // Stacked irregular dark-emerald tiers (compact lateral radius <= 2.6m)
    for (var i = 0; i < tiers; i++) {
      var t = i / (tiers - 1);
      var ty = baseY + t * (topY - baseY);
      var span = (isCedar ? (4.9 - t * 3.1) : (4.1 - t * 2.5)) * (0.9 + ((h + i * 7) % 5) * 0.045);

      var whorl = new T.Group();
      whorl.position.y = ty;
      whorl.rotation.y = (i * 1.15) + (h % 10) * 0.2;

      var flat = new T.Mesh(plane, whorlMat);
      flat.scale.set(span, span, 1);
      flat.rotation.x = -Math.PI * 0.5 + 0.18 + (i % 2) * 0.08;
      whorl.add(flat);

      var droop = new T.Mesh(plane, whorlMat);
      droop.scale.set(span * 0.92, span * 0.92, 1);
      droop.position.y = -0.22 * scaleH;
      droop.rotation.x = -Math.PI * 0.5 - 0.22;
      droop.rotation.z = 0.72;
      whorl.add(droop);

      g.add(whorl);
    }

    // Irregular feathery top spire leader
    for (var k = 0; k < 2; k++) {
      var tip = new T.Mesh(plane, whorlMat);
      tip.scale.set(1.5 * scaleH, 2.3 * scaleH, 1);
      tip.position.y = trunkH * 0.97;
      tip.rotation.y = k * Math.PI * 0.5;
      g.add(tip);
    }

    // Damp hillside fern tuft at trunk base
    addFernCluster(T, g, ((h % 3) - 1) * 0.55, 0, -0.55, 0.72);
    return g;
  }

  function buildCottage(T, seed) {
    // Steep hillside gabled colonial cottage with pitched corrugated tin roof & warm glowing windows
    var g = new T.Group();
    var h = hashSeed(seed);
    var greenRoof = (h % 2 === 0);
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });

    var wallMat = cachedMat('mur_cot_stone', function () {
      return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#525b58', '#252e2b') });
    });
    var plinthMat = cachedMat('mur_moss_plinth', function () {
      return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#3a4640', '#1c2620') });
    });
    var roofMat = cachedMat('mur_tin_mat_' + (greenRoof ? 'g' : 'r'), function () {
      return new T.MeshStandardMaterial({
        map: greenRoof
          ? getCorrugatedRoofTex(T, '#1b4a36', '#103022', '#2f6b50')
          : getCorrugatedRoofTex(T, '#752822', '#4c1814', '#9c3c34'),
        metalness: 0.45,
        roughness: 0.36 // Wet rain-slicked sheen
      });
    });
    var trimMat = cachedMat('mur_cot_trim', function () { return new T.MeshLambertMaterial({ color: 0xd8d0be }); });
    var woodMat = cachedMat('mur_wood_dk', function () { return new T.MeshLambertMaterial({ color: 0x453022 }); });
    var winMat = cachedMat('mur_lit_win', function () { return new T.MeshBasicMaterial({ map: getLitWindowTex(T) }); });

    // Deep mossy stone foundation retaining wall grounding the cottage cleanly
    var plinth = new T.Mesh(unitBox, plinthMat);
    plinth.scale.set(6.8, 1.05, 5.4);
    plinth.position.y = 0.525;
    g.add(plinth);

    // Main stone cottage body (~3.2m story height)
    var body = new T.Mesh(unitBox, wallMat);
    body.scale.set(6.2, 3.25, 4.7);
    body.position.y = 1.05 + 1.625;
    g.add(body);

    // True steep pitched corrugated tin gable roof
    addPitchedGableRoof(T, g, 6.4, 4.8, 4.3, 2.35, roofMat, woodMat, trimMat);

    // Stone chimney with terracotta flue pot
    var chimney = new T.Mesh(unitBox, wallMat);
    chimney.scale.set(0.75, 2.4, 0.75);
    chimney.position.set(1.9, 5.65, 0.4);
    g.add(chimney);
    var cCap = new T.Mesh(unitBox, trimMat);
    cCap.scale.set(0.95, 0.16, 0.95);
    cCap.position.set(1.9, 6.9, 0.4);
    g.add(cCap);
    var pot = new T.Mesh(cachedGeo('mur_chim_pot', function () { return new T.CylinderGeometry(0.14, 0.16, 0.42, 6); }),
      cachedMat('mur_terracotta', function () { return new T.MeshLambertMaterial({ color: 0x8f472d }); }));
    pot.position.set(1.9, 7.16, 0.4);
    g.add(pot);

    // Wooden verandah porch facing -Z
    var porchDeck = new T.Mesh(unitBox, woodMat);
    porchDeck.scale.set(6.4, 0.22, 1.45);
    porchDeck.position.set(0, 1.08, -2.95);
    g.add(porchDeck);
    var porchRoof = new T.Mesh(unitBox, roofMat);
    porchRoof.scale.set(6.6, 0.14, 1.65);
    porchRoof.position.set(0, 3.22, -3.0);
    porchRoof.rotation.x = -0.22;
    g.add(porchRoof);
    for (var px = -2.7; px <= 2.71; px += 2.7) {
      var post = new T.Mesh(unitBox, trimMat);
      post.scale.set(0.16, 2.15, 0.16);
      post.position.set(px, 2.15, -3.52);
      g.add(post);
    }

    // Recessed panelled door (~2.1m tall)
    var door = new T.Mesh(unitBox, woodMat);
    door.scale.set(1.0, 2.1, 0.14);
    door.position.set(0, 2.12, -2.38);
    g.add(door);

    // Warm glowing mullioned cottage windows with soft mist halo
    var glowMat = cachedMat('mur_win_mist_halo', function () {
      return new T.SpriteMaterial({
        map: makeGlowTex(T, 'rgba(255,214,125,0.68)', 'rgba(255,155,55,0.22)'),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
    });
    var winPlane = cachedGeo('mur_unit_plane', function () { return new T.PlaneGeometry(1, 1); });
    for (var wx = -1.85; wx <= 1.86; wx += 3.7) {
      var frame = new T.Mesh(unitBox, trimMat);
      frame.scale.set(1.22, 1.24, 0.12);
      frame.position.set(wx, 2.65, -2.36);
      g.add(frame);
      var pane = tagNight(new T.Mesh(winPlane, winMat));
      pane.scale.set(1.02, 1.04, 1);
      pane.position.set(wx, 2.65, -2.44);
      pane.rotation.y = Math.PI;
      g.add(pane);
      var halo = tagNight(new T.Sprite(glowMat));
      halo.scale.set(2.8, 2.4, 1);
      halo.position.set(wx, 2.65, -2.6);
      g.add(halo);
    }

    addFernCluster(T, g, -2.8, 0, -2.85, 0.72);
    return g;
  }

  function buildDhaba(T, seed) {
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var stoneMat = cachedMat('mur_moss_plinth', function () { return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#3a4640', '#1c2620') }); });
    var woodMat = cachedMat('mur_wood_dk', function () { return new T.MeshLambertMaterial({ color: 0x453022 }); });
    var isGreen = (seed % 2 === 0);
    var awningMat = cachedMat('mur_tin_mat_' + (isGreen ? 'g' : 'r'), function () {
      return new T.MeshStandardMaterial({
        map: isGreen
          ? getCorrugatedRoofTex(T, '#1b4a36', '#103022', '#2f6b50')
          : getCorrugatedRoofTex(T, '#752822', '#4c1814', '#9c3c34'),
        metalness: 0.45,
        roughness: 0.36
      });
    });
    var warmGlow = cachedMat('mur_amber_solid', function () { return new T.MeshBasicMaterial({ color: 0xffba52 }); });

    var plinth = new T.Mesh(unitBox, stoneMat);
    plinth.scale.set(6.4, 0.32, 4.4);
    plinth.position.y = 0.16;
    g.add(plinth);

    var base = new T.Mesh(unitBox, stoneMat);
    base.scale.set(5.8, 2.8, 3.6);
    base.position.y = 1.72;
    g.add(base);

    var interior = tagNight(new T.Mesh(cachedGeo('mur_unit_plane', function () { return new T.PlaneGeometry(1, 1); }), warmGlow));
    interior.scale.set(4.8, 1.7, 1);
    interior.position.set(0, 1.98, -1.82);
    interior.rotation.y = Math.PI;
    g.add(interior);

    var counter = new T.Mesh(unitBox, woodMat);
    counter.scale.set(5.2, 0.18, 0.72);
    counter.position.set(0, 1.24, -2.02);
    g.add(counter);

    var awning = new T.Mesh(unitBox, awningMat);
    awning.scale.set(6.7, 0.18, 5.0);
    awning.position.set(0, 3.35, -0.45);
    awning.rotation.x = -0.18;
    g.add(awning);

    for (var sx = -2.6; sx <= 2.61; sx += 5.2) {
      var post = new T.Mesh(unitBox, woodMat);
      post.scale.set(0.16, 2.95, 0.16);
      post.position.set(sx, 1.68, -2.45);
      g.add(post);
    }

    var signTex = makeSignTex(T, 'GARAM CHAI & PAKORAY', 'MALL ROAD · MURREE', {
      bg: '#2c1710',
      accent: '#ffb347',
      border: '#ffd685',
      fg: '#fff2d0',
      subFg: '#ffbe55'
    });
    var sign = new T.Mesh(cachedGeo('mur_dh_sign', function () { return new T.PlaneGeometry(4.8, 1.05); }),
      cachedMat('mur_dh_sm', function () { return new T.MeshBasicMaterial({ map: signTex }); }));
    sign.position.set(0, 3.85, -2.55);
    sign.rotation.y = Math.PI;
    g.add(sign);

    var bulbMat = cachedMat('mur_bulb_m', function () { return new T.MeshBasicMaterial({ color: 0xffd06e }); });
    var bGeo = cachedGeo('mur_bulb_g', function () { return new T.SphereGeometry(0.13, 6, 6); });
    for (var i = -2; i <= 2; i++) {
      var bulb = tagNight(new T.Mesh(bGeo, bulbMat));
      bulb.position.set(i * 1.15, 2.92, -2.48);
      g.add(bulb);
    }

    var glow = tagNight(new T.Sprite(cachedMat('mur_dh_halo', function () {
      return new T.SpriteMaterial({
        map: makeGlowTex(T, 'rgba(255,215,120,0.65)', 'rgba(255,155,45,0.22)'),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
    })));
    glow.scale.set(4.5, 2.4, 1);
    glow.position.set(0, 2.1, -2.15);
    g.add(glow);
    return g;
  }

  function buildStall(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var tarpColors = [0x1c5c4a, 0x8f2d28, 0x244a75, 0x9c651c];
    var ti = h % tarpColors.length;

    var woodMat = cachedMat('mur_wood_dk', function () { return new T.MeshLambertMaterial({ color: 0x453022 }); });
    var darkMat = cachedMat('mur_stall_bk', function () { return new T.MeshLambertMaterial({ color: 0x2d241c }); });
    var tarpMat = cachedMat('mur_tarp_' + ti, function () {
      return new T.MeshStandardMaterial({ color: tarpColors[ti], roughness: 0.34, metalness: 0.15, side: T.DoubleSide });
    });

    var base = new T.Mesh(unitBox, woodMat);
    base.scale.set(3.8, 1.0, 2.2);
    base.position.y = 0.5;
    g.add(base);
    var back = new T.Mesh(unitBox, darkMat);
    back.scale.set(3.8, 2.4, 0.2);
    back.position.set(0, 1.2, 1.0);
    g.add(back);

    for (var px = -1.75; px <= 1.76; px += 3.5) {
      for (var pz = -0.95; pz <= 0.96; pz += 1.9) {
        var post = new T.Mesh(unitBox, woodMat);
        post.scale.set(0.14, 2.55, 0.14);
        post.position.set(px, 1.28, pz);
        g.add(post);
      }
    }

    var roof = new T.Mesh(unitBox, tarpMat);
    roof.scale.set(4.4, 0.12, 3.1);
    roof.position.set(0, 2.65, -0.2);
    roof.rotation.x = -0.22;
    g.add(roof);

    var bulb = tagNight(new T.Mesh(cachedGeo('mur_bulb_g', function () { return new T.SphereGeometry(0.13, 6, 6); }),
      cachedMat('mur_bulb_m', function () { return new T.MeshBasicMaterial({ color: 0xffd06e }); })));
    bulb.position.set(0, 2.25, -0.8);
    g.add(bulb);

    var crateMat = cachedMat('mur_crate_m', function () { return new T.MeshLambertMaterial({ color: 0x7b5332 }); });
    for (var cx = -1.1; cx <= 1.11; cx += 1.1) {
      var crate = new T.Mesh(unitBox, crateMat);
      crate.scale.set(0.8, 0.42, 0.6);
      crate.position.set(cx, 1.21, -0.4);
      g.add(crate);
    }

    var labels = [['MALL ROAD', 'SOUVENIRS'], ['PINDI POINT', 'HOT CORN'], ['SUNNY BANK', 'GENERAL STORE']];
    var li = h % labels.length;
    var pick = labels[li];
    var tex = makeSignTex(T, pick[0], pick[1], { bg: '#1e2c32', accent: '#ffb347', border: '#e5dfd0' });
    var banner = new T.Mesh(cachedGeo('mur_st_ban', function () { return new T.PlaneGeometry(3.4, 0.72); }),
      cachedMat('mur_st_bm_' + li, function () { return new T.MeshBasicMaterial({ map: tex }); }));
    banner.position.set(0, 2.95, -1.62);
    banner.rotation.y = Math.PI;
    g.add(banner);
    return g;
  }

  function buildWire(T) {
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var woodMat = cachedMat('mur_wire_wood', function () { return new T.MeshLambertMaterial({ color: 0x3b2c1e }); });
    var ironMat = cachedMat('mur_wire_iron', function () { return new T.MeshLambertMaterial({ color: 0x2a2f34 }); });
    var wireMat = cachedMat('mur_wire_c', function () { return new T.MeshBasicMaterial({ color: 0x161a1e }); });

    var pole = new T.Mesh(cachedGeo('mur_wire_p', function () { return new T.CylinderGeometry(0.12, 0.19, 7.6, 6); }), woodMat);
    pole.position.y = 3.8;
    g.add(pole);
    var arm = new T.Mesh(unitBox, ironMat);
    arm.scale.set(2.6, 0.14, 0.14);
    arm.position.set(0, 7.0, 0);
    g.add(arm);

    var insMat = cachedMat('mur_ins_m', function () { return new T.MeshLambertMaterial({ color: 0xc2d0d4 }); });
    var insGeo = cachedGeo('mur_ins_g', function () { return new T.CylinderGeometry(0.06, 0.08, 0.22, 6); });
    for (var ix = -1.0; ix <= 1.01; ix += 1.0) {
      var ins = new T.Mesh(insGeo, insMat);
      ins.position.set(ix, 7.18, 0);
      g.add(ins);
      var cable = new T.Mesh(unitBox, wireMat);
      cable.scale.set(0.035, 0.035, 11.0);
      cable.position.set(ix, 7.12, 0);
      g.add(cable);
    }
    return g;
  }

  function buildSign(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var postMat = cachedMat('mur_post_st', function () { return new T.MeshStandardMaterial({ color: 0x3b4248, metalness: 0.6, roughness: 0.5 }); });

    if (h % 2 === 0) {
      var post = new T.Mesh(cachedGeo('mur_sg_p1', function () { return new T.CylinderGeometry(0.06, 0.08, 2.9, 6); }), postMat);
      post.position.y = 1.45;
      g.add(post);
      var back = new T.Mesh(unitBox, postMat);
      back.scale.set(1.45, 1.45, 0.1);
      back.position.set(0, 3.05, 0);
      back.rotation.z = Math.PI / 4;
      g.add(back);
      var tex = makeHairpinTex(T, h);
      var face = new T.Mesh(cachedGeo('mur_sg_f1', function () { return new T.PlaneGeometry(1.36, 1.36); }),
        cachedMat('mur_sg_m_' + (h % 2), function () { return new T.MeshBasicMaterial({ map: tex }); }));
      face.position.set(0, 3.05, -0.06);
      face.rotation.set(0, Math.PI, Math.PI / 4);
      g.add(face);
    } else {
      var pGeo = cachedGeo('mur_sg_p2', function () { return new T.CylinderGeometry(0.06, 0.08, 3.2, 6); });
      for (var sx = -1.0; sx <= 1.01; sx += 2.0) {
        var p = new T.Mesh(pGeo, postMat);
        p.position.set(sx, 1.6, 0);
        g.add(p);
      }
      var signOpts = [
        ['LOWER TOPA', 'SLIPPERY ROAD'],
        ['SUNNY BANK', 'MURREE 7,500 FT'],
        ['KASHMIR POINT', 'SLOW · FOG'],
        ['PINDI POINT', 'CHAIRLIFT AHEAD']
      ];
      var si = (h >>> 1) % signOpts.length;
      var pick = signOpts[si];
      var plate = new T.Mesh(unitBox, postMat);
      plate.scale.set(3.1, 1.45, 0.12);
      plate.position.set(0, 3.15, 0);
      g.add(plate);
      var sTex = makeSignTex(T, pick[0], pick[1], {
        bg: '#174231',
        border: '#f4efe2',
        accent: '#f2b705'
      });
      var sFace = new T.Mesh(cachedGeo('mur_sg_f2', function () { return new T.PlaneGeometry(2.96, 1.32); }),
        cachedMat('mur_sg_d_' + si, function () { return new T.MeshBasicMaterial({ map: sTex }); }));
      sFace.position.set(0, 3.15, -0.08);
      sFace.rotation.y = Math.PI;
      g.add(sFace);
    }
    return g;
  }

  function buildBarrier(T, seed) {
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var postMat = cachedMat('mur_post_st', function () { return new T.MeshStandardMaterial({ color: 0x3b4248, metalness: 0.6, roughness: 0.5 }); });
    for (var sx = -1.8; sx <= 1.81; sx += 1.8) {
      var p = new T.Mesh(unitBox, postMat);
      p.scale.set(0.14, 1.15, 0.14);
      p.position.set(sx, 0.58, 0);
      g.add(p);
    }
    var rail = new T.Mesh(unitBox, cachedMat('mur_bar_m', function () { return new T.MeshBasicMaterial({ map: makeBarrierTex(T) }); }));
    rail.scale.set(4.2, 0.36, 0.16);
    rail.position.set(0, 0.88, 0);
    g.add(rail);
    if (seed % 2 === 0) {
      var chev = new T.Mesh(cachedGeo('mur_chev_g', function () { return new T.PlaneGeometry(1.1, 0.55); }),
        cachedMat('mur_chev_m', function () { return new T.MeshBasicMaterial({ map: makeChevronTex(T) }); }));
      chev.position.set(0, 1.42, -0.10);
      chev.rotation.y = Math.PI;
      g.add(chev);
    }
    return g;
  }

  function buildWall(T) {
    // Wet mossy retaining rock wall with battered buttresses, stone coping & hillside ferns
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var wallMat = cachedMat('mur_moss_plinth', function () { return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#3a4640', '#1c2620') }); });
    var capMat = cachedMat('mur_cap_st', function () { return new T.MeshLambertMaterial({ color: 0x5c6862 }); });
    var drainMat = cachedMat('mur_drain_dk', function () { return new T.MeshLambertMaterial({ color: 0x161c1a }); });

    var body = new T.Mesh(unitBox, wallMat);
    body.scale.set(1.25, 2.25, 6.2);
    body.position.y = 1.125;
    g.add(body);
    var cap = new T.Mesh(unitBox, capMat);
    cap.scale.set(1.48, 0.24, 6.38);
    cap.position.y = 2.34;
    g.add(cap);

    // Battered stone buttress piers + drainage weep holes
    for (var pz = -2.4; pz <= 2.41; pz += 4.8) {
      var pier = new T.Mesh(unitBox, wallMat);
      pier.scale.set(1.62, 2.52, 0.76);
      pier.position.set(0, 1.26, pz);
      g.add(pier);
    }
    for (var wz = -1.2; wz <= 1.21; wz += 2.4) {
      var weep = new T.Mesh(unitBox, drainMat);
      weep.scale.set(1.3, 0.16, 0.18);
      weep.position.set(0, 0.72, wz);
      g.add(weep);
    }

    // Damp ferns & moss mounds along base and wall crest
    addFernCluster(T, g, -0.78, 0, -1.5, 0.78);
    addFernCluster(T, g, 0.2, 2.42, 1.4, 0.65);
    return g;
  }

  function buildViewShelter(T) {
    // Rain-slicked hillside timber lookout shelter with pitched green corrugated tin roof
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var stoneMat = cachedMat('mur_moss_plinth', function () { return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#3a4640', '#1c2620') }); });
    var woodMat = cachedMat('mur_wood_dk', function () { return new T.MeshLambertMaterial({ color: 0x453022 }); });
    var roofMat = cachedMat('mur_tin_mat_g', function () {
      return new T.MeshStandardMaterial({
        map: getCorrugatedRoofTex(T, '#1b4a36', '#103022', '#2f6b50'),
        metalness: 0.45,
        roughness: 0.36
      });
    });
    var trimMat = cachedMat('mur_cot_trim', function () { return new T.MeshLambertMaterial({ color: 0xd8d0be }); });

    var base = new T.Mesh(unitBox, stoneMat);
    base.scale.set(4.6, 0.55, 4.6);
    base.position.y = 0.275;
    g.add(base);

    for (var px = -1.8; px <= 1.81; px += 3.6) {
      for (var pz = -1.8; pz <= 1.81; pz += 3.6) {
        var post = new T.Mesh(unitBox, woodMat);
        post.scale.set(0.22, 2.75, 0.22);
        post.position.set(px, 1.92, pz);
        g.add(post);
      }
    }

    var rail = new T.Mesh(unitBox, woodMat);
    rail.scale.set(3.8, 0.16, 0.14);
    rail.position.set(0, 1.35, 1.75);
    g.add(rail);
    var bench = new T.Mesh(unitBox, woodMat);
    bench.scale.set(2.6, 0.16, 0.55);
    bench.position.set(0, 0.95, -0.4);
    g.add(bench);

    addPitchedGableRoof(T, g, 4.6, 4.6, 3.28, 1.65, roofMat, woodMat, trimMat);

    var lamp = tagNight(new T.Mesh(cachedGeo('mur_sh_lamp', function () { return new T.SphereGeometry(0.18, 6, 6); }),
      cachedMat('mur_bulb_m', function () { return new T.MeshBasicMaterial({ color: 0xffd06e }); })));
    lamp.position.set(0, 2.95, 0);
    g.add(lamp);

    var halo = tagNight(new T.Sprite(cachedMat('mur_win_mist_halo', function () {
      return new T.SpriteMaterial({
        map: makeGlowTex(T, 'rgba(255,214,125,0.68)', 'rgba(255,155,55,0.22)'),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending
      });
    })));
    halo.scale.set(3.2, 3.2, 1);
    halo.position.set(0, 2.95, 0);
    g.add(halo);
    return g;
  }

  function buildFlag(T, seed) {
    var g = new T.Group();
    var pole = new T.Mesh(
      cachedGeo('mur_flag_p', function () { return new T.CylinderGeometry(0.06, 0.09, 6.2, 6); }),
      cachedMat('mur_flag_pm', function () { return new T.MeshStandardMaterial({ color: 0x3b4448, metalness: 0.65, roughness: 0.45 }); })
    );
    pole.position.y = 3.1;
    g.add(pole);
    var v = Math.abs(seed || 0) % 3;
    var flag = new T.Mesh(
      cachedGeo('mur_flag_c', function () { return new T.PlaneGeometry(2.2, 1.35); }),
      cachedMat('mur_flag_m_' + v, function () { return new T.MeshBasicMaterial({ map: makeFlagTex(T, v), side: T.DoubleSide }); })
    );
    flag.position.set(1.12, 5.45, 0);
    g.add(flag);
    return g;
  }

  function buildBillboard(T, seed) {
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var steel = cachedMat('mur_bb_st', function () { return new T.MeshStandardMaterial({ color: 0x30383c, metalness: 0.55, roughness: 0.5 }); });
    for (var sx = -1.9; sx <= 1.91; sx += 3.8) {
      var p = new T.Mesh(unitBox, steel);
      p.scale.set(0.26, 4.4, 0.26);
      p.position.set(sx, 2.2, 0);
      g.add(p);
    }
    var backing = new T.Mesh(unitBox, steel);
    backing.scale.set(6.8, 3.2, 0.24);
    backing.position.set(0, 5.3, 0);
    g.add(backing);
    var hood = new T.Mesh(unitBox, cachedMat('mur_bb_hood', function () { return new T.MeshLambertMaterial({ color: 0x1d4b37 }); }));
    hood.scale.set(7.2, 0.16, 0.85);
    hood.position.set(0, 6.96, -0.32);
    hood.rotation.x = 0.2;
    g.add(hood);
    var bi = Math.abs(seed || 0) % BILLBOARD_COPY.length;
    var pick = BILLBOARD_COPY[bi];
    var tex = makeSignTex(T, pick[0], pick[1], {
      bg: '#162d28', accent: '#ffb347', border: '#f0e7d0', fg: '#faf3e0', subFg: '#ffd280'
    });
    var face = new T.Mesh(cachedGeo('mur_bb_f', function () { return new T.PlaneGeometry(6.45, 2.85); }),
      cachedMat('mur_bb_m_' + bi, function () { return new T.MeshBasicMaterial({ map: tex }); }));
    face.position.set(0, 5.3, -0.14);
    face.rotation.y = Math.PI;
    g.add(face);
    var bulbMat = cachedMat('mur_bulb_m', function () { return new T.MeshBasicMaterial({ color: 0xffd06e }); });
    var bGeo = cachedGeo('mur_bulb_sm', function () { return new T.SphereGeometry(0.11, 6, 6); });
    for (var lx = -1.8; lx <= 1.81; lx += 1.8) {
      var b = tagNight(new T.Mesh(bGeo, bulbMat));
      b.position.set(lx, 6.8, -0.58);
      g.add(b);
    }
    return g;
  }

  function buildFogBeacon(T) {
    var g = new T.Group();
    var steelMat = cachedMat('mur_fb_st', function () { return new T.MeshStandardMaterial({ color: 0x2d3538, metalness: 0.7, roughness: 0.45 }); });
    var yellowMat = cachedMat('mur_yel_b', function () { return new T.MeshBasicMaterial({ color: 0xf2b705 }); });
    var base = new T.Mesh(cachedGeo('mur_fb_b', function () { return new T.CylinderGeometry(0.38, 0.52, 0.8, 6); }), steelMat);
    base.position.y = 0.4;
    g.add(base);
    for (var i = 0; i < 4; i++) {
      var seg = new T.Mesh(new T.CylinderGeometry(0.18 - i * 0.02, 0.22 - i * 0.02, 1.35, 6), i % 2 === 0 ? steelMat : yellowMat);
      seg.position.y = 1.45 + i * 1.35;
      g.add(seg);
    }
    var beacon = tagNight(new T.Mesh(cachedGeo('mur_fb_top', function () { return new T.SphereGeometry(0.32, 8, 8); }),
      cachedMat('mur_fb_org', function () { return new T.MeshBasicMaterial({ color: 0xff8c2b }); })));
    beacon.position.y = 6.55;
    g.add(beacon);
    var halo = tagNight(new T.Sprite(cachedMat('mur_fb_halo', function () {
      return new T.SpriteMaterial({
        map: makeGlowTex(T, 'rgba(255,165,65,0.95)', 'rgba(255,100,20,0.45)'),
        transparent: true, depthWrite: false, blending: T.AdditiveBlending
      });
    })));
    halo.scale.set(5.2, 5.2, 1);
    halo.position.y = 6.55;
    g.add(halo);
    return g;
  }

  function buildParkedCar(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var variant = h % 3;
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var bodyColors = [0xd8d6ce, 0x264660, 0x7a2422, 0x3b5c49, 0x454d54];
    var ci = (h >>> 2) % bodyColors.length;
    var bodyMat = cachedMat('mur_car_c_' + ci, function () {
      return new T.MeshStandardMaterial({ color: bodyColors[ci], metalness: 0.35, roughness: 0.28 });
    });
    var glassMat = cachedMat('mur_car_gl', function () { return new T.MeshLambertMaterial({ color: 0x1a2833 }); });
    var wheelMat = cachedMat('mur_car_wh', function () { return new T.MeshLambertMaterial({ color: 0x15181c }); });
    var headMat = cachedMat('mur_car_hl', function () { return new T.MeshBasicMaterial({ color: 0xffe4a8 }); });
    var tailMat = cachedMat('mur_car_tl', function () { return new T.MeshBasicMaterial({ color: 0xd92b2b }); });

    var len = (variant === 1) ? 4.15 : (variant === 2 ? 3.8 : 3.35);
    var wid = (variant === 1) ? 1.72 : 1.56;
    var bodyH = (variant === 2) ? 1.28 : 0.72;
    var cabinH = (variant === 2) ? 0.62 : 0.58;

    var chassis = new T.Mesh(unitBox, bodyMat);
    chassis.scale.set(wid, bodyH, len);
    chassis.position.y = 0.34 + bodyH * 0.5;
    g.add(chassis);

    var cabinLen = (variant === 2) ? len * 0.94 : (variant === 0 ? len * 0.64 : len * 0.54);
    var cabin = new T.Mesh(unitBox, bodyMat);
    cabin.scale.set(wid - 0.14, cabinH, cabinLen);
    cabin.position.set(0, 0.34 + bodyH + cabinH * 0.48, variant === 2 ? 0 : 0.18);
    g.add(cabin);

    var win = new T.Mesh(unitBox, glassMat);
    win.scale.set(wid - 0.1, cabinH * 0.68, cabinLen - 0.12);
    win.position.set(0, 0.34 + bodyH + cabinH * 0.52, variant === 2 ? 0 : 0.18);
    g.add(win);

    var wGeo = cachedGeo('mur_car_wg', function () { return new T.CylinderGeometry(0.32, 0.32, 0.2, 8); });
    var wzOff = len * 0.33, wxOff = wid * 0.46;
    for (var wx = -1; wx <= 1; wx += 2) {
      for (var wz = -1; wz <= 1; wz += 2) {
        var wh = new T.Mesh(wGeo, wheelMat);
        wh.rotation.z = Math.PI / 2;
        wh.position.set(wx * wxOff, 0.32, wz * wzOff);
        g.add(wh);
      }
    }
    for (var lx = -1; lx <= 1; lx += 2) {
      var hl = tagNight(new T.Mesh(unitBox, headMat));
      hl.scale.set(0.28, 0.16, 0.08);
      hl.position.set(lx * (wid * 0.32), 0.68, -len * 0.5 - 0.02);
      g.add(hl);
      var tl = tagNight(new T.Mesh(unitBox, tailMat));
      tl.scale.set(0.28, 0.14, 0.08);
      tl.position.set(lx * (wid * 0.32), 0.72, len * 0.5 + 0.02);
      g.add(tl);
    }
    g.rotation.y = ((h % 3) - 1) * 0.04;
    return g;
  }

  function buildOverheadBanner(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var steelMat = cachedMat('mur_ob_st', function () { return new T.MeshStandardMaterial({ color: 0x2b3438, metalness: 0.68, roughness: 0.45 }); });
    var pGeo = cachedGeo('mur_ob_p', function () { return new T.CylinderGeometry(0.10, 0.14, 6.2, 6); });
    for (var sx = -3.8; sx <= 3.81; sx += 7.6) {
      var post = new T.Mesh(pGeo, steelMat);
      post.position.set(sx, 3.1, 0);
      g.add(post);
    }
    var bar = new T.Mesh(unitBox, steelMat);
    bar.scale.set(8.0, 0.16, 0.16);
    bar.position.set(0, 6.05, 0);
    g.add(bar);

    var bannerCopy = [
      ['MALL ROAD · 7,500 FT', 'WELCOME TO MURREE'],
      ['DRIVE SLOW · FOG', 'SLIPPERY HILL ROAD'],
      ['GARAM CHAI & PAKORAY', 'LOWER TOPA · SUNNY BANK'],
      ['PINDI POINT', 'CHAIRLIFT & SCENIC RIDGE'],
      ['KASHMIR POINT', 'QUEEN OF HILLS']
    ];
    var bi = h % bannerCopy.length;
    var pick = bannerCopy[bi];
    var accents = ['#ffb347', '#f2b705', '#4ec49b', '#e05a3a'];
    var tex = makeSignTex(T, pick[0], pick[1], {
      bg: (h % 2 === 0) ? '#153b2e' : '#2a1d1c',
      accent: accents[(h >>> 2) % accents.length],
      border: '#f2ead6', fg: '#fff6e0', subFg: '#ffd280'
    });
    var cloth = tagNight(new T.Mesh(
      cachedGeo('mur_ob_f', function () { return new T.PlaneGeometry(7.2, 1.32); }),
      cachedMat('mur_ob_m_' + bi + '_' + (h % 2), function () { return new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }); })
    ));
    cloth.position.set(0, 5.26, -0.04);
    cloth.rotation.y = Math.PI;
    g.add(cloth);

    var bulbMat = cachedMat('mur_bulb_m', function () { return new T.MeshBasicMaterial({ color: 0xffd06e }); });
    var bGeo = cachedGeo('mur_bulb_sm', function () { return new T.SphereGeometry(0.11, 6, 6); });
    for (var bx = -3.0; bx <= 3.01; bx += 1.5) {
      var bulb = tagNight(new T.Mesh(bGeo, bulbMat));
      bulb.position.set(bx, 6.02, -0.22);
      g.add(bulb);
    }
    return g;
  }

  function buildPineCluster(T, seed) {
    // Tall tiered deodar cedar + flanking blue pines + mossy boulder + hillside fern/shrub clusters
    var g = new T.Group();
    var offsets = [
      { x: 0, z: 0, cedar: true, s: 1.0 },
      { x: -1.75, z: 1.3, cedar: false, s: 0.78 },
      { x: 1.65, z: -1.1, cedar: false, s: 0.84 }
    ];
    for (var i = 0; i < offsets.length; i++) {
      var o = offsets[i];
      var tree = buildPine(T, seed + i * 31, o.cedar);
      tree.position.set(o.x, 0, o.z);
      tree.scale.set(o.s, o.s, o.s);
      g.add(tree);
    }
    var rockMat = cachedMat('mur_moss_plinth', function () { return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#3a4640', '#1c2620') }); });
    var rock = new T.Mesh(cachedGeo('mur_boulder', function () { return new T.DodecahedronGeometry(0.85, 0); }), rockMat);
    rock.scale.set(1.4, 0.58, 1.05);
    rock.position.set(0.95, 0.34, 1.05);
    g.add(rock);

    addFernCluster(T, g, -1.25, 0, -0.65, 1.0);
    addFernCluster(T, g, 0.25, 0, 1.25, 0.92);
    addFernCluster(T, g, 1.65, 0, 0.35, 0.8);
    return g;
  }

  function buildWaterTank(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var frameMat = cachedMat('mur_wt_fr', function () { return new T.MeshStandardMaterial({ color: 0x384146, metalness: 0.65, roughness: 0.5 }); });
    var tankMat = cachedMat('mur_wt_t_' + (h % 2), function () {
      return new T.MeshStandardMaterial({ color: (h % 2 === 0) ? 0x1c5e8c : 0x2c363b, roughness: 0.45, metalness: 0.15 });
    });
    for (var lx = -0.85; lx <= 0.86; lx += 1.7) {
      for (var lz = -0.85; lz <= 0.86; lz += 1.7) {
        var leg = new T.Mesh(unitBox, frameMat);
        leg.scale.set(0.12, 2.2, 0.12);
        leg.position.set(lx, 1.1, lz);
        g.add(leg);
      }
    }
    var deck = new T.Mesh(unitBox, frameMat);
    deck.scale.set(2.1, 0.14, 2.1);
    deck.position.y = 2.2;
    g.add(deck);
    var tank = new T.Mesh(cachedGeo('mur_wt_cyl', function () { return new T.CylinderGeometry(0.95, 0.95, 1.85, 10); }), tankMat);
    tank.position.y = 3.18;
    g.add(tank);
    var lid = new T.Mesh(cachedGeo('mur_wt_lid', function () { return new T.CylinderGeometry(0.42, 0.48, 0.22, 8); }), tankMat);
    lid.position.y = 4.18;
    g.add(lid);
    return g;
  }

  function buildTransformer(T) {
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var woodMat = cachedMat('mur_wire_wood', function () { return new T.MeshLambertMaterial({ color: 0x3b2c1e }); });
    var steelMat = cachedMat('mur_xf_st', function () { return new T.MeshStandardMaterial({ color: 0x2d3538, metalness: 0.72, roughness: 0.45 }); });
    var insMat = cachedMat('mur_ins_m', function () { return new T.MeshLambertMaterial({ color: 0xc2d0d4 }); });
    var pGeo = cachedGeo('mur_xf_p', function () { return new T.CylinderGeometry(0.12, 0.18, 7.2, 6); });
    for (var sx = -0.9; sx <= 0.91; sx += 1.8) {
      var pole = new T.Mesh(pGeo, woodMat);
      pole.position.set(sx, 3.6, 0);
      g.add(pole);
    }
    var cross = new T.Mesh(unitBox, steelMat);
    cross.scale.set(2.8, 0.18, 0.22);
    cross.position.set(0, 4.1, 0);
    g.add(cross);
    var box = new T.Mesh(unitBox, steelMat);
    box.scale.set(1.55, 1.35, 0.95);
    box.position.set(0, 4.88, 0);
    g.add(box);
    var warn = new T.Mesh(unitBox, cachedMat('mur_yel_b', function () { return new T.MeshBasicMaterial({ color: 0xf2b705 }); }));
    warn.scale.set(0.55, 0.36, 0.06);
    warn.position.set(0, 4.85, -0.50);
    g.add(warn);
    var topArm = new T.Mesh(unitBox, steelMat);
    topArm.scale.set(3.0, 0.14, 0.14);
    topArm.position.set(0, 6.75, 0);
    g.add(topArm);
    var insGeo = cachedGeo('mur_ins_g2', function () { return new T.CylinderGeometry(0.06, 0.08, 0.28, 6); });
    for (var ix = -1.1; ix <= 1.11; ix += 1.1) {
      var ins = new T.Mesh(insGeo, insMat);
      ins.position.set(ix, 6.95, 0);
      g.add(ins);
    }
    return g;
  }

  function buildChaiCart(T, seed) {
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });
    var woodMat = cachedMat('mur_wood_dk', function () { return new T.MeshLambertMaterial({ color: 0x453022 }); });
    var wheelMat = cachedMat('mur_car_wh', function () { return new T.MeshLambertMaterial({ color: 0x15181c }); });
    var roofMat = cachedMat('mur_cc_rf_' + (seed % 2), function () {
      return new T.MeshStandardMaterial({ color: (seed % 2 === 0) ? 0x1c5942 : 0x8a2e28, roughness: 0.34, metalness: 0.2 });
    });
    var kettleMat = cachedMat('mur_kettle_m', function () { return new T.MeshStandardMaterial({ color: 0xbec4c7, metalness: 0.8, roughness: 0.25 }); });

    var bed = new T.Mesh(unitBox, woodMat);
    bed.scale.set(2.2, 0.22, 1.25);
    bed.position.y = 0.82;
    g.add(bed);
    var wGeo = cachedGeo('mur_cc_w', function () { return new T.CylinderGeometry(0.42, 0.42, 0.12, 8); });
    for (var wx = -0.82; wx <= 0.83; wx += 1.64) {
      var wh = new T.Mesh(wGeo, wheelMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.42, 0.65);
      g.add(wh);
    }
    for (var px = -0.98; px <= 0.99; px += 1.96) {
      for (var pz = -0.52; pz <= 0.53; pz += 1.04) {
        var p = new T.Mesh(unitBox, woodMat);
        p.scale.set(0.08, 1.45, 0.08);
        p.position.set(px, 1.62, pz);
        g.add(p);
      }
    }
    var tarp = new T.Mesh(unitBox, roofMat);
    tarp.scale.set(2.6, 0.12, 1.65);
    tarp.position.set(0, 2.38, 0);
    tarp.rotation.x = -0.14;
    g.add(tarp);
    var kettle = new T.Mesh(cachedGeo('mur_ket_g', function () { return new T.CylinderGeometry(0.18, 0.24, 0.36, 8); }), kettleMat);
    kettle.position.set(-0.4, 1.12, 0);
    g.add(kettle);
    var lantern = tagNight(new T.Mesh(cachedGeo('mur_bulb_g', function () { return new T.SphereGeometry(0.13, 6, 6); }),
      cachedMat('mur_bulb_m', function () { return new T.MeshBasicMaterial({ color: 0xffd06e }); })));
    lantern.position.set(0.55, 2.02, -0.45);
    g.add(lantern);
    var glow = tagNight(new T.Sprite(cachedMat('mur_win_mist_halo', function () {
      return new T.SpriteMaterial({
        map: makeGlowTex(T, 'rgba(255,214,125,0.68)', 'rgba(255,155,55,0.22)'),
        transparent: true, depthWrite: false, blending: T.AdditiveBlending
      });
    })));
    glow.scale.set(2.8, 2.2, 1);
    glow.position.set(0.55, 2.02, -0.45);
    g.add(glow);
    return g;
  }

  function buildProp(THREE, kind, ctx) {
    var T = getTHREE(THREE, ctx);
    var seed = (ctx && (ctx.seed !== undefined ? ctx.seed : ctx.ws)) || 0;
    var g;
    switch (kind) {
      case 'pine':           g = buildPine(T, seed, false); break;
      case 'tallCedar':      g = buildPine(T, seed + 17, true); break;
      case 'pineCluster':    g = buildPineCluster(T, seed); break;
      case 'cottage':        g = buildCottage(T, seed); break;
      case 'dhaba':          g = buildDhaba(T, seed); break;
      case 'stall':          g = buildStall(T, seed); break;
      case 'lamp':           g = buildLamp(T, (seed % 2 === 0) ? 'colonial' : 'fog', ctx); break;
      case 'wire':           g = buildWire(T); break;
      case 'sign':           g = buildSign(T, seed); break;
      case 'barrier':        g = buildBarrier(T, seed); break;
      case 'wall':           g = buildWall(T); break;
      case 'viewShelter':    g = buildViewShelter(T); break;
      case 'flag':           g = buildFlag(T, seed); break;
      case 'billboard':      g = buildBillboard(T, seed); break;
      case 'fogBeacon':      g = buildFogBeacon(T); break;
      case 'parkedCar':      g = buildParkedCar(T, seed); break;
      case 'overheadBanner': g = buildOverheadBanner(T, seed); break;
      case 'waterTank':      g = buildWaterTank(T, seed); break;
      case 'transformer':    g = buildTransformer(T); break;
      case 'chaiCart':       g = buildChaiCart(T, seed); break;
      default:               g = buildPine(T, seed, false); break;
    }
    g.userData.kind = kind;
    return g;
  }

  // ---------- Continuous midground backdrop block ----------

  function buildBackdrop(THREE, zone, ctx) {
    var T = getTHREE(THREE, ctx);
    ctx = ctx || {};
    var side = (ctx.side === 1 || ctx.side === 'right') ? 1 : -1;
    var seed = (ctx.seed !== undefined ? ctx.seed : ctx.ws) || 0;
    var h = hashSeed(seed + (side > 0 ? 73 : 19));
    var zoneId = (zone && zone.id) || 'lower-topa';
    var g = new T.Group();
    var unitBox = cachedGeo('mur_unit_box', function () { return new T.BoxGeometry(1, 1, 1); });

    var cliffMat = cachedMat('mur_moss_plinth', function () { return new T.MeshLambertMaterial({ map: makeStoneTex(T, '#3a4640', '#1c2620') }); });
    var darkPineMat = cachedMat('mur_bd_dkp', function () { return new T.MeshLambertMaterial({ color: 0x132b22 }); });
    var midPineMat = cachedMat('mur_bd_mdp', function () { return new T.MeshLambertMaterial({ color: 0x1b3d2f }); });
    var greenRoofMat = cachedMat('mur_tin_mat_g', function () {
      return new T.MeshStandardMaterial({
        map: getCorrugatedRoofTex(T, '#1b4a36', '#103022', '#2f6b50'),
        metalness: 0.45, roughness: 0.36
      });
    });
    var redRoofMat = cachedMat('mur_tin_mat_r', function () {
      return new T.MeshStandardMaterial({
        map: getCorrugatedRoofTex(T, '#752822', '#4c1814', '#9c3c34'),
        metalness: 0.45, roughness: 0.36
      });
    });
    var winMat = cachedMat('mur_lit_win', function () { return new T.MeshBasicMaterial({ map: getLitWindowTex(T) }); });
    var trimMat = cachedMat('mur_cot_trim', function () { return new T.MeshLambertMaterial({ color: 0xd8d0be }); });
    var woodMat = cachedMat('mur_wood_dk', function () { return new T.MeshLambertMaterial({ color: 0x453022 }); });
    var winPlane = cachedGeo('mur_unit_plane', function () { return new T.PlaneGeometry(1, 1); });

    var innerX = -side * 3.1;

    if (zoneId === 'mall-road') {
      var wallH = 8.4 + (h % 3) * 1.1;
      var block = new T.Mesh(unitBox, cliffMat);
      block.scale.set(6.4, wallH, 19.2);
      block.position.set(0, wallH * 0.5, 0);
      g.add(block);

      for (var rz = -4.8; rz <= 4.81; rz += 9.6) {
        var rGrp = new T.Group();
        rGrp.position.set(0, wallH, rz);
        addPitchedGableRoof(T, rGrp, 6.6, 8.8, 0, 2.8, ((h + (rz > 0 ? 1 : 0)) % 2 === 0) ? greenRoofMat : redRoofMat, woodMat, trimMat);
        g.add(rGrp);
      }
      var band = new T.Mesh(unitBox, trimMat);
      band.scale.set(6.7, 0.35, 19.4);
      band.position.set(0, 4.4, 0);
      g.add(band);

      for (var wz = -7.2; wz <= 7.21; wz += 3.6) {
        var wLo = tagNight(new T.Mesh(winPlane, winMat));
        wLo.scale.set(2.2, 2.2, 1);
        wLo.position.set(innerX - side * 0.14, 2.2, wz);
        wLo.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(wLo);

        var wHi = tagNight(new T.Mesh(winPlane, winMat));
        wHi.scale.set(1.6, 1.7, 1);
        wHi.position.set(innerX - side * 0.14, 6.2, wz);
        wHi.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(wHi);
      }
    } else if (zoneId === 'sunny-bank' || zoneId === 'pindi-point') {
      var terraceH = 4.6 + (h % 2) * 1.4;
      var cliff = new T.Mesh(unitBox, cliffMat);
      cliff.scale.set(7.6, terraceH, 19.6);
      cliff.position.set(0, terraceH * 0.5, 0);
      g.add(cliff);

      for (var ci = 0; ci < 2; ci++) {
        var cz = (ci === 0) ? -4.8 : 4.8;
        var cw = 5.4, ch = 4.2 + ((h + ci) % 2) * 1.2;
        var body = new T.Mesh(unitBox, cliffMat);
        body.scale.set(cw, ch, 7.6);
        body.position.set(side * 0.4, terraceH + ch * 0.5, cz);
        g.add(body);

        var rfGrp = new T.Group();
        rfGrp.position.set(side * 0.4, terraceH + ch, cz);
        addPitchedGableRoof(T, rfGrp, cw + 0.4, 7.6, 0, 2.2, ((h + ci) % 2 === 0) ? greenRoofMat : redRoofMat, woodMat, trimMat);
        g.add(rfGrp);

        for (var offZ = -1.8; offZ <= 1.81; offZ += 3.6) {
          var pane = tagNight(new T.Mesh(winPlane, winMat));
          pane.scale.set(1.5, 1.5, 1);
          pane.position.set(side * 0.4 - side * (cw * 0.5 + 0.06), terraceH + ch * 0.56, cz + offZ);
          pane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          g.add(pane);
        }
      }

      // Layered Himalayan deodar cedars rising between the cottages
      for (var pz = -8.2; pz <= 8.21; pz += 16.4) {
        var cedar = buildPine(T, seed + (pz > 0 ? 13 : 3), true);
        cedar.position.set(side * 1.8, terraceH, pz);
        cedar.scale.set(0.9, 0.92, 0.9);
        g.add(cedar);
      }
    } else {
      // Lower Topa & Kashmir Point: wet mossy retaining cliff + jagged deodar cedar ridge
      var baseH = 9.0 + (h % 4) * 1.4;
      var ridge = new T.Mesh(unitBox, cliffMat);
      ridge.scale.set(7.2, baseH, 20.0);
      ridge.position.set(side * 0.8, baseH * 0.5, 0);
      g.add(ridge);

      for (var i = -2; i <= 2; i++) {
        var pkH = 6.6 + ((h + i + 5) % 3) * 1.9;
        var rad = 3.6 + ((h + i + 3) % 2) * 0.9;
        var crown = new T.Mesh(cachedGeo('mur_bd_cone', function () { return new T.ConeGeometry(1, 1, 6); }), (i % 2 === 0) ? darkPineMat : midPineMat);
        crown.scale.set(rad, pkH, rad);
        crown.position.set(side * 0.3, baseH + pkH * 0.36, i * 4.1);
        crown.rotation.y = (i * 0.5);
        g.add(crown);
      }

      // Foreground tiered deodar silhouette on cliff lip
      var fgCedar = buildPine(T, seed + 41, true);
      fgCedar.position.set(-side * 1.6, baseH - 1.2, ((h % 3) - 1) * 4.5);
      fgCedar.scale.set(0.85, 0.85, 0.85);
      g.add(fgCedar);

      if (h % 2 === 0) {
        var dot = tagNight(new T.Mesh(cachedGeo('mur_dot', function () { return new T.SphereGeometry(0.28, 6, 6); }),
          cachedMat('mur_amber_solid', function () { return new T.MeshBasicMaterial({ color: 0xffba52 }); })));
        dot.position.set(innerX + side * 0.2, 2.8, ((h % 3) - 1) * 4.0);
        g.add(dot);
      }
    }

    g.userData.kind = 'backdrop';
    g.userData.zoneId = zoneId;
    return g;
  }

  // ---------- Landmark builders ----------

  function buildMurreeGPO(T) {
    var g = new T.Group();
    var wallMat = new T.MeshLambertMaterial({ map: makeStoneTex(T, '#5b6362', '#2b3233') });
    var roofMat = new T.MeshStandardMaterial({
      map: getCorrugatedRoofTex(T, '#1a4836', '#0e2c20', '#2b664f'),
      metalness: 0.42, roughness: 0.38
    });
    var trimMat = new T.MeshLambertMaterial({ color: 0xd8cfc0 });
    var woodMat = new T.MeshLambertMaterial({ color: 0x3b281c });
    var glassMat = new T.MeshBasicMaterial({ map: makeStainedGlassTex(T) });

    var plinth = new T.Mesh(new T.BoxGeometry(16, 1.0, 10), new T.MeshLambertMaterial({ color: 0x353d3e }));
    plinth.position.y = 0.5;
    g.add(plinth);
    var nave = new T.Mesh(new T.BoxGeometry(14.5, 7.2, 8.6), wallMat);
    nave.position.y = 4.6;
    g.add(nave);

    addPitchedGableRoof(T, g, 14.8, 8.8, 8.2, 4.8, roofMat, woodMat, trimMat);

    var porch = new T.Mesh(new T.BoxGeometry(4.4, 5.0, 2.2), wallMat);
    porch.position.set(0, 3.5, -4.9);
    g.add(porch);
    var porchRoofGrp = new T.Group();
    porchRoofGrp.position.set(0, 0, -4.9);
    addPitchedGableRoof(T, porchRoofGrp, 4.6, 2.4, 6.0, 1.9, roofMat, woodMat, trimMat);
    g.add(porchRoofGrp);

    for (var wx = -4.6; wx <= 4.61; wx += 4.6) {
      if (Math.abs(wx) < 0.5) continue;
      var win = tagNight(new T.Mesh(new T.PlaneGeometry(1.8, 3.8), glassMat));
      win.position.set(wx, 4.9, -4.34);
      win.rotation.y = Math.PI;
      g.add(win);
    }
    var roseWin = tagNight(new T.Mesh(new T.CircleGeometry(1.2, 12), glassMat));
    roseWin.position.set(0, 7.6, -4.36);
    roseWin.rotation.y = Math.PI;
    g.add(roseWin);

    var tower = new T.Mesh(new T.BoxGeometry(4.2, 12.0, 4.2), wallMat);
    tower.position.set(-4.2, 7.0, 0.4);
    g.add(tower);
    var belfry = new T.Mesh(new T.BoxGeometry(4.5, 0.45, 4.5), trimMat);
    belfry.position.set(-4.2, 13.1, 0.4);
    g.add(belfry);
    var spire = new T.Mesh(new T.ConeGeometry(2.6, 8.8, 4), roofMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(-4.2, 17.7, 0.4);
    g.add(spire);

    var halo = tagNight(new T.Sprite(new T.SpriteMaterial({
      map: makeGlowTex(T, 'rgba(255,215,120,0.55)', 'rgba(255,155,45,0.18)'),
      transparent: true, depthWrite: false, blending: T.AdditiveBlending
    })));
    halo.scale.set(11, 7, 1);
    halo.position.set(0, 5.2, -5.0);
    g.add(halo);
    return g;
  }

  function buildChairlift(T) {
    var g = new T.Group();
    var steelMat = new T.MeshStandardMaterial({ color: 0x3b454c, metalness: 0.72, roughness: 0.42 });
    var cableMat = new T.MeshBasicMaterial({ color: 0x161b1e });
    var cabinMatA = new T.MeshStandardMaterial({ color: 0xc22b2b, roughness: 0.45, metalness: 0.2 });
    var cabinMatB = new T.MeshStandardMaterial({ color: 0xe6a825, roughness: 0.45, metalness: 0.2 });
    var winMat = new T.MeshBasicMaterial({ color: 0xffd27a });

    var footing = new T.Mesh(new T.BoxGeometry(5.6, 1.2, 3.2), new T.MeshLambertMaterial({ color: 0x4b5154 }));
    footing.position.y = 0.6;
    g.add(footing);

    var legGeo = new T.CylinderGeometry(0.24, 0.34, 15.2, 6);
    var legL = new T.Mesh(legGeo, steelMat);
    legL.position.set(-1.55, 8.2, 0);
    legL.rotation.z = -0.14;
    g.add(legL);
    var legR = new T.Mesh(legGeo, steelMat);
    legR.position.set(1.55, 8.2, 0);
    legR.rotation.z = 0.14;
    g.add(legR);

    for (var by = 4.5; by <= 12.6; by += 3.8) {
      var w = 3.2 - (by - 4.5) * 0.12;
      var brace = new T.Mesh(new T.BoxGeometry(w, 0.22, 0.22), steelMat);
      brace.position.set(0, by, 0);
      g.add(brace);
    }

    var arm = new T.Mesh(new T.BoxGeometry(8.2, 0.42, 0.52), steelMat);
    arm.position.set(0, 15.4, 0);
    g.add(arm);

    for (var sx = -3.4; sx <= 3.41; sx += 6.8) {
      var sheave = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.3, 10), steelMat);
      sheave.rotation.z = Math.PI / 2;
      sheave.position.set(sx, 15.4, 0);
      g.add(sheave);
      var cable = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 44), cableMat);
      cable.position.set(sx, 14.0, 0);
      cable.rotation.x = 0.12;
      g.add(cable);
    }

    var cabinPositions = [
      { x: -3.4, y: 12.6, z: -8.0, mat: cabinMatA },
      { x:  3.4, y: 11.4, z:  9.0, mat: cabinMatB }
    ];
    for (var ci = 0; ci < cabinPositions.length; ci++) {
      var cp = cabinPositions[ci];
      var hanger = new T.Mesh(new T.BoxGeometry(0.12, 2.2, 0.12), steelMat);
      hanger.position.set(cp.x, cp.y + 1.5, cp.z);
      g.add(hanger);
      var cab = new T.Mesh(new T.BoxGeometry(2.1, 1.9, 2.2), cp.mat);
      cab.position.set(cp.x, cp.y, cp.z);
      g.add(cab);
      var cWin = tagNight(new T.Mesh(new T.PlaneGeometry(1.75, 0.8), winMat));
      cWin.position.set(cp.x, cp.y + 0.25, cp.z - 1.12);
      cWin.rotation.y = Math.PI;
      g.add(cWin);
    }
    return g;
  }

  function buildRidge(T) {
    var g = new T.Group();
    var layers = [
      { z: 0,   color: 0x203c39, peaks: [[-18, 13], [-6, 19], [6, 15], [19, 22]] },
      { z: 8,   color: 0x193132, peaks: [[-22, 18], [-8, 25], [8, 21], [22, 27]] },
      { z: 16,  color: 0x14262b, peaks: [[-26, 22], [-4, 31], [14, 24], [28, 30]] }
    ];
    for (var li = 0; li < layers.length; li++) {
      var lay = layers[li];
      var mat = new T.MeshLambertMaterial({ color: lay.color });
      for (var pi = 0; pi < lay.peaks.length; pi++) {
        var pk = lay.peaks[pi];
        var cone = new T.Mesh(new T.ConeGeometry(pk[1] * 0.85, pk[1], 6), mat);
        cone.position.set(pk[0], pk[1] * 0.42, lay.z);
        cone.rotation.y = pi * 0.6;
        g.add(cone);
      }
    }
    return g;
  }

  function buildLandmark(THREE, id, ctx) {
    var T = getTHREE(THREE, ctx);
    var g;
    switch (id) {
      case 'murree':    g = buildMurreeGPO(T); break;
      case 'chairlift': g = buildChairlift(T); break;
      case 'ridge':     g = buildRidge(T); break;
      default:          g = buildMurreeGPO(T); break;
    }
    g.userData.landmarkId = id;
    return g;
  }

  // ---------- Export Murree track module ----------

  var murreeModule = {
    id: 'murree',
    city: 'Murree',
    weather: 'rain',
    atmosphere: 'RAIN',
    gantryStyle: {
      title: 'START  ·  FINISH',
      subtitle: 'MALL ROAD  ·  MURREE',
      postColor: 0x26323a,
      beamColor: 0x1e2a30,
      roofColor: 0x1d4b37,
      accent: '#ffb95c',
      trimColor: '#3a7a5c',
      bannerBg: '#122026',
      bannerText: '#f5ecd4',
      subText: '#ffd280',
      checkA: '#dce6e8',
      checkB: '#192228',
      style: 'alpine-mist',
      glowLights: true,
      glowColor: 0xffb347
    },
    potholeProfile: {
      density: 0.55,
      size: 1.15,
      muddy: true
    },
    dayNight: {
      startPhase: 0.38,
      endPhase: 0.94,
      sunColor: '#9fb4c8',
      duskColor: '#d98a5b',
      nightColor: '#1b2838',
      skyNight: ['#070e18', '#122030', '#1d3042'],
      fogNight: '#0e1926'
    },
    zones: [
      {
        id: 'lower-topa',
        name: 'Lower Topa Ascent',
        subtitle: 'Deodar pines & mountain hairpins',
        startFrac: 0.0,
        endFrac: 0.20,
        props: ['pine', 'tallCedar', 'pineCluster', 'wall', 'sign', 'barrier', 'transformer', 'overheadBanner'],
        billboards: [
          ['LOWER TOPA', 'MURREE 7,500 FT'],
          ['SLIPPERY ROAD', 'HAIRPIN AHEAD']
        ],
        sideBias: {
          left:  ['pineCluster', 'wall', 'tallCedar', 'sign', 'pine', 'transformer'],
          right: ['barrier', 'pineCluster', 'tallCedar', 'wall', 'sign', 'pine']
        },
        accent: '#d9a72e',
        lampStyle: 'fog'
      },
      {
        id: 'sunny-bank',
        name: 'Sunny Bank & Hillside Cottages',
        subtitle: 'Colonial stone homes in the mist',
        startFrac: 0.20,
        endFrac: 0.42,
        props: ['cottage', 'pine', 'tallCedar', 'pineCluster', 'wire', 'wall', 'lamp', 'parkedCar', 'waterTank', 'transformer'],
        billboards: [
          ['SUNNY BANK', 'HILLSIDE COTTAGES'],
          ['MURREE 7,500 FT', 'DRIVE SLOW IN FOG']
        ],
        sideBias: {
          left:  ['cottage', 'pineCluster', 'parkedCar', 'cottage', 'waterTank', 'lamp'],
          right: ['pine', 'wire', 'tallCedar', 'cottage', 'transformer', 'lamp']
        },
        accent: '#c95c3c',
        lampStyle: 'colonial'
      },
      {
        id: 'mall-road',
        name: 'Mall Road & GPO Chowk',
        subtitle: 'Steaming chai, pakoray & warm lanterns',
        startFrac: 0.42,
        endFrac: 0.64,
        props: ['dhaba', 'stall', 'chaiCart', 'lamp', 'flag', 'wire', 'billboard', 'parkedCar', 'overheadBanner'],
        billboards: [
          ['MALL ROAD', 'GPO CHOWK · MURREE'],
          ['GARAM CHAI & PAKORAY', 'OPEN IN THE RAIN']
        ],
        sideBias: {
          left:  ['dhaba', 'stall', 'chaiCart', 'lamp', 'flag', 'parkedCar', 'billboard'],
          right: ['stall', 'dhaba', 'overheadBanner', 'lamp', 'wire', 'chaiCart', 'flag']
        },
        accent: '#ffb347',
        lampStyle: 'colonial'
      },
      {
        id: 'kashmir-point',
        name: 'Kashmir Point Ridge',
        subtitle: 'Cliffside parapets & pine valley vistas',
        startFrac: 0.64,
        endFrac: 0.82,
        props: ['wall', 'tallCedar', 'pineCluster', 'viewShelter', 'barrier', 'sign', 'pine', 'chaiCart', 'parkedCar'],
        billboards: [
          ['KASHMIR POINT', 'SCENIC RIDGE 7,500 FT'],
          ['SLIPPERY ROAD', 'CLIFF EDGE AHEAD']
        ],
        sideBias: {
          left:  ['wall', 'pineCluster', 'tallCedar', 'sign', 'chaiCart', 'wall'],
          right: ['viewShelter', 'barrier', 'tallCedar', 'parkedCar', 'sign', 'barrier']
        },
        accent: '#66c2a8',
        lampStyle: 'fog'
      },
      {
        id: 'pindi-point',
        name: 'Pindi Point & Chairlift Crest',
        subtitle: 'Chairlift towers, kiosks & fog beacons',
        startFrac: 0.82,
        endFrac: 1.0,
        props: ['tallCedar', 'pine', 'pineCluster', 'stall', 'chaiCart', 'fogBeacon', 'lamp', 'flag', 'billboard', 'parkedCar', 'waterTank', 'overheadBanner'],
        billboards: [
          ['PINDI POINT', 'CHAIRLIFT CREST'],
          ['MALL ROAD', 'MURREE 7,500 FT']
        ],
        sideBias: {
          left:  ['pineCluster', 'stall', 'chaiCart', 'fogBeacon', 'parkedCar', 'flag'],
          right: ['pine', 'fogBeacon', 'tallCedar', 'waterTank', 'lamp', 'billboard']
        },
        accent: '#ff8c42',
        lampStyle: 'fog'
      }
    ],
    landmarkPlacements: [
      {
        id: 'murree',
        name: 'Murree GPO & Church Hall',
        frac: 0.50,
        side: -1,
        lateralOffset: 17.5,
        yawOffset: Math.PI / 2,
        scale: 1.0
      },
      {
        id: 'ridge',
        name: 'Misty Pine Valley Ridge',
        frac: 0.72,
        side: 1,
        lateralOffset: 34.0,
        yawOffset: -Math.PI / 2,
        scale: 1.0
      },
      {
        id: 'chairlift',
        name: 'Pindi Point Chairlift',
        frac: 0.89,
        side: 1,
        lateralOffset: 15.5,
        yawOffset: 0,
        scale: 1.0
      }
    ],
    buildProp: buildProp,
    buildBackdrop: buildBackdrop,
    buildLamp: buildLamp,
    buildLandmark: buildLandmark
  };

  if (typeof window !== 'undefined') {
    window.NFSTracks = window.NFSTracks || {};
    window.NFSTracks.murree = murreeModule;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = murreeModule;
  }
})();
