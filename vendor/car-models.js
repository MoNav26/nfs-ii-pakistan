/* ============================================================================
 * NFS II — PAKISTAN : vendor/car-models.js
 * Shared high-detail sculpted 3D car builder (Three.js UMD 0.149.0).
 * Used by BOTH the Garage 3D Showroom (detail: 'high') and the 3D WebGL
 * Race Renderer (detail: 'race') so cars look cohesive and detailed everywhere.
 * ============================================================================ */
(function () {
  'use strict';

  const PLATE_CACHE = new Map();
  const PLATE_MAT_CACHE = new Map();
  const GEO_CACHE = new Map();
  let SHARED_MATS = null;
  let SOFT_SHADOW_TEX = null;
  let FLAKE_TEX = null;
  let TRUCK_ART_TEX = null;
  let TRUCK_ART_MAT = null;

  function markOwned(tex) {
    if (tex) tex._nfsOwned = true;
    return tex;
  }

  function markShared(obj) {
    if (obj) {
      obj._nfsShared = true;
      if (!obj.userData) obj.userData = {};
      obj.userData._nfsShared = true;
    }
    return obj;
  }

  function getUnitBox() {
    let g = GEO_CACHE.get('unitBox');
    if (!g) {
      g = markShared(new window.THREE.BoxGeometry(1, 1, 1));
      GEO_CACHE.set('unitBox', g);
    }
    return g;
  }

  function getUnitPlane() {
    let g = GEO_CACHE.get('unitPlane');
    if (!g) {
      g = markShared(new window.THREE.PlaneGeometry(1, 1));
      GEO_CACHE.set('unitPlane', g);
    }
    return g;
  }

  function getCylGeo(rTop, rBot, h, seg) {
    const key = 'cyl|' + rTop.toFixed(3) + '|' + rBot.toFixed(3) + '|' + h.toFixed(3) + '|' + seg;
    let g = GEO_CACHE.get(key);
    if (!g) {
      g = markShared(new window.THREE.CylinderGeometry(rTop, rBot, h, seg));
      GEO_CACHE.set(key, g);
    }
    return g;
  }

  function getTorusGeo(r, tube, rs, ts, arc) {
    const a = arc == null ? Math.PI * 2 : arc;
    const key = 'tor|' + r.toFixed(3) + '|' + tube.toFixed(3) + '|' + rs + '|' + ts + '|' + a.toFixed(3);
    let g = GEO_CACHE.get(key);
    if (!g) {
      g = markShared(new window.THREE.TorusGeometry(r, tube, rs, ts, a));
      GEO_CACHE.set(key, g);
    }
    return g;
  }

  function getSoftShadowTexture() {
    if (SOFT_SHADOW_TEX) return SOFT_SHADOW_TEX;
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(128, 128, 18, 128, 128, 122);
    g.addColorStop(0, 'rgba(2,4,9,0.95)');
    g.addColorStop(0.36, 'rgba(2,4,9,0.78)');
    g.addColorStop(0.68, 'rgba(3,5,11,0.34)');
    g.addColorStop(1, 'rgba(3,5,11,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    SOFT_SHADOW_TEX = markOwned(new window.THREE.CanvasTexture(cv));
    return SOFT_SHADOW_TEX;
  }

  function getFlakeTexture() {
    if (FLAKE_TEX) return FLAKE_TEX;
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    c.fillStyle = '#808080';
    c.fillRect(0, 0, 256, 256);
    // Dense multi-scale metallic mica flake pattern for crisp showroom clearcoat sparkle
    let seed = 19950814;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 4200; i++) {
      const x = Math.floor(rnd() * 256);
      const y = Math.floor(rnd() * 256);
      const v = Math.floor(84 + rnd() * 155);
      const sz = rnd() > 0.85 ? 2 : 1;
      c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      c.fillRect(x, y, sz, sz);
    }
    const tex = markOwned(new window.THREE.CanvasTexture(cv));
    if (window.THREE.RepeatWrapping !== undefined) {
      tex.wrapS = window.THREE.RepeatWrapping;
      tex.wrapT = window.THREE.RepeatWrapping;
    }
    if (tex.repeat && tex.repeat.set) tex.repeat.set(6, 6);
    FLAKE_TEX = tex;
    return FLAKE_TEX;
  }

  function getTruckArtTexture() {
    if (TRUCK_ART_TEX) return TRUCK_ART_TEX;
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    // Rich hand-painted crimson lacquer base with multi-border gold/emerald/turquoise framing
    const bg = c.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#8d1c28'); bg.addColorStop(0.5, '#6d131d'); bg.addColorStop(1, '#4d0c14');
    c.fillStyle = bg; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#f8cb4b'; c.lineWidth = 10; c.strokeRect(5, 5, 502, 246);
    c.strokeStyle = '#189664'; c.lineWidth = 4; c.strokeRect(14, 14, 484, 228);
    c.strokeStyle = '#2da8d8'; c.lineWidth = 2; c.strokeRect(20, 20, 472, 216);
    // Emerald top header band with crisp Urdu-styled flourish & text
    c.fillStyle = '#0f6a46'; c.fillRect(22, 22, 468, 42);
    c.strokeStyle = '#f8d264'; c.lineWidth = 2; c.strokeRect(24, 24, 464, 38);
    c.fillStyle = '#fff2be'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('✦  PAKISTAN  ·  MASHALLAH  ✦', 256, 44);
    // Six ornate multi-ring floral & peacock medallions
    const cols = ['#1c9b64', '#f06828', '#f8d44e', '#df3868', '#2c88cc', '#f49024'];
    for (let i = 0; i < 6; i++) {
      const rx = 62 + i * 77, ry = 132;
      c.fillStyle = '#132030';
      c.beginPath(); c.arc(rx, ry, 34, 0, Math.PI * 2); c.fill();
      // Scalloped petals
      c.fillStyle = cols[i % cols.length];
      for (let p = 0; p < 12; p++) {
        const pa = (p / 12) * Math.PI * 2;
        c.beginPath(); c.arc(rx + Math.cos(pa) * 24, ry + Math.sin(pa) * 24, 8, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = '#f8d44e';
      c.beginPath(); c.arc(rx, ry, 20, 0, Math.PI * 2); c.fill();
      c.fillStyle = cols[(i + 3) % cols.length];
      c.beginPath(); c.arc(rx, ry, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff6cc';
      c.beginPath(); c.arc(rx, ry, 5, 0, Math.PI * 2); c.fill();
    }
    // Lower royal-blue geometric diamond & gold triangle trim band
    c.fillStyle = '#103452'; c.fillRect(22, 190, 468, 42);
    for (let i = 0; i < 19; i++) {
      const dx = 34 + i * 24;
      c.fillStyle = i % 2 === 0 ? '#f8cb4b' : '#f05a2c';
      c.beginPath();
      c.moveTo(dx, 196); c.lineTo(dx + 10, 211); c.lineTo(dx, 226); c.lineTo(dx - 10, 211);
      c.closePath(); c.fill();
      c.fillStyle = '#189664';
      c.beginPath(); c.arc(dx, 211, 3, 0, Math.PI * 2); c.fill();
    }
    TRUCK_ART_TEX = markOwned(new window.THREE.CanvasTexture(cv));
    if (window.THREE.sRGBEncoding !== undefined) TRUCK_ART_TEX.encoding = window.THREE.sRGBEncoding;
    return TRUCK_ART_TEX;
  }

  function getBeamRibbonMat() {
    if (SHARED_MATS && SHARED_MATS._beamRibbon) return SHARED_MATS._beamRibbon;
    const THREE = window.THREE;
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
    const c = cv.getContext('2d');
    const gY = c.createLinearGradient(0, 128, 0, 0);
    gY.addColorStop(0.0, 'rgba(255,244,218,0.55)');
    gY.addColorStop(0.28, 'rgba(255,232,188,0.22)');
    gY.addColorStop(0.72, 'rgba(255,222,168,0.05)');
    gY.addColorStop(1.0, 'rgba(255,220,160,0.0)');
    c.fillStyle = gY;
    c.fillRect(0, 0, 64, 128);
    // Soft horizontal Gaussian vignette so edges never read as sharp cone borders
    c.globalCompositeOperation = 'destination-in';
    const gX = c.createLinearGradient(0, 0, 64, 0);
    gX.addColorStop(0.0, 'rgba(255,255,255,0)');
    gX.addColorStop(0.32, 'rgba(255,255,255,0.75)');
    gX.addColorStop(0.5, 'rgba(255,255,255,1)');
    gX.addColorStop(0.68, 'rgba(255,255,255,0.75)');
    gX.addColorStop(1.0, 'rgba(255,255,255,0)');
    c.fillStyle = gX;
    c.fillRect(0, 0, 64, 128);
    const tex = markOwned(new THREE.CanvasTexture(cv));
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, opacity: 0.0,
      depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });
    if (SHARED_MATS) SHARED_MATS._beamRibbon = mat;
    return mat;
  }

  function addSoftHeadBeams(parent, halfSpanX, heightY, frontZ, len) {
    const THREE = window.THREE;
    if (THREE.AdditiveBlending === undefined) return [];
    const baseMat = getBeamRibbonMat();
    if (!baseMat) return [];
    const mat = baseMat.clone();
    const geo = new THREE.PlaneGeometry(1.65, len);
    geo.rotateX(-Math.PI / 2 + 0.045);
    const out = [];
    for (const sx of [-1, 1]) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(sx * halfSpanX, Math.max(0.34, heightY * 0.62), frontZ + len * 0.48);
      m.rotation.y = sx * 0.03;
      m.visible = false;
      parent.add(m);
      out.push(m);
    }
    return out;
  }

  function makePlateTexture(text, bg) {
    const key = (text || 'PAK-97') + '|' + (bg || '#ece7d6');
    if (PLATE_CACHE.has(key)) return PLATE_CACHE.get(key);
    const cv = document.createElement('canvas');
    cv.width = 320; cv.height = 112;
    const c = cv.getContext('2d');
    const txt = text || 'PAK-97';
    const isSindh = txt.startsWith('KHI');
    const isIct = txt.startsWith('ICT');
    const pg = c.createLinearGradient(0, 0, 0, 112);
    const base = bg || (isSindh ? '#f4e08a' : '#f4f0e4');
    pg.addColorStop(0, base); pg.addColorStop(1, isSindh ? '#dec668' : '#dcd6c4');
    c.fillStyle = pg; c.fillRect(0, 0, 320, 112);
    // Embossed double rim border
    c.strokeStyle = '#12151a'; c.lineWidth = 8; c.strokeRect(4, 4, 312, 104);
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; c.strokeRect(10, 10, 300, 92);
    // Authentic regional badge stripe (ICT blue, Punjab/Sindh/KP/Balochistan emerald green)
    c.fillStyle = isIct ? '#164c90' : '#0b6b3e';
    c.fillRect(10, 10, 42, 92);
    c.fillStyle = '#f8f5ec';
    c.beginPath(); c.arc(31, 56, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = isIct ? '#164c90' : '#0b6b3e';
    c.beginPath(); c.arc(34, 53, 10, 0, Math.PI * 2); c.fill();
    // Corner mounting bolts
    c.fillStyle = '#5a6270';
    for (const [bx, by] of [[66, 20], [298, 20], [66, 92], [298, 92]]) {
      c.beginPath(); c.arc(bx, by, 4, 0, Math.PI * 2); c.fill();
    }
    // Embossed registration lettering with subtle highlight/shadow
    c.font = 'bold 56px "Arial Narrow", Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillText(txt, 185, 58);
    c.fillStyle = '#13171d'; c.fillText(txt, 184, 56);
    const tex = markOwned(new window.THREE.CanvasTexture(cv));
    if (window.THREE.sRGBEncoding !== undefined) tex.encoding = window.THREE.sRGBEncoding;
    tex.anisotropy = 4;
    PLATE_CACHE.set(key, tex);
    return tex;
  }

  function getPlateMaterial(text, bg) {
    const key = (text || 'PAK-97') + '|' + (bg || '');
    if (PLATE_MAT_CACHE.has(key)) return PLATE_MAT_CACHE.get(key);
    const mat = markShared(new window.THREE.MeshBasicMaterial({ map: makePlateTexture(text, bg) }));
    PLATE_MAT_CACHE.set(key, mat);
    return mat;
  }

  function makePlateText(car) {
    const id = (car && car.id) || 'car';
    const yr = String((car && car.year) || 1995).slice(-2);
    const map = {
      fx: 'KHI-' + yr, mehran: 'LHR-' + yr, khyber: 'KHI-' + yr, swift: 'ICT-' + yr, starlet: 'KHI-' + yr,
      margalla: 'LHR-' + yr, city95: 'ICT-' + yr, civic95: 'KHI-' + yr, civic96: 'LHR-' + yr, corolla: 'LHR-' + yr,
      sunny: 'KHI-' + yr, lancer: 'PEW-' + yr, accord: 'ICT-' + yr, audi100: 'ICT-' + yr, e30: 'LHR-' + yr,
      merc70: 'KHI-' + yr, w123: 'KHI-' + yr, pajero: 'PEW-' + yr, potohar: 'QTA-' + yr, hilux: 'QTA-' + yr, bolan: 'KHI-' + yr
    };
    return map[id] || ('PAK-' + yr);
  }

  function getSharedMats() {
    if (SHARED_MATS) return SHARED_MATS;
    const THREE = window.THREE;
    SHARED_MATS = {
      glass: markShared(THREE.MeshPhysicalMaterial
        ? new THREE.MeshPhysicalMaterial({ color: 0x0a1929, metalness: 0.86, roughness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.03, transparent: true, opacity: 0.74, side: THREE.DoubleSide, envMapIntensity: 1.4 })
        : new THREE.MeshStandardMaterial({ color: 0x0a1929, metalness: 0.92, roughness: 0.05, transparent: true, opacity: 0.76, side: THREE.DoubleSide })),
      glassDark: markShared(new THREE.MeshStandardMaterial({ color: 0x06111c, metalness: 0.90, roughness: 0.06, transparent: true, opacity: 0.86, side: THREE.DoubleSide })),
      trim: markShared(new THREE.MeshStandardMaterial({ color: 0x161920, metalness: 0.18, roughness: 0.72 })),
      trimGloss: markShared(new THREE.MeshStandardMaterial({ color: 0x101318, metalness: 0.45, roughness: 0.30 })),
      seam: markShared(new THREE.MeshBasicMaterial({ color: 0x090b10 })),
      chrome: markShared(new THREE.MeshStandardMaterial({ color: 0xe6ecf4, metalness: 0.96, roughness: 0.10 })),
      mirrorGlass: markShared(new THREE.MeshStandardMaterial({ color: 0xc2d4e8, metalness: 0.98, roughness: 0.04 })),
      rubber: markShared(new THREE.MeshStandardMaterial({ color: 0x121418, metalness: 0.04, roughness: 0.92 })),
      rubberDark: markShared(new THREE.MeshStandardMaterial({ color: 0x080a0d, metalness: 0.03, roughness: 0.96 })),
      rimAlloy: markShared(new THREE.MeshStandardMaterial({ color: 0xd4dce6, metalness: 0.90, roughness: 0.18 })),
      rimSteel: markShared(new THREE.MeshStandardMaterial({ color: 0x8d97a3, metalness: 0.76, roughness: 0.34 })),
      rimGold: markShared(new THREE.MeshStandardMaterial({ color: 0xcfb468, metalness: 0.86, roughness: 0.24 })),
      disc: markShared(new THREE.MeshStandardMaterial({ color: 0x7e8692, metalness: 0.86, roughness: 0.30 })),
      caliper: markShared(new THREE.MeshStandardMaterial({ color: 0xb82424, metalness: 0.45, roughness: 0.38 })),
      reverse: markShared(new THREE.MeshStandardMaterial({ color: 0xf4f6fa, emissive: 0xdde6f2, emissiveIntensity: 0.22, roughness: 0.16 })),
      badgeRed: markShared(new THREE.MeshStandardMaterial({ color: 0xd02028, metalness: 0.5, roughness: 0.25 })),
      well: markShared(new THREE.MeshBasicMaterial({ color: 0x050608 })),
      shadow: markShared(new THREE.MeshBasicMaterial({ map: getSoftShadowTexture(), transparent: true, opacity: 0.84, depthWrite: false }))
    };
    return SHARED_MATS;
  }

  function addBox(parent, w, h, d, x, y, z, mat, cast) {
    const m = new window.THREE.Mesh(getUnitBox(), mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    if (cast) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }

  function addWheel(parent, x, y, z, wr, tireW, wheelStyle, mats, high) {
    const THREE = window.THREE;
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    const sideSign = x < 0 ? -1 : 1;

    // 1. Main cylindrical rubber tread
    const tireSeg = high ? 28 : 14;
    const tire = new THREE.Mesh(getCylGeo(wr, wr, tireW, tireSeg), mats.rubber);
    tire.rotation.z = Math.PI / 2;
    if (high) tire.castShadow = true;
    wg.add(tire);

    // 2. Sculpted outer sidewall shoulder.  A light version stays on race
    // wheels too, so the cars keep a convincing tyre/rim separation in chase
    // view instead of reading as four black cylinders.
    const shoulder = new THREE.Mesh(getTorusGeo(wr * 0.78, wr * (high ? 0.145 : 0.105), high ? 8 : 6, high ? 24 : 14), mats.rubberDark);
    shoulder.rotation.y = Math.PI / 2;
    shoulder.position.x = sideSign * (tireW * 0.42);
    wg.add(shoulder);
    if (high) {
      const innerShoulder = new THREE.Mesh(getTorusGeo(wr * 0.90, wr * 0.035, 7, 24), mats.rubber);
      innerShoulder.rotation.y = Math.PI / 2;
      innerShoulder.position.x = sideSign * (tireW * 0.49);
      wg.add(innerShoulder);
      // Fine raised tread ribs on showroom tyres; these are omitted in races
      // where they would be sub-pixel detail.
      for (const a of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
        const rib = addBox(wg, tireW * 1.02, wr * 0.035, wr * 0.13, 0, Math.cos(a) * wr * 0.89, Math.sin(a) * wr * 0.89, mats.rubberDark);
        rib.rotation.x = -a;
      }
    }

    // 3. Rim outer lip & recessed dark inner barrel
    const rimR = wr * (wheelStyle === 'steel' ? 0.56 : 0.65);
    const innerBarrel = new THREE.Mesh(getCylGeo(rimR * 0.90, rimR * 0.90, tireW * 0.96, high ? 20 : 12), mats.rubberDark);
    innerBarrel.rotation.z = Math.PI / 2;
    wg.add(innerBarrel);

    const lip = new THREE.Mesh(getTorusGeo(rimR * 0.96, wr * 0.055, high ? 8 : 6, high ? 24 : 12), mats.rim);
    lip.rotation.y = Math.PI / 2;
    lip.position.x = sideSign * (tireW * 0.49);
    wg.add(lip);

    // 4. Brake rotor disc + caliper visible behind spokes in high detail
    if (high && wheelStyle !== 'steel' && wheelStyle !== 'aero') {
      const disc = new THREE.Mesh(getCylGeo(rimR * 0.72, rimR * 0.72, 0.024, 18), mats.disc);
      disc.rotation.z = Math.PI / 2;
      disc.position.x = sideSign * (tireW * 0.32);
      wg.add(disc);
      addBox(wg, 0.04, rimR * 0.34, rimR * 0.22, sideSign * (tireW * 0.34), rimR * 0.36, rimR * 0.22, mats.caliper);
    }

    // 5. Wheel face per style
    if (wheelStyle === 'steel' || wheelStyle === 'aero') {
      const cap = new THREE.Mesh(getCylGeo(rimR * 0.88, rimR * 0.84, 0.032, high ? 18 : 12), mats.rim);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = sideSign * (tireW * 0.48);
      wg.add(cap);
      if (high) {
        const holes = wheelStyle === 'aero' ? 8 : 6;
        for (let i = 0; i < holes; i++) {
          const a = (i / holes) * Math.PI * 2;
          const hole = addBox(wg, 0.025, wr * 0.075, wr * 0.095, sideSign * (tireW * 0.50), Math.cos(a) * rimR * 0.58, Math.sin(a) * rimR * 0.58, mats.trim);
          hole.rotation.x = a;
        }
      }
    } else if (wheelStyle === 'mesh' || wheelStyle === 'rally') {
      const spokes = high ? (wheelStyle === 'mesh' ? 8 : 6) : 5;
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        const sp = addBox(wg, 0.032, rimR * 1.72, wr * 0.078, sideSign * (tireW * 0.47), 0, 0, mats.rim);
        sp.rotation.x = a;
      }
    } else {
      const spokes = wheelStyle === 'chrome' ? 6 : 5;
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        const sp = addBox(wg, 0.036, rimR * 0.90, wr * 0.11, sideSign * (tireW * 0.47), Math.cos(a) * rimR * 0.45, Math.sin(a) * rimR * 0.45, mats.rim);
        sp.rotation.x = a;
      }
    }

    // Center hub cap
    const hub = new THREE.Mesh(getCylGeo(wr * 0.17, wr * 0.19, 0.046, 12), wheelStyle === 'chrome' ? mats.body : mats.chrome);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = sideSign * (tireW * 0.49);
    wg.add(hub);
    if (high && wheelStyle !== 'steel') {
      // Five exposed lug nuts and a valve stem make alloy/rally wheels read
      // like machined parts under the showroom lighting.
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        const lug = new THREE.Mesh(getCylGeo(wr * 0.035, wr * 0.035, 0.022, 8), mats.chrome);
        lug.rotation.z = Math.PI / 2;
        lug.position.set(sideSign * (tireW * 0.515), Math.cos(a) * rimR * 0.30, Math.sin(a) * rimR * 0.30);
        wg.add(lug);
      }
      const valve = addBox(wg, 0.024, 0.050, 0.012, sideSign * (tireW * 0.52), rimR * 0.58, 0, mats.trim);
      valve.rotation.x = 0.20;
    }

    parent.add(wg);
    return wg;
  }

  function makeExtrudedSideShape(pts, width, bevel, mat, high) {
    const THREE = window.THREE;
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
    shape.closePath();
    const depth = Math.max(0.1, width - bevel * 2);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0.002,
      bevelThickness: bevel,
      bevelSize: bevel * 0.85,
      bevelSegments: high ? 3 : 1
    });
    geo.translate(0, 0, -depth / 2);
    geo.rotateY(-Math.PI / 2);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    if (high) { mesh.castShadow = true; mesh.receiveShadow = true; }
    return mesh;
  }

  /*
   * A small, reusable surface pass layered over the chassis recipes below.
   * It matters more than another primitive body shell: the eye reads panel
   * breaks, reflected glass, sill lines and grille depth before it reads the
   * silhouette.  Keep the race version restrained (the grid may contain eight
   * cars), while the showroom version gets the full hand-built treatment.
   */
  function addSurfaceDetailPass(parent, spec) {
    const {
      id, L, W, H, cabW, beltY, clearance, bF, bR, rF, rR,
      noseY, high, isVan, isBig, isPickup, isSport, isMerc,
      accentTrimMat, mats
    } = spec;
    const cabinLen = Math.max(0.28, rF - rR);
    const cabinMid = (rF + rR) * 0.5;
    const cabH = Math.max(0.20, H - beltY);
    const sideX = cabW * 0.5 + 0.010;

    // A separate roof skin gives boxy classics a crisp roof plane and sports
    // saloons a clean painted highlight instead of one undifferentiated mesh.
    addBox(parent, cabW * 0.82, 0.018, cabinLen * 0.70, 0, H + 0.008, cabinMid, mats.body);
    if (high && !isVan && !isPickup) {
      // A restrained smoked sunroof panel; keeping it inset avoids turning a
      // whole painted roof into a black slab on family cars.
      addBox(parent, cabW * 0.44, 0.010, cabinLen * 0.36, 0, H + 0.018, cabinMid - cabinLen * 0.04, mats.trimGloss);
    }

    for (const sx of [-1, 1]) {
      // Window reflections are deliberately thin: they make every side window
      // read as individual glazing at race distance without hiding the cabin.
      const frontWin = Math.max(0.16, (bF - (bF + bR) * 0.5) * 0.70);
      const rearWin = Math.max(0.14, ((bF + bR) * 0.5 - bR) * 0.70);
      const frontZ = (bF + (bF + bR) * 0.5) * 0.5;
      const rearZ = (bR + (bF + bR) * 0.5) * 0.5;
      addBox(parent, 0.014, cabH * 0.17, frontWin, sx * sideX, beltY + cabH * 0.57, frontZ, mats.mirrorGlass);
      if (!isPickup) addBox(parent, 0.014, cabH * 0.14, rearWin, sx * sideX, beltY + cabH * 0.50, rearZ, mats.glass);

      // Long, low body crease and a lower door relief give the broad sedan
      // flanks their 1990s sheet-metal character.
      addBox(parent, 0.012, 0.013, L * 0.62, sx * (W * 0.5 + 0.006), beltY - 0.115, -L * 0.02, mats.seam);
      addBox(parent, 0.012, 0.018, L * 0.49, sx * (W * 0.5 + 0.008), clearance + (beltY - clearance) * 0.30, -L * 0.02, accentTrimMat);
      if (high) {
        // Keyhole/lock bead and a tiny side repeater: modest details with a
        // disproportionate payoff when the garage camera gets close.
        const lock = new window.THREE.Mesh(getCylGeo(0.012, 0.012, 0.012, 8), mats.chrome);
        lock.rotation.z = Math.PI / 2;
        lock.position.set(sx * (W * 0.5 + 0.011), beltY - 0.10, bF - 0.22);
        parent.add(lock);
        addBox(parent, 0.016, 0.030, 0.052, sx * (W * 0.5 + 0.012), beltY - 0.02, bF + 0.055, mats.amber);
      }
    }

    // Recessed grille slats, not a flat black sticker.  They are shared by
    // every recipe while the model-specific lamps/badges remain below.
    const grilleY = clearance + (noseY - clearance) * 0.57;
    const grilleZ = L * 0.5 + 0.050;
    const slats = high ? 5 : 3;
    for (let i = 0; i < slats; i++) {
      const t = slats === 1 ? 0.5 : i / (slats - 1);
      addBox(parent, W * (isBig ? 0.43 : 0.34), 0.011, 0.022, 0, grilleY - 0.055 + t * 0.11, grilleZ, mats.trimGloss);
    }
    if (isSport && high) {
      // Shallow bonnet vents differentiate the tuned Hondas/Lancer/E30 from
      // everyday saloons without changing collision geometry.
      for (const sx of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const vent = addBox(parent, 0.010, 0.008, L * 0.085, sx * W * (0.17 + i * 0.045), noseY + 0.016, L * 0.28, mats.trim);
          vent.rotation.x = -0.10;
        }
      }
    }
    if (isVan || isBig || isPickup) {
      // Practical cars receive a real-looking sill/step rather than a floating
      // body: it is especially visible on the Bolan, Pajero and Hilux.
      for (const sx of [-1, 1]) addBox(parent, 0.10, 0.026, L * 0.42, sx * (W * 0.5 + 0.030), clearance + 0.045, -L * 0.02, mats.trim);
    }
  }

  // Model-specific visual & silhouette recipes for all 21 Pakistani classics
  // Global chassis equivalents:
  //   fx: Alto SS80 | mehran: Alto CA71/SB308 | khyber: Cultus SA310 | swift: Swift EA/SF413
  //   starlet: EP80 | city95: City SX8 | bolan: Carry ST90 | potohar: Jimny SJ410
  //   hilux: N80 | margalla: Swift Sedan SF413 | civic95: EG8 | civic96: EK
  //   corolla: AE101 | sunny: Sentra B13 | lancer: CB/CD | pajero: L040/V20
  //   merc70: W114 | accord: CB7 | e30: E30 | w123: W123 | audi100: C3
  const MODEL_PROFILES = {
    fx:       { nose: 'fx',      tail: 'hatch',   belt: 0.54,  noseY: 0.455,tailY: 0.55, cabW: 0.85, rF: 0.07, rR: -0.38, bF: 0.24, bR: -0.46, bumpers: 'black',   trim: 'black',  wheels: 'steel',  rearWiper: false },
    mehran:   { nose: 'mehran',  tail: 'hatch',   belt: 0.56,  noseY: 0.495,tailY: 0.565,cabW: 0.86, rF: 0.10, rR: -0.36, bF: 0.26, bR: -0.45, bumpers: 'black',   trim: 'black',  wheels: 'steel',  rearWiper: true  },
    khyber:   { nose: 'khyber',  tail: 'hatch',   belt: 0.55,  noseY: 0.48, tailY: 0.55, cabW: 0.87, rF: 0.12, rR: -0.37, bF: 0.26, bR: -0.46, bumpers: 'black',   trim: 'black',  wheels: 'steel',  spoiler: 'hatchLip', rearWiper: true },
    swift:    { nose: 'swift',   tail: 'hatch',   belt: 0.52,  noseY: 0.43, tailY: 0.545,cabW: 0.84, rF: 0.08, rR: -0.34, bF: 0.30, bR: -0.44, bumpers: 'body',    trim: 'black',  wheels: 'alloy',  spoiler: 'hatchLip', fogLamps: true, rearWiper: true },
    starlet:  { nose: 'starlet', tail: 'hatch',   belt: 0.54,  noseY: 0.455,tailY: 0.555,cabW: 0.85, rF: 0.10, rR: -0.36, bF: 0.27, bR: -0.45, bumpers: 'body',    trim: 'black',  wheels: 'alloy',  spoiler: 'hatchLip', rearWiper: true },
    city95:   { nose: 'city95',  tail: 'sedan',   belt: 0.535, noseY: 0.445,tailY: 0.545,cabW: 0.85, rF: 0.13, rR: -0.20, bF: 0.30, bR: -0.35, bumpers: 'body',    trim: 'black',  wheels: 'alloy' },
    bolan:    { nose: 'bolan',   tail: 'tall',    belt: 0.52,  noseY: 0.48, tailY: 0.54, cabW: 0.96, rF: 0.41, rR: -0.45, bF: 0.48, bR: -0.48, bumpers: 'black',   trim: 'black',  wheels: 'steel',  roofRack: 'basket', slidingTrack: true },
    potohar:  { nose: 'potohar', tail: 'tall',    belt: 0.57,  noseY: 0.56, tailY: 0.57, cabW: 0.88, rF: 0.14, rR: -0.44, bF: 0.21, bR: -0.47, bumpers: 'black',   trim: 'black',  wheels: 'steel',  roofRack: 'bars', spareTire: true, flares: true, mudflaps: true },
    hilux:    { nose: 'hilux',   tail: 'tall',    belt: 0.56,  noseY: 0.52, tailY: 0.55, cabW: 0.86, rF: 0.14, rR: -0.06, bF: 0.27, bR: -0.09, bumpers: 'chrome',  trim: 'chrome', wheels: 'steel',  rollBar: true, flares: true, mudflaps: true },
    margalla: { nose: 'margalla',tail: 'sedan',   belt: 0.545, noseY: 0.465,tailY: 0.54, cabW: 0.84, rF: 0.13, rR: -0.21, bF: 0.28, bR: -0.34, bumpers: 'body',    trim: 'black',  wheels: 'alloy' },
    civic95:  { nose: 'civic95', tail: 'civic95', belt: 0.505, noseY: 0.415,tailY: 0.53, cabW: 0.83, rF: 0.10, rR: -0.22, bF: 0.31, bR: -0.36, bumpers: 'body',    trim: 'black',  wheels: 'alloy',  dualExhaust: true, fogLamps: true },
    civic96:  { nose: 'civic96', tail: 'civic96', belt: 0.525, noseY: 0.44, tailY: 0.54, cabW: 0.84, rF: 0.12, rR: -0.21, bF: 0.29, bR: -0.35, bumpers: 'body',    trim: 'black',  wheels: 'alloy',  spoiler: 'lip', dualExhaust: true, fogLamps: true },
    corolla:  { nose: 'corolla', tail: 'corolla', belt: 0.545, noseY: 0.46, tailY: 0.54, cabW: 0.84, rF: 0.14, rR: -0.21, bF: 0.29, bR: -0.35, bumpers: 'body',    trim: 'chrome', wheels: 'alloy' },
    sunny:    { nose: 'sunny',   tail: 'sedan',   belt: 0.545, noseY: 0.465,tailY: 0.54, cabW: 0.84, rF: 0.14, rR: -0.20, bF: 0.28, bR: -0.34, bumpers: 'body',    trim: 'chrome', wheels: 'alloy' },
    lancer:   { nose: 'lancer',  tail: 'sedan',   belt: 0.525, noseY: 0.435,tailY: 0.54, cabW: 0.83, rF: 0.12, rR: -0.21, bF: 0.29, bR: -0.35, bumpers: 'body',    trim: 'black',  wheels: 'rally',  spoiler: 'wing', dualExhaust: true, fogLamps: true },
    pajero:   { nose: 'pajero',  tail: 'tall',    belt: 0.55,  noseY: 0.53, tailY: 0.56, cabW: 0.90, rF: 0.13, rR: -0.44, bF: 0.25, bR: -0.47, bumpers: 'chrome',  trim: 'chrome', wheels: 'alloy',  roofRack: 'rails', bullBar: true, spareTire: true, flares: true, runningBoards: true, mudflaps: true, rearWiper: true },
    merc70:   { nose: 'merc70',  tail: 'merc',    belt: 0.55,  noseY: 0.54, tailY: 0.535,cabW: 0.81, rF: 0.11, rR: -0.20, bF: 0.25, bR: -0.32, bumpers: 'chrome',  trim: 'chrome', wheels: 'chrome' },
    accord:   { nose: 'accord',  tail: 'corolla', belt: 0.51,  noseY: 0.42, tailY: 0.53, cabW: 0.84, rF: 0.12, rR: -0.22, bF: 0.30, bR: -0.35, bumpers: 'body',    trim: 'chrome', wheels: 'alloy',  dualExhaust: true, fogLamps: true },
    e30:      { nose: 'e30',     tail: 'e30',     belt: 0.53,  noseY: 0.47, tailY: 0.535,cabW: 0.81, rF: 0.09, rR: -0.22, bF: 0.24, bR: -0.32, bumpers: 'chrome',  trim: 'chrome', wheels: 'mesh',   spoiler: 'lip', sharkNose: true, dualExhaust: true, fogLamps: true },
    w123:     { nose: 'w123',    tail: 'merc',    belt: 0.55,  noseY: 0.52, tailY: 0.54, cabW: 0.84, rF: 0.13, rR: -0.20, bF: 0.27, bR: -0.33, bumpers: 'chrome',  trim: 'chrome', wheels: 'chrome' },
    audi100:  { nose: 'audi100', tail: 'audi100', belt: 0.525, noseY: 0.435,tailY: 0.545,cabW: 0.85, rF: 0.13, rR: -0.24, bF: 0.32, bR: -0.39, bumpers: 'body',    trim: 'chrome', wheels: 'aero',   dualExhaust: true }
  };

  function buildTrafficBox(colorHex, kind, high) {
    const THREE = window.THREE;
    const shMats = getSharedMats();
    const g = new THREE.Group();
    const isBus = kind === 'bus';
    const isTruck = kind === 'truck';
    const isRick = kind === 'rickshaw';
    const W = isBus ? 2.55 : isTruck ? 2.48 : isRick ? 1.28 : 1.72;
    const L = isBus ? 7.8 : isTruck ? 6.6 : isRick ? 2.55 : 4.05;
    const H = isBus ? 3.05 : isTruck ? 3.2 : isRick ? 1.72 : 1.82;

    if (!isBus && !isTruck && !isRick) {
      return buildCar({ id: 'bolan', body: 'van', dims: [3.4, 1.48, 1.82], year: 1994 }, colorHex, { detail: 'race' });
    }

    const col = new THREE.Color(colorHex || (isBus ? '#c94038' : isTruck ? '#7f242c' : '#1d7d4f'));
    if (col.convertSRGBToLinear) col.convertSRGBToLinear();
    const accCol = new THREE.Color(isTruck ? '#e6b53c' : isRick ? '#f2c842' : '#f0e7cf');
    if (accCol.convertSRGBToLinear) accCol.convertSRGBToLinear();

    const mats = {
      body: new THREE.MeshStandardMaterial({ color: col, metalness: isRick ? 0.18 : 0.36, roughness: isRick ? 0.48 : 0.34 }),
      accent: new THREE.MeshStandardMaterial({ color: accCol, metalness: 0.2, roughness: 0.42 }),
      glass: shMats.glassDark,
      trim: shMats.trim,
      rubber: shMats.rubber,
      rubberDark: shMats.rubberDark,
      rim: shMats.rimSteel,
      chrome: shMats.chrome,
      disc: shMats.disc,
      caliper: shMats.caliper,
      head: new THREE.MeshStandardMaterial({ color: 0xfff4d4, emissive: 0xffe2a0, emissiveIntensity: 0.85, roughness: 0.15 }),
      amber: new THREE.MeshStandardMaterial({ color: 0xffa62e, emissive: 0xff8210, emissiveIntensity: 0.5, roughness: 0.22 }),
      brake: new THREE.MeshStandardMaterial({ color: 0xc92222, emissive: 0xff2820, emissiveIntensity: 0.72, roughness: 0.2 }),
      plate: getPlateMaterial(isBus ? 'LHR-B' : isTruck ? 'PK-T' : 'KHI-R')
    };

    // Soft radial-gradient contact shadow
    const sh = new THREE.Mesh(getUnitPlane(), shMats.shadow);
    sh.scale.set(W * 1.48, L * 1.24, 1);
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);

    const wheels = [];
    let wr = 0.48;

    if (isBus) {
      g.add(makeExtrudedSideShape([[-L / 2, 0.42], [L / 2, 0.42], [L / 2, 2.74], [L / 2 - 0.18, H], [-L / 2 + 0.1, H], [-L / 2, 2.74]], W, 0.06, mats.body, high));
      // Window band + cream/gold livery stripe + window pillar dividers
      addBox(g, W + 0.04, 0.90, L * 0.92, 0, 2.02, 0, mats.glass);
      addBox(g, W + 0.06, 0.16, L * 0.98, 0, 1.46, 0, mats.accent);
      addBox(g, W + 0.055, 0.06, L * 0.98, 0, 0.92, 0, mats.accent);
      for (let i = -2; i <= 2; i++) {
        addBox(g, W + 0.055, 0.92, 0.09, 0, 2.02, i * (L * 0.17), mats.body);
      }
      // Front destination board & windshield
      addBox(g, W * 0.88, 0.94, 0.06, 0, 2.02, L / 2 + 0.03, mats.glass);
      addBox(g, W * 0.62, 0.22, 0.07, 0, 2.66, L / 2 + 0.02, mats.trim);
      // Roof luggage rack + rails
      addBox(g, W * 0.84, 0.14, L * 0.56, 0, H + 0.08, -L * 0.08, mats.trim);
      addBox(g, W * 0.72, 0.22, L * 0.26, 0, H + 0.22, -L * 0.12, mats.accent);
      // Side mirrors + front/rear lamps + roof markers
      for (const sx of [-1, 1]) {
        addBox(g, 0.12, 0.30, 0.10, sx * (W / 2 + 0.16), 2.05, L / 2 - 0.12, mats.trim);
        addBox(g, 0.36, 0.20, 0.06, sx * W * 0.35, 0.95, -L / 2 - 0.02, mats.brake);
        addBox(g, 0.36, 0.20, 0.06, sx * W * 0.35, 0.95, L / 2 + 0.03, mats.head);
        addBox(g, 0.14, 0.12, 0.06, sx * W * 0.42, H - 0.12, L / 2 + 0.02, mats.amber);
      }
      addBox(g, 0.58, 0.18, 0.04, 0, 0.72, -L / 2 - 0.02, mats.plate);
      addBox(g, 0.58, 0.18, 0.04, 0, 0.72, L / 2 + 0.05, mats.plate);
      // Illuminated amber destination header + side clearance markers + rear exhaust
      addBox(g, W * 0.54, 0.12, 0.04, 0, 2.66, L / 2 + 0.055, mats.amber);
      for (const sx of [-1, 1]) {
        for (const mz of [-L * 0.34, 0, L * 0.34]) {
          addBox(g, 0.05, 0.09, 0.14, sx * (W / 2 + 0.03), 1.48, mz, mats.amber);
        }
      }
      const busExh = new THREE.Mesh(getCylGeo(0.055, 0.055, 0.32, 10), mats.chrome);
      busExh.rotation.x = Math.PI / 2;
      busExh.position.set(W * 0.34, 0.42, -L / 2 - 0.12);
      g.add(busExh);
      addBox(g, W * 1.02, 0.24, 0.18, 0, 0.52, -L / 2 - 0.04, mats.trim);
      addBox(g, W * 1.02, 0.24, 0.18, 0, 0.52, L / 2 + 0.04, mats.trim);
      for (const sx of [-1, 1]) {
        wheels.push(addWheel(g, sx * (W / 2 - 0.16), 0.48, L * 0.30, 0.48, 0.28, 'steel', mats, false));
        wheels.push(addWheel(g, sx * (W / 2 - 0.16), 0.48, -L * 0.28, 0.48, 0.32, 'steel', mats, false));
      }
    } else if (isTruck) {
      // Bedford-style Pakistani truck art cargo box + sculpted cab + tall ornate taj crown!
      g.add(makeExtrudedSideShape([[0.75, 0.46], [L / 2, 0.46], [L / 2, 1.48], [L * 0.35, 1.62], [L * 0.24, 2.28], [0.8, 2.32]], W * 0.88, 0.06, mats.accent, high));
      // Cab windshield + side windows + chrome grille
      addBox(g, W * 0.78, 0.62, 0.06, 0, 1.86, L * 0.29, mats.glass);
      addBox(g, W * 0.90, 0.54, 0.66, 0, 1.88, L * 0.18, mats.glass);
      addBox(g, W * 0.62, 0.46, 0.06, 0, 1.05, L / 2 + 0.03, mats.chrome);
      // Decorative folk-art painted cargo body (cached material!)
      if (!TRUCK_ART_MAT) {
        TRUCK_ART_MAT = markShared(new THREE.MeshStandardMaterial({ map: getTruckArtTexture(), roughness: 0.48, metalness: 0.12 }));
      }
      addBox(g, W, 2.38, L * 0.64, 0, 1.86, -L * 0.18, TRUCK_ART_MAT);
      addBox(g, W + 0.06, 0.22, L * 0.66, 0, 3.00, -L * 0.18, mats.accent);
      // Iconic multi-tier raised painted truck crown (taj) above cab
      addBox(g, W * 0.90, 0.58, 0.48, 0, 2.66, 1.25, mats.accent);
      addBox(g, W * 0.66, 0.28, 0.42, 0, 3.08, 1.25, mats.body);
      addBox(g, W * 0.76, 0.18, 0.08, 0, 2.68, -L / 2 - 0.02, mats.accent);
      for (const sx of [-1, 1]) {
        addBox(g, 0.34, 0.20, 0.06, sx * W * 0.36, 0.98, -L / 2 - 0.02, mats.brake);
        addBox(g, 0.28, 0.20, 0.06, sx * W * 0.34, 0.98, L / 2 + 0.03, mats.head);
        addBox(g, 0.16, 0.12, 0.06, sx * W * 0.40, 2.86, 1.48, mats.amber);
      }
      addBox(g, 0.56, 0.18, 0.04, 0, 0.72, -L / 2 - 0.02, mats.plate);
      addBox(g, 0.56, 0.18, 0.04, 0, 0.72, L / 2 + 0.055, mats.plate);
      // Cab side mirrors, rear rubber mudflaps & decorative hanging chrome chains
      for (const sx of [-1, 1]) {
        addBox(g, 0.10, 0.28, 0.08, sx * (W * 0.44 + 0.14), 1.86, L * 0.24, mats.trim);
        addBox(g, 0.38, 0.34, 0.04, sx * (W / 2 - 0.22), 0.34, -L * 0.36, mats.rubberDark);
      }
      for (let ci = -3; ci <= 3; ci++) {
        addBox(g, 0.03, 0.24, 0.03, ci * (W * 0.12), 0.38, -L / 2 - 0.06, mats.chrome);
      }
      addBox(g, W * 1.02, 0.24, 0.2, 0, 0.58, -L / 2 - 0.04, mats.trim);
      addBox(g, W * 0.98, 0.22, 0.2, 0, 0.56, L / 2 + 0.04, mats.chrome);
      for (const sx of [-1, 1]) {
        wheels.push(addWheel(g, sx * (W / 2 - 0.16), 0.48, L * 0.29, 0.48, 0.28, 'steel', mats, false));
        wheels.push(addWheel(g, sx * (W / 2 - 0.16), 0.48, -L * 0.26, 0.48, 0.34, 'steel', mats, false));
      }
    } else {
      // Classic green-and-yellow Pakistani 3-wheeler auto-rickshaw!
      wr = 0.22;
      g.add(makeExtrudedSideShape([[-L / 2, 0.25], [L * 0.34, 0.25], [L * 0.49, 0.58], [L * 0.28, 1.06], [-L * 0.44, 1.06], [-L / 2, 0.72]], W, 0.04, mats.body, high));
      // Yellow canopy roof + chrome front guard
      addBox(g, W * 0.94, 0.64, L * 0.68, 0, 1.38, -0.18, mats.accent);
      addBox(g, W * 0.86, 0.36, 0.06, 0, 1.36, -0.18 - L * 0.35, mats.glass);
      addBox(g, W * 0.86, 0.44, 0.06, 0, 1.32, -0.18 + L * 0.35, mats.glass);
      addBox(g, W * 0.76, 0.06, 0.06, 0, 0.44, L / 2 + 0.04, mats.chrome);
      // Bright canopy trim stripe, front amber turn-signal pods, handlebar mirrors & rear mudflaps
      addBox(g, W * 0.96, 0.06, L * 0.69, 0, 1.09, -0.18, mats.chrome);
      for (const sx of [-1, 1]) {
        addBox(g, 0.18, 0.12, 0.05, sx * W * 0.34, 0.66, -L / 2 - 0.02, mats.brake);
        addBox(g, 0.09, 0.08, 0.06, sx * W * 0.32, 0.68, L / 2 + 0.02, mats.amber);
        addBox(g, 0.08, 0.10, 0.04, sx * W * 0.44, 1.12, L * 0.24, mats.chrome);
        addBox(g, 0.18, 0.14, 0.03, sx * W * 0.44, 0.18, -L * 0.42, mats.rubberDark);
      }
      const rHead = new THREE.Mesh(getCylGeo(0.11, 0.11, 0.08, 12), mats.head);
      rHead.rotation.x = Math.PI / 2; rHead.position.set(0, 0.66, L / 2 + 0.02); g.add(rHead);
      addBox(g, 0.32, 0.12, 0.04, 0, 0.42, -L / 2 - 0.02, mats.plate);
      wheels.push(addWheel(g, 0, 0.22, L * 0.35, 0.22, 0.16, 'steel', mats, false));
      wheels.push(addWheel(g, -W * 0.45, 0.22, -L * 0.32, 0.22, 0.16, 'steel', mats, false));
      wheels.push(addWheel(g, W * 0.45, 0.22, -L * 0.32, 0.22, 0.16, 'steel', mats, false));
    }
    g.userData = { brakeMats: [mats.brake], headMats: [mats.head], wheels, wheelR: wr, width: W, len: L, hgt: H };
    return g;
  }

  function buildCar(car, colorHex, opts) {
    car = car || {};
    opts = opts || {};
    const high = opts.detail !== 'race';
    const THREE = window.THREE;
    const shMats = getSharedMats();
    const cfg = (window.NFSCar2D && window.NFSCar2D.cfg) ? window.NFSCar2D.cfg(car) : {};
    const id = car.id || 'sedan';
    const bodyType = car.body || 'sedan';
    const dims = car.dims || [4.15, 1.68, 1.38];
    const L = Math.max(2.6, Number(dims[0]) || 4.15);
    const W = Math.max(1.2, Number(dims[1]) || 1.68);
    const H = Math.max(1.1, Number(dims[2]) || 1.38);

    const prof = MODEL_PROFILES[id] || {};
    const isBig = bodyType === 'suv' || bodyType === 'jeep';
    const isVan = bodyType === 'van';
    const isPickup = bodyType === 'pickup';
    const isHatch = bodyType === 'hatch';
    const isSport = !!(prof.dualExhaust || id === 'civic95' || id === 'civic96' || id === 'e30' || id === 'audi100' || id === 'accord' || id === 'lancer');
    const isMerc = id === 'merc70' || id === 'w123';

    const paintHex = colorHex || (car.colors && car.colors[0]) || '#d8d4c8';
    const paintCol = new THREE.Color(paintHex);
    if (paintCol.convertSRGBToLinear) paintCol.convertSRGBToLinear();

    const paintMat = high && THREE.MeshPhysicalMaterial
      ? new THREE.MeshPhysicalMaterial({
          color: paintCol,
          metalness: 0.46,
          roughness: 0.20,
          clearcoat: 0.94,
          clearcoatRoughness: 0.08,
          bumpMap: getFlakeTexture(),
          bumpScale: 0.0022
        })
      : new THREE.MeshStandardMaterial({ color: paintCol, metalness: 0.48, roughness: 0.25 });

    const wStyle = prof.wheels || cfg.wheels || (isMerc ? 'chrome' : (id === 'fx' || id === 'mehran' || id === 'bolan' || id === 'potohar') ? 'steel' : 'alloy');

    const mats = {
      body: paintMat,
      bodyDark: new THREE.MeshStandardMaterial({ color: paintCol.clone().multiplyScalar(0.55), metalness: 0.40, roughness: 0.36 }),
      glass: shMats.glass,
      trim: shMats.trim,
      trimGloss: shMats.trimGloss,
      seam: shMats.seam,
      chrome: shMats.chrome,
      mirrorGlass: shMats.mirrorGlass,
      rubber: shMats.rubber,
      rubberDark: shMats.rubberDark,
      rim: wStyle === 'steel' ? shMats.rimSteel : wStyle === 'rally' ? shMats.rimGold : shMats.rimAlloy,
      disc: shMats.disc,
      caliper: shMats.caliper,
      reverse: shMats.reverse,
      badgeRed: shMats.badgeRed,
      lamp: new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe4b0, emissiveIntensity: 0.96, roughness: 0.10 }),
      amber: new THREE.MeshStandardMaterial({ color: 0xffa62e, emissive: 0xff8210, emissiveIntensity: 0.55, roughness: 0.20 }),
      brake: new THREE.MeshStandardMaterial({ color: 0x91060a, emissive: 0xff0402, emissiveIntensity: opts.isPlayer ? 0.48 : 0.52, roughness: 0.36, envMapIntensity: 0.12 }),
      plate: getPlateMaterial(makePlateText(car)),
      well: shMats.well
    };

    const bumpKind = prof.bumpers || cfg.bumpers || (isMerc || id === 'e30' ? 'chrome' : (isHatch && id !== 'swift' && id !== 'starlet') || isVan ? 'black' : 'body');
    const bumperMat = bumpKind === 'chrome' ? mats.chrome : bumpKind === 'black' ? mats.trim : mats.bodyDark;
    const accentTrimMat = (prof.trim === 'chrome' || isMerc || id === 'e30') ? mats.chrome : mats.trim;

    const g = new THREE.Group();
    const wr = Math.min(isBig ? 0.39 : 0.33, Math.max(0.24, H * (cfg.wr || 0.20)));
    const clearance = isBig ? wr * 0.62 : isVan ? wr * 0.50 : isPickup ? wr * 0.58 : wr * 0.43;
    const beltY = H * (prof.belt || (isBig ? 0.58 : isVan ? 0.58 : isPickup ? 0.57 : isSport ? 0.525 : 0.55));
    const noseY = H * (prof.noseY || (isVan ? 0.52 : isBig ? 0.55 : isMerc ? 0.53 : isSport ? 0.44 : 0.47));
    const tailY = H * (prof.tailY || (isVan ? 0.58 : isBig ? 0.58 : isHatch ? 0.55 : 0.54));
    const cabW = W * (prof.cabW || (isVan ? 0.93 : isBig ? 0.90 : 0.84));

    // Soft radial-gradient contact shadow quad for race mode (showroom has its own turntable shadows)
    if (!high) {
      const sh = new THREE.Mesh(getUnitPlane(), shMats.shadow);
      sh.scale.set(W * 1.54, L * 1.28, 1);
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);
    }

    // 1. SCULPTED LOWER BODY (multi-point extruded side profile with rounded bevels)
    const bevel = high ? 0.052 : 0.032;
    const noseExt = bevel * 0.85;
    const lowerPts = isVan ? [
      [-L / 2, clearance + 0.02], [L / 2, clearance + 0.02],
      [L / 2, noseY], [L * 0.44, beltY], [-L * 0.48, beltY], [-L / 2, tailY]
    ] : isBig ? [
      [-L / 2, clearance + 0.04], [L / 2, clearance + 0.04],
      [L / 2, noseY - 0.03], [L * 0.46, noseY + 0.025], [L * 0.27, beltY],
      [-L * 0.47, beltY], [-L / 2, tailY - 0.02]
    ] : isPickup ? [
      [-L / 2, clearance + 0.04], [L / 2, clearance + 0.04],
      [L / 2, noseY - 0.04], [L * 0.44, noseY], [L * 0.26, beltY],
      [-L / 2 + 0.06, beltY - 0.01], [-L / 2, beltY - 0.03]
    ] : [
      [-L / 2, clearance + 0.02], [L / 2 - 0.04, clearance + 0.02],
      [L / 2, clearance + 0.14], [L / 2, noseY - 0.025],
      [L * 0.44, noseY + 0.028], [L * 0.27, beltY],
      [-L * 0.34, beltY], [-L * 0.48, tailY], [-L / 2, tailY - 0.045]
    ];
    // Iconic BMW E30 forward-slanting shark nose
    if (prof.sharkNose) {
      lowerPts[2] = [L / 2 + 0.035, noseY - 0.02];
      lowerPts[1] = [L / 2 - 0.08, clearance + 0.02];
    }
    const lowerMesh = makeExtrudedSideShape(lowerPts, W, bevel, mats.body, high);
    g.add(lowerMesh);

    // Dark underbody floor pan & rocker skirts (prevents any light leak under chassis)
    addBox(g, W * 0.94, 0.06, L * 0.86, 0, clearance + 0.025, 0, mats.well);
    addBox(g, W * 0.995, 0.085, L * 0.68, 0, clearance + 0.038, 0, mats.trim);
    // Sculpted side rub strip molding
    for (const sx of [-1, 1]) {
      addBox(g, 0.022, isMerc ? 0.038 : 0.028, L * 0.78, sx * (W / 2 + 0.003), clearance + (beltY - clearance) * 0.42, 0, accentTrimMat);
    }

    // 2. SCULPTED GREENHOUSE / CABIN (extruded per-model pillar rake!)
    const rF = L * (prof.rF != null ? prof.rF : (isVan ? 0.38 : isPickup ? 0.14 : isHatch ? 0.10 : isSport ? 0.12 : 0.14));
    const rR = L * (prof.rR != null ? prof.rR : (isVan ? -0.44 : isHatch ? -0.36 : isBig ? -0.43 : isPickup ? -0.05 : -0.21));
    const bF = L * (prof.bF != null ? prof.bF : (isVan ? 0.46 : isPickup ? 0.27 : 0.285));
    const bR = L * (prof.bR != null ? prof.bR : (isVan ? -0.47 : isHatch ? -0.45 : isBig ? -0.46 : isPickup ? -0.07 : -0.35));
    const cabPts = [
      [bR, beltY - 0.03], [rR, H - 0.022], [(rR + rF) / 2, H], [rF, H - 0.022], [bF, beltY - 0.03]
    ];
    g.add(makeExtrudedSideShape(cabPts, cabW, high ? 0.042 : 0.025, mats.body, high));

    // Side glasshouse wrapped cleanly inside the pillars
    const glassPts = [
      [bR + 0.06, beltY + 0.025], [rR + 0.05, H - 0.065], [rF - 0.05, H - 0.065], [bF - 0.07, beltY + 0.025]
    ];
    g.add(makeExtrudedSideShape(glassPts, cabW + 0.028, 0.008, mats.glass, false));

    // Crisp B-pillar (and C/D-pillar dividers for vans/SUVs).  These must
    // live at the *outer* window edges: a single box across the full cabin
    // reads as a floating grey bulkhead through the glass in the showroom.
    const cabH = Math.max(0.25, H - beltY);
    if (!isPickup) {
      const bz = (bR + bF) * 0.50;
      for (const sx of [-1, 1]) {
        addBox(g, 0.026, cabH * 0.86, 0.06, sx * (cabW * 0.5 + 0.012), beltY + cabH * 0.43, bz, mats.trim);
      }
    }
    if (isVan || isBig) {
      for (const sx of [-1, 1]) {
        addBox(g, 0.024, cabH * 0.86, 0.055, sx * (cabW * 0.5 + 0.012), beltY + cabH * 0.43, bR + (bF - bR) * 0.24, mats.trim);
      }
    }
    // Chrome/dark window sill belt trim in high detail
    if (high) {
      const sillLen = Math.max(0.4, (bF - bR) * 0.86);
      const sillZ = (bF + bR) * 0.5;
      addBox(g, cabW + 0.046, 0.02, sillLen, 0, beltY + 0.015, sillZ, accentTrimMat);
    }

    // Flush-fitted front windshield & rear glass (exact vector slope)
    const addSlopedGlass = (zTop, zBot, yTop, yBot, wScale, zOffset) => {
      const dz = zBot - zTop, dy = yTop - yBot;
      const len = Math.max(0.15, Math.hypot(dz, dy) * 0.82);
      const midZ = (zTop + zBot) / 2 + zOffset;
      const midY = (yTop + yBot) / 2;
      const m = addBox(g, cabW * wScale, len, 0.024, 0, midY, midZ, mats.glass);
      m.rotation.x = Math.atan2(-dz, dy);
    };
    addSlopedGlass(rF, bF, H - 0.045, beltY + 0.05, 0.86, 0.032);
    addSlopedGlass(rR, bR, H - 0.045, beltY + 0.05, 0.84, -0.032);

    // Windshield wipers & panel seam lines in high detail mode
    if (high) {
      for (const ox of [-0.20, 0.18]) {
        const wp = addBox(g, W * 0.24, 0.016, 0.024, ox * W, beltY + 0.048, bF + 0.032, mats.trim);
        wp.rotation.z = 0.09;
      }
      if (prof.rearWiper) {
        const rwp = addBox(g, W * 0.22, 0.016, 0.024, 0.04, beltY + 0.055, bR - 0.034, mats.trim);
        rwp.rotation.z = -0.10;
      }
      // Subtle vertical door shut-lines & hood/trunk creases
      const doorH = Math.max(0.20, beltY - clearance - 0.12);
      const doorY = clearance + 0.08 + doorH * 0.5;
      for (const sx of [-1, 1]) {
        const sxPos = sx * (W / 2 + 0.004);
        addBox(g, 0.008, doorH, 0.012, sxPos, doorY, bF - 0.04, mats.seam);
        if (!isPickup) addBox(g, 0.008, doorH, 0.012, sxPos, doorY, (bF + bR) * 0.50, mats.seam);
        addBox(g, 0.008, doorH * 0.72, 0.012, sxPos, doorY + doorH * 0.12, bR + 0.05, mats.seam);
      }
      // Hood power dome / seam lines on non-vans
      if (!isVan) {
        const hoodLen = Math.max(0.3, L * 0.44 - bF);
        const hoodZ = (L * 0.44 + bF) * 0.5;
        const hoodY = (noseY + beltY) * 0.5 + 0.015;
        for (const sx of [-1, 1]) {
          addBox(g, 0.01, 0.008, hoodLen, sx * cabW * 0.44, hoodY, hoodZ, mats.seam);
        }
      }
    }

    // Layer a readable exterior surface treatment over every chassis.  This
    // pass is intentionally shared by player and rivals, so traffic around
    // the player no longer looks like a fleet of unbroken low-poly shells.
    addSurfaceDetailPass(g, {
      id, L, W, H, cabW, beltY, clearance, bF, bR, rF, rR, noseY, high,
      isVan, isBig, isPickup, isSport, isMerc, accentTrimMat, mats
    });

    // Pickup open bed + chrome roll bar (Hilux)
    if (isPickup) {
      const bedLen = L * 0.42;
      const bedZ = -L / 2 + bedLen / 2;
      addBox(g, W * 0.86, 0.04, bedLen - 0.06, 0, beltY + 0.015, bedZ, mats.trim);
      for (const sx of [-1, 1]) {
        addBox(g, 0.075, 0.15, bedLen, sx * (W / 2 - 0.04), beltY + 0.065, bedZ, mats.body, high);
        addBox(g, 0.085, 0.025, bedLen, sx * (W / 2 - 0.04), beltY + 0.142, bedZ, mats.trim);
      }
      addBox(g, W, 0.15, 0.075, 0, beltY + 0.065, -L / 2 + 0.04, mats.body, high);
      addBox(g, 0.18, 0.04, 0.03, 0, beltY + 0.05, -L / 2 - 0.005, mats.chrome);
      if (prof.rollBar) {
        const rbZ = bR - 0.14;
        addBox(g, cabW * 0.88, 0.05, 0.05, 0, H - 0.04, rbZ, mats.chrome, high);
        for (const sx of [-1, 1]) {
          addBox(g, 0.05, H - beltY, 0.05, sx * cabW * 0.42, (H + beltY) * 0.5 - 0.02, rbZ, mats.chrome, high);
          const strut = addBox(g, 0.045, 0.045, bedLen * 0.45, sx * cabW * 0.42, beltY + (H - beltY) * 0.42, rbZ - bedLen * 0.2, mats.chrome);
          strut.rotation.x = 0.48;
        }
      }
    }

    // 3. BODY-SPECIFIC EXTERIOR TRIM (mirrors, handles, sliding rail, spoilers, roof racks, bull bars)
    for (const sx of [-1, 1]) {
      // Sculpted wing mirror on stalk + reflective glass face in high detail
      addBox(g, 0.06, 0.03, 0.04, sx * (W / 2 + 0.02), beltY + 0.06, bF - 0.12, mats.trim);
      const mir = addBox(g, 0.125, 0.082, 0.09, sx * (W / 2 + 0.078), beltY + 0.075, bF - 0.13, bumpKind === 'black' ? mats.trim : mats.body, high);
      mir.rotation.y = sx * -0.15;
      if (high) {
        addBox(g, 0.10, 0.062, 0.01, sx * (W / 2 + 0.078), beltY + 0.075, bF - 0.176, mats.mirrorGlass);
        // Door handles
        const hz = beltY - 0.105;
        const hMat = accentTrimMat === mats.chrome ? mats.chrome : mats.trim;
        addBox(g, 0.024, 0.028, 0.12, sx * (W / 2 + 0.006), hz, isPickup ? 0.12 : 0.05, hMat);
        if (!isPickup && !isBig) addBox(g, 0.024, 0.028, 0.12, sx * (W / 2 + 0.006), hz, -0.82, hMat);
      }
      // Bolan sliding-door track rail
      if (prof.slidingTrack) {
        addBox(g, 0.024, 0.032, L * 0.42, sx * (W / 2 + 0.006), beltY - 0.16, -L * 0.16, mats.trim);
      }
      // Pajero side running boards
      if (prof.runningBoards) {
        addBox(g, 0.14, 0.04, L * 0.48, sx * (W / 2 + 0.06), clearance + 0.03, 0.02, mats.trim, high);
      }
    }

    // Spoilers
    if (prof.spoiler === 'lip') {
      addBox(g, W * 0.88, 0.05, 0.14, 0, tailY + 0.048, -L / 2 + 0.14, id === 'e30' ? mats.trim : mats.body, high);
    } else if (prof.spoiler === 'wing') {
      addBox(g, W * 0.90, 0.045, 0.16, 0, tailY + 0.12, -L / 2 + 0.14, mats.body, high);
      for (const sx of [-1, 1]) addBox(g, 0.05, 0.11, 0.12, sx * W * 0.34, tailY + 0.06, -L / 2 + 0.14, mats.body, high);
    } else if (prof.spoiler === 'hatchLip') {
      addBox(g, cabW * 0.92, 0.045, 0.12, 0, H - 0.01, rR - 0.04, mats.trim);
    }

    // Authentic roof racks & rails (Pajero, Potohar, Bolan)
    if (prof.roofRack === 'rails') {
      for (const sx of [-1, 1]) addBox(g, 0.048, 0.058, L * 0.46, sx * cabW * 0.38, H + 0.03, -0.28, mats.trim);
      addBox(g, cabW * 0.78, 0.03, 0.045, 0, H + 0.055, -0.05, mats.trim);
      addBox(g, cabW * 0.78, 0.03, 0.045, 0, H + 0.055, -0.65, mats.trim);
    } else if (prof.roofRack === 'basket') {
      // Classic Bolan Pakistani chrome/black roof luggage basket
      const rkL = L * 0.56, rkW = cabW * 0.82;
      for (const sx of [-1, 1]) addBox(g, 0.035, 0.08, rkL, sx * rkW * 0.5, H + 0.06, -0.10, mats.chrome);
      for (const sz of [-0.5, 0, 0.5]) addBox(g, rkW, 0.035, 0.035, 0, H + 0.045, -0.10 + sz * rkL, mats.chrome);
    } else if (prof.roofRack === 'bars') {
      for (const sz of [-0.35, 0.10]) addBox(g, cabW * 0.84, 0.035, 0.045, 0, H + 0.035, sz * L, mats.trim);
    }

    // Bull bar + auxiliary fog lamps (Pajero)
    if (prof.bullBar) {
      addBox(g, W * 0.90, 0.065, 0.07, 0, clearance + 0.38, L / 2 + 0.13, mats.chrome, high);
      addBox(g, W * 0.78, 0.045, 0.06, 0, clearance + 0.18, L / 2 + 0.13, mats.chrome, high);
      for (const sx of [-1, 1]) {
        addBox(g, 0.05, 0.36, 0.07, sx * W * 0.28, clearance + 0.24, L / 2 + 0.13, mats.chrome, high);
        const aux = new THREE.Mesh(getCylGeo(0.065, 0.065, 0.04, 14), mats.lamp);
        aux.rotation.x = Math.PI / 2; aux.position.set(sx * W * 0.14, clearance + 0.28, L / 2 + 0.15); g.add(aux);
      }
    }

    // 4. WRAPAROUND BUMPERS, AIR DAM & FOG LAMPS
    const bumpY = clearance + 0.10;
    addBox(g, W * 1.03, 0.15, 0.18, 0, bumpY, L / 2 + 0.03, bumperMat, high);
    addBox(g, W * 1.03, 0.15, 0.18, 0, bumpY, -L / 2 - 0.03, bumperMat, high);
    if (bumpKind === 'chrome') {
      // Rubber bumper overrider strip on chrome classics
      addBox(g, W * 1.04, 0.045, 0.19, 0, bumpY, L / 2 + 0.035, mats.trim);
      addBox(g, W * 1.04, 0.045, 0.19, 0, bumpY, -L / 2 - 0.035, mats.trim);
    }
    // Lower front grille intake
    addBox(g, W * 0.56, 0.075, 0.04, 0, bumpY - 0.04, L / 2 + 0.118, mats.trim);
    if (prof.fogLamps) {
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.11, 0.052, 0.035, sx * W * 0.36, bumpY - 0.025, L / 2 + 0.122, mats.amber);
      }
    }

    // 5. FRONT FACE IDENTITY (100% symmetric, pushed cleanly past bevel expansion!)
    const fz = L / 2 + noseExt + (prof.sharkNose ? 0.036 : 0.008);
    const hy = clearance + (noseY - clearance) * 0.64;
    const nose = prof.nose || id;

    if (nose === 'e30') {
      // BMW E30: quad round headlamps + twin chrome kidney grille
      addBox(g, W * 0.90, 0.145, 0.026, 0, hy, fz - 0.004, mats.trim);
      for (const sx of [-1, 1]) {
        for (const ox of [0.22, 0.34]) {
          const bezel = new THREE.Mesh(getCylGeo(0.072, 0.072, 0.032, high ? 18 : 12), mats.trimGloss);
          bezel.rotation.x = Math.PI / 2; bezel.position.set(sx * W * ox, hy, fz); g.add(bezel);
          const lens = new THREE.Mesh(getCylGeo(0.058, 0.058, 0.038, high ? 18 : 12), mats.lamp);
          lens.rotation.x = Math.PI / 2; lens.position.set(sx * W * ox, hy, fz + 0.008); g.add(lens);
        }
        addBox(g, W * 0.085, 0.08, 0.026, sx * W * 0.44, hy - 0.01, fz + 0.004, mats.amber);
        addBox(g, W * 0.068, 0.175, 0.03, sx * W * 0.052, hy + 0.01, fz + 0.006, mats.chrome);
        addBox(g, W * 0.048, 0.145, 0.034, sx * W * 0.052, hy + 0.01, fz + 0.009, mats.trim);
      }
    } else if (nose === 'merc70' || nose === 'w123') {
      // Mercedes W114 (vertical stacked headlamps!) vs W123 (wide horizontal housings)
      const grW = nose === 'merc70' ? W * 0.26 : W * 0.32;
      const grH = nose === 'merc70' ? 0.30 : 0.26;
      addBox(g, grW, grH, 0.036, 0, hy + 0.03, fz + 0.008, mats.chrome);
      addBox(g, grW * 0.84, grH * 0.82, 0.040, 0, hy + 0.03, fz + 0.012, mats.trim);
      for (let i = -2; i <= 2; i++) addBox(g, 0.012, grH * 0.82, 0.044, i * grW * 0.15, hy + 0.03, fz + 0.014, mats.chrome);
      // Standing 3-pointed Mercedes hood star
      addBox(g, 0.012, 0.055, 0.012, 0, hy + grH * 0.5 + 0.05, fz - 0.01, mats.chrome);
      const star = new THREE.Mesh(getTorusGeo(0.038, 0.006, 8, 18), mats.chrome);
      star.position.set(0, hy + grH * 0.5 + 0.095, fz - 0.01); g.add(star);
      if (high) {
        for (let i = 0; i < 3; i++) {
          const a = Math.PI / 2 + i * (Math.PI * 2 / 3);
          const ray = addBox(g, 0.007, 0.036, 0.007, Math.cos(a) * 0.016, hy + grH * 0.5 + 0.095 + Math.sin(a) * 0.016, fz - 0.01, mats.chrome);
          ray.rotation.z = a - Math.PI / 2;
        }
      }
      for (const sx of [-1, 1]) {
        if (nose === 'merc70') {
          // Iconic W114 vertical stacked glass headlamps
          addBox(g, W * 0.13, 0.25, 0.032, sx * W * 0.37, hy + 0.02, fz + 0.005, mats.chrome);
          addBox(g, W * 0.105, 0.15, 0.038, sx * W * 0.37, hy + 0.055, fz + 0.009, mats.lamp);
          addBox(g, W * 0.105, 0.065, 0.038, sx * W * 0.37, hy - 0.06, fz + 0.009, mats.amber);
        } else {
          // W123 wide horizontal housing with twin round reflector feel + wraparound amber
          addBox(g, W * 0.22, 0.145, 0.032, sx * W * 0.33, hy + 0.01, fz + 0.004, mats.chrome);
          addBox(g, W * 0.19, 0.12, 0.036, sx * W * 0.33, hy + 0.01, fz + 0.008, mats.lamp);
          addBox(g, W * 0.068, 0.12, 0.036, sx * W * 0.45, hy + 0.01, fz + 0.008, mats.amber);
        }
      }
    } else if (nose === 'audi100') {
      // Audi 100 C3: wide slatted black grille + 4 interlocking chrome rings + flush aero lamps
      addBox(g, W * 0.42, 0.12, 0.03, 0, hy - 0.005, fz + 0.005, mats.trim);
      for (let r = -1.5; r <= 1.5; r += 1) {
        const ring = new THREE.Mesh(getTorusGeo(0.028, 0.006, 6, 14), mats.chrome);
        ring.position.set(r * 0.042, hy - 0.005, fz + 0.022);
        g.add(ring);
      }
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.21, 0.11, 0.034, sx * W * 0.33, hy, fz + 0.008, mats.lamp);
        addBox(g, W * 0.065, 0.105, 0.034, sx * W * 0.455, hy, fz + 0.008, mats.amber);
      }
    } else if (nose === 'potohar' || nose === 'bolan') {
      // Iconic round headlamps in wide black bezel grille (Potohar jeep & Bolan microvan)
      addBox(g, W * 0.88, 0.18, 0.03, 0, hy, fz + 0.004, mats.trim);
      for (let s = -2; s <= 2; s++) {
        addBox(g, nose === 'potohar' ? 0.024 : W * 0.34, nose === 'potohar' ? 0.14 : 0.016, 0.036, nose === 'potohar' ? s * W * 0.065 : 0, nose === 'potohar' ? hy : hy + s * 0.028, fz + 0.008, mats.trimGloss);
      }
      for (const sx of [-1, 1]) {
        const hl = new THREE.Mesh(getCylGeo(0.072, 0.072, 0.038, high ? 16 : 10), mats.lamp);
        hl.rotation.x = Math.PI / 2; hl.position.set(sx * W * 0.33, hy, fz + 0.010); g.add(hl);
        addBox(g, W * 0.065, 0.055, 0.034, sx * W * 0.43, hy - 0.05, fz + 0.008, mats.amber);
      }
    } else if (nose === 'civic95' || nose === 'civic96' || nose === 'accord') {
      // Sleek Honda face: minimal slot (EG/Accord) or trapezoidal honeycomb grille (EK) + wide crystal lamps
      const grW = nose === 'civic96' ? W * 0.30 : W * 0.34;
      const grH = nose === 'civic96' ? 0.11 : 0.075;
      addBox(g, grW, grH, 0.03, 0, hy - 0.01, fz + 0.005, mats.trim);
      addBox(g, grW + 0.02, 0.02, 0.034, 0, hy + grH * 0.42, fz + 0.008, mats.chrome);
      addBox(g, 0.055, 0.048, 0.038, 0, hy - 0.01, fz + 0.011, mats.chrome); // Honda H emblem
      for (const sx of [-1, 1]) {
        const lw = nose === 'civic96' ? W * 0.24 : W * 0.22;
        const lh = nose === 'civic96' ? 0.11 : 0.088;
        addBox(g, lw + 0.02, lh + 0.02, 0.03, sx * W * 0.32, hy, fz + 0.004, mats.trim);
        addBox(g, lw, lh, 0.036, sx * W * 0.32, hy, fz + 0.009, mats.lamp);
        addBox(g, W * 0.062, lh, 0.036, sx * W * 0.455, hy, fz + 0.009, mats.amber);
      }
    } else {
      // Corolla, Sunny, Lancer, City, Hilux, Pajero, Suzuki hatches/Margalla
      addBox(g, W * 0.40, 0.13, 0.03, 0, hy - 0.008, fz + 0.005, mats.trim);
      addBox(g, W * 0.38, 0.024, 0.036, 0, hy + 0.006, fz + 0.008, accentTrimMat);
      if (nose === 'lancer') addBox(g, 0.068, 0.058, 0.04, 0, hy, fz + 0.011, mats.badgeRed);
      else if (nose === 'corolla' || nose === 'hilux') addBox(g, 0.09, 0.045, 0.04, 0, hy, fz + 0.011, mats.chrome);
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.23, 0.125, 0.03, sx * W * 0.32, hy, fz + 0.004, mats.trim);
        addBox(g, W * 0.195, 0.096, 0.036, sx * W * 0.32, hy, fz + 0.009, mats.lamp);
        addBox(g, W * 0.062, 0.092, 0.036, sx * W * 0.45, hy, fz + 0.009, mats.amber);
      }
    }
    addBox(g, W * 0.28, 0.095, 0.024, 0, bumpY + 0.01, L / 2 + 0.128, mats.plate);

    // 6. REAR FACE IDENTITY (distinct tail clusters with brake, amber & white reverse lenses!)
    const rz = -L / 2 - noseExt - 0.008;
    const ry = clearance + (tailY - clearance) * 0.66;
    const tail = prof.tail || (isBig || isVan || isPickup ? 'tall' : 'sedan');

    if (tail === 'audi100') {
      // Full-width Audi 100 C3 red rear light bar + subtle reverse centers
      addBox(g, W * 0.92, 0.135, 0.03, 0, ry, rz, mats.trim);
      addBox(g, W * 0.88, 0.10, 0.036, 0, ry, rz - 0.006, mats.brake);
      for (const sx of [-1, 1]) addBox(g, W * 0.08, 0.05, 0.04, sx * W * 0.20, ry - 0.015, rz - 0.008, mats.reverse);
    } else if (tail === 'corolla') {
      // Corolla AE101 / Accord: full-width rear garnish bar connecting wide tail clusters
      addBox(g, W * 0.90, 0.125, 0.028, 0, ry, rz, mats.trim);
      addBox(g, W * 0.86, 0.068, 0.034, 0, ry + 0.016, rz - 0.006, mats.brake);
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.18, 0.038, 0.036, sx * W * 0.34, ry - 0.036, rz - 0.007, mats.amber);
        addBox(g, W * 0.09, 0.038, 0.036, sx * W * 0.16, ry - 0.036, rz - 0.007, mats.reverse);
      }
    } else if (tail === 'civic96' || tail === 'civic95') {
      // Iconic Honda Civic EK/EG red-and-clear two-tone horizontal clusters
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.28, 0.135, 0.03, sx * W * 0.33, ry, rz, mats.trim);
        addBox(g, W * 0.25, 0.072, 0.036, sx * W * 0.33, ry + 0.025, rz - 0.006, mats.brake);
        addBox(g, W * 0.13, 0.044, 0.036, sx * W * 0.27, ry - 0.035, rz - 0.006, mats.reverse);
        addBox(g, W * 0.11, 0.044, 0.036, sx * W * 0.40, ry - 0.035, rz - 0.006, mats.amber);
      }
    } else if (tail === 'e30') {
      // E30: the unmistakable upright red/amber/clear rectangular clusters
      // with a dark number-plate recess between them.
      addBox(g, W * 0.38, 0.15, 0.032, 0, ry, rz, mats.trim);
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.27, 0.16, 0.032, sx * W * 0.34, ry, rz, mats.trimGloss);
        addBox(g, W * 0.11, 0.11, 0.040, sx * W * 0.40, ry + 0.010, rz - 0.008, mats.brake);
        addBox(g, W * 0.082, 0.11, 0.040, sx * W * 0.30, ry + 0.010, rz - 0.008, mats.amber);
        addBox(g, W * 0.054, 0.11, 0.040, sx * W * 0.21, ry + 0.010, rz - 0.008, mats.reverse);
      }
    } else if (tail === 'merc') {
      // W114/W123 long, horizontal ribbed lenses and a broad chrome trunk bar.
      addBox(g, W * 0.88, 0.032, 0.040, 0, ry + 0.09, rz - 0.008, mats.chrome);
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.28, 0.145, 0.032, sx * W * 0.33, ry, rz, mats.trim);
        addBox(g, W * 0.24, 0.052, 0.039, sx * W * 0.33, ry + 0.038, rz - 0.007, mats.brake);
        addBox(g, W * 0.24, 0.034, 0.039, sx * W * 0.33, ry - 0.008, rz - 0.007, mats.amber);
        addBox(g, W * 0.086, 0.030, 0.040, sx * W * 0.21, ry - 0.045, rz - 0.008, mats.reverse);
      }
    } else if (tail === 'hatch') {
      // Tall corner lamps make every hatchback silhouette recognisable from
      // chase view, rather than reusing a generic sedan tail.
      const lampH = Math.max(0.18, H * 0.18);
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.15, lampH + 0.025, 0.032, sx * W * 0.405, ry + lampH * 0.05, rz, mats.trim);
        addBox(g, W * 0.12, lampH * 0.48, 0.040, sx * W * 0.405, ry + lampH * 0.16, rz - 0.007, mats.brake);
        addBox(g, W * 0.12, lampH * 0.20, 0.040, sx * W * 0.405, ry - lampH * 0.17, rz - 0.007, mats.amber);
        addBox(g, W * 0.060, lampH * 0.18, 0.040, sx * W * 0.345, ry - lampH * 0.17, rz - 0.008, mats.reverse);
      }
    } else {
      const lw = tail === 'tall' ? W * 0.15 : W * 0.24;
      const lh = tail === 'tall' ? 0.23 : 0.12;
      for (const sx of [-1, 1]) {
        addBox(g, lw + 0.028, lh + 0.024, 0.03, sx * W * 0.35, ry, rz, mats.trim);
        addBox(g, lw, lh * 0.62, 0.036, sx * W * 0.35, ry + lh * 0.16, rz - 0.006, mats.brake);
        addBox(g, lw * 0.56, lh * 0.28, 0.036, sx * (W * 0.35 + lw * 0.22), ry - lh * 0.32, rz - 0.006, mats.amber);
        addBox(g, lw * 0.40, lh * 0.28, 0.036, sx * (W * 0.35 - lw * 0.28), ry - lh * 0.32, rz - 0.006, mats.reverse);
      }
    }

    // Rear closure seam, centre badge, bumper reflectors and high-mounted
    // stop lamp: details that remain visible in the normal chase camera.
    const trunkY = tail === 'hatch' || tail === 'tall' ? ry + 0.14 : ry + 0.105;
    addBox(g, W * 0.70, 0.010, 0.018, 0, trunkY, rz - 0.004, mats.seam);
    const badge = new THREE.Mesh(getCylGeo(Math.max(0.022, W * 0.026), Math.max(0.022, W * 0.026), 0.018, high ? 14 : 10), accentTrimMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, ry + 0.018, rz - 0.018);
    g.add(badge);
    for (const sx of [-1, 1]) {
      addBox(g, W * 0.075, 0.032, 0.026, sx * W * 0.40, bumpY + 0.010, rz - 0.075, mats.brake);
    }
    if (!isVan && !isPickup && !prof.spareTire) {
      addBox(g, W * 0.18, 0.026, 0.028, 0, Math.max(ry + 0.18, H - 0.055), rz - 0.010, mats.brake);
    }
    if (isSport) {
      addBox(g, W * 0.54, 0.045, 0.12, 0, bumpY - 0.070, rz - 0.045, mats.trim);
      for (const sx of [-1, 1]) addBox(g, W * 0.09, 0.018, 0.035, sx * W * 0.18, bumpY - 0.070, rz - 0.110, mats.trimGloss);
    }

    if (prof.spareTire) {
      const spTire = new THREE.Mesh(getCylGeo(wr * 0.92, wr * 0.92, 0.22, high ? 24 : 14), mats.rubber);
      spTire.rotation.x = Math.PI / 2; spTire.position.set(0, ry + 0.05, rz - 0.12); if (high) spTire.castShadow = true; g.add(spTire);
      const spRim = new THREE.Mesh(getCylGeo(wr * 0.56, wr * 0.56, 0.24, high ? 16 : 10), mats.rim);
      spRim.rotation.x = Math.PI / 2; spRim.position.set(0, ry + 0.05, rz - 0.125); g.add(spRim);
    } else {
      addBox(g, W * 0.30, 0.10, 0.022, 0, ry - 0.13, rz - 0.006, mats.plate);
    }

    // Chrome exhaust tip(s)
    const exhCount = isSport ? 2 : 1;
    for (let e = 0; e < exhCount; e++) {
      const exh = new THREE.Mesh(getCylGeo(0.038, 0.038, 0.16, 10), mats.chrome);
      exh.rotation.x = Math.PI / 2;
      exh.position.set(W * 0.30 + e * 0.095, bumpY - 0.085, -L / 2 - 0.085);
      g.add(exh);
    }

    // Classic 90s whip radio antenna, fender side repeaters, fuel flap & rear CHMSL stop bar
    const ant = new THREE.Mesh(getCylGeo(0.006, 0.010, 0.56, 6), mats.chrome);
    ant.rotation.x = -0.28;
    ant.position.set(W * 0.38, beltY + 0.24, bF + 0.06);
    g.add(ant);
    for (const sx of [-1, 1]) {
      addBox(g, 0.018, 0.034, 0.068, sx * (W / 2 + 0.008), beltY - 0.14, L * 0.26, mats.amber);
    }
    addBox(g, 0.012, 0.11, 0.14, -(W / 2 + 0.005), beltY - 0.10, -L * 0.32, mats.seam);
    addBox(g, W * 0.22, 0.032, 0.022, 0, Math.min(H - 0.06, beltY + 0.08), bR - 0.036, mats.brake);

    // Showroom interior silhouette: dash cowl + twin front seat headrests + rear-view mirror visible through tinted glass
    if (high) {
      addBox(g, cabW * 0.78, 0.14, 0.26, 0, beltY + 0.04, bF - 0.18, mats.well);
      for (const sx of [-1, 1]) {
        addBox(g, cabW * 0.18, 0.16, 0.09, sx * cabW * 0.22, beltY + cabH * 0.34, (rF + rR) * 0.5 + 0.05, mats.trim);
      }
      addBox(g, 0.14, 0.04, 0.03, 0, H - 0.10, rF - 0.04, mats.trim);
    }

    // 7. RECESSED WHEEL ARCHES, MUDFLAPS & DETAILED MULTI-SPOKE WHEELS
    const axF = L * (cfg.axF || 0.31);
    const axR = L * (cfg.axR || -0.31);
    const trackW = W / 2 - 0.075;
    const tireW = isBig ? 0.25 : 0.21;

    const wheels = [];
    for (const sx of [-1, 1]) {
      for (const zz of [axF, axR]) {
        const well = new THREE.Mesh(getCylGeo(wr * 1.15, wr * 1.15, tireW + 0.08, 14), mats.well);
        well.rotation.z = Math.PI / 2;
        well.position.set(sx * (trackW - 0.04), wr * 1.04, zz);
        g.add(well);
        if (prof.flares || isBig || isPickup) {
          const flare = new THREE.Mesh(getTorusGeo(wr * 1.18, 0.055, 8, high ? 18 : 12, Math.PI), mats.trim);
          flare.rotation.y = Math.PI / 2;
          flare.position.set(sx * (W / 2 + 0.01), wr * 1.02, zz);
          g.add(flare);
        }
        if (prof.mudflaps && zz === axR) {
          addBox(g, tireW * 0.92, wr * 0.55, 0.025, sx * trackW, wr * 0.42, zz - wr * 1.05, mats.trim);
        }
        wheels.push(addWheel(g, sx * trackW, wr, zz, wr, tireW, wStyle, mats, high));
      }
    }

    // Optional forward headlight spotlight + soft feathered gradient beams for player car
    let headCones = [];
    if (opts.isPlayer && !high) {
      const beam = new THREE.SpotLight(0xffe9ba, 0.95, 42, Math.PI / 4.6, 0.85, 1.35);
      beam.position.set(0, hy, L / 2 + 0.12);
      beam.target.position.set(0, 0, L / 2 + 24);
      g.add(beam);
      g.add(beam.target);
      headCones = addSoftHeadBeams(g, W * 0.34, hy, L / 2, 10.5);
    }

    g.userData = {
      brakeMats: [mats.brake],
      headMats: [mats.lamp],
      headCones,
      wheels,
      wheelR: wr,
      exhaustLocal: [W * 0.30, bumpY - 0.085, -L / 2 - 0.16],
      width: W,
      len: L,
      hgt: H
    };
    return g;
  }

  // Optional external .glb sculpted car model registry (assets/models/<carId>.glb)
  const GLB_MANIFEST = new Set([
    'e30', 'civic95', 'civic96', 'city95', 'corolla', 'hilux',
    'sunny', 'lancer', 'pajero', 'swift', 'w123', 'merc70', 'audi100',
    'fx', 'mehran', 'khyber', 'starlet', 'margalla', 'accord', 'bolan', 'potohar',
    'alto2000', 'cultus2000', 'cuore2000', 'santro2000',
    'civic01', 'corolla02', 'city03', 'lancer03', 'baleno99',
    'accord03', 'e46', 'w210'
  ]);
  const GLB_YAW_FIX = {};
  const EXTERNAL_MODELS = new Map();
  const MODEL_VERSIONS = new Map();
  const PENDING_LOADS = new Map();
  const TRIED_LOADS = new Set();
  let SHARED_GLTF_LOADER = null;

  function getModelVersion(carId) {
    return MODEL_VERSIONS.get(String(carId || '')) || 0;
  }

  const MAX_CACHED_CARS = 36;
  const PROTECTED_CACHE_IDS = new Set();
  function disposeModelResources(obj3d) {
    if (!obj3d) return;
    const geos = new Set(), mats = new Set(), texs = new Set();
    obj3d.traverse((o) => {
      if (o.geometry) geos.add(o.geometry);
      if (o.material) {
        const list = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of list) {
          if (!m) continue;
          mats.add(m);
          for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
            if (m[k]) texs.add(m[k]);
          }
        }
      }
    });
    texs.forEach(t => { try { t.dispose(); } catch (e) {} });
    mats.forEach(m => { try { m.dispose(); } catch (e) {} });
    geos.forEach(g => { try { g.dispose(); } catch (e) {} });
  }
  function touchCacheKey(k) {
    if (!EXTERNAL_MODELS.has(k)) return;
    const v = EXTERNAL_MODELS.get(k);
    EXTERNAL_MODELS.delete(k);
    EXTERNAL_MODELS.set(k, v);
  }
  function evictLRUIfNeeded(keepKey) {
    while (EXTERNAL_MODELS.size > MAX_CACHED_CARS) {
      let victim = null;
      for (const key of EXTERNAL_MODELS.keys()) {
        if (key === keepKey || PROTECTED_CACHE_IDS.has(key)) continue;
        victim = key;
        break;
      }
      if (!victim) break;
      const obj = EXTERNAL_MODELS.get(victim);
      EXTERNAL_MODELS.delete(victim);
      TRIED_LOADS.delete(victim);
      disposeModelResources(obj);
    }
  }
  function registerExternalModel(carId, obj3d) {
    if (!carId || !obj3d) return;
    const k = String(carId);
    // Mark all geometries/materials/textures shared so scene disposal never corrupts cached GLBs
    obj3d.traverse((o) => {
      if (o.geometry) markShared(o.geometry);
      if (o.material) {
        const list = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of list) {
          if (!m) continue;
          markShared(m);
          for (const tk of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
            if (m[tk]) markShared(m[tk]);
          }
        }
      }
    });
    EXTERNAL_MODELS.set(k, obj3d);
    MODEL_VERSIONS.set(k, (MODEL_VERSIONS.get(k) || 0) + 1);
    evictLRUIfNeeded(k);
  }

  function getGLTFLoader() {
    if (SHARED_GLTF_LOADER) return SHARED_GLTF_LOADER;
    if (!window.THREE || !window.THREE.GLTFLoader) return null;
    const loader = new window.THREE.GLTFLoader();
    if (window.MeshoptDecoder) loader.setMeshoptDecoder(window.MeshoptDecoder);
    if (window.THREE.DRACOLoader && loader.setDRACOLoader) {
      const draco = new window.THREE.DRACOLoader();
      draco.setDecoderPath('./vendor/draco/');
      loader.setDRACOLoader(draco);
    }
    SHARED_GLTF_LOADER = loader;
    return loader;
  }

  function loadExternalModel(carId, url) {
    if (typeof window === 'undefined' || !carId) return Promise.resolve(null);
    const k = String(carId);
    if (EXTERNAL_MODELS.has(k)) return Promise.resolve(EXTERNAL_MODELS.get(k));
    if (PENDING_LOADS.has(k)) return PENDING_LOADS.get(k);
    if (window.location && window.location.protocol === 'file:') return Promise.resolve(null);
    const loader = getGLTFLoader();
    if (!loader) return Promise.resolve(null);
    TRIED_LOADS.add(k);
    const target = url || ('./assets/models/' + encodeURIComponent(k) + '.glb');
    const p = new Promise((resolve) => {
      try {
        loader.load(target, (gltf) => {
          PENDING_LOADS.delete(k);
          const scene = gltf && gltf.scene ? gltf.scene : null;
          if (scene) {
            scene.traverse((o) => {
              if (o.isMesh) {
                o.castShadow = true;
                o.receiveShadow = true;
              }
            });
            registerExternalModel(k, scene);
          }
          resolve(scene);
        }, undefined, () => {
          PENDING_LOADS.delete(k);
          resolve(null);
        });
      } catch (e) {
        PENDING_LOADS.delete(k);
        resolve(null);
      }
    });
    PENDING_LOADS.set(k, p);
    return p;
  }

  function normalizeExternalCar(rawScene, car, colorHex, opts) {
    const THREE = window.THREE;
    opts = opts || {};
    const dims = (car && car.dims) || [4.2, 1.7, 1.4];
    const targetL = Math.max(2.6, Number(dims[0]) || 4.2);
    const targetW = Math.max(1.2, Number(dims[1]) || 1.7);
    const targetH = Math.max(1.0, Number(dims[2]) || 1.4);

    const root = new THREE.Group();
    const inner = rawScene.clone(true);
    root.add(inner);

    // GLTF cloning shares materials by default. Repaint STRICTLY each car's
    // verified body-paint material (exact material-name whitelist) so bumpers,
    // trim, leather cabins, glass, tyres, chrome, lamps, plates, and full-car
    // photo-atlas textures NEVER get tinted when picking a paint swatch.
    const CAR_BODY_MATS = {
      bolan:      ['S_Boya'],
      city95:     ['Body'],
      civic95:    ['MI_CarPaint_LightBlue_CC_FinalCar_Combined_v4'],
      civic96:    ['Body_MAT'],
      e30:        ['BMWM_CarPaint_Max1', 'BMWM_CarPaintNormal_Max1'],
      fx:         ['carpaint'],
      hilux:      ['material_8_16'],
      khyber:     ['Body_Rusty'],
      lancer:     ['LancerMI_1220040001_170'],
      merc70:     ['carpaint'],
      potohar:    ['bleu'],
      sunny:      ['carpaint'],
      w123:       ['carpaint'],
      corolla:    ['TOYOTA_RED_PRIMARY_COLOR'],
      audi100:    ['carpaint.065'],
      // 1997-2005 expansion (exact verified solid-color paint mats only)
      cuore2000:  ['carpaint'],
      santro2000: ['Carpaint'],
      civic01:    ['carpaint'],
      corolla02:  ['Super_White_II_040', 'Paint1', '0131_Silver2'],
      city03:     ['carpaint'],
      lancer03:   ['mM_CarPaint_Max_002', 'mM_CarPaintNormal_Max1'],
      accord03:   ['carpaint'],
      e46:        ['bM_CarPaint_Max1', 'bM_CarPaintNormal_Max1'],
      w210:       ['mMAT_E320_W210_4matic_Sedan_2001_Metallic_Grey1']
    };
    const isPaintableCar = (id) => Boolean(CAR_BODY_MATS[String(id || '')]);
    // Clear baked colored albedo map on cars whose body material has a strong
    // non-white base tint (e.g. civic95 light-blue) so Red/Gold/Green stay pure.
    const CLEAR_MAP_ON_PAINT = new Set(['civic95']);
    const paintHex = colorHex || (car && car.colors && car.colors[0]);
    const carIdStr = String(car && car.id || '');
    const allowedMats = paintHex ? CAR_BODY_MATS[carIdStr] : null;
    if (paintHex && allowedMats && allowedMats.length) {
      const paint = new THREE.Color(paintHex);
      if (paint.convertSRGBToLinear) paint.convertSRGBToLinear();
      const matSet = new Set(allowedMats);
      // Note: cars with single-atlas/photo-mapped bodies (audi100, corolla, starlet,
      // mehran, margalla, swift, pajero) are intentionally excluded so picking a
      // swatch never tints their windows, tyres, plates, or grille.
      inner.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        let touched = false;
        const painted = mats.map((mat) => {
          if (!mat || !mat.color || !mat.clone) return mat;
          if (!matSet.has(mat.name)) return mat;
          touched = true;
          let clone = mat.clone();
          if (CLEAR_MAP_ON_PAINT.has(carIdStr) && clone.map) clone.map = null;
          // Upgrade repainted body panels to physical clearcoat so they match showroom glass
          if (THREE.MeshPhysicalMaterial && !clone.isMeshPhysicalMaterial) {
            const pMat = new THREE.MeshPhysicalMaterial({
              name: clone.name,
              color: paint.clone(),
              map: clone.map || null,
              normalMap: clone.normalMap || null,
              roughnessMap: clone.roughnessMap || null,
              metalness: Math.max(0.32, Math.min(0.68, clone.metalness || 0.35)),
              roughness: Math.min(0.28, Math.max(0.12, clone.roughness || 0.20)),
              clearcoat: 0.90,
              clearcoatRoughness: 0.08,
              envMapIntensity: 1.25
            });
            clone = pMat;
          } else {
            clone.color.copy(paint);
            if (clone.metalness !== undefined) clone.metalness = carIdStr === 'corolla02' ? 0.44 : Math.max(0.32, Math.min(0.68, clone.metalness || 0.35));
            if (clone.roughness !== undefined) clone.roughness = carIdStr === 'corolla02' ? 0.20 : Math.min(0.28, Math.max(0.12, clone.roughness || 0.20));
            if (clone.clearcoat !== undefined) { clone.clearcoat = 0.90; clone.clearcoatRoughness = 0.08; }
          }
          return clone;
        });
        if (touched) o.material = Array.isArray(o.material) ? painted : painted[0];
      });
    }

    // Detect our bespoke Blender GLBs BEFORE any legacy community-GLB cleanup so
    // clean low-vertex Glass_*, Plate_*, Headlights, and BrakeLights meshes are
    // NEVER stripped by the legacy outlier/junk heuristic (which matches /light/).
    let hasNativePlateF = false, hasNativePlateR = false, hasNativeHead = false, hasNativeBrake = false;
    inner.traverse((o) => {
      if (o.name === 'Plate_Front') hasNativePlateF = true;
      else if (o.name === 'Plate_Rear') hasNativePlateR = true;
      else if (o.name === 'Headlights' || /^Headlights/.test(o.name || '')) hasNativeHead = true;
      else if (o.name === 'BrakeLights' || /^BrakeLights/.test(o.name || '')) hasNativeBrake = true;
    });
    const isBespokeGLB = hasNativePlateF && hasNativePlateR && hasNativeHead && hasNativeBrake;

    // Strip stray low-vertex studio floors, cages, or backdrop planes on legacy
    // third-party GLBs so bounding-box normalization fits the actual vehicle.
    if (!isBespokeGLB) {
      inner.updateMatrixWorld(true);
      const meshStats = [];
      const tmpSize = new THREE.Vector3();
      inner.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        const verts = o.geometry.attributes && o.geometry.attributes.position ? o.geometry.attributes.position.count : 0;
        const mb = new THREE.Box3().setFromObject(o);
        mb.getSize(tmpSize);
        const maxDim = Math.max(tmpSize.x, tmpSize.y, tmpSize.z);
        meshStats.push({ mesh: o, verts, maxDim });
      });
      const dense = meshStats.filter(m => m.verts >= 200).sort((a, b) => b.verts - a.verts);
      const refMaxDim = dense.length ? dense[Math.min(Math.floor(dense.length * 0.25), dense.length - 1)].maxDim : 0;
      const junkNameRE = /^light\d*$|^point|^spot|^sun|studio|backdrop|shadow|floor|ground|plane|camera/i;
      for (const st of meshStats) {
        const isTinyVerts = st.verts <= 64;
        const isOutlier = isTinyVerts && refMaxDim > 0 && st.maxDim > refMaxDim * 2.4;
        const isJunk = isTinyVerts && junkNameRE.test(st.mesh.name || '');
        if ((isOutlier || isJunk) && st.mesh.parent) {
          st.mesh.visible = false;
          st.mesh.parent.remove(st.mesh);
        }
      }
    }

    // Measure & orient so longest horizontal axis runs along +Z (precise=true avoids inflated rotated wheel AABBs lifting potohar/corolla02!)
    let box = new THREE.Box3().setFromObject(inner, true);
    let size = new THREE.Vector3();
    let center = new THREE.Vector3();
    box.getSize(size);
    if (size.x > size.z * 1.15) {
      inner.rotation.y = Math.PI / 2;
      box.setFromObject(inner, true);
      box.getSize(size);
    }
    if (car && GLB_YAW_FIX[car.id]) {
      inner.rotation.y += GLB_YAW_FIX[car.id];
      box.setFromObject(inner, true);
      box.getSize(size);
    }
    const maxLen = Math.max(0.001, size.z);
    const s = targetL / maxLen;
    inner.scale.multiplyScalar(s);
    box.setFromObject(inner, true);
    box.getCenter(center);
    box.getSize(size);
    inner.position.set(-center.x, -box.min.y, -center.z);
    inner.updateMatrixWorld(true);

    // Upgrade ALL existing window/glass meshes across international naming conventions
    // strictly matching MATERIAL NAMES (never mesh names, which corrupted body/cabin/trim!).
    // Also ensure mirrored artist meshes (negative world determinant — e.g. corolla02)
    // render DoubleSide so FrontSide backface culling never hides tires or taillights!
    const glbGlassMat = THREE.MeshPhysicalMaterial
      ? new THREE.MeshPhysicalMaterial({ color: 0x0b1724, metalness: 0.18, roughness: 0.14, clearcoat: 0.40, clearcoatRoughness: 0.12, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 0.48 })
      : new THREE.MeshStandardMaterial({ color: 0x0b1724, metalness: 0.22, roughness: 0.18, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false });
    const glassIncludeRE = /glass|window|windscreen|windshield|glaz|vitre|kaca|vidro|ventana|cabglass/i;
    const glassExcludeRE = /orange|red|clear|amber|tail|head|lamp|lampu|fog|indicator|signal|reverse|brake|emblem|orvm|mirror|rim|wheel|tire|surround|glass_02|lightbucket|lightglass|translucent_glass_gray/i;
    const chromeRE = /chrome|crom|krome/i;
    let upgradedGlassCount = 0;
    inner.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      if (o.matrixWorld && o.matrixWorld.determinant && o.matrixWorld.determinant() < 0) {
        const nmats = Array.isArray(o.material) ? o.material : [o.material];
        const ds = nmats.map(m => { if (!m || !m.clone) return m; const c = m.clone(); c.side = THREE.DoubleSide; return c; });
        o.material = Array.isArray(o.material) ? ds : ds[0];
      }
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const matLbl = mats.map(m => m && m.name || '').join(' ');
      const isCivic01Win = carIdStr === 'civic01' && /^Windows_Material/i.test(o.name || '');
      const isNamedGlass = isCivic01Win || (glassIncludeRE.test(matLbl) && !glassExcludeRE.test(matLbl));
      const isExistingTrans = mats.some(m => m && m.transparent && m.opacity < 0.92) && !glassExcludeRE.test(matLbl);
      if (isNamedGlass || isExistingTrans) {
        o.material = Array.isArray(o.material) ? mats.map(() => glbGlassMat) : glbGlassMat;
        o.castShadow = false;
        o.receiveShadow = false;
        upgradedGlassCount++;
        return;
      }
      // Polish vintage & modern chrome trim (matched strictly on material name!)
      if (chromeRE.test(matLbl)) {
        const shiny = mats.map((m) => {
          if (!m || !m.clone) return m;
          const c = m.clone();
          if (c.color) c.color.setHex(0xeaf0f6);
          if (c.metalness !== undefined) c.metalness = 0.96;
          if (c.roughness !== undefined) c.roughness = 0.08;
          return c;
        });
        o.material = Array.isArray(o.material) ? shiny : shiny[0];
        return;
      }
      // Keep tire sidewalls matte dark charcoal rubber (convert sRGB hex to linear so accord03/merc70/w123/corolla02 don't wash pale grey!)
      if (/\b(tire|tyre|rubber|neum|pneu|llanta)\b|tire1|tire2|tyre1/i.test(matLbl) && !/rim|alloy|hub|cap|wheel_nut|chrome|disk|disc|brake/i.test(matLbl)) {
        const rub = mats.map((m) => {
          if (!m || !m.clone) return m;
          const c = m.clone();
          if (!c.map && c.color) {
            const luma = c.color.r * 0.299 + c.color.g * 0.587 + c.color.b * 0.114;
            if (luma > 0.04) {
              c.color.setHex(0x0b0c10);
              if (c.color.convertSRGBToLinear) c.color.convertSRGBToLinear();
            }
          }
          if (c.metalness !== undefined) c.metalness = 0.03;
          if (c.roughness !== undefined) c.roughness = 0.90;
          return c;
        });
        o.material = Array.isArray(o.material) ? rub : rub[0];
        return;
      }
      // Normalize rough black plastic trim (fixes glossy lancer03 trim)
      if (/plasticroughblack|rough.*plastic|matte.*black/i.test(matLbl)) {
        const pl = mats.map((m) => {
          if (!m || !m.clone) return m;
          const c = m.clone();
          if (c.metalness !== undefined) c.metalness = 0.04;
          if (c.roughness !== undefined) c.roughness = Math.max(0.82, c.roughness || 0.85);
          return c;
        });
        o.material = Array.isArray(o.material) ? pl : pl[0];
      }
    });
    // Glass meshes embedded in the artist GLBs are upgraded above.
    // Do not inject floating box-glass slabs over photo-mapped cars.

    // Collect wheel meshes if named (and strictly centered on their pivot), and enable shadows on opaque meshes
    const wheels = [];
    const seenW = new Set();
    const wheelCandidates = [];
    inner.traverse((o) => {
      if (o.isMesh) {
        const isTrans = !!(o.material && o.material.transparent);
        o.castShadow = !isTrans;
        o.receiveShadow = !isTrans;
      }
      if (o.name && /wheel|tire|rim/i.test(o.name)) {
        // Prefer a named parent group so the race wheel-spin transform moves a
        // complete wheel assembly, not an individual tyre sub-mesh.
        let wheelRoot = o;
        while (wheelRoot.parent && wheelRoot.parent !== inner && /wheel|tire|rim/i.test(wheelRoot.parent.name || '')) wheelRoot = wheelRoot.parent;
        if (!seenW.has(wheelRoot)) {
          seenW.add(wheelRoot);
          wheelCandidates.push(wheelRoot);
        }
      }
    });
    const wPos = new THREE.Vector3();
    const wCenter = new THREE.Vector3();
    const wQuat = new THREE.Quaternion();
    for (const wr of wheelCandidates) {
      const wb = new THREE.Box3().setFromObject(wr);
      wb.getCenter(wCenter);
      wr.getWorldPosition(wPos);
      // Only spin wheels whose own local rest pose AND ancestor chain are
      // identity-aligned with the car root (+X axle), otherwise assigning
      // wg.rotation.x in three-race.js overwrites baked glTF rotations and
      // splays wheels sideways (e.g. Mehran rear wheels).
      wr.getWorldQuaternion(wQuat);
      const isIdentityWorld = Math.abs(wQuat.x) < 0.05 && Math.abs(wQuat.y) < 0.05 && Math.abs(wQuat.z) < 0.05;
      const isIdentityLocal = Math.abs(wr.rotation.x) < 0.05 && Math.abs(wr.rotation.y) < 0.05 && Math.abs(wr.rotation.z) < 0.05;
      const innerAligned = Math.abs(inner.rotation.x) < 0.05 && Math.abs(inner.rotation.y) < 0.05 && Math.abs(inner.rotation.z) < 0.05;
      if (innerAligned && isIdentityWorld && isIdentityLocal && wPos.distanceTo(wCenter) <= 0.08 && carIdStr !== 'accord03') wheels.push(wr);
    }

    // Bind native lamp materials directly for bespoke GLBs AND artist GLBs with
    // named lens materials (e.g. merc70/w123 redglass & clearglass).
    const nativeHeadMats = [];
    const nativeBrakeMats = [];
    inner.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const lbl = String(o.name || '') + ' ' + mats.map(m => m && m.name || '').join(' ');
      if (/^Headlights|clearglass/i.test(lbl) || mats.some(m => m && /clearglass|headlight/i.test(m.name || ''))) {
        const cloned = mats.map(m => (m && m.clone) ? m.clone() : m);
        cloned.forEach(m => { if (m && m.emissive && !nativeHeadMats.includes(m)) { m.emissive.setHex(0xffe3a8); m.emissiveIntensity = 0.25; nativeHeadMats.push(m); } });
        o.material = Array.isArray(o.material) ? cloned : cloned[0];
      } else if (/^BrakeLights|redglass/i.test(lbl) || mats.some(m => m && /redglass|brakelights|taillight/i.test(m.name || ''))) {
        const cloned = mats.map(m => (m && m.clone) ? m.clone() : m);
        cloned.forEach(m => { if (m && m.emissive && !nativeBrakeMats.includes(m)) { m.emissive.setHex(0xff1e18); m.emissiveIntensity = 0.25; nativeBrakeMats.push(m); } });
        o.material = Array.isArray(o.material) ? cloned : cloned[0];
      }
    });

    // Real artist/Sketchfab GLBs already have sculpted lamps, bumpers, and plates —
    // never stamp clunky floating white/red boxes over them! Only fall back to
    // thin emissive overlay lenses on bare untextured shells (civic95/corolla).
    const bakedDetailIDs = new Set([
      'mehran', 'fx', 'khyber', 'starlet', 'margalla', 'accord', 'bolan', 'potohar',
      'merc70', 'w123', 'e30', 'civic95', 'civic96', 'corolla', 'pajero', 'hilux',
      'lancer', 'swift', 'city95', 'audi100', 'sunny',
      'alto2000', 'cultus2000', 'cuore2000', 'santro2000',
      'civic01', 'corolla02', 'city03', 'lancer03', 'baleno99',
      'accord03', 'e46', 'w210'
    ]);
    const skipFakeOverlays = isBespokeGLB || (car && bakedDetailIDs.has(car.id));
    const hasDoc = typeof document !== 'undefined';
    const shMats = hasDoc ? getSharedMats() : null;
    let brakeMats = nativeBrakeMats;
    let headMats = nativeHeadMats;
    if (!skipFakeOverlays) {
      const headMat = new THREE.MeshStandardMaterial({ color: 0xfff5da, emissive: 0xffe3a8, emissiveIntensity: 0.7, roughness: 0.12 });
      const brakeMat = new THREE.MeshStandardMaterial({ color: 0xc92020, emissive: 0xff2820, emissiveIntensity: 0.55, roughness: 0.18 });
      headMats = [headMat];
      brakeMats = [brakeMat];
      const revMat = shMats ? shMats.reverse : new THREE.MeshStandardMaterial({ color: 0xf4f6fa, emissive: 0xdde6f2, emissiveIntensity: 0.22, roughness: 0.16 });
      const chrMat = shMats ? shMats.chrome : new THREE.MeshStandardMaterial({ color: 0xe6ecf4, metalness: 0.96, roughness: 0.10 });
      const wellMat = shMats ? shMats.well : new THREE.MeshBasicMaterial({ color: 0x050608 });
      const plateMat = hasDoc ? getPlateMaterial(makePlateText(car)) : new THREE.MeshBasicMaterial({ color: 0xf1ede0 });
      const lightY = Math.max(0.32, targetH * 0.40);
      const lightX = targetW * 0.30;
      const lensW = Math.max(0.12, targetW * 0.18);
      const lensH = Math.max(0.055, targetH * 0.065);
      for (const sx of [-1, 1]) {
        addBox(root, lensW, lensH, 0.014, sx * lightX, lightY, targetL / 2 + 0.010, headMat);
        addBox(root, lensW, lensH, 0.014, sx * lightX, lightY, -targetL / 2 - 0.010, brakeMat);
        // Flanking rear amber turn indicators & white reverse strips
        addBox(root, lensW * 0.34, lensH * 0.85, 0.014, sx * (lightX + lensW * 0.62), lightY, -targetL / 2 - 0.011, revMat);
      }
      const amberMat = new THREE.MeshStandardMaterial({ color: 0xffa62e, emissive: 0xff8210, emissiveIntensity: 0.42, roughness: 0.22 });
      for (const sx of [-1, 1]) {
        addBox(root, lensW * 0.36, lensH * 0.75, 0.014, sx * (lightX + lensW * 0.62), lightY + lensH * 0.85, -targetL / 2 - 0.011, amberMat);
      }
      // Front & rear regional Pakistani license plates
      const plateW = Math.min(0.46, targetW * 0.28);
      const plateY = Math.max(0.30, lightY - 0.11);
      addBox(root, plateW, 0.11, 0.016, 0, plateY, targetL / 2 + 0.014, plateMat);
      addBox(root, plateW, 0.11, 0.016, 0, plateY, -targetL / 2 - 0.014, plateMat);
      // Chrome exhaust tip(s) (dual on sport/GT models)
      const glbSport = /^(civic95|civic96|lancer|e30|audi100)$/.test(String(car && car.id || ''));
      const exhCount = glbSport ? 2 : 1;
      for (let e = 0; e < exhCount; e++) {
        const exh = new THREE.Mesh(getCylGeo(0.036, 0.036, 0.16, 10), chrMat);
        exh.rotation.x = Math.PI / 2;
        exh.position.set(targetW * 0.30 + e * 0.09, 0.30, -targetL / 2 - 0.07);
        root.add(exh);
      }
      // Recessed matte-black underbody floor pan to prevent light leaks under open-bottom GLBs
      addBox(root, Math.max(0.8, (size.x || targetW) * 0.76), 0.05, targetL * 0.72, 0, 0.24, 0, wellMat);
    }

    // Optional soft ground shadow in race mode
    if (opts.detail === 'race' && shMats) {
      const sh = new THREE.Mesh(getUnitPlane(), shMats.shadow);
      sh.scale.set(Math.max(targetW, size.x) * 1.45, targetL * 1.24, 1);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      root.add(sh);
    }

    // Soft feathered twin-beam gradient ribbons in race mode (replaces harsh solid cones)
    const headCones = (opts.isPlayer && opts.detail === 'race')
      ? addSoftHeadBeams(root, targetW * 0.34, Math.max(0.55, size.y * 0.42), targetL / 2, 10.5)
      : [];

    root.userData = {
      brakeMats,
      headMats,
      headCones,
      wheels,
      wheelR: Math.max(0.22, targetH * 0.22),
      exhaustLocal: [targetW * 0.30, 0.35, -targetL / 2 - 0.16],
      width: size.x || targetW,
      len: targetL,
      hgt: size.y || targetH,
      isExternalGLB: true
    };
    return root;
  }

  function makePendingCarPlaceholder(car) {
    const g = new window.THREE.Group();
    const dims = (car && car.dims) || [4.1, 1.66, 1.38];
    g.userData = {
      isPendingGLB: true,
      brakeMats: [],
      headMats: [],
      headCones: [],
      wheels: [],
      wheelR: Math.max(0.22, dims[2] * 0.22),
      exhaustLocal: [dims[1] * 0.30, 0.35, -dims[0] / 2 - 0.16],
      width: dims[1],
      len: dims[0],
      hgt: dims[2]
    };
    return g;
  }
  function preloadCars(ids) {
    if (!Array.isArray(ids)) return Promise.resolve([]);
    const unique = [...new Set(ids.filter(Boolean).map(String))];
    return Promise.all(unique.map(id => loadExternalModel(id)));
  }
  function buildCarWithExternal(car, colorHex, opts) {
    const id = car && car.id ? String(car.id) : '';
    if (id && EXTERNAL_MODELS.has(id)) {
      touchCacheKey(id);
      return normalizeExternalCar(EXTERNAL_MODELS.get(id), car, colorHex, opts);
    }
    if (id && GLB_MANIFEST.has(id) && !TRIED_LOADS.has(id)) {
      loadExternalModel(id);
    }
    // Never fall back to the legacy boxy procedural car under/before real GLBs!
    return makePendingCarPlaceholder(car);
  }

  const PAINTABLE_IDS = new Set([
    'bolan', 'city95', 'civic95', 'civic96', 'e30', 'fx',
    'hilux', 'khyber', 'lancer', 'merc70', 'potohar', 'sunny', 'w123',
    'corolla', 'audi100', 'cuore2000', 'santro2000', 'civic01',
    'corolla02', 'city03', 'lancer03', 'accord03', 'e46', 'w210'
  ]);
  window.NFSCarModels = {
    buildCar: buildCarWithExternal,
    buildTrafficBox,
    registerExternalModel,
    loadExternalModel,
    preloadCars,
    getModelVersion,
    hasExternalModel: (id) => EXTERNAL_MODELS.has(String(id || '')),
    isPaintable: (id) => PAINTABLE_IDS.has(String(id || '')),
    setProtectedModels: (ids) => {
      PROTECTED_CACHE_IDS.clear();
      if (Array.isArray(ids)) ids.forEach(x => { if (x) PROTECTED_CACHE_IDS.add(String(x)); });
    }
  };
})();
