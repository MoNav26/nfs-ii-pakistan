/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/karachi.js
 * Karachi — Clifton Seafront stage detail module (SUNSET · clear)
 * UMD/IIFE compatible with Three.js 0.149.0, zero external dependencies.
 * Every procedural CanvasTexture is marked with tex._nfsOwned = true.
 * ============================================================================ */
(function (root) {
  'use strict';

  const gRoot = typeof window !== 'undefined' ? window : root;
  gRoot.NFSTracks = gRoot.NFSTracks || {};

  function resolveTHREE(threeArg, ctx) {
    return (ctx && ctx.THREE) || threeArg || (gRoot && gRoot.THREE);
  }

  function hash(n) {
    const x = Math.sin((n + 1) * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function pick(arr, seed) {
    return arr[Math.abs(Math.floor(seed || 0)) % arr.length];
  }

  // Safe compact CanvasTexture helper (<= 256px, always marked _nfsOwned)
  function makeCanvasTex(T, w, h, drawFn) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext && cv.getContext('2d');
    if (c && typeof drawFn === 'function') {
      drawFn(c, w, h);
    }
    const tex = new T.CanvasTexture(cv); if (T.sRGBEncoding !== undefined) tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    tex.needsUpdate = true;
    tex._nfsOwned = true;
    return tex;
  }

  function makeSignTexture(T, title, subtitle, opts) {
    const o = opts || {};
    const bgTop = o.bgTop || '#132033';
    const bgBot = o.bgBot || '#0a1220';
    const border = o.border || '#ff9f43';
    const fg1 = o.fg1 || '#fff5df';
    const fg2 = o.fg2 || '#ffd180';
    const accent = o.accent || '#ff6b4a';

    return makeCanvasTex(T, o.width || 256, o.height || 128, function (c, w, h) {
      if (typeof c.createLinearGradient === 'function') {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, bgTop);
        g.addColorStop(1, bgBot);
        c.fillStyle = g;
      } else {
        c.fillStyle = bgTop;
      }
      c.fillRect(0, 0, w, h);

      // Decorative coastal stripe
      c.fillStyle = accent;
      c.fillRect(0, h - 14, w, 14);
      c.fillStyle = border;
      c.fillRect(0, 0, w, 6);

      c.strokeStyle = border;
      c.lineWidth = 4;
      c.strokeRect(5, 5, w - 10, h - 10);

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = fg1;
      c.font = 'bold ' + (o.font1 || '28px') + ' Arial, sans-serif';
      c.fillText(String(title || 'KARACHI'), w * 0.5, h * 0.42);

      if (subtitle) {
        c.fillStyle = fg2;
        c.font = 'bold ' + (o.font2 || '15px') + ' Arial, sans-serif';
        c.fillText(String(subtitle), w * 0.5, h * 0.72);
      }
    });
  }

  function makeWindowFacadeTex(T, baseHex, litHex, cols, rows) {
    return makeCanvasTex(T, 128, 256, function (c, w, h) {
      c.fillStyle = baseHex;
      c.fillRect(0, 0, w, h);
      const cw = w / cols;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const lit = hash(r * 19 + col * 37) > 0.48;
          c.fillStyle = lit ? litHex : '#1b2638';
          c.fillRect(col * cw + 4, r * rh + 5, Math.max(4, cw - 8), Math.max(4, rh - 10));
        }
      }
    });
  }

  function makeSandstoneTex(T, baseHex, mortarHex) {
    return makeCanvasTex(T, 128, 128, function (c, w, h) {
      c.fillStyle = baseHex;
      c.fillRect(0, 0, w, h);
      c.fillStyle = mortarHex;
      for (let y = 0; y < h; y += 16) {
        c.fillRect(0, y, w, 2);
        const offset = ((y / 16) % 2) * 16;
        for (let x = offset; x < w; x += 32) {
          c.fillRect(x, y, 2, 16);
        }
      }
    });
  }

  function makeFlagTex(T) {
    return makeCanvasTex(T, 128, 80, function (c, w, h) {
      // Pakistan flag: white hoist stripe + dark green field + crescent & star
      c.fillStyle = '#01411c';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f8f9f5';
      c.fillRect(0, 0, Math.round(w * 0.26), h);

      const cx = w * 0.62;
      const cy = h * 0.5;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, h * 0.27, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#01411c';
      c.beginPath();
      c.arc(cx + 6, cy - 4, h * 0.22, 0, Math.PI * 2);
      c.fill();
      // Simple bright star dot cluster
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx + 16, cy - 11, 5.5, 0, Math.PI * 2);
      c.fill();
    });
  }

  function makeNeonBannerTex(T, text, colorHex) {
    return makeCanvasTex(T, 256, 64, function (c, w, h) {
      c.fillStyle = '#120b1f';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = colorHex;
      c.lineWidth = 4;
      c.strokeRect(3, 3, w - 6, h - 6);
      c.fillStyle = colorHex;
      c.font = 'bold 24px Arial, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(text || 'BOAT BASIN'), w * 0.5, h * 0.52);
    });
  }

  // Reusable small building-block helper for grounded boxes
  function addBox(T, parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (rx) mesh.rotation.x = rx;
    if (ry) mesh.rotation.y = ry;
    if (rz) mesh.rotation.z = rz;
    parent.add(mesh);
    return mesh;
  }

  function addCyl(T, parent, rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    const mesh = new T.Mesh(new T.CylinderGeometry(rt, rb, h, segs), mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (rx) mesh.rotation.x = rx;
    if (ry) mesh.rotation.y = ry;
    if (rz) mesh.rotation.z = rz;
    parent.add(mesh);
    return mesh;
  }

  // --------------------------------------------------------------------------
  // Pothole & Day-to-Night metadata
  // --------------------------------------------------------------------------
  const potholeProfile = {
    density: 0.45,
    size: 1.05,
    muddy: false
  };

  const dayNight = {
    startPhase: 0.42,
    endPhase: 0.96,
    sunColor: 0xff9a52,
    duskColor: 0xff5a3d,
    nightColor: 0x162447,
    skyNight: ['#070b18', '#0f1c38', '#1e2c4a'],
    fogNight: 0x10182b
  };

  // --------------------------------------------------------------------------
  // Zones (covering 0.0 -> 1.0 continuously with zero gaps)
  // --------------------------------------------------------------------------
  const zones = [
    {
      id: 'clifton',
      name: 'Clifton Beach & Sea View',
      subtitle: 'Arabian Sea Promenade · Sunset Surf',
      startFrac: 0.0,
      endFrac: 0.2,
      props: ['palmCluster', 'palm', 'coastalWall', 'beachHut', 'dhaba', 'camel', 'parkedCar', 'overheadBanner', 'flag'],
      billboards: [
        ['CLIFTON', 'SEA VIEW PROMENADE'],
        ['ARABIAN SEA', 'SUNSET DRIVE'],
        ['CHAI & PARATHA', 'SEA VIEW SHACKS']
      ],
      sideBias: {
        left: ['palmCluster', 'dhaba', 'parkedCar', 'beachHut', 'overheadBanner', 'flag', 'palm'],
        right: ['coastalWall', 'palm', 'camel', 'beachHut', 'coastalWall', 'palmCluster']
      },
      accent: '#ff8a4c',
      lampStyle: 'coastalSodium'
    },
    {
      id: 'dodarya',
      name: 'Do Darya Coastal Strip',
      subtitle: 'Seaside Deck Restaurants & Warm Lights',
      startFrac: 0.2,
      endFrac: 0.4,
      props: ['palmCluster', 'palm', 'coastalWall', 'dhaba', 'streetCart', 'parkedCar', 'utilityPole', 'overheadBanner', 'archLamp', 'flag'],
      billboards: [
        ['DO DARYA', 'SEAFRONT DINING'],
        ['KARACHI BBQ', 'OVER THE WAVES'],
        ['SEA VIEW', 'COASTAL STRIP']
      ],
      sideBias: {
        left: ['dhaba', 'palmCluster', 'parkedCar', 'streetCart', 'utilityPole', 'billboard', 'palm'],
        right: ['coastalWall', 'dhaba', 'archLamp', 'coastalWall', 'palmCluster', 'overheadBanner']
      },
      accent: '#ffb347',
      lampStyle: 'stripWarm'
    },
    {
      id: 'boatbasin',
      name: 'Boat Basin & Teen Talwar',
      subtitle: 'Neon Food Street & Midnight Chai',
      startFrac: 0.4,
      endFrac: 0.62,
      props: ['neonSign', 'billboard', 'dhaba', 'streetCart', 'parkedCar', 'overheadBanner', 'utilityPole', 'waterTank', 'busStop', 'palm'],
      billboards: [
        ['BOAT BASIN', 'FOOD STREET 24/7'],
        ['TEEN TALWAR', 'CLIFTON BLOCK 4'],
        ['BUN KABAB', 'KARACHI CLASSIC']
      ],
      sideBias: {
        left: ['neonSign', 'dhaba', 'parkedCar', 'billboard', 'streetCart', 'overheadBanner', 'busStop'],
        right: ['neonSign', 'palmCluster', 'dhaba', 'waterTank', 'billboard', 'streetCart', 'utilityPole']
      },
      accent: '#ff5277',
      lampStyle: 'neonMast'
    },
    {
      id: 'shahrah',
      name: 'Shahrah-e-Faisal',
      subtitle: 'Downtown Towers & Flyover Corridor',
      startFrac: 0.62,
      endFrac: 0.82,
      props: ['tower', 'flyoverPillar', 'billboard', 'utilityPole', 'parkedCar', 'overheadBanner', 'archLamp', 'busStop', 'waterTank', 'flag'],
      billboards: [
        ['SHAHRAH-E-FAISAL', 'KARACHI EXPRESS'],
        ['KARACHI GT', 'CITY OF LIGHTS'],
        ['K-ELECTRIC', 'METRO CORRIDOR']
      ],
      sideBias: {
        left: ['tower', 'billboard', 'flyoverPillar', 'utilityPole', 'parkedCar', 'archLamp', 'busStop'],
        right: ['tower', 'flyoverPillar', 'billboard', 'overheadBanner', 'waterTank', 'tower', 'flag']
      },
      accent: '#4cd3ff',
      lampStyle: 'boulevardArch'
    },
    {
      id: 'mazar_plaza',
      name: 'Mazar-e-Quaid & Frere Hall Plaza',
      subtitle: 'Ceremonial Palms & Heritage Vista',
      startFrac: 0.82,
      endFrac: 1.0,
      props: ['palmCluster', 'palm', 'flag', 'archLamp', 'overheadBanner', 'parkedCar', 'billboard', 'coastalWall', 'busStop'],
      billboards: [
        ['MAZAR-E-QUAID', 'KARACHI · PAKISTAN'],
        ['FRERE HALL', 'HERITAGE PLAZA'],
        ['CLIFTON SEAFRONT', 'FINAL SPRINT']
      ],
      sideBias: {
        left: ['palmCluster', 'flag', 'archLamp', 'overheadBanner', 'flag', 'palm'],
        right: ['palmCluster', 'flag', 'coastalWall', 'parkedCar', 'archLamp', 'flag']
      },
      accent: '#2ecc71',
      lampStyle: 'plazaTwin'
    }
  ];

  // --------------------------------------------------------------------------
  // Landmark placements along track fraction
  // --------------------------------------------------------------------------
  const landmarkPlacements = [
    { id: 'teentalwar', frac: 0.50, side: 'right', offset: 22, yawOffset: 0.18, scale: 1.05 },
    { id: 'frere', frac: 0.86, side: 'left', offset: 28, yawOffset: 0.06, scale: 1.0 },
    { id: 'mazar', frac: 0.94, side: 'right', offset: 34, yawOffset: -0.1, scale: 1.12 }
  ];

  // --------------------------------------------------------------------------
  // Gantry style
  // --------------------------------------------------------------------------
  const gantryStyle = {
    title: 'START · FINISH',
    subtitle: 'CLIFTON SEAFRONT · KARACHI',
    primary: '#ff8a4c',
    secondary: '#1c2b45',
    accent: '#ffd166',
    pillar: '#e9dfd1',
    bgTop: '#241838',
    bgBot: '#ff7043',
    text: '#fff7e8',
    glow: '#ffb74d'
  };

  // --------------------------------------------------------------------------
  // Prop builders
  // --------------------------------------------------------------------------
  function buildPalm(T, seed) {
    const g = new T.Group();
    const lean = (hash(seed) - 0.5) * 0.24;
    const height = 7.4 + hash(seed + 7) * 2.8;
    const trunkMat = new T.MeshLambertMaterial({ color: 0x6f5138 });
    const ringMat = new T.MeshLambertMaterial({ color: 0x563d28 });

    const segs = 5;
    let curY = 0;
    let curX = 0;
    for (let i = 0; i < segs; i++) {
      const sh = height / segs;
      const rTop = 0.26 - i * 0.025;
      const rBot = 0.31 - i * 0.022;
      const seg = addCyl(T, g, rTop, rBot, sh + 0.12, 7, i % 2 ? ringMat : trunkMat, curX, curY + sh * 0.5, 0);
      seg.rotation.z = -lean * (i * 0.25 + 0.2);
      curX += Math.sin(lean * (i * 0.3 + 0.2)) * sh * 0.45;
      curY += sh;
    }

    const frondMat = new T.MeshLambertMaterial({ color: seed % 2 ? 0x2f6b36 : 0x3a7a3c, side: T.DoubleSide });
    const frondCount = 7;
    for (let i = 0; i < frondCount; i++) {
      const a = (i / frondCount) * Math.PI * 2 + hash(seed + i) * 0.3;
      const pivot = new T.Group();
      pivot.position.set(curX, curY - 0.15, 0);
      pivot.rotation.y = a;

      const blade = new T.Mesh(new T.BoxGeometry(0.55, 0.09, 2.7), frondMat);
      blade.position.set(0, 0.25, 1.3);
      blade.rotation.x = 0.28 + hash(seed + i * 3) * 0.18;
      pivot.add(blade);

      const tip = new T.Mesh(new T.BoxGeometry(0.32, 0.07, 1.5), frondMat);
      tip.position.set(0, -0.25, 2.95);
      tip.rotation.x = 0.68;
      pivot.add(tip);

      g.add(pivot);
    }

    // Coconut cluster
    const nutMat = new T.MeshLambertMaterial({ color: 0x4b331b });
    for (let c = 0; c < 3; c++) {
      const na = c * 2.1;
      const nut = new T.Mesh(new T.SphereGeometry(0.18, 6, 5), nutMat);
      nut.position.set(curX + Math.cos(na) * 0.28, curY - 0.22, Math.sin(na) * 0.28);
      g.add(nut);
    }
    return g;
  }

  function buildCoastalWall(T, seed) {
    const g = new T.Group();
    const stoneMat = new T.MeshLambertMaterial({ color: 0xd9cbb6 });
    const trimMat = new T.MeshLambertMaterial({ color: seed % 2 ? 0xff7f50 : 0x2a8fb0 });
    const sandMat = new T.MeshLambertMaterial({ color: 0xc9ab7c });
    const waterMat = new T.MeshStandardMaterial({
      color: 0x1b6f8a,
      roughness: 0.25,
      metalness: 0.15
    });

    // Low Clifton sea wall parapet
    addBox(T, g, 1.1, 1.15, 7.6, stoneMat, 0, 0.57, 0);
    addBox(T, g, 1.3, 0.2, 7.8, trimMat, 0, 1.22, 0);
    // Bollards along promenade
    for (let z = -3; z <= 3; z += 3) {
      addCyl(T, g, 0.14, 0.17, 0.85, 6, trimMat, -0.75, 0.42, z);
    }
    // Sand bank & Arabian Sea strip beyond wall
    addBox(T, g, 5.5, 0.14, 7.8, sandMat, 3.2, 0.05, 0);
    addBox(T, g, 8.0, 0.08, 8.2, waterMat, 9.6, -0.02, 0);
    // Gentle sunset foam crest
    const foamMat = new T.MeshBasicMaterial({ color: 0xffe8cc, transparent: true, opacity: 0.55 });
    addBox(T, g, 0.45, 0.1, 7.8, foamMat, 5.85, 0.06, 0);
    return g;
  }

  function buildBeachHut(T, seed) {
    const g = new T.Group();
    const wallColors = [0xf2e4cf, 0xf6d4c4, 0xd8ecf2, 0xf5e9b8];
    const roofColors = [0xd9534f, 0x2980b9, 0xe67e22, 0x16a085];
    const wallMat = new T.MeshLambertMaterial({ color: pick(wallColors, seed) });
    const roofMat = new T.MeshLambertMaterial({ color: pick(roofColors, seed + 1) });
    const woodMat = new T.MeshLambertMaterial({ color: 0x7c5333 });

    // Raised sandy deck & hut body
    addBox(T, g, 4.4, 0.35, 3.8, woodMat, 0, 0.18, 0);
    addBox(T, g, 3.6, 2.3, 2.8, wallMat, 0, 1.5, -0.2);
    // Pitched coastal roof
    addBox(T, g, 4.2, 0.22, 2.0, roofMat, 0, 3.05, -0.8, 0.42);
    addBox(T, g, 4.2, 0.22, 2.0, roofMat, 0, 3.05, 0.45, -0.42);
    // Veranda posts
    addBox(T, g, 0.16, 2.2, 0.16, woodMat, -1.75, 1.45, 1.55);
    addBox(T, g, 0.16, 2.2, 0.16, woodMat, 1.75, 1.45, 1.55);
    // Warm lit window
    const glowMat = new T.MeshBasicMaterial({ color: 0xffd07b });
    const win = addBox(T, g, 1.0, 0.75, 0.08, glowMat, 0, 1.65, 1.22);
    win.userData.nightEmissive = true;

    // Colorful beach umbrella beside the hut
    const umbX = seed % 2 ? -2.9 : 2.9;
    addCyl(T, g, 0.06, 0.07, 2.5, 6, woodMat, umbX, 1.25, 0.9);
    const cone = new T.Mesh(new T.ConeGeometry(1.45, 0.55, 8), roofMat);
    cone.position.set(umbX, 2.55, 0.9);
    g.add(cone);
    return g;
  }

  function buildDhaba(T, seed) {
    const g = new T.Group();
    const deckMat = new T.MeshLambertMaterial({ color: 0x6e4b2e });
    const wallMat = new T.MeshLambertMaterial({ color: 0xede0c8 });
    const awningMat = new T.MeshLambertMaterial({
      color: pick([0xd64541, 0x0b7a4b, 0xe88b23, 0x206a99], seed)
    });
    const darkMat = new T.MeshLambertMaterial({ color: 0x2b2420 });
    const bulbMat = new T.MeshBasicMaterial({ color: 0xffe08a });

    // Wooden coastal deck
    addBox(T, g, 5.4, 0.42, 4.4, deckMat, 0, 0.21, 0);
    // Back kiosk & counter
    addBox(T, g, 4.8, 2.7, 2.1, wallMat, 0, 1.75, -1.0);
    addBox(T, g, 4.6, 0.9, 0.45, darkMat, 0, 1.0, 0.2);
    // Warm canopy awning
    addBox(T, g, 5.3, 0.18, 2.8, awningMat, 0, 2.85, 0.65, 0.18);
    // Corner poles
    for (const px of [-2.4, 2.4]) {
      addCyl(T, g, 0.08, 0.09, 2.7, 6, darkMat, px, 1.55, 1.75);
    }
    // Signboard facing oncoming road (-Z) and front (+Z)
    const signOpts = [
      ['CHAI & PARATHA', 'KARACHI DHABA'],
      ['DO DARYA', 'BBQ & KARAHI'],
      ['BOAT BASIN', 'BUN KABAB']
    ];
    const sPick = pick(signOpts, seed);
    const tex = makeSignTexture(T, sPick[0], sPick[1], {
      bgTop: '#24140e',
      bgBot: '#120a07',
      border: '#ffb347',
      accent: '#d64541',
      font1: '24px'
    });
    const signMat = tex
      ? new T.MeshBasicMaterial({ map: tex })
      : new T.MeshBasicMaterial({ color: 0xffb347 });
    addBox(T, g, 4.1, 1.05, 0.16, darkMat, 0, 3.65, 0.05);
    const sf1 = new T.Mesh(new T.PlaneGeometry(3.9, 0.9), signMat);
    sf1.position.set(0, 3.65, 0.14);
    g.add(sf1);
    const sf2 = new T.Mesh(new T.PlaneGeometry(3.9, 0.9), signMat);
    sf2.position.set(0, 3.65, -0.04);
    sf2.rotation.y = Math.PI;
    g.add(sf2);

    // Fairy-light string bulbs
    for (let i = -2; i <= 2; i++) {
      const b = new T.Mesh(new T.SphereGeometry(0.11, 6, 5), bulbMat);
      b.position.set(i * 1.05, 2.55 - Math.abs(i) * 0.04, 1.88);
      b.userData.nightEmissive = true;
      g.add(b);
    }
    return g;
  }

  function buildNeonSign(T, seed) {
    const g = new T.Group();
    const neonColors = ['#ff477e', '#00f5d4', '#ffd166', '#ff8c42'];
    const labels = ['BOAT BASIN', 'KARACHI NIGHTS', 'CHAI CORNER', 'TEEN TALWAR'];
    const cHex = pick(neonColors, seed);
    const label = pick(labels, seed);
    const poleMat = new T.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.55, roughness: 0.45 });
    const frameMat = new T.MeshBasicMaterial({ color: cHex });

    addCyl(T, g, 0.14, 0.2, 5.8, 7, poleMat, 0, 2.9, 0);
    addBox(T, g, 0.22, 0.22, 0.22, poleMat, 0, 0.12, 0);
    addBox(T, g, 4.3, 1.4, 0.28, poleMat, 0, 5.1, 0);

    // Glowing neon border tube strips
    const tube1 = addBox(T, g, 4.45, 0.1, 0.34, frameMat, 0, 5.82, 0);
    tube1.userData.nightEmissive = true;
    const tube2 = addBox(T, g, 4.45, 0.1, 0.34, frameMat, 0, 4.38, 0);
    tube2.userData.nightEmissive = true;

    const tex = makeNeonBannerTex(T, label, cHex);
    const faceMat = tex
      ? new T.MeshBasicMaterial({ map: tex })
      : new T.MeshBasicMaterial({ color: cHex });

    const pFront = new T.Mesh(new T.PlaneGeometry(4.1, 1.18), faceMat);
    pFront.position.set(0, 5.1, 0.15);
    pFront.userData.nightEmissive = true;
    g.add(pFront);
    const pBack = new T.Mesh(new T.PlaneGeometry(4.1, 1.18), faceMat);
    pBack.position.set(0, 5.1, -0.15);
    pBack.rotation.y = Math.PI;
    pBack.userData.nightEmissive = true;
    g.add(pBack);
    return g;
  }

  function buildBillboard(T, seed) {
    const g = new T.Group();
    const steelMat = new T.MeshStandardMaterial({ color: 0x434c5e, metalness: 0.5, roughness: 0.5 });
    const copy = [
      ['CLIFTON', 'SEA VIEW · KARACHI'],
      ['DO DARYA', 'SUNSET COASTAL DRIVE'],
      ['BOAT BASIN', 'FOOD STREET OPEN LATE'],
      ['SHAHRAH-E-FAISAL', 'METRO EXPRESSWAY'],
      ['KARACHI GT', 'CITY OF LIGHTS']
    ];
    const entry = pick(copy, seed);
    const accent = pick(['#ff7043', '#29b6f6', '#ffb300', '#26a69a'], seed);

    // Twin steel legs
    addCyl(T, g, 0.18, 0.24, 6.2, 7, steelMat, -2.0, 3.1, 0);
    addCyl(T, g, 0.18, 0.24, 6.2, 7, steelMat, 2.0, 3.1, 0);
    addBox(T, g, 6.8, 3.3, 0.36, steelMat, 0, 6.4, 0);

    const tex = makeSignTexture(T, entry[0], entry[1], {
      bgTop: '#16243a',
      bgBot: '#0d1522',
      border: accent,
      accent: accent,
      font1: '26px',
      font2: '15px'
    });
    const faceMat = tex
      ? new T.MeshBasicMaterial({ map: tex })
      : new T.MeshBasicMaterial({ color: accent });

    const f1 = new T.Mesh(new T.PlaneGeometry(6.4, 2.9), faceMat);
    f1.position.set(0, 6.4, -0.2);
    f1.rotation.y = Math.PI;
    g.add(f1);

    const f2 = new T.Mesh(new T.PlaneGeometry(6.4, 2.9), faceMat);
    f2.position.set(0, 6.4, 0.2);
    g.add(f2);

    // Uplight bar
    const bulbMat = new T.MeshBasicMaterial({ color: 0xffe6a8 });
    addBox(T, g, 5.2, 0.12, 0.24, steelMat, 0, 4.65, -0.65);
    const uplight = addBox(T, g, 4.6, 0.08, 0.12, bulbMat, 0, 4.72, -0.65);
    uplight.userData.nightEmissive = true;
    return g;
  }

  function buildTower(T, seed) {
    const g = new T.Group();
    const h = 15 + Math.floor(hash(seed + 13) * 14);
    const w = 5.6 + hash(seed + 3) * 2.4;
    const d = 5.4 + hash(seed + 5) * 2.0;
    const baseHex = pick(['#b8bec8', '#c8bfa8', '#9aa6b5', '#cfc4b2'], seed);
    const tex = makeWindowFacadeTex(T, baseHex, '#ffd68a', 4, 8);
    const bodyMat = tex
      ? new T.MeshLambertMaterial({ map: tex })
      : new T.MeshLambertMaterial({ color: baseHex });
    const trimMat = new T.MeshLambertMaterial({ color: 0x566070 });
    const beaconMat = new T.MeshBasicMaterial({ color: 0xff5252 });

    addBox(T, g, w, h, d, bodyMat, 0, h * 0.5, 0);
    // Podium base & rooftop mechanical box
    addBox(T, g, w + 0.8, 2.4, d + 0.8, trimMat, 0, 1.2, 0);
    addBox(T, g, w * 0.55, 1.6, d * 0.55, trimMat, 0, h + 0.8, 0);
    // Antenna mast + aviation light
    addCyl(T, g, 0.06, 0.12, 3.2, 5, trimMat, 0, h + 3.0, 0);
    const beacon = new T.Mesh(new T.SphereGeometry(0.18, 6, 5), beaconMat);
    beacon.position.set(0, h + 4.65, 0);
    beacon.userData.nightEmissive = true;
    g.add(beacon);
    return g;
  }

  function buildFlyoverPillar(T, seed) {
    const g = new T.Group();
    const concMat = new T.MeshLambertMaterial({ color: 0x9aa0a6 });
    const stripeMat = new T.MeshLambertMaterial({ color: seed % 2 ? 0xf5b700 : 0x2c3e50 });
    // Tapered Shahrah-e-Faisal concrete pier + girder cap
    addCyl(T, g, 0.9, 1.15, 7.6, 8, concMat, 0, 3.8, 0);
    addBox(T, g, 5.4, 1.15, 2.2, concMat, 0, 7.85, 0);
    addBox(T, g, 5.8, 0.55, 2.5, stripeMat, 0, 8.65, 0);
    // Hazard collar at base
    addCyl(T, g, 1.22, 1.26, 0.75, 8, stripeMat, 0, 0.45, 0);
    return g;
  }

  function buildFlag(T, seed) {
    const g = new T.Group();
    const poleMat = new T.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.65, roughness: 0.35 });
    const baseMat = new T.MeshLambertMaterial({ color: 0x7c848c });
    addCyl(T, g, 0.24, 0.34, 0.6, 6, baseMat, 0, 0.3, 0);
    addCyl(T, g, 0.06, 0.1, 7.2, 7, poleMat, 0, 3.9, 0);

    const tex = makeFlagTex(T);
    const flagMat = tex
      ? new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })
      : new T.MeshLambertMaterial({ color: 0x01411c, side: T.DoubleSide });
    const cloth = new T.Mesh(new T.PlaneGeometry(2.2, 1.35), flagMat);
    cloth.position.set(1.12, 6.65, 0);
    cloth.rotation.y = (hash(seed) - 0.5) * 0.25;
    g.add(cloth);
    // Brass finial
    const goldMat = new T.MeshStandardMaterial({ color: 0xf0c14b, metalness: 0.7, roughness: 0.3 });
    const fin = new T.Mesh(new T.SphereGeometry(0.14, 6, 5), goldMat);
    fin.position.set(0, 7.55, 0);
    g.add(fin);
    return g;
  }

  function buildBusStop(T, seed) {
    const g = new T.Group();
    const metalMat = new T.MeshStandardMaterial({ color: 0x3b4d63, metalness: 0.5, roughness: 0.45 });
    const roofMat = new T.MeshLambertMaterial({ color: seed % 2 ? 0xd9383a : 0xf4c430 });
    const glassMat = new T.MeshLambertMaterial({ color: 0x89c4d7, transparent: true, opacity: 0.5 });

    addBox(T, g, 4.4, 0.22, 1.8, metalMat, 0, 0.11, 0);
    addBox(T, g, 4.6, 0.18, 2.0, roofMat, 0, 2.75, 0);
    addBox(T, g, 4.0, 2.2, 0.1, glassMat, 0, 1.35, -0.75);
    addBox(T, g, 0.14, 2.6, 0.14, metalMat, -2.0, 1.4, 0.7);
    addBox(T, g, 0.14, 2.6, 0.14, metalMat, 2.0, 1.4, 0.7);
    // Bench
    addBox(T, g, 3.0, 0.12, 0.45, metalMat, 0, 0.65, -0.35);
    return g;
  }

  function buildCamel(T) {
    const g = new T.Group();
    const hideMat = new T.MeshLambertMaterial({ color: 0xb88958 });
    const blanketMat = new T.MeshLambertMaterial({ color: 0xd94343 });
    const goldMat = new T.MeshLambertMaterial({ color: 0xf4c430 });

    // Stylized coastal Clifton beach camel silhouette
    addBox(T, g, 1.0, 0.95, 2.1, hideMat, 0, 1.65, 0);
    // Hump + decorative saddle blanket
    const hump = new T.Mesh(new T.SphereGeometry(0.55, 7, 6), hideMat);
    hump.position.set(0, 2.28, -0.05);
    g.add(hump);
    addBox(T, g, 1.12, 0.55, 1.25, blanketMat, 0, 2.1, -0.05);
    addBox(T, g, 1.15, 0.12, 1.28, goldMat, 0, 1.85, -0.05);
    // Neck & head
    addBox(T, g, 0.42, 1.35, 0.45, hideMat, 0, 2.45, 1.15, 0.35);
    addBox(T, g, 0.42, 0.42, 0.78, hideMat, 0, 2.98, 1.62);
    // Four slender legs
    for (const lx of [-0.34, 0.34]) {
      for (const lz of [-0.75, 0.75]) {
        addCyl(T, g, 0.11, 0.09, 1.35, 6, hideMat, lx, 0.68, lz);
      }
    }
    return g;
  }

  function buildStreetCart(T, seed) {
    const g = new T.Group();
    const woodMat = new T.MeshLambertMaterial({ color: 0x8a5a36 });
    const clothMat = new T.MeshLambertMaterial({
      color: pick([0xe63946, 0xf4a261, 0x2a9d8f, 0xffc300], seed)
    });
    const wheelMat = new T.MeshLambertMaterial({ color: 0x252525 });
    const glowMat = new T.MeshBasicMaterial({ color: 0xffd166 });

    // Cart body & canopy
    addBox(T, g, 1.9, 0.85, 1.2, woodMat, 0, 0.85, 0);
    addBox(T, g, 2.2, 0.14, 1.5, clothMat, 0, 2.25, 0);
    for (const px of [-0.9, 0.9]) {
      addCyl(T, g, 0.05, 0.05, 1.05, 5, woodMat, px, 1.72, -0.5);
      addCyl(T, g, 0.05, 0.05, 1.05, 5, woodMat, px, 1.72, 0.5);
    }
    // Wheels
    addCyl(T, g, 0.38, 0.38, 0.12, 8, wheelMat, -0.65, 0.38, 0.66, Math.PI * 0.5);
    addCyl(T, g, 0.38, 0.38, 0.12, 8, wheelMat, 0.65, 0.38, 0.66, Math.PI * 0.5);
    addCyl(T, g, 0.38, 0.38, 0.12, 8, wheelMat, -0.65, 0.38, -0.66, Math.PI * 0.5);
    addCyl(T, g, 0.38, 0.38, 0.12, 8, wheelMat, 0.65, 0.38, -0.66, Math.PI * 0.5);
    // Lantern glow
    const lamp = new T.Mesh(new T.SphereGeometry(0.14, 6, 5), glowMat);
    lamp.position.set(0, 2.05, 0.65);
    lamp.userData.nightEmissive = true;
    g.add(lamp);
    return g;
  }

  function buildParkedCar(T, seed) {
    const g = new T.Group();
    const isRickshaw = Math.abs(seed) % 4 === 0;
    const wheelMat = new T.MeshLambertMaterial({ color: 0x1e1e1e });
    const glassMat = new T.MeshLambertMaterial({ color: 0x223344 });
    const headMat = new T.MeshBasicMaterial({ color: 0xfff3c4 });
    const tailMat = new T.MeshBasicMaterial({ color: 0xff3b30 });

    if (isRickshaw) {
      // Classic yellow-black Karachi CNG rickshaw parked on verge
      const bodyMat = new T.MeshLambertMaterial({ color: 0xf4c430 });
      const topMat = new T.MeshLambertMaterial({ color: 0x1d1f24 });
      addBox(T, g, 1.35, 0.72, 2.2, bodyMat, 0, 0.56, 0);
      addBox(T, g, 1.38, 0.65, 1.85, topMat, 0, 1.24, -0.08);
      addBox(T, g, 1.18, 0.42, 0.08, glassMat, 0, 1.22, 0.88);
      addCyl(T, g, 0.24, 0.24, 0.14, 7, wheelMat, 0, 0.24, 0.92, Math.PI * 0.5);
      addCyl(T, g, 0.24, 0.24, 0.14, 7, wheelMat, -0.66, 0.24, -0.62, Math.PI * 0.5);
      addCyl(T, g, 0.24, 0.24, 0.14, 7, wheelMat, 0.66, 0.24, -0.62, Math.PI * 0.5);
      const hl = addBox(T, g, 0.26, 0.16, 0.08, headMat, 0, 0.72, 1.12);
      hl.userData.nightEmissive = true;
    } else {
      // Low-poly Mehran / Corolla parked sedan
      const bodyColor = pick([0xf5f5f5, 0xc0c6ce, 0x1f4e78, 0x8f2d2d, 0x2f6b47], seed);
      const bodyMat = new T.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.28 });
      addBox(T, g, 1.78, 0.62, 3.85, bodyMat, 0, 0.56, 0);
      addBox(T, g, 1.56, 0.58, 1.95, bodyMat, 0, 1.14, -0.15);
      addBox(T, g, 1.48, 0.46, 2.02, glassMat, 0, 1.13, -0.15);
      for (const wx of [-0.88, 0.88]) {
        for (const wz of [-1.18, 1.18]) {
          addCyl(T, g, 0.31, 0.31, 0.2, 8, wheelMat, wx, 0.31, wz, 0, 0, Math.PI * 0.5);
        }
      }
      const tl1 = addBox(T, g, 0.38, 0.14, 0.08, tailMat, -0.58, 0.66, -1.94);
      const tl2 = addBox(T, g, 0.38, 0.14, 0.08, tailMat, 0.58, 0.66, -1.94);
      tl1.userData.nightEmissive = true;
      tl2.userData.nightEmissive = true;
    }
    return g;
  }

  function buildOverheadBanner(T, seed) {
    const g = new T.Group();
    const poleMat = new T.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.5, roughness: 0.45 });
    const labels = [
      ['CLIFTON SEAFRONT', 'WELCOME TO KARACHI'],
      ['DO DARYA STRIP', 'COASTAL FOOD & CHAI'],
      ['BOAT BASIN', 'OPEN ALL NIGHT'],
      ['SHAHRAH-E-FAISAL', 'DRIVE SAFE · 80 KM/H'],
      ['KARACHI ZINDABAD', 'CITY OF LIGHTS']
    ];
    const accents = ['#ff7f50', '#ffb347', '#ff5277', '#4cd3ff', '#2ecc71'];
    const entry = pick(labels, seed);
    const accent = pick(accents, seed);

    // Side cantilever mast extending toward the road verge
    addCyl(T, g, 0.12, 0.18, 6.8, 7, poleMat, 0, 3.4, 0);
    addBox(T, g, 5.2, 0.18, 0.18, poleMat, 2.5, 6.3, 0);

    const tex = makeSignTexture(T, entry[0], entry[1], {
      bgTop: '#161f33',
      bgBot: '#0c1220',
      border: accent,
      accent: accent,
      font1: '22px',
      font2: '13px',
      width: 256,
      height: 96
    });
    const faceMat = tex
      ? new T.MeshBasicMaterial({ map: tex })
      : new T.MeshBasicMaterial({ color: accent });

    const b1 = new T.Mesh(new T.PlaneGeometry(4.6, 1.35), faceMat);
    b1.position.set(2.6, 5.55, -0.06);
    b1.rotation.y = Math.PI;
    b1.userData.nightEmissive = true;
    g.add(b1);

    const b2 = new T.Mesh(new T.PlaneGeometry(4.6, 1.35), faceMat);
    b2.position.set(2.6, 5.55, 0.06);
    b2.userData.nightEmissive = true;
    g.add(b2);

    // Small festive pennant bunting under the arm
    const pColors = [0xff5277, 0xffd166, 0x00f5d4, 0xff8a4c];
    for (let i = 0; i < 4; i++) {
      const pMat = new T.MeshBasicMaterial({ color: pColors[i % pColors.length], side: T.DoubleSide });
      const tri = new T.Mesh(new T.ConeGeometry(0.24, 0.48, 3), pMat);
      tri.position.set(1.0 + i * 1.1, 4.65, 0);
      tri.rotation.z = Math.PI;
      g.add(tri);
    }
    return g;
  }

  function buildPalmCluster(T, seed) {
    const g = new T.Group();
    const p1 = buildPalm(T, seed);
    p1.scale.set(0.95, 0.95, 0.95);
    g.add(p1);

    const p2 = buildPalm(T, seed + 5);
    p2.position.set(1.65, 0, -1.2);
    p2.scale.set(0.76, 0.72, 0.76);
    p2.rotation.y = 1.4;
    g.add(p2);

    // Bougainvillea coastal flowering bush
    const bushMat = new T.MeshLambertMaterial({ color: 0x2f6834 });
    const bloomMat = new T.MeshLambertMaterial({ color: seed % 2 ? 0xd9387a : 0xe85a4f });
    const b1 = new T.Mesh(new T.SphereGeometry(0.95, 7, 6), bushMat);
    b1.position.set(-0.9, 0.65, 0.85);
    b1.scale.set(1.2, 0.75, 1.1);
    g.add(b1);
    const fl = new T.Mesh(new T.SphereGeometry(0.45, 6, 5), bloomMat);
    fl.position.set(-0.55, 0.98, 1.05);
    g.add(fl);
    return g;
  }

  function buildUtilityPole(T, seed) {
    const g = new T.Group();
    const concMat = new T.MeshLambertMaterial({ color: 0x8f949a });
    const darkMat = new T.MeshLambertMaterial({ color: 0x3b4252 });
    const lampMat = new T.MeshBasicMaterial({ color: 0xffc86b });

    // K-Electric concrete pole + steel cross-arm + transformer box
    addBox(T, g, 0.28, 7.6, 0.28, concMat, 0, 3.8, 0);
    addBox(T, g, 2.4, 0.16, 0.18, darkMat, 0, 6.9, 0);
    addBox(T, g, 1.8, 0.14, 0.16, darkMat, 0, 6.2, 0);
    // Insulator pins
    for (const ix of [-0.95, 0, 0.95]) {
      addCyl(T, g, 0.06, 0.08, 0.26, 6, concMat, ix, 7.1, 0);
    }
    if (seed % 2 === 0) {
      addBox(T, g, 0.92, 1.15, 0.68, darkMat, 0.48, 4.4, 0);
    }
    // Single sodium arm bulb
    const bulb = addBox(T, g, 0.45, 0.1, 0.24, lampMat, -1.0, 5.9, 0);
    bulb.userData.nightEmissive = true;
    return g;
  }

  function buildWaterTank(T, seed) {
    const g = new T.Group();
    const standMat = new T.MeshLambertMaterial({ color: 0x7c828a });
    const tankMat = new T.MeshLambertMaterial({ color: seed % 2 ? 0x2271b3 : 0xdde3e8 });
    const rimMat = new T.MeshLambertMaterial({ color: 0x45505c });

    // Concrete stilts + platform + cylindrical Karachi tank
    for (const px of [-0.9, 0.9]) {
      for (const pz of [-0.9, 0.9]) {
        addBox(T, g, 0.22, 2.2, 0.22, standMat, px, 1.1, pz);
      }
    }
    addBox(T, g, 2.4, 0.22, 2.4, standMat, 0, 2.25, 0);
    addCyl(T, g, 1.02, 1.02, 2.1, 10, tankMat, 0, 3.4, 0);
    addCyl(T, g, 1.06, 1.06, 0.18, 10, rimMat, 0, 4.5, 0);
    addCyl(T, g, 0.34, 0.38, 0.25, 8, rimMat, 0, 4.68, 0);
    return g;
  }

  function buildLampInternal(T, style) {
    const g = new T.Group();
    const s = String(style || 'coastalSodium');
    const isNeon = s === 'neonMast';
    const isArch = s === 'boulevardArch' || s === 'archLamp';
    const isPlaza = s === 'plazaTwin';

    const poleColor = isPlaza ? 0x2f3b36 : 0x4b5563;
    const poleMat = new T.MeshStandardMaterial({ color: poleColor, metalness: 0.55, roughness: 0.45 });
    const glowHex = isNeon ? 0xff6b8b : isArch ? 0xfff1c9 : isPlaza ? 0xffe49e : 0xffb347;
    const bulbMat = new T.MeshBasicMaterial({ color: glowHex });

    const height = isArch ? 8.2 : isPlaza ? 7.0 : 6.8;
    addCyl(T, g, 0.08, 0.16, height, 7, poleMat, 0, height * 0.5, 0);
    addCyl(T, g, 0.24, 0.3, 0.55, 7, poleMat, 0, 0.28, 0);

    if (isArch) {
      // Modern Shahrah-e-Faisal arched cantilever mast
      addBox(T, g, 2.9, 0.16, 0.16, poleMat, 1.3, height - 0.15, 0, 0, 0, -0.18);
      const b = addBox(T, g, 0.7, 0.12, 0.36, bulbMat, 2.5, height - 0.42, 0);
      b.userData.nightEmissive = true;
    } else if (isPlaza) {
      // Ceremonial twin globe lamp
      addBox(T, g, 2.2, 0.14, 0.14, poleMat, 0, height - 0.2, 0);
      const b1 = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), bulbMat);
      b1.position.set(-1.05, height + 0.08, 0);
      b1.userData.nightEmissive = true;
      g.add(b1);
      const b2 = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), bulbMat);
      b2.position.set(1.05, height + 0.08, 0);
      b2.userData.nightEmissive = true;
      g.add(b2);
    } else {
      // Classic Karachi coastal twin-arm sodium lamp
      addBox(T, g, 2.8, 0.14, 0.14, poleMat, 0, height - 0.2, 0);
      const b1 = addBox(T, g, 0.55, 0.12, 0.28, bulbMat, -1.25, height - 0.32, 0);
      const b2 = addBox(T, g, 0.55, 0.12, 0.28, bulbMat, 1.25, height - 0.32, 0);
      b1.userData.nightEmissive = true;
      b2.userData.nightEmissive = true;
    }
    return g;
  }

  function buildProp(threeArg, kind, ctx) {
    const T = resolveTHREE(threeArg, ctx);
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;
    switch (kind) {
      case 'palm': return buildPalm(T, seed);
      case 'coastalWall': return buildCoastalWall(T, seed);
      case 'beachHut': return buildBeachHut(T, seed);
      case 'dhaba': return buildDhaba(T, seed);
      case 'neonSign': return buildNeonSign(T, seed);
      case 'billboard': return buildBillboard(T, seed);
      case 'tower': return buildTower(T, seed);
      case 'flyoverPillar': return buildFlyoverPillar(T, seed);
      case 'flag': return buildFlag(T, seed);
      case 'busStop': return buildBusStop(T, seed);
      case 'camel': return buildCamel(T);
      case 'streetCart': return buildStreetCart(T, seed);
      case 'parkedCar': return buildParkedCar(T, seed);
      case 'overheadBanner': return buildOverheadBanner(T, seed);
      case 'palmCluster': return buildPalmCluster(T, seed);
      case 'utilityPole': return buildUtilityPole(T, seed);
      case 'waterTank': return buildWaterTank(T, seed);
      case 'archLamp': return buildLampInternal(T, 'boulevardArch');
      default: return buildPalm(T, seed);
    }
  }

  function buildLamp(threeArg, style, ctx) {
    const T = resolveTHREE(threeArg, ctx);
    return buildLampInternal(T, style);
  }

  // --------------------------------------------------------------------------
  // Hero Landmarks
  // --------------------------------------------------------------------------
  function buildMazar(T) {
    const g = new T.Group();
    const marbleMat = new T.MeshStandardMaterial({ color: 0xf7f5ef, roughness: 0.32, metalness: 0.06 });
    const recessMat = new T.MeshLambertMaterial({ color: 0x3b4856 });
    const lawnMat = new T.MeshLambertMaterial({ color: 0x2c6e3b });
    const poolMat = new T.MeshStandardMaterial({ color: 0x2a8fb0, roughness: 0.18, metalness: 0.2 });
    const goldMat = new T.MeshStandardMaterial({ color: 0xe6b94c, metalness: 0.78, roughness: 0.25 });

    // Green landscaped terrace & reflecting pool
    addBox(T, g, 28, 0.5, 28, lawnMat, 0, 0.25, 0);
    addBox(T, g, 4.2, 0.12, 9.0, poolMat, 0, 0.54, 10.2);

    // Tiered white marble plinth
    addBox(T, g, 19, 1.4, 19, marbleMat, 0, 1.2, -1.0);
    addBox(T, g, 15.5, 1.4, 15.5, marbleMat, 0, 2.6, -1.0);

    // Iconic cubic sanctuary with tall curved arched portals
    addBox(T, g, 11.4, 9.0, 11.4, marbleMat, 0, 7.8, -1.0);
    addBox(T, g, 3.6, 5.8, 0.4, recessMat, 0, 6.2, 4.75);
    addBox(T, g, 3.6, 5.8, 0.4, recessMat, 0, 6.2, -6.75);
    addBox(T, g, 0.4, 5.8, 3.6, recessMat, 5.75, 6.2, -1.0);
    addBox(T, g, 0.4, 5.8, 3.6, recessMat, -5.75, 6.2, -1.0);

    // Iconic hemispherical white marble dome + brass finial
    const dome = new T.Mesh(
      new T.SphereGeometry(5.1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      marbleMat
    );
    dome.position.set(0, 12.1, -1.0);
    g.add(dome);
    addCyl(T, g, 0.08, 0.24, 2.6, 8, goldMat, 0, 18.2, -1.0);
    const orb = new T.Mesh(new T.SphereGeometry(0.32, 8, 6), goldMat);
    orb.position.set(0, 19.3, -1.0);
    g.add(orb);
    return g;
  }

  function buildFrere(T) {
    const g = new T.Group();
    const sandTex = makeSandstoneTex(T, '#d8b47c', '#b68f56');
    const stoneMat = sandTex
      ? new T.MeshLambertMaterial({ map: sandTex })
      : new T.MeshLambertMaterial({ color: 0xd8b47c });
    const trimMat = new T.MeshLambertMaterial({ color: 0xf1e1c4 });
    const roofMat = new T.MeshLambertMaterial({ color: 0x9c4a35 });
    const winMat = new T.MeshBasicMaterial({ color: 0x2c3e50 });
    const lawnMat = new T.MeshLambertMaterial({ color: 0x3b7a45 });

    // Garden plinth
    addBox(T, g, 24, 0.4, 16, lawnMat, 0, 0.2, 0);
    // Venetian-Gothic honey sandstone main hall
    addBox(T, g, 17, 6.4, 9.6, stoneMat, 0, 3.6, 0);
    // Arched facade windows
    for (let x = -6; x <= 6; x += 3) {
      addBox(T, g, 1.4, 3.1, 0.3, winMat, x, 3.6, 4.85);
      addBox(T, g, 1.4, 3.1, 0.3, winMat, x, 3.6, -4.85);
    }
    // Pitched terracotta roofs
    addBox(T, g, 17.8, 0.5, 5.9, roofMat, 0, 7.6, -2.1, 0.48);
    addBox(T, g, 17.8, 0.5, 5.9, roofMat, 0, 7.6, 2.1, -0.48);
    // Central clock spire / tower
    addBox(T, g, 3.4, 6.2, 3.4, stoneMat, 0, 9.8, 0);
    addBox(T, g, 3.8, 0.45, 3.8, trimMat, 0, 12.9, 0);
    const spire = new T.Mesh(new T.ConeGeometry(2.1, 5.8, 4), roofMat);
    spire.position.set(0, 16.0, 0);
    spire.rotation.y = Math.PI * 0.25;
    g.add(spire);
    return g;
  }

  function buildTeenTalwar(T) {
    const g = new T.Group();
    const marbleMat = new T.MeshStandardMaterial({ color: 0xf5f3ee, roughness: 0.28, metalness: 0.08 });
    const baseMat = new T.MeshLambertMaterial({ color: 0x3a6b40 });
    const trimMat = new T.MeshStandardMaterial({ color: 0xd9b355, metalness: 0.6, roughness: 0.35 });

    // Roundabout landscaped base
    addCyl(T, g, 6.8, 7.4, 0.7, 16, baseMat, 0, 0.35, 0);
    addCyl(T, g, 4.5, 5.0, 0.85, 14, marbleMat, 0, 1.05, 0);
    addCyl(T, g, 4.65, 4.65, 0.18, 14, trimMat, 0, 1.48, 0);

    // Three soaring marble sword sculptures arranged radially
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const pivot = new T.Group();
      pivot.rotation.y = a;

      // Blade shaft tapering upwards
      addBox(T, pivot, 1.15, 11.2, 0.42, marbleMat, 2.05, 7.0, 0, 0, 0, 0.14);
      // Pointed sword tip
      const tip = new T.Mesh(new T.ConeGeometry(0.62, 2.6, 4), marbleMat);
      tip.position.set(1.25, 13.5, 0);
      tip.rotation.z = 0.14;
      tip.scale.set(1.0, 1.0, 0.4);
      pivot.add(tip);
      // Inscribed gold cross-band
      addBox(T, pivot, 1.24, 0.35, 0.48, trimMat, 2.35, 4.8, 0, 0, 0, 0.14);
      g.add(pivot);
    }
    return g;
  }

  function buildLandmark(threeArg, id, ctx) {
    const T = resolveTHREE(threeArg, ctx);
    switch (id) {
      case 'mazar': return buildMazar(T);
      case 'frere': return buildFrere(T);
      case 'teentalwar': return buildTeenTalwar(T);
      default: return buildMazar(T);
    }
  }

  // --------------------------------------------------------------------------
  // Continuous Midground Backdrops (16-22m along Z, 8-18m tall)
  // --------------------------------------------------------------------------
  function buildBackdrop(threeArg, zone, ctx) {
    const T = resolveTHREE(threeArg, ctx);
    const g = new T.Group();
    const zid = (zone && zone.id) || 'clifton';
    const side = (ctx && typeof ctx.side === 'number') ? ctx.side : 1;
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;

    // Right side on coastal zones: Arabian Sea seawall, rolling surf, boats & headland
    if (side > 0 && (zid === 'clifton' || zid === 'dodarya')) {
      const seaMat = new T.MeshStandardMaterial({ color: 0x165f7a, roughness: 0.22, metalness: 0.2 });
      const sandMat = new T.MeshLambertMaterial({ color: 0xc9ab7c });
      const wallMat = new T.MeshLambertMaterial({ color: 0xd9cbb6 });
      const foamMat = new T.MeshBasicMaterial({ color: 0xffe4c4, transparent: true, opacity: 0.62 });
      const hullMat = new T.MeshLambertMaterial({ color: 0x5d3d28 });
      const sailMat = new T.MeshLambertMaterial({ color: 0xf6efe2, side: T.DoubleSide });
      const bulbMat = new T.MeshBasicMaterial({ color: 0xffc86b });

      // Wide promenade embankment + Arabian Sea plane
      addBox(T, g, 1.2, .42, 22.0, wallMat, -5.2, .12, 0);
      addBox(T, g, 8.0, 0.35, 22.0, sandMat, -0.5, 0.17, 0);
      addBox(T, g, 24.0, 0.2, 22.0, seaMat, 14.5, 0.02, 0);
      addBox(T, g, 0.9, 0.24, 21.8, foamMat, 3.6, 0.12, 0);
      addBox(T, g, 0.7, 0.22, 21.4, foamMat, 8.4, 0.1, 0);

      // Moored fishing boat or Do Darya illuminated pier deck
      if (zid === 'dodarya') {
        const deckMat = new T.MeshLambertMaterial({ color: 0x6b472b });
        addBox(T, g, 9.0, 1.1, 12.0, deckMat, 2.0, 1.1, (seed % 2 ? -2.2 : 2.2));
        addBox(T, g, 7.6, 3.2, 9.6, wallMat, 3.4, 3.1, (seed % 2 ? -2.2 : 2.2));
        for (let z = -4; z <= 4; z += 4) {
          const lantern = new T.Mesh(new T.SphereGeometry(0.28, 6, 5), bulbMat);
          lantern.position.set(-1.6, 3.2, z + (seed % 2 ? -2.2 : 2.2));
          lantern.userData.nightEmissive = true;
          g.add(lantern);
        }
      } else {
        const bz = (hash(seed) - 0.5) * 10;
        addBox(T, g, 1.8, 0.85, 5.4, hullMat, 10.5, 0.48, bz);
        const sail = new T.Mesh(new T.ConeGeometry(1.8, 4.6, 3), sailMat);
        sail.position.set(10.5, 3.1, bz);
        sail.scale.set(0.35, 1.0, 1.0);
        g.add(sail);
      }

      // Low sunset headland ridge silhouette behind sea
      const ridgeMat = new T.MeshLambertMaterial({ color: 0x2f3b52 });
      const ridge = new T.Mesh(new T.DodecahedronGeometry(1), ridgeMat);
      ridge.scale.set(14, 2 + hash(seed + 1) * 4, 22);
      ridge.position.set(55, -1.6, 0);
      g.add(ridge);
      return g;
    }

    // Mazar-e-Quaid & Frere Hall ceremonial sandstone/marble colonnade
    if (zid === 'mazar_plaza') {
      const stoneMat = new T.MeshLambertMaterial({ color: 0xe6dac4 });
      const trimMat = new T.MeshLambertMaterial({ color: 0xd0b07a });
      const hedgeMat = new T.MeshLambertMaterial({ color: 0x2d6639 });
      const glowMat = new T.MeshBasicMaterial({ color: 0xffe49e });

      addBox(T, g, 4.0, 2.2, 22.0, hedgeMat, -2.2, 1.1, 0);
      addBox(T, g, 5.5, 9.2, 21.0, stoneMat, 2.5, 4.6, 0);
      addBox(T, g, 6.2, 0.9, 21.6, trimMat, 2.5, 9.4, 0);
      for (let z = -7; z <= 7; z += 7) {
        const archGlow = addBox(T, g, 0.35, 4.2, 3.0, glowMat, -0.35, 4.0, z);
        archGlow.userData.nightEmissive = true;
      }
      return g;
    }

    // Dense mid-rise Karachi city block (Clifton apartments / Boat Basin / Shahrah-e-Faisal)
    const isShahrah = zid === 'shahrah';
    const isBoat = zid === 'boatbasin';
    const blockCount = 3;
    const zSpan = 21.0;
    const segZ = zSpan / blockCount;

    for (let i = 0; i < blockCount; i++) {
      const s = seed * 7 + i * 13 + (side < 0 ? 101 : 0);
      const h = isShahrah
        ? 13.0 + hash(s) * 7.0
        : isBoat
          ? 8.5 + hash(s) * 4.5
          : 10.0 + hash(s) * 6.0;
      const w = 6.5 + hash(s + 3) * 3.0;
      const cz = -zSpan * 0.5 + segZ * (i + 0.5);
      const baseHex = isShahrah
        ? pick(['#8f9db0', '#b5bec9', '#6e7e94', '#c2b9a7'], s)
        : isBoat
          ? pick(['#2d2438', '#c8b496', '#b89f82', '#39465c'], s)
          : pick(['#dfd2bc', '#d4c3aa', '#c9d4d9', '#e5cbb8'], s);
      const litHex = isBoat ? '#ff7b9c' : '#ffd280';

      const tex = makeWindowFacadeTex(T, baseHex, litHex, 4, 6);
      const wallMat = tex
        ? new T.MeshLambertMaterial({ map: tex })
        : new T.MeshLambertMaterial({ color: baseHex });
      const bldg = addBox(T, g, w, h, segZ - 0.55, wallMat, 0, h * 0.5, cz);
      if (tex) bldg.userData.nightEmissive = true;

      // Rooftop parapet trim
      const roofMat = new T.MeshLambertMaterial({ color: 0x454e5e });
      addBox(T, g, w + 0.4, 0.7, segZ - 0.35, roofMat, 0, h + 0.35, cz);

      // Glowing neon strip on Boat Basin or aviation beacon on Shahrah towers
      if (isBoat) {
        const neonColor = pick([0xff477e, 0x00f5d4, 0xffd166], s);
        const neonMat = new T.MeshBasicMaterial({ color: neonColor });
        const strip = addBox(T, g, 0.32, 0.48, segZ - 1.2, neonMat, (side > 0 ? -w * 0.5 - 0.16 : w * 0.5 + 0.16), 3.6, cz);
        strip.userData.nightEmissive = true;
      } else if (isShahrah && i === 1) {
        const beaconMat = new T.MeshBasicMaterial({ color: 0xff5252 });
        const beacon = new T.Mesh(new T.SphereGeometry(0.28, 6, 5), beaconMat);
        beacon.position.set(0, h + 1.1, cz);
        beacon.userData.nightEmissive = true;
        g.add(beacon);
      }
    }
    return g;
  }

  gRoot.NFSTracks.karachi = {
    id: 'karachi',
    city: 'Karachi',
    gantryStyle: gantryStyle,
    potholeProfile: potholeProfile,
    dayNight: dayNight,
    zones: zones,
    landmarkPlacements: landmarkPlacements,
    buildProp: buildProp,
    buildLamp: buildLamp,
    buildLandmark: buildLandmark,
    buildBackdrop: buildBackdrop
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
