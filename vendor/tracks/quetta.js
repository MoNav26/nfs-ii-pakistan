/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/quetta.js
 * Quetta — Hanna Lake & Bolan Approach (AFTERNOON, weather: 'dust')
 * UMD/IIFE track detail module compatible with Three.js 0.149.0.
 * Zero external dependencies. Every procedural CanvasTexture sets _nfsOwned = true.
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

  // ---- Compact Procedural Textures (<= 256px) ----

  function makeStrataTexture(THREE, palette) {
    const cv = makeCanvas(256, 256);
    const c = cv.getContext('2d');
    const cols = palette || ['#b8834d', '#9e5d38', '#c99b63', '#844b2f', '#d4ae79', '#73442b'];
    c.fillStyle = cols[0];
    c.fillRect(0, 0, 256, 256);
    let y = 0;
    let i = 0;
    while (y < 256) {
      const h = 10 + ((i * 19) % 24);
      c.fillStyle = cols[i % cols.length];
      c.fillRect(0, y, 256, h);
      // Subtle sedimentary fracture line
      c.fillStyle = 'rgba(42,24,14,0.22)';
      c.fillRect(0, y + h - 2, 256, 2);
      c.fillStyle = 'rgba(255,228,185,0.14)';
      c.fillRect(0, y, 256, 1);
      y += h;
      i++;
    }
    // Dusty grit speckles
    for (let k = 0; k < 220; k++) {
      const sx = (k * 73) % 256;
      const sy = (k * 131) % 256;
      c.fillStyle = k % 2 ? 'rgba(255,235,205,0.12)' : 'rgba(52,30,18,0.16)';
      c.fillRect(sx, sy, 3, 2);
    }
    return ownTex(THREE, cv, 1, 1);
  }

  function makeWaterTexture(THREE) {
    const cv = makeCanvas(256, 256);
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#1c7c8c');
    g.addColorStop(0.5, '#269aa6');
    g.addColorStop(1, '#196978');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      const x = (i * 47) % 256;
      const y = (i * 29) % 256;
      const w = 22 + (i % 4) * 14;
      c.fillStyle = i % 3 === 0 ? 'rgba(205,248,252,0.28)' : 'rgba(130,224,230,0.18)';
      c.fillRect(x, y, w, 2);
      c.fillStyle = 'rgba(12,62,74,0.2)';
      c.fillRect((x + 6) % 256, (y + 3) % 256, w * 0.7, 2);
    }
    return ownTex(THREE, cv, 2, 2);
  }

  function makeMudWallTexture(THREE, baseHex) {
    const cv = makeCanvas(128, 128);
    const c = cv.getContext('2d');
    c.fillStyle = baseHex || '#c69e6d';
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      c.fillStyle = 'rgba(65,42,24,0.14)';
      c.fillRect(0, y, 128, 1);
      const off = (y / 16) % 2 ? 16 : 0;
      for (let x = off; x < 128; x += 32) {
        c.fillRect(x, y, 1, 16);
      }
    }
    for (let k = 0; k < 120; k++) {
      c.fillStyle = k % 2 ? 'rgba(255,240,210,0.10)' : 'rgba(70,45,24,0.12)';
      c.fillRect((k * 43) % 128, (k * 67) % 128, 2, 2);
    }
    return ownTex(THREE, cv, 1, 1);
  }

  function makeSignTexture(THREE, title, subtitle, opts) {
    const o = opts || {};
    const w = 256;
    const h = 128;
    const cv = makeCanvas(w, h);
    const c = cv.getContext('2d');
    c.fillStyle = o.bg || '#146455';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = o.border || '#f4ead2';
    c.lineWidth = 6;
    c.strokeRect(5, 5, w - 10, h - 10);
    if (o.accentBar) {
      c.fillStyle = o.accentBar;
      c.fillRect(8, 8, w - 16, 16);
    }
    c.fillStyle = o.fg || '#ffffff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 28px sans-serif';
    c.fillText(title, w / 2, subtitle ? 50 : h / 2);
    if (subtitle) {
      c.fillStyle = o.subFg || '#f5d98a';
      c.font = 'bold 17px sans-serif';
      c.fillText(subtitle, w / 2, 88);
    }
    return ownTex(THREE, cv);
  }

  function makeChevronTexture(THREE) {
    const cv = makeCanvas(128, 64);
    const c = cv.getContext('2d');
    c.fillStyle = '#f2b705';
    c.fillRect(0, 0, 128, 64);
    c.fillStyle = '#1b1b1b';
    for (let x = -16; x < 128; x += 38) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 20, 0);
      c.lineTo(x + 36, 32);
      c.lineTo(x + 20, 64);
      c.lineTo(x, 64);
      c.lineTo(x + 16, 32);
      c.closePath();
      c.fill();
    }
    return ownTex(THREE, cv);
  }

  function makeFlagTexture(THREE, variant) {
    const cv = makeCanvas(128, 80);
    const c = cv.getContext('2d');
    if (variant === 'bazaar') {
      const stripes = ['#1c8a91', '#d97a2b', '#e6b83a', '#9c3e2a'];
      for (let i = 0; i < 4; i++) {
        c.fillStyle = stripes[i];
        c.fillRect(0, i * 20, 128, 20);
      }
      c.fillStyle = 'rgba(255,248,225,0.45)';
      c.fillRect(0, 36, 128, 8);
    } else {
      // Pakistan crescent & star
      c.fillStyle = '#0c5a32';
      c.fillRect(0, 0, 128, 80);
      c.fillStyle = '#f4f6f4';
      c.fillRect(0, 0, 34, 80);
      c.beginPath();
      c.arc(82, 40, 20, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#0c5a32';
      c.beginPath();
      c.arc(89, 36, 17, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f4f6f4';
      c.beginPath();
      c.arc(96, 29, 4.5, 0, Math.PI * 2);
      c.fill();
    }
    return ownTex(THREE, cv);
  }

  function makeShopSignStrip(THREE, text, bg, fg) {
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
      props: ['rock', 'gazebo', 'dhaba', 'wall', 'palm', 'parkedCar', 'clutter'],
      billboards: ['HANNA LAKE', 'QUETTA'],
      sideBias: {
        left: ['rock', 'wall', 'palm', 'cliffOutcrop', 'clutter'],
        right: ['gazebo', 'dhaba', 'palm', 'parkedCar', 'rock', 'wall']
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

  function buildLandmark(THREE, id, ctx) {
    THREE = getTHREE(THREE, ctx);
    const g = new THREE.Group();
    g.userData.landmarkId = id;

    if (id === 'hanna') {
      // Shimmering turquoise Hanna Lake basin plane
      const waterMat = new THREE.MeshStandardMaterial({
        map: makeWaterTexture(THREE),
        roughness: 0.24,
        metalness: 0.35
      });
      const lake = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 0.35, 18), waterMat);
      lake.scale.set(1.2, 1, 0.82);
      lake.position.set(10, -0.5, 0);
      g.add(lake);

      // Pale dry limestone shoreline bank
      const shoreMat = new THREE.MeshLambertMaterial({ color: 0xc9ab7f });
      const shore = new THREE.Mesh(new THREE.CylinderGeometry(40, 44, 0.8, 16), shoreMat);
      shore.scale.set(1.22, 1, 0.85);
      shore.position.set(10, -0.95, 0);
      g.add(shore);

      // Terraced ochre cliffs framing far bank
      const strataMat = new THREE.MeshLambertMaterial({ map: makeStrataTexture(THREE) });
      const cliffSpecs = [
        [24, 9, -24, 24, 18, 14],
        [4, 12, -28, 22, 24, 16],
        [36, 7.5, -10, 16, 15, 18],
        [-12, 6, -20, 14, 12, 14]
      ];
      for (let i = 0; i < cliffSpecs.length; i++) {
        const s = cliffSpecs[i];
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), strataMat);
        m.scale.set(s[3] * 0.65, s[4] * 0.55, s[5] * 0.55);
        m.position.set(s[0], s[1] * 0.5, s[2]);
        m.rotation.y = i * 0.85;
        g.add(m);
      }

      // Small lakeside stone pavilion with turquoise dome
      const stoneMat = new THREE.MeshLambertMaterial({ color: 0xd5ba92 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.2, 6.2), stoneMat);
      plinth.position.set(-10, 0.6, 10);
      g.add(plinth);
      for (const px of [-3.3, 3.3]) {
        for (const pz of [-2.2, 2.2]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.0, 6), stoneMat);
          col.position.set(-10 + px, 3.2, 10 + pz);
          g.add(col);
        }
      }
      const eaves = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.45, 6.8), new THREE.MeshLambertMaterial({ color: 0x8f5b34 }));
      eaves.position.set(-10, 5.4, 10);
      g.add(eaves);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(2.3, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: 0x228f9b, roughness: 0.38, metalness: 0.12 })
      );
      dome.position.set(-10, 5.55, 10);
      g.add(dome);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.1, 6), new THREE.MeshStandardMaterial({ color: 0xe3b852, metalness: 0.6, roughness: 0.35 }));
      finial.position.set(-10, 8.2, 10);
      g.add(finial);
      return g;
    }

    if (id === 'fort') {
      // Quetta mudbrick/stone frontier bastion fort with crenellations & watchtower
      const mudMat = new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, '#c49764') });
      const darkStone = new THREE.MeshLambertMaterial({ color: 0x7d5d3f });

      // Hill mound base
      const mound = new THREE.Mesh(new THREE.CylinderGeometry(18, 25, 5.5, 10), darkStone);
      mound.position.y = 2.2;
      g.add(mound);

      // Curtain walls
      const keep = new THREE.Mesh(new THREE.BoxGeometry(20, 8.5, 14), mudMat);
      keep.position.y = 8.4;
      g.add(keep);

      // Four rounded corner bastions
      for (const bx of [-10, 10]) {
        for (const bz of [-7, 7]) {
          const bast = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.4, 10.6, 8), mudMat);
          bast.position.set(bx, 9.2, bz);
          g.add(bast);
          // Crenellations around bastion crown
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.2, 0.7), mudMat);
            merlon.position.set(bx + Math.cos(a) * 2.55, 15.0, bz + Math.sin(a) * 2.55);
            merlon.rotation.y = -a;
            g.add(merlon);
          }
        }
      }

      // Front wall merlons
      for (let mx = -7.5; mx <= 7.5; mx += 2.5) {
        const mF = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 0.9), mudMat);
        mF.position.set(mx, 13.1, 6.7);
        g.add(mF);
        const mB = mF.clone();
        mB.position.z = -6.7;
        g.add(mB);
      }

      // Arched recessed gateway
      const gate = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 1.2), new THREE.MeshLambertMaterial({ color: 0x2c1d13 }));
      gate.position.set(0, 6.9, 6.85);
      g.add(gate);

      // Elevated central watchtower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(6.8, 9.5, 6.8), mudMat);
      tower.position.set(-2.5, 16.5, -1.5);
      g.add(tower);
      const tCap = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.85, 7.6), darkStone);
      tCap.position.set(-2.5, 21.4, -1.5);
      g.add(tCap);

      // Flagpole on watchtower
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.5, 6), new THREE.MeshLambertMaterial({ color: 0x4b4640 }));
      pole.position.set(-2.5, 25.4, -1.5);
      g.add(pole);
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 2.2),
        new THREE.MeshBasicMaterial({ map: makeFlagTexture(THREE, 'pk'), side: THREE.DoubleSide })
      );
      flag.position.set(-0.7, 27.6, -1.5);
      g.add(flag);
      return g;
    }

    // Default / 'bolancrags': dramatic layered rust/ochre limestone peaks
    const strataA = new THREE.MeshLambertMaterial({
      map: makeStrataTexture(THREE, ['#b57540', '#8f4b2c', '#c9935b', '#703821', '#d6a972'])
    });
    const strataB = new THREE.MeshLambertMaterial({
      map: makeStrataTexture(THREE, ['#9e5f36', '#7b3e24', '#be824c', '#5f301d'])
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
      const cone = new THREE.Mesh(new THREE.ConeGeometry(p.r, p.h, 6), p.mat);
      cone.position.set(p.x, p.h * 0.44, p.z);
      cone.rotation.y = p.rot;
      cone.scale.set(1.15, 1, 0.85);
      g.add(cone);
      const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r * 0.58, 0), p.mat);
      shoulder.position.set(p.x + (i % 2 ? 4 : -4), p.h * 0.16, p.z + 3);
      shoulder.scale.set(1.3, 0.7, 0.9);
      g.add(shoulder);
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
      const rockMat = new THREE.MeshLambertMaterial({ color: rng() > 0.5 ? 0xb48a5c : 0x997049 });
      const count = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < count; i++) {
        const rad = 0.9 + rng() * 1.1;
        const b = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), rockMat);
        b.scale.set(1.1 + rng() * 0.4, 0.58 + rng() * 0.35, 0.9 + rng() * 0.35);
        b.position.set((i - 0.7) * 1.7, rad * 0.38, (rng() - 0.5) * 1.4);
        b.rotation.set(rng() * 0.5, rng() * 3.1, rng() * 0.4);
        g.add(b);
      }
      return g;
    }

    if (kind === 'cliffOutcrop') {
      const strataMat = new THREE.MeshLambertMaterial({ map: makeStrataTexture(THREE) });
      const mainH = 7.5 + rng() * 5.0;
      const main = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4, 0), strataMat);
      main.scale.set(1.4, mainH * 0.18, 1.0);
      main.position.set(0, mainH * 0.46, 0);
      main.rotation.y = rng() * Math.PI;
      g.add(main);
      const flank = new THREE.Mesh(new THREE.ConeGeometry(3.0, mainH * 0.9, 6), strataMat);
      flank.position.set(2.4, mainH * 0.42, -0.8);
      flank.rotation.y = rng() * 2.0;
      g.add(flank);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 3.0), new THREE.MeshLambertMaterial({ color: 0xc2935e }));
      cap.position.set(-0.6, mainH * 0.88, 0.2);
      cap.rotation.z = (rng() - 0.5) * 0.22;
      g.add(cap);
      return g;
    }

    if (kind === 'palm') {
      // Wind-bent desert/lakeside palm & tamarisk silhouette
      const trunkMat = new THREE.MeshLambertMaterial({ color: 0x725236 });
      const lean = 0.16 + rng() * 0.14;
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.18 - i * 0.025, 0.24 - i * 0.025, 1.75, 6), trunkMat);
        seg.position.set(i * lean * 1.4, 0.85 + i * 1.55, 0);
        seg.rotation.z = -lean * 0.85;
        g.add(seg);
      }
      const topX = 4 * lean * 1.4 - 0.2;
      const topY = 6.7;
      const frondMat = new THREE.MeshLambertMaterial({ color: 0x4f7a3e, side: THREE.DoubleSide });
      for (let f = 0; f < 6; f++) {
        const a = (f / 6) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.7, 4), frondMat);
        frond.position.set(topX + Math.cos(a) * 1.1, topY - 0.15, Math.sin(a) * 1.1);
        frond.rotation.order = 'YXZ';
        frond.rotation.y = -a + Math.PI / 2;
        frond.rotation.x = 1.25;
        g.add(frond);
      }
      return g;
    }

    if (kind === 'orchardTree') {
      // Muted olive/apple/apricot orchard tree from Urak Valley
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.3, 6), new THREE.MeshLambertMaterial({ color: 0x5c432d }));
      trunk.position.y = 1.15;
      g.add(trunk);
      const leafColors = [0x6e8446, 0x5a753d, 0x809451];
      const leafMat = new THREE.MeshLambertMaterial({ color: leafColors[seed % leafColors.length] });
      const crownA = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), leafMat);
      crownA.position.set(0, 3.05, 0);
      crownA.scale.set(1.15, 0.82, 1.08);
      g.add(crownA);
      const crownB = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), leafMat);
      crownB.position.set(1.05, 2.75, 0.45);
      g.add(crownB);
      const crownC = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1, 0), leafMat);
      crownC.position.set(-0.95, 2.85, -0.35);
      g.add(crownC);
      return g;
    }

    if (kind === 'gazebo') {
      // Lakeside wooden tea gazebo overlooking Hanna Lake
      const woodMat = new THREE.MeshLambertMaterial({ color: 0x7c4f2b });
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.5, 6), new THREE.MeshLambertMaterial({ color: 0xbfa074 }));
      floor.position.y = 0.25;
      g.add(floor);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.0, 5), woodMat);
        post.position.set(Math.cos(a) * 2.5, 1.9, Math.sin(a) * 2.5);
        g.add(post);
      }
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.25, 6, 1, true), woodMat);
      rail.position.y = 1.1;
      g.add(rail);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.9, 6), new THREE.MeshStandardMaterial({ color: 0x1e8390, roughness: 0.45 }));
      roof.position.y = 4.25;
      g.add(roof);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
      bulb.position.y = 3.1;
      g.add(bulb);
      return g;
    }

    if (kind === 'dhaba') {
      // Roadside tea & Balochi Sajji dhaba with blue/ochre awning & warm bulbs
      const plaster = new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, '#d5ba92') });
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.9, 3.5), plaster);
      body.position.y = 1.45;
      g.add(body);
      const awningColor = seed % 2 === 0 ? 0x1d7d8a : 0xc86b28;
      const awning = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 2.2), new THREE.MeshLambertMaterial({ color: awningColor }));
      awning.position.set(0, 2.58, 2.35);
      awning.rotation.x = 0.24;
      g.add(awning);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, 1.05),
        new THREE.MeshBasicMaterial({ map: makeShopSignStrip(THREE, seed % 2 === 0 ? 'BALOCHI SAJJI' : 'QUETTA CHAI', awningColor === 0x1d7d8a ? '#165f6b' : '#8a3e19'), side: THREE.DoubleSide })
      );
      sign.position.set(0, 3.4, 1.78);
      g.add(sign);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd170 });
      for (let bx = -2.2; bx <= 2.2; bx += 1.1) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), bulbMat);
        b.position.set(bx, 2.3, 3.05);
        b.userData.nightEmissive = true;
        g.add(b);
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.9, 0.14), new THREE.MeshLambertMaterial({ color: 0x3b2618 }));
      door.position.set(-1.1, 0.95, 1.76);
      g.add(door);
      return g;
    }

    if (kind === 'mudCompound') {
      // Sun-bleached mudbrick farm compound or Kandahari Bazaar plaster facade
      const wallMat = new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, seed % 2 ? '#cda676' : '#d9c3a0') });
      const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 4.4), wallMat);
      base.position.y = 1.8;
      g.add(base);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.1, 3.2), wallMat);
      upper.position.set(-1.4, 4.65, -0.3);
      g.add(upper);
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.45, 4.6), new THREE.MeshLambertMaterial({ color: 0x9c7246 }));
      parapet.position.y = 3.72;
      g.add(parapet);
      // Blue/ochre bazaar awning on half of them
      const shopAwning = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1.6), new THREE.MeshLambertMaterial({ color: seed % 2 ? 0x1e6f84 : 0xc98a2c }));
      shopAwning.position.set(1.5, 2.35, 2.8);
      shopAwning.rotation.x = 0.22;
      g.add(shopAwning);
      const winDark = new THREE.MeshBasicMaterial({ color: 0x362417 });
      const winLit = new THREE.MeshBasicMaterial({ color: 0xffd17a });
      for (let wi = 0; wi < 3; wi++) {
        const wx = -2.1 + wi * 2.1;
        const isLit = (seed + wi) % 2 === 0;
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.14), isLit ? winLit : winDark);
        w.position.set(wx, 1.85, 2.21);
        if (isLit) w.userData.nightEmissive = true;
        g.add(w);
      }
      return g;
    }

    if (kind === 'wall') {
      // Low dry-stone parapet / terraced orchard retaining wall
      const stoneMat = new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, '#ae8d65') });
      const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.45, 0.9), stoneMat);
      body.position.y = 0.72;
      g.add(body);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.26, 1.12), new THREE.MeshLambertMaterial({ color: 0xcab089 }));
      cap.position.y = 1.54;
      g.add(cap);
      for (const px of [-3.1, 0, 3.1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.9, 1.2), stoneMat);
        pillar.position.set(px, 0.95, 0);
        g.add(pillar);
      }
      return g;
    }

    if (kind === 'barrier') {
      // Concrete Jersey barrier / metal highway guardrail with warning stripes
      const concMat = new THREE.MeshLambertMaterial({ color: 0xc2b7a6 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 0.85), concMat);
      base.position.y = 0.28;
      g.add(base);
      const top = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.65, 0.42), concMat);
      top.position.y = 0.82;
      g.add(top);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.24, 0.46),
        new THREE.MeshBasicMaterial({ map: makeChevronTexture(THREE) })
      );
      stripe.position.y = 0.92;
      g.add(stripe);
      return g;
    }

    if (kind === 'sign') {
      // Highway distance sign or bold curve chevron warning sign
      const poleMat = new THREE.MeshLambertMaterial({ color: 0x5c5750 });
      const isChevron = seed % 2 === 1;
      if (isChevron) {
        for (const px of [-0.9, 0.9]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.1, 6), poleMat);
          p.position.set(px, 1.55, 0);
          g.add(p);
        }
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 1.2, 0.14),
          new THREE.MeshBasicMaterial({ map: makeChevronTexture(THREE) })
        );
        board.position.y = 2.65;
        g.add(board);
      } else {
        const preset = SIGN_PRESETS[seed % SIGN_PRESETS.length];
        for (const px of [-1.4, 1.4]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.4, 6), poleMat);
          p.position.set(px, 2.2, 0);
          g.add(p);
        }
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(3.8, 1.9, 0.16),
          new THREE.MeshBasicMaterial({ map: makeSignTexture(THREE, preset.title, preset.subtitle, preset) })
        );
        board.position.y = 3.7;
        g.add(board);
      }
      return g;
    }

    if (kind === 'billboard') {
      const preset = SIGN_PRESETS[(seed + 2) % SIGN_PRESETS.length];
      const legMat = new THREE.MeshLambertMaterial({ color: 0x4b4742 });
      for (const lx of [-2.4, 2.4]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 6), legMat);
        leg.position.set(lx, 3.1, 0);
        g.add(leg);
      }
      const frame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 0.28), new THREE.MeshLambertMaterial({ color: 0x302c28 }));
      frame.position.y = 5.4;
      g.add(frame);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(6.4, 3.0),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(THREE, preset.title, preset.subtitle, preset), side: THREE.DoubleSide })
      );
      face.position.set(0, 5.4, 0.16);
      g.add(face);
      const back = face.clone();
      back.position.z = -0.16;
      back.rotation.y = Math.PI;
      g.add(back);
      return g;
    }

    if (kind === 'wire') {
      // Utility pole pair with overhead sagging wires
      const poleMat = new THREE.MeshLambertMaterial({ color: 0x4d4640 });
      for (const px of [-3.2, 3.2]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 7.6, 6), poleMat);
        pole.position.set(px, 3.8, 0);
        g.add(pole);
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 1.8), poleMat);
        cross.position.set(px, 7.1, 0);
        g.add(cross);
      }
      const wireMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
      for (const wz of [-0.65, 0, 0.65]) {
        const span = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 6.6, 4), wireMat);
        span.position.set(0, 6.85, wz);
        span.rotation.z = Math.PI / 2;
        g.add(span);
      }
      return g;
    }

    if (kind === 'shrine') {
      // Solitary roadside whitewashed shrine dome perched on the ridge
      const whiteMat = new THREE.MeshLambertMaterial({ color: 0xebe0cd });
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 4.4), whiteMat);
      base.position.y = 1.5;
      g.add(base);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 1.0, 10), whiteMat);
      drum.position.y = 3.4;
      g.add(drum);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(1.82, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
        new THREE.MeshStandardMaterial({ color: 0x1e8f9a, roughness: 0.35, metalness: 0.15 })
      );
      dome.position.y = 3.85;
      g.add(dome);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.0, 6), new THREE.MeshStandardMaterial({ color: 0xe3b852, metalness: 0.65, roughness: 0.3 }));
      finial.position.y = 6.0;
      g.add(finial);
      const arch = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.9, 0.2), new THREE.MeshLambertMaterial({ color: 0x2c2018 }));
      arch.position.set(0, 0.95, 2.22);
      g.add(arch);
      return g;
    }

    if (kind === 'flag') {
      // Windswept bazaar/prayer flag pole or Pakistan flag
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 6.2, 6), new THREE.MeshLambertMaterial({ color: 0x524c46 }));
      pole.position.y = 3.1;
      g.add(pole);
      const variant = seed % 2 === 0 ? 'bazaar' : 'pk';
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 1.35),
        new THREE.MeshBasicMaterial({ map: makeFlagTexture(THREE, variant), side: THREE.DoubleSide })
      );
      cloth.position.set(1.15, 5.45, 0);
      cloth.rotation.y = 0.18;
      g.add(cloth);
      return g;
    }

    if (kind === 'parkedCar') {
      // Low-poly dusty parked Mehran / Corolla / Bolan pickup silhouette on verge
      const colors = [0xe8e2d5, 0x9fa8ad, 0x1f6b75, 0xb85e32, 0xd8b25a];
      const bodyColor = colors[seed % colors.length];
      const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.6, metalness: 0.2 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x26323a, roughness: 0.25, metalness: 0.5 });
      const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1e1e1e });
      const isVan = seed % 3 === 0;
      const bodyLen = isVan ? 3.5 : 3.9;
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.68, bodyLen), bodyMat);
      chassis.position.y = 0.62;
      g.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, isVan ? 0.72 : 0.56, isVan ? 2.6 : 1.95), bodyMat);
      cabin.position.set(0, isVan ? 1.25 : 1.18, isVan ? 0.1 : -0.15);
      g.add(cabin);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.56, isVan ? 0.44 : 0.36, isVan ? 2.2 : 1.65), glassMat);
      glass.position.set(0, isVan ? 1.28 : 1.2, isVan ? 0.1 : -0.15);
      g.add(glass);
      for (const wx of [-0.78, 0.78]) {
        for (const wz of [-1.2, 1.2]) {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8), wheelMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(wx, 0.32, wz);
          g.add(w);
        }
      }
      // Subtle parked hazard tail lights
      const tailMat = new THREE.MeshBasicMaterial({ color: 0xd93a2b });
      for (const tx of [-0.58, 0.58]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), tailMat);
        tl.position.set(tx, 0.68, bodyLen * 0.5 + 0.02);
        tl.userData.nightEmissive = true;
        g.add(tl);
      }
      return g;
    }

    if (kind === 'overheadBanner') {
      // Colorful local Quetta street banner overhanging the verge/lane
      const poleMat = new THREE.MeshLambertMaterial({ color: 0x4f4942 });
      const bannerTexts = [
        { t: 'KANDAHARI BAZAAR', sub: 'WELCOME TO QUETTA', bg: '#166f7d' },
        { t: 'BALOCHI SAJJI', sub: 'HANNA & URAK STOP', bg: '#9c3d22' },
        { t: 'BOLAN PASS ROUTE', sub: 'DRIVE SAFE · 40 KM/H', bg: '#b85c1d' },
        { t: 'QUETTA ORCHARD', sub: 'FRESH APPLES & GRAPES', bg: '#2f6a3e' }
      ];
      const bt = bannerTexts[seed % bannerTexts.length];
      for (const px of [-2.4, 2.4]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.8, 6), poleMat);
        p.position.set(px, 2.9, 0);
        g.add(p);
      }
      const cloth = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 1.35, 0.12),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(THREE, bt.t, bt.sub, { bg: bt.bg, accentBar: '#f0c36a' }) })
      );
      cloth.position.set(0, 4.9, 0);
      cloth.userData.nightEmissive = true;
      g.add(cloth);
      // Bunting pennant triangles
      const penCols = [0x28a3b0, 0xf0c36a, 0xd96b2b, 0x1e8f56];
      for (let i = 0; i < 6; i++) {
        const pen = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.45, 3),
          new THREE.MeshBasicMaterial({ color: penCols[(i + seed) % penCols.length] })
        );
        pen.rotation.x = Math.PI;
        pen.position.set(-1.95 + i * 0.78, 4.02, 0);
        g.add(pen);
      }
      return g;
    }

    if (kind === 'clutter') {
      // Hyper-local Quetta street clutter: water tank, transformer box, crates & painted kerbs
      const variant = seed % 3;
      if (variant === 0) {
        // Blue plastic rooftop/roadside water tank on stone stand
        const stand = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 1.7), new THREE.MeshLambertMaterial({ color: 0xb08d63 }));
        stand.position.y = 0.65;
        g.add(stand);
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 1.45, 10), new THREE.MeshStandardMaterial({ color: 0x1d6896, roughness: 0.42 }));
        tank.position.y = 2.02;
        g.add(tank);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.16, 8), new THREE.MeshLambertMaterial({ color: 0x143d57 }));
        lid.position.y = 2.82;
        g.add(lid);
      } else if (variant === 1) {
        // Utility transformer cabinet + warning stripe
        const pad = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 1.4), new THREE.MeshLambertMaterial({ color: 0x9c9284 }));
        pad.position.y = 0.125;
        g.add(pad);
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.75, 0.95), new THREE.MeshStandardMaterial({ color: 0x5c6266, metalness: 0.35, roughness: 0.65 }));
        box.position.y = 1.12;
        g.add(box);
        const warn = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 0.06), new THREE.MeshBasicMaterial({ map: makeChevronTexture(THREE) }));
        warn.position.set(0, 1.3, 0.49);
        g.add(warn);
      } else {
        // Roadside wooden orchard apple crates + painted black/white kerb block
        const crateMat = new THREE.MeshLambertMaterial({ color: 0x9b6b3c });
        for (let ci = 0; ci < 3; ci++) {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.65), crateMat);
          crate.position.set((ci - 1) * 0.9, 0.28 + (ci === 1 ? 0.55 : 0), (ci % 2) * 0.15);
          crate.rotation.y = (rng() - 0.5) * 0.25;
          g.add(crate);
        }
        for (let ki = -1; ki <= 1; ki++) {
          const kerb = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.38), new THREE.MeshLambertMaterial({ color: ki === 0 ? 0xf2e8d4 : 0x2a2622 }));
          kerb.position.set(ki * 1.12, 0.16, 1.1);
          g.add(kerb);
        }
      }
      return g;
    }

    // Fallback: limestone boulder
    const fallback = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), new THREE.MeshLambertMaterial({ color: 0xaa8256 }));
    fallback.position.y = 0.6;
    g.add(fallback);
    return g;
  }

  // ---- Midground Continuous Backdrop Layer ----

  function buildBackdrop(THREE, zone, ctx) {
    THREE = getTHREE(THREE, ctx);
    const zId = (zone && zone.id) || 'jinnah-road';
    const side = (ctx && ctx.side === -1) ? -1 : 1;
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;
    const rng = makeRng(seed + zId.length * 31 + (side > 0 ? 11 : 7));
    const g = new THREE.Group();
    g.userData.backdropZone = zId;

    if (zId === 'hanna-lake' && side === 1) {
      // Shimmering Hanna Lake turquoise shore strip & distant ochre bank
      const waterMat = new THREE.MeshStandardMaterial({
        map: makeWaterTexture(THREE),
        roughness: 0.22,
        metalness: 0.35
      });
      const water = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 22), waterMat);
      water.position.set(3, -0.35, 0);
      g.add(water);
      const bank = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 22), new THREE.MeshLambertMaterial({ color: 0xcab082 }));
      bank.position.set(-4.5, 0.2, 0);
      g.add(bank);
      const farHillMat = new THREE.MeshLambertMaterial({ map: makeStrataTexture(THREE) });
      for (let i = 0; i < 2; i++) {
        const h = 8 + rng() * 6;
        const hill = new THREE.Mesh(new THREE.ConeGeometry(7.5, h, 6), farHillMat);
        hill.position.set(9.5, h * 0.42, (i === 0 ? -5.5 : 5.5));
        hill.scale.set(0.95, 1, 1.25);
        g.add(hill);
      }
      return g;
    }

    if (zId === 'bolan-pass' || zId === 'koh-e-murdar' || (zId === 'hanna-lake' && side === -1)) {
      // Towering stratified ochre/rust limestone canyon walls closing in continuously
      const strataMat = new THREE.MeshLambertMaterial({
        map: makeStrataTexture(THREE, zId === 'bolan-pass'
          ? ['#b5733e', '#8e4c2a', '#c9965d', '#733a22', '#d6a972']
          : ['#b8834d', '#9e5d38', '#c99b63', '#844b2f', '#d4ae79'])
      });
      const baseWall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 9.5 + rng() * 4, 21), strataMat);
      baseWall.position.set(side * 1.5, 4.5, 0);
      g.add(baseWall);
      for (let i = -1; i <= 1; i++) {
        const pkH = 12 + rng() * 6;
        const crag = new THREE.Mesh(new THREE.ConeGeometry(5.8 + rng() * 1.8, pkH, 6), strataMat);
        crag.position.set(side * (2.5 + rng() * 1.5), pkH * 0.48, i * 6.4);
        crag.rotation.y = rng() * Math.PI;
        crag.scale.set(0.9, 1, 1.15);
        g.add(crag);
      }
      if (zId === 'koh-e-murdar' && side === 1 && seed % 2 === 0) {
        // Distant glowing ridge shrine/watchtower window
        const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.2, 3.2), new THREE.MeshLambertMaterial({ color: 0xc8a173 }));
        tower.position.set(side * 1.0, 10.5, 0);
        g.add(tower);
        const lit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.25), new THREE.MeshBasicMaterial({ color: 0xffcf70 }));
        lit.position.set(0, 11.0, 1.6);
        lit.userData.nightEmissive = true;
        g.add(lit);
      }
      return g;
    }

    if (zId === 'urak-valley') {
      // Terraced orchard stone wall + continuous canopy + mudbrick farm silhouette
      const stoneMat = new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, '#b39066') });
      const terrace = new THREE.Mesh(new THREE.BoxGeometry(6, 2.4, 22), stoneMat);
      terrace.position.set(0, 1.2, 0);
      g.add(terrace);
      const canopyColors = [0x617a40, 0x738a49, 0x526b38];
      for (let i = -2; i <= 2; i++) {
        const leafMat = new THREE.MeshLambertMaterial({ color: canopyColors[Math.abs(i + seed) % canopyColors.length] });
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2 + rng() * 0.9, 0), leafMat);
        crown.position.set(side * 1.4, 4.2 + rng() * 1.1, i * 4.1);
        crown.scale.set(1.0, 0.85, 1.15);
        g.add(crown);
      }
      const farm = new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.2, 6.2), new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, '#cfa878') }));
      farm.position.set(side * 3.2, 4.6, (rng() - 0.5) * 6);
      g.add(farm);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.2), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
      win.position.set(side * 0.4, 5.0, farm.position.z + 2.0);
      win.userData.nightEmissive = true;
      g.add(win);
      return g;
    }

    // Default / 'jinnah-road': continuous Kandahari Bazaar sun-bleached plaster street wall
    const wallPalette = ['#d5bc96', '#c8a172', '#dfc9a6', '#be9668'];
    const winLitMat = new THREE.MeshBasicMaterial({ color: 0xffd175 });
    const winDarkMat = new THREE.MeshBasicMaterial({ color: 0x2f2015 });
    for (let i = 0; i < 3; i++) {
      const bz = -6.8 + i * 6.8;
      const bh = 7.8 + rng() * 5.2;
      const wMat = new THREE.MeshLambertMaterial({ map: makeMudWallTexture(THREE, wallPalette[(seed + i) % wallPalette.length]) });
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(6.2, bh, 6.4), wMat);
      bldg.position.set(side * 1.2, bh * 0.5, bz);
      g.add(bldg);
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.22, 5.6),
        new THREE.MeshLambertMaterial({ color: (seed + i) % 2 === 0 ? 0x1c7885 : 0xc86b28 })
      );
      awning.position.set(side * -2.2, 3.0, bz);
      g.add(awning);
      // Rooftop blue water tank on middle block
      if (i === 1) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x1d6896, roughness: 0.42 }));
        tank.position.set(side * 1.0, bh + 0.75, bz);
        g.add(tank);
      }
      // Face windows facing the road (x side facing center)
      const faceX = side * -1.92;
      for (let row = 0; row < 2; row++) {
        for (let col = -1; col <= 1; col += 2) {
          const isLit = (seed + i + row + col) % 2 === 0;
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.95), isLit ? winLitMat : winDarkMat);
          win.position.set(faceX, 4.6 + row * 2.5, bz + col * 1.55);
          if (isLit) win.userData.nightEmissive = true;
          g.add(win);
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
    const poleMat = new THREE.MeshStandardMaterial({ color: s === 'bazaar' ? 0x3b4448 : 0x57524a, metalness: 0.45, roughness: 0.65 });

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 6), poleMat);
    pole.position.y = 3.1;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.13, 0.13), poleMat);
    arm.position.set(0.76, 6.1, 0);
    g.add(arm);

    const bulbColor = s === 'solar' ? 0xffe49c : s === 'bazaar' ? 0xffc668 : 0xffb35c;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.28), new THREE.MeshBasicMaterial({ color: bulbColor }));
    head.position.set(1.48, 5.98, 0);
    g.add(head);

    if (s === 'solar') {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.72), new THREE.MeshStandardMaterial({ color: 0x1c3a5e, metalness: 0.55, roughness: 0.28 }));
      panel.position.set(-0.25, 6.45, 0);
      panel.rotation.z = 0.36;
      g.add(panel);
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
      secondary: '#b8824c',
      accent: '#f0c36a',
      textTop: 'START · FINISH',
      textBottom: 'HANNA & BOLAN · QUETTA',
      bgHex: '#8d5b34',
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
