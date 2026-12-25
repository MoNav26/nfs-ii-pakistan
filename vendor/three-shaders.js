/* ============================================================================
 * NFS II — PAKISTAN : vendor/three-shaders.js
 * Custom GLSL atmospheric sky shader, 512px PBR road/facade generators,
 * and alpha-cutout layered foliage trees (Three.js UMD 0.149.0, zero deps).
 * All procedural CanvasTextures are marked `_nfsOwned = true` for disposal.
 * ============================================================================ */
(function () {
  'use strict';

  const FOLIAGE_TEX_CACHE = new Map();
  const FACADE_CACHE = new Map();
  const SHARED_GEO = new Map();

  function markOwned(tex) {
    if (tex) tex._nfsOwned = true;
    return tex;
  }

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'nfs');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function makeRng(seed) {
    let s = (seed >>> 0) || 19950814;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Sobel normal map generator from a grayscale height buffer (w*h Float32Array 0..1)
  function heightToNormalTexture(THREE, height, w, h, strength) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const s = strength || 2.2;
    const sample = (x, y) => {
      const xx = ((x % w) + w) % w;
      const yy = ((y % h) + h) % h;
      return height[yy * w + xx];
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tl = sample(x - 1, y - 1), tc = sample(x, y - 1), tr = sample(x + 1, y - 1);
        const ml = sample(x - 1, y),                             mr = sample(x + 1, y);
        const bl = sample(x - 1, y + 1), bc = sample(x, y + 1), br = sample(x + 1, y + 1);
        const dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        const dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        let nx = -dx * s, ny = -dy * s, nz = 1.0;
        const inv = 1.0 / Math.max(1e-5, Math.hypot(nx, ny, nz));
        nx *= inv; ny *= inv; nz *= inv;
        const i = (y * w + x) * 4;
        data[i + 0] = Math.round((nx * 0.5 + 0.5) * 255);
        data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        data[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = markOwned(new THREE.CanvasTexture(cv));
    if (THREE.RepeatWrapping !== undefined) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    return tex;
  }

  /* --------------------------------------------------------------------------
   * 1. Physically-inspired Rayleigh/Mie Atmospheric Sky Dome (GLSL)
   * -------------------------------------------------------------------------- */
  function makeAtmosphericSkyMesh(THREE) {
    const geo = new THREE.SphereGeometry(560, 40, 24);
    const uniforms = {
      uSunDir: { value: new THREE.Vector3(0.32, 0.24, 0.91).normalize() },
      uSkyTop: { value: new THREE.Color('#131b3d') },
      uSkyMid: { value: new THREE.Color('#7b3f6e') },
      uSkyHor: { value: new THREE.Color('#f2a65a') },
      uSunColor: { value: new THREE.Color('#ffd27a') },
      uNight: { value: 0.0 },
      uTime: { value: 0.0 },
      uCloudDensity: { value: 0.42 }
    };

    const vertexShader = [
      'varying vec3 vWorldDir;',
      'void main() {',
      '  vec4 wp = vec4(position, 1.0);',
      '  vWorldDir = normalize(position);',
      '  gl_Position = projectionMatrix * modelViewMatrix * wp;',
      '}'
    ].join('\n');

    const fragmentShader = [
      'precision mediump float;',
      'varying vec3 vWorldDir;',
      'uniform vec3 uSunDir;',
      'uniform vec3 uSkyTop;',
      'uniform vec3 uSkyMid;',
      'uniform vec3 uSkyHor;',
      'uniform vec3 uSunColor;',
      'uniform float uNight;',
      'uniform float uTime;',
      'uniform float uCloudDensity;',
      '',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(123.34, 456.21));',
      '  p += dot(p, p + 45.32);',
      '  return fract(p.x * p.y);',
      '}',
      'float vnoise(vec2 p) {',
      '  vec2 i = floor(p); vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = hash21(i);',
      '  float b = hash21(i + vec2(1.0, 0.0));',
      '  float c = hash21(i + vec2(0.0, 1.0));',
      '  float d = hash21(i + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'float fbm3(vec2 p) {',
      '  float v = 0.54 * vnoise(p);',
      '  v += 0.30 * vnoise(p * 2.09 + vec2(1.7, 9.2));',
      '  v += 0.16 * vnoise(p * 4.21 + vec2(6.3, 2.8));',
      '  return v;',
      '}',
      '',
      'void main() {',
      '  vec3 d = normalize(vWorldDir);',
      '  float h = clamp(d.y, 0.0, 1.0);',
      '  vec3 sunD = normalize(uSunDir);',
      '  vec3 moonD = normalize(vec3(-sunD.x * 0.85, max(0.18, -sunD.y * 0.75 + 0.38), sunD.z));',
      '',
      '  // Rayleigh vertical gradient: horizon -> mid -> zenith',
      '  vec3 sky = mix(uSkyHor, uSkyMid, smoothstep(0.0, 0.23, h));',
      '  sky = mix(sky, uSkyTop, smoothstep(0.14, 0.61, h));',
      '',
      '  // Mie forward sunset scattering glow around sun',
      '  float cosTheta = max(dot(d, sunD), 0.0);',
      '  float mie = pow(cosTheta, 10.0) * 0.13 + pow(cosTheta, 95.0) * 0.55;',
      '  float sunFade = smoothstep(-0.18, 0.14, sunD.y) * (1.0 - uNight * 0.82);',
      '  sky += uSunColor * mie * sunFade;',
      '',
      '  // Crisp sun disc',
      '  float sunDisc = smoothstep(0.9982, 0.9993, dot(d, sunD)) * sunFade;',
      '  sky += uSunColor * sunDisc * 2.6;',
      '',
      '  // Rising moon at dusk/night',
      '  float moonCos = dot(d, moonD);',
      '  float moonDisc = smoothstep(0.9986, 0.9994, moonCos) * uNight;',
      '  float moonHalo = pow(max(moonCos, 0.0), 32.0) * 0.35 * uNight;',
      '  sky += vec3(0.84, 0.90, 1.0) * (moonDisc * 1.45 + moonHalo);',
      '',
      '  // Subtle horizon band haze',
      '  float horBand = exp(-abs(d.y) * 9.0);',
      '  sky = mix(sky, mix(uSkyHor, uSunColor, 0.22 * sunFade), horBand * 0.38);',
      '',
      '  // 3-octave drifting procedural clouds with backlit silver-gold rims',
      '  if (d.y > 0.03) {',
      '    vec2 cuv = d.xz / (d.y + 0.16) * 1.55 + vec2(uTime * 0.014, uTime * 0.007);',
      '    float n = fbm3(cuv);',
      '    float nSun = fbm3(cuv + sunD.xz * 0.09);',
      '    float edge = clamp((n - nSun) * 2.6 + 0.5, 0.0, 1.0);',
      '    float cloud = smoothstep(0.60 - uCloudDensity * 0.36, 0.86 - uCloudDensity * 0.18, n);',
      '    cloud *= smoothstep(0.03, 0.18, d.y) * smoothstep(0.98, 0.44, h);',
      '    vec3 cLit = mix(vec3(0.96, 0.93, 0.90), uSunColor * 1.25, 0.38 + 0.42 * pow(cosTheta, 2.5));',
      '    vec3 cShadow = mix(uSkyMid * 0.72, vec3(0.28, 0.26, 0.32), 0.45);',
      '    vec3 cDay = mix(cShadow, cLit, edge);',
      '    vec3 cNight = mix(vec3(0.06, 0.08, 0.14), vec3(0.16, 0.20, 0.30), edge);',
      '    vec3 cCol = mix(cDay, cNight, uNight * 0.88);',
      '    sky = mix(sky, cCol, cloud * 0.68);',
      '  }',
      '',
      '  // Twinkling night starfield',
      '  if (uNight > 0.08 && d.y > 0.05) {',
      '    vec2 suv = floor(vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0))) * 115.0);',
      '    float sr = hash21(suv);',
      '    if (sr > 0.992) {',
      '      float tw = 0.65 + 0.35 * sin(uTime * 2.4 + sr * 40.0);',
      '      float sFade = smoothstep(0.05, 0.35, d.y) * smoothstep(0.08, 0.65, uNight);',
      '      sky += vec3(0.92, 0.95, 1.0) * tw * sFade * 0.95;',
      '    }',
      '  }',
      '',
      '  gl_FragColor = vec4(sky, 1.0);',
      '}'
    ].join('\n');

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'nfsAtmosphericSky';
    mesh.frustumCulled = false;
    mesh.renderOrder = -10;
    mesh.userData.isAtmosphericSky = true;
    return mesh;
  }

  /* --------------------------------------------------------------------------
   * 2. 512px Procedural PBR Road Textures (Albedo + Normal + Roughness)
   * -------------------------------------------------------------------------- */
  function makeRoadPBR(THREE, stage) {
    const isRain = !!(stage && stage.weather === 'rain');
    const isDust = !!(stage && stage.weather === 'dust');
    const city = (stage && stage.city) || '';
    const W = 512, H = 512;
    const rng = makeRng(hashSeed('road|' + ((stage && stage.id) || 'def')));

    const TRACKS = [59, 111, 230, 282, 401, 453];
    // Shared height buffer for Sobel normal map (aligned with albedo/roughness tire tracks)
    const height = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        // Multi-scale tarmac aggregate + subtle binder wave + longitudinal tire ruts
        const agg = (rng() - 0.5) * 0.36;
        const coarse = Math.sin(x * 0.08 + Math.cos(y * 0.05)) * Math.cos(y * 0.07) * 0.10;
        const micro = Math.sin(x * 0.37) * Math.cos(y * 0.31) * 0.07;
        let rut = 0;
        for (const tx of TRACKS) {
          const d = Math.abs(x - tx);
          if (d < 15) rut -= (1 - d / 15) * 0.24;
        }
        height[y * W + x] = 0.5 + agg + coarse + micro + rut;
      }
    }

    // Realistic asphalt patch repairs stamped into height + albedo
    const patches = [];
    const patchCount = city === 'Islamabad' ? 1 : (city === 'Peshawar' || city === 'Quetta' ? 4 : 2);
    for (let i = 0; i < patchCount; i++) {
      const px = 48 + Math.floor(rng() * (W - 140));
      const py = 24 + Math.floor(rng() * (H - 120));
      const pw = 42 + Math.floor(rng() * 58);
      const ph = 48 + Math.floor(rng() * 72);
      patches.push({ px, py, pw, ph, darker: rng() > 0.35 });
      for (let yy = py; yy < Math.min(H, py + ph); yy++) {
        for (let xx = px; xx < Math.min(W, px + pw); xx++) {
          const border = xx - px < 2 || yy - py < 2 || px + pw - xx <= 2 || py + ph - yy <= 2;
          height[yy * W + xx] += border ? -0.22 : 0.08;
        }
      }
    }

    // Subtle asphalt cracks stamped into height + albedo
    const cracks = [];
    for (let i = 0; i < (isRain || city === 'Peshawar' || city === 'Quetta' ? 10 : 5); i++) {
      let cx = rng() * W, cy = rng() * H;
      const pts = [[cx, cy]];
      for (let s = 0; s < 16; s++) {
        cx += (rng() - 0.5) * 28;
        cy += (rng() - 0.5) * 28;
        pts.push([cx, cy]);
        const ix = ((Math.round(cx) % W) + W) % W;
        const iy = ((Math.round(cy) % H) + H) % H;
        height[iy * W + ix] = 0.04;
      }
      cracks.push(pts);
    }

    // Albedo map
    const aCv = document.createElement('canvas');
    aCv.width = W; aCv.height = H;
    const ac = aCv.getContext('2d');
    ac.fillStyle = isRain ? '#2c3240' : isDust ? '#564d44' : '#40444e';
    ac.fillRect(0, 0, W, H);

    // Subtle tonal mottling across asphalt slabs so tiling never reads flat
    for (let i = 0; i < 36; i++) {
      const mx = rng() * W, my = rng() * H, mr = 28 + rng() * 64;
      const mg = ac.createRadialGradient(mx, my, 4, mx, my, mr);
      mg.addColorStop(0, i % 2 === 0 ? 'rgba(255,250,242,0.045)' : 'rgba(8,10,14,0.08)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ac.fillStyle = mg;
      ac.beginPath(); ac.arc(mx, my, mr, 0, Math.PI * 2); ac.fill();
    }

    // Fine + coarse mineral aggregate grit
    for (let i = 0; i < 12000; i++) {
      const x = rng() * W, y = rng() * H;
      const lum = rng();
      const sz = lum > 0.92 ? 2.6 : 1.7;
      ac.fillStyle = lum > 0.52
        ? `rgba(255,250,240,${(0.03 + (lum - 0.5) * 0.095).toFixed(3)})`
        : `rgba(0,0,0,${(0.09 + (0.5 - lum) * 0.16).toFixed(3)})`;
      ac.fillRect(x, y, sz, sz);
    }

    // Asphalt patch rectangles with black tar-sealed borders
    for (const pt of patches) {
      ac.fillStyle = pt.darker ? 'rgba(22,24,30,0.42)' : 'rgba(92,94,102,0.22)';
      ac.fillRect(pt.px, pt.py, pt.pw, pt.ph);
      ac.strokeStyle = 'rgba(10,11,14,0.55)';
      ac.lineWidth = 2.5;
      ac.strokeRect(pt.px, pt.py, pt.pw, pt.ph);
    }

    // Feathered rubberized tire tracks + faint oil darkening in lane centers
    for (const tx of TRACKS) {
      const tg = ac.createLinearGradient(tx - 16, 0, tx + 16, 0);
      const a0 = isRain ? 0.44 : 0.30;
      tg.addColorStop(0, 'rgba(6,8,12,0)');
      tg.addColorStop(0.5, `rgba(6,8,12,${a0})`);
      tg.addColorStop(1, 'rgba(6,8,12,0)');
      ac.fillStyle = tg;
      ac.fillRect(tx - 16, 0, 32, H);
    }
    for (const lc of [85, 256, 427]) {
      const og = ac.createLinearGradient(lc - 10, 0, lc + 10, 0);
      og.addColorStop(0, 'rgba(12,10,8,0)');
      og.addColorStop(0.5, 'rgba(12,10,8,0.12)');
      og.addColorStop(1, 'rgba(12,10,8,0)');
      ac.fillStyle = og;
      ac.fillRect(lc - 10, 0, 20, H);
    }

    // Edge grime + dust drift along shoulders
    for (const sx of [0, W - 52]) {
      const g = ac.createLinearGradient(sx, 0, sx === 0 ? 52 : W, 0);
      const edgeCol = isDust ? 'rgba(188,152,104,0.44)' : isRain ? 'rgba(10,14,18,0.42)' : 'rgba(116,104,84,0.22)';
      g.addColorStop(sx === 0 ? 0 : 1, edgeCol);
      g.addColorStop(sx === 0 ? 1 : 0, 'rgba(0,0,0,0)');
      ac.fillStyle = g;
      ac.fillRect(sx, 0, 52, H);
    }

    // Dark tar-sealed cracks
    ac.strokeStyle = 'rgba(8,9,12,0.60)';
    ac.lineWidth = 1.8;
    for (const pts of cracks) {
      ac.beginPath();
      ac.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) ac.lineTo(pts[k][0], pts[k][1]);
      ac.stroke();
    }

    // Crisp Pakistani edge lines & weathered lane dashes (with realistic tire scuffing)
    ac.fillStyle = isRain ? 'rgba(232,226,204,0.84)' : 'rgba(246,240,218,0.88)';
    ac.fillRect(10, 0, 10, H);
    ac.fillRect(W - 20, 0, 10, H);
    ac.fillStyle = 'rgba(242,235,212,0.52)';
    for (const oy of [0, 256]) {
      ac.fillRect(168, oy + 12, 8, 126);
      ac.fillRect(336, oy + 12, 8, 126);
    }
    // Slight grit chips punched into painted road lines so they read weathered
    ac.fillStyle = isRain ? '#2c3240' : isDust ? '#564d44' : '#40444e';
    for (let i = 0; i < 240; i++) {
      const lx = [12, 170, 338, W - 18][i % 4] + (rng() * 6 - 1);
      ac.fillRect(lx, rng() * H, 2.5, 2 + rng() * 4);
    }

    const map = markOwned(new THREE.CanvasTexture(aCv));
    map.encoding = THREE.sRGBEncoding;
    if (THREE.RepeatWrapping !== undefined) {
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.RepeatWrapping;
    }
    map.anisotropy = 8;

    // Roughness map (dark = glossy wet/worn specular reflection)
    const rCv = document.createElement('canvas');
    rCv.width = W; rCv.height = H;
    const rc = rCv.getContext('2d');
    rc.fillStyle = isRain ? '#666666' : '#c6c6c6';
    rc.fillRect(0, 0, W, H);
    // Fine grain roughness breakup
    for (let i = 0; i < 2400; i++) {
      const v = isRain ? 72 + Math.floor(rng() * 48) : 165 + Math.floor(rng() * 58);
      rc.fillStyle = `rgb(${v},${v},${v})`;
      rc.fillRect(rng() * W, rng() * H, 3, 3);
    }
    // Worn tire tracks are noticeably smoother/glossier
    rc.fillStyle = isRain ? '#383838' : '#8c8c8c';
    for (const tx of TRACKS) rc.fillRect(tx - 13, 0, 26, H);
    // Tarred patches reflect slightly differently
    for (const pt of patches) {
      rc.fillStyle = isRain ? '#2c2c2c' : '#9c9c9c';
      rc.fillRect(pt.px, pt.py, pt.pw, pt.ph);
    }
    // Glossy puddles with feathered damp outer ring
    const puddleCount = isRain ? 26 : (city === 'Karachi' || city === 'Lahore') ? 7 : 2;
    for (let i = 0; i < puddleCount; i++) {
      const px = 42 + rng() * (W - 84);
      const py = 24 + rng() * (H - 48);
      const rx = 24 + rng() * (isRain ? 72 : 36);
      const g = rc.createRadialGradient(px, py, 2, px, py, rx);
      g.addColorStop(0, isRain ? '#0e0e0e' : '#3e3e3e');
      g.addColorStop(0.55, isRain ? '#282828' : '#6c6c6c');
      g.addColorStop(1, 'rgba(110,110,110,0)');
      rc.fillStyle = g;
      rc.beginPath(); rc.arc(px, py, rx, 0, Math.PI * 2); rc.fill();
    }
    const roughnessMap = markOwned(new THREE.CanvasTexture(rCv));
    if (THREE.RepeatWrapping !== undefined) {
      roughnessMap.wrapS = THREE.RepeatWrapping;
      roughnessMap.wrapT = THREE.RepeatWrapping;
    }

    const normalMap = heightToNormalTexture(THREE, height, W, H, isRain ? 1.9 : 2.8);
    return { map, normalMap, roughnessMap };
  }

  /* --------------------------------------------------------------------------
   * 3. Alpha-Cutout Foliage Textures & Layered Leaf-Card Trees
   * -------------------------------------------------------------------------- */
  function makeFoliageTextures(THREE) {
    if (FOLIAGE_TEX_CACHE.size > 0) {
      return {
        palmFrond: FOLIAGE_TEX_CACHE.get('palmFrond'),
        pineBranch: FOLIAGE_TEX_CACHE.get('pineBranch'),
        broadLeaf: FOLIAGE_TEX_CACHE.get('broadLeaf')
      };
    }

    const makeTex = (drawFn) => {
      const cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);
      drawFn(ctx);
      const t = markOwned(new THREE.CanvasTexture(cv));
      if (THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
      return t;
    };

    const palmFrond = makeTex((c) => {
      // Central rib
      c.strokeStyle = '#3c5a20';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(128, 250);
      c.quadraticCurveTo(128, 120, 128, 14);
      c.stroke();
      // Feather leaflets
      for (let i = 0; i < 20; i++) {
        const t = i / 19;
        const y = 236 - t * 212;
        const len = Math.sin(t * Math.PI * 0.92 + 0.14) * 108;
        c.fillStyle = i % 2 === 0 ? '#2f5f24' : '#3d742c';
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(128, y);
          c.quadraticCurveTo(128 + s * len * 0.55, y - 10, 128 + s * len, y + 18);
          c.quadraticCurveTo(128 + s * len * 0.52, y + 4, 128, y + 6);
          c.closePath();
          c.fill();
        }
      }
    });

    const pineBranch = makeTex((c) => {
      const rng = makeRng(7711);
      for (let i = 0; i < 6; i++) {
        const cy = 212 - i * 32;
        const span = 112 - i * 13;
        c.fillStyle = i % 2 === 0 ? '#183724' : '#214830';
        c.beginPath();
        c.moveTo(128, cy - 30);
        c.lineTo(128 + span, cy + 20);
        c.lineTo(128, cy + 6);
        c.lineTo(128 - span, cy + 20);
        c.closePath();
        c.fill();
        // Pine needle tufts along branch edges
        c.strokeStyle = '#2d5c3b';
        c.lineWidth = 3;
        for (let n = 0; n < 18; n++) {
          const sx = 128 + (rng() * 2 - 1) * span * 0.92;
          const sy = cy - 6 + rng() * 24;
          c.beginPath();
          c.moveTo(sx, sy);
          c.lineTo(sx + (rng() - 0.5) * 18, sy + 12 + rng() * 10);
          c.stroke();
        }
      }
    });

    const broadLeaf = makeTex((c) => {
      const rng = makeRng(4499);
      const greens = ['#1f4b23', '#2a5f2c', '#367236', '#46833c', '#265326'];
      for (let i = 0; i < 42; i++) {
        const a = rng() * Math.PI * 2;
        const r = rng() * 78;
        const lx = 128 + Math.cos(a) * r;
        const ly = 128 + Math.sin(a) * r;
        const rad = 20 + rng() * 24;
        c.fillStyle = greens[i % greens.length];
        c.beginPath();
        c.ellipse(lx, ly, rad, rad * 0.65, a, 0, Math.PI * 2);
        c.fill();
      }
    });

    FOLIAGE_TEX_CACHE.set('palmFrond', palmFrond);
    FOLIAGE_TEX_CACHE.set('pineBranch', pineBranch);
    FOLIAGE_TEX_CACHE.set('broadLeaf', broadLeaf);
    return { palmFrond, pineBranch, broadLeaf };
  }

  function getCachedGeo(key, factory) {
    let g = SHARED_GEO.get(key);
    if (!g) {
      g = factory();
      g._nfsShared = true;
      SHARED_GEO.set(key, g);
    }
    return g;
  }

  function makeFoliageTree(THREE, kind, seed) {
    const texs = makeFoliageTextures(THREE);
    const rng = makeRng((seed | 0) + hashSeed(kind || 'neem'));
    const g = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: kind === 'palm' ? 0x5c4632 : 0x3a2a1e });

    if (kind === 'palm') {
      const h = 6.6 + rng() * 2.4;
      const trunk = new THREE.Mesh(
        getCachedGeo('palmTrunk', () => new THREE.CylinderGeometry(0.14, 0.28, 1, 7)),
        trunkMat
      );
      trunk.scale.set(1, h, 1);
      trunk.position.y = h * 0.5;
      trunk.rotation.z = (rng() - 0.5) * 0.14;
      trunk.castShadow = true;
      g.add(trunk);

      const frondMat = new THREE.MeshLambertMaterial({
        map: texs.palmFrond,
        alphaTest: 0.40,
        side: THREE.DoubleSide
      });
      const frondGeo = getCachedGeo('palmFrondCard', () => {
        const pg = new THREE.PlaneGeometry(2.1, 3.6);
        pg.translate(0, 1.8, 0);
        return pg;
      });
      for (let i = 0; i < 8; i++) {
        const card = new THREE.Mesh(frondGeo, frondMat);
        card.position.set(0, h - 0.15, 0);
        card.rotation.y = (i / 8) * Math.PI * 2 + rng() * 0.2;
        card.rotation.x = 1.05 + (i % 2) * 0.32;
        g.add(card);
      }
    } else if (kind === 'pine') {
      const h = 6.0 + rng() * 2.5;
      const trunk = new THREE.Mesh(
        getCachedGeo('pineTrunk', () => new THREE.CylinderGeometry(0.16, 0.28, 1, 7)),
        trunkMat
      );
      trunk.scale.set(1, h * 0.55, 1);
      trunk.position.y = h * 0.275;
      trunk.castShadow = true;
      g.add(trunk);

      const branchMat = new THREE.MeshLambertMaterial({
        map: texs.pineBranch,
        alphaTest: 0.42,
        side: THREE.DoubleSide
      });
      const cardGeo = getCachedGeo('pineCard', () => new THREE.PlaneGeometry(4.6, 5.8));
      for (let i = 0; i < 3; i++) {
        const card = new THREE.Mesh(cardGeo, branchMat);
        card.position.y = h * 0.56;
        card.rotation.y = (i / 3) * Math.PI;
        card.castShadow = true;
        g.add(card);
      }
    } else {
      // Broadleaf neem / banyan
      const h = 5.4 + rng() * 1.8;
      const trunk = new THREE.Mesh(
        getCachedGeo('neemTrunk', () => new THREE.CylinderGeometry(0.20, 0.34, 1, 7)),
        trunkMat
      );
      trunk.scale.set(1, h * 0.52, 1);
      trunk.position.y = h * 0.26;
      trunk.castShadow = true;
      g.add(trunk);

      const leafMat = new THREE.MeshLambertMaterial({
        map: texs.broadLeaf,
        alphaTest: 0.42,
        side: THREE.DoubleSide
      });
      const leafGeo = getCachedGeo('leafCard', () => new THREE.PlaneGeometry(4.2, 4.2));
      for (let i = 0; i < 4; i++) {
        const card = new THREE.Mesh(leafGeo, leafMat);
        card.position.set((rng() - 0.5) * 0.8, h * 0.68 + (rng() - 0.5) * 0.8, (rng() - 0.5) * 0.8);
        card.rotation.set((rng() - 0.5) * 0.5, (i / 4) * Math.PI, (rng() - 0.5) * 0.25);
        card.castShadow = true;
        g.add(card);
      }
    }
    g.userData.kind = kind || 'neem';
    return g;
  }

  /* --------------------------------------------------------------------------
   * 4. 512px Procedural Building Facade PBR Maps (Albedo + Normal)
   * -------------------------------------------------------------------------- */
  function makeFacadePBR(THREE, style) {
    const key = style || 'plaster';
    if (FACADE_CACHE.has(key)) return FACADE_CACHE.get(key);
    const W = 512, H = 512;
    const rng = makeRng(hashSeed('facade|' + key));
    const height = new Float32Array(W * H);
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');

    if (key === 'brick') {
      c.fillStyle = '#7e372c';
      c.fillRect(0, 0, W, H);
      for (let row = 0; row < 32; row++) {
        const y = row * 16;
        const off = (row % 2) * 16;
        for (let col = -1; col < 17; col++) {
          const x = col * 32 + off;
          const v = 0.82 + rng() * 0.34;
          c.fillStyle = `rgb(${Math.round(138 * v)},${Math.round(58 * v)},${Math.round(44 * v)})`;
          c.fillRect(x + 1, y + 1, 30, 14);
        }
      }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const mortar = (y % 16 === 0) || (((x + ((y >> 4) % 2) * 16) % 32) === 0);
          height[y * W + x] = mortar ? 0.2 : 0.72 + (rng() - 0.5) * 0.14;
        }
      }
    } else if (key === 'sandstone') {
      c.fillStyle = '#c8a675';
      c.fillRect(0, 0, W, H);
      for (let row = 0; row < 16; row++) {
        const y = row * 32;
        const v = 0.88 + rng() * 0.2;
        c.fillStyle = `rgb(${Math.round(202 * v)},${Math.round(166 * v)},${Math.round(118 * v)})`;
        c.fillRect(0, y + 1, W, 30);
      }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          height[y * W + x] = (y % 32 < 2 || x % 64 < 2) ? 0.25 : 0.7 + (rng() - 0.5) * 0.12;
        }
      }
    } else if (key === 'glass') {
      c.fillStyle = '#203344';
      c.fillRect(0, 0, W, H);
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const g = c.createLinearGradient(col * 64, row * 64, col * 64, row * 64 + 58);
          g.addColorStop(0, rng() > 0.35 ? '#4c7394' : '#32516c');
          g.addColorStop(1, '#182838');
          c.fillStyle = g;
          c.fillRect(col * 64 + 4, row * 64 + 4, 56, 56);
        }
      }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const mullion = (x % 64 < 5 || y % 64 < 5);
          height[y * W + x] = mullion ? 0.92 : 0.3;
        }
      }
    } else {
      c.fillStyle = '#cec1aa';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 4200; i++) {
        const lum = rng();
        c.fillStyle = lum > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(60,48,36,0.09)';
        c.fillRect(rng() * W, rng() * H, 4, 4);
      }
      for (let i = 0; i < height.length; i++) height[i] = 0.5 + (rng() - 0.5) * 0.25;
    }

    const map = markOwned(new THREE.CanvasTexture(cv));
    if (THREE.sRGBEncoding !== undefined) map.encoding = THREE.sRGBEncoding;
    if (THREE.RepeatWrapping !== undefined) {
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.RepeatWrapping;
    }
    map.anisotropy = 4;
    const normalMap = heightToNormalTexture(THREE, height, W, H, 2.2);
    const out = { map, normalMap };
    FACADE_CACHE.set(key, out);
    return out;
  }

  window.NFSThreeShaders = {
    makeAtmosphericSkyMesh,
    makeRoadPBR,
    makeFoliageTextures,
    makeFoliageTree,
    makeFacadePBR
  };
})();
