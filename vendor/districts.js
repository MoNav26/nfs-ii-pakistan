// Road-aligned scenery & realistically scaled Pakistani architecture.
// A fixed set of InstancedMesh draw calls serves the entire visible corridor
// with zero per-frame allocations and zero external assets.
(() => {
  'use strict';

  const scenes = new WeakMap();

  const profiles = {
    karachi:   ['SEA VIEW',     'CLIFTON',    'SADDAR',      0xd4c2a1, 0x3b6e64, 0xd86b33],
    lahore:    ['MALL ROAD',    'ANARKALI',   'WALLED CITY', 0xa6543c, 0x6f2634, 0xdf9b36],
    islamabad: ['BLUE AREA',    'FAISAL AVE', 'MARGALLA',    0xd6d4ca, 0x2c4b5c, 0x3d998b],
    peshawar:  ['QISSA KHWANI', 'G.T. ROAD',  'KHYBER',      0xc18a58, 0x38281d, 0xbe4a2a],
    quetta:    ['JINNAH ROAD',  'HANNA LAKE', 'BOLAN',       0xb58a62, 0x6a4b38, 0xd5a44e],
    murree:    ['EXPRESSWAY',   'MALL ROAD',  'GALIYAT',     0xc4b59e, 0x274f3f, 0x8d3228]
  };

  const SHOPS = [
    ['CHAI KHANA',   'چائے خانہ   •   TEA & PARATHA', '#9a2f26'],
    ['AUTO WORKS',   'TYRES   •   OIL   •   SERVICE', '#1b4772'],
    ['NOOR BAKERY',  'نان   •   FRESH NAAN & RUSK',   '#165c4f'],
    ['SHAHI TIKKA',  'تکہ   •   BBQ & KARAHI',        '#7e2531'],
    ['SADDAR BOOKS', 'BOOKS   •   STATIONERY',        '#2c435a'],
    ['MEDICAL HALL', 'دوا خانہ   •   PHARMACY',       '#1f5b43']
  ];

  // Shared subtle architectural colour palettes (avoid garish/neon walls)
  const KARACHI_COAST_WALLS  = [0xe2d8c5, 0xd8cbb2, 0xcfc4ad, 0xe6dfd0];
  const KARACHI_SADDAR_WALLS = [0xcfb78d, 0xc5a87c, 0xd8c39b, 0xbfa178];
  const LAHORE_BRICK_WALLS   = [0xa24b36, 0x93402e, 0xb05840, 0x8b3a2b];
  const LAHORE_PLAZA_WALLS   = [0xcbb08e, 0xbda181, 0xd3bc9c, 0xb88664];
  const ISB_MODERN_WALLS     = [0xe0ded5, 0xd4d2c7, 0xe6e4dc, 0xc4c7c4];
  const PESHAWAR_WALLS       = [0xc08a59, 0xb1784b, 0xc99667, 0xa26640];
  const QUETTA_WALLS         = [0xb78e66, 0xa97f57, 0xc49c74, 0x9d7450];
  const MURREE_WALLS         = [0xccc0aa, 0xbdaea0, 0xd6cab6, 0xb3a189];
  const MURREE_ROOFS         = [0x215442, 0x1b4636, 0x8b3228, 0x762921];
  const ANARKALI_AWNINGS     = [0xb0322b, 0xd89328, 0x1f6950, 0x245a6e, 0x8f3348];
  const PESHAWAR_AWNINGS     = [0xa63928, 0x254f5e, 0xc88d2c, 0x3b6347];
  const GLASS_DAY            = [0x2c4857, 0x355362, 0x243d4a, 0x3e5e6d];
  const WINDOW_WARM          = [0xffbc68, 0xffd38e, 0xffad52, 0xcbe4f5];
  const TANK_COLORS          = [0x245c8a, 0x2d343a, 0xd8d3c5, 0x3b6c5a];
  const AC_COLOR             = 0xd6d4ce;
  const TRIM_DARK_WOOD       = 0x4b2f20;
  const TRIM_CEDAR           = 0x3e2d22;
  const STONE_PLINTH_LIGHT   = 0x8f8779;
  const STONE_PLINTH_DARK    = 0x676058;
  const SHUTTER_STEEL        = 0x5c646a;
  const SOLAR_PANEL          = 0x1a2d4c;
  const SOLAR_FRAME          = 0xb8bec4;
  const CREAM_TRIM           = 0xebe0c6;

  // Pseudo-random deterministic integer hash in [0, 1008]
  function hashSeed(n, side, salt) {
    return (Math.imul(n + 49 + side * 31 + salt * 13, 1597334677) >>> 0) % 1009;
  }

  function buildGrainTexture(T) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#f5f5f5';
    c.fillRect(0, 0, 128, 128);
    // Subtle plaster / masonry grain so flat surfaces catch sunlight naturally.
    for (let y = 0; y < 128; y += 2) {
      const course = (y % 16 === 0) ? 232 : 244;
      for (let x = 0; x < 128; x += 2) {
        const h = (Math.imul(x * 73 + y * 151, 2654435761) >>> 24) & 15;
        const v = course - 4 + (h >> 1);
        c.fillStyle = 'rgb(' + v + ',' + v + ',' + (v - 1) + ')';
        c.fillRect(x, y, 2, 2);
      }
    }
    const tex = new T.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function makeGableGeo(T) {
    // Unit triangular prism: X in [-0.5, 0.5] (depth), Y in [0, 1] (height), Z in [-0.5, 0.5] (length)
    const g = new T.BufferGeometry();
    const v = [
      // -X slope
      -0.5, 0,  0.5,   0, 1,  0.5,   0, 1, -0.5,
      -0.5, 0,  0.5,   0, 1, -0.5,  -0.5, 0, -0.5,
      // +X slope
       0,   1,  0.5,  0.5, 0,  0.5,  0.5, 0, -0.5,
       0,   1,  0.5,  0.5, 0, -0.5,   0,  1, -0.5,
      // +Z gable end
      -0.5, 0,  0.5,  0.5, 0,  0.5,   0,  1,  0.5,
      // -Z gable end
       0.5, 0, -0.5, -0.5, 0, -0.5,   0,  1, -0.5,
      // Bottom
      -0.5, 0, -0.5,  0.5, 0, -0.5,  0.5, 0,  0.5,
      -0.5, 0, -0.5,  0.5, 0,  0.5, -0.5, 0,  0.5
    ];
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    const uvs = [];
    for (let i = 0; i < v.length; i += 3) uvs.push(v[i] + 0.5, v[i + 1]);
    g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    g.computeVertexNormals();
    return g;
  }

  function makeArchGeo(T) {
    // Unit 3D masonry arch spandrel: X in [-0.5, 0.5] (thickness), Y in [-0.5, 0.5], Z in [-0.5, 0.5] (bay span)
    const s = new T.Shape();
    s.moveTo(-0.5, -0.5);
    s.lineTo(-0.5,  0.5);
    s.lineTo( 0.5,  0.5);
    s.lineTo( 0.5, -0.5);
    s.lineTo( 0.45, -0.5);
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = t * Math.PI;
      // Graceful semi-circular / gently pointed Indo-Saracenic arch profile
      const px = Math.cos(a) * 0.45;
      const py = -0.5 + Math.sin(a) * 0.78 + Math.pow(Math.sin(a), 3) * 0.08;
      s.lineTo(px, py);
    }
    s.lineTo(-0.5, -0.5);
    const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 8 });
    g.translate(0, 0, -0.5);
    g.rotateY(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }

  function makeDomeGeo(T) {
    // Subtle bulbous Indo-Saracenic cupola / chhatri dome: base Y=0, tip Y=1, max width ~1.0
    const pts = [
      new T.Vector2(0.44, 0.00),
      new T.Vector2(0.50, 0.14),
      new T.Vector2(0.49, 0.30),
      new T.Vector2(0.43, 0.48),
      new T.Vector2(0.32, 0.65),
      new T.Vector2(0.18, 0.80),
      new T.Vector2(0.06, 0.90),
      new T.Vector2(0.03, 0.98),
      new T.Vector2(0.00, 1.00)
    ];
    const g = new T.LatheGeometry(pts, 12);
    g.computeVertexNormals();
    return g;
  }

  function makeDishGeo(T) {
    // Shallow parabolic rooftop satellite dish facing +Y
    const pts = [
      new T.Vector2(0.00, 0.00),
      new T.Vector2(0.16, 0.03),
      new T.Vector2(0.32, 0.10),
      new T.Vector2(0.46, 0.21),
      new T.Vector2(0.50, 0.26)
    ];
    const g = new T.LatheGeometry(pts, 10);
    g.computeVertexNormals();
    return g;
  }

  function build(T, scene) {
    const pools = {}, dummy = new T.Object3D(), tint = new T.Color();
    const grainTex = buildGrainTexture(T);
    const wallMat = new T.MeshLambertMaterial({ map: grainTex });
    const trimMat = new T.MeshLambertMaterial();

    function batch(key, geometry, count, material = trimMat) {
      const m = new T.InstancedMesh(geometry, material, count);
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.receiveShadow = true;
      m.count = 0;
      scene.add(m);
      pools[key] = m;
    }

    batch('box',   new T.BoxGeometry(), 8000, wallMat);
    batch('light', new T.BoxGeometry(), 840,  new T.MeshBasicMaterial());
    batch('gable', makeGableGeo(T), 120, wallMat);
    batch('arch',  makeArchGeo(T),  180, wallMat);
    batch('dome',  makeDomeGeo(T),  120, wallMat);
    batch('cyl',   new T.CylinderGeometry(0.5, 0.5, 1, 10), 300, trimMat);
    batch('dish',  makeDishGeo(T),  72,  new T.MeshLambertMaterial({ side: T.DoubleSide }));
    batch('crown', new T.DodecahedronGeometry(1), 680, trimMat);

    // Uneven whorls of pine boughs with drooping tips.
    const pine = new T.BufferGeometry(), needles = [];
    for (let i = 0; i < 21; i++) {
      const a = i * 2 * Math.PI / 21, r = 0.78 + 0.22 * Math.cos(i * 7);
      const tip = [r * Math.cos(a), -0.39 - 0.11 * Math.sin(i * 4), r * Math.sin(a)];
      for (const side of [-1, 1]) {
        const edge = [0.59 * Math.cos(a + side * 0.22), -0.16, 0.59 * Math.sin(a + side * 0.22)];
        needles.push(0, 0.5, 0, ...edge, ...tip, 0, -0.14, 0, ...tip, ...edge);
      }
    }
    pine.setAttribute('position', new T.Float32BufferAttribute(needles, 3));
    pine.computeVertexNormals();
    batch('pine', pine, 520, new T.MeshLambertMaterial({ side: T.DoubleSide, flatShading: true }));
    batch('trunk', new T.CylinderGeometry(0.7, 1, 1, 7), 180, trimMat);

    const leaf = new T.BufferGeometry(), verts = [], faces = [];
    for (let j = 0; j <= 8; j++) {
      const t = j / 8, w = Math.sin(t * Math.PI) * (0.32 + 0.05 * (j % 2));
      for (let k = -1; k <= 1; k++) verts.push(t * 3.9, 4.8 * t - 5.8 * t * t - Math.abs(k) * w * 0.7, k * w);
      if (j) for (let a = 3 * j - 3; a < 3 * j - 1; a++) faces.push(a, a + 1, a + 3, a + 3, a + 1, a + 4);
    }
    leaf.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    leaf.setIndex(faces);
    leaf.computeVertexNormals();
    batch('leaf', leaf, 680, new T.MeshLambertMaterial({ side: T.DoubleSide }));

    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const c = cv.getContext('2d'), g = c.createRadialGradient(128, 128, 8, 128, 128, 126);
    g.addColorStop(0, 'rgba(9,7,18,.90)');
    g.addColorStop(0.52, 'rgba(9,7,18,.52)');
    g.addColorStop(1, 'rgba(9,7,18,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    batch('shade', new T.PlaneGeometry().rotateX(-Math.PI / 2), 240, new T.MeshBasicMaterial({
      map: new T.CanvasTexture(cv), transparent: true, depthWrite: false
    }));

    function put(key, x, y, z, w, h, d, color, yaw = 0, roll = 0, pitch = 0, shear = 0, lift = 0) {
      const m = pools[key];
      if (!m) return;
      const i = m.count;
      if (i >= m.instanceMatrix.count) return;
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(pitch, yaw, roll, 'YXZ');
      dummy.updateMatrix();
      if (shear || lift) {
        dummy.matrix.elements[8] = shear * d;
        dummy.matrix.elements[9] = lift * d;
      }
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, tint.set(color));
      m.count++;
    }

    function face(key, title, subtitle, bg) {
      if (pools[key]) return;
      const scv = document.createElement('canvas');
      scv.width = 1024;
      scv.height = 256;
      const ctx = scv.getContext('2d');
      const sg = ctx.createLinearGradient(0, 0, 0, 256);
      sg.addColorStop(0, bg);
      sg.addColorStop(1, '#0c1218');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, 1024, 256);
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      for (let yy = 0; yy < 256; yy += 8) ctx.fillRect(0, yy, 1024, 2);
      ctx.strokeStyle = '#fff1c8';
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, 1004, 236);
      ctx.strokeStyle = 'rgba(255,241,200,0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(22, 22, 980, 212);
      ctx.fillStyle = '#9aa4b2';
      for (const [rx, ry] of [[34, 34], [990, 34], [34, 222], [990, 222]]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.font = 'bold 112px Arial';
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillText(title, 516, 138, 940);
      ctx.fillStyle = '#fff9dd';
      ctx.fillText(title, 512, 134, 940);
      ctx.font = 'bold 48px Arial';
      ctx.fillStyle = 'rgba(0,0,0,0.40)';
      ctx.fillText(subtitle, 515, 208, 920);
      ctx.fillStyle = '#f6e6b4';
      ctx.fillText(subtitle, 512, 205, 920);
      const map = new T.CanvasTexture(scv);
      map.encoding = T.sRGBEncoding;
      map.anisotropy = 8;
      batch(key, new T.PlaneGeometry(), 24, new T.MeshBasicMaterial({ map }));
    }

    // Pre-build reusable shop sign textures once.
    for (let i = 0; i < SHOPS.length; i++) face('shop' + i, SHOPS[i][0], SHOPS[i][1], SHOPS[i][2]);

    const seenCities = Object.create(null);
    return { pools, put, face, seenCities };
  }

  // Reusable local-to-world placement state (zero per-frame allocations)
  const B = { cx: 0, y: 0, cz: 0, side: 1, yaw: 0, cosY: 1, sinY: 0, front: 18, night: 0, far: false, low: false, seed: 0 };

  function part(put, key, back, ly, along, wDepth, h, wAlong, col, roll = 0, pitch = 0, extraYaw = 0) {
    const dist = B.front + back;
    const wx = B.cx + B.side * dist * B.cosY + along * B.sinY;
    const wz = B.cz - B.side * dist * B.sinY + along * B.cosY;
    put(key, wx, B.y + ly, wz, wDepth, h, wAlong, col, B.yaw + extraYaw, roll, pitch);
  }

  function bBox(put, back, ly, along, wDepth, h, wAlong, col, roll = 0, pitch = 0) {
    part(put, 'box', back, ly, along, wDepth, h, wAlong, col, roll, pitch);
  }

  function bLight(put, back, ly, along, wDepth, h, wAlong, col, roll = 0) {
    part(put, 'light', back, ly, along, wDepth, h, wAlong, col, roll);
  }

  function bSign(put, shopIdx, back, ly, along, wAlong, hAlong) {
    const col = B.night > 0.2 ? 0xfff4d6 : 0xffffff;
    part(put, 'shop' + shopIdx, back, ly, along, wAlong, hAlong, 1, col, 0, 0, -B.side * Math.PI / 2);
  }

  // Window with recessed glazing, warm interior dusk/night glow, sill, lintel & mullions.
  function drawWindow(put, back, cy, along, w, h, frameCol, sillCol, litHash, glassCol) {
    const thresh = B.night < 0.16 ? 10 : Math.min(8, Math.floor((B.night - 0.12) * 10));
    const lit = B.night > 0.16 && (litHash % 9) < thresh;
    if (lit) {
      bLight(put, back + 0.08, cy, along, 0.12, h, w, WINDOW_WARM[litHash & 3]);
    } else {
      bBox(put, back + 0.08, cy, along, 0.12, h, w, B.night > 0.35 ? 0x161f29 : glassCol);
    }
    if (!B.low) {
      // Top lintel & projecting bottom stone sill
      bBox(put, back - 0.06, cy + h * 0.5 + 0.07, along, 0.20, 0.13, w + 0.22, sillCol);
      bBox(put, back - 0.09, cy - h * 0.5 - 0.06, along, 0.26, 0.11, w + 0.24, sillCol);
      // Outer side jambs + centre cross mullions
      bBox(put, back - 0.01, cy, along - w * 0.5, 0.10, h + 0.04, 0.07, frameCol);
      bBox(put, back - 0.01, cy, along + w * 0.5, 0.10, h + 0.04, 0.07, frameCol);
      bBox(put, back - 0.01, cy, along, 0.09, h, 0.055, frameCol);
      bBox(put, back - 0.01, cy + h * 0.08, along, 0.09, 0.055, w, frameCol);
    }
  }

  // Rooftop details: Pakistani plastic water tank on masonry plinth, satellite dish, solar panels, AC unit.
  function drawRoofTank(put, back, roofY, along, col) {
    bBox(put, back, roofY + 0.32, along, 1.35, 0.64, 1.35, STONE_PLINTH_LIGHT);
    part(put, 'cyl', back, roofY + 1.24, along, 1.22, 1.20, 1.22, col);
    part(put, 'cyl', back, roofY + 1.88, along, 0.44, 0.12, 0.44, 0x2b3136);
  }

  function drawDish(put, back, roofY, along) {
    part(put, 'cyl', back, roofY + 0.40, along, 0.09, 0.80, 0.09, 0x454c52);
    part(put, 'dish', back - 0.04, roofY + 0.80, along, 0.96, 0.80, 0.96, 0xdeddd8, B.side * 0.68, 0.25);
  }

  function drawSolarArray(put, back, roofY, along, count) {
    for (let i = 0; i < count; i++) {
      const z = along + (i - (count - 1) * 0.5) * 1.48;
      bBox(put, back, roofY + 0.26, z, 0.10, 0.52, 1.05, 0x525860);
      bBox(put, back - 0.08, roofY + 0.56, z, 1.55, 0.06, 1.28, SOLAR_FRAME, B.side * 0.36);
      bBox(put, back - 0.08, roofY + 0.59, z, 1.44, 0.05, 1.16, SOLAR_PANEL, B.side * 0.36);
    }
  }

  function drawACUnit(put, back, cy, along) {
    bBox(put, back, cy, along, 0.38, 0.54, 0.82, AC_COLOR);
    part(put, 'cyl', back - 0.19, cy, along - 0.13, 0.34, 0.06, 0.34, 0x3b4248, Math.PI / 2);
  }

  function drawGroundShopfront(put, width, gfH, pierCol, awningColA, awningColB, accentGlow, hasSign, shopIdx) {
    // Deep recessed shadowed shop interior
    bBox(put, 0.38, gfH * 0.48, 0, 0.55, gfH - 0.15, width - 1.1, 0x1e242a);
    // Steel rolling shutter headers / shop bays
    const bays = width >= 11.5 ? 3 : 2;
    const bayW = (width - 1.0) / bays;
    for (let i = 0; i <= bays; i++) {
      const pz = -width * 0.5 + 0.5 + i * bayW;
      bBox(put, 0.06, gfH * 0.5, pz, 0.62, gfH, 0.54, pierCol);
    }
    for (let i = 0; i < bays; i++) {
      const cz = -width * 0.5 + 0.5 + (i + 0.5) * bayW;
      const shutterDown = ((B.seed + i * 3) % 5) === 0;
      if (shutterDown) {
        bBox(put, 0.22, gfH * 0.42, cz, 0.14, gfH * 0.82, bayW - 0.62, SHUTTER_STEEL);
        bBox(put, 0.18, gfH * 0.62, cz, 0.16, 0.07, bayW - 0.62, 0x41484d);
        bBox(put, 0.18, gfH * 0.35, cz, 0.16, 0.07, bayW - 0.62, 0x41484d);
      } else {
        // Lit shop interior window strip at dusk/night
        if (B.night > 0.16) {
          bLight(put, 0.28, gfH * 0.46, cz, 0.08, gfH * 0.60, bayW - 0.82, WINDOW_WARM[(B.seed + i) & 1]);
        } else {
          bBox(put, 0.28, gfH * 0.46, cz, 0.08, gfH * 0.60, bayW - 0.82, 0x26353f);
        }
        // Shop door divider mullion
        bBox(put, 0.22, gfH * 0.46, cz, 0.10, gfH * 0.64, 0.08, 0x3b352f);
      }
      // Projecting fascia light tube under awning eave
      if (B.night > 0.18 && accentGlow) {
        bLight(put, -0.58, gfH - 0.92, cz, 0.12, 0.07, bayW * 0.64, 0xffdf9a);
      }
    }
    // Striped angled fabric awning
    const slats = Math.floor(width / 1.15);
    const sw = width / slats;
    for (let i = 0; i < slats; i++) {
      const sz = -width * 0.5 + (i + 0.5) * sw;
      bBox(put, -0.82, gfH - 0.72, sz, 1.58, 0.12, sw + 0.02, i % 2 ? awningColB : awningColA, B.side * 0.24);
    }
    // Signboard fascia band & bilingual shop sign
    bBox(put, -0.26, gfH + 0.12, 0, 0.48, 0.84, width - 0.2, 0x232930);
    if (hasSign) {
      bSign(put, shopIdx, -0.53, gfH + 0.16, 0, Math.min(6.8, width * 0.60), 1.65);
    }
  }

  // ---- City-specific building generators ----

  function buildKarachi(put, isCoastal) {
    const seed = B.seed;
    const width = isCoastal ? 11.4 + (seed % 3) * 0.6 : 12.6 + (seed % 2) * 0.8;
    const depth = isCoastal ? 8.8 : 8.2;
    const floors = isCoastal ? 2 + (seed % 3) : 2 + (seed % 2);
    const gfH = 4.0, flH = 3.2;
    const totalH = gfH + floors * flH;
    const wall = isCoastal ? KARACHI_COAST_WALLS[seed & 3] : KARACHI_SADDAR_WALLS[seed & 3];
    const trim = isCoastal ? 0xf2ebdc : 0xdfd0b2;
    const rail = isCoastal ? 0x3b6e64 : 0x4b4238;

    // Grounded foundation plinth extending below outer terrain grade
    bBox(put, depth * 0.5, -0.35, 0, depth + 0.4, 1.25, width + 0.3, STONE_PLINTH_LIGHT);
    // Main structural mass
    bBox(put, depth * 0.5, totalH * 0.5, 0, depth, totalH, width, wall);
    // Cornice & parapet roofline
    bBox(put, -0.22, totalH + 0.18, 0, 0.78, 0.36, width + 0.45, trim);
    bBox(put, 0.18, totalH + 0.66, 0, 0.38, 0.78, width + 0.08, wall);
    bBox(put, 0.18, totalH + 1.09, 0, 0.46, 0.14, width + 0.22, trim);

    if (B.far) {
      // Preserve clean coastal balcony bands or Saddar stone horizontal cornice
      for (let f = 0; f < floors; f++) {
        bBox(put, -0.35, gfH + f * flH + 0.32, 0, 0.75, 0.28, width * 0.92, trim);
      }
      return;
    }

    if (isCoastal) {
      // Clifton coastal apartments: recessed/curved-feel balconies, sea-breeze terrace, low coastal wall
      bBox(put, -3.9, 0.48, -width * 0.22, 0.38, 1.05, width * 0.50, 0xded4bf);
      bBox(put, -3.9, 0.48,  width * 0.28, 0.38, 1.05, width * 0.40, 0xded4bf);
      bBox(put, -3.9, 0.62,  width * 0.06, 0.52, 1.38, 0.52, trim);
      bBox(put, -3.9, 0.62, -width * 0.48, 0.52, 1.38, 0.52, trim);
      bBox(put, -3.9, 1.06, -width * 0.22, 0.46, 0.14, width * 0.52, trim);

      // Ground lobby & modest commercial arcade
      bBox(put, 0.34, gfH * 0.48, 0, 0.55, gfH - 0.1, width - 0.9, 0x202830);
      for (let i = -2; i <= 2; i++) {
        bBox(put, 0.04, gfH * 0.5, i * (width * 0.22), 0.52, gfH, 0.52, trim);
      }
      if (B.night > 0.16) bLight(put, 0.28, 2.0, 0, 0.08, 2.5, width * 0.36, 0xffd089);

      // Upper recessed balconies + AC units + vertical sea-breeze fins
      for (let f = 0; f < floors; f++) {
        const fy = gfH + f * flH;
        // Slab floor extending out
        bBox(put, -0.78, fy + 0.14, 0, 1.65, 0.24, width - 0.4, trim);
        // Divided balcony parapet walls with thin steel railing top
        for (let b = -1; b <= 1; b++) {
          const bz = b * (width * 0.31);
          const bw = width * 0.27;
          // Recessed sliding balcony glass door
          drawWindow(put, 0.06, fy + 1.48, bz, bw * 0.72, 2.18, 0x3b4952, trim, seed + f * 7 + b * 3, GLASS_DAY[(seed + b) & 3]);
          // Balcony low stucco parapet + top rail
          bBox(put, -1.42, fy + 0.62, bz, 0.20, 0.76, bw, trim);
          bBox(put, -1.42, fy + 1.18, bz, 0.08, 0.08, bw + 0.06, rail);
          // Side privacy divider fin
          bBox(put, -0.72, fy + 1.56, bz - bw * 0.52, 1.46, 2.86, 0.20, wall);
          if (!B.low && (seed + f + b) % 2 === 0) {
            drawACUnit(put, -0.18, fy + 2.38, bz + bw * 0.40);
          }
        }
      }
      // Sea-breeze rooftop pergola slats
      bBox(put, 2.4, totalH + 1.68, 0, 0.20, 2.1, 0.20, trim);
      bBox(put, 2.4, totalH + 1.68, -2.6, 0.20, 2.1, 0.20, trim);
      bBox(put, 2.4, totalH + 1.68,  2.6, 0.20, 2.1, 0.20, trim);
      for (let s = -2; s <= 2; s++) {
        bBox(put, 2.4, totalH + 2.74, s * 1.28, 3.2, 0.14, 0.20, TRIM_CEDAR);
      }
      drawRoofTank(put, 5.2, totalH + 0.3, -2.2, TANK_COLORS[seed & 1]);
      if (!B.low) drawDish(put, 4.8, totalH + 0.3, 2.8);
    } else {
      // Saddar colonial stone arcade + upper veranda + commercial shops
      const bays = 4;
      const bayW = (width - 0.8) / bays;
      // Dark arcade interior recess
      bBox(put, 0.9, gfH * 0.48, 0, 1.4, gfH - 0.1, width - 0.6, 0x1b2026);
      for (let i = 0; i <= bays; i++) {
        const pz = -width * 0.5 + 0.4 + i * bayW;
        // Round colonial column on square stone pedestal
        bBox(put, -0.45, 0.55, pz, 0.66, 1.15, 0.66, trim);
        part(put, 'cyl', -0.45, 2.18, pz, 0.46, 2.30, 0.46, trim);
      }
      for (let i = 0; i < bays; i++) {
        const cz = -width * 0.5 + 0.4 + (i + 0.5) * bayW;
        part(put, 'arch', -0.45, gfH - 0.68, cz, 0.52, 1.44, bayW, wall);
        if (B.night > 0.16 && (seed + i) % 3 !== 0) {
          bLight(put, 0.65, 1.9, cz, 0.10, 2.2, bayW * 0.62, WINDOW_WARM[(seed + i) & 1]);
        }
      }
      // Stone arcade fascia & shop sign
      bBox(put, -0.68, gfH + 0.18, 0, 0.72, 0.48, width + 0.3, trim);
      if (seed % 3 !== 2) {
        bSign(put, seed % SHOPS.length, -1.06, gfH + 0.18, 0, 6.2, 1.50);
      }
      // Upper colonial tall arched/mullioned windows with hoods
      for (let f = 0; f < floors; f++) {
        const fy = gfH + f * flH;
        bBox(put, -0.26, fy + 0.18, 0, 0.55, 0.24, width + 0.18, trim);
        for (let i = 0; i < bays; i++) {
          const cz = -width * 0.5 + 0.4 + (i + 0.5) * bayW;
          drawWindow(put, 0.02, fy + 1.66, cz, 1.55, 2.15, CREAM_TRIM, trim, seed + f * 5 + i * 2, GLASS_DAY[(seed + i) & 3]);
          if (!B.low && (seed + f + i) % 4 === 1) {
            drawACUnit(put, -0.14, fy + 1.05, cz + 1.05);
          }
        }
      }
      drawRoofTank(put, 4.4, totalH + 0.3, 2.6, TANK_COLORS[seed % 3]);
      if (!B.low) drawDish(put, 3.8, totalH + 0.3, -2.9);
    }
  }

  function buildLahore(put, isModern) {
    const seed = B.seed;
    const width = isModern ? 11.8 : 12.8 + (seed % 2) * 0.8;
    const depth = 8.4;
    const floors = isModern ? 2 + (seed % 2) : 2 + (seed % 2);
    const gfH = 4.0, flH = 3.2;
    const totalH = gfH + floors * flH;
    const wall = isModern ? LAHORE_PLAZA_WALLS[seed & 3] : LAHORE_BRICK_WALLS[seed & 3];
    const trim = CREAM_TRIM;

    bBox(put, depth * 0.5, -0.35, 0, depth + 0.4, 1.25, width + 0.3, STONE_PLINTH_DARK);
    bBox(put, depth * 0.5, totalH * 0.5, 0, depth, totalH, width, wall);
    // Carved projecting cornice & parapet
    bBox(put, -0.34, totalH + 0.16, 0, 0.96, 0.36, width + 0.55, trim);
    bBox(put, 0.16, totalH + 0.68, 0, 0.38, 0.80, width + 0.12, wall);
    bBox(put, 0.16, totalH + 1.12, 0, 0.48, 0.15, width + 0.25, trim);
    // Detail both side end-walls (±Z) so approaching players see recessed windows & trim, never blank red slabs
    for (const endS of [-1, 1]) {
      const ez = endS * (width * 0.5 + 0.04);
      for (let f = 0; f < floors; f++) {
        const fy = gfH + f * flH;
        bBox(put, depth * 0.5, fy + 0.12, ez, depth + 0.12, 0.18, 0.18, trim);
        for (const wx of [depth * 0.28, depth * 0.72]) {
          bBox(put, wx, fy + 1.55, ez, 1.35, 1.85, 0.16, trim);
          bBox(put, wx, fy + 1.55, ez + endS * 0.04, 1.05, 1.55, 0.14, 0x222c3a);
        }
      }
      bBox(put, depth * 0.5, gfH * 0.45, ez, 2.2, gfH * 0.68, 0.16, trim);
      bBox(put, depth * 0.5, gfH * 0.45, ez + endS * 0.04, 1.8, gfH * 0.56, 0.14, 0x241d19);
    }

    // Indo-Saracenic corner cupolas / domes visible even at far distance!
    if (!isModern) {
      for (const s of [-1, 1]) {
        const cz = s * (width * 0.5 - 0.72);
        bBox(put, 0.68, totalH + 1.38, cz, 1.48, 0.48, 1.48, trim);
        part(put, 'cyl', 0.68, totalH + 2.02, cz, 1.18, 0.88, 1.18, wall);
        part(put, 'dome', 0.68, totalH + 2.42, cz, 1.36, 1.35, 1.36, seed % 2 ? trim : 0xdcb985);
      }
    }
    if (B.far) return;

    if (isModern) {
      // Gulberg commercial plaza: double-height shops + horizontal sunbreakers
      drawGroundShopfront(put, width, gfH, trim, 0x204e68, 0xd8cdb8, true, seed % 2 === 0, seed % SHOPS.length);
      for (let f = 0; f < floors; f++) {
        const fy = gfH + f * flH;
        bBox(put, -0.58, fy + 0.16, 0, 1.24, 0.24, width + 0.12, trim);
        for (let b = -2; b <= 2; b++) {
          drawWindow(put, 0.04, fy + 1.66, b * 2.15, 1.62, 2.05, 0x3b4148, trim, seed + f * 6 + b, GLASS_DAY[(seed + b) & 3]);
        }
        // Horizontal louver sunshade
        bBox(put, -0.46, fy + 2.86, 0, 0.82, 0.12, width + 0.05, 0x4b423a);
      }
      drawRoofTank(put, 4.5, totalH + 0.3, -2.0, TANK_COLORS[seed & 1]);
      if (!B.low) drawSolarArray(put, 4.4, totalH + 0.3, 1.8, 2);
      return;
    }

    // Indo-Saracenic Anarkali / Food Street: red-brick arches + vibrant awnings + illuminated wooden jharokas
    const bays = 3;
    const bayW = (width - 0.8) / bays;
    // Recessed ground shop bays with brick arch spandrels
    bBox(put, 0.56, gfH * 0.48, 0, 0.8, gfH - 0.1, width - 0.8, 0x1e1a18);
    for (let i = 0; i <= bays; i++) {
      const pz = -width * 0.5 + 0.4 + i * bayW;
      bBox(put, -0.05, gfH * 0.5, pz, 0.68, gfH, 0.56, wall);
    }
    for (let i = 0; i < bays; i++) {
      const cz = -width * 0.5 + 0.4 + (i + 0.5) * bayW;
      part(put, 'arch', -0.06, gfH - 0.72, cz, 0.62, 1.54, bayW, wall);
      if (B.night > 0.16) {
        bLight(put, 0.36, 1.8, cz, 0.08, 2.3, bayW * 0.64, WINDOW_WARM[(seed + i) & 1]);
      }
    }
    // Vibrant Anarkali striped awnings set below the brick arch apex
    const awA = ANARKALI_AWNINGS[seed % ANARKALI_AWNINGS.length];
    const awB = 0xefdcb5;
    const slats = 10, sw = width / slats;
    for (let i = 0; i < slats; i++) {
      bBox(put, -0.96, gfH - 1.18, -width * 0.5 + (i + 0.5) * sw, 1.62, 0.12, sw + 0.02, i % 2 ? awB : awA, B.side * 0.25);
    }
    if (seed % 2 === 0) {
      bSign(put, (seed + 3) % SHOPS.length, -0.58, gfH + 0.36, 0, 6.4, 1.55);
    }

    // Upper floor: carved wooden projecting jharokas flanked by arched windows
    for (let f = 0; f < floors; f++) {
      const fy = gfH + f * flH;
      bBox(put, -0.22, fy + 0.14, 0, 0.52, 0.24, width + 0.14, trim);
      for (let i = 0; i < bays; i++) {
        const cz = -width * 0.5 + 0.4 + (i + 0.5) * bayW;
        if ((f === 0 && i === 1) || (floors >= 2 && f === 1 && i !== 1)) {
          // Projecting Food Street wooden jharoka balcony
          bBox(put, -0.66, fy + 0.38, cz, 1.38, 0.28, 2.35, TRIM_DARK_WOOD);
          if (!B.low) {
            for (let c = -1; c <= 1; c++) {
              bBox(put, -0.45, fy + 0.14, cz + c * 0.84, 0.85, 0.24, 0.22, TRIM_DARK_WOOD, -B.side * 0.25);
            }
          }
          // Jharoka carved lattice lower panel & glowing mullioned upper panes
          bBox(put, -0.68, fy + 0.82, cz, 1.24, 0.62, 2.22, TRIM_DARK_WOOD);
          drawWindow(put, -1.24, fy + 1.66, cz, 1.92, 1.18, TRIM_DARK_WOOD, TRIM_DARK_WOOD, seed + f * 5 + i, 0x2c2019);
          // Side windows on projecting bay
          bBox(put, -0.66, fy + 1.66, cz - 1.08, 1.26, 1.18, 0.10, B.night > 0.18 ? 0xffc068 : 0x2c2019);
          bBox(put, -0.66, fy + 1.66, cz + 1.08, 1.26, 1.18, 0.10, B.night > 0.18 ? 0xffc068 : 0x2c2019);
          // Sloped carved chhajja eave above jharoka
          bBox(put, -0.82, fy + 2.48, cz, 1.66, 0.14, 2.66, trim, B.side * 0.24);
          if (B.night > 0.16) {
            bLight(put, -1.36, fy + 2.30, cz, 0.12, 0.16, 0.12, 0xffd27a);
          }
        } else {
          drawWindow(put, 0.02, fy + 1.64, cz, 1.48, 1.98, CREAM_TRIM, trim, seed + f * 3 + i, GLASS_DAY[(seed + i) & 3]);
        }
      }
    }
    drawRoofTank(put, 4.9, totalH + 0.3, 2.0, TANK_COLORS[seed & 1]);
  }

  function buildIslamabad(put) {
    const seed = B.seed;
    const width = 10.6 + (seed % 3) * 0.8;
    const depth = 9.0;
    const floors = 3 + (seed % 3);
    const gfH = 4.2, flH = 3.2;
    const totalH = gfH + floors * flH;
    const wall = ISB_MODERN_WALLS[seed & 3];
    const frame = 0x2f3b44;
    const glass = GLASS_DAY[seed & 3];

    // Wide manicured green setback lawn + low crisp white boundary wall
    bBox(put, -3.2, -0.02, 0, 6.2, 0.18, width + 3.2, 0x3b6738);
    if (!B.far) {
      bBox(put, -5.8, 0.48, -width * 0.25, 0.30, 1.05, width * 0.46, 0xefede4);
      bBox(put, -5.8, 0.48,  width * 0.25, 0.30, 1.05, width * 0.46, 0xefede4);
      bBox(put, -5.8, 1.05, -width * 0.25, 0.38, 0.12, width * 0.48, 0x9aa09e);
      bBox(put, -5.8, 1.05,  width * 0.25, 0.38, 0.12, width * 0.48, 0x9aa09e);
      // Gate piers
      bBox(put, -5.8, 0.68, -1.1, 0.48, 1.48, 0.48, 0xefede4);
      bBox(put, -5.8, 0.68,  1.1, 0.48, 1.48, 0.48, 0xefede4);
      // Neatly trimmed hedge just inside the white wall
      bBox(put, -4.9, 0.42, -width * 0.26, 0.72, 0.68, width * 0.36, 0x2e5932);
      bBox(put, -4.9, 0.42,  width * 0.26, 0.72, 0.68, width * 0.36, 0x2e5932);
    }

    // Foundation plinth + clean marble/concrete block
    bBox(put, depth * 0.5, -0.35, 0, depth + 0.3, 1.25, width + 0.25, STONE_PLINTH_LIGHT);
    bBox(put, depth * 0.5, totalH * 0.5, 0, depth, totalH, width, wall);
    // Clean flat modernist cornice
    bBox(put, -0.18, totalH + 0.20, 0, 0.70, 0.42, width + 0.35, frame);
    bBox(put, depth * 0.5, totalH + 0.48, 0, depth - 0.4, 0.52, width - 0.4, wall);

    if (B.far) {
      for (let f = 0; f < floors; f++) {
        bBox(put, -0.05, gfH + f * flH + 1.55, 0, 0.16, 1.65, width * 0.84, glass);
      }
      return;
    }

    // Ground floor recessed corporate lobby + sloped modernist entrance canopy
    bBox(put, 0.32, gfH * 0.5, 0, 0.62, gfH - 0.15, width - 1.2, B.night > 0.18 ? 0x283846 : 0x1d2d3a);
    if (B.night > 0.16) {
      bLight(put, 0.28, 2.0, 0, 0.08, 2.6, width * 0.55, 0xdce8f0);
    }
    for (let i = -2; i <= 2; i++) {
      bBox(put, -0.04, gfH * 0.5, i * (width * 0.22), 0.36, gfH, 0.32, wall);
    }
    // Sloped modernist entrance canopy using gable prism
    bBox(put, -1.35, gfH - 0.28, 0, 2.65, 0.26, width * 0.48, frame, B.side * 0.09);
    if (B.night > 0.18) {
      bLight(put, -1.30, gfH - 0.43, 0, 1.8, 0.06, width * 0.32, 0xffeed0);
    }

    // Crisp corporate glass facade with concrete vertical fins & spandrels
    const cols = 4;
    const colW = (width - 1.2) / cols;
    for (let i = 0; i <= cols; i++) {
      const cz = -width * 0.5 + 0.6 + i * colW;
      bBox(put, -0.18, gfH + floors * flH * 0.5, cz, 0.44, floors * flH, 0.32, wall);
    }
    for (let f = 0; f < floors; f++) {
      const fy = gfH + f * flH;
      // Spandrel band
      bBox(put, -0.06, fy + 0.24, 0, 0.24, 0.48, width - 0.4, wall);
      for (let i = 0; i < cols; i++) {
        const cz = -width * 0.5 + 0.6 + (i + 0.5) * colW;
        drawWindow(put, 0.04, fy + 1.72, cz, colW - 0.44, 2.02, frame, frame, seed + f * 7 + i * 3, glass);
      }
    }
    // Modernist solar array & tucked HVAC chiller box
    bBox(put, 4.4, totalH + 1.12, -2.1, 2.0, 0.90, 2.2, 0x9aa2a8);
    if (!B.low) drawSolarArray(put, 4.2, totalH + 0.72, 1.8, 2);
  }

  function buildPeshawar(put) {
    const seed = B.seed;
    const width = 12.2 + (seed % 2) * 0.9;
    const depth = 8.4;
    const floors = 1 + (seed % 2) + (seed % 3 === 0 ? 1 : 0);
    const gfH = 3.9, flH = 3.1;
    const totalH = gfH + floors * flH;
    const wall = PESHAWAR_WALLS[seed & 3];
    const wood = TRIM_DARK_WOOD;

    bBox(put, depth * 0.5, -0.35, 0, depth + 0.4, 1.25, width + 0.3, 0x7c6852);
    bBox(put, depth * 0.5, totalH * 0.5, 0, depth, totalH, width, wall);
    // Terracotta & brick cornice parapet
    bBox(put, -0.26, totalH + 0.14, 0, 0.80, 0.30, width + 0.42, 0x9c4c34);
    bBox(put, 0.18, totalH + 0.60, 0, 0.36, 0.70, width + 0.08, wall);
    bBox(put, 0.18, totalH + 0.98, 0, 0.44, 0.12, width + 0.18, wood);

    if (B.far) {
      bBox(put, -0.55, gfH + 1.6, 0, 1.2, 2.2, width * 0.56, wood);
      return;
    }

    // Horizontal timber lacing bands across brick walls (authentic Peshawar masonry)
    for (let f = 0; f <= floors; f++) {
      bBox(put, -0.02, gfH + f * flH, 0, 0.18, 0.18, width + 0.06, wood);
    }

    // Ground bazaar shopfronts with striped awnings
    const awA = PESHAWAR_AWNINGS[seed % PESHAWAR_AWNINGS.length];
    drawGroundShopfront(put, width, gfH, wood, awA, 0xead7b4, true, seed % 2 === 0, (seed + 1) % SHOPS.length);

    // Prominent projecting carved timber jharoka balconies across upper stories
    const bays = 3;
    const bayW = (width - 1.0) / bays;
    for (let f = 0; f < floors; f++) {
      const fy = gfH + f * flH;
      for (let i = 0; i < bays; i++) {
        const cz = -width * 0.5 + 0.5 + (i + 0.5) * bayW;
        if (i !== 1 || floors === 1 || (seed + f) % 2 === 0) {
          // Timber jharoka deck supported by corbels
          bBox(put, -0.78, fy + 0.36, cz, 1.62, 0.24, bayW * 0.74, wood);
          if (!B.low) {
            for (let c = -1; c <= 1; c++) {
              bBox(put, -0.48, fy + 0.10, cz + c * (bayW * 0.25), 0.96, 0.28, 0.20, wood, -B.side * 0.22);
            }
          }
          // Lattice screen front & glowing interior windows
          bBox(put, -0.78, fy + 0.80, cz, 1.48, 0.64, bayW * 0.70, 0x623b26);
          drawWindow(put, -1.46, fy + 1.66, cz, bayW * 0.58, 1.18, wood, wood, seed + f * 5 + i, 0x2a1f18);
          // Pitched wooden hood eave
          bBox(put, -0.92, fy + 2.48, cz, 1.94, 0.14, bayW * 0.84, 0x9c4c34, B.side * 0.24);
          if (B.night > 0.18 && i === 1) {
            bLight(put, -1.52, fy + 2.24, cz, 0.12, 0.18, 0.12, 0xffcd6e);
          }
        } else {
          drawWindow(put, 0.02, fy + 1.60, cz, 1.38, 1.85, wood, 0x9c4c34, seed + f * 4 + i, GLASS_DAY[0]);
        }
      }
    }
    drawRoofTank(put, 4.8, totalH + 0.3, -2.4, TANK_COLORS[seed % 3]);
    if (!B.low) drawDish(put, 4.2, totalH + 0.3, 2.6);
  }

  function buildQuetta(put, isRural) {
    const seed = B.seed;
    const width = isRural ? 10.2 : 12.0 + (seed % 2) * 0.8;
    const depth = isRural ? 7.6 : 8.4;
    const floors = isRural ? 0 : (seed % 3 === 0 ? 1 : 0);
    const gfH = 3.8, flH = 3.1;
    const totalH = gfH + floors * flH;
    const wall = QUETTA_WALLS[seed & 3];
    const parapet = 0x966e4c;

    // Grounded stone plinth + thick low-slung mud-brick/sandstone shell
    bBox(put, depth * 0.5, -0.45, 0, depth + 0.4, 1.4, width + 0.4, 0x76624f);
    bBox(put, depth * 0.5, totalH * 0.5, 0, depth, totalH, width, wall);
    // Thick flat-roof mud-brick parapet wall
    bBox(put, 0.26, totalH + 0.48, 0, 0.52, 0.96, width + 0.16, parapet);
    bBox(put, depth - 0.26, totalH + 0.48, 0, 0.52, 0.96, width + 0.16, parapet);
    bBox(put, depth * 0.5, totalH + 0.48, -width * 0.5 + 0.26, depth, 0.96, 0.52, parapet);
    bBox(put, depth * 0.5, totalH + 0.48,  width * 0.5 - 0.26, depth, 0.96, 0.52, parapet);

    // Low mud-brick compound boundary wall set back from sidewalk
    if (!B.far) {
      const wallBack = isRural ? -2.8 : -4.2;
      if (isRural) {
        bBox(put, wallBack, 0.72, 0, 0.48, 1.65, width + 1.8, parapet);
        bBox(put, wallBack, 1.56, 0, 0.56, 0.14, width + 1.9, 0x7c5a3e);
      } else {
        // Jinnah Road modest commercial front with heavy shutters & awnings
        drawGroundShopfront(put, width, gfH, 0x805e42, 0xb85234, 0xe1cfa8, true, seed % 2 === 0, (seed + 2) % SHOPS.length);
      }
      // Wooden rainwater drain spouts projecting from parapet
      for (const sz of [-width * 0.3, width * 0.3]) {
        bBox(put, -0.32, totalH + 0.12, sz, 0.85, 0.14, 0.16, TRIM_DARK_WOOD);
      }
      // Upper / rural deep-set thermal windows with heavy timber lintels
      if (floors > 0) {
        for (let b = -2; b <= 2; b++) {
          drawWindow(put, 0.06, gfH + 1.56, b * 2.2, 1.24, 1.48, TRIM_DARK_WOOD, TRIM_DARK_WOOD, seed + b * 3, GLASS_DAY[1]);
        }
      } else if (isRural) {
        for (let b = -1; b <= 1; b++) {
          drawWindow(put, 0.06, 2.05, b * 2.9, 1.15, 1.28, TRIM_DARK_WOOD, TRIM_DARK_WOOD, seed + b * 2, 0x222c34);
        }
      }
      // Prominent angled solar panel arrays (Quetta rooftop signature!)
      drawSolarArray(put, 3.8, totalH + 0.2, -1.8, B.low ? 2 : 3);
      drawRoofTank(put, 5.2, totalH + 0.2, 3.0, TANK_COLORS[seed % 3]);
      if (!B.low) drawDish(put, 3.6, totalH + 0.2, 3.4);
    }
  }

  function buildMurree(put, isRural) {
    const seed = B.seed;
    const width = isRural ? 8.8 : 10.6 + (seed % 2) * 1.2;
    const depth = isRural ? 7.4 : 8.2;
    const floors = isRural ? 1 : (seed % 2 === 0 ? 1 : 2);
    const eaveH = 3.2 + floors * 2.8;
    const ridgeH = 2.9 + (seed % 3) * 0.45;
    const wall = MURREE_WALLS[seed & 3];
    const roofCol = MURREE_ROOFS[seed & 3];
    const timber = TRIM_CEDAR;

    // Deep rough-stone retaining foundation wall (grounds cottages on mountain slopes!)
    bBox(put, depth * 0.5, -1.0, 0, depth + 0.6, 2.8, width + 0.6, STONE_PLINTH_DARK);
    // Stone retaining terrace wall facing road
    if (!B.far) {
      bBox(put, -2.6, 0.1, 0, 0.68, 2.0, width + 1.6, STONE_PLINTH_DARK);
      bBox(put, -2.6, 1.14, 0, 0.78, 0.14, width + 1.8, STONE_PLINTH_LIGHT);
    }
    // Cottage main body
    bBox(put, depth * 0.5, eaveH * 0.5, 0, depth, eaveH, width, wall);
    // Plaster gable end walls (true triangular prism!)
    part(put, 'gable', depth * 0.5, eaveH, 0, depth - 0.1, ridgeH, width - 0.1, wall);

    // Steep pitched corrugated green/red tin roof planes with snow-shedding overhang!
    const halfD = depth * 0.5 + 0.65;
    const slopeLen = Math.hypot(halfD, ridgeH);
    const pitch = Math.atan2(ridgeH, halfD);
    // Front slope (faces road, pitched downward toward road on BOTH sides)
    bBox(put, depth * 0.5 - halfD * 0.5, eaveH + ridgeH * 0.5, 0, slopeLen, 0.18, width + 0.95, roofCol, B.side * pitch);
    // Rear slope
    bBox(put, depth * 0.5 + halfD * 0.5, eaveH + ridgeH * 0.5, 0, slopeLen, 0.18, width + 0.95, roofCol, -B.side * pitch);
    // Ridge beam cap
    bBox(put, depth * 0.5, eaveH + ridgeH + 0.08, 0, 0.34, 0.18, width + 1.05, timber);
    // Stone fireplace chimney stack rising past the ridge
    const chZ = (seed % 2 ? 1 : -1) * (width * 0.28);
    bBox(put, depth * 0.55, eaveH + ridgeH * 0.6 + 0.7, chZ, 0.95, ridgeH + 1.4, 0.95, STONE_PLINTH_LIGHT);
    bBox(put, depth * 0.55, eaveH + ridgeH + 1.45, chZ, 1.15, 0.18, 1.15, STONE_PLINTH_DARK);

    if (B.far) return;

    // Tudor / colonial dark cedar corner quoins & half-timber belt beams
    for (const s of [-1, 1]) {
      bBox(put, -0.02, eaveH * 0.5, s * (width * 0.5 - 0.14), 0.24, eaveH, 0.26, timber);
    }
    bBox(put, -0.02, 3.2, 0, 0.22, 0.20, width + 0.12, timber);

    // Covered timber veranda on ground floor
    bBox(put, -1.05, 0.22, 0, 2.2, 0.36, width - 0.3, STONE_PLINTH_LIGHT);
    bBox(put, -1.15, 3.02, 0, 2.5, 0.16, width + 0.2, roofCol, B.side * 0.22);
    const posts = 4;
    for (let i = 0; i <= posts; i++) {
      const pz = -width * 0.5 + 0.4 + i * ((width - 0.8) / posts);
      part(put, 'cyl', -2.02, 1.62, pz, 0.16, 2.66, 0.16, timber);
    }
    bBox(put, -2.02, 0.96, 0, 0.12, 0.10, width - 0.6, timber);
    bBox(put, -2.02, 0.58, 0, 0.10, 0.10, width - 0.6, timber);

    // Warm glowing multi-pane cottage windows (so atmospheric in Murree mist/rain!)
    for (let f = 0; f <= floors; f++) {
      const fy = f === 0 ? 1.68 : 3.2 + (f - 1) * 2.8 + 1.48;
      if (fy + 0.8 > eaveH) continue;
      for (let b = -1; b <= 1; b++) {
        drawWindow(put, 0.04, fy, b * (width * 0.28), 1.48, 1.38, timber, timber, seed + f * 3 + b * 2, 0x243038);
      }
    }
    // Front cross-gable dormer window for classic hill-lodge silhouette
    part(put, 'gable', 1.3, eaveH + 0.6, 0, 2.8, 1.85, 2.8, wall, 0, 0, Math.PI / 2);
    // Flush corrugated tin dormer roof slopes overhanging gable face
    bBox(put, 1.24, eaveH + 1.54, -0.78, 3.06, 0.12, 2.52, roofCol, 0, -0.92);
    bBox(put, 1.24, eaveH + 1.54,  0.78, 3.06, 0.12, 2.52, roofCol, 0,  0.92);
    // Glowing dormer window proud of the gable front (-0.10)
    if (B.night > 0.15) {
      bLight(put, -0.14, eaveH + 1.18, 0, 0.14, 0.96, 1.16, 0xffc870);
    } else {
      bBox(put, -0.14, eaveH + 1.18, 0, 0.14, 0.96, 1.16, 0x243038);
    }
    bBox(put, -0.22, eaveH + 1.18, 0, 0.06, 0.96, 0.07, timber);
    bBox(put, -0.22, eaveH + 1.18, 0, 0.06, 0.07, 1.16, timber);
  }

  function update(T, scene, race, path, behind, base, tier, night, project) {
    if (!scenes.has(scene)) scenes.set(scene, build(T, scene));
    const { pools, put, face, seenCities } = scenes.get(scene);
    for (const m of Object.values(pools)) m.count = 0;

    const id = race.stage.id;
    const profile = profiles[id];
    const [, , , wall, trim, accent] = profile;
    if (!seenCities[id]) {
      for (let j = 0; j < 3; j++) {
        face(id + j, profile[j], '↑   ' + race.stage.city.toUpperCase() + '   •   0' + (j + 1), '#07543e');
      }
      seenCities[id] = true;
    }

    const { xs, ys, zs, yaws } = path;
    const N = race.track.N;
    const low = tier === 'low';
    const coast = id === 'karachi';
    const hill = id === 'murree';
    const dry = id === 'quetta';
    const box = (...args) => put('box', ...args);
    const mod = window.NFSTracks[id];
    const limit = low ? 72 : 118;

    B.night = night;
    B.low = low;

    for (let k = -6; k < limit; k++) {
      const i = k + behind;
      const n = (base + k + N) % N;
      const f = n / N;
      const cx = xs[i], y = ys[i], z = zs[i], yaw = yaws[i];
      const bend = race.track.segments[n].curve;
      const zone = mod.zones.find(a => f >= a.startFrac && f < a.endFrac)?.id;
      const rural = (hill && zone !== 'mall-road') || (dry && zone !== 'jinnah-road') ||
        zone === 'margalla' || zone === 'shakarparian' || zone === 'iqbal_park';
      const sea = zone === 'clifton' || zone === 'dodarya' || zone === 'hanna-lake';
      const vista = mod.landmarkPlacements?.some(l => Math.abs(l.frac * N - n) < 15);
      const far = k > 52;
      const dx = (xs[i + 1] - cx) / 2.4;
      const dy = (ys[i + 1] - y) / 2.4;
      const midX = (cx + xs[i + 1]) / 2;
      const midY = (y + ys[i + 1]) / 2;

      // Snow/rock protection galleries (Bolan Pass & Kashmir Point)
      const gallery = (zone === 'bolan-pass' || zone === 'kashmir-point') && n % 160 < 25;
      if (gallery) {
        box(midX, midY + 7.65, z + 1.2, 26, 1.1, 2.45, wall, 0, 0, 0, dx, dy);
        box(midX + 12, midY + 3.5, z + 1.2, 1, 7.3, 2.45, trim, 0, 0, 0, dx, dy);
        if (n % 4 === 0) {
          box(cx - 11.9, y + 3.55, z, 0.91, 7.3, 1.04, wall);
          box(cx, y + 6.92, z, 24, 0.44, 0.91, trim);
          for (const b of [-1, 1]) put('light', cx + b * 4, y + 6.64, z, 2.25, 0.14, 0.33, 0xffd889);
        }
      }

      // Pedestrian overhead footbridges in major urban boulevards
      if ((zone === 'bluearea' || zone === 'shahrah' || zone === 'gulberg' || zone === 'jamrud_karkhano') && n % 180 === 48) {
        box(cx, y + 7.12, z, 40, 1.24, 7.55, 0x726f6a);
        for (const b of [-1, 1]) {
          box(cx + b * 11.8, y + 3.3, z, 1.15, 6.6, 5, 0xa69882);
          box(cx, y + 8.06, z + b * 3.5, 40, 0.77, 0.38, trim);
          for (let a = -3; a <= 3; a++) put('light', cx + a * 4, y + 6.46, z + b * 3, 0.79, 0.12, 0.44, 0xffcd72);
        }
      }

      for (const side of [-1, 1]) {
        const water = sea && side === 1;
        const seed = hashSeed(n, side, 0);
        const at = d => cx + side * d;

        // Continuous raised paving (7.97..12.57m), drainage curb, and outer earth/water slab
        box(midX + side * 10.27, midY - 0.19, z + 1.2, 4.6, 0.66, 2.41, rural ? 0x998875 : 0x95877a, 0, 0, 0, dx, dy);
        box(midX + side * 8.12, midY + 0.09, z + 1.2, 0.28, 0.20, 2.41, n % 2 ? 0x393732 : 0xe6c987, 0, 0, 0, dx, dy);
        // For Karachi coastal strip, draw continuous golden sandy beach (12..32m) meeting deep Arabian Sea (32..105m)
        if (water && coast) {
          box(midX + side * 22, midY - 0.96, z + 1.2, 20, 2, 2.41, 0xc8aa7a, 0, 0, 0, dx, dy);
          box(midX + side * 68, midY - 1.12, z + 1.2, 74, 2, 2.41, 0x14384e, 0, 0, 0, dx, dy);
        } else {
          box(midX + side * (water ? 51 : 30), midY - 1.08, z + 1.2, water ? 78 : 38, 2, 2.41,
            water ? 0x14384e : rural ? (dry ? 0x87563d : 0x365334) : 0x7c7061, 0, 0, 0, dx, dy);
        }
        if (!far) box(at(10.32), y + 0.142, z, 4.1, 0.01, 0.033, 0x716b65, yaw);

        // Coastal promenade railing or rural guardrail
        if (water || rural) {
          box(midX + side * 11.8, midY + 0.94, z + 1.2, 0.16, 0.18, 2.42, water ? 0xe3e2cc : 0xb7b7a8, 0, 0, 0, dx, dy);
          box(at(11.8), y + 0.55, z, 0.17, 1.02, 0.17, 0x3e4445);
        }

        // Curve chevrons & road edge cat's-eye studs
        if (n % 7 === 0 && Math.abs(bend) > 1.7 && side === Math.sign(bend)) {
          box(at(8.73), y + 0.84, z, 0.09, 1.6, 0.09, 0x44433e);
          box(at(8.73), y + 1.58, z, 1.12, 1.04, 0.09, 0x191c24);
          for (const h of [-1, 1]) put('light', at(8.73), y + 1.58 + h * 0.19, z - 0.062, 0.61, 0.17, 0.04, 0xffc32e, 0, h * side * 0.73);
        }
        if (n % 6 === 0 && k > 0) put('light', at(7.44), y + 0.036, z, 0.11, 0.04, 0.19, 0xffc958);

        // Overhead/side highway district signs
        if (n % 48 === 18 && side === -1) {
          const label = id + Math.floor(f * 3);
          box(at(9), y + 2.3, z, 0.15, 4.6, 0.15, 0x40484b);
          box(at(8.1), y + 4.35, z, 5.64, 1.49, 0.18, 0x253c42);
          put(label, at(8.1), y + 4.35, z - 0.11, 5.5, 1.38, 1, 0xffffff, Math.PI);
        }

        // Curbside trees & greenery (skip primitive low-poly trees when Blender alpha-cutout tree GLBs are active!)
        const offset = n + (side > 0 ? 3 : 0);
        const realTrees = !!(window.NFSEnvModels && window.NFSEnvModels.hasFoliage && window.NFSEnvModels.hasFoliage(id));
        if (!realTrees && !gallery && offset % 7 === 2 && n % 14 !== 0 && n % 48 !== 18) {
          const x = at(8.98), h = 4.5 + (seed % 29) * 0.09;
          put('shade', x, y + 0.16, z, 5, 1, 5, 0xffffff);
          if (coast) {
            put('trunk', x, y + h / 2, z, 0.22, h, 0.22, 0x916548, 0, side * 0.055);
            for (let a = 0; a < (far ? 7 : 13); a++) {
              const scale = a < 7 ? 1 : 0.68;
              put('leaf', x - side * h * 0.027, y + h, z, scale, scale, scale, a % 2 ? 0x34704a : 0x759044, a * 2.4 + seed, a < 7 ? 0 : 0.49);
            }
          } else if (hill) {
            put('trunk', x, y + h * 0.5, z, 0.22, h, 0.22, 0x483b30);
            for (let a = 0; a < 6; a++) {
              put('pine', x, y + h * (0.56 + a * 0.166), z, 2.55 - a * 0.35, h * 0.6, 2.55 - a * 0.35, a % 2 ? 0x193e32 : 0x28513d, seed + a);
            }
          } else {
            put('trunk', x, y + h * 0.33, z, 0.26, h * 0.66, 0.26, 0x604434);
            for (let a = 0; a < (far ? 3 : 7); a++) {
              const angle = a * 2.4 + seed, r = (a % 3) * 0.62;
              put('crown', x + Math.sin(angle) * r, y + h * 0.77 - r * 0.37, z + Math.cos(angle) * r, 1.9 - r * 0.3, 1.42, 1.7,
                dry ? [0x887538, 0x807b46, 0xa69858][a % 3] : [0x648c35, 0x366738, 0x204832][a % 3], angle);
            }
          }
        }

        // Rural hills & pine backdrop (keep distant hills; suppress primitive foreground pine cones when Blender trees are active)
        if (rural && offset % 4 === 0) {
          const h = 4 + seed % 15;
          put('crown', at(25 + seed % 10), y - 1, z, 9.5, h, 10.5, dry ? 0xa06b49 : 0x475540, seed);
          if (!dry && !realTrees) {
            for (let a = 0; a < 3; a++) {
              put('pine', at(14 + seed % 4), y + 2 + a * 2, z, 3 - a * 0.58, 6, 3 - a * 0.58, a % 2 ? 0x2c4934 : 0x213c34);
            }
          }
        }

        // Curbside flower planters in urban strips (compact low greenery)
        if (!far && !rural && offset % 7 === 5) {
          box(at(8.93), y + 0.34, z, 0.78, 0.42, 2.25, wall, yaw);
          for (let a = -1; a <= 1; a++) {
            put('crown', at(8.93), y + 0.66, z + a * 0.62, 0.32, 0.24, 0.38, 0x365b2b, seed + a);
            put('crown', at(8.84), y + 0.84, z + a * 0.62, 0.12, 0.09, 0.12, a ? accent : 0xffede0);
          }
        }

        // ---- Logically Architected Pakistani Buildings (cleanly interleaved between three-race GLB slots at n % 12 === 0) ----
        const urbanBldg = !vista && !water && !rural && (n % 12 === 6);
        const murreeRuralLodge = hill && rural && !vista && !water && offset % 18 === 0 && seed % 2 === 0;
        const quettaRuralCompound = dry && rural && !vista && !water && (zone === 'urak-valley' || zone === 'koh-e-murdar') && offset % 24 === 0;

        if (urbanBldg || murreeRuralLodge || quettaRuralCompound) {
          B.cx = cx;
          B.y = y + 0.08;
          B.cz = z;
          B.side = side;
          B.yaw = yaw;
          B.cosY = Math.cos(yaw);
          B.sinY = Math.sin(yaw);
          B.far = far;
          B.seed = seed;

          if (id === 'karachi') {
            const isCoastal = zone === 'clifton' || zone === 'dodarya' || zone === 'boatbasin';
            B.front = isCoastal ? 18.6 : 18.0;
            buildKarachi(put, isCoastal);
          } else if (id === 'lahore') {
            const isModern = zone === 'gulberg';
            B.front = isModern ? 19.0 : 17.8;
            buildLahore(put, isModern);
          } else if (id === 'islamabad') {
            B.front = 20.2;
            buildIslamabad(put);
          } else if (id === 'peshawar') {
            B.front = 17.8;
            buildPeshawar(put);
          } else if (id === 'quetta') {
            B.front = quettaRuralCompound ? 21.8 : 18.6;
            buildQuetta(put, quettaRuralCompound);
          } else if (id === 'murree') {
            B.front = murreeRuralLodge ? 22.8 : 19.2;
            buildMurree(put, murreeRuralLodge);
          }
        }

        // Overhead festive bunting & glowing lanterns in Lahore & Peshawar bazaars
        if (side === 1 && !rural && (id === 'lahore' || id === 'peshawar') && n % 28 === 8) {
          for (let a = -1; a <= 1; a += 2) box(at(a * 9), y + 3.9, z, 0.12, 7.8, 0.12, trim);
          for (let b = -9; b <= 9; b++) {
            const height = y + 6.16 + b * b * 0.02;
            box(cx + b, height, z, 1.05, 0.045, 0.046, 0x372820, 0, b * 0.04);
            put('light', cx + b, height - 0.24, z, 0.54, 0.44, 0.08, [accent, 0xfde3a1, 0x00805d][(b + 9) % 3]);
          }
        }
      }
    }

    function shadow(v) {
      const q = project(v.z, v.x * 0.9);
      if (q) put('shade', q.x, q.y - 0.105, q.z, 3.6, 1, 6.2, 0xffffff, q.yaw);
    }
    shadow(race.player);
    race.rivals.forEach(shadow);
    race.track.traffic.forEach(shadow);

    for (const m of Object.values(pools)) {
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        m.instanceColor.needsUpdate = true;
      }
    }
  }

  window.Districts = { update };
})();
