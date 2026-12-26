/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/peshawar.js
 * Peshawar — Khyber Bazaar to Bala Hisar (GOLDEN HOUR, weather: 'dust')
 * Procedural Three.js (0.149.0) neighborhood, prop, lamp & landmark module.
 * Zero external dependencies. Every CanvasTexture is <= 256px and tagged
 * with `tex._nfsOwned = true`; cached geometries/materials carry `_nfsShared`.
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
    if (ctx) {
      if (ctx.side === 'left' || ctx.side === -1) return 'left';
      if (ctx.side === 'right' || ctx.side === 1) return 'right';
    }
    return 'right';
  }

  // ---------- Lightweight per-module resource cache ----------
  const _texCache = new Map();
  const _geoCache = new Map();
  const _matCache = new Map();

  function cachedTex(key, factory) {
    if (_texCache.has(key)) return _texCache.get(key);
    const t = factory();
    if (t) {
      t._nfsOwned = true;
      _texCache.set(key, t);
    }
    return t;
  }

  function cachedGeo(key, factory) {
    if (_geoCache.has(key)) return _geoCache.get(key);
    const g = factory();
    if (g) {
      g.userData = g.userData || {};
      g.userData._nfsShared = true;
      _geoCache.set(key, g);
    }
    return g;
  }

  function cachedMat(key, factory) {
    if (_matCache.has(key)) return _matCache.get(key);
    const m = factory();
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

  function makeCanvasTex(THREE, w, h, drawFn, repeatX, repeatY) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = Math.min(256, w || 128);
    cv.height = Math.min(256, h || 128);
    const c = cv.getContext && cv.getContext('2d');
    if (c && typeof drawFn === 'function') {
      drawFn(c, cv.width, cv.height);
    }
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
    tex._nfsOwned = true;
    return tex;
  }

  // ---------- Procedural textures (all <= 256px, _nfsOwned = true) ----------

  function getAcaciaCanopyTex(THREE) {
    return cachedTex('psw_acacia_leaf', () => makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      const rng = makeRng(3109);
      c.clearRect(0, 0, w, h);
      // Flat-topped dusty kikar/acacia compound feathery leaves
      const cols = ['#566538', '#687542', '#47552e', '#76824d', '#5d6b3b'];
      c.strokeStyle = '#4a3624';
      c.lineWidth = 4;
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2 + 0.2;
        c.beginPath();
        c.moveTo(128, 128);
        c.lineTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 82);
        c.stroke();
      }
      for (let i = 0; i < 86; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 98;
        const lx = 128 + Math.cos(a) * r;
        const ly = 128 + Math.sin(a) * r * 0.9;
        c.fillStyle = cols[i % cols.length];
        c.beginPath();
        c.ellipse(lx, ly, 14 + rng() * 12, 6 + rng() * 5, a + rng() * 0.4, 0, Math.PI * 2);
        c.fill();
      }
    }));
  }

  function getPalmFrondTex(THREE) {
    return cachedTex('psw_palm_frond', () => makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = '#5e552d';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(128, 250);
      c.quadraticCurveTo(128, 122, 128, 16);
      c.stroke();
      for (let i = 0; i < 19; i++) {
        const t = i / 18;
        const y = 236 - t * 210;
        const len = Math.sin(t * Math.PI * 0.92 + 0.14) * 102;
        c.fillStyle = i % 2 === 0 ? '#3f5b2c' : '#506e35';
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(128, y);
          c.quadraticCurveTo(128 + s * len * 0.56, y - 9, 128 + s * len, y + 17);
          c.quadraticCurveTo(128 + s * len * 0.50, y + 4, 128, y + 6);
          c.closePath();
          c.fill();
        }
      }
    }));
  }

  function getPalmBarkTex(THREE) {
    return cachedTex('psw_palm_bark', () => makeCanvasTex(THREE, 64, 128, (c, w, h) => {
      c.fillStyle = '#6c5136';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        c.fillStyle = (y / 8) % 2 === 0 ? '#503b25' : '#806244';
        c.fillRect(0, y, w, 4);
      }
    }, 1, 2));
  }

  function getScrubTuftTex(THREE) {
    return cachedTex('psw_scrub_tuft', () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      const rng = makeRng(8201);
      c.clearRect(0, 0, w, h);
      const cols = ['#6d6e40', '#817c4c', '#575a33', '#968858', '#4f552f'];
      for (let i = 0; i < 34; i++) {
        const bx = 24 + rng() * 80;
        const lean = (bx - 64) * 0.55 + (rng() - 0.5) * 32;
        const ht = 42 + rng() * 56;
        c.strokeStyle = cols[i % cols.length];
        c.lineWidth = 3 + rng() * 2;
        c.beginPath();
        c.moveTo(bx, 124);
        c.quadraticCurveTo(bx + lean * 0.45, 124 - ht * 0.6, bx + lean, 124 - ht);
        c.stroke();
      }
    }));
  }

  function getRockStrataTex(THREE) {
    return cachedTex('psw_strata', () => makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      const rng = makeRng(6617);
      const bands = ['#9b6940', '#b58352', '#7a5233', '#c89b66', '#694a34', '#aa7749'];
      let y = 0;
      let i = 0;
      while (y < h) {
        const bh = 8 + Math.floor(rng() * 14);
        c.fillStyle = bands[i % bands.length];
        c.fillRect(0, y, w, bh + 1);
        // Subtle wavy sedimentary seam
        c.fillStyle = 'rgba(42,26,14,0.32)';
        c.beginPath();
        c.moveTo(0, y + bh);
        for (let x = 0; x <= w; x += 32) {
          c.lineTo(x, y + bh + Math.sin(x * 0.05 + i) * 2.5);
        }
        c.lineTo(w, y + bh + 2);
        c.lineTo(0, y + bh + 2);
        c.closePath();
        c.fill();
        y += bh;
        i++;
      }
      for (let g = 0; g < 180; g++) {
        c.fillStyle = g % 2 === 0 ? 'rgba(255,220,170,0.08)' : 'rgba(32,18,10,0.12)';
        c.fillRect(rng() * w, rng() * h, 5, 2);
      }
    }, 2, 1));
  }

  function getJaliWoodTex(THREE) {
    return cachedTex('psw_jali', () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = '#4a2b14';
      c.fillRect(0, 0, w, h);
      // Carved diamond lattice perforations glowing faintly inside
      c.strokeStyle = '#6c4020';
      c.lineWidth = 4;
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 16) {
          c.fillStyle = '#241307';
          c.beginPath();
          c.moveTo(x + 8, y + 3);
          c.lineTo(x + 13, y + 8);
          c.lineTo(x + 8, y + 13);
          c.lineTo(x + 3, y + 8);
          c.closePath();
          c.fill();
          c.strokeRect(x, y, 16, 16);
        }
      }
    }, 2, 1));
  }

  function makeSignTex(THREE, title, subtitle, bg, accent, textCol, borderCol) {
    const key = 'psw_sign_' + [title, subtitle, bg, accent].join('|');
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      c.fillStyle = bg || '#1d2d30';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = borderCol || accent || '#f0b429';
      c.lineWidth = 6;
      c.strokeRect(4, 4, w - 8, h - 8);
      c.strokeStyle = accent || '#0d9488';
      c.lineWidth = 2;
      c.strokeRect(11, 11, w - 22, h - 22);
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
    }));
  }

  function makeTruckArtTex(THREE, seed) {
    const key = 'psw_truck_' + (Math.abs(seed || 0) % 3);
    return cachedTex(key, () => {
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
        for (const sx of [46, w - 46]) {
          c.fillStyle = pal[2];
          c.beginPath(); c.arc(sx, cy, 16, 0, Math.PI * 2); c.fill();
          c.fillStyle = pal[1];
          c.beginPath(); c.arc(sx, cy, 9, 0, Math.PI * 2); c.fill();
          c.fillStyle = pal[3];
          c.beginPath(); c.arc(sx, cy, 4, 0, Math.PI * 2); c.fill();
        }
        for (let i = 0; i < 18; i++) {
          c.fillStyle = pal[i % pal.length];
          c.beginPath();
          c.arc(20 + rng() * (w - 40), 26 + rng() * (h - 52), 2.2, 0, Math.PI * 2);
          c.fill();
        }
      });
    });
  }

  function makeAwningTex(THREE, colA, colB) {
    return cachedTex('psw_awn_' + colA + '_' + colB, () => makeCanvasTex(THREE, 128, 64, (c, w, h) => {
      const stripes = 8;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        c.fillStyle = i % 2 === 0 ? (colA || '#c2410c') : (colB || '#fef3c7');
        c.fillRect(i * sw, 0, sw + 1, h);
      }
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.fillRect(0, h - 10, w, 10);
    }));
  }

  function makeCarpetTex(THREE, seed) {
    const idx = Math.abs(seed || 0) % 3;
    return cachedTex('psw_rug_' + idx, () => {
      const schemes = [
        ['#7f1d1d', '#d97706', '#0f766e', '#fde68a'],
        ['#1e3a5f', '#be123c', '#eab308', '#f5f5f4'],
        ['#7c2d12', '#0d9488', '#f59e0b', '#fef3c7']
      ];
      const s = schemes[idx];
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
    });
  }

  function makeTileDomeTex(THREE) {
    return cachedTex('psw_tile_dome', () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = '#0f766e';
      c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = x % 32 === 0 ? '#14b8a6' : '#0d5e58';
        c.fillRect(x, 0, 6, h);
      }
      for (const by of [28, 64, 96]) {
        c.fillStyle = '#f59e0b';
        c.fillRect(0, by, w, 5);
        c.fillStyle = '#fef3c7';
        c.fillRect(0, by + 6, w, 3);
      }
    }, 2, 1));
  }

  function makePakistanFlagTex(THREE) {
    return cachedTex('psw_flag', () => makeCanvasTex(THREE, 128, 64, (c, w, h) => {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, w * 0.25, h);
      c.fillStyle = '#01411c';
      c.fillRect(w * 0.25, 0, w * 0.75, h);
      const cx = w * 0.625, cy = h * 0.5;
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(cx, cy, 18, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#01411c';
      c.beginPath(); c.arc(cx + 5.5, cy - 3.5, 15.5, 0, Math.PI * 2); c.fill();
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
    }));
  }

  function makeMudBrickTex(THREE, baseHex, mortarHex) {
    return cachedTex('psw_brick_' + baseHex + '_' + mortarHex, () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = baseHex || '#b97b49';
      c.fillRect(0, 0, w, h);
      const rows = 10;
      const rh = h / rows;
      c.fillStyle = mortarHex || 'rgba(72,40,18,0.28)';
      for (let r = 0; r < rows; r++) {
        c.fillRect(0, r * rh, w, 2);
        const off = (r % 2) * 14;
        for (let x = off; x < w; x += 28) {
          c.fillRect(x, r * rh, 2, rh);
        }
      }
      const rng = makeRng(421);
      for (let i = 0; i < 150; i++) {
        c.fillStyle = i % 2 === 0 ? 'rgba(255,228,180,0.09)' : 'rgba(54,30,12,0.12)';
        c.fillRect(rng() * w, rng() * h, 4, 3);
      }
    }, 2, 1));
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

  function addHangingBrassLantern(THREE, g, x, y, z) {
    const brass = cachedMat('psw_brass_mat', () => new THREE.MeshStandardMaterial({ color: 0xd99b38, metalness: 0.74, roughness: 0.3 }));
    const glow = cachedMat('psw_lantern_glow', () => new THREE.MeshBasicMaterial({ color: 0xffc864 }));
    const chain = new THREE.Mesh(cachedGeo('psw_l_chain', () => new THREE.CylinderGeometry(0.025, 0.025, 0.28, 5)), brass);
    chain.position.set(x, y + 0.14, z);
    g.add(chain);
    const cap = new THREE.Mesh(cachedGeo('psw_l_cap', () => new THREE.ConeGeometry(0.18, 0.16, 6)), brass);
    cap.position.set(x, y - 0.04, z);
    g.add(cap);
    const globe = tagNight(new THREE.Mesh(cachedGeo('psw_l_globe', () => new THREE.SphereGeometry(0.14, 7, 7)), glow));
    globe.position.set(x, y - 0.2, z);
    g.add(globe);
  }

  function addScrubTuft(THREE, g, x, z, scale) {
    const s = scale || 1.0;
    const mat = cachedMat('psw_scrub_mat', () => new THREE.MeshLambertMaterial({
      map: getScrubTuftTex(THREE),
      alphaTest: 0.36,
      side: THREE.DoubleSide
    }));
    const plane = cachedGeo('psw_plane_unit', () => new THREE.PlaneGeometry(1, 1));
    for (let i = 0; i < 2; i++) {
      const m = new THREE.Mesh(plane, mat);
      m.scale.set(1.3 * s, 0.9 * s, 1);
      m.position.set(x, 0.42 * s, z);
      m.rotation.y = i * Math.PI * 0.5 + 0.35;
      g.add(m);
    }
  }

  function addKikarAcacia(THREE, g, seed, xOff, zOff, scale) {
    const s = scale || 1.0;
    const rng = makeRng(seed + 11);
    const root = new THREE.Group();
    root.position.set(xOff || 0, 0, zOff || 0);

    const trunkMat = cachedMat('psw_acacia_bark', () => new THREE.MeshLambertMaterial({ color: 0x523b27 }));
    const leafMat = cachedMat('psw_acacia_leaf_mat', () => new THREE.MeshLambertMaterial({
      map: getAcaciaCanopyTex(THREE),
      alphaTest: 0.34,
      side: THREE.DoubleSide
    }));
    const trunkGeo = cachedGeo('psw_unit_cyl6', () => new THREE.CylinderGeometry(0.1, 0.24, 1, 6));
    const planeGeo = cachedGeo('psw_plane_unit', () => new THREE.PlaneGeometry(1, 1));

    // Slightly gnarled desert trunk
    const trunkH = (3.4 + rng() * 0.8) * s;
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.scale.set(1.0 * s, trunkH, 1.0 * s);
    trunk.position.y = trunkH * 0.5;
    trunk.rotation.z = (rng() - 0.5) * 0.16;
    root.add(trunk);

    // 3 spreading angled primary limbs supporting flat umbrella canopy clusters
    const branches = [
      { ox: 1.05, oz: 0.25, rx: 0.14, rz: -0.58, len: 2.1, rScale: 2.8 },
      { ox: -1.0, oz: -0.35, rx: -0.18, rz: 0.56, len: 2.0, rScale: 2.6 },
      { ox: 0.1, oz: 0.85, rx: 0.52, rz: -0.08, len: 1.85, rScale: 2.5 }
    ];
    for (let i = 0; i < branches.length; i++) {
      const b = branches[i];
      const limb = new THREE.Mesh(trunkGeo, trunkMat);
      limb.scale.set(0.45 * s, b.len * s, 0.45 * s);
      limb.position.set(b.ox * 0.46 * s, trunkH + 0.36 * s, b.oz * 0.46 * s);
      limb.rotation.set(b.rx, 0, b.rz);
      root.add(limb);

      // Layered flat horizontal umbrella foliage cards (realistic kikar silhouette)
      const cy = trunkH + (0.95 + (i % 2) * 0.22) * s;
      const cardA = new THREE.Mesh(planeGeo, leafMat);
      cardA.scale.set(b.rScale * s, b.rScale * 0.9 * s, 1);
      cardA.position.set(b.ox * 0.95 * s, cy, b.oz * 0.95 * s);
      cardA.rotation.x = -Math.PI * 0.5 + (i % 2 === 0 ? 0.12 : -0.10);
      cardA.rotation.z = i * 0.9;
      root.add(cardA);

      const cardB = new THREE.Mesh(planeGeo, leafMat);
      cardB.scale.set(b.rScale * 0.85 * s, b.rScale * 0.5 * s, 1);
      cardB.position.set(b.ox * 0.95 * s, cy - 0.14 * s, b.oz * 0.95 * s);
      cardB.rotation.y = i * 1.15;
      root.add(cardB);
    }

    // Main central flat umbrella crown
    const topCap = new THREE.Mesh(planeGeo, leafMat);
    topCap.scale.set(3.5 * s, 3.2 * s, 1);
    topCap.position.set(0, trunkH + 1.25 * s, 0);
    topCap.rotation.x = -Math.PI * 0.5;
    root.add(topCap);

    g.add(root);
    return root;
  }

  function addDatePalm(THREE, g, seed, xOff, zOff, scale) {
    const s = scale || 1.0;
    const rng = makeRng(seed + 43);
    const root = new THREE.Group();
    root.position.set(xOff || 0, 0, zOff || 0);

    const barkMat = cachedMat('psw_palm_bark_mat', () => new THREE.MeshLambertMaterial({ map: getPalmBarkTex(THREE) }));
    const frondMat = cachedMat('psw_palm_frond_mat', () => new THREE.MeshLambertMaterial({
      map: getPalmFrondTex(THREE),
      alphaTest: 0.36,
      side: THREE.DoubleSide
    }));
    const segGeo = cachedGeo('psw_palm_seg', () => new THREE.CylinderGeometry(0.16, 0.21, 1.3, 6));
    const frondGeo = cachedGeo('psw_frond_card', () => {
      const pg = new THREE.PlaneGeometry(1.5, 2.7);
      pg.translate(0, 1.35, 0);
      return pg;
    });

    // Gently curving ringed trunk (5 stacked segments)
    const lean = (rng() > 0.5 ? 1 : -1) * 0.12;
    let px = 0, py = 0;
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(segGeo, barkMat);
      const t = i / 4;
      const sc = (1.0 - t * 0.24) * s;
      seg.scale.set(sc, s, sc);
      const ang = lean * (i * 0.55);
      px += Math.sin(ang) * 0.65 * s;
      seg.position.set(px, py + 0.6 * s, 0);
      seg.rotation.z = -ang;
      root.add(seg);
      py += 1.12 * s;
    }

    // Small cluster of ripening golden-brown dates beneath fronds
    const dateMat = cachedMat('psw_dates', () => new THREE.MeshLambertMaterial({ color: 0x9c5a18 }));
    const dateGeo = cachedGeo('psw_date_cl', () => new THREE.SphereGeometry(0.2, 5, 5));
    for (let d = 0; d < 3; d++) {
      const da = (d / 3) * Math.PI * 2;
      const cl = new THREE.Mesh(dateGeo, dateMat);
      cl.position.set(px + Math.cos(da) * 0.22 * s, py - 0.12 * s, Math.sin(da) * 0.22 * s);
      cl.scale.set(s * 0.85, s * 1.15, s * 0.85);
      root.add(cl);
    }

    // 9 arched drooping feather-frond cards (two staggered whorls)
    for (let i = 0; i < 9; i++) {
      const card = new THREE.Mesh(frondGeo, frondMat);
      card.scale.set(s, s, 1);
      card.position.set(px, py + 0.05 * s, 0);
      card.rotation.y = (i / 9) * Math.PI * 2 + rng() * 0.2;
      card.rotation.x = 1.02 + (i % 2) * 0.36;
      root.add(card);
    }

    g.add(root);
    return root;
  }

  function buildBalaHisar(THREE) {
    const g = new THREE.Group();
    const mudTex = makeMudBrickTex(THREE, '#ba7a43', 'rgba(68,36,16,0.32)');
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xc2834b, map: mudTex || undefined });
    const darkMat = new THREE.MeshLambertMaterial({ map: getRockStrataTex(THREE) });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0xd9a26c });
    const archMat = new THREE.MeshLambertMaterial({ color: 0x2c1b10 });

    // Stratified earthen mound plinth
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(20, 27, 4.8, 10), darkMat);
    mound.position.y = 2.4;
    g.add(mound);

    const keep = new THREE.Mesh(new THREE.BoxGeometry(30, 10.5, 16), wallMat);
    keep.position.y = 9.4;
    g.add(keep);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(20, 5.5, 10), wallMat);
    upper.position.set(0, 16.7, -1);
    g.add(upper);

    const towerPos = [[-14.5, 7.6], [14.5, 7.6], [-14.5, -7.6], [14.5, -7.6]];
    for (const [tx, tz] of towerPos) {
      const bastion = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.2, 13.5, 12), wallMat);
      bastion.position.set(tx, 10.7, tz);
      g.add(bastion);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.6, 1.0, 12), trimMat);
      cap.position.set(tx, 17.6, tz);
      g.add(cap);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.9), trimMat);
        merlon.position.set(tx + Math.cos(a) * 3.1, 18.6, tz + Math.sin(a) * 3.1);
        merlon.rotation.y = -a;
        g.add(merlon);
      }
    }

    for (let x = -11; x <= 11; x += 2.75) {
      const mFront = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.9), trimMat);
      mFront.position.set(x, 15.3, 7.7);
      g.add(mFront);
      const mBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 0.9), trimMat);
      mBack.position.set(x, 15.3, -7.7);
      g.add(mBack);
    }

    const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.2, 1.2), trimMat);
    gateFrame.position.set(0, 8.0, 8.2);
    g.add(gateFrame);
    const gateVoid = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 1.3), archMat);
    gateVoid.position.set(0, 7.0, 8.35);
    g.add(gateVoid);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.0, 6), new THREE.MeshLambertMaterial({ color: 0x3b3530 }));
    pole.position.set(0, 22.8, -1);
    g.add(pole);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 2.5),
      new THREE.MeshBasicMaterial({ map: makePakistanFlagTex(THREE), side: THREE.DoubleSide })
    );
    flag.position.set(2.1, 25.0, -1);
    g.add(flag);

    g.userData.landmarkId = 'balahisar';
    return g;
  }

  function buildBabKhyber(THREE) {
    const g = new THREE.Group();
    const stoneTex = makeMudBrickTex(THREE, '#c89b66', 'rgba(84,54,28,0.28)');
    const stone = new THREE.MeshLambertMaterial({ color: 0xc99c68, map: stoneTex || undefined });
    const strata = new THREE.MeshLambertMaterial({ map: getRockStrataTex(THREE) });
    const trim = new THREE.MeshLambertMaterial({ color: 0xe2be8a });
    const dark = new THREE.MeshLambertMaterial({ color: 0x4b331d });
    const plaqueTex = makeSignTex(THREE, 'BAB-E-KHYBER', 'PESHAWAR · EST. 1963', '#3b2412', '#0d9488', '#fef3c7', '#f59e0b');

    for (const sx of [-7.2, 7.2]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(5.6, 13.5, 4.4), stone);
      pier.position.set(sx, 6.75, 0);
      g.add(pier);
      const base = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.2, 5.4), strata);
      base.position.set(sx, 1.1, 0);
      g.add(base);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.9, 5.2), trim);
      cornice.position.set(sx, 13.9, 0);
      g.add(cornice);

      // Recessed arrow-slit loopholes on stone piers
      for (const ay of [5.8, 9.2]) {
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.5, 4.55), dark);
        slit.position.set(sx, ay, 0);
        g.add(slit);
      }

      // Flanking battlemented turret tower
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.6, 16.5, 10), stone);
      turret.position.set(sx * 1.48, 8.25, 0);
      g.add(turret);
      const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.35, 1.1, 10), trim);
      turretTop.position.set(sx * 1.48, 16.9, 0);
      g.add(turretTop);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.05, 0.72), trim);
        m.position.set(sx * 1.48 + Math.cos(a) * 2.04, 17.9, Math.sin(a) * 2.04);
        m.rotation.y = -a;
        g.add(m);
      }
    }

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(19.8, 4.2, 4.2), stone);
    lintel.position.set(0, 12.6, 0);
    g.add(lintel);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.2, 4.8), trim);
    parapet.position.set(0, 15.2, 0);
    g.add(parapet);

    // Double-sided stepped stone battlements across the top
    for (let x = -8.5; x <= 8.5; x += 2.125) {
      for (const bz of [-1.9, 1.9]) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.2, 0.8), trim);
        merlon.position.set(x, 16.35, bz);
        g.add(merlon);
      }
    }

    // Pointed arch voussoir segments
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.12 + (i / 6) * 0.76);
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 4.35), trim);
      block.position.set(Math.cos(a) * 4.5, 6.9 + Math.sin(a) * 4.0, 0);
      block.rotation.z = a - Math.PI / 2;
      g.add(block);
    }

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

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.0, 15.5), new THREE.MeshLambertMaterial({ color: 0xd6c7ad }));
    plinth.position.y = 0.5;
    g.add(plinth);
    const body = new THREE.Mesh(new THREE.BoxGeometry(11.4, 7.2, 11.4), plaster);
    body.position.y = 4.6;
    g.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.85, 12.0), tealTrim);
    band.position.y = 8.4;
    g.add(band);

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

    for (const sz of [-5.78, 5.78]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.0, 0.35), tealTrim);
      frame.position.set(0, 3.4, sz);
      g.add(frame);
      const recess = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.9, 0.42), archDark);
      recess.position.set(0, 2.85, sz);
      g.add(recess);
      const glow = tagNight(new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd073 })));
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
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    // Realistic Pakistani scale: 2 stories * 3.2m = 6.4m + plinth 0.45m
    const w = 5.8 + rng() * 1.4;
    const h = 6.4 + (Math.abs(seed) % 2) * 1.6;
    const d = 4.6;
    const shades = ['#b97c4c', '#c7925e', '#a96e3f', '#cd9865'];
    const si = Math.abs(seed) % shades.length;
    const mudMat = cachedMat('psw_house_mat_' + si, () => new THREE.MeshLambertMaterial({
      map: makeMudBrickTex(THREE, shades[si], 'rgba(65,38,18,0.28)')
    }));
    const woodMat = cachedMat('psw_wood_dk', () => new THREE.MeshLambertMaterial({ color: 0x4e3018 }));
    const trimMat = cachedMat('psw_trim_warm', () => new THREE.MeshLambertMaterial({ color: 0x8f5b2d }));
    const plinthMat = cachedMat('psw_plinth_stone', () => new THREE.MeshLambertMaterial({ color: 0x765a40 }));
    const winMat = cachedMat('psw_win_amber', () => new THREE.MeshBasicMaterial({ color: 0xffc66d }));

    // Grounded stone threshold plinth
    const plinth = new THREE.Mesh(unitBox, plinthMat);
    plinth.scale.set(w + 0.36, 0.45, d + 0.36);
    plinth.position.y = 0.225;
    g.add(plinth);

    const body = new THREE.Mesh(unitBox, mudMat);
    body.scale.set(w, h, d);
    body.position.y = 0.45 + h * 0.5;
    g.add(body);

    // Timber seismic tie-beam belt course between floors (story = 3.2m)
    const belt = new THREE.Mesh(unitBox, woodMat);
    belt.scale.set(w + 0.14, 0.18, d + 0.14);
    belt.position.y = 3.65;
    g.add(belt);

    const parapet = new THREE.Mesh(unitBox, trimMat);
    parapet.scale.set(w + 0.3, 0.52, d + 0.3);
    parapet.position.y = 0.45 + h + 0.26;
    g.add(parapet);

    // Carved wooden ground doorway (~2.15m tall) facing -Z
    const doorFrame = new THREE.Mesh(unitBox, woodMat);
    doorFrame.scale.set(1.56, 2.28, 0.22);
    doorFrame.position.set(0, 1.59, -d * 0.5 - 0.04);
    g.add(doorFrame);
    const step = new THREE.Mesh(unitBox, plinthMat);
    step.scale.set(1.9, 0.22, 0.55);
    step.position.set(0, 0.11, -d * 0.5 - 0.22);
    g.add(step);

    // Warm glowing upper windows with carved wooden frames
    for (const wx of [-1.55, 1.55]) {
      const frame = new THREE.Mesh(unitBox, woodMat);
      frame.scale.set(1.16, 1.38, 0.18);
      frame.position.set(wx, 5.15, -d * 0.5 - 0.03);
      g.add(frame);
      const pane = tagNight(new THREE.Mesh(unitBox, winMat));
      pane.scale.set(0.76, 0.96, 0.20);
      pane.position.set(wx, 5.15, -d * 0.5 - 0.05);
      g.add(pane);
    }
    return g;
  }

  function buildTimberBalcony(THREE, seed) {
    // Rich Qissa Khwani projecting carved timber jharoka balcony
    const g = buildMudHouse(THREE, seed + 17);
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const woodMat = cachedMat('psw_wood_md', () => new THREE.MeshLambertMaterial({ color: 0x5c361a }));
    const darkWood = cachedMat('psw_wood_deep', () => new THREE.MeshLambertMaterial({ color: 0x3b2210 }));
    const jaliMat = cachedMat('psw_jali_mat', () => new THREE.MeshLambertMaterial({ map: getJaliWoodTex(THREE) }));
    const accentMat = cachedMat('psw_teal_mat', () => new THREE.MeshLambertMaterial({ color: 0x0d9488 }));
    const winMat = cachedMat('psw_win_amber', () => new THREE.MeshBasicMaterial({ color: 0xffc66d }));

    const floor = new THREE.Mesh(unitBox, darkWood);
    floor.scale.set(4.5, 0.26, 1.52);
    floor.position.set(0, 3.62, -2.96);
    g.add(floor);

    // Carved stepped corbel brackets underneath
    for (const bx of [-1.85, -0.62, 0.62, 1.85]) {
      const bracket = new THREE.Mesh(unitBox, darkWood);
      bracket.scale.set(0.24, 0.66, 1.15);
      bracket.position.set(bx, 3.18, -2.76);
      g.add(bracket);
    }

    // Pierced carved jali lattice front & side screens
    const jaliFront = new THREE.Mesh(unitBox, jaliMat);
    jaliFront.scale.set(4.36, 1.12, 0.16);
    jaliFront.position.set(0, 4.30, -3.62);
    g.add(jaliFront);

    // Subtle warm interior light peeking behind jharoka mullions
    const innerGlow = tagNight(new THREE.Mesh(unitBox, winMat));
    innerGlow.scale.set(3.4, 1.05, 0.1);
    innerGlow.position.set(0, 5.25, -3.35);
    g.add(innerGlow);

    for (let x = -1.9; x <= 1.91; x += 0.95) {
      const post = new THREE.Mesh(unitBox, woodMat);
      post.scale.set(0.16, 2.38, 0.16);
      post.position.set(x, 4.92, -3.62);
      g.add(post);
    }

    // Slanted carved canopy hood roof with painted teal fascia
    const roof = new THREE.Mesh(unitBox, darkWood);
    roof.scale.set(4.85, 0.22, 1.86);
    roof.position.set(0, 6.12, -3.02);
    roof.rotation.x = 0.22;
    g.add(roof);
    const fascia = new THREE.Mesh(unitBox, accentMat);
    fascia.scale.set(4.86, 0.24, 0.12);
    fascia.position.set(0, 5.92, -3.92);
    g.add(fascia);

    // Hanging brass lantern beneath jharoka eave
    addHangingBrassLantern(THREE, g, 0, 5.65, -3.62);
    return g;
  }

  function buildBazaarStall(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const awningCols = [['#c2410c', '#fef3c7'], ['#0d9488', '#fef3c7'], ['#be123c', '#fde68a']];
    const ai = Math.abs(seed) % awningCols.length;
    const pair = awningCols[ai];
    const wood = cachedMat('psw_wood_md', () => new THREE.MeshLambertMaterial({ color: 0x5c361a }));
    const plinthMat = cachedMat('psw_plinth_stone', () => new THREE.MeshLambertMaterial({ color: 0x765a40 }));
    const awningMat = cachedMat('psw_st_awn_' + ai, () => new THREE.MeshLambertMaterial({
      map: makeAwningTex(THREE, pair[0], pair[1]),
      side: THREE.DoubleSide
    }));
    const brass = cachedMat('psw_brass_mat', () => new THREE.MeshStandardMaterial({ color: 0xd99b38, metalness: 0.74, roughness: 0.3 }));
    const spiceCols = [0xeab308, 0xb91c1c, 0xc2410c, 0x15803d, 0xa16207];

    // Raised grounded wooden stall plinth
    const plinth = new THREE.Mesh(unitBox, plinthMat);
    plinth.scale.set(4.9, 0.22, 2.3);
    plinth.position.y = 0.11;
    g.add(plinth);

    const counter = new THREE.Mesh(unitBox, wood);
    counter.scale.set(4.6, 0.92, 1.9);
    counter.position.y = 0.68;
    g.add(counter);

    const poleGeo = cachedGeo('psw_st_pole', () => new THREE.CylinderGeometry(0.06, 0.07, 2.95, 6));
    for (const px of [-2.15, 2.15]) {
      for (const pz of [-0.88, 0.88]) {
        const pole = new THREE.Mesh(poleGeo, wood);
        pole.position.set(px, 1.68, pz);
        g.add(pole);
      }
    }

    const awning = new THREE.Mesh(unitBox, awningMat);
    awning.scale.set(5.15, 0.12, 2.85);
    awning.position.set(0, 3.12, -0.2);
    awning.rotation.x = 0.24;
    g.add(awning);

    // Hammered brass vessels
    const potGeo = cachedGeo('psw_pot', () => new THREE.CylinderGeometry(0.22, 0.3, 0.42, 8));
    for (let i = 0; i < 3; i++) {
      const pot = new THREE.Mesh(potGeo, brass);
      pot.position.set(-1.65 + i * 0.56, 1.34, -0.35);
      g.add(pot);
    }

    // Vibrant Peshawar spice stall cones (turmeric, chili, paprika, cardamom, cumin)
    const sackGeo = cachedGeo('psw_spice_cone', () => new THREE.ConeGeometry(0.28, 0.42, 7));
    for (let i = 0; i < 4; i++) {
      const ci = (Math.abs(seed) + i) % spiceCols.length;
      const sackMat = cachedMat('psw_spice_' + ci, () => new THREE.MeshLambertMaterial({ color: spiceCols[ci] }));
      const sack = new THREE.Mesh(sackGeo, sackMat);
      sack.position.set(0.25 + i * 0.52, 1.34, -0.35);
      g.add(sack);
    }

    // Pair of hanging brass lanterns under awning
    addHangingBrassLantern(THREE, g, -1.25, 2.74, -1.05);
    addHangingBrassLantern(THREE, g, 1.25, 2.74, -1.05);
    return g;
  }

  function buildCarpetRack(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const wood = cachedMat('psw_wood_dk', () => new THREE.MeshLambertMaterial({ color: 0x4e3018 }));
    for (const px of [-2.0, 2.0]) {
      const leg = new THREE.Mesh(unitBox, wood);
      leg.scale.set(0.14, 3.2, 0.14);
      leg.position.set(px, 1.6, 0);
      g.add(leg);
      const foot = new THREE.Mesh(unitBox, wood);
      foot.scale.set(0.16, 0.12, 1.1);
      foot.position.set(px, 0.06, 0);
      g.add(foot);
    }
    const bar = new THREE.Mesh(unitBox, wood);
    bar.scale.set(4.3, 0.14, 0.14);
    bar.position.set(0, 3.1, 0);
    g.add(bar);

    const rugGeo = cachedGeo('psw_rug_plane', () => new THREE.PlaneGeometry(1.15, 2.35));
    for (let i = 0; i < 3; i++) {
      const ri = Math.abs(seed + i * 13) % 3;
      const rugMat = cachedMat('psw_rug_mat_' + ri, () => new THREE.MeshLambertMaterial({
        map: makeCarpetTex(THREE, ri),
        side: THREE.DoubleSide
      }));
      const rug = new THREE.Mesh(rugGeo, rugMat);
      rug.position.set(-1.25 + i * 1.25, 1.9, -0.06);
      g.add(rug);
    }
    return g;
  }

  function buildDhaba(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const wall = cachedMat('psw_dh_wall', () => new THREE.MeshLambertMaterial({
      map: makeMudBrickTex(THREE, '#9c6336', 'rgba(60,32,14,0.3)')
    }));
    const roof = cachedMat('psw_wood_deep', () => new THREE.MeshLambertMaterial({ color: 0x3b2210 }));
    const brass = cachedMat('psw_brass_mat', () => new THREE.MeshStandardMaterial({ color: 0xd99b38, metalness: 0.74, roughness: 0.3 }));
    const teal = cachedMat('psw_teal_mat', () => new THREE.MeshLambertMaterial({ color: 0x0d9488 }));
    const plinthMat = cachedMat('psw_plinth_stone', () => new THREE.MeshLambertMaterial({ color: 0x765a40 }));

    const plinth = new THREE.Mesh(unitBox, plinthMat);
    plinth.scale.set(6.4, 0.28, 4.4);
    plinth.position.y = 0.14;
    g.add(plinth);

    const hut = new THREE.Mesh(unitBox, wall);
    hut.scale.set(5.4, 2.95, 3.6);
    hut.position.y = 1.74;
    g.add(hut);

    const canopy = new THREE.Mesh(unitBox, roof);
    canopy.scale.set(6.4, 0.24, 4.5);
    canopy.position.set(0, 3.22, -0.25);
    g.add(canopy);

    const title = seed % 2 === 0 ? 'KAHWA KHANA' : 'CHAPPLI KABAB';
    const sub = seed % 2 === 0 ? 'SAMOVAR GREEN TEA' : 'PESHAWAR SPECIAL';
    const signFace = new THREE.Mesh(
      cachedGeo('psw_dh_sign', () => new THREE.PlaneGeometry(4.4, 1.0)),
      cachedMat('psw_dh_sm_' + (Math.abs(seed) % 2), () => new THREE.MeshBasicMaterial({
        map: makeSignTex(THREE, title, sub, '#2c170b', '#0d9488', '#fef3c7', '#f59e0b')
      }))
    );
    signFace.position.set(0, 3.75, -2.15);
    signFace.rotation.y = Math.PI;
    g.add(signFace);

    // Gleaming brass samovar pot out front
    const samovarBase = new THREE.Mesh(cachedGeo('psw_sam_b', () => new THREE.CylinderGeometry(0.32, 0.38, 0.5, 8)), brass);
    samovarBase.position.set(-1.6, 1.08, -2.0);
    g.add(samovarBase);
    const samovarBody = new THREE.Mesh(cachedGeo('psw_sam_body', () => new THREE.CylinderGeometry(0.42, 0.28, 0.85, 8)), brass);
    samovarBody.position.set(-1.6, 1.68, -2.0);
    g.add(samovarBody);
    const bench = new THREE.Mesh(unitBox, teal);
    bench.scale.set(2.0, 0.45, 0.7);
    bench.position.set(1.2, 0.5, -2.1);
    g.add(bench);

    // Hanging brass lanterns under canopy
    for (let i = -1; i <= 1; i++) {
      addHangingBrassLantern(THREE, g, i * 1.9, 2.98, -2.25);
    }
    return g;
  }

  function buildTruckArtArch(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const tex = makeTruckArtTex(THREE, seed);
    const artMat = cachedMat('psw_ta_m_' + (Math.abs(seed) % 3), () => new THREE.MeshBasicMaterial({ map: tex }));
    const frameMat = cachedMat('psw_teal_mat', () => new THREE.MeshLambertMaterial({ color: 0x0d9488 }));
    const goldMat = cachedMat('psw_gold_m', () => new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
    const pinkMat = cachedMat('psw_pink_m', () => new THREE.MeshLambertMaterial({ color: 0xe11d74 }));

    for (const sx of [-2.4, 2.4]) {
      const pillar = new THREE.Mesh(unitBox, frameMat);
      pillar.scale.set(0.55, 4.6, 0.55);
      pillar.position.set(sx, 2.3, 0);
      g.add(pillar);
      const collar = new THREE.Mesh(unitBox, goldMat);
      collar.scale.set(0.72, 0.35, 0.72);
      collar.position.set(sx, 4.65, 0);
      g.add(collar);
    }
    const backBox = new THREE.Mesh(unitBox, frameMat);
    backBox.scale.set(5.5, 2.2, 0.32);
    backBox.position.set(0, 4.85, 0);
    g.add(backBox);

    const pGeo = cachedGeo('psw_ta_panel', () => new THREE.PlaneGeometry(5.1, 1.9));
    const panelF = new THREE.Mesh(pGeo, artMat);
    panelF.position.set(0, 4.85, -0.18);
    panelF.rotation.y = Math.PI;
    g.add(panelF);
    const panelB = new THREE.Mesh(pGeo, artMat);
    panelB.position.set(0, 4.85, 0.18);
    g.add(panelB);

    const spireGeo = cachedGeo('psw_ta_spire', () => new THREE.ConeGeometry(0.24, 0.62, 5));
    for (let i = -2; i <= 2; i++) {
      const spire = new THREE.Mesh(spireGeo, i % 2 === 0 ? goldMat : pinkMat);
      spire.position.set(i * 1.0, 6.22, 0);
      g.add(spire);
    }
    return g;
  }

  function buildWireSpan(THREE, seed) {
    const g = new THREE.Group();
    const poleMat = cachedMat('psw_pole_iron', () => new THREE.MeshLambertMaterial({ color: 0x3b3530 }));
    const wireMat = cachedMat('psw_wire_m', () => new THREE.LineBasicMaterial({ color: 0x1a1816 }));

    const pole = new THREE.Mesh(cachedGeo('psw_wpole', () => new THREE.CylinderGeometry(0.11, 0.15, 7.0, 6)), poleMat);
    pole.position.set(0, 3.5, 0);
    g.add(pole);
    const cross = new THREE.Mesh(cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), poleMat);
    cross.scale.set(1.8, 0.14, 0.14);
    cross.position.set(0, 6.65, 0);
    g.add(cross);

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
      const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat);
      g.add(wire);
    }
    return g;
  }

  function buildPennants(THREE) {
    const g = new THREE.Group();
    const poleMat = cachedMat('psw_wood_dk', () => new THREE.MeshLambertMaterial({ color: 0x4e3018 }));
    const pGeo = cachedGeo('psw_pen_pole', () => new THREE.CylinderGeometry(0.07, 0.09, 5.4, 6));
    for (const sx of [-2.4, 2.4]) {
      const pole = new THREE.Mesh(pGeo, poleMat);
      pole.position.set(sx, 2.7, 0);
      g.add(pole);
    }
    const colors = [0xe11d74, 0x0d9488, 0xf59e0b, 0x16a34a, 0xea580c];
    const fGeo = cachedGeo('psw_pen_flag', () => new THREE.ConeGeometry(0.28, 0.65, 3));
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = -2.1 + t * 4.2;
      const y = 5.15 - Math.sin(t * Math.PI) * 0.55;
      const ci = i % colors.length;
      const flag = new THREE.Mesh(fGeo, cachedMat('psw_pf_' + ci, () => new THREE.MeshBasicMaterial({ color: colors[ci] })));
      flag.position.set(x, y - 0.3, 0);
      flag.rotation.z = Math.PI;
      g.add(flag);
    }
    const cordGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.4, 5.2, 0),
      new THREE.Vector3(0, 4.65, 0),
      new THREE.Vector3(2.4, 5.2, 0)
    ]);
    g.add(new THREE.Line(cordGeo, cachedMat('psw_cord_m', () => new THREE.LineBasicMaterial({ color: 0x2c2218 }))));
    return g;
  }

  function buildFlag(THREE) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(
      cachedGeo('psw_flag_pole', () => new THREE.CylinderGeometry(0.06, 0.09, 6.4, 6)),
      cachedMat('psw_pole_iron', () => new THREE.MeshLambertMaterial({ color: 0x3b3530 }))
    );
    pole.position.y = 3.2;
    g.add(pole);
    const flag = new THREE.Mesh(
      cachedGeo('psw_flag_cloth', () => new THREE.PlaneGeometry(2.3, 1.35)),
      cachedMat('psw_flag_mat', () => new THREE.MeshBasicMaterial({ map: makePakistanFlagTex(THREE), side: THREE.DoubleSide }))
    );
    flag.position.set(1.15, 5.65, 0);
    g.add(flag);
    return g;
  }

  function buildCamel(THREE) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const sand = cachedMat('psw_camel_sand', () => new THREE.MeshLambertMaterial({ color: 0x9c7248 }));
    const saddleMat = cachedMat('psw_camel_sad', () => new THREE.MeshLambertMaterial({ color: 0xbe123c }));
    const goldMat = cachedMat('psw_gold_m', () => new THREE.MeshLambertMaterial({ color: 0xf59e0b }));

    const body = new THREE.Mesh(unitBox, sand);
    body.scale.set(1.15, 1.05, 2.35);
    body.position.y = 1.65;
    g.add(body);
    const hump = new THREE.Mesh(cachedGeo('psw_hump', () => new THREE.SphereGeometry(0.58, 8, 7)), sand);
    hump.position.set(0, 2.28, -0.1);
    g.add(hump);
    const saddle = new THREE.Mesh(unitBox, saddleMat);
    saddle.scale.set(1.24, 0.45, 0.95);
    saddle.position.set(0, 2.02, -0.05);
    g.add(saddle);
    const trim = new THREE.Mesh(unitBox, goldMat);
    trim.scale.set(1.26, 0.1, 0.98);
    trim.position.set(0, 1.78, -0.05);
    g.add(trim);
    const neck = new THREE.Mesh(cachedGeo('psw_neck', () => new THREE.CylinderGeometry(0.22, 0.28, 1.25, 6)), sand);
    neck.position.set(0, 2.25, 1.22);
    neck.rotation.x = 0.52;
    g.add(neck);
    const head = new THREE.Mesh(unitBox, sand);
    head.scale.set(0.42, 0.38, 0.72);
    head.position.set(0, 2.75, 1.7);
    g.add(head);
    const legGeo = cachedGeo('psw_c_leg', () => new THREE.CylinderGeometry(0.11, 0.09, 1.25, 6));
    for (const lx of [-0.36, 0.36]) {
      for (const lz of [-0.82, 0.82]) {
        const leg = new THREE.Mesh(legGeo, sand);
        leg.position.set(lx, 0.625, lz);
        g.add(leg);
      }
    }
    return g;
  }

  function buildWall(THREE) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const strataMat = cachedMat('psw_strata_mat', () => new THREE.MeshLambertMaterial({ map: getRockStrataTex(THREE) }));
    const capMat = cachedMat('psw_wall_cap', () => new THREE.MeshLambertMaterial({ color: 0xdfb27c }));
    const wall = new THREE.Mesh(unitBox, strataMat);
    wall.scale.set(7.2, 2.4, 0.9);
    wall.position.y = 1.2;
    g.add(wall);
    const cap = new THREE.Mesh(unitBox, capMat);
    cap.scale.set(7.4, 0.28, 1.08);
    cap.position.y = 2.52;
    g.add(cap);
    for (let x = -2.8; x <= 2.8; x += 1.4) {
      const m = new THREE.Mesh(unitBox, capMat);
      m.scale.set(0.7, 0.45, 0.7);
      m.position.set(x, 2.88, 0);
      g.add(m);
    }
    // Dusty roadside scrub tufts at wall base
    addScrubTuft(THREE, g, -2.4, -0.78, 0.9);
    addScrubTuft(THREE, g, 2.2, -0.72, 0.75);
    return g;
  }

  function buildAcacia(THREE, seed) {
    const g = new THREE.Group();
    addKikarAcacia(THREE, g, seed, 0, 0, 0.95);
    addScrubTuft(THREE, g, -0.9, -0.5, 0.85);
    addScrubTuft(THREE, g, 1.1, 0.4, 0.7);
    return g;
  }

  function buildBillboard(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const steel = cachedMat('psw_pole_iron', () => new THREE.MeshLambertMaterial({ color: 0x3b3530 }));
    for (const sx of [-1.9, 1.9]) {
      const post = new THREE.Mesh(unitBox, steel);
      post.scale.set(0.24, 4.4, 0.24);
      post.position.set(sx, 2.2, 0);
      g.add(post);
    }
    const bi = Math.abs(seed) % BILLBOARDS.length;
    const pick = BILLBOARDS[bi];
    const tex = makeSignTex(THREE, pick[0], pick[1], pick[2], pick[3], '#fef3c7', '#f59e0b');
    const backing = new THREE.Mesh(unitBox, steel);
    backing.scale.set(6.8, 3.2, 0.24);
    backing.position.set(0, 5.5, 0);
    g.add(backing);
    const face = new THREE.Mesh(
      cachedGeo('psw_bb_face', () => new THREE.PlaneGeometry(6.5, 2.95)),
      cachedMat('psw_bb_mat_' + bi, () => new THREE.MeshBasicMaterial({ map: tex }))
    );
    face.position.set(0, 5.5, -0.14);
    face.rotation.y = Math.PI;
    g.add(face);
    return g;
  }

  function buildShrineProp(THREE) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const plaster = new THREE.MeshLambertMaterial({ color: 0xf4efe2 });
    const teal = cachedMat('psw_teal_mat', () => new THREE.MeshLambertMaterial({ color: 0x0d9488 }));
    const gold = cachedMat('psw_gold_m', () => new THREE.MeshLambertMaterial({ color: 0xf59e0b }));

    const base = new THREE.Mesh(unitBox, plaster);
    base.scale.set(5.2, 3.6, 5.2);
    base.position.y = 1.8;
    g.add(base);
    const band = new THREE.Mesh(unitBox, teal);
    band.scale.set(5.5, 0.45, 5.5);
    band.position.y = 3.75;
    g.add(band);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.62), teal);
    dome.position.y = 4.0;
    g.add(dome);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 1.3, 6), gold);
    finial.position.y = 6.6;
    g.add(finial);
    const arch = new THREE.Mesh(unitBox, new THREE.MeshLambertMaterial({ color: 0x1e2c2b }));
    arch.scale.set(1.7, 2.2, 0.2);
    arch.position.set(0, 1.1, -2.65);
    g.add(arch);
    addHangingBrassLantern(THREE, g, 0, 2.05, -2.85);
    return g;
  }

  function buildParkedCar(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const variant = Math.abs(seed) % 3;
    const wheelMat = cachedMat('psw_whl_m', () => new THREE.MeshLambertMaterial({ color: 0x1a1c20 }));
    const glassMat = cachedMat('psw_gls_m', () => new THREE.MeshLambertMaterial({ color: 0x1e2c3a }));
    const wGeo = cachedGeo('psw_whl_g', () => new THREE.CylinderGeometry(0.32, 0.32, 0.2, 8));

    if (variant === 0) {
      const bodyMat = cachedMat('psw_rick_b', () => new THREE.MeshLambertMaterial({ color: 0x0f766e }));
      const topMat = cachedMat('psw_rick_t', () => new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
      const base = new THREE.Mesh(unitBox, bodyMat);
      base.scale.set(1.35, 0.78, 2.35);
      base.position.y = 0.58;
      g.add(base);
      const canopy = new THREE.Mesh(unitBox, topMat);
      canopy.scale.set(1.38, 0.85, 2.1);
      canopy.position.set(0, 1.38, -0.08);
      g.add(canopy);
      const windshield = new THREE.Mesh(unitBox, glassMat);
      windshield.scale.set(1.15, 0.52, 0.12);
      windshield.position.set(0, 1.28, 1.02);
      g.add(windshield);
      for (const [wx, wz] of [[0, 0.9], [-0.62, -0.78], [0.62, -0.78]]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.scale.set(0.88, 0.9, 0.88);
        w.position.set(wx, 0.28, wz);
        g.add(w);
      }
    } else if (variant === 1) {
      const cols = [0xd6d3d1, 0x9ca3af, 0xb91c1c, 0x1d4ed8];
      const ci = Math.abs(seed) % cols.length;
      const paint = cachedMat('psw_car_c_' + ci, () => new THREE.MeshLambertMaterial({ color: cols[ci] }));
      const lower = new THREE.Mesh(unitBox, paint);
      lower.scale.set(1.70, 0.66, 3.6);
      lower.position.y = 0.58;
      g.add(lower);
      const cabin = new THREE.Mesh(unitBox, paint);
      cabin.scale.set(1.52, 0.60, 1.9);
      cabin.position.set(0, 1.20, -0.2);
      g.add(cabin);
      const glass = new THREE.Mesh(unitBox, glassMat);
      glass.scale.set(1.56, 0.42, 1.65);
      glass.position.set(0, 1.20, -0.2);
      g.add(glass);
      for (const [wx, wz] of [[-0.82, 1.12], [0.82, 1.12], [-0.82, -1.12], [0.82, -1.12]]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        g.add(w);
      }
    } else {
      const paint = cachedMat('psw_van_p', () => new THREE.MeshLambertMaterial({ color: 0xe7e5e4 }));
      const tarp = cachedMat('psw_van_t', () => new THREE.MeshLambertMaterial({ color: 0x155e75 }));
      const cab = new THREE.Mesh(unitBox, paint);
      cab.scale.set(1.68, 1.48, 1.45);
      cab.position.set(0, 1.05, 1.0);
      g.add(cab);
      const bed = new THREE.Mesh(unitBox, paint);
      bed.scale.set(1.72, 0.65, 2.35);
      bed.position.set(0, 0.62, -0.88);
      g.add(bed);
      const cargo = new THREE.Mesh(unitBox, tarp);
      cargo.scale.set(1.66, 0.85, 2.2);
      cargo.position.set(0, 1.32, -0.88);
      g.add(cargo);
      for (const [wx, wz] of [[-0.8, 1.05], [0.8, 1.05], [-0.8, -1.15], [0.8, -1.15]]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        g.add(w);
      }
    }

    const tailMat = cachedMat('psw_tail_m', () => new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    for (const tx of [-0.52, 0.52]) {
      const tl = tagNight(new THREE.Mesh(unitBox, tailMat));
      tl.scale.set(0.22, 0.14, 0.08);
      tl.position.set(tx, 0.66, -1.82);
      g.add(tl);
    }
    g.rotation.y = (Math.abs(seed) % 2 === 0 ? 0.06 : -0.05);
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
    const ti = Math.abs(seed) % titles.length;
    const pick = titles[ti];
    const dir = side === 'left' ? 1 : -1;
    const steel = cachedMat('psw_pole_iron', () => new THREE.MeshLambertMaterial({ color: 0x3b3530 }));
    const trim = cachedMat('psw_gold_m', () => new THREE.MeshLambertMaterial({ color: 0xf59e0b }));

    const pole = new THREE.Mesh(cachedGeo('psw_ob_pole', () => new THREE.CylinderGeometry(0.11, 0.16, 6.8, 6)), steel);
    pole.position.y = 3.4;
    g.add(pole);

    const arm = new THREE.Mesh(cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), steel);
    arm.scale.set(6.8, 0.16, 0.16);
    arm.position.set(dir * 3.3, 6.3, 0);
    g.add(arm);

    const bannerTex = makeSignTex(THREE, pick[0], pick[1], pick[2], pick[3], '#fef3c7', '#f59e0b');
    const board = tagNight(new THREE.Mesh(
      cachedGeo('psw_ob_face', () => new THREE.PlaneGeometry(5.6, 1.48)),
      cachedMat('psw_ob_m_' + ti, () => new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide }))
    ));
    board.position.set(dir * 3.6, 5.45, 0);
    board.rotation.y = Math.PI;
    g.add(board);

    const tasselCols = [0xe11d74, 0x0d9488, 0xf59e0b, 0x16a34a];
    const tGeo = cachedGeo('psw_tassel', () => new THREE.ConeGeometry(0.18, 0.44, 3));
    for (let i = 0; i < 6; i++) {
      const ci = (Math.abs(seed) + i) % tasselCols.length;
      const t = new THREE.Mesh(tGeo, cachedMat('psw_ts_' + ci, () => new THREE.MeshBasicMaterial({ color: tasselCols[ci] })));
      t.position.set(dir * (1.2 + i * 0.95), 4.5, 0);
      t.rotation.z = Math.PI;
      g.add(t);
    }
    const finial = new THREE.Mesh(cachedGeo('psw_ob_fin', () => new THREE.SphereGeometry(0.2, 6, 6)), trim);
    finial.position.set(0, 6.9, 0);
    g.add(finial);
    return g;
  }

  function buildFoliageCluster(THREE, seed) {
    const g = new THREE.Group();
    // Dusty kikar/acacia + arched date palm + stratified rock outcrop + dry scrub tufts
    addKikarAcacia(THREE, g, seed, -0.8, 0.3, 0.88);
    addDatePalm(THREE, g, seed + 19, 1.9, -0.7, 0.92);

    const rockMat = cachedMat('psw_strata_mat', () => new THREE.MeshLambertMaterial({ map: getRockStrataTex(THREE) }));
    const rock = new THREE.Mesh(cachedGeo('psw_boulder', () => new THREE.DodecahedronGeometry(0.95, 0)), rockMat);
    rock.position.set(0.4, 0.42, 1.15);
    rock.scale.set(1.45, 0.56, 1.1);
    g.add(rock);

    addScrubTuft(THREE, g, -1.6, -0.6, 0.95);
    addScrubTuft(THREE, g, 0.8, 0.8, 0.85);
    addScrubTuft(THREE, g, 1.9, 0.9, 0.72);
    return g;
  }

  function buildStreetClutter(THREE, seed) {
    const g = new THREE.Group();
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const variant = Math.abs(seed) % 3;
    const steel = cachedMat('psw_cl_steel', () => new THREE.MeshLambertMaterial({ color: 0x4b5563 }));
    const concrete = cachedMat('psw_cl_conc', () => new THREE.MeshLambertMaterial({ color: 0x9ca3af }));

    if (variant === 0) {
      const pole = new THREE.Mesh(cachedGeo('psw_cl_pole', () => new THREE.CylinderGeometry(0.12, 0.17, 6.4, 6)), steel);
      pole.position.y = 3.2;
      g.add(pole);
      const box = new THREE.Mesh(unitBox, cachedMat('psw_cl_xf', () => new THREE.MeshLambertMaterial({ color: 0x374151 })));
      box.scale.set(1.1, 1.35, 0.9);
      box.position.set(0.35, 4.15, 0);
      g.add(box);
      const cross = new THREE.Mesh(unitBox, steel);
      cross.scale.set(2.0, 0.14, 0.14);
      cross.position.set(0, 5.9, 0);
      g.add(cross);
      const warning = new THREE.Mesh(unitBox, cachedMat('psw_gold_b', () => new THREE.MeshBasicMaterial({ color: 0xf59e0b })));
      warning.scale.set(0.55, 0.55, 0.08);
      warning.position.set(0.35, 4.2, -0.48);
      g.add(warning);
    } else if (variant === 1) {
      const plinth = new THREE.Mesh(unitBox, cachedMat('psw_dh_wall', () => new THREE.MeshLambertMaterial({
        map: makeMudBrickTex(THREE, '#9c6336', 'rgba(60,32,14,0.3)')
      })));
      plinth.scale.set(2.0, 1.6, 2.0);
      plinth.position.y = 0.8;
      g.add(plinth);
      const tank = new THREE.Mesh(cachedGeo('psw_tank', () => new THREE.CylinderGeometry(0.95, 0.95, 1.65, 10)), cachedMat('psw_teal_mat', () => new THREE.MeshLambertMaterial({ color: 0x0d9488 })));
      tank.position.y = 2.42;
      g.add(tank);
      const lid = new THREE.Mesh(cachedGeo('psw_lid', () => new THREE.CylinderGeometry(0.5, 0.98, 0.25, 10)), concrete);
      lid.position.y = 3.35;
      g.add(lid);
    } else {
      const bolGeo = cachedGeo('psw_bol', () => new THREE.CylinderGeometry(0.16, 0.18, 0.85, 6));
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(bolGeo, cachedMat('psw_bm_' + (i % 2), () => new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xf59e0b : 0x1f2937 })));
        b.position.set(-1.1 + i * 1.1, 0.425, 0);
        g.add(b);
      }
      const post = new THREE.Mesh(cachedGeo('psw_sp_pole', () => new THREE.CylinderGeometry(0.06, 0.07, 2.8, 6)), steel);
      post.position.set(1.6, 1.4, 0);
      g.add(post);
      const disc = new THREE.Mesh(
        cachedGeo('psw_sp_disc', () => new THREE.CircleGeometry(0.55, 12)),
        cachedMat('psw_sp_mat', () => new THREE.MeshBasicMaterial({ map: makeSignTex(THREE, '40', 'KM/H', '#ffffff', '#b91c1c', '#111827', '#b91c1c'), side: THREE.DoubleSide }))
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
    const unitBox = cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const seed = getSeed(ctx, 311);
    const rng = makeRng(seed);
    const isLeft = getSide(ctx) === 'left';
    const faceSign = isLeft ? 1 : -1;
    const zoneId = (zone && zone.id) || 'qissa_khwani';

    const mudMat = cachedMat('psw_bd_mud', () => new THREE.MeshLambertMaterial({
      map: makeMudBrickTex(THREE, '#b97b49', 'rgba(68,36,16,0.28)')
    }));
    const darkMud = cachedMat('psw_bd_dmud', () => new THREE.MeshLambertMaterial({ color: 0x945b2f }));
    const strataMat = cachedMat('psw_strata_mat', () => new THREE.MeshLambertMaterial({ map: getRockStrataTex(THREE) }));
    const jaliMat = cachedMat('psw_jali_mat', () => new THREE.MeshLambertMaterial({ map: getJaliWoodTex(THREE) }));
    const woodMat = cachedMat('psw_wood_dk', () => new THREE.MeshLambertMaterial({ color: 0x4e3018 }));
    const tealMat = cachedMat('psw_teal_mat', () => new THREE.MeshLambertMaterial({ color: 0x0d9488 }));
    const pinkMat = cachedMat('psw_pink_l', () => new THREE.MeshLambertMaterial({ color: 0xe11d74 }));
    const trimMat = cachedMat('psw_bd_trim', () => new THREE.MeshLambertMaterial({ color: 0xdca56c }));
    const winMat = cachedMat('psw_win_amber', () => new THREE.MeshBasicMaterial({ color: 0xffc864 }));

    if (zoneId === 'bala_hisar_approach' || zoneId === 'jamrud_karkhano') {
      // Fort rampart wall backed by layered rocky Khyber foothills with geological strata
      const rampart = new THREE.Mesh(unitBox, mudMat);
      rampart.scale.set(7.5, 8.6, 20.5);
      rampart.position.y = 4.3;
      g.add(rampart);
      const cap = new THREE.Mesh(unitBox, trimMat);
      cap.scale.set(8.0, 0.9, 20.8);
      cap.position.y = 8.95;
      g.add(cap);
      for (let z = -8.4; z <= 8.4; z += 2.8) {
        const m = new THREE.Mesh(unitBox, trimMat);
        m.scale.set(1.1, 1.35, 1.4);
        m.position.set(faceSign * 3.3, 9.95, z);
        g.add(m);
      }
      const bastion = new THREE.Mesh(cachedGeo('psw_bd_bast', () => new THREE.CylinderGeometry(3.2, 3.9, 12.2, 10)), mudMat);
      bastion.position.set(faceSign * 1.4, 6.1, -6.5 + (seed % 2) * 13.0);
      g.add(bastion);
      for (const lz of [-6.0, 0, 6.0]) {
        const torch = tagNight(new THREE.Mesh(cachedGeo('psw_torch', () => new THREE.SphereGeometry(0.32, 6, 6)), winMat));
        torch.position.set(faceSign * 4.05, 6.8, lz);
        g.add(torch);
      }

      // Stepped geological strata Khyber foothills rising behind the rampart
      for (let tier = 0; tier < 3; tier++) {
        const tw = 6.5 - tier * 1.2;
        const th = 5.4 + tier * 3.2;
        const tl = 19.5 - tier * 3.2;
        const ledge = new THREE.Mesh(unitBox, strataMat);
        ledge.scale.set(tw, th, tl);
        ledge.position.set(-faceSign * (6.2 + tier * 2.4), th * 0.5 + tier * 2.2, (rng() - 0.5) * 2.8);
        ledge.rotation.z = faceSign * 0.08 * (tier + 1);
        g.add(ledge);
      }
    } else {
      // Qissa Khwani / Khyber Bazaar brick-and-timber rowhouses with jharoka balconies & brass lanterns
      const segLen = 6.4;
      for (let i = 0; i < 3; i++) {
        const z = (i - 1) * segLen;
        const h = 8.4 + ((Math.abs(seed) + i * 7) % 4) * 1.65;
        const d = 7.2;
        const bldg = new THREE.Mesh(unitBox, i % 2 === 0 ? mudMat : darkMud);
        bldg.scale.set(d, h, segLen - 0.25);
        bldg.position.set(0, h * 0.5, z);
        g.add(bldg);
        const par = new THREE.Mesh(unitBox, trimMat);
        par.scale.set(d + 0.4, 0.7, segLen);
        par.position.set(0, h + 0.35, z);
        g.add(par);

        // Projecting carved timber jharoka balcony with jali texture
        const balc = new THREE.Mesh(unitBox, jaliMat);
        balc.scale.set(1.22, 2.3, segLen - 1.5);
        balc.position.set(faceSign * (d * 0.5 + 0.48), 5.3, z);
        g.add(balc);
        const hood = new THREE.Mesh(unitBox, woodMat);
        hood.scale.set(1.42, 0.22, segLen - 1.2);
        hood.position.set(faceSign * (d * 0.5 + 0.52), 6.55, z);
        g.add(hood);

        if (zoneId === 'khyber_bazaar' || zoneId === 'chowk_yadgar') {
          const strip = new THREE.Mesh(unitBox, i % 2 === 0 ? tealMat : pinkMat);
          strip.scale.set(0.18, 0.55, segLen - 0.6);
          strip.position.set(faceSign * (d * 0.5 + 0.95), 3.7, z);
          g.add(strip);
        }

        for (const wy of [5.0, h - 2.1]) {
          for (const wz of [-1.4, 1.4]) {
            const win = tagNight(new THREE.Mesh(unitBox, winMat));
            win.scale.set(0.22, 1.15, 1.05);
            win.position.set(faceSign * (d * 0.5 + 0.96), wy, z + wz);
            g.add(win);
          }
        }
      }

      if (zoneId === 'chowk_yadgar') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), tealMat);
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
    const isHeritage = style === 'heritage' || style === 'lantern' || style === 'bazaar';

    const ironMat = cachedMat('psw_lp_iron', () => new THREE.MeshStandardMaterial({
      color: 0x2b241d,
      metalness: 0.62,
      roughness: 0.48
    }));
    const brassMat = cachedMat('psw_brass_mat', () => new THREE.MeshStandardMaterial({
      color: 0xd99b38,
      metalness: 0.74,
      roughness: 0.3
    }));
    const glowMat = cachedMat('psw_lp_glow_' + (isHighway ? 'hw' : 'hr'), () => new THREE.MeshBasicMaterial({
      color: isHighway ? 0xffcf78 : 0xffb84d
    }));

    const poleH = isHighway ? 6.8 : 5.8;
    const pole = new THREE.Mesh(
      cachedGeo('psw_lp_pole_' + poleH, () => new THREE.CylinderGeometry(isHighway ? 0.09 : 0.1, isHighway ? 0.14 : 0.16, poleH, 7)),
      ironMat
    );
    pole.position.y = poleH * 0.5;
    g.add(pole);

    if (isHeritage) {
      const collar = new THREE.Mesh(cachedGeo('psw_lp_col', () => new THREE.CylinderGeometry(0.18, 0.22, 0.32, 7)), brassMat);
      collar.position.y = 1.0;
      g.add(collar);
    }

    const arm = new THREE.Mesh(cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), ironMat);
    arm.scale.set(isHighway ? 1.8 : 1.45, 0.12, 0.12);
    arm.position.set(isHighway ? 0.8 : 0.65, poleH - 0.12, 0);
    g.add(arm);

    if (isHeritage) {
      const lanternX = 1.3;
      const chain = new THREE.Mesh(cachedGeo('psw_l_chain', () => new THREE.CylinderGeometry(0.025, 0.025, 0.28, 5)), brassMat);
      chain.position.set(lanternX, poleH - 0.3, 0);
      g.add(chain);
      const cap = new THREE.Mesh(cachedGeo('psw_l_cap2', () => new THREE.ConeGeometry(0.28, 0.26, 6)), brassMat);
      cap.position.set(lanternX, poleH - 0.52, 0);
      g.add(cap);
      const globe = new THREE.Mesh(cachedGeo('psw_lp_globe', () => new THREE.SphereGeometry(0.24, 8, 8)), glowMat);
      globe.position.set(lanternX, poleH - 0.8, 0);
      g.add(globe);
    } else {
      const head = new THREE.Mesh(cachedGeo('psw_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), glowMat);
      head.scale.set(0.55, 0.16, 0.32);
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
