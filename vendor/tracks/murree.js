/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/murree.js
 * Track detail module: Murree — Mall Road Hill Climb (RAIN / misty highland)
 * Compatible with Three.js 0.149.0 (UMD/IIFE, zero external dependencies).
 * Every procedural CanvasTexture is marked tex._nfsOwned = true for cleanup.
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

  function createOwnedTexture(T, cv) {
    var tex = new T.CanvasTexture(cv); if (T.sRGBEncoding !== undefined) tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    tex._nfsOwned = true;
    return tex;
  }

  function makeCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  }

  // Compact <=256px procedural signage texture (facing -Z via rotation.y = Math.PI)
  function makeSignTex(T, title, subtitle, opts) {
    opts = opts || {};
    var cv = makeCanvas(256, 128);
    var c = cv.getContext('2d');
    var bg = opts.bg || '#193b2d';
    var border = opts.border || '#f2e8cf';
    var accent = opts.accent || '#ffb347';
    var fg = opts.fg || '#f6f1e4';
    var subFg = opts.subFg || '#ffe0a3';

    c.fillStyle = bg;
    c.fillRect(0, 0, 256, 128);

    // Subtle rain streaks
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
  }

  // Bold yellow/black hairpin warning diamond texture (128x128)
  function makeHairpinTex(T, seed) {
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
    if (seed % 2 === 0) {
      // Hairpin curve glyph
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
      // Slippery road / wavy skid marks
      c.moveTo(44, 26);
      c.bezierCurveTo(26, 50, 62, 74, 42, 102);
      c.moveTo(84, 26);
      c.bezierCurveTo(66, 50, 102, 74, 82, 102);
      c.stroke();
    }
    return createOwnedTexture(T, cv);
  }

  // Reflective hazard chevron texture (128x64)
  function makeChevronTex(T) {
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
  }

  // Wet stone masonry texture (128x128)
  function makeStoneTex(T, baseHex, mortarHex) {
    var cv = makeCanvas(128, 128);
    var c = cv.getContext('2d');
    c.fillStyle = mortarHex || '#272f30';
    c.fillRect(0, 0, 128, 128);
    var shades = [baseHex || '#4e595a', '#434d4e', '#5a6462', '#3c4648'];
    for (var row = 0; row < 4; row++) {
      var off = (row % 2) * 16;
      for (var col = -1; col < 5; col++) {
        c.fillStyle = shades[(row * 5 + col + 4) % shades.length];
        c.fillRect(col * 32 + off + 2, row * 32 + 2, 28, 28);
        // Subtle moss dampness on lower edges
        c.fillStyle = 'rgba(42,74,48,0.22)';
        c.fillRect(col * 32 + off + 2, row * 32 + 22, 28, 8);
      }
    }
    var tex = createOwnedTexture(T, cv);
    tex.wrapS = T.RepeatWrapping;
    tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  // Pakistan / Murree wet hanging flag texture (128x80)
  function makeFlagTex(T, variant) {
    var cv = makeCanvas(128, 80);
    var c = cv.getContext('2d');
    if (variant % 3 === 0) {
      // Pakistani flag (slightly damp deep tones)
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
    } else if (variant % 3 === 1) {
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
  }

  // Glowing amber stained-glass church window texture (64x128)
  function makeStainedGlassTex(T) {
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
  }

  // Warm soft glow halo texture (64x64) for fog lamps & beacons
  function makeGlowTex(T, innerColor, midColor) {
    var cv = makeCanvas(64, 64);
    var c = cv.getContext('2d');
    var g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, innerColor || 'rgba(255,220,130,0.92)');
    g.addColorStop(0.35, midColor || 'rgba(255,165,65,0.40)');
    g.addColorStop(1, 'rgba(255,140,40,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return createOwnedTexture(T, cv);
  }

  // Red-white striped barrier texture (128x32)
  function makeBarrierTex(T) {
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
  }

  var BILLBOARD_COPY = [
    ['MALL ROAD', 'MURREE 7,500 FT'],
    ['LOWER TOPA', 'SLIPPERY ROAD'],
    ['SUNNY BANK', 'HILLSIDE COTTAGES'],
    ['KASHMIR POINT', 'SCENIC RIDGE'],
    ['PINDI POINT', 'CHAIRLIFT CREST'],
    ['GARAM CHAI & PAKORAY', 'OPEN IN THE RAIN']
  ];

  // --------------------------------------------------------------------------
  // Lamp builder: Misty wrought-iron colonial hill-station lamp & fog beacon
  // --------------------------------------------------------------------------
  function buildLamp(THREE, style, ctx) {
    var T = getTHREE(THREE, ctx);
    var g = new T.Group();
    var isFog = (style === 'fog');

    var ironMat = new T.MeshStandardMaterial({
      color: isFog ? 0x262f33 : 0x1e2528,
      metalness: 0.65,
      roughness: 0.45
    });
    var glassColor = isFog ? 0xff9f38 : 0xffcf70;
    var glassMat = new T.MeshBasicMaterial({ color: glassColor });

    // Fluted cast-iron base plinth
    var plinth = new T.Mesh(new T.CylinderGeometry(0.22, 0.32, 0.72, 6), ironMat);
    plinth.position.y = 0.36;
    g.add(plinth);

    var collar = new T.Mesh(new T.CylinderGeometry(0.16, 0.24, 0.22, 6), ironMat);
    collar.position.y = 0.80;
    g.add(collar);

    // Tapered dark pole
    var poleH = isFog ? 5.6 : 5.2;
    var pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.11, poleH, 7), ironMat);
    pole.position.y = 0.72 + poleH * 0.5;
    g.add(pole);

    // Yellow warning collar band on fog beacons
    if (isFog) {
      var band = new T.Mesh(
        new T.CylinderGeometry(0.095, 0.102, 0.55, 7),
        new T.MeshBasicMaterial({ color: 0xf2b705 })
      );
      band.position.y = 2.6;
      g.add(band);
    }

    var topY = 0.72 + poleH;

    // Scrolled colonial arm curving over the road (+X side or forward slight offset)
    var armLen = isFog ? 1.15 : 1.35;
    var arm = new T.Mesh(new T.BoxGeometry(armLen, 0.08, 0.08), ironMat);
    arm.position.set(armLen * 0.45, topY - 0.12, 0);
    arm.rotation.z = 0.14;
    g.add(arm);

    var brace = new T.Mesh(new T.BoxGeometry(0.9, 0.05, 0.05), ironMat);
    brace.position.set(0.35, topY - 0.48, 0);
    brace.rotation.z = 0.75;
    g.add(brace);

    var lx = armLen * 0.9;
    var ly = topY - 0.30;

    // Victorian hexagonal lantern cap + glass globe + finial
    var cap = new T.Mesh(new T.ConeGeometry(0.34, 0.28, 6), ironMat);
    cap.position.set(lx, ly + 0.28, 0);
    g.add(cap);

    var lantern = new T.Mesh(new T.CylinderGeometry(0.18, 0.14, 0.36, 6), glassMat);
    lantern.position.set(lx, ly, 0);
    g.add(lantern);

    var baseRim = new T.Mesh(new T.CylinderGeometry(0.16, 0.08, 0.12, 6), ironMat);
    baseRim.position.set(lx, ly - 0.22, 0);
    g.add(baseRim);

    // Warm amber fog glow halo sprite
    var glowTex = makeGlowTex(
      T,
      isFog ? 'rgba(255,190,85,0.95)' : 'rgba(255,226,145,0.88)',
      isFog ? 'rgba(255,130,30,0.42)' : 'rgba(255,175,70,0.34)'
    );
    var glowMat = new T.SpriteMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
    });
    var halo = new T.Sprite(glowMat);
    var haloSize = isFog ? 3.8 : 3.1;
    halo.scale.set(haloSize, haloSize, 1);
    halo.position.set(lx, ly, 0);
    g.add(halo);

    g.userData.kind = 'lamp';
    g.userData.style = style || 'colonial';
    return g;
  }

  // --------------------------------------------------------------------------
  // Prop builders
  // --------------------------------------------------------------------------
  function buildPine(T, seed, isCedar) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var scaleH = isCedar ? (1.28 + (h % 25) * 0.014) : (0.95 + (h % 22) * 0.012);

    var trunkMat = new T.MeshLambertMaterial({ color: isCedar ? 0x2b211a : 0x38281e });
    var trunkH = (isCedar ? 6.2 : 4.2) * scaleH;
    var trunk = new T.Mesh(new T.CylinderGeometry(0.16, 0.34, trunkH, 7), trunkMat);
    trunk.position.y = trunkH * 0.5;
    trunk.rotation.z = ((h % 5) - 2) * 0.018;
    g.add(trunk);

    var foliageColors = isCedar
      ? [0x152f28, 0x1b3b30, 0x214738, 0x122620]
      : [0x1c3d2a, 0x234c34, 0x2b593c, 0x183424];
    var tiers = isCedar ? 5 : 4;
    var baseY = isCedar ? 2.8 * scaleH : 2.2 * scaleH;
    var stepY = isCedar ? 1.55 * scaleH : 1.35 * scaleH;

    for (var i = 0; i < tiers; i++) {
      var t = i / (tiers - 1);
      var rad = (isCedar ? (3.1 - t * 1.95) : (2.35 - t * 1.35)) * (0.92 + (h % 7) * 0.02);
      var coneH = isCedar ? (2.1 - t * 0.5) : (2.5 - t * 0.45);
      var mat = new T.MeshLambertMaterial({ color: foliageColors[(i + h) % foliageColors.length] });
      var cone = new T.Mesh(new T.ConeGeometry(rad, coneH, 7), mat);
      cone.position.y = baseY + i * stepY;
      cone.rotation.y = (i * 0.7) + (h % 10) * 0.1;
      g.add(cone);
    }
    return g;
  }

  function buildCottage(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var greenRoof = (h % 2 === 0);
    var roofColor = greenRoof ? 0x1d4f3a : 0x7c2924;

    var stoneTex = makeStoneTex(T, '#59605e', '#2d3334');
    var wallMat = new T.MeshLambertMaterial({ map: stoneTex });
    var roofMat = new T.MeshStandardMaterial({ color: roofColor, metalness: 0.35, roughness: 0.55 });
    var trimMat = new T.MeshLambertMaterial({ color: 0xdad2c0 });
    var winMat = new T.MeshBasicMaterial({ color: 0xffba52 });

    // Stone plinth foundation
    var plinth = new T.Mesh(new T.BoxGeometry(6.6, 0.7, 5.2), new T.MeshLambertMaterial({ color: 0x3b4244 }));
    plinth.position.y = 0.35;
    g.add(plinth);

    // Main cottage body
    var body = new T.Mesh(new T.BoxGeometry(6.0, 3.1, 4.6), wallMat);
    body.position.y = 2.25;
    g.add(body);

    // Steep-pitched colonial tin roof (triangular prism via 4-sided cone)
    var roof = new T.Mesh(new T.ConeGeometry(4.65, 2.8, 4), roofMat);
    roof.scale.set(1.08, 1.0, 0.88);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 5.15;
    g.add(roof);

    // Stone chimney
    var chimney = new T.Mesh(new T.BoxGeometry(0.7, 2.2, 0.7), wallMat);
    chimney.position.set(1.9, 5.4, 0.5);
    g.add(chimney);
    var cap = new T.Mesh(new T.BoxGeometry(0.92, 0.16, 0.92), trimMat);
    cap.position.set(1.9, 6.55, 0.5);
    g.add(cap);

    // Wooden verandah porch facing -Z (toward road)
    var porchDeck = new T.Mesh(new T.BoxGeometry(6.2, 0.22, 1.4), new T.MeshLambertMaterial({ color: 0x453528 }));
    porchDeck.position.set(0, 0.72, -2.85);
    g.add(porchDeck);
    var porchRoof = new T.Mesh(new T.BoxGeometry(6.4, 0.16, 1.6), roofMat);
    porchRoof.position.set(0, 2.85, -2.9);
    porchRoof.rotation.x = -0.22;
    g.add(porchRoof);
    for (var px = -2.6; px <= 2.61; px += 2.6) {
      var post = new T.Mesh(new T.BoxGeometry(0.16, 2.1, 0.16), trimMat);
      post.position.set(px, 1.82, -3.45);
      g.add(post);
    }

    // Warm lit amber windows facing -Z
    var door = new T.Mesh(new T.BoxGeometry(0.95, 1.75, 0.12), new T.MeshLambertMaterial({ color: 0x3f2719 }));
    door.position.set(0, 1.62, -2.31);
    g.add(door);
    for (var wx = -1.75; wx <= 1.76; wx += 3.5) {
      var frame = new T.Mesh(new T.BoxGeometry(1.15, 1.15, 0.12), trimMat);
      frame.position.set(wx, 2.25, -2.31);
      g.add(frame);
      var pane = new T.Mesh(new T.PlaneGeometry(0.92, 0.92), winMat);
      pane.position.set(wx, 2.25, -2.38);
      pane.rotation.y = Math.PI;
      g.add(pane);
    }
    return g;
  }

  function buildDhaba(T, seed) {
    var g = new T.Group();
    var stoneMat = new T.MeshLambertMaterial({ color: 0x3f3c38 });
    var woodMat = new T.MeshLambertMaterial({ color: 0x4a3322 });
    var awningMat = new T.MeshStandardMaterial({ color: (seed % 2 === 0) ? 0x1d4f3d : 0x7a2b25, roughness: 0.65, metalness: 0.25 });
    var warmGlow = new T.MeshBasicMaterial({ color: 0xffba52 });

    // Solid rain-soaked booth structure
    var base = new T.Mesh(new T.BoxGeometry(5.8, 2.8, 3.6), stoneMat);
    base.position.y = 1.4;
    g.add(base);

    // Warm glowing open counter recess facing -Z
    var interior = new T.Mesh(new T.PlaneGeometry(4.8, 1.7), warmGlow);
    interior.position.set(0, 1.72, -1.82);
    interior.rotation.y = Math.PI;
    g.add(interior);

    // Wooden counter shelf
    var counter = new T.Mesh(new T.BoxGeometry(5.2, 0.18, 0.72), woodMat);
    counter.position.set(0, 0.95, -2.02);
    g.add(counter);

    // Slanted tin awning sheltering customers
    var awning = new T.Mesh(new T.BoxGeometry(6.6, 0.22, 4.9), awningMat);
    awning.position.set(0, 3.05, -0.45);
    awning.rotation.x = -0.18;
    g.add(awning);

    // Supporting front posts
    for (var sx = -2.6; sx <= 2.61; sx += 5.2) {
      var post = new T.Mesh(new T.BoxGeometry(0.16, 2.75, 0.16), woodMat);
      post.position.set(sx, 1.38, -2.45);
      g.add(post);
    }

    // Hanging overhead sign "GARAM CHAI & PAKORAY"
    var signTex = makeSignTex(T, 'GARAM CHAI & PAKORAY', 'MALL ROAD · MURREE', {
      bg: '#2c1710',
      accent: '#ffb347',
      border: '#ffd685',
      fg: '#fff2d0',
      subFg: '#ffbe55'
    });
    var sign = new T.Mesh(new T.PlaneGeometry(4.8, 1.05), new T.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 3.55, -2.55);
    sign.rotation.y = Math.PI;
    g.add(sign);

    // Warm fairy-light bulbs under the awning
    var bulbMat = new T.MeshBasicMaterial({ color: 0xffd06e });
    for (var i = -2; i <= 2; i++) {
      var bulb = new T.Mesh(new T.SphereGeometry(0.13, 6, 6), bulbMat);
      bulb.position.set(i * 1.15, 2.62, -2.48);
      g.add(bulb);
    }

    // Subtle steaming chai halo sprite
    var glow = new T.Sprite(new T.SpriteMaterial({
      map: makeGlowTex(T, 'rgba(255,215,120,0.65)', 'rgba(255,155,45,0.22)'),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
    }));
    glow.scale.set(4.5, 2.4, 1);
    glow.position.set(0, 1.85, -2.15);
    g.add(glow);

    return g;
  }

  function buildStall(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var tarpColors = [0x1c5c4a, 0x8f2d28, 0x244a75, 0x9c651c];
    var tarpColor = tarpColors[h % tarpColors.length];

    var woodMat = new T.MeshLambertMaterial({ color: 0x4c3624 });
    var darkMat = new T.MeshLambertMaterial({ color: 0x2d241c });
    var tarpMat = new T.MeshLambertMaterial({ color: tarpColor, side: T.DoubleSide });

    // Wooden kiosk base
    var base = new T.Mesh(new T.BoxGeometry(3.8, 1.0, 2.2), woodMat);
    base.position.y = 0.5;
    g.add(base);

    // Back wall panel
    var back = new T.Mesh(new T.BoxGeometry(3.8, 2.4, 0.2), darkMat);
    back.position.set(0, 1.2, 1.0);
    g.add(back);

    // 4 corner posts
    for (var px = -1.75; px <= 1.76; px += 3.5) {
      for (var pz = -0.95; pz <= 0.96; pz += 1.9) {
        var post = new T.Mesh(new T.BoxGeometry(0.14, 2.55, 0.14), woodMat);
        post.position.set(px, 1.28, pz);
        g.add(post);
      }
    }

    // Slanted rain-soaked tarp awning
    var roof = new T.Mesh(new T.BoxGeometry(4.4, 0.12, 3.1), tarpMat);
    roof.position.set(0, 2.65, -0.2);
    roof.rotation.x = -0.22;
    g.add(roof);

    // Warm single hanging bulb
    var bulb = new T.Mesh(new T.SphereGeometry(0.14, 6, 6), new T.MeshBasicMaterial({ color: 0xffd270 }));
    bulb.position.set(0, 2.25, -0.8);
    g.add(bulb);

    // Stacked display crates
    var crateMat = new T.MeshLambertMaterial({ color: 0x7b5332 });
    for (var cx = -1.1; cx <= 1.11; cx += 1.1) {
      var crate = new T.Mesh(new T.BoxGeometry(0.8, 0.42, 0.6), crateMat);
      crate.position.set(cx, 1.21, -0.4);
      g.add(crate);
    }

    // Small shop banner
    var labels = [['MALL ROAD', 'SOUVENIRS'], ['PINDI POINT', 'HOT CORN'], ['SUNNY BANK', 'GENERAL STORE']];
    var pick = labels[h % labels.length];
    var tex = makeSignTex(T, pick[0], pick[1], { bg: '#1e2c32', accent: '#ffb347', border: '#e5dfd0' });
    var banner = new T.Mesh(new T.PlaneGeometry(3.4, 0.72), new T.MeshBasicMaterial({ map: tex }));
    banner.position.set(0, 2.95, -1.62);
    banner.rotation.y = Math.PI;
    g.add(banner);

    return g;
  }

  function buildWire(T) {
    var g = new T.Group();
    var woodMat = new T.MeshLambertMaterial({ color: 0x3b2c1e });
    var ironMat = new T.MeshLambertMaterial({ color: 0x2a2f34 });
    var wireMat = new T.MeshBasicMaterial({ color: 0x161a1e });

    // Wooden hillside utility pole
    var pole = new T.Mesh(new T.CylinderGeometry(0.12, 0.19, 7.6, 6), woodMat);
    pole.position.y = 3.8;
    g.add(pole);

    // Cross-arm
    var arm = new T.Mesh(new T.BoxGeometry(2.6, 0.14, 0.14), ironMat);
    arm.position.set(0, 7.0, 0);
    g.add(arm);

    // Ceramic insulators
    var insMat = new T.MeshLambertMaterial({ color: 0xc2d0d4 });
    for (var ix = -1.0; ix <= 1.01; ix += 1.0) {
      var ins = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.22, 6), insMat);
      ins.position.set(ix, 7.18, 0);
      g.add(ins);

      // Overhead sagging cable segment running along Z
      var cable = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 11.0), wireMat);
      cable.position.set(ix, 7.12, 0);
      g.add(cable);
    }
    return g;
  }

  function buildSign(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var postMat = new T.MeshStandardMaterial({ color: 0x3b4248, metalness: 0.6, roughness: 0.5 });

    var isWarning = (h % 2 === 0);
    if (isWarning) {
      var post = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 2.9, 6), postMat);
      post.position.y = 1.45;
      g.add(post);

      var back = new T.Mesh(new T.BoxGeometry(1.45, 1.45, 0.1), postMat);
      back.position.set(0, 3.05, 0);
      back.rotation.z = Math.PI / 4;
      g.add(back);

      var tex = makeHairpinTex(T, h);
      var face = new T.Mesh(new T.PlaneGeometry(1.36, 1.36), new T.MeshBasicMaterial({ map: tex }));
      face.position.set(0, 3.05, -0.06);
      face.rotation.set(0, Math.PI, Math.PI / 4);
      g.add(face);
    } else {
      for (var sx = -1.0; sx <= 1.01; sx += 2.0) {
        var p = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 3.2, 6), postMat);
        p.position.set(sx, 1.6, 0);
        g.add(p);
      }
      var signOpts = [
        ['LOWER TOPA', 'SLIPPERY ROAD'],
        ['SUNNY BANK', 'MURREE 7,500 FT'],
        ['KASHMIR POINT', 'SLOW · FOG'],
        ['PINDI POINT', 'CHAIRLIFT AHEAD']
      ];
      var pick = signOpts[(h >>> 1) % signOpts.length];
      var plate = new T.Mesh(new T.BoxGeometry(3.1, 1.45, 0.12), postMat);
      plate.position.set(0, 3.15, 0);
      g.add(plate);

      var sTex = makeSignTex(T, pick[0], pick[1], {
        bg: '#174231',
        border: '#f4efe2',
        accent: '#f2b705'
      });
      var sFace = new T.Mesh(new T.PlaneGeometry(2.96, 1.32), new T.MeshBasicMaterial({ map: sTex }));
      sFace.position.set(0, 3.15, -0.08);
      sFace.rotation.y = Math.PI;
      g.add(sFace);
    }
    return g;
  }

  function buildBarrier(T, seed) {
    var g = new T.Group();
    var postMat = new T.MeshStandardMaterial({ color: 0x3b4146, metalness: 0.6, roughness: 0.5 });

    // Stanchions
    for (var sx = -1.8; sx <= 1.81; sx += 1.8) {
      var p = new T.Mesh(new T.BoxGeometry(0.14, 1.15, 0.14), postMat);
      p.position.set(sx, 0.58, 0);
      g.add(p);
    }

    // Red-white guard rail
    var barTex = makeBarrierTex(T);
    var rail = new T.Mesh(new T.BoxGeometry(4.2, 0.36, 0.16), new T.MeshBasicMaterial({ map: barTex }));
    rail.position.set(0, 0.88, 0);
    g.add(rail);

    // Reflective yellow/black hazard chevron plate on ends
    if (seed % 2 === 0) {
      var chev = new T.Mesh(
        new T.PlaneGeometry(1.1, 0.55),
        new T.MeshBasicMaterial({ map: makeChevronTex(T) })
      );
      chev.position.set(0, 1.42, -0.10);
      chev.rotation.y = Math.PI;
      g.add(chev);
    }
    return g;
  }

  function buildWall(T) {
    var g = new T.Group();
    var stoneTex = makeStoneTex(T, '#4c5758', '#22282a');
    var wallMat = new T.MeshLambertMaterial({ map: stoneTex });
    var capMat = new T.MeshLambertMaterial({ color: 0x626b6c });

    var body = new T.Mesh(new T.BoxGeometry(1.15, 2.1, 6.2), wallMat);
    body.position.y = 1.05;
    g.add(body);

    var cap = new T.Mesh(new T.BoxGeometry(1.38, 0.24, 6.35), capMat);
    cap.position.y = 2.18;
    g.add(cap);

    // Buttress piers
    for (var pz = -2.4; pz <= 2.41; pz += 4.8) {
      var pier = new T.Mesh(new T.BoxGeometry(1.5, 2.4, 0.72), wallMat);
      pier.position.set(0, 1.2, pz);
      g.add(pier);
    }
    return g;
  }

  function buildViewShelter(T) {
    var g = new T.Group();
    var stoneMat = new T.MeshLambertMaterial({ color: 0x4b5454 });
    var woodMat = new T.MeshLambertMaterial({ color: 0x523724 });
    var roofMat = new T.MeshStandardMaterial({ color: 0x1b4d38, roughness: 0.55, metalness: 0.3 });

    // Raised stone platform
    var base = new T.Mesh(new T.BoxGeometry(4.4, 0.45, 4.4), stoneMat);
    base.position.y = 0.225;
    g.add(base);

    // Timber corner posts
    for (var px = -1.75; px <= 1.76; px += 3.5) {
      for (var pz = -1.75; pz <= 1.76; pz += 3.5) {
        var post = new T.Mesh(new T.BoxGeometry(0.22, 2.8, 0.22), woodMat);
        post.position.set(px, 1.85, pz);
        g.add(post);
      }
    }

    // Low scenic parapet rail
    var rail = new T.Mesh(new T.BoxGeometry(3.8, 0.16, 0.14), woodMat);
    rail.position.set(0, 1.25, 1.75);
    g.add(rail);

    // Bench facing valley
    var bench = new T.Mesh(new T.BoxGeometry(2.6, 0.16, 0.55), woodMat);
    bench.position.set(0, 0.85, -0.4);
    g.add(bench);

    // Steep green shingled gazebo roof
    var roof = new T.Mesh(new T.ConeGeometry(3.85, 2.1, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.25;
    g.add(roof);

    // Hanging warm amber lantern
    var lamp = new T.Mesh(new T.SphereGeometry(0.18, 6, 6), new T.MeshBasicMaterial({ color: 0xffc660 }));
    lamp.position.set(0, 2.95, 0);
    g.add(lamp);

    return g;
  }

  function buildFlag(T, seed) {
    var g = new T.Group();
    var pole = new T.Mesh(
      new T.CylinderGeometry(0.06, 0.09, 6.2, 6),
      new T.MeshStandardMaterial({ color: 0x3b4448, metalness: 0.65, roughness: 0.45 })
    );
    pole.position.y = 3.1;
    g.add(pole);

    var flagTex = makeFlagTex(T, Math.abs(seed || 0));
    var flag = new T.Mesh(
      new T.PlaneGeometry(2.2, 1.35),
      new T.MeshBasicMaterial({ map: flagTex, side: T.DoubleSide })
    );
    flag.position.set(1.12, 5.45, 0);
    g.add(flag);
    return g;
  }

  function buildBillboard(T, seed) {
    var g = new T.Group();
    var steel = new T.MeshStandardMaterial({ color: 0x30383c, metalness: 0.55, roughness: 0.5 });

    for (var sx = -1.9; sx <= 1.91; sx += 3.8) {
      var p = new T.Mesh(new T.BoxGeometry(0.26, 4.4, 0.26), steel);
      p.position.set(sx, 2.2, 0);
      g.add(p);
    }

    var backing = new T.Mesh(new T.BoxGeometry(6.8, 3.2, 0.24), steel);
    backing.position.set(0, 5.3, 0);
    g.add(backing);

    // Rain hood overhang
    var hood = new T.Mesh(new T.BoxGeometry(7.2, 0.16, 0.85), new T.MeshLambertMaterial({ color: 0x1d4b37 }));
    hood.position.set(0, 6.96, -0.32);
    hood.rotation.x = 0.2;
    g.add(hood);

    var pick = BILLBOARD_COPY[Math.abs(seed || 0) % BILLBOARD_COPY.length];
    var tex = makeSignTex(T, pick[0], pick[1], {
      bg: '#162d28',
      accent: '#ffb347',
      border: '#f0e7d0',
      fg: '#faf3e0',
      subFg: '#ffd280'
    });
    var face = new T.Mesh(new T.PlaneGeometry(6.45, 2.85), new T.MeshBasicMaterial({ map: tex }));
    face.position.set(0, 5.3, -0.14);
    face.rotation.y = Math.PI;
    g.add(face);

    // Warm down-lights under hood
    var bulbMat = new T.MeshBasicMaterial({ color: 0xffcf70 });
    for (var lx = -1.8; lx <= 1.81; lx += 1.8) {
      var b = new T.Mesh(new T.SphereGeometry(0.11, 6, 6), bulbMat);
      b.position.set(lx, 6.8, -0.58);
      g.add(b);
    }
    return g;
  }

  function buildFogBeacon(T) {
    var g = new T.Group();
    var steelMat = new T.MeshStandardMaterial({ color: 0x2d3538, metalness: 0.7, roughness: 0.45 });
    var yellowMat = new T.MeshBasicMaterial({ color: 0xf2b705 });

    var base = new T.Mesh(new T.CylinderGeometry(0.38, 0.52, 0.8, 6), steelMat);
    base.position.y = 0.4;
    g.add(base);

    for (var i = 0; i < 4; i++) {
      var seg = new T.Mesh(
        new T.CylinderGeometry(0.18 - i * 0.02, 0.22 - i * 0.02, 1.35, 6),
        i % 2 === 0 ? steelMat : yellowMat
      );
      seg.position.y = 1.45 + i * 1.35;
      g.add(seg);
    }

    var beacon = new T.Mesh(
      new T.SphereGeometry(0.32, 8, 8),
      new T.MeshBasicMaterial({ color: 0xff8c2b })
    );
    beacon.position.y = 6.55;
    g.add(beacon);

    var halo = new T.Sprite(new T.SpriteMaterial({
      map: makeGlowTex(T, 'rgba(255,165,65,0.95)', 'rgba(255,100,20,0.45)'),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
    }));
    halo.scale.set(5.2, 5.2, 1);
    halo.position.y = 6.55;
    g.add(halo);

    return g;
  }

  // --------------------------------------------------------------------------
  // Hyper-local street-level props (Round 3: dense environments)
  // --------------------------------------------------------------------------
  function tagNight(mesh) {
    mesh.userData.nightEmissive = true;
    return mesh;
  }

  function buildParkedCar(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var variant = h % 3; // 0: Mehran hatch, 1: Corolla sedan, 2: Bolan van
    var bodyColors = [0xd8d6ce, 0x264660, 0x7a2422, 0x3b5c49, 0x454d54];
    var bodyMat = new T.MeshStandardMaterial({
      color: bodyColors[(h >>> 2) % bodyColors.length],
      metalness: 0.35,
      roughness: 0.32
    });
    var glassMat = new T.MeshLambertMaterial({ color: 0x1a2833 });
    var wheelMat = new T.MeshLambertMaterial({ color: 0x15181c });
    var headMat = new T.MeshBasicMaterial({ color: 0xffe4a8 });
    var tailMat = new T.MeshBasicMaterial({ color: 0xd92b2b });

    var len = (variant === 1) ? 4.3 : (variant === 2 ? 3.8 : 3.3);
    var wid = (variant === 1) ? 1.72 : 1.56;
    var bodyH = (variant === 2) ? 1.28 : 0.72;
    var cabinH = (variant === 2) ? 0.62 : 0.58;

    // Lower body
    var chassis = new T.Mesh(new T.BoxGeometry(wid, bodyH, len), bodyMat);
    chassis.position.y = 0.34 + bodyH * 0.5;
    g.add(chassis);

    // Cabin greenhouse
    var cabinLen = (variant === 2) ? len * 0.94 : (variant === 0 ? len * 0.64 : len * 0.54);
    var cabin = new T.Mesh(new T.BoxGeometry(wid - 0.14, cabinH, cabinLen), bodyMat);
    cabin.position.set(0, 0.34 + bodyH + cabinH * 0.48, variant === 2 ? 0 : 0.18);
    g.add(cabin);

    // Dark tinted windows strip
    var win = new T.Mesh(new T.BoxGeometry(wid - 0.1, cabinH * 0.68, cabinLen - 0.12), glassMat);
    win.position.set(0, 0.34 + bodyH + cabinH * 0.52, variant === 2 ? 0 : 0.18);
    g.add(win);

    // Wheels
    var wzOff = len * 0.33;
    var wxOff = wid * 0.46;
    for (var wx = -1; wx <= 1; wx += 2) {
      for (var wz = -1; wz <= 1; wz += 2) {
        var wh = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.2, 8), wheelMat);
        wh.rotation.z = Math.PI / 2;
        wh.position.set(wx * wxOff, 0.32, wz * wzOff);
        g.add(wh);
      }
    }

    // Parking lamps facing -Z / tail lamps facing +Z (nightEmissive)
    for (var lx = -1; lx <= 1; lx += 2) {
      var hl = tagNight(new T.Mesh(new T.BoxGeometry(0.28, 0.16, 0.08), headMat));
      hl.position.set(lx * (wid * 0.32), 0.68, -len * 0.5 - 0.02);
      g.add(hl);
      var tl = tagNight(new T.Mesh(new T.BoxGeometry(0.28, 0.14, 0.08), tailMat));
      tl.position.set(lx * (wid * 0.32), 0.72, len * 0.5 + 0.02);
      g.add(tl);
    }

    // Slight roadside parking angle
    g.rotation.y = ((h % 3) - 1) * 0.04;
    return g;
  }

  function buildOverheadBanner(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var steelMat = new T.MeshStandardMaterial({ color: 0x2b3438, metalness: 0.68, roughness: 0.45 });

    // Dual overhanging steel stanchions spanning a roadside pull-off / arch frame
    for (var sx = -3.8; sx <= 3.81; sx += 7.6) {
      var post = new T.Mesh(new T.CylinderGeometry(0.10, 0.14, 6.1, 6), steelMat);
      post.position.set(sx, 3.05, 0);
      g.add(post);
    }
    var bar = new T.Mesh(new T.BoxGeometry(8.0, 0.16, 0.16), steelMat);
    bar.position.set(0, 5.95, 0);
    g.add(bar);

    var bannerCopy = [
      ['MALL ROAD · 7,500 FT', 'WELCOME TO MURREE'],
      ['DRIVE SLOW · FOG', 'SLIPPERY HILL ROAD'],
      ['GARAM CHAI & PAKORAY', 'LOWER TOPA · SUNNY BANK'],
      ['PINDI POINT', 'CHAIRLIFT & SCENIC RIDGE'],
      ['KASHMIR POINT', 'QUEEN OF HILLS']
    ];
    var pick = bannerCopy[h % bannerCopy.length];
    var accents = ['#ffb347', '#f2b705', '#4ec49b', '#e05a3a'];
    var tex = makeSignTex(T, pick[0], pick[1], {
      bg: (h % 2 === 0) ? '#153b2e' : '#2a1d1c',
      accent: accents[(h >>> 2) % accents.length],
      border: '#f2ead6',
      fg: '#fff6e0',
      subFg: '#ffd280'
    });
    var cloth = new T.Mesh(
      new T.PlaneGeometry(7.2, 1.35),
      new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide })
    );
    cloth.position.set(0, 5.18, -0.04);
    cloth.rotation.y = Math.PI;
    tagNight(cloth);
    g.add(cloth);

    // Warm string lights along the top bar
    var bulbMat = new T.MeshBasicMaterial({ color: 0xffcf70 });
    for (var bx = -3.0; bx <= 3.01; bx += 1.5) {
      var bulb = tagNight(new T.Mesh(new T.SphereGeometry(0.11, 6, 6), bulbMat));
      bulb.position.set(bx, 5.92, -0.22);
      g.add(bulb);
    }
    return g;
  }

  function buildPineCluster(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var offsets = [
      { x: 0, z: 0, cedar: true, s: 1.0 },
      { x: -1.9, z: 1.4, cedar: false, s: 0.78 },
      { x: 1.8, z: -1.2, cedar: false, s: 0.85 }
    ];
    for (var i = 0; i < offsets.length; i++) {
      var o = offsets[i];
      var tree = buildPine(T, seed + i * 31, o.cedar);
      tree.position.set(o.x, 0, o.z);
      tree.scale.set(o.s, o.s, o.s);
      g.add(tree);
    }
    // Wet mossy hillside fern/bush mounds at base
    var bushMat = new T.MeshLambertMaterial({ color: (h % 2 === 0) ? 0x1e4028 : 0x264c2e });
    for (var bi = -1; bi <= 1; bi += 2) {
      var bush = new T.Mesh(new T.DodecahedronGeometry(0.85, 0), bushMat);
      bush.scale.set(1.2, 0.7, 1.0);
      bush.position.set(bi * 1.4, 0.35, bi * 0.9);
      g.add(bush);
    }
    return g;
  }

  function buildWaterTank(T, seed) {
    var g = new T.Group();
    var h = hashSeed(seed);
    var frameMat = new T.MeshStandardMaterial({ color: 0x384146, metalness: 0.65, roughness: 0.5 });
    var tankColor = (h % 2 === 0) ? 0x1c5e8c : 0x2c363b;
    var tankMat = new T.MeshStandardMaterial({ color: tankColor, roughness: 0.45, metalness: 0.15 });

    // Welded steel leg stand
    for (var lx = -0.85; lx <= 0.86; lx += 1.7) {
      for (var lz = -0.85; lz <= 0.86; lz += 1.7) {
        var leg = new T.Mesh(new T.BoxGeometry(0.12, 2.2, 0.12), frameMat);
        leg.position.set(lx, 1.1, lz);
        g.add(leg);
      }
    }
    var deck = new T.Mesh(new T.BoxGeometry(2.1, 0.14, 2.1), frameMat);
    deck.position.y = 2.2;
    g.add(deck);

    var tank = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 1.85, 10), tankMat);
    tank.position.y = 3.18;
    g.add(tank);

    var lid = new T.Mesh(new T.CylinderGeometry(0.42, 0.48, 0.22, 8), tankMat);
    lid.position.y = 4.18;
    g.add(lid);
    return g;
  }

  function buildTransformer(T) {
    var g = new T.Group();
    var woodMat = new T.MeshLambertMaterial({ color: 0x3b2c1e });
    var steelMat = new T.MeshStandardMaterial({ color: 0x2d3538, metalness: 0.72, roughness: 0.45 });
    var insMat = new T.MeshLambertMaterial({ color: 0xbac7cc });

    // Twin H-frame wooden poles
    for (var sx = -0.9; sx <= 0.91; sx += 1.8) {
      var pole = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 7.2, 6), woodMat);
      pole.position.set(sx, 3.6, 0);
      g.add(pole);
    }
    var cross = new T.Mesh(new T.BoxGeometry(2.8, 0.18, 0.22), steelMat);
    cross.position.set(0, 4.1, 0);
    g.add(cross);

    // Steel transformer box
    var box = new T.Mesh(new T.BoxGeometry(1.55, 1.35, 0.95), steelMat);
    box.position.set(0, 4.88, 0);
    g.add(box);

    // Danger yellow warning plate
    var warn = new T.Mesh(
      new T.BoxGeometry(0.55, 0.36, 0.06),
      new T.MeshBasicMaterial({ color: 0xf2b705 })
    );
    warn.position.set(0, 4.85, -0.50);
    g.add(warn);

    // Top ceramic insulators
    var topArm = new T.Mesh(new T.BoxGeometry(3.0, 0.14, 0.14), steelMat);
    topArm.position.set(0, 6.75, 0);
    g.add(topArm);
    for (var ix = -1.1; ix <= 1.11; ix += 1.1) {
      var ins = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.28, 6), insMat);
      ins.position.set(ix, 6.95, 0);
      g.add(ins);
    }
    return g;
  }

  function buildChaiCart(T, seed) {
    var g = new T.Group();
    var woodMat = new T.MeshLambertMaterial({ color: 0x5c3e26 });
    var wheelMat = new T.MeshLambertMaterial({ color: 0x1b1d20 });
    var roofMat = new T.MeshLambertMaterial({ color: (seed % 2 === 0) ? 0x1c5942 : 0x8a2e28 });
    var kettleMat = new T.MeshStandardMaterial({ color: 0xbec4c7, metalness: 0.8, roughness: 0.25 });

    // Handcart bed
    var bed = new T.Mesh(new T.BoxGeometry(2.2, 0.22, 1.25), woodMat);
    bed.position.y = 0.82;
    g.add(bed);

    // Spoked cart wheels
    for (var wx = -0.82; wx <= 0.83; wx += 1.64) {
      var wh = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.12, 8), wheelMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.42, 0.65);
      g.add(wh);
    }

    // Small canopy posts & rain tarp
    for (var px = -0.98; px <= 0.99; px += 1.96) {
      for (var pz = -0.52; pz <= 0.53; pz += 1.04) {
        var p = new T.Mesh(new T.BoxGeometry(0.08, 1.45, 0.08), woodMat);
        p.position.set(px, 1.62, pz);
        g.add(p);
      }
    }
    var tarp = new T.Mesh(new T.BoxGeometry(2.6, 0.12, 1.65), roofMat);
    tarp.position.set(0, 2.38, 0);
    tarp.rotation.x = -0.14;
    g.add(tarp);

    // Steaming metal chai kettle & warm burner glow
    var kettle = new T.Mesh(new T.CylinderGeometry(0.18, 0.24, 0.36, 8), kettleMat);
    kettle.position.set(-0.4, 1.12, 0);
    g.add(kettle);

    var lantern = tagNight(new T.Mesh(
      new T.SphereGeometry(0.15, 6, 6),
      new T.MeshBasicMaterial({ color: 0xffc864 })
    ));
    lantern.position.set(0.55, 2.02, -0.45);
    g.add(lantern);

    var glow = tagNight(new T.Sprite(new T.SpriteMaterial({
      map: makeGlowTex(T, 'rgba(255,220,130,0.72)', 'rgba(255,160,55,0.28)'),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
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

  // --------------------------------------------------------------------------
  // Continuous midground backdrop block (Round 3: gap-free 3-layer world)
  // Wide 18-20m along Z, 10-17m tall; lit windows tagged nightEmissive=true.
  // --------------------------------------------------------------------------
  function buildBackdrop(THREE, zone, ctx) {
    var T = getTHREE(THREE, ctx);
    ctx = ctx || {};
    var side = (ctx.side === 1) ? 1 : -1;
    var seed = (ctx.seed !== undefined ? ctx.seed : ctx.ws) || 0;
    var h = hashSeed(seed + (side > 0 ? 73 : 19));
    var zoneId = (zone && zone.id) || 'lower-topa';
    var g = new T.Group();

    var cliffTex = makeStoneTex(T, '#3f4a4c', '#1e2629');
    var cliffMat = new T.MeshLambertMaterial({ map: cliffTex });
    var darkPineMat = new T.MeshLambertMaterial({ color: 0x162f26 });
    var midPineMat = new T.MeshLambertMaterial({ color: 0x1f3f30 });
    var greenRoofMat = new T.MeshStandardMaterial({ color: 0x1a4a36, roughness: 0.58, metalness: 0.3 });
    var redRoofMat = new T.MeshStandardMaterial({ color: 0x762a24, roughness: 0.58, metalness: 0.3 });
    var winAmberMat = new T.MeshBasicMaterial({ color: 0xffba52 });
    var trimMat = new T.MeshLambertMaterial({ color: 0xd8cfc0 });

    // Face toward the road (-side on X axis)
    var innerX = -side * 3.1;

    if (zoneId === 'mall-road') {
      // Continuous misty colonial hill-station bazaar block (19m along Z)
      var wallH = 8.4 + (h % 3) * 1.1;
      var block = new T.Mesh(new T.BoxGeometry(6.4, wallH, 19.2), cliffMat);
      block.position.set(0, wallH * 0.5, 0);
      g.add(block);

      // Sloped colonial tin roof ridge split into two gabled sections
      for (var rz = -4.8; rz <= 4.81; rz += 9.6) {
        var rMat = ((h + (rz > 0 ? 1 : 0)) % 2 === 0) ? greenRoofMat : redRoofMat;
        var roof = new T.Mesh(new T.ConeGeometry(7.2, 3.6, 4), rMat);
        roof.scale.set(0.82, 1.0, 1.12);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(0, wallH + 1.8, rz);
        g.add(roof);
      }

      // Upper wooden verandah trim band
      var band = new T.Mesh(new T.BoxGeometry(6.7, 0.35, 19.4), trimMat);
      band.position.set(0, 4.4, 0);
      g.add(band);

      // Warm amber shopfront & upper hotel windows facing road
      for (var wz = -7.2; wz <= 7.21; wz += 3.6) {
        var wLo = tagNight(new T.Mesh(new T.PlaneGeometry(2.2, 2.2), winAmberMat));
        wLo.position.set(innerX - side * 0.14, 2.2, wz);
        wLo.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(wLo);

        var wHi = tagNight(new T.Mesh(new T.PlaneGeometry(1.6, 1.7), winAmberMat));
        wHi.position.set(innerX - side * 0.14, 6.2, wz);
        wHi.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(wHi);
      }
    } else if (zoneId === 'sunny-bank' || zoneId === 'pindi-point') {
      // Terraced pine cliff base + stacked colonial stone cottages / hillside lodge
      var terraceH = 4.6 + (h % 2) * 1.4;
      var cliff = new T.Mesh(new T.BoxGeometry(7.6, terraceH, 19.6), cliffMat);
      cliff.position.set(0, terraceH * 0.5, 0);
      g.add(cliff);

      // 2 terraced cottages perched on the slope
      for (var ci = 0; ci < 2; ci++) {
        var cz = (ci === 0) ? -4.8 : 4.8;
        var cw = 5.4;
        var ch = 4.2 + ((h + ci) % 2) * 1.2;
        var body = new T.Mesh(new T.BoxGeometry(cw, ch, 7.6), cliffMat);
        body.position.set(side * 0.4, terraceH + ch * 0.5, cz);
        g.add(body);

        var rf = new T.Mesh(
          new T.ConeGeometry(5.5, 3.0, 4),
          ((h + ci) % 2 === 0) ? greenRoofMat : redRoofMat
        );
        rf.scale.set(0.84, 1.0, 1.08);
        rf.rotation.y = Math.PI / 4;
        rf.position.set(side * 0.4, terraceH + ch + 1.5, cz);
        g.add(rf);

        // Lit amber windows facing road
        for (var offZ = -1.8; offZ <= 1.81; offZ += 3.6) {
          var pane = tagNight(new T.Mesh(new T.PlaneGeometry(1.5, 1.5), winAmberMat));
          pane.position.set(side * 0.4 - side * (cw * 0.5 + 0.06), terraceH + ch * 0.56, cz + offZ);
          pane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          g.add(pane);
        }
      }

      // Tall cedar peaks peeking above & between the cottages
      for (var pz = -8.4; pz <= 8.41; pz += 8.4) {
        var pCone = new T.Mesh(new T.ConeGeometry(3.4, 10.5, 6), (pz === 0) ? midPineMat : darkPineMat);
        pCone.position.set(side * 2.1, terraceH + 5.2, pz);
        g.add(pCone);
      }
    } else {
      // Lower Topa & Kashmir Point: dramatic layered misty pine cliff silhouette
      var baseH = 9.0 + (h % 4) * 1.4;
      var ridge = new T.Mesh(new T.BoxGeometry(7.2, baseH, 20.0), cliffMat);
      ridge.position.set(side * 0.8, baseH * 0.5, 0);
      g.add(ridge);

      // Sloping pine-covered crown peaks (12-17m total height)
      for (var i = -2; i <= 2; i++) {
        var pkH = 6.2 + ((h + i + 5) % 3) * 1.9;
        var rad = 3.6 + ((h + i + 3) % 2) * 0.9;
        var crown = new T.Mesh(new T.ConeGeometry(rad, pkH, 6), (i % 2 === 0) ? darkPineMat : midPineMat);
        crown.position.set(side * 0.3, baseH + pkH * 0.36, i * 4.1);
        crown.rotation.y = (i * 0.5);
        g.add(crown);
      }

      // Occasional distant glowing amber roadside/ridge beacon dot
      if (h % 2 === 0) {
        var dot = tagNight(new T.Mesh(new T.SphereGeometry(0.28, 6, 6), winAmberMat));
        dot.position.set(innerX + side * 0.2, 2.8, ((h % 3) - 1) * 4.0);
        g.add(dot);
      }
    }

    g.userData.kind = 'backdrop';
    g.userData.zoneId = zoneId;
    return g;
  }

  // --------------------------------------------------------------------------
  // Landmark builders
  // --------------------------------------------------------------------------
  function buildMurreeGPO(T) {
    var g = new T.Group();
    var stoneTex = makeStoneTex(T, '#5b6362', '#2b3233');
    var wallMat = new T.MeshLambertMaterial({ map: stoneTex });
    var roofMat = new T.MeshStandardMaterial({ color: 0x1a4836, metalness: 0.35, roughness: 0.55 });
    var trimMat = new T.MeshLambertMaterial({ color: 0xd8cfc0 });
    var glassTex = makeStainedGlassTex(T);
    var glassMat = new T.MeshBasicMaterial({ map: glassTex });

    // Stone base hall
    var plinth = new T.Mesh(new T.BoxGeometry(16, 1.0, 10), new T.MeshLambertMaterial({ color: 0x353d3e }));
    plinth.position.y = 0.5;
    g.add(plinth);

    var nave = new T.Mesh(new T.BoxGeometry(14.5, 7.2, 8.6), wallMat);
    nave.position.y = 4.6;
    g.add(nave);

    // Steep-gabled slate/green roof
    var roof = new T.Mesh(new T.ConeGeometry(10.8, 5.4, 4), roofMat);
    roof.scale.set(1.06, 1.0, 0.65);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 10.9;
    g.add(roof);

    // Front gable porch facing -Z
    var porch = new T.Mesh(new T.BoxGeometry(4.4, 5.0, 2.2), wallMat);
    porch.position.set(0, 3.5, -4.9);
    g.add(porch);
    var porchRoof = new T.Mesh(new T.ConeGeometry(3.3, 2.2, 4), roofMat);
    porchRoof.rotation.y = Math.PI / 4;
    porchRoof.position.set(0, 7.1, -4.9);
    g.add(porchRoof);

    // Glowing amber stained-glass windows
    for (var wx = -4.6; wx <= 4.61; wx += 4.6) {
      if (Math.abs(wx) < 0.5) continue;
      var win = new T.Mesh(new T.PlaneGeometry(1.8, 3.8), glassMat);
      win.position.set(wx, 4.9, -4.34);
      win.rotation.y = Math.PI;
      g.add(win);
    }
    var roseWin = new T.Mesh(new T.CircleGeometry(1.2, 12), glassMat);
    roseWin.position.set(0, 7.6, -4.36);
    roseWin.rotation.y = Math.PI;
    g.add(roseWin);

    // Iconic hill-station bell tower & slender spire peeking through mist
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

    // Warm mist halo near stained glass
    var halo = new T.Sprite(new T.SpriteMaterial({
      map: makeGlowTex(T, 'rgba(255,215,120,0.55)', 'rgba(255,155,45,0.18)'),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending
    }));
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

    // Concrete footing
    var footing = new T.Mesh(new T.BoxGeometry(5.6, 1.2, 3.2), new T.MeshLambertMaterial({ color: 0x4b5154 }));
    footing.position.y = 0.6;
    g.add(footing);

    // Steel A-frame legs
    var legGeo = new T.CylinderGeometry(0.24, 0.34, 15.2, 6);
    var legL = new T.Mesh(legGeo, steelMat);
    legL.position.set(-1.55, 8.2, 0);
    legL.rotation.z = -0.14;
    g.add(legL);

    var legR = new T.Mesh(legGeo, steelMat);
    legR.position.set(1.55, 8.2, 0);
    legR.rotation.z = 0.14;
    g.add(legR);

    // Cross braces
    for (var by = 4.5; by <= 12.6; by += 3.8) {
      var w = 3.2 - (by - 4.5) * 0.12;
      var brace = new T.Mesh(new T.BoxGeometry(w, 0.22, 0.22), steelMat);
      brace.position.set(0, by, 0);
      g.add(brace);
    }

    // Wide sheave cross-arm
    var arm = new T.Mesh(new T.BoxGeometry(8.2, 0.42, 0.52), steelMat);
    arm.position.set(0, 15.4, 0);
    g.add(arm);

    // Cable spans angled down hillside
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

    // Suspended painted cable-car cabins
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

      var cWin = new T.Mesh(new T.PlaneGeometry(1.75, 0.8), winMat);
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

  // --------------------------------------------------------------------------
  // Export Murree track module
  // --------------------------------------------------------------------------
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
