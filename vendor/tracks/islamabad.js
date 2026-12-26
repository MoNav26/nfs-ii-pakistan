/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/islamabad.js
 * Islamabad — Blue Area & Margalla Road stage detail module.
 * Time of day: MORNING | Weather: clear
 * Compatible with Three.js 0.149.0 (UMD/IIFE, zero external dependencies).
 * Every procedural CanvasTexture is marked with `tex._nfsOwned = true`.
 * Shared geometries & materials are cached and tagged `userData._nfsShared`.
 * ============================================================================ */
(function (root) {
  'use strict';

  function getTHREE(THREE, ctx) {
    return THREE || (ctx && ctx.THREE) || root.THREE;
  }

  function seeded(seed, salt) {
    const x = Math.sin((seed || 0) * 12.9898 + (salt || 0) * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function makeRng(seed) {
    let s = ((seed | 0) ^ 0x517cc1b7) >>> 0;
    if (!s) s = 19950814;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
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
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas');
    cv.width = Math.min(256, w);
    cv.height = Math.min(256, h);
    const c = cv.getContext('2d');
    if (c) drawFn(c, cv.width, cv.height);
    const tex = new THREE.CanvasTexture(cv);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    if (repeatX || repeatY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (tex.repeat && tex.repeat.set) tex.repeat.set(repeatX || 1, repeatY || 1);
    }
    tex._nfsOwned = true;
    tex.needsUpdate = true;
    return tex;
  }

  // ---------- Procedural textures (all <= 256px, cached, _nfsOwned) ----------

  function getGrassTex(THREE) {
    return cachedTex('isb_grass', () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      const rng = makeRng(1041);
      c.fillStyle = '#336b32';
      c.fillRect(0, 0, w, h);
      // Subtle manicured lawn mow stripes
      for (let x = 0; x < w; x += 32) {
        c.fillStyle = (x / 32) % 2 === 0 ? 'rgba(92,158,76,0.22)' : 'rgba(20,52,22,0.16)';
        c.fillRect(x, 0, 16, h);
      }
      // Fine grass blades & clover specks
      const cols = ['#285928', '#3e7d39', '#4f9144', '#60a34d', '#2f632b'];
      for (let i = 0; i < 620; i++) {
        const x = rng() * w;
        const y = rng() * h;
        c.fillStyle = cols[i % cols.length];
        c.fillRect(x, y, 1.8, 3 + rng() * 4);
      }
    }, 2, 2));
  }

  function getEucalyptusBarkTex(THREE) {
    return cachedTex('isb_euc_bark', () => makeCanvasTex(THREE, 64, 128, (c, w, h) => {
      const rng = makeRng(2207);
      c.fillStyle = '#b9b4a4';
      c.fillRect(0, 0, w, h);
      // Characteristic peeling vertical cream/sage/gray bark ribbons
      const cols = ['#d5cfc0', '#8f9380', '#736c5e', '#c8c4b4', '#9a8f7c'];
      for (let i = 0; i < 38; i++) {
        c.fillStyle = cols[i % cols.length];
        const rx = rng() * w;
        const ry = rng() * h;
        c.fillRect(rx, ry, 3 + rng() * 7, 16 + rng() * 40);
      }
      // Darker rough collar streaks near bottom
      c.fillStyle = 'rgba(66,54,44,0.34)';
      c.fillRect(0, h - 24, w, 24);
    }, 1, 2));
  }

  function getPineBarkTex(THREE) {
    return cachedTex('isb_pine_bark', () => makeCanvasTex(THREE, 64, 128, (c, w, h) => {
      const rng = makeRng(3319);
      c.fillStyle = '#4e3726';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 52; i++) {
        c.fillStyle = i % 3 === 0 ? '#362417' : i % 3 === 1 ? '#644832' : '#583d2a';
        c.fillRect(rng() * w, rng() * h, 3 + rng() * 5, 14 + rng() * 28);
      }
    }, 1, 2));
  }

  function getChirPineWhorlTex(THREE) {
    return cachedTex('isb_chir_whorl', () => makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      const rng = makeRng(7411);
      c.clearRect(0, 0, w, h);
      // Horizontal/drooping layered chir pine branch fans radiating from center
      const cx = w * 0.5, cy = h * 0.52;
      const greens = ['#193f28', '#225234', '#2c6640', '#387649', '#1f4930'];
      for (let b = 0; b < 9; b++) {
        const a = (b / 9) * Math.PI * 2 + (rng() - 0.5) * 0.25;
        const len = 76 + rng() * 38;
        const ex = cx + Math.cos(a) * len;
        const ey = cy + Math.sin(a) * len * 0.88;
        c.strokeStyle = '#3f2e20';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(ex, ey);
        c.stroke();
        // Radiating feathery needle tufts along each limb
        for (let s = 0.22; s <= 1.02; s += 0.14) {
          const bx = cx + Math.cos(a) * len * s;
          const by = cy + Math.sin(a) * len * s * 0.88;
          const tuftR = (1.15 - s * 0.35) * 26;
          for (let n = 0; n < 14; n++) {
            const na = a + (rng() - 0.5) * 2.2;
            const nl = tuftR * (0.55 + rng() * 0.65);
            c.strokeStyle = greens[(b + n) % greens.length];
            c.lineWidth = 2.6 + rng() * 1.4;
            c.beginPath();
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(na) * nl, by + Math.sin(na) * nl);
            c.stroke();
          }
        }
      }
      // Dense inner crown core so cards never show hollow center
      for (let i = 0; i < 28; i++) {
        const a = rng() * Math.PI * 2;
        const r = rng() * 32;
        c.fillStyle = greens[i % greens.length];
        c.beginPath();
        c.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14, 9, a, 0, Math.PI * 2);
        c.fill();
      }
    }));
  }

  function getEucalyptusLeafTex(THREE) {
    return cachedTex('isb_euc_leaf', () => makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      const rng = makeRng(5521);
      c.clearRect(0, 0, w, h);
      // Silvery-sage drooping willow-like eucalyptus leaf sprays
      const cols = ['#496f52', '#5b8262', '#3d5f46', '#6b9171', '#4c7557'];
      for (let s = 0; s < 5; s++) {
        const sx = 64 + s * 32 + (rng() - 0.5) * 14;
        c.strokeStyle = '#6c6252';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(128, 22);
        c.quadraticCurveTo(sx, 86, sx + (rng() - 0.5) * 28, 228);
        c.stroke();
      }
      for (let i = 0; i < 95; i++) {
        const a = rng() * Math.PI * 2;
        const rad = Math.sqrt(rng()) * 94;
        const lx = 128 + Math.cos(a) * rad * 0.85;
        const ly = 122 + Math.sin(a) * rad * 0.96;
        c.fillStyle = cols[i % cols.length];
        c.beginPath();
        // Slender lance-shaped drooping leaf
        c.ellipse(lx, ly, 5.5 + rng() * 3.5, 16 + rng() * 11, (rng() - 0.5) * 0.65, 0, Math.PI * 2);
        c.fill();
      }
    }));
  }

  function getBroadLeafTex(THREE, variant) {
    const key = 'isb_leaf_' + variant;
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      const rng = makeRng(variant === 'jacaranda' ? 8841 : 4499);
      c.clearRect(0, 0, w, h);
      const cols = variant === 'jacaranda'
        ? ['#7d62b8', '#967ad4', '#ab90e3', '#6c53a3', '#496e42', '#3c6137']
        : ['#214f26', '#2c6430', '#387639', '#4a8840', '#27592b'];
      // Soft twig silhouette
      c.strokeStyle = '#473626';
      c.lineWidth = 4;
      for (let t = 0; t < 4; t++) {
        const a = -Math.PI * 0.85 + t * 0.55;
        c.beginPath();
        c.moveTo(128, 178);
        c.lineTo(128 + Math.cos(a) * 84, 152 + Math.sin(a) * 84);
        c.stroke();
      }
      const count = variant === 'jacaranda' ? 76 : 64;
      for (let i = 0; i < count; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 88;
        const lx = 128 + Math.cos(a) * r;
        const ly = 126 + Math.sin(a) * r * 0.88;
        const rad = (variant === 'jacaranda' ? 12 : 16) + rng() * 14;
        const ci = variant === 'jacaranda'
          ? (rng() > 0.24 ? Math.floor(rng() * 4) : 4 + (i % 2))
          : (i % cols.length);
        c.fillStyle = cols[ci];
        c.beginPath();
        c.ellipse(lx, ly, rad, rad * 0.62, a + rng() * 0.5, 0, Math.PI * 2);
        c.fill();
      }
    }));
  }

  function getLimestoneTex(THREE) {
    return cachedTex('isb_limestone', () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      const rng = makeRng(6101);
      c.fillStyle = '#aba396';
      c.fillRect(0, 0, w, h);
      const shades = ['#b8b0a2', '#9f9688', '#c4bbb0', '#928a7c'];
      for (let row = 0; row < 4; row++) {
        const off = (row % 2) * 20;
        for (let col = -1; col < 5; col++) {
          c.fillStyle = shades[(row * 3 + col + 4) % shades.length];
          c.fillRect(col * 36 + off + 2, row * 32 + 2, 32, 28);
        }
        // Subtle geological bedding line
        c.fillStyle = 'rgba(58,52,44,0.22)';
        c.fillRect(0, row * 32, w, 2);
      }
      for (let i = 0; i < 120; i++) {
        c.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.08)' : 'rgba(42,58,36,0.10)';
        c.fillRect(rng() * w, rng() * h, 4, 3);
      }
    }, 2, 1));
  }

  function getMarbleTex(THREE) {
    return cachedTex('isb_marble', () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      const rng = makeRng(9091);
      c.fillStyle = '#eef2f5';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(155,168,182,0.28)';
      c.lineWidth = 1.5;
      for (let r = 0; r < 4; r++) {
        c.beginPath();
        c.moveTo(0, r * 32);
        c.lineTo(w, r * 32);
        c.stroke();
        const off = (r % 2) * 32;
        for (let x = off; x < w; x += 64) {
          c.beginPath();
          c.moveTo(x, r * 32);
          c.lineTo(x, (r + 1) * 32);
          c.stroke();
        }
      }
      c.strokeStyle = 'rgba(180,190,200,0.22)';
      for (let v = 0; v < 7; v++) {
        c.beginPath();
        c.moveTo(rng() * w, 0);
        c.quadraticCurveTo(rng() * w, h * 0.5, rng() * w, h);
        c.stroke();
      }
    }, 2, 2));
  }

  function makeFlagTex(THREE) {
    return cachedTex('isb_flag', () => makeCanvasTex(THREE, 128, 84, (c, w, h) => {
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, Math.round(w * 0.25), h);
      c.fillStyle = '#01411c';
      c.fillRect(Math.round(w * 0.25), 0, Math.round(w * 0.75), h);
      const cx = w * 0.62, cy = h * 0.5;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, h * 0.27, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#01411c';
      c.beginPath();
      c.arc(cx + h * 0.08, cy - h * 0.05, h * 0.22, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      const sx = cx + h * 0.16, sy = cy - h * 0.14, outer = h * 0.09, inner = h * 0.038;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outer : inner;
        const px = sx + Math.cos(a) * r, py = sy + Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
    }));
  }

  function makeSignTex(THREE, title, subtitle, bg, fg, accent) {
    const key = 'isb_sign_' + [title, subtitle, bg, fg, accent].join('|');
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      c.fillStyle = bg || '#0e4c8a';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = fg || '#f4f8fc';
      c.lineWidth = 6;
      c.strokeRect(5, 5, w - 10, h - 10);
      if (accent) {
        c.fillStyle = accent;
        c.fillRect(8, 8, w - 16, 14);
      }
      c.fillStyle = fg || '#f4f8fc';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 30px "Arial Narrow", Arial, sans-serif';
      c.fillText(title || 'ISLAMABAD', w / 2, subtitle ? h * 0.48 : h * 0.56);
      if (subtitle) {
        c.font = 'bold 16px Arial, sans-serif';
        c.fillStyle = accent || '#d8ecff';
        c.fillText(subtitle, w / 2, h * 0.78);
      }
    }));
  }

  function makeWarningTex(THREE, label) {
    return cachedTex('isb_warn_' + label, () => makeCanvasTex(THREE, 128, 128, (c, w, h) => {
      c.fillStyle = '#f2b705';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#181a1f';
      c.lineWidth = 8;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = '#181a1f';
      c.beginPath();
      c.moveTo(w * 0.30, h * 0.76);
      c.lineTo(w * 0.56, h * 0.46);
      c.lineTo(w * 0.42, h * 0.30);
      c.lineTo(w * 0.54, h * 0.20);
      c.lineTo(w * 0.78, h * 0.46);
      c.lineTo(w * 0.50, h * 0.76);
      c.closePath();
      c.fill();
      if (label) {
        c.font = 'bold 14px Arial, sans-serif';
        c.textAlign = 'center';
        c.fillText(label, w / 2, h - 16);
      }
    }));
  }

  function makeFacadeTex(THREE, baseColor, winColor, cols, rows, stripeColor) {
    const key = 'isb_fac_' + [baseColor, winColor, cols, rows, stripeColor].join('|');
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      c.fillStyle = baseColor || '#dde3e8';
      c.fillRect(0, 0, w, h);
      const padX = 12, padY = 14;
      const cellW = (w - padX * 2) / cols;
      const cellH = (h - padY * 2) / rows;
      for (let r = 0; r < rows; r++) {
        if (stripeColor) {
          c.fillStyle = stripeColor;
          c.fillRect(0, padY + r * cellH - 4, w, 6);
        }
        for (let col = 0; col < cols; col++) {
          const x = padX + col * cellW + 4;
          const y = padY + r * cellH + 5;
          const ww = Math.max(4, cellW - 8);
          const wh = Math.max(4, cellH - 12);
          const g = c.createLinearGradient(x, y, x, y + wh);
          g.addColorStop(0, '#5a8ab0');
          g.addColorStop(0.55, winColor || '#31648c');
          g.addColorStop(1, '#1d3c56');
          c.fillStyle = g;
          c.fillRect(x, y, ww, wh);
          // Crisp mullion divider
          c.fillStyle = 'rgba(220,230,240,0.45)';
          c.fillRect(x + ww * 0.5 - 1, y, 2, wh);
          c.fillStyle = 'rgba(255,255,255,0.22)';
          c.fillRect(x + 2, y + 2, ww * 0.36, wh * 0.28);
        }
      }
    }));
  }

  function makeBillboardTex(THREE, headline, sub, accent) {
    const key = 'isb_bb_' + [headline, sub, accent].join('|');
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#0f2744');
      g.addColorStop(1, '#184b73');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = accent || '#1f9d55';
      c.fillRect(0, 0, w, 12);
      c.fillRect(0, h - 10, w, 10);
      c.fillStyle = 'rgba(255,255,255,0.12)';
      c.beginPath();
      c.moveTo(0, h - 10);
      c.lineTo(w * 0.42, 34);
      c.lineTo(w * 0.78, h - 10);
      c.closePath();
      c.fill();
      c.fillStyle = '#f8fafc';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 28px "Arial Narrow", Arial, sans-serif';
      c.fillText(headline || 'ISLAMABAD', w / 2, h * 0.46);
      c.fillStyle = '#a8e6cf';
      c.font = 'bold 15px Arial, sans-serif';
      c.fillText(sub || 'CAPITAL TERRITORY', w / 2, h * 0.74);
    }));
  }

  function makeBannerTex(THREE, text, sub, bg, accent) {
    const key = 'isb_ban_' + [text, sub, bg, accent].join('|');
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 64, (c, w, h) => {
      c.fillStyle = bg || '#0e4c8a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = accent || '#22c55e';
      c.fillRect(0, 0, w, 7);
      c.fillRect(0, h - 7, w, 7);
      c.fillStyle = '#f8fafc';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 20px "Arial Narrow", Arial, sans-serif';
      c.fillText(text || 'ISLAMABAD', w / 2, sub ? h * 0.42 : h * 0.52);
      if (sub) {
        c.fillStyle = '#fde68a';
        c.font = 'bold 11px Arial, sans-serif';
        c.fillText(sub, w / 2, h * 0.74);
      }
    }));
  }

  function makeBackdropTex(THREE, baseColor, winColor, cols, rows, litColor, stripeColor) {
    const key = 'isb_bd_' + [baseColor, winColor, cols, rows, litColor, stripeColor].join('|');
    return cachedTex(key, () => makeCanvasTex(THREE, 256, 128, (c, w, h) => {
      c.fillStyle = baseColor || '#d4dde6';
      c.fillRect(0, 0, w, h);
      const cellW = (w - 16) / cols;
      const cellH = (h - 16) / rows;
      for (let r = 0; r < rows; r++) {
        if (stripeColor) {
          c.fillStyle = stripeColor;
          c.fillRect(0, 8 + r * cellH - 2, w, 3);
        }
        for (let col = 0; col < cols; col++) {
          const x = 8 + col * cellW + 3;
          const y = 8 + r * cellH + 3;
          const ww = Math.max(4, cellW - 6);
          const wh = Math.max(4, cellH - 8);
          const isLit = litColor && ((r * 7 + col * 13) % 5 === 0);
          c.fillStyle = isLit ? litColor : (winColor || '#2f5e85');
          c.fillRect(x, y, ww, wh);
        }
      }
    }));
  }

  // ---------- Copy & Metadata ----------

  const BANNER_COPY = [
    ['BLUE AREA · JINNAH AVE', 'CLEAN & GREEN ISLAMABAD', '#0e4c8a', '#22c55e'],
    ['F-7 JINNAH SUPER', 'CAFES · BOOKS · ART', '#5b3fa0', '#f59e0b'],
    ['MARGALLA HILLS', 'KEEP TRAIL CLEAN', '#1b5e38', '#86efac'],
    ['FAISAL AVENUE', 'CAPITAL CEREMONIAL DRIVE', '#0b4d34', '#e6c15a'],
    ['SHAKARPARIAN PARK', 'MONUMENT OVERLOOK', '#1e3a5f', '#facc15'],
    ['ISLAMABAD', 'CITY OF GARDENS', '#0e4c8a', '#38bdf8']
  ];

  const SIGN_COPY = [
    ['BLUE AREA', 'JINNAH AVENUE · ISB'],
    ['F-7 MARKAZ', 'JINNAH SUPER'],
    ['MARGALLA HILLS', 'NATIONAL PARK'],
    ['FAISAL AVENUE', 'MOSQUE VISTA →'],
    ['ZERO POINT', 'ISLAMABAD'],
    ['SHAKARPARIAN', 'MONUMENT RIDGE'],
    ['F-6 SUPER MARKET', 'CAPITAL CIVIC CENTER']
  ];

  const BILLBOARD_COPY = [
    ['BLUE AREA', 'JINNAH AVENUE', '#2b82c9'],
    ['F-7 MARKAZ', 'SUPER MARKET CAFES', '#1f9d55'],
    ['MARGALLA HILLS', 'SCENIC TRAIL DRIVE', '#2d7a46'],
    ['FAISAL AVENUE', 'ISLAMABAD CAPITAL', '#0d8a55'],
    ['ZERO POINT', 'SHAKARPARIAN PARK', '#c9a227'],
    ['ISLAMABAD', 'THE BEAUTIFUL', '#38a169']
  ];

  const zones = [
    {
      id: 'bluearea',
      name: 'Blue Area & Jinnah Avenue',
      subtitle: 'Modernist offices, green medians & lane signs',
      startFrac: 0.0,
      endFrac: 0.22,
      props: ['officeBlock', 'billboard', 'sign', 'busStop', 'neem', 'barrier', 'parkedCar', 'overheadBanner', 'utilityPole', 'paintedKerb', 'foliageCluster'],
      billboards: [['BLUE AREA', 'JINNAH AVENUE'], ['ZERO POINT', 'ISLAMABAD'], ['ISLAMABAD', 'CAPITAL DISTRICT']],
      sideBias: {
        left: ['officeBlock', 'busStop', 'parkedCar', 'neem', 'billboard', 'overheadBanner', 'utilityPole', 'paintedKerb'],
        right: ['officeBlock', 'foliageCluster', 'parkedCar', 'barrier', 'busStop', 'billboard', 'sign', 'paintedKerb']
      },
      accent: '#2b82c9',
      lampStyle: 'twin'
    },
    {
      id: 'supermarket',
      name: 'F-6 & F-7 Super Market',
      subtitle: 'Jacaranda avenues, cream arcades & cafes',
      startFrac: 0.22,
      endFrac: 0.42,
      props: ['marketArcade', 'jacaranda', 'neem', 'barrier', 'flag', 'busStop', 'sign', 'parkedCar', 'chaiCart', 'overheadBanner', 'waterTank', 'foliageCluster'],
      billboards: [['F-7 MARKAZ', 'SUPER MARKET'], ['F-6 MARKAZ', 'CAFES & BOOKS']],
      sideBias: {
        left: ['marketArcade', 'jacaranda', 'chaiCart', 'parkedCar', 'overheadBanner', 'flag', 'waterTank', 'foliageCluster'],
        right: ['jacaranda', 'marketArcade', 'parkedCar', 'busStop', 'sign', 'flag', 'chaiCart', 'barrier']
      },
      accent: '#7c5cbf',
      lampStyle: 'twin'
    },
    {
      id: 'margalla',
      name: 'Margalla Foothills Drive',
      subtitle: 'Chir pines, limestone walls & hill ridges',
      startFrac: 0.42,
      endFrac: 0.64,
      props: ['pine', 'retainingWall', 'sign', 'kite', 'barrier', 'jacaranda', 'foliageCluster', 'overheadBanner', 'paintedKerb', 'utilityPole'],
      billboards: [['MARGALLA HILLS', 'NATIONAL PARK'], ['TRAIL 3 & 5', 'DRIVE CAREFULLY']],
      sideBias: {
        left: ['retainingWall', 'pine', 'foliageCluster', 'pine', 'sign', 'paintedKerb', 'utilityPole'],
        right: ['pine', 'foliageCluster', 'kite', 'barrier', 'overheadBanner', 'pine', 'sign']
      },
      accent: '#2f855a',
      lampStyle: 'hill'
    },
    {
      id: 'faisalave',
      name: 'Faisal Avenue Ceremonial Stretch',
      subtitle: 'Manicured boulevard toward Faisal Mosque',
      startFrac: 0.64,
      endFrac: 0.84,
      props: ['flag', 'pine', 'neem', 'barrier', 'sign', 'billboard', 'overheadBanner', 'foliageCluster', 'parkedCar', 'paintedKerb'],
      billboards: [['FAISAL AVENUE', 'MOSQUE VISTA'], ['ISLAMABAD', 'THE BEAUTIFUL']],
      sideBias: {
        left: ['flag', 'foliageCluster', 'neem', 'overheadBanner', 'flag', 'barrier', 'sign', 'paintedKerb'],
        right: ['flag', 'pine', 'foliageCluster', 'flag', 'billboard', 'parkedCar', 'pine', 'paintedKerb']
      },
      accent: '#0d8a55',
      lampStyle: 'ceremonial'
    },
    {
      id: 'shakarparian',
      name: 'Shakarparian & Pakistan Monument Ridge',
      subtitle: 'Cedar slopes, park walls & scenic overlooks',
      startFrac: 0.84,
      endFrac: 1.0,
      props: ['pine', 'retainingWall', 'parkLamp', 'sign', 'flag', 'neem', 'foliageCluster', 'chaiCart', 'overheadBanner', 'paintedKerb'],
      billboards: [['SHAKARPARIAN', 'MONUMENT RIDGE'], ['ZERO POINT', 'ISLAMABAD']],
      sideBias: {
        left: ['pine', 'foliageCluster', 'parkLamp', 'sign', 'retainingWall', 'flag', 'paintedKerb'],
        right: ['retainingWall', 'pine', 'foliageCluster', 'parkLamp', 'chaiCart', 'neem', 'overheadBanner', 'sign']
      },
      accent: '#c9a227',
      lampStyle: 'park'
    }
  ];

  const landmarkPlacements = [
    { id: 'centaurus', frac: 0.11, side: -1, offsetX: -42, offsetY: 0, scale: 1.0, yawOffset: 0.25 },
    { id: 'margalla', frac: 0.52, side: -1, offsetX: -54, offsetY: -1, scale: 1.15, yawOffset: 0.12 },
    { id: 'faisal', frac: 0.77, side: 1, offsetX: 38, offsetY: 0, scale: 1.05, yawOffset: -0.38 },
    { id: 'monument', frac: 0.91, side: 1, offsetX: 34, offsetY: 0, scale: 1.0, yawOffset: -0.42 }
  ];

  const gantryStyle = {
    title: 'START  ·  FINISH',
    subtitle: 'MARGALLA ROAD  ·  ISLAMABAD',
    primary: '#0e4c8a',
    secondary: '#f2f6fa',
    accent: '#1f9d55',
    pillarColor: '#cfd8e3',
    trussColor: '#25364a',
    textColor: '#f8fafc',
    subColor: '#bfe8d1',
    style: 'modern-capital'
  };

  // ---------- Reusable detailed tree builders ----------

  function addMargallaPine(THREE, g, seed, xOff, zOff, scale) {
    const s = scale || 1.0;
    const h = (7.2 + seeded(seed, 1) * 2.4) * s;
    const root = new THREE.Group();
    root.position.set(xOff || 0, 0, zOff || 0);

    const trunkMat = cachedMat('isb_pine_bark_mat', () => new THREE.MeshLambertMaterial({
      map: getPineBarkTex(THREE),
      color: 0xffffff
    }));
    const whorlMat = cachedMat('isb_chir_whorl_mat', () => new THREE.MeshLambertMaterial({
      map: getChirPineWhorlTex(THREE),
      alphaTest: 0.36,
      side: THREE.DoubleSide
    }));
    const limbMat = cachedMat('isb_pine_limb_mat', () => new THREE.MeshLambertMaterial({ color: 0x423022 }));

    const trunkGeo = cachedGeo('isb_unit_trunk_7', () => new THREE.CylinderGeometry(0.11, 0.25, 1, 7));
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.scale.set(s, h * 0.92, s);
    trunk.position.y = h * 0.46;
    trunk.rotation.z = (seeded(seed, 2) - 0.5) * 0.06;
    root.add(trunk);

    const cardGeo = cachedGeo('isb_whorl_plane', () => new THREE.PlaneGeometry(1, 1));
    const limbGeo = cachedGeo('isb_unit_limb', () => new THREE.BoxGeometry(1, 0.09, 0.09));

    // Multi-tier angled branch whorls (compact radius <= 2.4m for streetlamp clearance)
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1);
      const y = h * (0.38 + t * 0.56);
      const span = (4.5 - t * 2.55) * s;
      const whorl = new THREE.Group();
      whorl.position.y = y;
      whorl.rotation.y = i * 1.18 + seeded(seed, i + 7) * 0.8;

      // Crossed angled needle bough discs for full 3D layered volume from all camera angles
      const disc = new THREE.Mesh(cardGeo, whorlMat);
      disc.scale.set(span, span, 1);
      disc.rotation.x = -Math.PI * 0.5 + 0.20 + (i % 2) * 0.08;
      whorl.add(disc);

      const droop = new THREE.Mesh(cardGeo, whorlMat);
      droop.scale.set(span * 0.94, span * 0.94, 1);
      droop.position.y = -0.18 * s;
      droop.rotation.x = -Math.PI * 0.5 - 0.22;
      droop.rotation.z = 0.78;
      whorl.add(droop);

      if (i < 3) {
        for (let b = 0; b < 3; b++) {
          const ba = (b / 3) * Math.PI * 2;
          const limb = new THREE.Mesh(limbGeo, limbMat);
          limb.scale.set(span * 0.42, 1, 1);
          limb.position.set(Math.cos(ba) * span * 0.16, -0.06 * s, Math.sin(ba) * span * 0.16);
          limb.rotation.y = -ba;
          limb.rotation.z = -0.18;
          whorl.add(limb);
        }
      }
      root.add(whorl);
    }

    // Slender feathery top leader tuft
    const topMat = cachedMat('isb_chir_whorl_mat', () => whorlMat);
    const tipA = new THREE.Mesh(cardGeo, topMat);
    tipA.scale.set(1.5 * s, 2.2 * s, 1);
    tipA.position.y = h * 0.96;
    root.add(tipA);
    const tipB = new THREE.Mesh(cardGeo, topMat);
    tipB.scale.set(1.5 * s, 2.2 * s, 1);
    tipB.position.y = h * 0.96;
    tipB.rotation.y = Math.PI * 0.5;
    root.add(tipB);

    g.add(root);
    return root;
  }

  function addEucalyptus(THREE, g, seed, xOff, zOff, scale) {
    const s = scale || 1.0;
    const h = (8.8 + seeded(seed, 3) * 2.2) * s;
    const root = new THREE.Group();
    root.position.set(xOff || 0, 0, zOff || 0);

    const barkMat = cachedMat('isb_euc_bark_mat', () => new THREE.MeshLambertMaterial({
      map: getEucalyptusBarkTex(THREE),
      color: 0xffffff
    }));
    const leafMat = cachedMat('isb_euc_leaf_mat', () => new THREE.MeshLambertMaterial({
      map: getEucalyptusLeafTex(THREE),
      alphaTest: 0.34,
      side: THREE.DoubleSide
    }));
    const trunkGeo = cachedGeo('isb_unit_trunk_7', () => new THREE.CylinderGeometry(0.11, 0.25, 1, 7));
    const cardGeo = cachedGeo('isb_whorl_plane', () => new THREE.PlaneGeometry(1, 1));

    // Tall slender peeling-bark trunk (clear stem up to ~4.6m)
    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.scale.set(0.85 * s, h * 0.72, 0.85 * s);
    trunk.position.y = h * 0.36;
    trunk.rotation.z = (seeded(seed, 4) - 0.5) * 0.08;
    root.add(trunk);

    // Forked slender upper limbs
    const forks = [
      { ax: 0.32, az: 0.14, y: h * 0.58, len: 2.6 * s, ox: 0.55 * s, oz: 0.25 * s },
      { ax: -0.24, az: -0.32, y: h * 0.62, len: 2.4 * s, ox: -0.45 * s, oz: -0.32 * s },
      { ax: 0.08, az: -0.10, y: h * 0.72, len: 2.7 * s, ox: 0.08 * s, oz: 0.05 * s }
    ];
    for (let i = 0; i < forks.length; i++) {
      const f = forks[i];
      const limb = new THREE.Mesh(trunkGeo, barkMat);
      limb.scale.set(0.36 * s, f.len, 0.36 * s);
      limb.position.set(f.ox * 0.55, f.y + f.len * 0.35, f.oz * 0.55);
      limb.rotation.set(f.az, 0, -f.ax);
      root.add(limb);

      // Airy drooping eucalyptus foliage clusters (2 crossed curved-feel cards per fork)
      for (let c = 0; c < 3; c++) {
        const card = new THREE.Mesh(cardGeo, leafMat);
        const cs = (2.8 + seeded(seed, i * 5 + c) * 1.1) * s;
        card.scale.set(cs, cs * 1.18, 1);
        card.position.set(
          f.ox + (seeded(seed, c + 12) - 0.5) * 0.7 * s,
          f.y + f.len * 0.66 + (c - 1) * 0.48 * s,
          f.oz + (seeded(seed, c + 18) - 0.5) * 0.7 * s
        );
        card.rotation.y = (c / 3) * Math.PI + i * 0.6;
        card.rotation.x = (seeded(seed, c + 24) - 0.5) * 0.35;
        root.add(card);
      }
    }

    g.add(root);
    return root;
  }

  function addBroadleafTree(THREE, g, seed, variant, xOff, zOff, scale) {
    const s = scale || 1.0;
    const isJac = variant === 'jacaranda';
    const root = new THREE.Group();
    root.position.set(xOff || 0, 0, zOff || 0);

    const trunkH = (isJac ? 3.5 : 3.9) * s;
    const barkMat = cachedMat(isJac ? 'isb_jac_bark' : 'isb_neem_bark', () => new THREE.MeshLambertMaterial({
      color: isJac ? 0x52453b : 0x48382a
    }));
    const leafMat = cachedMat('isb_leaf_mat_' + variant, () => new THREE.MeshLambertMaterial({
      map: getBroadLeafTex(THREE, variant),
      alphaTest: 0.36,
      side: THREE.DoubleSide
    }));
    const trunkGeo = cachedGeo('isb_unit_trunk_7', () => new THREE.CylinderGeometry(0.11, 0.25, 1, 7));
    const cardGeo = cachedGeo('isb_whorl_plane', () => new THREE.PlaneGeometry(1, 1));

    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.scale.set(1.15 * s, trunkH, 1.15 * s);
    trunk.position.y = trunkH * 0.5;
    root.add(trunk);

    // 3 spreading main limbs
    const limbPos = [[0.7, 0.2, -0.52, 0.2], [-0.65, -0.25, 0.5, -0.18], [0.05, 0.55, 0.1, 0.45]];
    for (let i = 0; i < limbPos.length; i++) {
      const lp = limbPos[i];
      const limb = new THREE.Mesh(trunkGeo, barkMat);
      limb.scale.set(0.45 * s, 1.8 * s, 0.45 * s);
      limb.position.set(lp[0] * 0.5 * s, trunkH + 0.45 * s, lp[1] * 0.5 * s);
      limb.rotation.set(lp[3], 0, lp[2]);
      root.add(limb);

      // Layered multi-plane leaf cluster (kept compact laterally <= 2.6m radius)
      for (let k = 0; k < 2; k++) {
        const card = new THREE.Mesh(cardGeo, leafMat);
        const cs = (isJac ? 3.2 : 3.4) * s;
        card.scale.set(cs, cs * 0.9, 1);
        card.position.set(lp[0] * 1.15 * s, trunkH + (1.15 + i * 0.22) * s, lp[1] * 1.15 * s);
        card.rotation.y = (k * Math.PI * 0.5) + i * 0.7 + seeded(seed, i + k) * 0.35;
        card.rotation.x = (k === 0 ? -0.28 : 0.24);
        root.add(card);
      }
    }
    // Crown top cap card
    const topCard = new THREE.Mesh(cardGeo, leafMat);
    topCard.scale.set(3.8 * s, 3.8 * s, 1);
    topCard.position.set(0, trunkH + 1.85 * s, 0);
    topCard.rotation.x = -Math.PI * 0.5 + 0.14;
    root.add(topCard);

    g.add(root);
    return root;
  }

  function addManicuredPlanter(THREE, g, w, d, seed) {
    const curbMat = cachedMat('isb_planter_curb', () => new THREE.MeshLambertMaterial({ color: 0xe6e0d4 }));
    const grassMat = cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({
      map: getGrassTex(THREE),
      color: 0xffffff
    }));
    const hedgeMat = cachedMat('isb_hedge_mat', () => new THREE.MeshLambertMaterial({ color: 0x245e30 }));
    const flowerCols = [0xd9468f, 0xe89b1e, 0xc93f62, 0x9b6ed4];

    const curb = new THREE.Mesh(cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), curbMat);
    curb.scale.set(w, 0.28, d);
    curb.position.y = 0.14;
    g.add(curb);

    const turf = new THREE.Mesh(cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), grassMat);
    turf.scale.set(w - 0.24, 0.16, d - 0.24);
    turf.position.y = 0.26;
    g.add(turf);

    // Low neatly trimmed boxwood border hedge strips
    const hedge = new THREE.Mesh(cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1)), hedgeMat);
    hedge.scale.set(w - 0.45, 0.42, 0.48);
    hedge.position.set(0, 0.52, -d * 0.34);
    g.add(hedge);

    // Flowering accent tufts along the manicured bed
    const fMat = cachedMat('isb_flower_' + (Math.abs(seed) % 4), () => new THREE.MeshLambertMaterial({
      color: flowerCols[Math.abs(seed) % flowerCols.length]
    }));
    const tuftGeo = cachedGeo('isb_flower_tuft', () => new THREE.DodecahedronGeometry(0.22, 0));
    const count = Math.max(3, Math.round(w * 0.9));
    for (let i = 0; i < count; i++) {
      const fx = -w * 0.36 + (count > 1 ? (i / (count - 1)) * w * 0.72 : 0);
      const tuft = new THREE.Mesh(tuftGeo, fMat);
      tuft.position.set(fx, 0.48, -d * 0.34 - 0.08);
      tuft.scale.set(1.1, 0.72, 0.9);
      g.add(tuft);
    }
  }

  // ---------- Main prop builder ----------

  function buildProp(THREE, kind, ctx) {
    THREE = getTHREE(THREE, ctx);
    const seed = (ctx && (ctx.seed !== undefined ? ctx.seed : ctx.ws)) || 0;
    const g = new THREE.Group();
    g.userData.kind = kind;

    const unitBox = cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1));

    if (kind === 'pine') {
      addMargallaPine(THREE, g, seed, 0, 0, 0.95 + seeded(seed, 10) * 0.14);
      // Small grass & limestone edge berm
      const berm = new THREE.Mesh(unitBox, cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({ map: getGrassTex(THREE) })));
      berm.scale.set(2.2, 0.18, 2.2);
      berm.position.y = 0.09;
      g.add(berm);
    } else if (kind === 'neem') {
      if (Math.abs(seed) % 2 === 0) {
        addEucalyptus(THREE, g, seed, 0, 0, 1.0);
      } else {
        addBroadleafTree(THREE, g, seed, 'neem', 0, 0, 1.0);
      }
      addManicuredPlanter(THREE, g, 2.8, 2.2, seed);
    } else if (kind === 'jacaranda') {
      addBroadleafTree(THREE, g, seed, 'jacaranda', 0, 0, 0.96);
      addManicuredPlanter(THREE, g, 3.0, 2.2, seed + 2);
    } else if (kind === 'officeBlock') {
      // Realistic Pakistani modernist scale: 3-4 floors * 3.2m = 9.6-12.8m
      const floors = 3 + (Math.abs(seed) % 2);
      const h = floors * 3.2;
      const w = 6.4 + seeded(seed, 3) * 1.2;
      const d = 4.8;
      const tex = makeFacadeTex(THREE, '#e6ecf2', '#2d5c82', 5, floors, '#c3cfd9');
      const marbleMat = cachedMat('isb_marble_mat', () => new THREE.MeshStandardMaterial({
        map: getMarbleTex(THREE),
        roughness: 0.42,
        metalness: 0.08
      }));
      const bodyMat = cachedMat('isb_off_body_' + floors, () => new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.36,
        metalness: 0.24
      }));
      const glassDarkMat = cachedMat('isb_lobby_glass', () => new THREE.MeshStandardMaterial({
        color: 0x1b3a54,
        roughness: 0.16,
        metalness: 0.6
      }));
      const steelMat = cachedMat('isb_off_steel', () => new THREE.MeshLambertMaterial({ color: 0x264866 }));
      const plinthMat = cachedMat('isb_granite_plinth', () => new THREE.MeshLambertMaterial({ color: 0x6f7b87 }));

      // Grounded granite plinth & low manicured setback lawn strip
      const plinth = new THREE.Mesh(unitBox, plinthMat);
      plinth.scale.set(w + 0.8, 0.6, d + 0.8);
      plinth.position.y = 0.3;
      g.add(plinth);

      // Recessed ground-floor double-height lobby (~3.6m tall, door ~2.1m)
      const lobby = new THREE.Mesh(unitBox, glassDarkMat);
      lobby.scale.set(w - 0.6, 3.4, d - 0.5);
      lobby.position.set(0, 2.3, 0.15);
      g.add(lobby);

      // Ground-floor warm interior glow strip
      const lobbyGlow = tagNight(new THREE.Mesh(
        unitBox,
        cachedMat('isb_warm_glow', () => new THREE.MeshBasicMaterial({ color: 0xffeeb5 }))
      ));
      lobbyGlow.scale.set(w - 1.2, 1.5, 0.12);
      lobbyGlow.position.set(0, 1.9, -d * 0.5 + 0.26);
      g.add(lobbyGlow);

      // Lobby marble columns + cantilevered modernist entrance canopy
      for (let i = -2; i <= 2; i++) {
        const col = new THREE.Mesh(unitBox, marbleMat);
        col.scale.set(0.32, 3.4, 0.32);
        col.position.set(i * (w * 0.22), 2.3, -d * 0.46);
        g.add(col);
      }
      const canopy = new THREE.Mesh(unitBox, marbleMat);
      canopy.scale.set(w + 0.4, 0.28, 1.15);
      canopy.position.set(0, 3.92, -d * 0.52);
      g.add(canopy);

      // Upper modernist marble & curtain-glass setback volume
      const upperH = h - 3.4;
      const body = new THREE.Mesh(unitBox, bodyMat);
      body.scale.set(w - 0.35, upperH, d - 0.25);
      body.position.set(0, 4.0 + upperH * 0.5, 0.12);
      g.add(body);

      // Vertical sun-shading brise-soleil fins on front (-Z)
      for (let fx = -w * 0.42; fx <= w * 0.421; fx += w * 0.21) {
        const fin = new THREE.Mesh(unitBox, marbleMat);
        fin.scale.set(0.18, upperH, 0.36);
        fin.position.set(fx, 4.0 + upperH * 0.5, -d * 0.46);
        g.add(fin);
      }

      // Crisp parapet cornice & recessed rooftop mechanical/water tank penthouse
      const parapet = new THREE.Mesh(unitBox, steelMat);
      parapet.scale.set(w + 0.15, 0.52, d + 0.15);
      parapet.position.set(0, 4.0 + upperH + 0.26, 0.12);
      g.add(parapet);

      const penthouse = new THREE.Mesh(unitBox, plinthMat);
      penthouse.scale.set(2.4, 1.35, 2.0);
      penthouse.position.set(0.6, 4.0 + upperH + 1.18, 0.3);
      g.add(penthouse);

      // Subtle glowing upper floor window band for dusk/night
      const winGlow = tagNight(new THREE.Mesh(
        unitBox,
        cachedMat('isb_warm_glow', () => new THREE.MeshBasicMaterial({ color: 0xffeeb5 }))
      ));
      winGlow.scale.set(w - 1.2, 0.42, 0.12);
      winGlow.position.set(0, 4.0 + upperH * 0.56, -d * 0.48);
      g.add(winGlow);
    } else if (kind === 'marketArcade') {
      // Crisp F-6/F-7 Markaz arcade (2 stories: 3.4m arcade + 3.2m upper = 6.6m)
      const w = 7.6, d = 4.4;
      const marbleMat = cachedMat('isb_cream_marble', () => new THREE.MeshLambertMaterial({ color: 0xf0e9da }));
      const facadeTex = makeFacadeTex(THREE, '#efe7d6', '#335269', 4, 1, '#d8cbb5');
      const upperMat = cachedMat('isb_mkt_upper', () => new THREE.MeshLambertMaterial({ map: facadeTex }));
      const plinthMat = cachedMat('isb_granite_plinth', () => new THREE.MeshLambertMaterial({ color: 0x6f7b87 }));
      const awningMat = cachedMat('isb_mkt_awn_' + (Math.abs(seed) % 2), () => new THREE.MeshLambertMaterial({
        color: seed % 2 === 0 ? 0x1b6d4e : 0x265e9c
      }));

      // Grounded tiled plinth
      const plinth = new THREE.Mesh(unitBox, plinthMat);
      plinth.scale.set(w + 0.5, 0.34, d + 0.8);
      plinth.position.y = 0.17;
      g.add(plinth);

      // Upper floor
      const upper = new THREE.Mesh(unitBox, upperMat);
      upper.scale.set(w, 3.0, d);
      upper.position.y = 5.1;
      g.add(upper);

      // Recessed ground-floor shopfront shadow box & glass doors (2.1m door scale)
      const back = new THREE.Mesh(unitBox, cachedMat('isb_shop_back', () => new THREE.MeshLambertMaterial({ color: 0x2c3944 })));
      back.scale.set(w - 0.3, 3.3, d - 1.4);
      back.position.set(0, 1.98, 0.55);
      g.add(back);

      for (let i = -2; i <= 2; i++) {
        const col = new THREE.Mesh(unitBox, cachedMat('isb_col_cream', () => new THREE.MeshLambertMaterial({ color: 0xe4dac6 })));
        col.scale.set(0.38, 3.3, 0.38);
        col.position.set(i * 1.65, 1.98, -d * 0.42);
        g.add(col);
      }
      const awning = new THREE.Mesh(unitBox, awningMat);
      awning.scale.set(w + 0.25, 0.22, 1.45);
      awning.position.set(0, 3.32, -d * 0.55);
      awning.rotation.x = 0.22;
      g.add(awning);

      const cornice = new THREE.Mesh(unitBox, marbleMat);
      cornice.scale.set(w + 0.36, 0.36, d + 0.36);
      cornice.position.y = 6.72;
      g.add(cornice);

      const shopLight = tagNight(new THREE.Mesh(
        unitBox,
        cachedMat('isb_shop_glow', () => new THREE.MeshBasicMaterial({ color: 0xffe096 }))
      ));
      shopLight.scale.set(w - 1.0, 0.34, 0.14);
      shopLight.position.set(0, 2.85, -d * 0.32);
      g.add(shopLight);
    } else if (kind === 'billboard') {
      const steel = cachedMat('isb_steel_dk', () => new THREE.MeshLambertMaterial({ color: 0x4b5563 }));
      for (const sx of [-1.85, 1.85]) {
        const post = new THREE.Mesh(unitBox, steel);
        post.scale.set(0.24, 4.4, 0.24);
        post.position.set(sx, 2.2, 0);
        g.add(post);
      }
      const basePad = new THREE.Mesh(unitBox, cachedMat('isb_granite_plinth', () => new THREE.MeshLambertMaterial({ color: 0x6f7b87 })));
      basePad.scale.set(4.5, 0.22, 0.85);
      basePad.position.y = 0.11;
      g.add(basePad);

      const backing = new THREE.Mesh(unitBox, steel);
      backing.scale.set(6.8, 3.2, 0.24);
      backing.position.set(0, 5.4, 0);
      g.add(backing);
      const copy = BILLBOARD_COPY[Math.abs(seed) % BILLBOARD_COPY.length];
      const tex = makeBillboardTex(THREE, copy[0], copy[1], copy[2]);
      const face = new THREE.Mesh(
        cachedGeo('isb_bb_face', () => new THREE.PlaneGeometry(6.5, 2.95)),
        cachedMat('isb_bb_mat_' + (Math.abs(seed) % BILLBOARD_COPY.length), () => new THREE.MeshBasicMaterial({ map: tex }))
      );
      face.position.set(0, 5.4, -0.14);
      face.rotation.y = Math.PI;
      g.add(face);
    } else if (kind === 'sign') {
      const isWarn = (ctx && ctx.zone && ctx.zone.id === 'margalla' || (ctx && ctx.zoneId === 'margalla')) && (Math.abs(seed) % 3 === 0);
      const poleMat = cachedMat('isb_pole_lt', () => new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
      if (isWarn) {
        const pole = new THREE.Mesh(cachedGeo('isb_sign_pole', () => new THREE.CylinderGeometry(0.06, 0.08, 3.3, 6)), poleMat);
        pole.position.y = 1.65;
        g.add(pole);
        const wTex = makeWarningTex(THREE, 'CURVE');
        const plate = new THREE.Mesh(
          unitBox,
          cachedMat('isb_warn_mat', () => new THREE.MeshBasicMaterial({ map: wTex, color: 0xffffff }))
        );
        plate.scale.set(1.45, 1.45, 0.08);
        plate.position.set(0, 3.2, -0.05);
        plate.rotation.y = Math.PI;
        g.add(plate);
      } else {
        for (const sx of [-1.05, 1.05]) {
          const pole = new THREE.Mesh(cachedGeo('isb_sign_pole2', () => new THREE.CylinderGeometry(0.06, 0.08, 3.8, 6)), poleMat);
          pole.position.set(sx, 1.9, 0);
          g.add(pole);
        }
        const pair = SIGN_COPY[Math.abs(seed) % SIGN_COPY.length];
        const tex = makeSignTex(THREE, pair[0], pair[1], '#0e4c8a', '#f8fafc', '#22c55e');
        const board = new THREE.Mesh(unitBox, poleMat);
        board.scale.set(3.4, 1.55, 0.14);
        board.position.set(0, 3.65, 0);
        g.add(board);
        const face = new THREE.Mesh(
          cachedGeo('isb_sign_face', () => new THREE.PlaneGeometry(3.26, 1.44)),
          cachedMat('isb_sign_mat_' + (Math.abs(seed) % SIGN_COPY.length), () => new THREE.MeshBasicMaterial({ map: tex }))
        );
        face.position.set(0, 3.65, -0.08);
        face.rotation.y = Math.PI;
        g.add(face);
      }
    } else if (kind === 'barrier') {
      const len = 4.6;
      const base = new THREE.Mesh(unitBox, cachedMat('isb_bar_base', () => new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })));
      base.scale.set(len, 0.42, 0.48);
      base.position.y = 0.21;
      g.add(base);
      const railMat = cachedMat('isb_bar_rail_' + (Math.abs(seed) % 2), () => new THREE.MeshLambertMaterial({
        color: seed % 2 === 0 ? 0x0e7490 : 0x15803d
      }));
      const top = new THREE.Mesh(unitBox, railMat);
      top.scale.set(len, 0.16, 0.18);
      top.position.y = 0.92;
      g.add(top);
      const mid = new THREE.Mesh(unitBox, cachedMat('isb_bar_mid', () => new THREE.MeshLambertMaterial({ color: 0xf8fafc })));
      mid.scale.set(len, 0.10, 0.14);
      mid.position.y = 0.64;
      g.add(mid);
      for (const px of [-1.8, 0, 1.8]) {
        const post = new THREE.Mesh(unitBox, railMat);
        post.scale.set(0.14, 0.95, 0.14);
        post.position.set(px, 0.48, 0);
        g.add(post);
      }
    } else if (kind === 'kite') {
      const pole = new THREE.Mesh(
        cachedGeo('isb_kite_pole', () => new THREE.CylinderGeometry(0.02, 0.02, 7.2, 4)),
        cachedMat('isb_kite_str', () => new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 }))
      );
      pole.position.y = 3.6;
      g.add(pole);
      const kColors = [0xe11d48, 0xf59e0b, 0x0ea5e9, 0x22c55e, 0xa855f7];
      const ci = Math.abs(seed) % kColors.length;
      const diamond = new THREE.Mesh(
        cachedGeo('isb_kite_dmd', () => new THREE.PlaneGeometry(1.35, 1.35)),
        cachedMat('isb_kite_c_' + ci, () => new THREE.MeshBasicMaterial({ color: kColors[ci], side: THREE.DoubleSide }))
      );
      diamond.position.set(0.35, 7.45 + (seeded(seed, 5) - 0.5) * 1.4, 0);
      diamond.rotation.z = Math.PI / 4;
      diamond.rotation.y = 0.35;
      g.add(diamond);
      const tail = new THREE.Mesh(
        cachedGeo('isb_kite_tail', () => new THREE.ConeGeometry(0.18, 0.75, 3)),
        cachedMat('isb_kite_tail_m', () => new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide }))
      );
      tail.position.set(0.35, diamond.position.y - 1.15, 0);
      g.add(tail);
    } else if (kind === 'busStop') {
      const frame = cachedMat('isb_bus_frame', () => new THREE.MeshLambertMaterial({ color: 0x1e3a5f }));
      const glass = cachedMat('isb_bus_glass', () => new THREE.MeshBasicMaterial({ color: 0x87ceeb, transparent: true, opacity: 0.42, side: THREE.DoubleSide }));
      const pad = new THREE.Mesh(unitBox, cachedMat('isb_granite_plinth', () => new THREE.MeshLambertMaterial({ color: 0x6f7b87 })));
      pad.scale.set(5.2, 0.16, 2.6);
      pad.position.y = 0.08;
      g.add(pad);

      const back = new THREE.Mesh(unitBox, glass);
      back.scale.set(4.4, 2.3, 0.10);
      back.position.set(0, 1.35, 0.8);
      g.add(back);
      const roof = new THREE.Mesh(unitBox, frame);
      roof.scale.set(4.9, 0.2, 2.15);
      roof.position.set(0, 2.68, 0);
      g.add(roof);
      const accent = new THREE.Mesh(unitBox, cachedMat('isb_green_acc', () => new THREE.MeshBasicMaterial({ color: 0x22c55e })));
      accent.scale.set(4.9, 0.12, 0.2);
      accent.position.set(0, 2.80, -0.98);
      g.add(accent);
      const ceilLight = tagNight(new THREE.Mesh(unitBox, cachedMat('isb_warm_glow', () => new THREE.MeshBasicMaterial({ color: 0xffeeb5 }))));
      ceilLight.scale.set(3.2, 0.08, 0.28);
      ceilLight.position.set(0, 2.54, 0.0);
      g.add(ceilLight);
      for (const sx of [-2.05, 2.05]) {
        const post = new THREE.Mesh(unitBox, frame);
        post.scale.set(0.14, 2.6, 0.14);
        post.position.set(sx, 1.38, 0.78);
        g.add(post);
      }
      const bench = new THREE.Mesh(unitBox, cachedMat('isb_bench', () => new THREE.MeshLambertMaterial({ color: 0x9ca3af })));
      bench.scale.set(3.2, 0.12, 0.52);
      bench.position.set(0, 0.56, 0.25);
      g.add(bench);
    } else if (kind === 'flag') {
      const pole = new THREE.Mesh(
        cachedGeo('isb_flag_pole', () => new THREE.CylinderGeometry(0.06, 0.09, 6.8, 6)),
        cachedMat('isb_flag_pole_m', () => new THREE.MeshLambertMaterial({ color: 0xdbe4ee }))
      );
      pole.position.y = 3.4;
      g.add(pole);
      const base = new THREE.Mesh(unitBox, cachedMat('isb_planter_curb', () => new THREE.MeshLambertMaterial({ color: 0xe6e0d4 })));
      base.scale.set(0.58, 0.3, 0.58);
      base.position.y = 0.15;
      g.add(base);
      const finial = new THREE.Mesh(
        cachedGeo('isb_finial', () => new THREE.SphereGeometry(0.13, 6, 6)),
        cachedMat('isb_gold_m', () => new THREE.MeshBasicMaterial({ color: 0xe6c15a }))
      );
      finial.position.y = 6.9;
      g.add(finial);
      const tex = makeFlagTex(THREE);
      const cloth = new THREE.Mesh(
        cachedGeo('isb_flag_cloth', () => new THREE.PlaneGeometry(2.3, 1.4)),
        cachedMat('isb_flag_mat', () => new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }))
      );
      cloth.position.set(1.18, 6.0, 0);
      g.add(cloth);
    } else if (kind === 'retainingWall') {
      const w = 6.2;
      const limeMat = cachedMat('isb_lime_mat', () => new THREE.MeshLambertMaterial({ map: getLimestoneTex(THREE) }));
      const capMat = cachedMat('isb_wall_cap', () => new THREE.MeshLambertMaterial({ color: 0xcbc2b5 }));
      const grassMat = cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({ map: getGrassTex(THREE) }));
      const hedgeMat = cachedMat('isb_hedge_mat', () => new THREE.MeshLambertMaterial({ color: 0x245e30 }));

      const lower = new THREE.Mesh(unitBox, limeMat);
      lower.scale.set(w, 1.45, 1.45);
      lower.position.y = 0.725;
      g.add(lower);
      const upper = new THREE.Mesh(unitBox, limeMat);
      upper.scale.set(w, 1.15, 1.05);
      upper.position.set(0, 2.02, 0.28);
      g.add(upper);
      const coping = new THREE.Mesh(unitBox, capMat);
      coping.scale.set(w + 0.16, 0.18, 1.22);
      coping.position.set(0, 2.66, 0.28);
      g.add(coping);
      // Manicured green grass berm + trimmed hedge along top
      const berm = new THREE.Mesh(unitBox, grassMat);
      berm.scale.set(w, 0.2, 1.0);
      berm.position.set(0, 2.82, 0.34);
      g.add(berm);
      const hedge = new THREE.Mesh(unitBox, hedgeMat);
      hedge.scale.set(w - 0.35, 0.52, 0.76);
      hedge.position.set(0, 3.16, 0.36);
      g.add(hedge);
    } else if (kind === 'parkLamp') {
      const poleMat = cachedMat('isb_park_pole', () => new THREE.MeshLambertMaterial({ color: 0x244234 }));
      const post = new THREE.Mesh(cachedGeo('isb_park_post', () => new THREE.CylinderGeometry(0.08, 0.13, 4.2, 7)), poleMat);
      post.position.y = 2.1;
      g.add(post);
      const cap = new THREE.Mesh(cachedGeo('isb_park_cap', () => new THREE.ConeGeometry(0.42, 0.3, 6)), poleMat);
      cap.position.y = 4.42;
      g.add(cap);
      const globe = tagNight(new THREE.Mesh(
        cachedGeo('isb_park_globe', () => new THREE.SphereGeometry(0.24, 8, 8)),
        cachedMat('isb_park_glow', () => new THREE.MeshBasicMaterial({ color: 0xfff3c4 }))
      ));
      globe.position.y = 4.18;
      g.add(globe);
    } else if (kind === 'parkedCar') {
      const palette = [0xf1f5f9, 0xd1d5db, 0x1e40af, 0x0f766e, 0x991b1b, 0x334155];
      const pi = Math.abs(seed) % palette.length;
      const bodyMat = cachedMat('isb_car_body_' + pi, () => new THREE.MeshStandardMaterial({ color: palette[pi], roughness: 0.42, metalness: 0.25 }));
      const glassMat = cachedMat('isb_car_glass', () => new THREE.MeshBasicMaterial({ color: 0x1e293b }));
      const wheelMat = cachedMat('isb_car_wheel', () => new THREE.MeshLambertMaterial({ color: 0x111827 }));
      const body = new THREE.Mesh(unitBox, bodyMat);
      body.scale.set(1.70, 0.62, 4.05);
      body.position.y = 0.56;
      g.add(body);
      const cabin = new THREE.Mesh(unitBox, bodyMat);
      cabin.scale.set(1.50, 0.52, 2.02);
      cabin.position.set(0, 1.08, 0.08);
      g.add(cabin);
      const windshield = new THREE.Mesh(unitBox, glassMat);
      windshield.scale.set(1.42, 0.38, 2.10);
      windshield.position.set(0, 1.06, 0.08);
      g.add(windshield);
      const wGeo = cachedGeo('isb_car_whl', () => new THREE.CylinderGeometry(0.31, 0.31, 0.22, 8));
      for (const [wx, wz] of [[-0.80, 1.26], [0.80, 1.26], [-0.80, -1.26], [0.80, -1.26]]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.31, wz);
        g.add(w);
      }
      const tailMat = cachedMat('isb_car_tail', () => new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      for (const tx of [-0.56, 0.56]) {
        const tl = tagNight(new THREE.Mesh(unitBox, tailMat));
        tl.scale.set(0.28, 0.14, 0.08);
        tl.position.set(tx, 0.66, -2.04);
        g.add(tl);
      }
    } else if (kind === 'overheadBanner') {
      const poleMat = cachedMat('isb_steel_md', () => new THREE.MeshLambertMaterial({ color: 0x64748b }));
      const poleH = 6.4;
      const post = new THREE.Mesh(cachedGeo('isb_ob_post', () => new THREE.CylinderGeometry(0.09, 0.12, poleH, 6)), poleMat);
      post.position.set(0, poleH * 0.5, 0);
      g.add(post);
      const sideDir = (ctx && (ctx.side === 1 || ctx.side === 'right')) ? -1 : 1;
      const arm = new THREE.Mesh(unitBox, poleMat);
      arm.scale.set(6.4, 0.15, 0.15);
      arm.position.set(sideDir * 3.1, poleH - 0.18, 0);
      g.add(arm);
      const bi = Math.abs(seed) % BANNER_COPY.length;
      const pick = BANNER_COPY[bi];
      const tex = makeBannerTex(THREE, pick[0], pick[1], pick[2], pick[3]);
      const banner = tagNight(new THREE.Mesh(
        cachedGeo('isb_ob_plane', () => new THREE.PlaneGeometry(5.6, 1.32)),
        cachedMat('isb_ob_mat_' + bi, () => new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }))
      ));
      banner.position.set(sideDir * 3.15, poleH - 1.0, -0.05);
      banner.rotation.y = Math.PI;
      g.add(banner);
    } else if (kind === 'foliageCluster') {
      // Manicured green grass median/berm with trimmed hedge, flowering planter & layered eucalyptus/pine
      addManicuredPlanter(THREE, g, 4.6, 2.4, seed);
      if (Math.abs(seed) % 2 === 0) {
        addMargallaPine(THREE, g, seed + 5, 0.2, 0.35, 0.88);
      } else {
        addEucalyptus(THREE, g, seed + 9, -0.1, 0.3, 0.86);
      }
      // Flanking trimmed boxwood dome shrubs
      const shrubMat = cachedMat('isb_hedge_mat', () => new THREE.MeshLambertMaterial({ color: 0x245e30 }));
      const shGeo = cachedGeo('isb_shrub_dome', () => new THREE.DodecahedronGeometry(0.65, 0));
      for (const sx of [-1.55, 1.45]) {
        const sh = new THREE.Mesh(shGeo, shrubMat);
        sh.position.set(sx, 0.56, 0.22);
        sh.scale.set(1.05, 0.72, 0.92);
        g.add(sh);
      }
    } else if (kind === 'utilityPole') {
      const poleMat = cachedMat('isb_util_m', () => new THREE.MeshLambertMaterial({ color: 0x6b7280 }));
      const post = new THREE.Mesh(cachedGeo('isb_util_post', () => new THREE.CylinderGeometry(0.09, 0.14, 7.6, 6)), poleMat);
      post.position.y = 3.8;
      g.add(post);
      const cross = new THREE.Mesh(unitBox, poleMat);
      cross.scale.set(2.6, 0.12, 0.12);
      cross.position.set(0, 7.1, 0);
      g.add(cross);
      const xf = new THREE.Mesh(unitBox, cachedMat('isb_util_xf', () => new THREE.MeshLambertMaterial({ color: 0x374151 })));
      xf.scale.set(0.65, 0.9, 0.55);
      xf.position.set(0.38, 5.2, 0);
      g.add(xf);
    } else if (kind === 'chaiCart') {
      const base = new THREE.Mesh(unitBox, cachedMat('isb_chai_b', () => new THREE.MeshLambertMaterial({ color: 0x1e4e3a })));
      base.scale.set(2.5, 1.05, 1.25);
      base.position.y = 0.74;
      g.add(base);
      const wheelMat = cachedMat('isb_car_wheel', () => new THREE.MeshLambertMaterial({ color: 0x111827 }));
      const wGeo = cachedGeo('isb_cart_whl', () => new THREE.CylinderGeometry(0.34, 0.34, 0.14, 8));
      for (const wx of [-0.95, 0.95]) {
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.34, -0.66);
        g.add(w);
      }
      const canopy = new THREE.Mesh(unitBox, cachedMat('isb_chai_top', () => new THREE.MeshLambertMaterial({ color: 0xd98a12 })));
      canopy.scale.set(2.8, 0.14, 1.6);
      canopy.position.y = 2.42;
      g.add(canopy);
      const pGeo = cachedGeo('isb_chai_post', () => new THREE.CylinderGeometry(0.04, 0.04, 1.2, 5));
      const pMat = cachedMat('isb_bench', () => new THREE.MeshLambertMaterial({ color: 0x9ca3af }));
      for (const px of [-1.15, 1.15]) {
        const p = new THREE.Mesh(pGeo, pMat);
        p.position.set(px, 1.82, -0.55);
        g.add(p);
      }
      const bulb = tagNight(new THREE.Mesh(
        cachedGeo('isb_bulb_sm', () => new THREE.SphereGeometry(0.13, 6, 6)),
        cachedMat('isb_bulb_warm', () => new THREE.MeshBasicMaterial({ color: 0xffe082 }))
      ));
      bulb.position.set(0, 2.26, -0.55);
      g.add(bulb);
    } else if (kind === 'waterTank') {
      const standMat = cachedMat('isb_tank_stand', () => new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
      for (const [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) {
        const leg = new THREE.Mesh(unitBox, standMat);
        leg.scale.set(0.18, 2.8, 0.18);
        leg.position.set(lx, 1.4, lz);
        g.add(leg);
      }
      const plat = new THREE.Mesh(unitBox, standMat);
      plat.scale.set(2.2, 0.22, 2.2);
      plat.position.y = 2.85;
      g.add(plat);
      const tank = new THREE.Mesh(
        cachedGeo('isb_tank_cyl', () => new THREE.CylinderGeometry(0.95, 0.95, 1.75, 10)),
        cachedMat('isb_tank_blue', () => new THREE.MeshLambertMaterial({ color: 0x2b6cb0 }))
      );
      tank.position.y = 3.82;
      g.add(tank);
    } else if (kind === 'paintedKerb') {
      const wMat = cachedMat('isb_kerb_w', () => new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
      const gMat = cachedMat('isb_kerb_g', () => new THREE.MeshLambertMaterial({ color: 0x15803d }));
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(unitBox, i % 2 === 0 ? wMat : gMat);
        seg.scale.set(0.42, 0.22, 0.95);
        seg.position.set(0, 0.11, (i - 2.5) * 0.98);
        g.add(seg);
      }
      // Narrow manicured grass backing strip beside painted kerb
      const strip = new THREE.Mesh(unitBox, cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({ map: getGrassTex(THREE) })));
      strip.scale.set(0.95, 0.16, 5.9);
      strip.position.set(0.68, 0.08, 0);
      g.add(strip);
    } else {
      addMargallaPine(THREE, g, seed, 0, 0, 0.95);
    }

    return g;
  }

  function buildLamp(THREE, style, ctx) {
    THREE = getTHREE(THREE, ctx);
    const g = new THREE.Group();
    const s = style || 'twin';
    const poleMat = cachedMat('isb_lamp_p_' + s, () => new THREE.MeshLambertMaterial({
      color: s === 'park' ? 0x244234 : s === 'ceremonial' ? 0xdbe4ee : 0x566575
    }));
    const bulbMat = cachedMat('isb_lamp_b_' + s, () => new THREE.MeshBasicMaterial({
      color: s === 'park' ? 0xffe8a3 : 0xf2f8ff
    }));
    const unitBox = cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1));

    if (s === 'park') {
      const post = new THREE.Mesh(cachedGeo('isb_lp_park', () => new THREE.CylinderGeometry(0.08, 0.14, 4.6, 7)), poleMat);
      post.position.y = 2.3;
      g.add(post);
      const globe = new THREE.Mesh(cachedGeo('isb_lp_globe', () => new THREE.SphereGeometry(0.26, 8, 8)), bulbMat);
      globe.position.y = 4.7;
      g.add(globe);
      const cap = new THREE.Mesh(cachedGeo('isb_lp_cap', () => new THREE.ConeGeometry(0.42, 0.28, 7)), poleMat);
      cap.position.y = 4.92;
      g.add(cap);
    } else {
      const height = s === 'ceremonial' ? 8.2 : 7.4;
      const post = new THREE.Mesh(cachedGeo('isb_lp_post_' + height, () => new THREE.CylinderGeometry(0.09, 0.16, height, 7)), poleMat);
      post.position.y = height * 0.5;
      g.add(post);
      const base = new THREE.Mesh(cachedGeo('isb_lp_base', () => new THREE.CylinderGeometry(0.24, 0.30, 0.6, 7)), poleMat);
      base.position.y = 0.3;
      g.add(base);
      const armSpan = s === 'ceremonial' ? 2.2 : 1.85;
      for (const dir of [-1, 1]) {
        const arm = new THREE.Mesh(unitBox, poleMat);
        arm.scale.set(armSpan, 0.11, 0.11);
        arm.position.set(dir * (armSpan * 0.5), height - 0.15, 0);
        arm.rotation.z = dir * 0.14;
        g.add(arm);
        const head = new THREE.Mesh(unitBox, bulbMat);
        head.scale.set(0.68, 0.12, 0.32);
        head.position.set(dir * armSpan, height + 0.02, 0);
        g.add(head);
      }
      if (s === 'ceremonial') {
        const collar = new THREE.Mesh(
          cachedGeo('isb_lp_collar', () => new THREE.CylinderGeometry(0.18, 0.18, 0.35, 7)),
          cachedMat('isb_lp_grn', () => new THREE.MeshBasicMaterial({ color: 0x15803d }))
        );
        collar.position.y = height * 0.52;
        g.add(collar);
      }
    }
    return g;
  }

  function buildLandmark(THREE, id, ctx) {
    THREE = getTHREE(THREE, ctx);
    const g = new THREE.Group();
    g.userData.landmarkId = id;
    const unitBox = cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1));

    if (id === 'faisal') {
      const marble = cachedMat('isb_faisal_marble', () => new THREE.MeshStandardMaterial({
        map: getMarbleTex(THREE),
        color: 0xffffff,
        roughness: 0.36,
        metalness: 0.06
      }));
      const terraceMat = cachedMat('isb_faisal_ter', () => new THREE.MeshLambertMaterial({ color: 0xd8dfe6 }));
      const grassMat = cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({ map: getGrassTex(THREE) }));
      const poolMat = cachedMat('isb_faisal_pool', () => new THREE.MeshStandardMaterial({
        color: 0x3b96be,
        roughness: 0.14,
        metalness: 0.48
      }));
      const gold = cachedMat('isb_gold_m', () => new THREE.MeshBasicMaterial({ color: 0xe6c15a }));

      // Ceremonial manicured lawn apron flanking the raised courtyard
      const lawn = new THREE.Mesh(unitBox, grassMat);
      lawn.scale.set(44, 0.4, 38);
      lawn.position.y = 0.2;
      g.add(lawn);

      // Raised courtyard platform & stepped front stairs
      const terrace = new THREE.Mesh(unitBox, terraceMat);
      terrace.scale.set(36, 1.4, 30);
      terrace.position.y = 0.9;
      g.add(terrace);
      const step = new THREE.Mesh(unitBox, terraceMat);
      step.scale.set(16, 0.65, 2.2);
      step.position.set(0, 0.55, -16.0);
      g.add(step);

      // Reflecting pool with low marble coping
      const coping = new THREE.Mesh(unitBox, marble);
      coping.scale.set(13.0, 0.28, 9.0);
      coping.position.set(0, 1.66, -9.5);
      g.add(coping);
      const pool = new THREE.Mesh(unitBox, poolMat);
      pool.scale.set(12.0, 0.12, 8.0);
      pool.position.set(0, 1.78, -9.5);
      g.add(pool);

      // Unmistakable Bedouin-tent sloped triangular sanctuary roof
      const tent = new THREE.Mesh(new THREE.ConeGeometry(13.5, 16.5, 4), marble);
      tent.position.set(0, 9.8, 1.5);
      tent.rotation.y = Math.PI / 4;
      g.add(tent);
      const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.8, 6), gold);
      crest.position.set(0, 19.0, 1.5);
      g.add(crest);

      // Dark glazed sanctuary front recess with subtle warm night prayer-hall glow
      const glass = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color: 0x1e3a5f }));
      glass.scale.set(10.5, 5.2, 0.6);
      glass.position.set(0, 4.2, -5.0);
      g.add(glass);
      const warmHall = tagNight(new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color: 0xffe4a0 })));
      warmHall.scale.set(8.6, 2.2, 0.2);
      warmHall.position.set(0, 3.6, -5.32);
      g.add(warmHall);

      // 4 iconic tall slender needle minarets with upper balcony collars
      const offsets = [[-13.5, -10.5], [13.5, -10.5], [-13.5, 11.5], [13.5, 11.5]];
      for (const [mx, mz] of offsets) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.88, 29.0, 4), marble);
        shaft.position.set(mx, 16.0, mz);
        shaft.rotation.y = Math.PI / 4;
        g.add(shaft);
        const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.72, 0.85, 4), terraceMat);
        bal.position.set(mx, 25.5, mz);
        bal.rotation.y = Math.PI / 4;
        g.add(bal);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 4), gold);
        cap.position.set(mx, 31.5, mz);
        cap.rotation.y = Math.PI / 4;
        g.add(cap);
      }
    } else if (id === 'margalla') {
      const darkGreen = cachedMat('isb_mg_dk', () => new THREE.MeshLambertMaterial({ color: 0x1c4a2e }));
      const midGreen = cachedMat('isb_mg_md', () => new THREE.MeshLambertMaterial({ color: 0x2b6239 }));
      const limestone = cachedMat('isb_lime_mat', () => new THREE.MeshLambertMaterial({ map: getLimestoneTex(THREE) }));

      // Stratified limestone ledges at base
      for (let s = 0; s < 2; s++) {
        const ledge = new THREE.Mesh(unitBox, limestone);
        ledge.scale.set(58 - s * 10, 2.4, 14 - s * 3);
        ledge.position.set(0, 1.2 + s * 2.1, -5.5 + s * 2.2);
        g.add(ledge);
      }
      const peaks = [
        [-22, 13.5, 18, darkGreen],
        [-6, 17.5, 22, midGreen],
        [10, 15.0, 20, darkGreen],
        [25, 11.5, 16, midGreen]
      ];
      for (const [px, ph, pr, mat] of peaks) {
        const ridge = new THREE.Mesh(new THREE.ConeGeometry(pr, ph, 6), mat);
        ridge.position.set(px, 2.0 + ph * 0.45, 0);
        ridge.scale.set(1.25, 1, 0.72);
        g.add(ridge);
      }
      const lookout = new THREE.Mesh(unitBox, new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
      lookout.scale.set(6.5, 0.8, 3.8);
      lookout.position.set(2, 4.6, -9.2);
      g.add(lookout);
    } else if (id === 'monument') {
      const granite = new THREE.MeshStandardMaterial({ color: 0xeae6dc, roughness: 0.45, metalness: 0.08 });
      const terrace = new THREE.Mesh(
        new THREE.CylinderGeometry(11.5, 12.8, 1.5, 10),
        new THREE.MeshLambertMaterial({ color: 0x9ca3af })
      );
      terrace.position.y = 0.75;
      g.add(terrace);
      const star = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.8, 0.45, 5),
        new THREE.MeshBasicMaterial({ color: 0x1e293b })
      );
      star.position.y = 1.65;
      g.add(star);
      const innerRim = new THREE.Mesh(
        new THREE.TorusGeometry(2.2, 0.22, 6, 10),
        new THREE.MeshBasicMaterial({ color: 0xd4af37 })
      );
      innerRim.rotation.x = Math.PI / 2;
      innerRim.position.y = 1.92;
      g.add(innerRim);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const pivot = new THREE.Group();
        pivot.position.y = 1.5;
        pivot.rotation.y = a;
        const petal = new THREE.Mesh(new THREE.BoxGeometry(3.8, 12.5, 0.9), granite);
        petal.position.set(0, 5.8, -5.2);
        petal.rotation.x = 0.42;
        pivot.add(petal);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.6, 4), granite);
        tip.position.set(0, 11.4, -2.1);
        tip.rotation.x = 0.72;
        tip.scale.set(1.0, 1.0, 0.35);
        pivot.add(tip);
        g.add(pivot);
      }
    } else if (id === 'centaurus' || id === 'parliament') {
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x5ea8d6, roughness: 0.22, metalness: 0.45 });
      const concrete = cachedMat('isb_faisal_ter', () => new THREE.MeshLambertMaterial({ color: 0xd8dfe6 }));
      const podium = new THREE.Mesh(unitBox, concrete);
      podium.scale.set(18, 3.2, 10);
      podium.position.y = 1.6;
      g.add(podium);
      for (const [tx, th] of [[-5.2, 22], [0, 27], [5.2, 20]]) {
        const tower = new THREE.Mesh(unitBox, glassMat);
        tower.scale.set(4.2, th, 4.2);
        tower.position.set(tx, 3.2 + th * 0.5, 0);
        g.add(tower);
        const crown = new THREE.Mesh(unitBox, concrete);
        crown.scale.set(4.4, 0.7, 4.4);
        crown.position.set(tx, 3.2 + th + 0.35, 0);
        g.add(crown);
      }
    } else {
      const block = new THREE.Mesh(unitBox, cachedMat('isb_faisal_ter', () => new THREE.MeshLambertMaterial({ color: 0xd8dfe6 })));
      block.scale.set(8, 6, 8);
      block.position.y = 3;
      g.add(block);
    }

    return g;
  }

  function buildBackdrop(THREE, zone, ctx) {
    THREE = getTHREE(THREE, ctx);
    const seed = (ctx && (ctx.seed !== undefined ? ctx.seed : ctx.ws)) || 0;
    const zId = (zone && zone.id) || (ctx && ctx.zoneId) || 'bluearea';
    const side = (ctx && (ctx.side === -1 || ctx.side === 'left')) ? -1 : 1;
    const g = new THREE.Group();
    g.userData.backdropZone = zId;

    const unitBox = cachedGeo('isb_unit_box', () => new THREE.BoxGeometry(1, 1, 1));
    const spanZ = 18;
    const depth = 6.5;

    if (zId === 'margalla' || zId === 'shakarparian') {
      const limeMat = cachedMat('isb_lime_mat', () => new THREE.MeshLambertMaterial({ map: getLimestoneTex(THREE) }));
      const grassMat = cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({ map: getGrassTex(THREE) }));
      const greenA = cachedMat('isb_mg_dk', () => new THREE.MeshLambertMaterial({ color: 0x1c4a2e }));
      const greenB = cachedMat('isb_mg_md', () => new THREE.MeshLambertMaterial({ color: 0x2b6239 }));

      const base = new THREE.Mesh(unitBox, limeMat);
      base.scale.set(depth, 3.0, spanZ);
      base.position.set(0, 1.5, 0);
      g.add(base);

      const terrace = new THREE.Mesh(unitBox, grassMat);
      terrace.scale.set(depth + 0.4, 0.45, spanZ);
      terrace.position.set(0, 3.12, 0);
      g.add(terrace);

      // Layered pine-covered foothills with real whorl-card silhouettes on foreground ridge
      for (let i = 0; i < 3; i++) {
        addMargallaPine(THREE, g, seed + i * 17, -side * 1.4, -6.0 + i * 6.0, 0.95);
      }
      for (let i = 0; i < 4; i++) {
        const h = 9.5 + seeded(seed, i + 2) * 7.0;
        const ridge = new THREE.Mesh(
          cachedGeo('isb_ridge_cone', () => new THREE.ConeGeometry(1, 1, 6)),
          i % 2 === 0 ? greenA : greenB
        );
        ridge.scale.set(4.8 + seeded(seed, i + 6) * 1.4, h, 4.8 + seeded(seed, i + 6) * 1.4);
        ridge.position.set(side * 1.8, 2.8 + h * 0.42, -6.5 + i * 4.3);
        g.add(ridge);
      }
      const lightMat = cachedMat('isb_bd_dot', () => new THREE.MeshBasicMaterial({ color: 0xffe4a0 }));
      for (let i = 0; i < 2; i++) {
        const dot = tagNight(new THREE.Mesh(cachedGeo('isb_dot_s', () => new THREE.SphereGeometry(0.22, 6, 6)), lightMat));
        dot.position.set(-side * (depth * 0.52), 3.6 + i * 0.6, -4 + i * 8);
        g.add(dot);
      }
    } else if (zId === 'supermarket') {
      const tex = makeBackdropTex(THREE, '#efe7d6', '#334e68', 6, 3, '#ffe29a', '#d8cbb5');
      const wallMat = cachedMat('isb_bd_mkt', () => new THREE.MeshLambertMaterial({ map: tex }));
      const block = new THREE.Mesh(unitBox, wallMat);
      block.scale.set(depth, 9.2, spanZ);
      block.position.set(0, 4.6, 0);
      g.add(block);
      const canopyMat = cachedMat('isb_bd_can_' + (Math.abs(seed) % 2), () => new THREE.MeshLambertMaterial({
        color: seed % 2 === 0 ? 0x1f7a55 : 0x5b3fa0
      }));
      const canopy = new THREE.Mesh(unitBox, canopyMat);
      canopy.scale.set(depth + 1.0, 0.55, spanZ);
      canopy.position.set(0, 3.2, 0);
      g.add(canopy);
      const glow = tagNight(new THREE.Mesh(unitBox, cachedMat('isb_shop_glow', () => new THREE.MeshBasicMaterial({ color: 0xffe096 }))));
      glow.scale.set(0.18, 0.5, spanZ - 1.5);
      glow.position.set(-side * (depth * 0.52), 2.85, 0);
      g.add(glow);
    } else if (zId === 'faisalave') {
      const marble = cachedMat('isb_marble_mat', () => new THREE.MeshStandardMaterial({
        map: getMarbleTex(THREE),
        roughness: 0.42,
        metalness: 0.08
      }));
      const grassMat = cachedMat('isb_grass_mat', () => new THREE.MeshLambertMaterial({ map: getGrassTex(THREE) }));
      const hedgeMat = cachedMat('isb_hedge_mat', () => new THREE.MeshLambertMaterial({ color: 0x245e30 }));

      // Ceremonial manicured green grass terrace & low marble parapet
      const plinth = new THREE.Mesh(unitBox, grassMat);
      plinth.scale.set(depth + 0.8, 0.8, spanZ);
      plinth.position.set(0, 0.4, 0);
      g.add(plinth);
      const hedge = new THREE.Mesh(unitBox, hedgeMat);
      hedge.scale.set(0.85, 0.9, spanZ - 0.5);
      hedge.position.set(-side * (depth * 0.44), 1.25, 0);
      g.add(hedge);

      const wing = new THREE.Mesh(unitBox, marble);
      wing.scale.set(depth * 0.82, 9.6, spanZ - 2.0);
      wing.position.set(side * 0.8, 5.2, 0);
      g.add(wing);
      const band = tagNight(new THREE.Mesh(unitBox, cachedMat('isb_fais_band', () => new THREE.MeshBasicMaterial({ color: 0xdff5ff }))));
      band.scale.set(0.2, 0.45, spanZ - 3.0);
      band.position.set(-side * (depth * 0.41 - 0.8), 8.6, 0);
      g.add(band);

      for (let i = -1; i <= 1; i++) {
        addMargallaPine(THREE, g, seed + i * 19, -side * 2.0, i * 5.6, 0.82);
      }
    } else {
      // Blue Area continuous modernist marble & glass skyline wall with setbacks
      const texA = makeBackdropTex(THREE, '#d4dde6', '#2b5f8c', 5, 4, '#fff0b8', '#b0bec5');
      const matA = cachedMat('isb_bd_blue', () => new THREE.MeshStandardMaterial({ map: texA, roughness: 0.45, metalness: 0.25 }));
      const marble = cachedMat('isb_marble_mat', () => new THREE.MeshStandardMaterial({
        map: getMarbleTex(THREE),
        roughness: 0.42,
        metalness: 0.08
      }));
      const h1 = 12 + Math.floor(seeded(seed, 1) * 3) * 2.4;
      const h2 = 10 + Math.floor(seeded(seed, 2) * 3) * 2.2;
      const b1 = new THREE.Mesh(unitBox, matA);
      b1.scale.set(depth, h1, spanZ * 0.52);
      b1.position.set(0, h1 * 0.5, -spanZ * 0.24);
      g.add(b1);
      const cap1 = new THREE.Mesh(unitBox, marble);
      cap1.scale.set(depth + 0.3, 0.6, spanZ * 0.54);
      cap1.position.set(0, h1 + 0.3, -spanZ * 0.24);
      g.add(cap1);

      const b2 = new THREE.Mesh(unitBox, matA);
      b2.scale.set(depth * 0.90, h2, spanZ * 0.50);
      b2.position.set(side * 0.4, h2 * 0.5, spanZ * 0.26);
      g.add(b2);
      const trim = tagNight(new THREE.Mesh(unitBox, cachedMat('isb_warm_glow', () => new THREE.MeshBasicMaterial({ color: 0xffeeb5 }))));
      trim.scale.set(0.18, 0.45, spanZ * 0.8);
      trim.position.set(-side * (depth * 0.51), 6.2, 0);
      g.add(trim);
    }

    return g;
  }

  const potholeProfile = {
    density: 0.15,
    size: 0.85,
    muddy: false
  };

  const dayNight = {
    startPhase: 0.12,
    endPhase: 0.88,
    sunColor: '#fff1d0',
    duskColor: '#ff9d5c',
    nightColor: '#8fb4ff',
    skyNight: ['#071022', '#10213d', '#1e3a5f'],
    fogNight: '#122038'
  };

  root.NFSTracks = root.NFSTracks || {};
  root.NFSTracks.islamabad = {
    id: 'islamabad',
    city: 'Islamabad',
    timeOfDay: 'MORNING',
    weather: 'clear',
    gantryStyle: gantryStyle,
    zones: zones,
    landmarkPlacements: landmarkPlacements,
    potholeProfile: potholeProfile,
    dayNight: dayNight,
    buildLandmark: buildLandmark,
    buildProp: buildProp,
    buildBackdrop: buildBackdrop,
    buildLamp: buildLamp
  };
})(typeof window !== 'undefined' ? window : globalThis);
