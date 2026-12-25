/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/lahore.js
 * Lahore — Mall Road & Old City (DUSK, weather: 'clear')
 * Authentic Indo-Saracenic heritage, Anarkali & Food Street glow,
 * Liberty/Gulberg 1990s neon, Walled City jharokas, and Badshahi/Minar-e-Pakistan.
 * Compatible with Three.js 0.149.0 (UMD/IIFE, zero external dependencies).
 * Every procedural CanvasTexture is marked with tex._nfsOwned = true.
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
    var idx = Math.abs(Math.floor(seed)) % arr.length;
    return arr[idx];
  }

  function ownTex(canvas, THREE, opts) {
    var tex = new THREE.CanvasTexture(canvas); if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex._nfsOwned = true;
    if (THREE.sRGBEncoding !== undefined && (!opts || opts.srgb !== false)) {
      tex.encoding = THREE.sRGBEncoding;
    }
    if (opts && opts.repeatX) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(opts.repeatX, opts.repeatY || 1);
    }
    tex.needsUpdate = true;
    return tex;
  }

  function makeCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  }

  function makeBrickTexture(THREE, baseHex, mortarHex, archRow) {
    var cv = makeCanvas(128, 128);
    var c = cv.getContext('2d');
    c.fillStyle = mortarHex || '#c7ad91';
    c.fillRect(0, 0, 128, 128);
    var rows = 10, cols = 6;
    var rh = 128 / rows, cw = 128 / cols;
    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * (cw * 0.5);
      for (var col = -1; col <= cols; col++) {
        var shade = 0.88 + hashNum(r * 13 + col * 7) * 0.22;
        c.fillStyle = baseHex || '#8d3528';
        c.globalAlpha = Math.min(1, shade);
        c.fillRect(col * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      }
    }
    c.globalAlpha = 1;
    if (archRow) {
      c.fillStyle = '#2c1714';
      for (var i = 0; i < 3; i++) {
        var ax = 22 + i * 42;
        c.beginPath();
        c.arc(ax, 76, 12, Math.PI, 0);
        c.lineTo(ax + 12, 118);
        c.lineTo(ax - 12, 118);
        c.closePath();
        c.fill();
        c.fillStyle = '#f3a94b';
        c.globalAlpha = 0.65;
        c.fillRect(ax - 7, 82, 14, 24);
        c.globalAlpha = 1;
        c.fillStyle = '#2c1714';
      }
    }
    return ownTex(cv, THREE);
  }

  function makeJharokaTexture(THREE) {
    var cv = makeCanvas(128, 128);
    var c = cv.getContext('2d');
    c.fillStyle = '#b97b56';
    c.fillRect(0, 0, 128, 128);
    // Horizontal terracotta bands
    c.fillStyle = '#7e3a28';
    c.fillRect(0, 20, 128, 6);
    c.fillRect(0, 68, 128, 6);
    c.fillRect(0, 112, 128, 8);
    // Carved wood lattice windows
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
      // Lower arch window
      c.fillStyle = '#4a2315';
      c.beginPath();
      c.arc(x + 18, 88, 13, Math.PI, 0);
      c.lineTo(x + 31, 108); c.lineTo(x + 5, 108); c.closePath();
      c.fill();
      c.fillStyle = '#e79e44';
      c.fillRect(x + 11, 86, 14, 18);
    }
    return ownTex(cv, THREE);
  }

  function makeTruckArtTexture(THREE) {
    var cv = makeCanvas(256, 128);
    var c = cv.getContext('2d');
    c.fillStyle = '#183a66';
    c.fillRect(0, 0, 256, 128);
    // Colorful diamond border
    var colors = ['#ff4268', '#ffd23f', '#2ae894', '#ff8c2c', '#38d9ff'];
    for (var i = 0; i < 16; i++) {
      c.fillStyle = colors[i % colors.length];
      c.fillRect(i * 16, 0, 14, 14);
      c.fillRect(i * 16, 114, 14, 14);
    }
    // Floral medallions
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
  }

  function makeSignTexture(THREE, title, sub, bg, fg, accent) {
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
  }

  function makeNeonTexture(THREE, text, color, sub) {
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
  }

  function makeFlagTexture(THREE) {
    var cv = makeCanvas(128, 64);
    var c = cv.getContext('2d');
    c.fillStyle = '#01411C';
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, 32, 64);
    // Crescent
    c.fillStyle = '#FFFFFF';
    c.beginPath(); c.arc(78, 32, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#01411C';
    c.beginPath(); c.arc(84, 29, 14, 0, Math.PI * 2); c.fill();
    // Five-point star
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = (i % 2 === 0) ? 7 : 3;
      var a = -Math.PI / 2 + (i * Math.PI) / 5;
      var sx = 92 + Math.cos(a) * r;
      var sy = 25 + Math.sin(a) * r;
      if (i === 0) c.moveTo(sx, sy); else c.lineTo(sx, sy);
    }
    c.closePath();
    c.fill();
    return ownTex(cv, THREE);
  }

  function makeClockTexture(THREE) {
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
  }

  function makeAwningTexture(THREE, stripeA, stripeB) {
    var cv = makeCanvas(128, 64);
    var c = cv.getContext('2d');
    for (var i = 0; i < 8; i++) {
      c.fillStyle = (i % 2 === 0) ? stripeA : stripeB;
      c.fillRect(i * 16, 0, 16, 64);
    }
    return ownTex(cv, THREE);
  }

  function makeLatticeTexture(THREE) {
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
      for (var rx = 8; rx < 128; rx += 24) {
        c.fillRect(rx, ry, 7, 8);
      }
    }
    return ownTex(cv, THREE);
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

  // -------------------- PROP BUILDERS --------------------
  function buildBrickFacade(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var w = 7.4 + hashNum(seed) * 2.2;
    var h = 7.2 + hashNum(seed + 3) * 2.4;
    var d = 5.2;

    var brickTex = makeBrickTexture(THREE, '#8e3226', '#d8c2a6', true);
    var wallMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85, metalness: 0.05 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xecd8bc, roughness: 0.75 });
    var domeMat = new THREE.MeshStandardMaterial({ color: 0xf4eadb, roughness: 0.55 });

    var body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h * 0.5;
    g.add(body);

    // Cornice band & Indo-Saracenic parapet
    var cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.5, d + 0.45), trimMat);
    cornice.position.y = h + 0.22;
    g.add(cornice);

    var midBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.32, d + 0.25), trimMat);
    midBand.position.y = h * 0.52;
    g.add(midBand);

    // Corner chhatri turrets
    var turretGeo = new THREE.CylinderGeometry(0.45, 0.55, 1.35, 8);
    var capGeo = new THREE.SphereGeometry(0.55, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
    var xs = [-w * 0.44, w * 0.44];
    for (var i = 0; i < xs.length; i++) {
      var t = new THREE.Mesh(turretGeo, trimMat);
      t.position.set(xs[i], h + 1.0, d * 0.38);
      g.add(t);
      var cap = new THREE.Mesh(capGeo, domeMat);
      cap.position.set(xs[i], h + 1.65, d * 0.38);
      g.add(cap);
    }

    // Glowing heritage arches on front face
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffb85c });
    for (var a = -1; a <= 1; a++) {
      var win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.14), glowMat);
      win.position.set(a * (w * 0.28), h * 0.32, d * 0.5 + 0.04);
      g.add(win);
    }

    return g;
  }

  function buildJharokaHouse(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var w = 4.6 + hashNum(seed + 1) * 1.4;
    var h = 7.8 + hashNum(seed + 4) * 2.8;
    var d = 4.4;

    var tex = makeJharokaTexture(THREE);
    var wallMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x5c2f1a, roughness: 0.8 });
    var domeMat = new THREE.MeshStandardMaterial({ color: 0xc25d3a, roughness: 0.72 });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffc062 });

    var body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h * 0.5;
    g.add(body);

    // Projecting carved jharoka balcony
    var balcony = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, 1.8, 1.15), woodMat);
    balcony.position.set(0, h * 0.62, d * 0.5 + 0.45);
    g.add(balcony);

    var balGlow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.9, 0.12), glowMat);
    balGlow.position.set(0, h * 0.62, d * 0.5 + 1.0);
    g.add(balGlow);

    var balRoof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.24, 1.35), domeMat);
    balRoof.position.set(0, h * 0.62 + 1.02, d * 0.5 + 0.48);
    g.add(balRoof);

    // Small terracotta rooftop dome
    var roofTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.3, d + 0.22), domeMat);
    roofTrim.position.y = h + 0.12;
    g.add(roofTrim);

    var dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), domeMat);
    dome.position.y = h + 0.28;
    g.add(dome);

    return g;
  }

  function buildStall(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var palettes = [
      ['#d63031', '#ffeaa7'],
      ['#00b894', '#fff5d6'],
      ['#e17055', '#fdf2dc'],
      ['#6c5ce7', '#ffd369']
    ];
    var pal = pick(palettes, seed);
    var awningTex = makeAwningTexture(THREE, pal[0], pal[1]);

    var woodMat = new THREE.MeshStandardMaterial({ color: 0x5c341e, roughness: 0.85 });
    var awningMat = new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.65, side: THREE.DoubleSide });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffc66e });

    var counter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 2.2), woodMat);
    counter.position.y = 0.6;
    g.add(counter);

    var backWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.9, 0.25), woodMat);
    backWall.position.set(0, 1.45, -0.98);
    g.add(backWall);

    // Warm lit goods shelf
    var glowBox = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.1, 0.3), glowMat);
    glowBox.position.set(0, 1.85, -0.78);
    g.add(glowBox);

    // Four slender poles
    var poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.0, 6);
    var px = [-1.95, 1.95], pz = [-0.92, 0.92];
    for (var i = 0; i < px.length; i++) {
      for (var j = 0; j < pz.length; j++) {
        var pole = new THREE.Mesh(poleGeo, woodMat);
        pole.position.set(px[i], 1.5, pz[j]);
        g.add(pole);
      }
    }

    // Slanted colorful awning
    var awning = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 2.8), awningMat);
    awning.position.set(0, 3.0, 0.2);
    awning.rotation.x = 0.22;
    g.add(awning);

    // Brass hanging lantern
    var lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: 0xffd270 }));
    lantern.position.set(0, 2.52, 0.85);
    g.add(lantern);

    return g;
  }

  function buildDhaba(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var signData = pick([LAHORE_SIGNS[1], LAHORE_SIGNS[2], LAHORE_SIGNS[6]], seed);

    var wallMat = new THREE.MeshStandardMaterial({ color: 0x6f2d1f, roughness: 0.82 });
    var roofMat = new THREE.MeshStandardMaterial({ color: 0x3b2218, roughness: 0.78 });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
    var steelMat = new THREE.MeshStandardMaterial({ color: 0xbac2c8, roughness: 0.35, metalness: 0.75 });

    var base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 3.6), wallMat);
    base.position.y = 1.9;
    g.add(base);

    var interior = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 0.2), glowMat);
    interior.position.set(0, 1.55, 1.78);
    g.add(interior);

    // Extended verandah canopy
    var canopy = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.22, 2.2), roofMat);
    canopy.position.set(0, 3.65, 2.55);
    canopy.rotation.x = 0.14;
    g.add(canopy);

    // Karahi/tawa counter in front
    var stove = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 1.0), steelMat);
    stove.position.set(0, 0.5, 2.55);
    g.add(stove);

    // Signboard on top
    var sTex = makeSignTexture(THREE, signData.title, signData.sub, signData.bg, signData.fg, signData.accent);
    var sign = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 1.5, 0.22),
      new THREE.MeshBasicMaterial({ map: sTex })
    );
    sign.position.set(0, 4.7, 1.85);
    g.add(sign);

    // Warm string bulbs under canopy
    var bulbGeo = new THREE.SphereGeometry(0.11, 6, 5);
    var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe28a });
    for (var b = -2.4; b <= 2.41; b += 0.8) {
      var bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(b, 3.4, 3.5);
      g.add(bulb);
    }

    return g;
  }

  function buildTruckArt(THREE) {
    var g = new THREE.Group();
    var artTex = makeTruckArtTexture(THREE);
    var artMat = new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45, metalness: 0.15 });
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0x16425b, roughness: 0.5 });
    var goldMat = new THREE.MeshBasicMaterial({ color: 0xffd23f });

    var leftP = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.75), pillarMat);
    leftP.position.set(-2.3, 2.6, 0);
    g.add(leftP);
    var rightP = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.75), pillarMat);
    rightP.position.set(2.3, 2.6, 0);
    g.add(rightP);

    var banner = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.2, 0.55), artMat);
    banner.position.set(0, 5.2, 0);
    g.add(banner);

    // Crown finials
    var crownPositions = [-1.9, 0, 1.9];
    for (var i = 0; i < crownPositions.length; i++) {
      var fin = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.9, 6), goldMat);
      fin.position.set(crownPositions[i], 6.75, 0);
      g.add(fin);
    }

    return g;
  }

  function buildNeon(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var nt = pick(NEON_TEXTS, seed);
    var tex = makeNeonTexture(THREE, nt.text, nt.color, nt.sub);

    var poleMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3b, roughness: 0.45, metalness: 0.75 });
    var panelMat = new THREE.MeshBasicMaterial({ map: tex });
    var frameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(nt.color) });

    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.4, 8), poleMat);
    pole.position.y = 3.2;
    g.add(pole);

    var frame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 0.28), frameMat);
    frame.position.set(0, 6.1, 0);
    g.add(frame);

    var face = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.4, 0.34), panelMat);
    face.position.set(0, 6.1, 0);
    g.add(face);

    return g;
  }

  function buildBillboard(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var sign = pick(LAHORE_SIGNS, seed);
    if (ctx.title) {
      for (var i = 0; i < LAHORE_SIGNS.length; i++) {
        if (LAHORE_SIGNS[i].title === ctx.title) { sign = LAHORE_SIGNS[i]; break; }
      }
    }
    var tex = makeSignTexture(THREE, sign.title, sign.sub, sign.bg, sign.fg, sign.accent);

    var postMat = new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.55, metalness: 0.6 });
    var faceMat = new THREE.MeshBasicMaterial({ map: tex });

    var left = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 6), postMat);
    left.position.set(-2.1, 2.6, 0);
    g.add(left);
    var right = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 6), postMat);
    right.position.set(2.1, 2.6, 0);
    g.add(right);

    var board = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.0, 0.26), faceMat);
    board.position.set(0, 5.4, 0);
    g.add(board);

    return g;
  }

  function buildWire(THREE) {
    var g = new THREE.Group();
    var poleMat = new THREE.MeshStandardMaterial({ color: 0x3d3833, roughness: 0.78 });
    var wireMat = new THREE.MeshBasicMaterial({ color: 0x1a1715 });
    var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd06b });

    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6.6, 6), poleMat);
    pole.position.y = 3.3;
    g.add(pole);

    var cross = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), poleMat);
    cross.position.set(0, 6.1, 0);
    g.add(cross);

    // Overhead sagging wire bar & warm fairy lights
    for (var i = 0; i < 2; i++) {
      var line = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 8.6), wireMat);
      line.position.set(-0.7 + i * 1.4, 5.95 - i * 0.22, 0);
      g.add(line);
    }
    var bulbGeo = new THREE.SphereGeometry(0.12, 6, 5);
    for (var z = -3.6; z <= 3.61; z += 1.2) {
      var sag = 0.35 * (1 - (z / 3.6) * (z / 3.6));
      var b = new THREE.Mesh(bulbGeo, bulbMat);
      b.position.set(0, 5.8 - sag, z);
      g.add(b);
    }
    return g;
  }

  function buildNeem(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var s = 0.88 + hashNum(seed) * 0.36;

    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x4c3525, roughness: 0.92 });
    var leafMatA = new THREE.MeshStandardMaterial({ color: 0x2f5a2b, roughness: 0.82 });
    var leafMatB = new THREE.MeshStandardMaterial({ color: 0x3d6e33, roughness: 0.8 });

    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.45 * s, 3.8 * s, 7), trunkMat);
    trunk.position.y = 1.9 * s;
    g.add(trunk);

    var crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.3 * s, 0), leafMatA);
    crown1.position.set(0, 4.9 * s, 0);
    crown1.scale.set(1.18, 0.82, 1.12);
    g.add(crown1);

    var crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55 * s, 0), leafMatB);
    crown2.position.set(1.1 * s, 4.6 * s, 0.6 * s);
    g.add(crown2);

    var crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 * s, 0), leafMatB);
    crown3.position.set(-1.1 * s, 4.5 * s, -0.5 * s);
    g.add(crown3);

    return g;
  }

  function buildCypress(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var s = 0.9 + hashNum(seed) * 0.32;

    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x432f21, roughness: 0.9 });
    var leafMat = new THREE.MeshStandardMaterial({ color: 0x1f4724, roughness: 0.78 });

    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 1.6 * s, 6), trunkMat);
    trunk.position.y = 0.8 * s;
    g.add(trunk);

    var cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.15 * s, 5.2 * s, 8), leafMat);
    cone1.position.y = 3.8 * s;
    g.add(cone1);

    var cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.75 * s, 3.6 * s, 8), leafMat);
    cone2.position.y = 5.6 * s;
    g.add(cone2);

    return g;
  }

  function buildBusStop(THREE) {
    var g = new THREE.Group();
    var frameMat = new THREE.MeshStandardMaterial({ color: 0x1f5f3b, roughness: 0.45, metalness: 0.45 });
    var benchMat = new THREE.MeshStandardMaterial({ color: 0x7a4e28, roughness: 0.8 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x8ad8f0, roughness: 0.2, transparent: true, opacity: 0.48 });

    var back = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 0.14), glassMat);
    back.position.set(0, 1.4, -0.9);
    g.add(back);

    var roof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.26, 2.6), frameMat);
    roof.position.set(0, 3.05, 0);
    g.add(roof);

    var posts = [-2.4, 2.4];
    for (var i = 0; i < posts.length; i++) {
      var p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.0, 0.18), frameMat);
      p.position.set(posts[i], 1.5, -0.9);
      g.add(p);
    }

    var bench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 0.72), benchMat);
    bench.position.set(0, 0.58, -0.35);
    g.add(bench);

    var sTex = makeSignTexture(THREE, 'MALL ROAD', 'METRO BUS STOP', '#0e4a2b', '#ffffff', '#ffd264');
    var sign = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.78, 0.16), new THREE.MeshBasicMaterial({ map: sTex }));
    sign.position.set(0, 3.55, 0.85);
    g.add(sign);

    return g;
  }

  function buildFlag(THREE) {
    var g = new THREE.Group();
    var poleMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.35, metalness: 0.8 });
    var flagTex = makeFlagTexture(THREE);
    var flagMat = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.7 });

    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.5, 8), poleMat);
    base.position.y = 0.25;
    g.add(base);

    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 7.6, 8), poleMat);
    pole.position.y = 3.8;
    g.add(pole);

    var flag = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.55), flagMat);
    flag.position.set(1.42, 6.75, 0);
    g.add(flag);

    var finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf6d264 }));
    finial.position.y = 7.72;
    g.add(finial);

    return g;
  }

  function buildLanternArch(THREE) {
    var g = new THREE.Group();
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d3a2c, roughness: 0.82 });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xd49c3d, roughness: 0.4, metalness: 0.65 });
    var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd570 });

    var lp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.4, 0.62), stoneMat);
    lp.position.set(-2.1, 2.7, 0);
    g.add(lp);
    var rp = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.4, 0.62), stoneMat);
    rp.position.set(2.1, 2.7, 0);
    g.add(rp);

    var topBar = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.72, 0.66), stoneMat);
    topBar.position.set(0, 5.55, 0);
    g.add(topBar);

    var trim = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.18, 0.76), goldMat);
    trim.position.set(0, 6.0, 0);
    g.add(trim);

    // Hanging brass lanterns
    var lxs = [-1.2, 0, 1.2];
    for (var i = 0; i < lxs.length; i++) {
      var lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), bulbMat);
      lantern.position.set(lxs[i], 4.82, 0);
      markNight(lantern);
      g.add(lantern);
    }

    return g;
  }

  function markNight(mesh) {
    if (mesh) {
      mesh.userData = mesh.userData || {};
      mesh.userData.nightEmissive = true;
    }
    return mesh;
  }

  function buildParkedCar(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var variant = Math.abs(Math.floor(seed)) % 3; // 0: Mehran, 1: Corolla, 2: Rickshaw
    var colors = [0xf2f0e6, 0x8e2420, 0x1e5c3a, 0x2c4e7e, 0xd9a032, 0xb8bec4];
    var bodyColor = pick(colors, seed);
    var bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.25 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x1e2c3a, roughness: 0.2, metalness: 0.6 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.9 });
    var headMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });
    var tailMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

    if (variant === 2) {
      // Auto-rickshaw parked on the verge
      var rBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.05, 2.2), new THREE.MeshStandardMaterial({ color: 0x127a44, roughness: 0.5 }));
      rBody.position.y = 0.72;
      g.add(rBody);
      var rCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 2.25), new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.65 }));
      rCanopy.position.y = 1.62;
      g.add(rCanopy);
      var rGlass = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.45, 0.12), glassMat);
      rGlass.position.set(0, 1.32, 1.04);
      g.add(rGlass);
      var rHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), headMat);
      rHead.position.set(0, 0.66, 1.14);
      g.add(markNight(rHead));
      var wGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 8);
      wGeo.rotateZ(Math.PI / 2);
      var wCoords = [[0, 0.24, 0.85], [-0.62, 0.24, -0.68], [0.62, 0.24, -0.68]];
      for (var ri = 0; ri < wCoords.length; ri++) {
        var rw = new THREE.Mesh(wGeo, wheelMat);
        rw.position.set(wCoords[ri][0], wCoords[ri][1], wCoords[ri][2]);
        g.add(rw);
      }
      return g;
    }

    var isSedan = variant === 1;
    var len = isSedan ? 4.2 : 3.3;
    var wid = isSedan ? 1.68 : 1.5;
    var chassis = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.66, len), bodyMat);
    chassis.position.y = 0.56;
    g.add(chassis);

    var cabin = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.88, 0.56, len * (isSedan ? 0.52 : 0.6)), bodyMat);
    cabin.position.set(0, 1.12, isSedan ? -0.15 : -0.2);
    g.add(cabin);

    var win = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.9, 0.36, len * (isSedan ? 0.44 : 0.5)), glassMat);
    win.position.set(0, 1.14, isSedan ? -0.15 : -0.2);
    g.add(win);

    var hlGeo = new THREE.BoxGeometry(0.32, 0.16, 0.08);
    var tlGeo = new THREE.BoxGeometry(0.32, 0.16, 0.08);
    var sides = [-wid * 0.32, wid * 0.32];
    for (var si = 0; si < sides.length; si++) {
      var hl = new THREE.Mesh(hlGeo, headMat);
      hl.position.set(sides[si], 0.62, len * 0.5 + 0.02);
      g.add(markNight(hl));
      var tl = new THREE.Mesh(tlGeo, tailMat);
      tl.position.set(sides[si], 0.64, -len * 0.5 - 0.02);
      g.add(markNight(tl));
    }

    var cwGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 8);
    cwGeo.rotateZ(Math.PI / 2);
    var wx = [-wid * 0.48, wid * 0.48];
    var wz = [-len * 0.31, len * 0.31];
    for (var xi = 0; xi < wx.length; xi++) {
      for (var zi = 0; zi < wz.length; zi++) {
        var cw = new THREE.Mesh(cwGeo, wheelMat);
        cw.position.set(wx[xi], 0.28, wz[zi]);
        g.add(cw);
      }
    }
    return g;
  }

  function buildOverheadBanner(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var side = ctx.side || 1;
    var texts = [
      { title: 'LAHORE ZINDABAD', sub: 'WELCOMES YOU', bg: '#0c3b24', fg: '#f6fff6', accent: '#f6d264' },
      { title: 'ANARKALI BAZAAR', sub: 'FOOD STREET OPEN', bg: '#702016', fg: '#fff0d4', accent: '#ffae38' },
      { title: 'LIBERTY MARKET', sub: 'GULBERG · LAHORE', bg: '#15203b', fg: '#86f6ff', accent: '#ff4ab0' },
      { title: 'MALL ROAD', sub: 'HERITAGE CORRIDOR', bg: '#562119', fg: '#fff2d8', accent: '#e8b352' }
    ];
    var bt = pick(texts, seed);
    var tex = makeSignTexture(THREE, bt.title, bt.sub, bt.bg, bt.fg, bt.accent);

    var poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.55, metalness: 0.6 });
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.8, 7), poleMat);
    pole.position.y = 3.4;
    g.add(pole);

    // Cantilever arm overhanging toward road
    var dir = side > 0 ? -1 : 1;
    var arm = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.16), poleMat);
    arm.position.set(dir * 2.1, 6.55, 0);
    g.add(arm);

    var banner = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.35, 0.14),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    banner.position.set(dir * 2.1, 5.82, 0);
    g.add(markNight(banner));

    // Tiny festoon lights along bottom
    var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffdc78 });
    var bulbGeo = new THREE.SphereGeometry(0.1, 6, 5);
    for (var i = 0; i < 4; i++) {
      var b = new THREE.Mesh(bulbGeo, bulbMat);
      b.position.set(dir * (0.6 + i * 1.0), 5.05, 0.1);
      g.add(markNight(b));
    }
    return g;
  }

  function buildWaterTank(THREE) {
    var g = new THREE.Group();
    var concMat = new THREE.MeshStandardMaterial({ color: 0xb6b0a6, roughness: 0.88 });
    var tankMat = new THREE.MeshStandardMaterial({ color: 0x2e5f88, roughness: 0.55 });
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 2.6), concMat);
    plinth.position.y = 1.4;
    g.add(plinth);
    var tank = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.65, 10), tankMat);
    tank.position.y = 3.62;
    g.add(tank);
    var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 8), tankMat);
    lid.position.y = 4.52;
    g.add(lid);
    return g;
  }

  function buildChaiCart(THREE) {
    var g = new THREE.Group();
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x6e3d20, roughness: 0.85 });
    var brassMat = new THREE.MeshStandardMaterial({ color: 0xd49c3d, roughness: 0.35, metalness: 0.72 });
    var awningMat = new THREE.MeshStandardMaterial({ color: 0xc93b2b, roughness: 0.7 });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffcf6e });

    var body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.0, 1.35), woodMat);
    body.position.y = 0.85;
    g.add(body);

    var wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.14, 8);
    wGeo.rotateX(Math.PI / 2);
    var wMat = new THREE.MeshStandardMaterial({ color: 0x241c18, roughness: 0.9 });
    var wx = [-0.78, 0.78];
    for (var i = 0; i < wx.length; i++) {
      var w = new THREE.Mesh(wGeo, wMat);
      w.position.set(wx[i], 0.32, 0.68);
      g.add(w);
    }

    var kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.42, 8), brassMat);
    kettle.position.set(-0.35, 1.56, 0.1);
    g.add(kettle);

    var postGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.5, 6);
    var px = [-1.02, 1.02];
    for (var j = 0; j < px.length; j++) {
      var p = new THREE.Mesh(postGeo, woodMat);
      p.position.set(px[j], 2.0, -0.5);
      g.add(p);
    }

    var roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.75), awningMat);
    roof.position.set(0, 2.75, 0.05);
    g.add(roof);

    var lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), glowMat);
    lantern.position.set(0.4, 2.38, 0.55);
    g.add(markNight(lantern));

    return g;
  }

  function buildSpeedSign(THREE, ctx) {
    var g = new THREE.Group();
    var seed = ctx.seed || 0;
    var speed = pick(['50', '60', '70', '80'], seed);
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
    var tex = ownTex(cv, THREE);

    var poleMat = new THREE.MeshStandardMaterial({ color: 0x9aa2ab, roughness: 0.45, metalness: 0.65 });
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6), poleMat);
    pole.position.y = 1.8;
    g.add(pole);

    var plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.08, 16),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    plate.rotation.x = Math.PI / 2;
    plate.position.set(0, 3.7, 0);
    g.add(plate);
    return g;
  }

  // -------------------- CONTINUOUS MIDGROUND BACKDROP --------------------
  function buildBackdrop(THREE, zone, ctx) {
    var g = new THREE.Group();
    var c = ctx || {};
    var zid = (zone && zone.id) ? zone.id : 'mall';
    var seed = c.seed || 0;
    var widthZ = 19.5;

    if (zid === 'gulberg') {
      // Modern Liberty/Gulberg commercial plazas with glowing neon strips
      var concMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.72 });
      var bandMat = new THREE.MeshStandardMaterial({ color: 0x60697a, roughness: 0.6 });
      var h1 = 11.5 + hashNum(seed) * 5.0;
      var h2 = 9.0 + hashNum(seed + 7) * 4.5;
      var b1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, h1, 9.6), concMat);
      b1.position.set(0, h1 * 0.5, -4.6);
      g.add(b1);
      var b2 = new THREE.Mesh(new THREE.BoxGeometry(6.0, h2, 9.4), bandMat);
      b2.position.set(0.4, h2 * 0.5, 4.9);
      g.add(b2);

      var nColors = [0xff48b0, 0x39f0ff, 0xffbe3b];
      var neonStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 1.1, widthZ * 0.88),
        new THREE.MeshBasicMaterial({ color: pick(nColors, seed) })
      );
      neonStrip.position.set(3.4, 5.2, 0);
      g.add(markNight(neonStrip));

      var winMat = new THREE.MeshBasicMaterial({ color: 0xffd894 });
      for (var wy = 4; wy <= h1 - 2.0; wy += 3.0) {
        var winRow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, 7.6), winMat);
        winRow.position.set(3.25, wy, -4.6);
        g.add(markNight(winRow));
      }
      return g;
    }

    if (zid === 'iqbal_park') {
      // Grand Mughal sandstone garden wall with white marble chhatris & cypress silhouettes
      var sTex = makeBrickTexture(THREE, '#7c2b21', '#c79a84', true);
      var wallMat = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.85 });
      var marbleMat = new THREE.MeshStandardMaterial({ color: 0xf0eae0, roughness: 0.45 });
      var cypressMat = new THREE.MeshStandardMaterial({ color: 0x1a3f20, roughness: 0.82 });
      var orbMat = new THREE.MeshBasicMaterial({ color: 0xffdc80 });

      var wall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.8, widthZ), wallMat);
      wall.position.y = 2.9;
      g.add(wall);
      var coping = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.55, widthZ), marbleMat);
      coping.position.y = 6.0;
      g.add(coping);

      var chZ = [-5.8, 5.8];
      for (var ci = 0; ci < chZ.length; ci++) {
        var pav = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 3.2, 8), marbleMat);
        pav.position.set(0, 7.8, chZ[ci]);
        g.add(pav);
        var dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), marbleMat);
        dome.position.set(0, 9.5, chZ[ci]);
        g.add(dome);
        var lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), orbMat);
        lantern.position.set(2.2, 6.6, chZ[ci]);
        g.add(markNight(lantern));
      }

      for (var kz = -8.0; kz <= 8.01; kz += 4.0) {
        var cy = new THREE.Mesh(new THREE.ConeGeometry(1.2, 7.5, 7), cypressMat);
        cy.position.set(-2.6, 6.2, kz);
        g.add(cy);
      }
      return g;
    }

    if (zid === 'walled_city') {
      // Dense Walled City brick & jharoka street wall
      var jTex = makeJharokaTexture(THREE);
      var jMat = new THREE.MeshStandardMaterial({ map: jTex, roughness: 0.86 });
      var domeMat = new THREE.MeshStandardMaterial({ color: 0xbf5b37, roughness: 0.72 });
      var glowMat = new THREE.MeshBasicMaterial({ color: 0xffba5c });

      var wh1 = 10.2 + hashNum(seed) * 4.2;
      var wh2 = 9.0 + hashNum(seed + 5) * 4.0;
      var leftH = new THREE.Mesh(new THREE.BoxGeometry(5.6, wh1, 9.8), jMat);
      leftH.position.set(0, wh1 * 0.5, -4.8);
      g.add(leftH);
      var rightH = new THREE.Mesh(new THREE.BoxGeometry(5.4, wh2, 9.8), jMat);
      rightH.position.set(0.2, wh2 * 0.5, 4.9);
      g.add(rightH);

      var roofDome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), domeMat);
      roofDome.position.set(0, wh1 + 0.2, -4.8);
      g.add(roofDome);

      for (var jz = -6.5; jz <= 6.51; jz += 4.3) {
        var jGlow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.3, 1.8), glowMat);
        jGlow.position.set(2.9, 5.4, jz);
        g.add(markNight(jGlow));
      }
      return g;
    }

    // Default: 'mall' / 'anarkali' continuous red-brick Indo-Saracenic / bazaar facade block
    var isBazaar = zid === 'anarkali';
    var bTex = makeBrickTexture(THREE, isBazaar ? '#7e3022' : '#8e3226', '#d8c2a6', true);
    var brickMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.85 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xecd8bc, roughness: 0.72 });
    var bDomeMat = new THREE.MeshStandardMaterial({ color: 0xf4eadb, roughness: 0.55 });
    var bGlowMat = new THREE.MeshBasicMaterial({ color: isBazaar ? 0xffaa44 : 0xffc470 });

    var bh = (isBazaar ? 9.2 : 10.6) + hashNum(seed + 2) * 3.8;
    var block = new THREE.Mesh(new THREE.BoxGeometry(6.0, bh, widthZ), brickMat);
    block.position.y = bh * 0.5;
    g.add(block);

    var cornice = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.7, widthZ + 0.4), trimMat);
    cornice.position.y = bh + 0.3;
    g.add(cornice);

    var dZ = [-6.2, 6.2];
    for (var di = 0; di < dZ.length; di++) {
      var dm = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), bDomeMat);
      dm.position.set(0, bh + 0.7, dZ[di]);
      g.add(dm);
    }

    for (var az = -7.0; az <= 7.01; az += 3.5) {
      var archGlow = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.2, 1.8), bGlowMat);
      archGlow.position.set(3.05, 2.6, az);
      g.add(markNight(archGlow));
    }

    if (isBazaar) {
      var fGeo = new THREE.SphereGeometry(0.2, 6, 5);
      var fMat = new THREE.MeshBasicMaterial({ color: 0xffe082 });
      for (var fz = -8.0; fz <= 8.01; fz += 2.0) {
        var fBulb = new THREE.Mesh(fGeo, fMat);
        fBulb.position.set(3.25, 5.1, fz);
        g.add(markNight(fBulb));
      }
    }

    return g;
  }

  // -------------------- LAMP BUILDER --------------------
  function buildLamp(THREE, style) {
    var g = new THREE.Group();
    var st = style || 'heritage';

    if (st === 'modern') {
      var poleMat = new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.4, metalness: 0.78 });
      var glowMat = new THREE.MeshBasicMaterial({ color: 0x8cf0ff });
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8), poleMat);
      pole.position.y = 3.1;
      g.add(pole);
      var arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.14), poleMat);
      arm.position.set(0.65, 6.1, 0);
      g.add(arm);
      var head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 0.34), glowMat);
      head.position.set(1.22, 6.0, 0);
      g.add(head);
      return g;
    }

    if (st === 'mughal') {
      var mMat = new THREE.MeshStandardMaterial({ color: 0x6e2a20, roughness: 0.7 });
      var brassMat = new THREE.MeshStandardMaterial({ color: 0xc9963a, roughness: 0.4, metalness: 0.7 });
      var mGlow = new THREE.MeshBasicMaterial({ color: 0xffe08a });
      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.8, 8), mMat);
      plinth.position.y = 0.4;
      g.add(plinth);
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.2, 8), brassMat);
      shaft.position.y = 3.4;
      g.add(shaft);
      var cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.55, 8), brassMat);
      cap.position.y = 6.55;
      g.add(cap);
      var globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mGlow);
      globe.position.y = 6.1;
      g.add(globe);
      return g;
    }

    // Default 'heritage' / 'bazaar' Mall Road brass & iron globe lamp
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x202724, roughness: 0.55, metalness: 0.7 });
    var hGlowColor = st === 'bazaar' ? 0xffbb52 : 0xffe29c;
    var hGlow = new THREE.MeshBasicMaterial({ color: hGlowColor });

    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.9, 8), ironMat);
    base.position.y = 0.45;
    g.add(base);
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.9, 8), ironMat);
    post.position.y = 3.35;
    g.add(post);
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.25, 8), ironMat);
    collar.position.y = 5.75;
    g.add(collar);
    var orb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), hGlow);
    orb.position.y = 6.15;
    g.add(orb);

    return g;
  }

  // -------------------- LANDMARK BUILDERS --------------------
  function buildBadshahi(THREE) {
    var g = new THREE.Group();
    var sandTex = makeBrickTexture(THREE, '#8b2f24', '#c99781', true);
    var sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.85 });
    var marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.38, metalness: 0.08 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xdfb988, roughness: 0.55 });
    var darkArch = new THREE.MeshBasicMaterial({ color: 0x2b120e });

    // Raised courtyard platform
    var base = new THREE.Mesh(new THREE.BoxGeometry(36, 3.2, 22), sandMat);
    base.position.y = 1.6;
    g.add(base);

    // Main prayer hall facade
    var hall = new THREE.Mesh(new THREE.BoxGeometry(26, 11.5, 11), sandMat);
    hall.position.set(0, 8.95, -2.5);
    g.add(hall);

    // Central grand pishtaq arch
    var pishtaq = new THREE.Mesh(new THREE.BoxGeometry(10.5, 14.5, 12.2), sandMat);
    pishtaq.position.set(0, 10.45, -2.2);
    g.add(pishtaq);

    var archInset = new THREE.Mesh(new THREE.BoxGeometry(6.8, 9.2, 0.5), darkArch);
    archInset.position.set(0, 8.0, 3.9);
    g.add(archInset);

    var pishtaqTrim = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.7, 12.6), marbleMat);
    pishtaqTrim.position.set(0, 17.8, -2.2);
    g.add(pishtaqTrim);

    // Three white marble bulbous domes
    var domeSpecs = [
      { x: 0, y: 18.2, r: 4.5, sy: 1.15 },
      { x: -8.8, y: 16.0, r: 3.1, sy: 1.1 },
      { x: 8.8, y: 16.0, r: 3.1, sy: 1.1 }
    ];
    for (var i = 0; i < domeSpecs.length; i++) {
      var ds = domeSpecs[i];
      var drum = new THREE.Mesh(new THREE.CylinderGeometry(ds.r * 0.85, ds.r * 0.9, 1.8, 12), marbleMat);
      drum.position.set(ds.x, ds.y - 1.2, -2.5);
      g.add(drum);

      var dome = new THREE.Mesh(new THREE.SphereGeometry(ds.r, 14, 10), marbleMat);
      dome.scale.set(1, ds.sy, 1);
      dome.position.set(ds.x, ds.y + 1.1, -2.5);
      g.add(dome);

      var finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 6), trimMat);
      finial.position.set(ds.x, ds.y + ds.r * ds.sy + 1.8, -2.5);
      g.add(finial);
    }

    // Four tall corner minarets
    var mx = [-16.5, 16.5], mz = [-9.5, 9.5];
    for (var xi = 0; xi < mx.length; xi++) {
      for (var zi = 0; zi < mz.length; zi++) {
        var minaret = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.7, 25, 10), sandMat);
        minaret.position.set(mx[xi], 15.5, mz[zi]);
        g.add(minaret);

        var ring = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.7, 10), marbleMat);
        ring.position.set(mx[xi], 26.8, mz[zi]);
        g.add(ring);

        var cap = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 8), marbleMat);
        cap.position.set(mx[xi], 28.4, mz[zi]);
        g.add(cap);
      }
    }

    return g;
  }

  function buildMinar(THREE) {
    var g = new THREE.Group();
    var latticeTex = makeLatticeTexture(THREE);
    var concreteMat = new THREE.MeshStandardMaterial({ color: 0xded9cf, roughness: 0.7 });
    var latticeMat = new THREE.MeshStandardMaterial({ map: latticeTex, roughness: 0.75 });
    var marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.45 });
    var greenMat = new THREE.MeshStandardMaterial({ color: 0x1e5c35, roughness: 0.85 });
    var goldMat = new THREE.MeshBasicMaterial({ color: 0xf5cf6e });

    // Raised octagonal garden plinth
    var plinth = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12.2, 2.2, 10), greenMat);
    plinth.position.y = 1.1;
    g.add(plinth);

    // Floral base petals (iconic Minar-e-Pakistan lotus petals)
    var petalGeo = new THREE.ConeGeometry(2.1, 7.6, 5);
    for (var i = 0; i < 10; i++) {
      var ang = (i / 10) * Math.PI * 2;
      var petal = new THREE.Mesh(petalGeo, marbleMat);
      petal.position.set(Math.cos(ang) * 4.4, 5.2, Math.sin(ang) * 4.4);
      petal.rotation.z = -Math.cos(ang) * 0.42;
      petal.rotation.x = Math.sin(ang) * 0.42;
      g.add(petal);
    }

    // Tapering concrete lattice shaft
    var shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 4.2, 14, 10), latticeMat);
    shaft1.position.y = 10.5;
    g.add(shaft1);

    var balcony1 = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 2.8, 1.1, 10), concreteMat);
    balcony1.position.y = 17.5;
    g.add(balcony1);

    var shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 2.2, 16, 10), latticeMat);
    shaft2.position.y = 26.0;
    g.add(shaft2);

    var topBalcony = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.5, 0.9, 10), marbleMat);
    topBalcony.position.y = 34.2;
    g.add(topBalcony);

    var capDome = new THREE.Mesh(new THREE.SphereGeometry(1.25, 10, 8), marbleMat);
    capDome.scale.set(1, 1.4, 1);
    capDome.position.y = 35.8;
    g.add(capDome);

    var spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 3.6, 6), goldMat);
    spire.position.y = 38.6;
    g.add(spire);

    return g;
  }

  function buildClockTower(THREE) {
    var g = new THREE.Group();
    var brickTex = makeBrickTexture(THREE, '#8f3023', '#dfc6a8', false);
    var brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xf1dec2, roughness: 0.72 });
    var domeMat = new THREE.MeshStandardMaterial({ color: 0x3b6e58, roughness: 0.45, metalness: 0.35 });
    var clockTex = makeClockTexture(THREE);
    var clockMat = new THREE.MeshBasicMaterial({ map: clockTex });

    var base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.2, 7.2), brickMat);
    base.position.y = 2.6;
    g.add(base);

    var mid = new THREE.Mesh(new THREE.BoxGeometry(5.6, 12.0, 5.6), brickMat);
    mid.position.y = 11.2;
    g.add(mid);

    var ledge = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.7, 6.3), trimMat);
    ledge.position.y = 17.4;
    g.add(ledge);

    var clockBox = new THREE.Mesh(new THREE.BoxGeometry(5.0, 4.4, 5.0), trimMat);
    clockBox.position.y = 19.8;
    g.add(clockBox);

    // Clock faces on all 4 sides
    var faceGeo = new THREE.CircleGeometry(1.55, 16);
    var offsets = [
      { x: 0, z: 2.55, ry: 0 },
      { x: 0, z: -2.55, ry: Math.PI },
      { x: 2.55, z: 0, ry: Math.PI / 2 },
      { x: -2.55, z: 0, ry: -Math.PI / 2 }
    ];
    for (var i = 0; i < offsets.length; i++) {
      var o = offsets[i];
      var f = new THREE.Mesh(faceGeo, clockMat);
      f.position.set(o.x, 19.8, o.z);
      f.rotation.y = o.ry;
      g.add(f);
    }

    var cupola = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), domeMat);
    cupola.position.y = 22.0;
    g.add(cupola);

    var spire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.8, 6), trimMat);
    spire.position.y = 25.0;
    g.add(spire);

    return g;
  }

  function buildEmpress(THREE) {
    var g = new THREE.Group();
    var brickTex = makeBrickTexture(THREE, '#923526', '#e4cca9', true);
    var brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.85 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xf0dec4, roughness: 0.72 });
    var domeMat = new THREE.MeshStandardMaterial({ color: 0x3b6e58, roughness: 0.45, metalness: 0.35 });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xffc062 });

    // Wide Indo-Saracenic hall
    var hall = new THREE.Mesh(new THREE.BoxGeometry(24, 9.2, 10), brickMat);
    hall.position.y = 4.6;
    g.add(hall);

    var cornice = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.7, 10.6), trimMat);
    cornice.position.y = 9.4;
    g.add(cornice);

    // Central raised pavilion & dome
    var center = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.2, 9.0), brickMat);
    center.position.y = 11.4;
    g.add(center);

    var mainDome = new THREE.Mesh(new THREE.SphereGeometry(3.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.68), domeMat);
    mainDome.position.y = 13.8;
    g.add(mainDome);

    // Side domed turrets
    var tx = [-10.2, 10.2];
    for (var i = 0; i < tx.length; i++) {
      var turret = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.55, 11.8, 8), brickMat);
      turret.position.set(tx[i], 5.9, 3.8);
      g.add(turret);
      var tDome = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68), domeMat);
      tDome.position.set(tx[i], 11.9, 3.8);
      g.add(tDome);
    }

    // Lit arched arcade bays
    for (var b = -8; b <= 8; b += 4) {
      var arch = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.4, 0.35), glowMat);
      arch.position.set(b, 2.8, 5.05);
      g.add(arch);
    }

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
