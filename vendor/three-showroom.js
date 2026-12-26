/* ============================================================================
 * NFS II — PAKISTAN : vendor/three-showroom.js
 * Three.js WebGL PBR 3D Showroom for the Garage turntable.
 * Works offline on file:// alongside vendor/three.min.js (UMD 0.149.0).
 * Falls back cleanly to Canvas 2D NFSArt.drawPreviewCar if WebGL is unavailable.
 * ============================================================================ */
(function () {
  'use strict';

  const STATE = {
    ok: false,
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    carGroup: null,
    turntable: null,
    keyLight: null,
    carKey: '',
    autoYaw: 0,
    lastW: 0,
    lastH: 0,
    envTex: null,
    yaw: null,
    lastNow: 0,
    camDist: 0,
    camY: 0,
    carKeyFit: '',
    contact: null,
    contactTex: null,
    floor: null,
    modelMetrics: null,
    extraDispose: []
  };

  function nowMs() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }
  function wrapPi(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function makeContactTexture() {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    const gr = c.createRadialGradient(128, 128, 14, 128, 128, 124);
    gr.addColorStop(0, 'rgba(0,0,0,0.92)');
    gr.addColorStop(0.42, 'rgba(0,0,0,0.56)');
    gr.addColorStop(0.75, 'rgba(0,0,0,0.18)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    const t = new window.THREE.CanvasTexture(cv);
    t._nfsOwned = true;
    return t;
  }

  function makeStudioFloorTexture() {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(256, 256, 18, 256, 256, 256);
    g.addColorStop(0, '#1e283e');
    g.addColorStop(0.32, '#101728');
    g.addColorStop(0.72, '#080d1a');
    g.addColorStop(1, '#04070e');
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    // Concentric brushed turntable rings
    for (const r of [72, 108, 146, 188, 232]) {
      c.strokeStyle = 'rgba(180,205,245,0.08)';
      c.lineWidth = r === 146 ? 2.5 : 1;
      c.beginPath(); c.arc(256, 256, r, 0, Math.PI * 2); c.stroke();
    }
    // Fine brushed metal grain
    for (let i = 0; i < 1600; i++) {
      const a = (i / 1600) * Math.PI * 2;
      const r = 20 + ((i * 73) % 230);
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.06)';
      c.fillRect(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 2, 2);
    }
    const t = new window.THREE.CanvasTexture(cv);
    if (window.THREE.sRGBEncoding !== undefined) t.encoding = window.THREE.sRGBEncoding;
    t._nfsOwned = true;
    return t;
  }

  let _canThree = null;
  function canUseThree() {
    if (!window.THREE) return false;
    if (_canThree !== null) return _canThree;
    try {
      const test = document.createElement('canvas');
      const gl = test.getContext('webgl2', { failIfMajorPerformanceCaveat: false })
              || test.getContext('webgl', { failIfMajorPerformanceCaveat: false })
              || test.getContext('experimental-webgl');
      if (gl) {
        const ext = gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
        _canThree = true;
        return true;
      }
    } catch (e) {}
    _canThree = false;
    return false;
  }

  function makeStudioEnv(renderer) {
    // Procedural studio softbox PMREM environment so metallic paint catches highlights with zero external HDRIs
    const THREE = window.THREE;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b1022);

    const addStrip = (x, y, z, sx, sy, color, rx, ry) => {
      const mat = new THREE.MeshBasicMaterial({ color });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx || 0, ry || 0, 0);
      envScene.add(m);
    };
    // Neutral daylight studio overhead softboxes so paint hues (esp. crimson) stay true, with subtle warm back rim
    addStrip(0, 9.5, 0, 18, 6, 0xe8ecf4, Math.PI / 2, 0);
    addStrip(0, 5.5, 11, 16, 3.0, 0xeff2f7, 0.35, Math.PI);
    addStrip(-11, 3.8, 0, 14, 2.8, 0xb8cce4, 0, Math.PI / 2);
    addStrip(11, 3.8, 0, 14, 2.8, 0xe2e7f0, 0, -Math.PI / 2);
    addStrip(0, 2.0, -11, 14, 2.0, 0xf2d1a0, 0, 0);

    const rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  function ensureInit(hostEl) {
    if (STATE.ok && STATE.canvas) {
      if (hostEl && STATE.canvas.parentElement !== hostEl) {
        hostEl.appendChild(STATE.canvas);
        STATE.lastW = 0; STATE.lastH = 0;
        STATE.camDist = 0;
      }
      return true;
    }
    if (!canUseThree() || !hostEl) return false;
    const THREE = window.THREE;

    try {
      const canvas = document.createElement('canvas');
      canvas.id = 'threeShowroomCanvas';
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:2;';
      hostEl.appendChild(canvas);

      const isMob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMob,
        alpha: true,
        powerPreference: isMob ? 'default' : 'high-performance',
        failIfMajorPerformanceCaveat: false
      });
      const maxW = (window.innerHeight > window.innerWidth) ? 1080 : 1920;
      const maxH = (window.innerHeight > window.innerWidth) ? 1920 : 1080;
      const w0 = Math.max(1, hostEl.clientWidth || 640);
      const h0 = Math.max(1, hostEl.clientHeight || 360);
      const fit1080 = Math.min(maxW / w0, maxH / h0);
      renderer.setPixelRatio(Math.floor(Math.min(window.devicePixelRatio || 1, fit1080, isMob ? 1.5 : 2) * 1000) / 1000);
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (renderer.physicallyCorrectLights !== undefined) renderer.physicallyCorrectLights = false;

      const scene = new THREE.Scene();
      const envTex = makeStudioEnv(renderer);
      scene.environment = envTex;

      // A physical studio floor keeps every model grounded, including the
      // larger 4x4s and vans that otherwise float over the CSS backdrop.
      const floorTex = makeStudioFloorTexture();
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(18, 96),
        new THREE.MeshStandardMaterial({ map: floorTex, color: 0xffffff, metalness: 0.72, roughness: 0.28 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.085;
      floor.receiveShadow = true;
      scene.add(floor);

      const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 60);
      camera.position.set(0, 1.55, 7.2);
      camera.lookAt(0, 0.62, 0);

      // Balanced studio lighting rig with neutral key so crimson stays true red
      scene.add(new THREE.HemisphereLight(0xf2f4f8, 0x242020, 0.82));

      const key = new THREE.DirectionalLight(0xfaf6f0, 1.65);
      key.position.set(5.5, 8.5, 6.0);
      key.castShadow = true;
      key.shadow.mapSize.set(isMob ? 1024 : 2048, isMob ? 1024 : 2048);
      if (key.shadow.radius !== undefined) key.shadow.radius = 3;
      key.shadow.normalBias = 0.02;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 25;
      key.shadow.camera.left = -4.2;
      key.shadow.camera.right = 4.2;
      key.shadow.camera.top = 4.2;
      key.shadow.camera.bottom = -4.2;
      key.shadow.bias = -0.0004;
      scene.add(key);

      const rim = new THREE.DirectionalLight(0xa8c8eb, 0.88);
      rim.position.set(-6.0, 4.2, -5.5);
      scene.add(rim);

      // Low frontal fill so grille/headlamp detail reads in the 3/4 view
      const frontFill = new THREE.DirectionalLight(0xdfe8ff, 0.30);
      frontFill.position.set(-2.5, 1.6, 7.0);
      scene.add(frontFill);

      const warmFill = new THREE.DirectionalLight(0xffd9a8, 0.22);
      warmFill.position.set(4.8, 2.0, -5.0);
      scene.add(warmFill);

      // Side softbox directional fills (replaces dead RectAreaLights without RectAreaLightUniformsLib!)
      const leftSoft = new THREE.DirectionalLight(0xb9d8ff, 0.72);
      leftSoft.position.set(-5.0, 2.8, 2.2);
      scene.add(leftSoft);
      const rightSoft = new THREE.DirectionalLight(0xffd6a6, 0.56);
      rightSoft.position.set(4.6, 2.4, -2.4);
      scene.add(rightSoft);

      // Turntable disc with sodium ring (linearized to match sRGBEncoding output)
      const turntable = new THREE.Group();
      const baseCol = new THREE.Color(0x0b1020);
      if (baseCol.convertSRGBToLinear) baseCol.convertSRGBToLinear();
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2.75, 2.9, 0.08, 64),
        new THREE.MeshStandardMaterial({ color: baseCol, metalness: 0.55, roughness: 0.34 })
      );
      base.position.y = -0.04;
      base.receiveShadow = true;
      turntable.add(base);

      const ringCol = new THREE.Color(0xffa43d);
      if (ringCol.convertSRGBToLinear) ringCol.convertSRGBToLinear();
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.58, 2.66, 72),
        new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.004;
      turntable.add(ring);

      const innerCol = new THREE.Color(0xffc87a);
      if (innerCol.convertSRGBToLinear) innerCol.convertSRGBToLinear();
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(1.75, 1.78, 72),
        new THREE.MeshBasicMaterial({ color: innerCol, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.003;
      turntable.add(innerRing);

      // Soft contact shadow blob (follows the car, sized per model)
      const contactTex = makeContactTexture();
      const contact = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.85, depthWrite: false })
      );
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.006;
      scene.add(contact);
      STATE.contact = contact;
      STATE.contactTex = contactTex;
      STATE.floor = floor;

      scene.add(turntable);

      STATE.ok = true;
      STATE.canvas = canvas;
      STATE.renderer = renderer;
      STATE.scene = scene;
      STATE.camera = camera;
      STATE.turntable = turntable;
      STATE.keyLight = key;
      STATE.envTex = envTex;
      return true;
    } catch (err) {
      console.warn('[NFSThreeShowroom] WebGL init failed, falling back to 2D:', err);
      STATE.ok = false;
      return false;
    }
  }

  function disposeGroup(g) {
    if (!g) return;
    g.traverse(obj => {
      const geoShared = obj.geometry && (obj.geometry._nfsShared || (obj.geometry.userData && obj.geometry.userData._nfsShared));
      if (obj.geometry && !geoShared) obj.geometry.dispose();
      if (obj.material) {
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of list) {
          const matShared = m && (m._nfsShared || (m.userData && m.userData._nfsShared));
          if (m && !matShared) m.dispose();
        }
      }
    });
  }

  function addBox(parent, w, h, d, x, y, z, mat, cast) {
    const m = new THREE.Mesh(new window.THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (cast !== false) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }

  function buildCar(car, colorHex) {
    const THREE = window.THREE;
    const cfg = (window.NFSCar2D && window.NFSCar2D.cfg) ? window.NFSCar2D.cfg(car) : {};
    const dims = car.dims || [4.1, 1.66, 1.38];
    const L = dims[0], W = dims[1], H = dims[2];
    const bodyType = car.body || 'sedan';
    const isBig = bodyType === 'suv' || bodyType === 'jeep';
    const isVan = bodyType === 'van';
    const isPickup = bodyType === 'pickup';
    const isHatch = bodyType === 'hatch';

    const paintCol = new THREE.Color(colorHex || (car.colors && car.colors[0]) || '#d8d4c8');
    if (paintCol.convertSRGBToLinear) paintCol.convertSRGBToLinear();
    const paintMat = new THREE.MeshStandardMaterial({ color: paintCol, metalness: 0.46, roughness: 0.24 });
    const paintDarkMat = new THREE.MeshStandardMaterial({ color: paintCol.clone().multiplyScalar(0.55), metalness: 0.4, roughness: 0.36 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1624, metalness: 0.9, roughness: 0.08, transparent: true, opacity: 0.88 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x16181e, metalness: 0.25, roughness: 0.65 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce3ea, metalness: 0.95, roughness: 0.14 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x121316, metalness: 0.05, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: cfg.wheels === 'steel' ? 0x9aa2ab : 0xcad2dc, metalness: 0.88, roughness: 0.22 });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffe0a8, emissiveIntensity: 0.9, roughness: 0.15 });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xffa42e, emissive: 0xff8010, emissiveIntensity: 0.45, roughness: 0.25 });
    const brakeMat = new THREE.MeshStandardMaterial({ color: 0xc92020, emissive: 0xff2620, emissiveIntensity: 0.72, roughness: 0.2 });
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xebe6d6, roughness: 0.75 });

    const bumpKind = cfg.bumpers || 'body';
    const bumperMat = bumpKind === 'chrome' ? chromeMat : bumpKind === 'black' ? trimMat : paintDarkMat;

    const g = new THREE.Group();
    const wr = Math.min(isBig ? 0.39 : 0.32, Math.max(0.24, H * (cfg.wr || 0.20)));
    const clearance = isBig ? wr * 0.65 : isVan ? wr * 0.55 : wr * 0.48;
    const beltY = isBig ? H * 0.60 : isVan ? H * 0.60 : H * (cfg.belt || 0.55);
    const bodyH = Math.max(0.32, beltY - clearance);
    const bodyCenterY = clearance + bodyH / 2;

    // Main lower chassis
    addBox(g, W, bodyH, L, 0, bodyCenterY, 0, paintMat);
    // Lower dark rocker skirt
    addBox(g, W * 0.985, 0.08, L * 0.86, 0, clearance + 0.02, 0, trimMat);
    // Subtle side crease trim
    for (const sx of [-1, 1]) {
      addBox(g, 0.018, 0.032, L * 0.82, sx * (W / 2 + 0.005), clearance + bodyH * 0.52, 0, cfg.trim === 'chrome' ? chromeMat : trimMat);
    }

    // Greenhouse / cabin profile per body type
    const cabH = Math.max(0.34, H - beltY);
    const cabW = W * (isVan ? 0.93 : isBig ? 0.91 : 0.86);
    const cabZ0 = isVan ? -L * 0.45 : isHatch ? -L * 0.41 : isBig ? -L * 0.44 : isPickup ? -L * 0.06 : -L * 0.30;
    const cabZ1 = isVan ? L * 0.44 : isPickup ? L * 0.22 : L * 0.21;
    const cabLen = cabZ1 - cabZ0;
    const cabCz = (cabZ0 + cabZ1) / 2;

    // Roof + cabin shell using extruded side profile for authentic raked A/C pillars!
    const shape = new THREE.Shape();
    const rF = isVan ? L * 0.38 : isPickup ? L * 0.16 : L * 0.13;
    const rR = isVan ? -L * 0.44 : isHatch ? -L * 0.33 : isBig ? -L * 0.41 : isPickup ? -L * 0.04 : -L * 0.21;
    const bF = isVan ? L * 0.46 : isPickup ? L * 0.29 : L * 0.29;
    const bR = isVan ? -L * 0.47 : isHatch ? -L * 0.44 : isBig ? -L * 0.46 : isPickup ? -L * 0.06 : -L * 0.34;
    shape.moveTo(bR, beltY - 0.02);
    shape.lineTo(rR, H);
    shape.lineTo(rF, H);
    shape.lineTo(bF, beltY - 0.02);
    shape.closePath();

    const cabGeo = new THREE.ExtrudeGeometry(shape, { depth: cabW, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2 });
    cabGeo.translate(0, 0, -cabW / 2);
    cabGeo.rotateY(-Math.PI / 2);
    const cabMesh = new THREE.Mesh(cabGeo, paintMat);
    cabMesh.castShadow = true;
    cabMesh.receiveShadow = true;
    g.add(cabMesh);

    // Side windows (inset flush slightly proud of cabin shell)
    const sideGlass = new THREE.Shape();
    sideGlass.moveTo(bR + 0.05, beltY + 0.03);
    sideGlass.lineTo(rR + 0.04, H - 0.055);
    sideGlass.lineTo(rF - 0.04, H - 0.055);
    sideGlass.lineTo(bF - 0.06, beltY + 0.03);
    sideGlass.closePath();
    const sgGeo = new THREE.ExtrudeGeometry(sideGlass, { depth: cabW + 0.052, bevelEnabled: false });
    sgGeo.translate(0, 0, -(cabW + 0.052) / 2);
    sgGeo.rotateY(-Math.PI / 2);
    g.add(new THREE.Mesh(sgGeo, glassMat));

    // B-pillars + dark window sill trim
    if (!isPickup) {
      const bz = (cabZ0 + cabZ1) / 2;
      addBox(g, cabW + 0.062, cabH * 0.88, 0.055, 0, beltY + cabH * 0.44, bz, trimMat, false);
    }

    // Windscreen & rear glass planes (front slopes back toward roof, rear slopes forward toward roof)
    const winW = cabW * 0.88;
    const fAng = Math.atan2(bF - rF, cabH);
    const fLen = Math.hypot(bF - rF, cabH) * 0.9;
    const fWin = addBox(g, winW, fLen, 0.025, 0, beltY + cabH * 0.49, (bF + rF) / 2 + 0.012, glassMat, false);
    fWin.rotation.x = -fAng;

    const rAng = Math.atan2(rR - bR, cabH);
    const rLen = Math.hypot(rR - bR, cabH) * 0.88;
    const rWin = addBox(g, winW * 0.96, rLen, 0.025, 0, beltY + cabH * 0.49, (bR + rR) / 2 - 0.012, glassMat, false);
    rWin.rotation.x = rAng;

    // Pickup open bed (Hilux)
    if (isPickup) {
      const bedLen = L * 0.44;
      const bedZ = -L / 2 + bedLen / 2;
      addBox(g, W * 0.86, 0.04, bedLen - 0.08, 0, beltY + 0.015, bedZ, trimMat);
      for (const sx of [-1, 1]) {
        addBox(g, 0.08, 0.14, bedLen, sx * (W / 2 - 0.04), beltY + 0.06, bedZ, paintMat);
      }
      addBox(g, W, 0.14, 0.08, 0, beltY + 0.06, -L / 2 + 0.04, paintMat);
    }

    // Roof rails (Pajero)
    if (car.id === 'pajero') {
      for (const sx of [-1, 1]) {
        addBox(g, 0.045, 0.055, cabLen * 0.72, sx * cabW * 0.38, H + 0.03, cabCz, trimMat);
      }
    }

    // Front & rear bumpers
    const bumpY = clearance + 0.09;
    addBox(g, W * 1.02, 0.14, 0.16, 0, bumpY, L / 2 + 0.03, bumperMat);
    addBox(g, W * 1.02, 0.14, 0.16, 0, bumpY, -L / 2 - 0.03, bumperMat);
    if (car.id === 'pajero') {
      // Bull bar
      addBox(g, W * 0.94, 0.07, 0.08, 0, bumpY + 0.16, L / 2 + 0.10, chromeMat);
      for (const sx of [-1, 1]) addBox(g, 0.05, 0.28, 0.08, sx * W * 0.28, bumpY + 0.10, L / 2 + 0.10, chromeMat);
    }

    // Front face identity (symmetric left + right!)
    const fz = L / 2 + 0.008;
    const hy = clearance + bodyH * 0.62;
    if (car.id === 'e30') {
      // Iconic BMW E30 quad round lamps + twin kidney grille
      for (const sx of [-1, 1]) {
        for (const ox of [0.22, 0.32]) {
          const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.03, 18), trimMat);
          bezel.rotation.x = Math.PI / 2; bezel.position.set(sx * W * ox, hy, fz); g.add(bezel);
          const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.036, 18), lampMat);
          lens.rotation.x = Math.PI / 2; lens.position.set(sx * W * ox, hy, fz + 0.006); g.add(lens);
        }
        addBox(g, W * 0.08, 0.075, 0.025, sx * W * 0.42, hy - 0.01, fz + 0.004, amberMat, false);
        addBox(g, W * 0.065, 0.16, 0.028, sx * W * 0.05, hy + 0.01, fz + 0.004, chromeMat, false);
        addBox(g, W * 0.048, 0.135, 0.032, sx * W * 0.05, hy + 0.01, fz + 0.006, trimMat, false);
      }
    } else if (car.id === 'merc70' || car.id === 'w123') {
      // Tall chrome Mercedes radiator grille + standing emblem + round/rect lamps
      addBox(g, W * 0.30, 0.24, 0.03, 0, hy + 0.03, fz + 0.005, chromeMat, false);
      addBox(g, W * 0.26, 0.20, 0.034, 0, hy + 0.03, fz + 0.008, trimMat, false);
      for (let i = -2; i <= 2; i++) addBox(g, 0.012, 0.20, 0.038, i * W * 0.046, hy + 0.03, fz + 0.01, chromeMat, false);
      const star = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 8, 18), chromeMat);
      star.position.set(0, hy + 0.19, fz - 0.02); g.add(star);
      for (const sx of [-1, 1]) {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.036, 18), lampMat);
        lens.rotation.x = Math.PI / 2; lens.position.set(sx * W * 0.35, hy + 0.01, fz + 0.005); g.add(lens);
        addBox(g, W * 0.06, 0.08, 0.028, sx * W * 0.44, hy, fz + 0.004, amberMat, false);
      }
    } else {
      // Modern rectangular headlamps + grille + amber corners
      addBox(g, W * 0.36, 0.12, 0.026, 0, hy - 0.01, fz + 0.002, trimMat, false);
      addBox(g, W * 0.34, 0.022, 0.032, 0, hy, fz + 0.006, chromeMat, false);
      if (car.id === 'lancer') {
        addBox(g, 0.065, 0.055, 0.036, 0, hy, fz + 0.008, brakeMat, false);
      }
      for (const sx of [-1, 1]) {
        addBox(g, W * 0.22, 0.115, 0.026, sx * W * 0.32, hy, fz, trimMat, false);
        addBox(g, W * 0.19, 0.088, 0.032, sx * W * 0.32, hy, fz + 0.005, lampMat, false);
        addBox(g, W * 0.058, 0.085, 0.032, sx * W * 0.45, hy, fz + 0.005, amberMat, false);
      }
    }
    // Front plate
    addBox(g, W * 0.26, 0.085, 0.025, 0, bumpY + 0.01, L / 2 + 0.11, plateMat, false);

    // Rear face identity (symmetric left + right!)
    const rz = -L / 2 - 0.008;
    const ry = clearance + bodyH * (isBig || isVan ? 0.60 : 0.64);
    if (car.id === 'audi100') {
      // Full-width red rear light bar
      addBox(g, W * 0.90, 0.12, 0.026, 0, ry, rz, trimMat, false);
      addBox(g, W * 0.87, 0.09, 0.032, 0, ry, rz - 0.006, brakeMat, false);
    } else {
      const lw = isBig || isVan || isPickup ? W * 0.14 : W * 0.22;
      const lh = isBig || isVan ? 0.20 : 0.105;
      for (const sx of [-1, 1]) {
        addBox(g, lw + 0.024, lh + 0.022, 0.026, sx * W * 0.35, ry, rz, trimMat, false);
        addBox(g, lw, lh * 0.72, 0.032, sx * W * 0.35, ry + lh * 0.12, rz - 0.006, brakeMat, false);
        addBox(g, lw, lh * 0.24, 0.032, sx * W * 0.35, ry - lh * 0.34, rz - 0.006, amberMat, false);
      }
    }
    // Rear plate & exhaust
    if (car.id === 'pajero' || car.id === 'potohar') {
      // Spare tire mounted on tailgate
      const spTire = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.92, wr * 0.92, 0.22, 24), rubberMat);
      spTire.rotation.x = Math.PI / 2; spTire.position.set(0, ry + 0.04, rz - 0.11); spTire.castShadow = true; g.add(spTire);
      const spRim = new THREE.Mesh(new THREE.CylinderGeometry(wr * 0.56, wr * 0.56, 0.24, 18), rimMat);
      spRim.rotation.x = Math.PI / 2; spRim.position.set(0, ry + 0.04, rz - 0.115); g.add(spRim);
    } else {
      addBox(g, W * 0.28, 0.09, 0.025, 0, ry - 0.12, rz - 0.005, plateMat, false);
    }
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 12), chromeMat);
    exh.rotation.x = Math.PI / 2; exh.position.set(W * 0.30, bumpY - 0.08, -L / 2 - 0.07); g.add(exh);

    // Side mirrors
    for (const sx of [-1, 1]) {
      addBox(g, 0.11, 0.075, 0.08, sx * (W / 2 + 0.06), beltY + 0.09, bF - 0.14, paintMat);
    }

    // 4 wheels seated exactly at y = 0 inside wheel arches
    const axF = L * (cfg.axF || 0.31);
    const axR = L * (cfg.axR || -0.31);
    const trackW = W / 2 - 0.08;
    const tireGeo = new THREE.CylinderGeometry(wr, wr, 0.21, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(wr * 0.62, wr * 0.62, 0.225, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(wr * 0.22, wr * 0.22, 0.24, 12);
    hubGeo.rotateZ(Math.PI / 2);

    for (const sx of [-1, 1]) {
      for (const zz of [axF, axR]) {
        const w = new THREE.Mesh(tireGeo, rubberMat);
        w.position.set(sx * trackW, wr, zz); w.castShadow = true; g.add(w);
        const rm = new THREE.Mesh(rimGeo, rimMat);
        rm.position.set(sx * trackW, wr, zz); g.add(rm);
        const hb = new THREE.Mesh(hubGeo, chromeMat);
        hb.position.set(sx * trackW, wr, zz); g.add(hb);
      }
    }

    // Subtle sport lip spoiler on Lancer / Civic 96 / E30
    if (car.id === 'lancer' || car.id === 'civic96' || car.id === 'e30') {
      addBox(g, W * 0.88, 0.045, 0.12, 0, beltY + 0.055, -L / 2 + 0.12, car.id === 'e30' ? trimMat : paintMat);
    }

    return g;
  }

  function render(hostEl, car, colorHex, opts) {
    if (!ensureInit(hostEl)) return false;
    opts = opts || {};

    const w = Math.max(1, hostEl.clientWidth || 640);
    const h = Math.max(1, hostEl.clientHeight || 360);
    if (w !== STATE.lastW || h !== STATE.lastH) {
      STATE.lastW = w; STATE.lastH = h;
      const isMobR = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      const fit1080R = Math.min((h > w ? 1080 : 1920) / w, (h > w ? 1920 : 1080) / h);
      STATE.renderer.setPixelRatio(Math.floor(Math.min(window.devicePixelRatio || 1, fit1080R, isMobR ? 1.5 : 2) * 1000) / 1000);
      STATE.renderer.setSize(w, h, false);
      STATE.camera.aspect = w / h;
      STATE.camera.updateProjectionMatrix();
    }

    const cm = window.NFSCarModels;
    const hasExt = cm && cm.hasExternalModel && cm.hasExternalModel(car.id);
    if (cm && !hasExt && cm.loadExternalModel && window.location && window.location.protocol !== 'file:') {
      // Trigger async GLB fetch and keep the turntable sleek/empty (no boxy fallback flash!)
      cm.loadExternalModel(car.id);
      if (STATE.carGroup) {
        STATE.scene.remove(STATE.carGroup);
        disposeGroup(STATE.carGroup);
        STATE.carGroup = null;
        STATE.carKey = '';
      }
      if (STATE.contact) STATE.contact.visible = false;
      const tWait = nowMs();
      const dtW = STATE.lastNow ? Math.min(0.1, Math.max(0.001, (tWait - STATE.lastNow) / 1000)) : 0.016;
      STATE.lastNow = tWait;
      if (STATE.turntable) STATE.turntable.rotation.y += dtW * 0.45;
      STATE.canvas.style.display = 'block';
      STATE.renderer.render(STATE.scene, STATE.camera);
      return true;
    }
    if (STATE.contact) STATE.contact.visible = true;

    const mVer = (cm && cm.getModelVersion) ? cm.getModelVersion(car.id) : 0;
    const key = (car.id || '') + '|' + (colorHex || '') + '|v' + mVer;
    if (key !== STATE.carKey) {
      if (STATE.carGroup) {
        STATE.scene.remove(STATE.carGroup);
        disposeGroup(STATE.carGroup);
      }
      STATE.carGroup = (cm && cm.buildCar)
        ? cm.buildCar(car, colorHex, { detail: 'high' })
        : new THREE.Group();
      // Normalize every source model to the same turntable origin using precise
      // vertex bounds so rotated wheels (e.g. Potohar/Corolla SE) never float.
      const bounds = new THREE.Box3().setFromObject(STATE.carGroup, true);
      const size = new THREE.Vector3(); const center = new THREE.Vector3();
      if (!bounds.isEmpty()) {
        bounds.getSize(size); bounds.getCenter(center);
        STATE.carGroup.position.set(-center.x, -bounds.min.y, -center.z);
        STATE.modelMetrics = {
          width: Math.max(0.8, size.x), length: Math.max(1.1, size.z), height: Math.max(0.65, size.y)
        };
      } else {
        const d = (car && car.dims) || [4.1, 1.66, 1.38];
        STATE.modelMetrics = { width: Math.max(0.8, d[1]), length: Math.max(1.1, d[0]), height: Math.max(0.65, d[2]) };
      }
      STATE.scene.add(STATE.carGroup);
      STATE.carKey = key;
      STATE.camDist = 0; // re-fit camera for the new model
      const mm = STATE.modelMetrics;
      if (STATE.contact) STATE.contact.scale.set(mm.width * 1.65, mm.length * 1.34, 1);
      if (STATE.turntable) {
        const discScale = Math.max(0.92, Math.min(1.24, Math.max(mm.width, mm.length * 0.70) / 2.9));
        STATE.turntable.scale.setScalar(discScale);
      }
    }

    const tNow = nowMs();
    const dt = STATE.lastNow ? Math.min(0.1, Math.max(0.001, (tNow - STATE.lastNow) / 1000)) : 0.016;
    STATE.lastNow = tNow;
    const yawTarget = opts.yaw != null ? opts.yaw : 0.72 + Math.sin((opts.t || 0) * 0.45) * 0.25;
    // Critically-damped follow: smooth turntable even with jittery frame timing
    if (STATE.yaw == null || !isFinite(STATE.yaw)) STATE.yaw = yawTarget;
    else STATE.yaw += wrapPi(yawTarget - STATE.yaw) * (1 - Math.exp(-dt * 16));
    const yaw = STATE.yaw;
    if (STATE.carGroup) STATE.carGroup.rotation.y = yaw;
    if (STATE.turntable) STATE.turntable.rotation.y = yaw; // Locked 1:1 so the car never skates!
    if (STATE.contact) STATE.contact.rotation.z = yaw;

    // Heroic low 3/4 stance, auto-distanced so wide cars never clip in 3-column panels
    const mm = STATE.modelMetrics || { width: (car.dims || [4.1, 1.66, 1.38])[1], length: (car.dims || [4.1, 1.66, 1.38])[0], height: (car.dims || [4.1, 1.66, 1.38])[2] };
    // Auto-fit: bounding radius of the car swept over any yaw, fitted to the tighter of vertical/horizontal FOV
    const aspect = Math.max(0.3, STATE.camera.aspect);
    const vf = STATE.camera.fov * Math.PI / 180;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
    const rad = Math.max(1.2, Math.hypot(mm.length, mm.width) * 0.5 * 1.04);
    const fitHalf = Math.min(vf, hf) / 2;
    const fitDist = (rad / Math.sin(fitHalf)) * 0.90 + 0.52;
    const targetDist = Math.min(40, fitDist / Math.max(0.72, opts.zoom || 1));
    const targetY = Math.max(0.95, mm.height * 0.92) + (aspect < 1 ? (1 - aspect) * mm.height * 0.9 : 0);
    if (!STATE.camDist) { STATE.camDist = targetDist; STATE.camY = targetY; }
    else {
      const k = 1 - Math.exp(-dt * 6);
      STATE.camDist += (targetDist - STATE.camDist) * k;
      STATE.camY += (targetY - STATE.camY) * k;
    }
    STATE.camera.far = Math.max(60, STATE.camDist * 4);
    STATE.camera.position.set(0, STATE.camY, STATE.camDist);
    STATE.camera.lookAt(0, mm.height * 0.43, 0);
    STATE.camera.updateProjectionMatrix();

    STATE.canvas.style.display = 'block';
    STATE.renderer.render(STATE.scene, STATE.camera);
    return true;
  }

  function hide() {
    if (STATE.canvas) STATE.canvas.style.display = 'none';
  }

  function release() {
    if (STATE.carGroup) { STATE.scene.remove(STATE.carGroup); disposeGroup(STATE.carGroup); STATE.carGroup = null; }
    if (STATE.envTex) { STATE.envTex.dispose(); STATE.envTex = null; }
    if (STATE.contactTex) { STATE.contactTex.dispose(); STATE.contactTex = null; }
    if (STATE.contact) { if (STATE.contact.geometry) STATE.contact.geometry.dispose(); if (STATE.contact.material) STATE.contact.material.dispose(); STATE.contact = null; }
    if (STATE.turntable) { disposeGroup(STATE.turntable); STATE.turntable = null; }
    if (STATE.floor) { if (STATE.floor.geometry) STATE.floor.geometry.dispose(); if (STATE.floor.material) { if (STATE.floor.material.map) STATE.floor.material.map.dispose(); STATE.floor.material.dispose(); } STATE.floor = null; }
    if (STATE.renderer) {
      try { STATE.renderer.forceContextLoss(); } catch (e) {}
      try { STATE.renderer.dispose(); } catch (e) {}
      STATE.renderer = null;
    }
    if (STATE.canvas && STATE.canvas.parentElement) STATE.canvas.parentElement.removeChild(STATE.canvas);
    STATE.canvas = null; STATE.scene = null; STATE.camera = null; STATE.carKey = ''; STATE.ok = false;
    STATE.yaw = null; STATE.camDist = 0; STATE.camY = 0; STATE.modelMetrics = null; STATE.lastNow = 0; STATE.lastW = 0; STATE.lastH = 0;
  }

  window.NFSThreeShowroom = {
    isSupported: canUseThree,
    render,
    hide,
    release
  };
})();
