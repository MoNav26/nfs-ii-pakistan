/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/islamabad.js
 * Islamabad — Blue Area & Margalla Road stage detail module.
 * Time of day: MORNING | Weather: clear
 * Compatible with Three.js 0.149.0 (UMD/IIFE, zero external dependencies).
 * Every procedural CanvasTexture is marked with `tex._nfsOwned = true`.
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

  function pickFrom(arr, seed, salt) {
    if (!arr || !arr.length) return '';
    return arr[Math.abs(Math.floor((seed || 0) + (salt || 0) * 3)) % arr.length];
  }

  function makeCanvasTex(THREE, w, h, drawFn) {
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas');
    cv.width = Math.min(256, w);
    cv.height = Math.min(256, h);
    const c = cv.getContext('2d');
    if (c) drawFn(c, cv.width, cv.height);
    const tex = new THREE.CanvasTexture(cv); if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex._nfsOwned = true;
    tex.needsUpdate = true;
    return tex;
  }

  function makeFlagTex(THREE) {
    return makeCanvasTex(THREE, 128, 84, (c, w, h) => {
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
      // Five-pointed star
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
    });
  }

  function makeSignTex(THREE, title, subtitle, bg, fg, accent) {
    return makeCanvasTex(THREE, 256, 128, (c, w, h) => {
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
    });
  }

  function makeWarningTex(THREE, label) {
    return makeCanvasTex(THREE, 128, 128, (c, w, h) => {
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
    });
  }

  function makeFacadeTex(THREE, baseColor, winColor, cols, rows, stripeColor) {
    return makeCanvasTex(THREE, 256, 256, (c, w, h) => {
      c.fillStyle = baseColor || '#dde3e8';
      c.fillRect(0, 0, w, h);
      const padX = 12, padY = 14;
      const cellW = (w - padX * 2) / cols;
      const cellH = (h - padY * 2) / rows;
      for (let r = 0; r < rows; r++) {
        if (stripeColor) {
          c.fillStyle = stripeColor;
          c.fillRect(0, padY + r * cellH - 4, w, 5);
        }
        for (let col = 0; col < cols; col++) {
          const x = padX + col * cellW + 4;
          const y = padY + r * cellH + 5;
          const ww = Math.max(4, cellW - 8);
          const wh = Math.max(4, cellH - 12);
          c.fillStyle = winColor || '#3c6e96';
          c.fillRect(x, y, ww, wh);
          c.fillStyle = 'rgba(255,255,255,0.22)';
          c.fillRect(x, y, ww * 0.45, wh * 0.32);
        }
      }
    });
  }

  function makeBillboardTex(THREE, headline, sub, accent) {
    return makeCanvasTex(THREE, 256, 128, (c, w, h) => {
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
    });
  }

  function makeBannerTex(THREE, text, sub, bg, accent) {
    return makeCanvasTex(THREE, 256, 64, (c, w, h) => {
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
    });
  }

  function makeBackdropTex(THREE, baseColor, winColor, cols, rows, litColor, stripeColor) {
    return makeCanvasTex(THREE, 256, 128, (c, w, h) => {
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
    });
  }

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

  function buildProp(THREE, kind, ctx) {
    THREE = getTHREE(THREE, ctx);
    const seed = (ctx && (ctx.seed !== undefined ? ctx.seed : ctx.ws)) || 0;
    const g = new THREE.Group();
    g.userData.kind = kind;

    if (kind === 'pine') {
      const h = 4.2 + seeded(seed, 1) * 1.4;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.28, h, 7),
        new THREE.MeshLambertMaterial({ color: 0x4b3828 })
      );
      trunk.position.y = h * 0.5;
      g.add(trunk);
      const greens = [0x1c4a2e, 0x225a36, 0x2a6940];
      for (let i = 0; i < 4; i++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(2.25 - i * 0.42, 2.7 - i * 0.22, 7),
          new THREE.MeshLambertMaterial({ color: greens[i % greens.length] })
        );
        cone.position.set((seeded(seed, i + 4) - 0.5) * 0.14, h * 0.72 + i * 1.38, (seeded(seed, i + 9) - 0.5) * 0.14);
        g.add(cone);
      }
    } else if (kind === 'neem') {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.36, 4.1, 7),
        new THREE.MeshLambertMaterial({ color: 0x4a392a })
      );
      trunk.position.y = 2.05;
      g.add(trunk);
      const cMat = new THREE.MeshLambertMaterial({ color: 0x2e6433 });
      const cMatLight = new THREE.MeshLambertMaterial({ color: 0x3f7b3e });
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.45, 0), cMat);
      c1.position.set(0, 5.1, 0);
      g.add(c1);
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 0), cMatLight);
      c2.position.set(1.25, 4.55, 0.35);
      g.add(c2);
      const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55, 0), cMat);
      c3.position.set(-1.15, 4.35, -0.35);
      g.add(c3);
    } else if (kind === 'jacaranda') {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.30, 3.9, 7),
        new THREE.MeshLambertMaterial({ color: 0x52443a })
      );
      trunk.position.y = 1.95;
      g.add(trunk);
      const bloomA = new THREE.MeshLambertMaterial({ color: 0x8d6ec4 });
      const bloomB = new THREE.MeshLambertMaterial({ color: 0xa78bfa });
      const leaf = new THREE.MeshLambertMaterial({ color: 0x426f3c });
      const main = new THREE.Mesh(new THREE.DodecahedronGeometry(2.25, 0), bloomA);
      main.position.set(0, 4.95, 0);
      g.add(main);
      const side1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), bloomB);
      side1.position.set(1.2, 4.45, 0.45);
      g.add(side1);
      const side2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), leaf);
      side2.position.set(-1.15, 4.05, -0.25);
      g.add(side2);
    } else if (kind === 'officeBlock') {
      const h = 7.5 + Math.floor(seeded(seed, 2) * 3) * 2.2;
      const w = 6.2 + seeded(seed, 3) * 1.4;
      const d = 4.6;
      const tex = makeFacadeTex(THREE, '#dce3ea', '#31648c', 5, 4, '#b8c4d0');
      const bodyMat = tex
        ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.22 })
        : new THREE.MeshLambertMaterial({ color: 0xdce3ea });
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
      body.position.y = h * 0.5;
      g.add(body);
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.5, 0.7, d + 0.5),
        new THREE.MeshLambertMaterial({ color: 0x7b8794 })
      );
      plinth.position.y = 0.35;
      g.add(plinth);
      const parapet = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.35, 0.45, d + 0.35),
        new THREE.MeshLambertMaterial({ color: 0x2b5f8c })
      );
      parapet.position.y = h + 0.22;
      g.add(parapet);
      const roofUnit = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.9, 1.8),
        new THREE.MeshLambertMaterial({ color: 0x9aa5b1 })
      );
      roofUnit.position.set(0, h + 0.8, 0);
      g.add(roofUnit);
      const winGlow = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.8, 0.35, 0.14),
        new THREE.MeshBasicMaterial({ color: 0xfff0b8 })
      );
      winGlow.position.set(0, h * 0.62, -d * 0.51);
      winGlow.userData.nightEmissive = true;
      g.add(winGlow);
    } else if (kind === 'marketArcade') {
      const w = 7.6, h = 4.8, d = 4.2;
      const creamMat = new THREE.MeshLambertMaterial({ color: 0xf1eadc });
      const facadeTex = makeFacadeTex(THREE, '#efe7d6', '#3d586e', 4, 2, '#d8cbb5');
      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(w, 2.4, d),
        facadeTex ? new THREE.MeshLambertMaterial({ map: facadeTex }) : creamMat
      );
      upper.position.y = 3.6;
      g.add(upper);
      const back = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.3, 2.5, d - 1.2),
        new THREE.MeshLambertMaterial({ color: 0x3b4956 })
      );
      back.position.set(0, 1.25, 0.45);
      g.add(back);
      const colMat = new THREE.MeshLambertMaterial({ color: 0xe6dcc8 });
      for (let i = -2; i <= 2; i++) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.6, 0.42), colMat);
        col.position.set(i * 1.65, 1.3, -d * 0.42);
        g.add(col);
      }
      const awningColor = seed % 2 === 0 ? 0x1f7a55 : 0x2b6cb0;
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.2, 0.26, 1.4),
        new THREE.MeshLambertMaterial({ color: awningColor })
      );
      awning.position.set(0, 2.55, -d * 0.56);
      awning.rotation.x = 0.22;
      g.add(awning);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.32, d + 0.3), creamMat);
      cornice.position.y = h;
      g.add(cornice);
      const shopLight = new THREE.Mesh(
        new THREE.BoxGeometry(w - 1.0, 0.24, 0.14),
        new THREE.MeshBasicMaterial({ color: 0xffe49e })
      );
      shopLight.position.set(0, 2.32, -d * 0.50);
      shopLight.userData.nightEmissive = true;
      g.add(shopLight);
    } else if (kind === 'billboard') {
      const steel = new THREE.MeshLambertMaterial({ color: 0x4b5563 });
      for (const sx of [-1.85, 1.85]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 0.24), steel);
        post.position.set(sx, 2.2, 0);
        g.add(post);
      }
      const backing = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.24), steel);
      backing.position.set(0, 5.4, 0);
      g.add(backing);
      const copy = BILLBOARD_COPY[Math.abs(seed) % BILLBOARD_COPY.length];
      const tex = makeBillboardTex(THREE, copy[0], copy[1], copy[2]);
      const faceMat = tex
        ? new THREE.MeshBasicMaterial({ map: tex })
        : new THREE.MeshBasicMaterial({ color: 0x184b73 });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.95), faceMat);
      face.position.set(0, 5.4, -0.14);
      face.rotation.y = Math.PI;
      g.add(face);
    } else if (kind === 'sign') {
      const isWarn = (ctx && ctx.zoneId === 'margalla') && (Math.abs(seed) % 3 === 0);
      const poleMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
      if (isWarn) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.3, 6), poleMat);
        pole.position.y = 1.65;
        g.add(pole);
        const wTex = makeWarningTex(THREE, 'CURVE');
        const plate = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 1.5, 0.08),
          new THREE.MeshBasicMaterial({ map: wTex, color: 0xffffff })
        );
        plate.position.set(0, 3.2, -0.05);
        plate.rotation.y = Math.PI;
        g.add(plate);
      } else {
        for (const sx of [-1.05, 1.05]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.8, 6), poleMat);
          pole.position.set(sx, 1.9, 0);
          g.add(pole);
        }
        const pair = SIGN_COPY[Math.abs(seed) % SIGN_COPY.length];
        const tex = makeSignTex(THREE, pair[0], pair[1], '#0e4c8a', '#f8fafc', '#22c55e');
        const board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 0.14), poleMat);
        board.position.set(0, 3.65, 0);
        g.add(board);
        const face = new THREE.Mesh(
          new THREE.PlaneGeometry(3.26, 1.44),
          tex ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshBasicMaterial({ color: 0x0e4c8a })
        );
        face.position.set(0, 3.65, -0.08);
        face.rotation.y = Math.PI;
        g.add(face);
      }
    } else if (kind === 'barrier') {
      const len = 4.6;
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.42, 0.48),
        new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
      );
      base.position.y = 0.21;
      g.add(base);
      const railMat = new THREE.MeshLambertMaterial({ color: seed % 2 === 0 ? 0x0e7490 : 0x15803d });
      const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.18), railMat);
      top.position.y = 0.92;
      g.add(top);
      const mid = new THREE.Mesh(new THREE.BoxGeometry(len, 0.10, 0.14), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
      mid.position.y = 0.64;
      g.add(mid);
      for (const px of [-1.8, 0, 1.8]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), railMat);
        post.position.set(px, 0.48, 0);
        g.add(post);
      }
    } else if (kind === 'kite') {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 7.2, 4),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 })
      );
      pole.position.y = 3.6;
      g.add(pole);
      const kColors = [0xe11d48, 0xf59e0b, 0x0ea5e9, 0x22c55e, 0xa855f7];
      const kCol = kColors[Math.abs(seed) % kColors.length];
      const diamond = new THREE.Mesh(
        new THREE.PlaneGeometry(1.35, 1.35),
        new THREE.MeshBasicMaterial({ color: kCol, side: THREE.DoubleSide })
      );
      diamond.position.set(0.35, 7.45 + (seeded(seed, 5) - 0.5) * 1.4, 0);
      diamond.rotation.z = Math.PI / 4;
      diamond.rotation.y = 0.35;
      g.add(diamond);
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.75, 3),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide })
      );
      tail.position.set(0.35, diamond.position.y - 1.15, 0);
      g.add(tail);
    } else if (kind === 'busStop') {
      const frame = new THREE.MeshLambertMaterial({ color: 0x1e3a5f });
      const glass = new THREE.MeshBasicMaterial({ color: 0x87ceeb, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.3, 0.12), glass);
      back.position.set(0, 1.35, 0.8);
      g.add(back);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.2, 2.1), frame);
      roof.position.set(0, 2.65, 0);
      g.add(roof);
      const accent = new THREE.Mesh(
        new THREE.BoxGeometry(4.9, 0.12, 0.2),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      accent.position.set(0, 2.76, -0.98);
      g.add(accent);
      for (const sx of [-2.05, 2.05]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.65, 0.14), frame);
        post.position.set(sx, 1.32, 0.78);
        g.add(post);
      }
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.52), new THREE.MeshLambertMaterial({ color: 0x9ca3af }));
      bench.position.set(0, 0.55, 0.25);
      g.add(bench);
    } else if (kind === 'flag') {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 6.8, 6),
        new THREE.MeshLambertMaterial({ color: 0xdbe4ee })
      );
      pole.position.y = 3.4;
      g.add(pole);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), new THREE.MeshBasicMaterial({ color: 0xe6c15a }));
      finial.position.y = 6.9;
      g.add(finial);
      const tex = makeFlagTex(THREE);
      const cloth = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 1.4),
        tex ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: 0x01411c, side: THREE.DoubleSide })
      );
      cloth.position.set(1.18, 6.0, 0);
      g.add(cloth);
    } else if (kind === 'retainingWall') {
      const w = 6.2;
      const lower = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.45, 1.4),
        new THREE.MeshLambertMaterial({ color: 0xa8a29e })
      );
      lower.position.y = 0.72;
      g.add(lower);
      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.15, 1.0),
        new THREE.MeshLambertMaterial({ color: 0xc2b9ae })
      );
      upper.position.set(0, 2.0, 0.3);
      g.add(upper);
      const hedge = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.3, 0.55, 0.9),
        new THREE.MeshLambertMaterial({ color: 0x2e6433 })
      );
      hedge.position.set(0, 2.82, 0.3);
      g.add(hedge);
    } else if (kind === 'parkLamp') {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.13, 4.2, 6),
        new THREE.MeshLambertMaterial({ color: 0x2d4a3a })
      );
      pole.position.y = 2.1;
      g.add(pole);
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.3, 6),
        new THREE.MeshLambertMaterial({ color: 0x1f3629 })
      );
      cap.position.y = 4.42;
      g.add(cap);
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
      );
      globe.position.y = 4.18;
      globe.userData.nightEmissive = true;
      g.add(globe);
    } else if (kind === 'parkedCar') {
      const palette = [0xf1f5f9, 0xd1d5db, 0x1e40af, 0x0f766e, 0x991b1b, 0x334155];
      const bodyCol = palette[Math.abs(seed) % palette.length];
      const bodyMat = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.42, metalness: 0.25 });
      const glassMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
      const wheelMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 3.85), bodyMat);
      body.position.y = 0.55;
      g.add(body);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.54, 1.95), bodyMat);
      cabin.position.set(0, 1.08, 0.1);
      g.add(cabin);
      const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.40, 2.02), glassMat);
      windshield.position.set(0, 1.06, 0.1);
      g.add(windshield);
      for (const [wx, wz] of [[-0.82, 1.2], [0.82, 1.2], [-0.82, -1.2], [0.82, -1.2]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8), wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.32, wz);
        g.add(w);
      }
      const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      for (const tx of [-0.58, 0.58]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), tailMat);
        tl.position.set(tx, 0.68, -1.94);
        tl.userData.nightEmissive = true;
        g.add(tl);
      }
    } else if (kind === 'overheadBanner') {
      const poleMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const poleH = 6.2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, poleH, 6), poleMat);
      post.position.set(0, poleH * 0.5, 0);
      g.add(post);
      const sideDir = (ctx && ctx.side === 1) ? -1 : 1;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.14), poleMat);
      arm.position.set(sideDir * 3.1, poleH - 0.18, 0);
      g.add(arm);
      const pick = BANNER_COPY[Math.abs(seed) % BANNER_COPY.length];
      const tex = makeBannerTex(THREE, pick[0], pick[1], pick[2], pick[3]);
      const bMat = tex
        ? new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
        : new THREE.MeshBasicMaterial({ color: 0x0e4c8a, side: THREE.DoubleSide });
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.35), bMat);
      banner.position.set(sideDir * 3.15, poleH - 1.0, -0.05);
      banner.rotation.y = Math.PI;
      banner.userData.nightEmissive = true;
      g.add(banner);
    } else if (kind === 'foliageCluster') {
      const shrubA = new THREE.MeshLambertMaterial({ color: 0x265934 });
      const shrubB = new THREE.MeshLambertMaterial({ color: 0x3a7a42 });
      const bloom = new THREE.MeshLambertMaterial({ color: seed % 2 === 0 ? 0x9b72d6 : 0x4b8f48 });
      const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 0), shrubA);
      b1.position.set(-1.1, 1.1, 0);
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), shrubB);
      b2.position.set(0.3, 1.35, 0.25);
      g.add(b2);
      const b3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), bloom);
      b3.position.set(1.5, 1.05, -0.2);
      g.add(b3);
      const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 3.2, 6), new THREE.MeshLambertMaterial({ color: 0x4b3828 }));
      treeTrunk.position.set(0.1, 1.6, 0.4);
      g.add(treeTrunk);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.65, 3.2, 7), shrubA);
      crown.position.set(0.1, 3.9, 0.4);
      g.add(crown);
    } else if (kind === 'utilityPole') {
      const poleMat = new THREE.MeshLambertMaterial({ color: 0x6b7280 });
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 7.6, 6), poleMat);
      post.position.y = 3.8;
      g.add(post);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.12), poleMat);
      cross.position.set(0, 7.1, 0);
      g.add(cross);
      const xf = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.9, 0.55), new THREE.MeshLambertMaterial({ color: 0x374151 }));
      xf.position.set(0.38, 5.2, 0);
      g.add(xf);
      const wire = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 6.0), new THREE.MeshBasicMaterial({ color: 0x1f2937 }));
      wire.position.set(-0.9, 7.15, 0);
      g.add(wire);
    } else if (kind === 'chaiCart') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.1, 1.3), new THREE.MeshLambertMaterial({ color: 0x1e4e3a }));
      base.position.y = 0.72;
      g.add(base);
      const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 });
      for (const wx of [-0.95, 0.95]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 8), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.34, -0.68);
        g.add(w);
      }
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.6), new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
      canopy.position.y = 2.45;
      g.add(canopy);
      for (const px of [-1.15, 1.15]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 5), new THREE.MeshLambertMaterial({ color: 0x9ca3af }));
        p.position.set(px, 1.85, -0.55);
        g.add(p);
      }
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe082 }));
      bulb.position.set(0, 2.28, -0.55);
      bulb.userData.nightEmissive = true;
      g.add(bulb);
    } else if (kind === 'waterTank') {
      const standMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
      for (const [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 0.18), standMat);
        leg.position.set(lx, 1.4, lz);
        g.add(leg);
      }
      const plat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 2.2), standMat);
      plat.position.y = 2.85;
      g.add(plat);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.75, 10), new THREE.MeshLambertMaterial({ color: 0x3b82f6 }));
      tank.position.y = 3.82;
      g.add(tank);
    } else if (kind === 'paintedKerb') {
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.22, 0.95),
          new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x15803d })
        );
        seg.position.set(0, 0.11, (i - 2.5) * 0.98);
        g.add(seg);
      }
    } else {
      // Safe fallback: Islamabad chir pine
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.26, 3.8, 7),
        new THREE.MeshLambertMaterial({ color: 0x4b3828 })
      );
      trunk.position.y = 1.9;
      g.add(trunk);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 4.2, 7),
        new THREE.MeshLambertMaterial({ color: 0x215736 })
      );
      cone.position.y = 4.8;
      g.add(cone);
    }

    return g;
  }

  function buildLamp(THREE, style, ctx) {
    THREE = getTHREE(THREE, ctx);
    const g = new THREE.Group();
    const s = style || 'twin';
    const poleMat = new THREE.MeshLambertMaterial({
      color: s === 'park' ? 0x2d4a3a : s === 'ceremonial' ? 0xdbe4ee : 0x5c6b7a
    });
    const bulbMat = new THREE.MeshBasicMaterial({
      color: s === 'park' ? 0xffe8a3 : 0xf2f8ff
    });

    if (s === 'park') {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.6, 7), poleMat);
      post.position.y = 2.3;
      g.add(post);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), bulbMat);
      globe.position.y = 4.7;
      g.add(globe);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.28, 7), poleMat);
      cap.position.y = 4.92;
      g.add(cap);
    } else {
      const height = s === 'ceremonial' ? 8.2 : 7.4;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, height, 7), poleMat);
      post.position.y = height * 0.5;
      g.add(post);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.6, 7), poleMat);
      base.position.y = 0.3;
      g.add(base);
      const armSpan = s === 'ceremonial' ? 2.4 : 2.0;
      for (const dir of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(armSpan, 0.11, 0.11), poleMat);
        arm.position.set(dir * (armSpan * 0.5), height - 0.15, 0);
        arm.rotation.z = dir * 0.14;
        g.add(arm);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.32), bulbMat);
        head.position.set(dir * armSpan, height + 0.02, 0);
        g.add(head);
      }
      if (s === 'ceremonial') {
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.35, 7),
          new THREE.MeshBasicMaterial({ color: 0x15803d })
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

    if (id === 'faisal') {
      const marble = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.38, metalness: 0.06 });
      const terraceMat = new THREE.MeshLambertMaterial({ color: 0xd8dfe6 });
      const poolMat = new THREE.MeshBasicMaterial({ color: 0x4ca3c9 });
      const gold = new THREE.MeshBasicMaterial({ color: 0xe6c15a });

      // Raised courtyard platform & reflecting pool
      const terrace = new THREE.Mesh(new THREE.BoxGeometry(36, 1.4, 30), terraceMat);
      terrace.position.y = 0.7;
      g.add(terrace);
      const pool = new THREE.Mesh(new THREE.BoxGeometry(12, 0.12, 8), poolMat);
      pool.position.set(0, 1.44, -9.5);
      g.add(pool);

      // Unmistakable Bedouin-tent sloped triangular sanctuary roof
      const tent = new THREE.Mesh(new THREE.ConeGeometry(13.5, 16.5, 4), marble);
      tent.position.set(0, 9.6, 1.5);
      tent.rotation.y = Math.PI / 4;
      g.add(tent);
      const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 2.8, 6), gold);
      crest.position.set(0, 18.8, 1.5);
      g.add(crest);

      // Dark glazed sanctuary front recess
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(10.5, 5.2, 0.6),
        new THREE.MeshBasicMaterial({ color: 0x1e3a5f })
      );
      glass.position.set(0, 4.0, -5.0);
      g.add(glass);

      // 4 iconic tall slender needle minarets
      const offsets = [[-13.5, -10.5], [13.5, -10.5], [-13.5, 11.5], [13.5, 11.5]];
      for (const [mx, mz] of offsets) {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 29.0, 4), marble);
        shaft.position.set(mx, 15.8, mz);
        shaft.rotation.y = Math.PI / 4;
        g.add(shaft);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 4), gold);
        cap.position.set(mx, 31.3, mz);
        cap.rotation.y = Math.PI / 4;
        g.add(cap);
      }
    } else if (id === 'margalla') {
      const darkGreen = new THREE.MeshLambertMaterial({ color: 0x1e4d2f });
      const midGreen = new THREE.MeshLambertMaterial({ color: 0x2c663c });
      const limestone = new THREE.MeshLambertMaterial({ color: 0xbeb6a8 });
      const peaks = [
        [-22, 13.5, 18, darkGreen],
        [-6, 17.5, 22, midGreen],
        [10, 15.0, 20, darkGreen],
        [25, 11.5, 16, midGreen]
      ];
      for (const [px, ph, pr, mat] of peaks) {
        const ridge = new THREE.Mesh(new THREE.ConeGeometry(pr, ph, 6), mat);
        ridge.position.set(px, ph * 0.45, 0);
        ridge.scale.set(1.25, 1, 0.72);
        g.add(ridge);
      }
      // Terraced limestone strata band & lookout pad
      const strata = new THREE.Mesh(new THREE.BoxGeometry(56, 1.8, 12), limestone);
      strata.position.set(0, 2.6, -5.5);
      g.add(strata);
      const lookout = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 0.8, 3.8),
        new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
      );
      lookout.position.set(2, 4.0, -9.2);
      g.add(lookout);
    } else if (id === 'monument') {
      const granite = new THREE.MeshStandardMaterial({ color: 0xeae6dc, roughness: 0.45, metalness: 0.08 });
      const terrace = new THREE.Mesh(
        new THREE.CylinderGeometry(11.5, 12.8, 1.5, 10),
        new THREE.MeshLambertMaterial({ color: 0x9ca3af })
      );
      terrace.position.y = 0.75;
      g.add(terrace);
      // Central star & crescent platform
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
      // Four curved blossoming petals arching inward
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
      const concrete = new THREE.MeshLambertMaterial({ color: 0xdbe2e8 });
      const podium = new THREE.Mesh(new THREE.BoxGeometry(18, 3.2, 10), concrete);
      podium.position.y = 1.6;
      g.add(podium);
      for (const [tx, th] of [[-5.2, 22], [0, 27], [5.2, 20]]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, th, 4.2), glassMat);
        tower.position.set(tx, 3.2 + th * 0.5, 0);
        g.add(tower);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 4.4), concrete);
        crown.position.set(tx, 3.2 + th + 0.35, 0);
        g.add(crown);
      }
    } else {
      // Fallback: sleek Islamabad pavilion marker
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(8, 6, 8),
        new THREE.MeshLambertMaterial({ color: 0xdbe4ee })
      );
      block.position.y = 3;
      g.add(block);
    }

    return g;
  }

  function buildBackdrop(THREE, zone, ctx) {
    THREE = getTHREE(THREE, ctx);
    const seed = (ctx && (ctx.seed !== undefined ? ctx.seed : ctx.ws)) || 0;
    const zId = (zone && zone.id) || (ctx && ctx.zoneId) || 'bluearea';
    const side = (ctx && ctx.side) || 1;
    const g = new THREE.Group();
    g.userData.backdropZone = zId;

    const spanZ = 18;
    const depth = 6.5;

    if (zId === 'margalla' || zId === 'shakarparian') {
      const rockMat = new THREE.MeshLambertMaterial({ color: zId === 'margalla' ? 0xb4ab9b : 0xc4b094 });
      const greenA = new THREE.MeshLambertMaterial({ color: zId === 'margalla' ? 0x1c4a2e : 0x265934 });
      const greenB = new THREE.MeshLambertMaterial({ color: zId === 'margalla' ? 0x2b663c : 0x387042 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(depth, 3.2, spanZ), rockMat);
      base.position.set(0, 1.6, 0);
      g.add(base);
      for (let i = 0; i < 4; i++) {
        const h = 9.5 + seeded(seed, i + 2) * 7.5;
        const ridge = new THREE.Mesh(new THREE.ConeGeometry(4.6 + seeded(seed, i + 6) * 1.4, h, 6), i % 2 === 0 ? greenA : greenB);
        ridge.position.set((i % 2 === 0 ? 0.6 : -0.5), 2.5 + h * 0.44, -6.5 + i * 4.3);
        g.add(ridge);
      }
      // Subtle hillside trail / overlook lantern dots
      const lightMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
      for (let i = 0; i < 2; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), lightMat);
        dot.position.set(-side * (depth * 0.52), 3.6 + i * 0.6, -4 + i * 8);
        dot.userData.nightEmissive = true;
        g.add(dot);
      }
    } else if (zId === 'supermarket') {
      const tex = makeBackdropTex(THREE, '#efe7d6', '#334e68', 6, 3, '#ffe29a', '#d8cbb5');
      const wallMat = tex
        ? new THREE.MeshLambertMaterial({ map: tex })
        : new THREE.MeshLambertMaterial({ color: 0xefe7d6 });
      const block = new THREE.Mesh(new THREE.BoxGeometry(depth, 9.2, spanZ), wallMat);
      block.position.set(0, 4.6, 0);
      g.add(block);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(depth + 1.0, 0.55, spanZ), new THREE.MeshLambertMaterial({ color: seed % 2 === 0 ? 0x1f7a55 : 0x5b3fa0 }));
      canopy.position.set(0, 3.2, 0);
      g.add(canopy);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, spanZ - 1.5), new THREE.MeshBasicMaterial({ color: 0xffe49e }));
      glow.position.set(-side * (depth * 0.52), 2.85, 0);
      glow.userData.nightEmissive = true;
      g.add(glow);
    } else if (zId === 'faisalave') {
      const marble = new THREE.MeshLambertMaterial({ color: 0xe6edf4 });
      const green = new THREE.MeshLambertMaterial({ color: 0x1e5c35 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(depth, 2.2, spanZ), green);
      plinth.position.set(0, 1.1, 0);
      g.add(plinth);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(depth * 0.85, 9.8, spanZ - 2.0), marble);
      wing.position.set(side * 0.6, 6.2, 0);
      g.add(wing);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, spanZ - 3.0), new THREE.MeshBasicMaterial({ color: 0xdff5ff }));
      band.position.set(-side * (depth * 0.44 - 0.6), 9.4, 0);
      band.userData.nightEmissive = true;
      g.add(band);
      for (let i = -2; i <= 2; i++) {
        const tree = new THREE.Mesh(new THREE.ConeGeometry(1.7, 5.2, 6), green);
        tree.position.set(-side * 2.2, 3.8, i * 3.4);
        g.add(tree);
      }
    } else {
      // Blue Area continuous modernist glass-office skyline wall
      const texA = makeBackdropTex(THREE, '#d4dde6', '#2b5f8c', 5, 4, '#fff0b8', '#b0bec5');
      const matA = texA
        ? new THREE.MeshStandardMaterial({ map: texA, roughness: 0.45, metalness: 0.25 })
        : new THREE.MeshLambertMaterial({ color: 0xd4dde6 });
      const h1 = 12 + Math.floor(seeded(seed, 1) * 3) * 2.4;
      const h2 = 10 + Math.floor(seeded(seed, 2) * 3) * 2.2;
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(depth, h1, spanZ * 0.52), matA);
      b1.position.set(0, h1 * 0.5, -spanZ * 0.24);
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(depth * 0.92, h2, spanZ * 0.50), matA);
      b2.position.set(side * 0.4, h2 * 0.5, spanZ * 0.26);
      g.add(b2);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, spanZ * 0.8), new THREE.MeshBasicMaterial({ color: 0xffeeb3 }));
      trim.position.set(-side * (depth * 0.51), 6.2, 0);
      trim.userData.nightEmissive = true;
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
