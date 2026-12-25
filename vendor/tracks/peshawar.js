/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/peshawar.js
 * Peshawar — Khyber Bazaar to Bala Hisar (GOLDEN HOUR, weather: 'dust')
 * Procedural Three.js (0.149.0) neighborhood, prop, lamp & landmark module.
 * Zero external dependencies. Every CanvasTexture is <= 256px and tagged
 * with `tex._nfsOwned = true` for clean VRAM disposal by disposeObj().
 * ============================================================================ */
(function (root) {
  'use strict';

  function resolveTHREE(argTHREE, ctx) {
    return argTHREE || (ctx && ctx.THREE) || (root && root.THREE) || (typeof window !== 'undefined' && window.THREE);
  }

  function makeRng(seed) {
    let s = (seed | 0) || 1947;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getSeed(ctx, fallback) {
    if (ctx && typeof ctx.seed === 'number') return ctx.seed | 0;
    return fallback | 0;
  }

  function getSide(ctx) {
    if (ctx && (ctx.side === 'left' || ctx.side === 'right')) return ctx.side;
    return 'right';
  }

  function makeCanvasTex(THREE, w, h, drawFn, repeatX, repeatY) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = Math.min(256, w || 128);
    cv.height = Math.min(256, h || 128);
    const c = cv.getContext && cv.getContext('2d');
    if (c && typeof drawFn === 'function') {
      drawFn(c, cv.width, cv.height);
    }
    const tex = new THREE.CanvasTexture(cv); if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    if (repeatX || repeatY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (tex.repeat && typeof tex.repeat.set === 'function') {
        tex.repeat.set(repeatX || 1, repeatY || 1);
      }
    }
    tex._nfsOwned = true;
    return tex;
  }

  // ---------- Procedural textures (all <= 256px, _nfsOwned = true) ----------

  function makeSignTex(THREE, title, subtitle, bg, accent, textCol, borderCol) {
    return makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      c.fillStyle = bg || '#1d2d30';
      c.fillRect(0, 0, w, h);

      // Ornate truck-art border frame
      c.strokeStyle = borderCol || accent || '#f0b429';
      c.lineWidth = 6;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.strokeStyle = accent || '#0d9488';
      c.lineWidth = 2;
      c.strokeRect(11, 11, w - 22, h - 22);

      // Corner diamond medallions
      const corners = [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]];
      c.fillStyle = '#e11d74';
      for (const pt of corners) {
        c.beginPath();
        c.moveTo(pt[0], pt[1] - 7);
        c.lineTo(pt[0] + 7, pt[1]);
        c.lineTo(pt[0], pt[1] + 7);
        c.lineTo(pt[0] - 7, pt[1]);
        c.closePath();
        c.fill();
      }

      // Inner scalloped accent bar
      c.fillStyle = accent || '#0d9488';
      c.fillRect(26, h - 42, w - 52, 24);

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = textCol || '#fff7e6';
      c.font = 'bold 26px Georgia, serif';
      c.fillText(String(title || 'PESHAWAR').slice(0, 18), w / 2, 48);

      c.fillStyle = '#fff9eb';
      c.font = 'bold 14px sans-serif';
      c.fillText(String(subtitle || 'KHYBER BAZAAR').slice(0, 24), w / 2, h - 30);
    });
  }

  function makeTruckArtTex(THREE, seed) {
    const rng = makeRng(seed || 77);
    const palettes = [
      ['#0d9488', '#e11d74', '#f59e0b', '#fef3c7', '#1e3a5f'],
      ['#b45309', '#0f766e', '#db2777', '#fde68a', '#3b1d2e'],
      ['#155e75', '#ea580c', '#eab308', '#ec4899', '#fff7ed']
    ];
    const pal = palettes[Math.abs(seed || 0) % palettes.length];
    return makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      c.fillStyle = pal[4];
      c.fillRect(0, 0, w, h);

      // Alternating diamond border top & bottom
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = (x / 16) % 2 === 0 ? pal[2] : pal[1];
        c.beginPath();
        c.moveTo(x + 8, 2); c.lineTo(x + 15, 10); c.lineTo(x + 8, 18); c.lineTo(x + 1, 10);
        c.closePath(); c.fill();

        c.fillStyle = (x / 16) % 2 === 0 ? pal[0] : pal[2];
        c.beginPath();
        c.moveTo(x + 8, h - 18); c.lineTo(x + 15, h - 10); c.lineTo(x + 8, h - 2); c.lineTo(x + 1, h - 10);
        c.closePath(); c.fill();
      }

      // Central floral rosette
      c.fillStyle = pal[0];
      c.fillRect(10, 22, w - 20, h - 44);
      const cx = w / 2, cy = h / 2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        c.fillStyle = i % 2 === 0 ? pal[1] : pal[2];
        c.beginPath();
        c.arc(cx + Math.cos(a) * 26, cy + Math.sin(a) * 18, 9, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = pal[3];
      c.beginPath(); c.arc(cx, cy, 18, 0, Math.PI * 2); c.fill();
      c.fillStyle = pal[1];
      c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = pal[2];
      c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();

      // Side medallions
      for (const sx of [46, w - 46]) {
        c.fillStyle = pal[2];
        c.beginPath(); c.arc(sx, cy, 16, 0, Math.PI * 2); c.fill();
        c.fillStyle = pal[1];
        c.beginPath(); c.arc(sx, cy, 9, 0, Math.PI * 2); c.fill();
        c.fillStyle = pal[3];
        c.beginPath(); c.arc(sx, cy, 4, 0, Math.PI * 2); c.fill();
      }
      // Small decorative dots
      for (let i = 0; i < 18; i++) {
        c.fillStyle = pal[i % pal.length];
        c.beginPath();
        c.arc(20 + rng() * (w - 40), 26 + rng() * (h - 52), 2.2, 0, Math.PI * 2);
        c.fill();
      }
    });
  }

  function makeAwningTex(THREE, colA, colB) {
    return makeCanvasTex(THREE, 128, 64, (c, w, h) => {
      const stripes = 8;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        c.fillStyle = i % 2 === 0 ? (colA || '#c2410c') : (colB || '#fef3c7');
        c.fillRect(i * sw, 0, sw + 1, h);
      }
      c.fillStyle = 'rgba(0,0,0,0.16)';
      c.fillRect(0, h - 10, w, 10);
    });
  }

  function makeCarpetTex(THREE, seed) {
    const schemes = [
      ['#7f1d1d', '#d97706', '#0f766e', '#fde68a'],
      ['#1e3a5f', '#be123c', '#eab308', '#f5f5f4'],
      ['#7c2d12', '#0d9488', '#f59e0b', '#fef3c7']
    ];
    const s = schemes[Math.abs(seed || 0) % schemes.length];
    return makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = s[0];
      c.fillRect(0, 0, w, h);
      c.strokeStyle = s[1]; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
      c.strokeStyle = s[3]; c.lineWidth = 3; c.strokeRect(14, 14, w - 28, h - 28);
      c.fillStyle = s[2];
      c.beginPath();
      c.moveTo(w / 2, 22); c.lineTo(w - 24, h / 2); c.lineTo(w / 2, h - 22); c.lineTo(24, h / 2);
      c.closePath(); c.fill();
      c.fillStyle = s[1];
      c.beginPath();
      c.moveTo(w / 2, 38); c.lineTo(w - 40, h / 2); c.lineTo(w / 2, h - 38); c.lineTo(40, h / 2);
      c.closePath(); c.fill();
      c.fillStyle = s[3];
      c.beginPath(); c.arc(w / 2, h / 2, 10, 0, Math.PI * 2); c.fill();
    });
  }

  function makeTileDomeTex(THREE) {
    return makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = '#0f766e';
      c.fillRect(0, 0, w, h);
      // Vertical ribs
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = x % 32 === 0 ? '#14b8a6' : '#0d5e58';
        c.fillRect(x, 0, 6, h);
      }
      // Horizontal mosaic bands
      for (const by of [28, 64, 96]) {
        c.fillStyle = '#f59e0b';
        c.fillRect(0, by, w, 5);
        c.fillStyle = '#fef3c7';
        c.fillRect(0, by + 6, w, 3);
      }
    }, 2, 1);
  }

  function makePakistanFlagTex(THREE) {
    return makeCanvasTex(THREE, 128, 64, (c, w, h) => {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w * 0.25, h);
      c.fillStyle = '#01411c';
      c.fillRect(w * 0.25, 0, w * 0.75, h);
      const cx = w * 0.625, cy = h * 0.5;
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(cx, cy, 18, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#01411c';
      c.beginPath(); c.arc(cx + 5.5, cy - 3.5, 15.5, 0, Math.PI * 2); c.fill();
      // Five-point star
      c.fillStyle = '#ffffff';
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 6.5 : 2.8;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = cx + 10 + Math.cos(a) * r;
        const py = cy - 7 + Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
    });
  }

  function makeMudBrickTex(THREE, baseHex, mortarHex) {
    return makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = baseHex || '#b97b49';
      c.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      c.fillStyle = mortarHex || 'rgba(72,40,18,0.28)';
      for (let r = 0; r < rows; r++) {
        c.fillRect(0, r * rh, w, 2);
        const off = (r % 2) * 16;
        for (let x = off; x < w; x += 32) {
          c.fillRect(x, r * rh, 2, rh);
        }
      }
      // Subtle sun-baked grain
      const rng = makeRng(421);
      for (let i = 0; i < 120; i++) {
        c.fillStyle = i % 2 === 0 ? 'rgba(255,228,180,0.08)' : 'rgba(54,30,12,0.1)';
        c.fillRect(rng() * w, rng() * h, 4, 3);
      }
    }, 2, 1);
  }

  // ---------- Authentic Peshawar billboard copy ----------

  const BILLBOARDS = [
    ['QISSA KHWANI', 'STORYTELLERS BAZAAR', '#3f1d0b', '#0d9488'],
    ['KHYBER BAZAAR', 'PESHAWAR HERITAGE', '#155e75', '#e11d74'],
    ['CHOWK YADGAR', 'OLD CITY HEART', '#1e3a5f', '#f59e0b'],
    ['BALA HISAR', 'FORT OF PESHAWAR', '#5c2814', '#d97706'],
    ['CHAPPLI KABAB', 'FRESH · SIZZLING', '#4a1220', '#ea580c'],
    ['KAHWA KHANA', 'GREEN TEA & CARDAMOM', '#0f4c45', '#f59e0b'],
    ['PESHAWAR', 'CITY OF FLOWERS', '#1f2937', '#0d9488']
  ];

  // ---------- Sequential Neighborhood Zones (0.0 -> 1.0) ----------

  const ZONES = [
    {
      id: 'qissa_khwani',
      name: 'Qissa Khwani Bazaar',
      subtitle: 'Storytellers Bazaar · Samovar Kahwa',
      startFrac: 0.0,
      endFrac: 0.22,
      props: ['mudHouse', 'timberBalcony', 'bazaarStall', 'carpetRack', 'dhaba', 'wire', 'parkedCar', 'overheadBanner', 'streetClutter'],
      billboards: [
        ['QISSA KHWANI', 'STORYTELLERS BAZAAR'],
        ['KAHWA KHANA', 'GREEN TEA & CARDAMOM'],
        ['CHAPPLI KABAB', 'FRESH · SIZZLING']
      ],
      sideBias: {
        left: ['mudHouse', 'timberBalcony', 'dhaba', 'carpetRack', 'bazaarStall', 'streetClutter', 'overheadBanner', 'wire'],
        right: ['bazaarStall', 'mudHouse', 'timberBalcony', 'parkedCar', 'carpetRack', 'dhaba', 'streetClutter', 'wire']
      },
      accent: '#d97706',
      lampStyle: 'bazaar'
    },
    {
      id: 'khyber_bazaar',
      name: 'Khyber Bazaar & Truck-Art Strip',
      subtitle: 'Hand-Painted Arches · Folk Art',
      startFrac: 0.22,
      endFrac: 0.44,
      props: ['truckart', 'billboard', 'bazaarStall', 'carpetRack', 'camel', 'timberBalcony', 'parkedCar', 'overheadBanner', 'streetClutter'],
      billboards: [
        ['KHYBER BAZAAR', 'TRUCK ART STRIP'],
        ['CHAPPLI KABAB', 'PESHAWAR SPECIAL'],
        ['PESHAWAR', 'CITY OF FLOWERS']
      ],
      sideBias: {
        left: ['truckart', 'bazaarStall', 'parkedCar', 'billboard', 'timberBalcony', 'overheadBanner', 'carpetRack'],
        right: ['truckart', 'camel', 'bazaarStall', 'billboard', 'streetClutter', 'parkedCar', 'carpetRack']
      },
      accent: '#e11d74',
      lampStyle: 'lantern'
    },
    {
      id: 'chowk_yadgar',
      name: 'Chowk Yadgar & Old Heritage Core',
      subtitle: 'Turquoise Shrine · Golden Lanterns',
      startFrac: 0.44,
      endFrac: 0.64,
      props: ['shrine', 'pennants', 'flag', 'mudHouse', 'bazaarStall', 'dhaba', 'parkedCar', 'overheadBanner', 'streetClutter', 'foliageCluster'],
      billboards: [
        ['CHOWK YADGAR', 'OLD CITY HEART'],
        ['PESHAWAR', 'HERITAGE GATEWAY'],
        ['KAHWA KHANA', 'OPEN TILL DAWN']
      ],
      sideBias: {
        left: ['mudHouse', 'pennants', 'flag', 'dhaba', 'parkedCar', 'overheadBanner', 'bazaarStall', 'streetClutter'],
        right: ['shrine', 'pennants', 'flag', 'mudHouse', 'foliageCluster', 'bazaarStall', 'parkedCar']
      },
      accent: '#0d9488',
      lampStyle: 'heritage'
    },
    {
      id: 'jamrud_karkhano',
      name: 'Jamrud Road & Karkhano Approach',
      subtitle: 'Sandstone Walls · Roadside Dhabas',
      startFrac: 0.64,
      endFrac: 0.82,
      props: ['wall', 'dhaba', 'pennants', 'billboard', 'acacia', 'flag', 'parkedCar', 'streetClutter', 'foliageCluster', 'overheadBanner'],
      billboards: [
        ['BALA HISAR', 'FORT APPROACH'],
        ['CHAPPLI KABAB', 'ROADSIDE DHABA'],
        ['KHYBER BAZAAR', 'JAMRUD ROAD']
      ],
      sideBias: {
        left: ['wall', 'dhaba', 'parkedCar', 'billboard', 'foliageCluster', 'streetClutter', 'pennants'],
        right: ['wall', 'flag', 'acacia', 'dhaba', 'billboard', 'parkedCar', 'overheadBanner', 'foliageCluster']
      },
      accent: '#c27b38',
      lampStyle: 'highway'
    },
    {
      id: 'bala_hisar_approach',
      name: 'Bala Hisar & Bab-e-Khyber Approach',
      subtitle: 'Ochre Ramparts · Gateway Vista',
      startFrac: 0.82,
      endFrac: 1.0,
      props: ['wall', 'acacia', 'flag', 'truckart', 'camel', 'billboard', 'foliageCluster', 'parkedCar', 'streetClutter', 'overheadBanner'],
      billboards: [
        ['BALA HISAR', 'FORT OF PESHAWAR'],
        ['PESHAWAR', 'GATEWAY TO KHYBER']
      ],
      sideBias: {
        left: ['wall', 'foliageCluster', 'acacia', 'flag', 'truckart', 'streetClutter', 'overheadBanner'],
        right: ['wall', 'acacia', 'camel', 'flag', 'foliageCluster', 'parkedCar', 'billboard']
      },
      accent: '#b45309',
      lampStyle: 'highway'
    }
  ];

  // ---------- Landmarks ----------

  const LANDMARK_PLACEMENTS = [
    { id: 'shrine', frac: 0.50, side: 'right', lateral: 22, yawOffset: -0.22 },
    { id: 'balahisar', frac: 0.88, side: 'left', lateral: 36, yawOffset: 0.2 },
    { id: 'babkhyber', frac: 0.96, side: 'right', lateral: 20, yawOffset: -Math.PI / 2 }
  ];

  function buildBalaHisar(THREE) {
    const g = new THREE.Group();
    const mudTex = makeMudBrickTex(THREE, '#ba7a43', 'rgba(68,36,16,0.32)');
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xc2834b, map: mudTex || undefined });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x8f562b });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0xd9a26c });
    const archMat = new THREE.MeshLambertMaterial({ color: 0x2c1b10 });

    // Broad earthen mound plinth
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(20, 27, 4.5, 10), darkMat);
    mound.position.y = 2.25;
    g.add(mound);

    // Main sloped citadel wall
    const keep = new THREE.Mesh(new THREE.BoxGeometry(30, 10.5, 16), wallMat);
    keep.position.y = 9.2;
    g.add(keep);

    // Upper recessed tier
    const upper = new THREE.Mesh(new THREE.BoxGeometry(20, 5.5, 10), wallMat);
    upper.position.set(0, 16.5, -1);
    g.add(upper);

    // Rounded bastion towers at corners
    const towerPos = [[-14.5, 7.6], [14.5, 7.6], [-14.5, -7.6], [14.5, -7.6]];
    for (const [tx, tz] of towerPos) {
      const bastion = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.2, 13.5, 12), wallMat);
      bastion.position.set(tx, 10.5, tz);
      g.add(bastion);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.6, 1.0, 12), trimMat);
      cap.position.set(tx, 17.4, tz);
      g.add(cap);
      // Crenellations on bastion rim
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.9), trimMat);
        merlon.position.set(tx + Math.cos(a) * 3.1, 18.4, tz + Math.sin(a) * 3.1);
        merlon.rotation.y = -a;
        g.add(merlon);
      }
    }

    // Main wall crenellated battlements
    for (let x = -11; x <= 11; x += 2.75) {
      const mFront = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.9), trimMat);
      mFront.position.set(x, 15.1, 7.7);
      g.add(mFront);
      const mBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.9), trimMat);
      mBack.position.set(x, 15.1, -7.7);
      g.add(mBack);
    }

    // Arched gateway recess facing +Z
    const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.2, 1.2), trimMat);
    gateFrame.position.set(0, 7.8, 8.2);
    g.add(gateFrame);
    const gateVoid = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 1.3), archMat);
    gateVoid.position.set(0, 6.8, 8.35);
    g.add(gateVoid);

    // Flagpole atop citadel
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.0, 6), new THREE.MeshLambertMaterial({ color: 0x3b3530 }));
    pole.position.set(0, 22.6, -1);
    g.add(pole);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.5),
      new THREE.MeshBasicMaterial({ map: makePakistanFlagTex(THREE), side: THREE.DoubleSide })
    );
    flag.position.set(2.1, 24.8, -1);
    g.add(flag);

    g.userData.landmarkId = 'balahisar';
    return g;
  }

  function buildBabKhyber(THREE) {
    const g = new THREE.Group();
    const stoneTex = makeMudBrickTex(THREE, '#c89b66', 'rgba(84,54,28,0.24)');
    const stone = new THREE.MeshLambertMaterial({ color: 0xc99c68, map: stoneTex || undefined });
    const trim = new THREE.MeshLambertMaterial({ color: 0xe2be8a });
    const dark = new THREE.MeshLambertMaterial({ color: 0x4b331d });
    const plaqueTex = makeSignTex(THREE, 'BAB-E-KHYBER', 'PESHAWAR · EST. 1963', '#3b2412', '#0d9488', '#fef3c7', '#f59e0b');

    // Left and right piers flanking central arch
    for (const sx of [-7.2, 7.2]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(5.6, 13.5, 4.4), stone);
      pier.position.set(sx, 6.75, 0);
      g.add(pier);
      const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.2, 5.2), dark);
      base.position.set(sx, 1.1, 0);
      g.add(base);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.9, 5.1), trim);
      cornice.position.set(sx, 13.9, 0);
      g.add(cornice);

      // Flanking turret tower
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 16.5, 10), stone);
      turret.position.set(sx * 1.48, 8.25, 0);
      g.add(turret);
      const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.3, 1.1, 10), trim);
      turretTop.position.set(sx * 1.48, 16.9, 0);
      g.add(turretTop);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.7), trim);
        m.position.set(sx * 1.48 + Math.cos(a) * 2.0, 17.8, Math.sin(a) * 2.0);
        g.add(m);
      }
    }

    // Overhead monumental lintel spanning the arch
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(19.8, 4.2, 4.2), stone);
    lintel.position.set(0, 12.6, 0);
    g.add(lintel);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.2, 4.8), trim);
    parapet.position.set(0, 15.2, 0);
    g.add(parapet);

    // Stepped battlements across the top
    for (let x = -8.5; x <= 8.5; x += 2.125) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.8), trim);
      merlon.position.set(x, 16.3, 1.9);
      g.add(merlon);
    }

    // Pointed arch inner trim (simplified angled voussoir segments)
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + (i / 6) * 0.76);
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 4.35), trim);
      block.position.set(Math.cos(a) * 4.5, 6.9 + Math.sin(a) * 4.0, 0);
      block.rotation.z = a - Math.PI / 2;
      g.add(block);
    }

    // Front & back name plaque
    const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.8), plaqueMat);
    pf.position.set(0, 12.6, -2.16);
    pf.rotation.y = Math.PI;
    g.add(pf);
    const pb = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 2.8), plaqueMat);
    pb.position.set(0, 12.6, 2.16);
    g.add(pb);

    g.userData.landmarkId = 'babkhyber';
    return g;
  }

  function buildShrineLandmark(THREE) {
    const g = new THREE.Group();
    const plaster = new THREE.MeshLambertMaterial({ color: 0xf4efe2 });
    const tealTrim = new THREE.MeshLambertMaterial({ color: 0x0d9488 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b44c, metalness: 0.7, roughness: 0.28 });
    const archDark = new THREE.MeshLambertMaterial({ color: 0x1e2c2b });
    const domeTex = makeTileDomeTex(THREE);
    const domeMat = new THREE.MeshStandardMaterial({ color: 0x14a89a, map: domeTex || undefined, roughness: 0.35, metalness: 0.15 });

    // Courtyard plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.0, 15.5), new THREE.MeshLambertMaterial({ color: 0xd6c7ad }));
    plinth.position.y = 0.5;
    g.add(plinth);

    // Main whitewashed sanctuary
    const body = new THREE.Mesh(new THREE.BoxGeometry(11.4, 7.2, 11.4), plaster);
    body.position.y = 4.6;
    g.add(body);

    // Turquoise glazed cornice band
    const band = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.85, 12.0), tealTrim);
    band.position.y = 8.4;
    g.add(band);

    // Corner slender minarets
    for (const sx of [-5.2, 5.2]) {
      for (const sz of [-5.2, 5.2]) {
        const min = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 12.2, 8), plaster);
        min.position.set(sx, 7.1, sz);
        g.add(min);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 8), domeMat);
        cap.position.set(sx, 13.4, sz);
        g.add(cap);
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.2, 6), goldMat);
        pin.position.set(sx, 14.3, sz);
        g.add(pin);
      }
    }

    // Drum & ribbed emerald/turquoise dome
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 2.0, 16), plaster);
    drum.position.y = 9.7;
    g.add(drum);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), domeMat);
    dome.position.y = 10.6;
    g.add(dome);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.6, 6), goldMat);
    finial.position.y = 15.8;
    g.add(finial);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), goldMat);
    orb.position.y = 15.2;
    g.add(orb);

    // Carved arched entryway facing -Z (and echoed on +Z)
    for (const sz of [-5.78, 5.78]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.0, 0.35), tealTrim);
      frame.position.set(0, 3.4, sz);
      g.add(frame);
      const recess = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.9, 0.42), archDark);
      recess.position.set(0, 2.85, sz);
      g.add(recess);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd073 }));
      glow.position.set(0, 4.2, sz + (sz < 0 ? -0.35 : 0.35));
      g.add(glow);
    }

    g.userData.landmarkId = 'shrine';
    return g;
  }

  function buildLandmark(argTHREE, id, ctx) {
    const THREE = resolveTHREE(argTHREE, ctx);
    if (id === 'balahisar') return buildBalaHisar(THREE);
    if (id === 'babkhyber') return buildBabKhyber(THREE);
    if (id === 'shrine') return buildShrineLandmark(THREE);
    return buildBalaHisar(THREE);
  }

  // ---------- Props ----------

  function buildMudHouse(THREE, seed) {
    const g = new THREE.Group();
    const rng = makeRng(seed);
    const w = 5.6 + rng() * 1.6;
    const h = 5.8 + rng() * 2.2;
    const d = 4.6;
    const shades = [0xb97c4c, 0xc7925e, 0xa96e3f, 0xd0a06c];
    const col = shades[Math.abs(seed) % shades.length];
    const mudMat = new THREE.MeshLambertMaterial({ color: col, map: makeMudBrickTex(THREE, '#bf8552', 'rgba(65,38,18,0.22)') || undefined });
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x4e3018 });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x8f5b2d });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mudMat);
    body.position.y = h / 2;
    g.add(body);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.5, d + 0.3), trimMat);
    parapet.position.y = h + 0.25;
    g.add(parapet);

    // Carved wooden ground doorway facing -Z
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 0.16), woodMat);
    door.position.set(0, 1.15, -d / 2 - 0.04);
    g.add(door);

    // Warm glowing upper windows
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffc66d });
    for (const wx of [-1.5, 1.5]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.18), woodMat);
      frame.position.set(wx, h * 0.66, -d / 2 - 0.03);
      g.add(frame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.2), winMat);
      pane.position.set(wx, h * 0.66, -d / 2 - 0.05);
      g.add(pane);
    }
    return g;
  }

  function buildTimberBalcony(THREE, seed) {
    const g = buildMudHouse(THREE, seed + 17);
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x5c361a });
    const darkWood = new THREE.MeshLambertMaterial({ color: 0x3b2210 });
    const accentMat = new THREE.MeshLambertMaterial({ color: 0x0d9488 });

    // Projecting carved timber jharoka balcony facing -Z
    const floor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.26, 1.45), darkWood);
    floor.position.set(0, 3.3, -2.95);
    g.add(floor);

    // Corbel brackets underneath
    for (const bx of [-1.8, 0, 1.8]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 1.1), darkWood);
      bracket.position.set(bx, 2.9, -2.75);
      g.add(bracket);
    }

    // Railing lattice
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.95, 0.16), woodMat);
    rail.position.set(0, 3.9, -3.55);
    g.add(rail);
    for (let x = -1.6; x <= 1.6; x += 0.8) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.16), woodMat);
      post.position.set(x, 4.55, -3.55);
      g.add(post);
    }

    // Slanted canopy roof with painted teal fascia
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.22, 1.8), darkWood);
    roof.position.set(0, 5.75, -3.0);
    roof.rotation.x = 0.2;
    g.add(roof);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(4.72, 0.22, 0.12), accentMat);
    fascia.position.set(0, 5.58, -3.86);
    g.add(fascia);

    return g;
  }

  function buildBazaarStall(THREE, seed) {
    const g = new THREE.Group();
    const awningCols = [['#c2410c', '#fef3c7'], ['#0d9488', '#fef3c7'], ['#be123c', '#fde68a']];
    const pair = awningCols[Math.abs(seed) % awningCols.length];
    const wood = new THREE.MeshLambertMaterial({ color: 0x56351c });
    const awningMat = new THREE.MeshLambertMaterial({ map: makeAwningTex(THREE, pair[0], pair[1]), side: THREE.DoubleSide });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd99b38, metalness: 0.72, roughness: 0.32 });
    const spiceCols = [0xc2410c, 0xeab308, 0xb91c1c, 0x15803d];

    // Counter table
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 2.0), wood);
    counter.position.y = 0.5;
    g.add(counter);

    // Corner poles
    for (const px of [-2.15, 2.15]) {
      for (const pz of [-0.9, 0.9]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.0, 6), wood);
        pole.position.set(px, 1.5, pz);
        g.add(pole);
      }
    }

    // Striped angled awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.12, 2.8), awningMat);
    awning.position.set(0, 2.95, -0.2);
    awning.rotation.x = 0.24;
    g.add(awning);

    // Brass copper vessels & spice mounds on counter
    for (let i = 0; i < 4; i++) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.45, 8), brass);
      pot.position.set(-1.5 + i * 0.55, 1.22, -0.35);
      g.add(pot);
    }
    for (let i = 0; i < 3; i++) {
      const sack = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.42, 7),
        new THREE.MeshLambertMaterial({ color: spiceCols[(Math.abs(seed) + i) % spiceCols.length] })
      );
      sack.position.set(0.6 + i * 0.65, 1.21, -0.35);
      g.add(sack);
    }

    // Hanging warm stall bulb
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd06e }));
    bulb.position.set(0, 2.68, -0.9);
    g.add(bulb);

    return g;
  }

  function buildCarpetRack(THREE, seed) {
    const g = new THREE.Group();
    const wood = new THREE.MeshLambertMaterial({ color: 0x4b2e19 });
    // Frame
    for (const px of [-2.0, 2.0]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 0.14), wood);
      leg.position.set(px, 1.6, 0);
      g.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.1), wood);
      foot.position.set(px, 0.06, 0);
      g.add(foot);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.14, 0.14), wood);
    bar.position.set(0, 3.1, 0);
    g.add(bar);

    // Three draped patterned Afghan/Peshawari rugs
    for (let i = 0; i < 3; i++) {
      const rugMat = new THREE.MeshLambertMaterial({
        map: makeCarpetTex(THREE, seed + i * 13),
        side: THREE.DoubleSide
      });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.35), rugMat);
      rug.position.set(-1.25 + i * 1.25, 1.9, -0.06);
      g.add(rug);
    }
    return g;
  }

  function buildDhaba(THREE, seed) {
    const g = new THREE.Group();
    const wall = new THREE.MeshLambertMaterial({ color: 0x7c4f2b });
    const roof = new THREE.MeshLambertMaterial({ color: 0x4a2e18 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xe2a840, metalness: 0.78, roughness: 0.25 });
    const teal = new THREE.MeshLambertMaterial({ color: 0x0f766e });

    const hut = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.8, 3.6), wall);
    hut.position.y = 1.4;
    g.add(hut);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 4.4), roof);
    canopy.position.set(0, 2.9, -0.2);
    g.add(canopy);

    // Painted signboard on awning fascia
    const title = seed % 2 === 0 ? 'KAHWA KHANA' : 'CHAPPLI KABAB';
    const sub = seed % 2 === 0 ? 'SAMOVAR GREEN TEA' : 'PESHAWAR SPECIAL';
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 1.0),
      new THREE.MeshBasicMaterial({ map: makeSignTex(THREE, title, sub, '#2c170b', '#0d9488', '#fef3c7', '#f59e0b') })
    );
    signFace.position.set(0, 3.45, -2.05);
    signFace.rotation.y = Math.PI;
    g.add(signFace);

    // Gleaming brass samovar pot out front
    const samovarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.5, 8), brass);
    samovarBase.position.set(-1.6, 0.95, -2.05);
    g.add(samovarBase);
    const samovarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.85, 8), brass);
    samovarBody.position.set(-1.6, 1.55, -2.05);
    g.add(samovarBody);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 0.7), teal);
    bench.position.set(1.2, 0.225, -2.15);
    g.add(bench);

    // Glowing golden-hour fairy bulbs under awning
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    for (let i = -2; i <= 2; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), bulbMat);
      b.position.set(i * 1.25, 2.66, -2.25);
      g.add(b);
    }

    return g;
  }

  function buildTruckArtArch(THREE, seed) {
    const g = new THREE.Group();
    const tex = makeTruckArtTex(THREE, seed);
    const artMat = new THREE.MeshBasicMaterial({ map: tex });
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x0f766e });
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });

    // Twin painted pillars
    for (const sx of [-2.4, 2.4]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.6, 0.55), frameMat);
      pillar.position.set(sx, 2.3, 0);
      g.add(pillar);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.35, 0.72), goldMat);
      collar.position.set(sx, 4.65, 0);
      g.add(collar);
    }

    // Ornate central painted panel facing -Z & +Z
    const backBox = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 0.32), frameMat);
    backBox.position.set(0, 4.85, 0);
    g.add(backBox);

    const panelF = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 1.9), artMat);
    panelF.position.set(0, 4.85, -0.18);
    panelF.rotation.y = Math.PI;
    g.add(panelF);
    const panelB = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 1.9), artMat);
    panelB.position.set(0, 4.85, 0.18);
    g.add(panelB);

    // Decorative triangular crown spires
    for (let i = -2; i <= 2; i++) {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 5), i % 2 === 0 ? goldMat : new THREE.MeshLambertMaterial({ color: 0xe11d74 }));
      spire.position.set(i * 1.0, 6.22, 0);
      g.add(spire);
    }

    return g;
  }

  function buildWireSpan(THREE, seed) {
    const g = new THREE.Group();
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x3b3530 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x1a1816 });

    for (const sx of [-0.0, 0.0]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 7.0, 6), poleMat);
      pole.position.set(sx, 3.5, 0);
      g.add(pole);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.14), poleMat);
    cross.position.set(0, 6.65, 0);
    g.add(cross);

    // Sagging catenary power wires reaching across side edge
    for (let w = 0; w < 3; w++) {
      const pts = [];
      const zOff = (w - 1) * 0.35;
      const sag = 0.7 + (w % 2) * 0.35;
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = (t - 0.5) * 9.0;
        const y = 6.6 - Math.sin(t * Math.PI) * sag - ((Math.abs(seed) + w) % 2) * 0.18;
        pts.push(new THREE.Vector3(x, y, zOff));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const wire = new THREE.Line(lineGeo, wireMat);
      g.add(wire);
    }
    return g;
  }

  function buildPennants(THREE) {
    const g = new THREE.Group();
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x4b3b2c });
    for (const sx of [-2.4, 2.4]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.4, 6), poleMat);
      pole.position.set(sx, 2.7, 0);
      g.add(pole);
    }
    const colors = [0xe11d74, 0x0d9488, 0xf59e0b, 0x16a34a, 0xea580c];
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = -2.1 + t * 4.2;
      const y = 5.15 - Math.sin(t * Math.PI) * 0.55;
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.65, 3),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      flag.position.set(x, y - 0.3, 0);
      flag.rotation.z = Math.PI;
      g.add(flag);
    }
    const cordGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.4, 5.2, 0),
      new THREE.Vector3(0, 4.65, 0),
      new THREE.Vector3(2.4, 5.2, 0)
    ]);
    g.add(new THREE.Line(cordGeo, new THREE.LineBasicMaterial({ color: 0x2c2218 })));
    return g;
  }

  function buildFlag(THREE) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.4, 6), new THREE.MeshLambertMaterial({ color: 0x46423d }));
    pole.position.y = 3.2;
    g.add(pole);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.35),
      new THREE.MeshBasicMaterial({ map: makePakistanFlagTex(THREE), side: THREE.DoubleSide })
    );
    flag.position.set(1.15, 5.65, 0);
    g.add(flag);
    return g;
  }

  function buildCamel(THREE) {
    const g = new THREE.Group();
    const sand = new THREE.MeshLambertMaterial({ color: 0x9c7248 });
    const saddleMat = new THREE.MeshLambertMaterial({ color: 0xbe123c });
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 2.35), sand);
    body.position.y = 1.65;
    g.add(body);
    // Hump
    const hump = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 7), sand);
    hump.position.set(0, 2.28, -0.1);
    g.add(hump);
    // Decorative saddle blanket
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.45, 0.95), saddleMat);
    saddle.position.set(0, 2.02, -0.05);
    g.add(saddle);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.1, 0.98), goldMat);
    trim.position.set(0, 1.78, -0.05);
    g.add(trim);
    // Neck & head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.25, 6), sand);
    neck.position.set(0, 2.25, 1.22);
    neck.rotation.x = 0.52;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.72), sand);
    head.position.set(0, 2.75, 1.7);
    g.add(head);
    // Four legs
    for (const lx of [-0.36, 0.36]) {
      for (const lz of [-0.82, 0.82]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.25, 6), sand);
        leg.position.set(lx, 0.625, lz);
        g.add(leg);
      }
    }
    return g;
  }

  function buildWall(THREE) {
    const g = new THREE.Group();
    const stone = new THREE.MeshLambertMaterial({ color: 0xc18a57, map: makeMudBrickTex(THREE, '#bd8753', 'rgba(72,40,18,0.28)') || undefined });
    const capMat = new THREE.MeshLambertMaterial({ color: 0xdfb27c });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.4, 0.85), stone);
    wall.position.y = 1.2;
    g.add(wall);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.28, 1.05), capMat);
    cap.position.y = 2.52;
    g.add(cap);
    for (let x = -2.8; x <= 2.8; x += 1.4) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.7), capMat);
      m.position.set(x, 2.88, 0);
      g.add(m);
    }
    return g;
  }

  function buildAcacia(THREE, seed) {
    const g = new THREE.Group();
    const rng = makeRng(seed);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x563e28 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x4b6333 });

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 3.6, 6), trunkMat);
    trunk.position.y = 1.8;
    trunk.rotation.z = (rng() - 0.5) * 0.2;
    g.add(trunk);

    // Wide flat-topped dry scrubland acacia canopy
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.9, 0.9, 7), leafMat);
    c1.position.set(0, 3.85, 0);
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.2, 0.65, 6), leafMat);
    c2.position.set(1.2, 4.1, 0.5);
    g.add(c2);
    return g;
  }

  function buildBillboard(THREE, seed) {
    const g = new THREE.Group();
    const steel = new THREE.MeshLambertMaterial({ color: 0x3b3530 });
    for (const sx of [-1.9, 1.9]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 0.24), steel);
      post.position.set(sx, 2.2, 0);
      g.add(post);
    }
    const pick = BILLBOARDS[Math.abs(seed) % BILLBOARDS.length];
    const tex = makeSignTex(THREE, pick[0], pick[1], pick[2], pick[3], '#fef3c7', '#f59e0b');
    const backing = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.24), steel);
    backing.position.set(0, 5.5, 0);
    g.add(backing);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.95), new THREE.MeshBasicMaterial({ map: tex }));
    face.position.set(0, 5.5, -0.14);
    face.rotation.y = Math.PI;
    g.add(face);
    return g;
  }

  function buildShrineProp(THREE) {
    const g = new THREE.Group();
    const plaster = new THREE.MeshLambertMaterial({ color: 0xf4efe2 });
    const teal = new THREE.MeshLambertMaterial({ color: 0x0d9488 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe6b44c, metalness: 0.72, roughness: 0.28 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 5.2), plaster);
    base.position.y = 1.8;
    g.add(base);
    const band = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.45, 5.5), teal);
    band.position.y = 3.75;
    g.add(band);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.62), teal);
    dome.position.y = 4.0;
    g.add(dome);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.3, 6), gold);
    finial.position.y = 6.6;
    g.add(finial);
    const arch = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.2, 0.2), new THREE.MeshLambertMaterial({ color: 0x1e2c2b }));
    arch.position.set(0, 1.1, -2.65);
    g.add(arch);
    return g;
  }

  function buildParkedCar(THREE, seed) {
    const g = new THREE.Group();
    const variant = Math.abs(seed) % 3;
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1a1c20 });
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x1e2c3a });

    if (variant === 0) {
      // Classic parked green/yellow auto-rickshaw
      const bodyMat = new THREE.MeshLambertMaterial({ color: 0x0f766e });
      const topMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 2.35), bodyMat);
      base.position.y = 0.58;
      g.add(base);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.85, 2.1), topMat);
      canopy.position.set(0, 1.38, -0.08);
      g.add(canopy);
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.12), glassMat);
      windshield.position.set(0, 1.28, 1.02);
      g.add(windshield);
      for (const [wx, wz] of [[0, 0.9], [-0.62, -0.78], [0.62, -0.78]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.28, wz);
        g.add(w);
      }
    } else if (variant === 1) {
      // Parked Mehran/hatchback silhouette
      const cols = [0xd6d3d1, 0x9ca3af, 0xb91c1c, 0x1d4ed8];
      const paint = new THREE.MeshLambertMaterial({ color: cols[Math.abs(seed) % cols.length] });
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.68, 3.45), paint);
      lower.position.y = 0.58;
      g.add(lower);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 1.85), paint);
      cabin.position.set(0, 1.22, -0.2);
      g.add(cabin);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 1.6), glassMat);
      glass.position.set(0, 1.22, -0.2);
      g.add(glass);
      for (const [wx, wz] of [[-0.82, 1.08], [0.82, 1.08], [-0.82, -1.08], [0.82, -1.08]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        g.add(w);
      }
    } else {
      // Parked Suzuki/Bolan pickup with warm tarp cargo
      const paint = new THREE.MeshLambertMaterial({ color: 0xe7e5e4 });
      const tarp = new THREE.MeshLambertMaterial({ color: 0x155e75 });
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.48, 1.45), paint);
      cab.position.set(0, 1.05, 1.0);
      g.add(cab);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.65, 2.35), paint);
      bed.position.set(0, 0.62, -0.88);
      g.add(bed);
      const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.85, 2.2), tarp);
      cargo.position.set(0, 1.32, -0.88);
      g.add(cargo);
      for (const [wx, wz] of [[-0.8, 1.05], [0.8, 1.05], [-0.8, -1.15], [0.8, -1.15]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        g.add(w);
      }
    }

    // Subtle parked hazard/tail glow at night
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    for (const tx of [-0.52, 0.52]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), tailMat);
      tl.position.set(tx, 0.66, -1.78);
      tl.userData.nightEmissive = true;
      g.add(tl);
    }
    g.rotation.y = (Math.abs(seed) % 2 === 0 ? 0.08 : -0.06);
    return g;
  }

  function buildOverheadBanner(THREE, seed, side) {
    const g = new THREE.Group();
    const titles = [
      ['QISSA KHWANI', 'PESHAWAR HERITAGE', '#5c1d0c', '#0d9488'],
      ['KHYBER BAZAAR', 'CITY OF FLOWERS', '#155e75', '#e11d74'],
      ['CHOWK YADGAR', 'WELCOME TO PESHAWAR', '#0f4c45', '#f59e0b'],
      ['BALA HISAR', 'DRIVE SAFE · SLOW', '#4a1220', '#ea580c']
    ];
    const pick = titles[Math.abs(seed) % titles.length];
    const dir = side === 'left' ? 1 : -1;
    const steel = new THREE.MeshLambertMaterial({ color: 0x3b3530 });
    const trim = new THREE.MeshLambertMaterial({ color: 0xf59e0b });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 6.8, 6), steel);
    pole.position.y = 3.4;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 0.16), steel);
    arm.position.set(dir * 3.3, 6.3, 0);
    g.add(arm);

    const bannerTex = makeSignTex(THREE, pick[0], pick[1], pick[2], pick[3], '#fef3c7', '#f59e0b');
    const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.5), bannerMat);
    board.position.set(dir * 3.6, 5.45, 0);
    board.rotation.y = Math.PI;
    board.userData.nightEmissive = true;
    g.add(board);

    // Colorful bunting tassels under banner
    const tasselCols = [0xe11d74, 0x0d9488, 0xf59e0b, 0x16a34a];
    for (let i = 0; i < 6; i++) {
      const t = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.48, 3),
        new THREE.MeshBasicMaterial({ color: tasselCols[(Math.abs(seed) + i) % tasselCols.length] })
      );
      t.position.set(dir * (1.2 + i * 0.95), 4.48, 0);
      t.rotation.z = Math.PI;
      g.add(t);
    }

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 6), trim);
    finial.position.set(0, 6.9, 0);
    g.add(finial);
    return g;
  }

  function buildFoliageCluster(THREE, seed) {
    const g = new THREE.Group();
    const rng = makeRng(seed + 91);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x563e28 });
    const oliveMat = new THREE.MeshLambertMaterial({ color: 0x4b6333 });
    const darkGreen = new THREE.MeshLambertMaterial({ color: 0x2b4a26 });
    const scrubMat = new THREE.MeshLambertMaterial({ color: 0x6f7342 });

    // Central acacia
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 4.1, 6), trunkMat);
    trunk.position.y = 2.05;
    g.add(trunk);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.0, 1.0, 7), oliveMat);
    canopy.position.y = 4.2;
    g.add(canopy);

    // Flanking short date palm
    const px = 2.1, pz = -0.8;
    const pTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 5.2, 6), trunkMat);
    pTrunk.position.set(px, 2.6, pz);
    pTrunk.rotation.z = -0.09;
    g.add(pTrunk);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const fr = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.5, 4), darkGreen);
      fr.position.set(px + Math.cos(a) * 0.9, 5.1, pz + Math.sin(a) * 0.9);
      fr.rotation.z = -Math.cos(a) * 1.15;
      fr.rotation.x = Math.sin(a) * 1.15;
      g.add(fr);
    }

    // Dry scrub bushes
    for (let i = 0; i < 3; i++) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 + rng() * 0.45, 0), scrubMat);
      bush.position.set(-1.6 + i * 1.5, 0.55, 0.9 + (rng() - 0.5) * 0.8);
      g.add(bush);
    }
    return g;
  }

  function buildStreetClutter(THREE, seed) {
    const g = new THREE.Group();
    const variant = Math.abs(seed) % 3;
    const steel = new THREE.MeshLambertMaterial({ color: 0x4b5563 });
    const concrete = new THREE.MeshLambertMaterial({ color: 0x9ca3af });

    if (variant === 0) {
      // Utility pole + transformer drum
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 6.4, 6), steel);
      pole.position.y = 3.2;
      g.add(pole);
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 0.9), new THREE.MeshLambertMaterial({ color: 0x374151 }));
      box.position.set(0.35, 4.15, 0);
      g.add(box);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.14), steel);
      cross.position.set(0, 5.9, 0);
      g.add(cross);
      const warning = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.08), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
      warning.position.set(0.35, 4.2, -0.48);
      g.add(warning);
    } else if (variant === 1) {
      // Elevated plastic water tank on brick stand
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.6, 2.0), new THREE.MeshLambertMaterial({ color: 0x9f6338 }));
      plinth.position.y = 0.8;
      g.add(plinth);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.65, 10), new THREE.MeshLambertMaterial({ color: 0x0f766e }));
      tank.position.y = 2.42;
      g.add(tank);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.98, 0.25, 10), concrete);
      lid.position.y = 3.35;
      g.add(lid);
    } else {
      // Painted kerb bollards + local speed sign
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.18, 0.85, 6),
          new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xf59e0b : 0x1f2937 })
        );
        b.position.set(-1.1 + i * 1.1, 0.425, 0);
        g.add(b);
      }
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.8, 6), steel);
      post.position.set(1.6, 1.4, 0);
      g.add(post);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(0.55, 12),
        new THREE.MeshBasicMaterial({ map: makeSignTex(THREE, '40', 'KM/H', '#ffffff', '#b91c1c', '#111827', '#b91c1c'), side: THREE.DoubleSide })
      );
      disc.position.set(1.6, 2.75, -0.06);
      disc.rotation.y = Math.PI;
      g.add(disc);
    }
    return g;
  }

  function buildProp(argTHREE, kind, ctx) {
    const THREE = resolveTHREE(argTHREE, ctx);
    const seed = getSeed(ctx, 19);
    const side = getSide(ctx);
    let g;
    switch (kind) {
      case 'truckart': g = buildTruckArtArch(THREE, seed); break;
      case 'bazaarStall': g = buildBazaarStall(THREE, seed); break;
      case 'dhaba': g = buildDhaba(THREE, seed); break;
      case 'wire': g = buildWireSpan(THREE, seed); break;
      case 'flag': g = buildFlag(THREE); break;
      case 'shrine': g = buildShrineProp(THREE); break;
      case 'camel': g = buildCamel(THREE); break;
      case 'mudHouse': g = buildMudHouse(THREE, seed); break;
      case 'timberBalcony': g = buildTimberBalcony(THREE, seed); break;
      case 'pennants': g = buildPennants(THREE); break;
      case 'billboard': g = buildBillboard(THREE, seed); break;
      case 'wall': g = buildWall(THREE); break;
      case 'acacia': g = buildAcacia(THREE, seed); break;
      case 'carpetRack': g = buildCarpetRack(THREE, seed); break;
      case 'parkedCar': g = buildParkedCar(THREE, seed); break;
      case 'overheadBanner': g = buildOverheadBanner(THREE, seed, side); break;
      case 'foliageCluster': g = buildFoliageCluster(THREE, seed); break;
      case 'streetClutter': g = buildStreetClutter(THREE, seed); break;
      default: g = buildMudHouse(THREE, seed); break;
    }
    g.userData.kind = kind;
    g.userData.side = side;
    return g;
  }

  // ---------- Continuous Midground Backdrop Layer ----------

  function buildBackdrop(argTHREE, zone, ctx) {
    const THREE = resolveTHREE(argTHREE, ctx);
    const g = new THREE.Group();
    const seed = getSeed(ctx, 311);
    const rng = makeRng(seed);
    const rawSide = ctx && ctx.side;
    const isLeft = rawSide === -1 || rawSide === 'left';
    const faceSign = isLeft ? 1 : -1;
    const zoneId = (zone && zone.id) || 'qissa_khwani';

    const mudTex = makeMudBrickTex(THREE, '#b97b49', 'rgba(68,36,16,0.28)');
    const mudMat = new THREE.MeshLambertMaterial({ color: 0xc28650, map: mudTex || undefined });
    const darkMud = new THREE.MeshLambertMaterial({ color: 0x945b2f });
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x4d2e17 });
    const tealMat = new THREE.MeshLambertMaterial({ color: 0x0d9488 });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0xdca56c });
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });

    if (zoneId === 'bala_hisar_approach' || zoneId === 'jamrud_karkhano') {
      // Continuous ochre fort rampart wall + rising dry hills behind
      const rampart = new THREE.Mesh(new THREE.BoxGeometry(7.5, 8.6, 20.5), mudMat);
      rampart.position.y = 4.3;
      g.add(rampart);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.9, 20.8), trimMat);
      cap.position.y = 8.95;
      g.add(cap);

      // Crenellated battlements running along Z
      for (let z = -8.4; z <= 8.4; z += 2.8) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 1.4), trimMat);
        m.position.set(faceSign * 3.3, 9.95, z);
        g.add(m);
      }

      // Flanking bastion turret
      const bastion = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.9, 12.2, 10), mudMat);
      bastion.position.set(faceSign * 1.4, 6.1, -6.5 + (seed % 2) * 13.0);
      g.add(bastion);

      // Warm torch/lantern sconces along rampart (brightened at night)
      for (const lz of [-6.0, 0, 6.0]) {
        const torch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), winMat);
        torch.position.set(faceSign * 4.05, 6.8, lz);
        torch.userData.nightEmissive = true;
        g.add(torch);
      }

      // Arid ridge backdrop rising behind the wall
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(13.5, 15.5, 7), darkMud);
      ridge.position.set(-faceSign * 7.2, 7.2, (rng() - 0.5) * 4.0);
      ridge.scale.set(0.75, 1.0, 1.45);
      g.add(ridge);
    } else {
      // Continuous Old Peshawar / Qissa Khwani / Khyber Bazaar mudbrick rowhouses (18-20m wide along Z)
      const segments = 3;
      const segLen = 6.4;
      for (let i = 0; i < segments; i++) {
        const z = (i - 1) * segLen;
        const h = 8.4 + ((Math.abs(seed) + i * 7) % 4) * 1.65;
        const d = 7.2;
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(d, h, segLen - 0.25), i % 2 === 0 ? mudMat : darkMud);
        bldg.position.set(0, h / 2, z);
        g.add(bldg);

        // Rooftop parapet
        const par = new THREE.Mesh(new THREE.BoxGeometry(d + 0.4, 0.7, segLen), trimMat);
        par.position.set(0, h + 0.35, z);
        g.add(par);

        // Projecting carved timber balcony bay
        const balc = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, segLen - 1.5), woodMat);
        balc.position.set(faceSign * (d / 2 + 0.45), 5.2, z);
        g.add(balc);

        // Truck-art teal fascia strip in Khyber Bazaar / Chowk Yadgar
        if (zoneId === 'khyber_bazaar' || zoneId === 'chowk_yadgar') {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, segLen - 0.6), i % 2 === 0 ? tealMat : new THREE.MeshLambertMaterial({ color: 0xe11d74 }));
          strip.position.set(faceSign * (d / 2 + 0.95), 3.7, z);
          g.add(strip);
        }

        // Lit night-emissive windows on upper stories
        for (const wy of [4.9, h - 2.1]) {
          for (const wz of [-1.4, 1.4]) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 1.05), winMat);
            win.position.set(faceSign * (d / 2 + 0.92), wy, z + wz);
            win.userData.nightEmissive = true;
            g.add(win);
          }
        }
      }

      // Occasional rooftop dome silhouette in Chowk Yadgar
      if (zoneId === 'chowk_yadgar') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(2.6, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
          tealMat
        );
        dome.position.set(0, 12.2, 0);
        g.add(dome);
      }
    }

    g.userData.backdrop = true;
    g.userData.zoneId = zoneId;
    return g;
  }

  // ---------- Lamps ----------

  function buildLamp(argTHREE, style, ctx) {
    const THREE = resolveTHREE(argTHREE, ctx);
    const g = new THREE.Group();
    const isHighway = style === 'highway';
    const isHeritage = style === 'heritage' || style === 'lantern';

    const ironMat = new THREE.MeshStandardMaterial({
      color: isHeritage ? 0x2b241d : 0x3b3d42,
      metalness: 0.62,
      roughness: 0.48
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd99b38,
      metalness: 0.72,
      roughness: 0.3
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: isHighway ? 0xffcf78 : 0xffb84d
    });

    const poleH = isHighway ? 6.8 : 5.8;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(isHighway ? 0.09 : 0.1, isHighway ? 0.14 : 0.16, poleH, 7),
      ironMat
    );
    pole.position.y = poleH / 2;
    g.add(pole);

    if (isHeritage) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.32, 7), brassMat);
      collar.position.y = 1.0;
      g.add(collar);
    }

    const arm = new THREE.Mesh(new THREE.BoxGeometry(isHighway ? 1.8 : 1.45, 0.12, 0.12), ironMat);
    arm.position.set(isHighway ? 0.8 : 0.65, poleH - 0.12, 0);
    g.add(arm);

    if (isHeritage) {
      // Hanging warm golden-hour brass lantern
      const lanternX = 1.3;
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 5), brassMat);
      chain.position.set(lanternX, poleH - 0.3, 0);
      g.add(chain);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.26, 6), brassMat);
      cap.position.set(lanternX, poleH - 0.52, 0);
      g.add(cap);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), glowMat);
      globe.position.set(lanternX, poleH - 0.8, 0);
      g.add(globe);
    } else {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.32), glowMat);
      head.position.set(1.5, poleH - 0.24, 0);
      g.add(head);
    }

    g.userData.lampStyle = style || 'lantern';
    return g;
  }

  // ---------- Export on window.NFSTracks ----------

  const moduleObj = {
    id: 'peshawar',
    city: 'Peshawar',
    gantryStyle: {
      topText: 'START · FINISH',
      subText: 'KHYBER BAZAAR · PESHAWAR',
      primaryColor: '#b45309',
      accentColor: '#0d9488',
      trimColor: '#f59e0b',
      textColor: '#fef3c7',
      pillarColor: 0x8f562b,
      beamColor: 0x0f766e,
      theme: 'truckart-heritage'
    },
    zones: ZONES,
    landmarkPlacements: LANDMARK_PLACEMENTS,
    potholeProfile: {
      density: 0.85,
      size: 1.35,
      muddy: false
    },
    dayNight: {
      startPhase: 0.42,
      endPhase: 0.94,
      sunColor: '#ffb347',
      duskColor: '#e86438',
      nightColor: '#3b4d78',
      skyNight: ['#070b1a', '#131d38', '#2a2232'],
      fogNight: '#171a26'
    },
    buildLandmark: buildLandmark,
    buildProp: buildProp,
    buildBackdrop: buildBackdrop,
    buildLamp: buildLamp
  };

  const target = (typeof window !== 'undefined' ? window : root) || {};
  target.NFSTracks = target.NFSTracks || {};
  target.NFSTracks.peshawar = moduleObj;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
