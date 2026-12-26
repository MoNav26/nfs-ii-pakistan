/* ============================================================================
 * NFS II — PAKISTAN : vendor/three-shaders.js
 * Custom GLSL atmospheric sky dome shader, animated water shader,
 * 512px procedural PBR road/terrain/facade generators, and alpha-cutout
 * layered foliage trees (Three.js UMD 0.149.0, zero external deps).
 * All procedural CanvasTextures are marked `_nfsOwned = true` for disposal.
 * Shared cached geometries/materials set both `._nfsShared` and
 * `.userData._nfsShared` so recycle/dispose pools never free live caches.
 * ============================================================================ */
(function () {
  'use strict';

  const FOLIAGE_TEX_CACHE = new Map();
  const FOLIAGE_MAT_CACHE = new Map();
  const FACADE_CACHE = new Map();
  const TERRAIN_CACHE = new Map();
  const SHARED_GEO = new Map();

  function markOwned(tex) {
    if (tex) tex._nfsOwned = true;
    return tex;
  }

  function markShared(obj) {
    if (!obj) return obj;
    obj._nfsShared = true;
    if (obj.userData && typeof obj.userData === 'object') {
      obj.userData._nfsShared = true;
    } else {
      obj.userData = { _nfsShared: true };
    }
    return obj;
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

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function wrapCoord(v, size) {
    const r = v % size;
    return r < 0 ? r + size : r;
  }

  // Draw helper that stamps wrapped copies across tile borders for seamless maps
  function drawWrapped(size, x, y, pad, fn) {
    for (let oy = -1; oy <= 1; oy++) {
      const py = y + oy * size;
      if (py + pad < 0 || py - pad > size) continue;
      for (let ox = -1; ox <= 1; ox++) {
        const px = x + ox * size;
        if (px + pad < 0 || px - pad > size) continue;
        fn(px, py);
      }
    }
  }

  function configureRepeatTexture(THREE, tex, isSRGB, anisotropy) {
    if (isSRGB && THREE.sRGBEncoding !== undefined) {
      tex.encoding = THREE.sRGBEncoding;
    }
    if (THREE.RepeatWrapping !== undefined) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    if (anisotropy) tex.anisotropy = anisotropy;
    return tex;
  }

  // Tileable 2D value noise for seamless height & albedo buffers (fast power-of-2 grid)
  function makePeriodicNoise(seed, gridSize) {
    const rng = makeRng(seed);
    let n = 1;
    while (n < (gridSize | 0)) n <<= 1;
    const mask = n - 1;
    const grid = new Float32Array(n * n);
    for (let i = 0; i < grid.length; i++) grid[i] = rng();
    return function (u, v) {
      const x = u * n;
      const y = v * n;
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      let fx = x - xi;
      let fy = y - yi;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      const x0 = xi & mask;
      const y0 = (yi & mask) * n;
      const x1 = (xi + 1) & mask;
      const y1 = ((yi + 1) & mask) * n;
      const a = grid[y0 + x0];
      const b = grid[y0 + x1];
      const c = grid[y1 + x0];
      const d = grid[y1 + x1];
      const top = a + (b - a) * fx;
      const bot = c + (d - c) * fx;
      return top + (bot - top) * fy;
    };
  }

  // Fast Sobel normal map generator from a grayscale height buffer (w*h Float32Array 0..1)
  function heightToNormalTexture(THREE, height, w, h, strength) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const s = strength || 2.2;
    for (let y = 0; y < h; y++) {
      const ym = (y === 0 ? h - 1 : y - 1) * w;
      const yc = y * w;
      const yp = (y === h - 1 ? 0 : y + 1) * w;
      for (let x = 0; x < w; x++) {
        const xm = x === 0 ? w - 1 : x - 1;
        const xp = x === w - 1 ? 0 : x + 1;
        const tl = height[ym + xm], tc = height[ym + x], tr = height[ym + xp];
        const ml = height[yc + xm],                      mr = height[yc + xp];
        const bl = height[yp + xm], bc = height[yp + x], br = height[yp + xp];
        const dx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
        const dy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
        const nx = -dx * s;
        const ny = -dy * s;
        const inv = 1.0 / Math.sqrt(nx * nx + ny * ny + 1.0);
        const i = (yc + x) * 4;
        data[i + 0] = Math.round((nx * inv * 0.5 + 0.5) * 255);
        data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
        data[i + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(cv)), false, 2);
  }

  /* --------------------------------------------------------------------------
   * 1. Physically-inspired Rayleigh/Mie Atmospheric Sky Dome (GLSL)
   *    - Crisp Rayleigh gradient + dual-lobe Mie sun corona & limb-darkened disc
   *    - Multi-layer drifting clouds: high wispy cirrus + volumetric-feeling
   *      cumulus / dark monsoon storm clouds driven by uCloudDensity / uRain
   *    - Twilight stars, faint Milky Way band & soft moon halo at night
   * -------------------------------------------------------------------------- */
  function makeAtmosphericSkyMesh(THREE) {
    const geo = new THREE.SphereGeometry(560, 48, 28);
    const uniforms = {
      uSunDir: { value: new THREE.Vector3(0.32, 0.24, 0.91).normalize() },
      uSkyTop: { value: new THREE.Color('#131b3d') },
      uSkyMid: { value: new THREE.Color('#7b3f6e') },
      uSkyHor: { value: new THREE.Color('#f2a65a') },
      uSunColor: { value: new THREE.Color('#ffd27a') },
      uNight: { value: 0.0 },
      uTime: { value: 0.0 },
      uCloudDensity: { value: 0.42 },
      // Optional weather override (-1 = auto-derive monsoon intensity from uCloudDensity)
      uRain: { value: -1.0 }
    };

    const vertexShader = [
      'varying vec3 vWorldDir;',
      'void main() {',
      '  vWorldDir = normalize(position);',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n');

    const fragmentShader = [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH',
      'precision highp float;',
      '#else',
      'precision mediump float;',
      '#endif',
      'varying vec3 vWorldDir;',
      'uniform vec3 uSunDir;',
      'uniform vec3 uSkyTop;',
      'uniform vec3 uSkyMid;',
      'uniform vec3 uSkyHor;',
      'uniform vec3 uSunColor;',
      'uniform float uNight;',
      'uniform float uTime;',
      'uniform float uCloudDensity;',
      'uniform float uRain;',
      '',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(127.1, 311.7));',
      '  p += dot(p, p + 34.23);',
      '  return fract(p.x * p.y);',
      '}',
      'float vnoise(vec2 p) {',
      '  vec2 i = floor(p);',
      '  vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = hash21(i);',
      '  float b = hash21(i + vec2(1.0, 0.0));',
      '  float c = hash21(i + vec2(0.0, 1.0));',
      '  float d = hash21(i + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'float fbm3(vec2 p) {',
      '  float v = 0.54 * vnoise(p);',
      '  p = p * 2.07 + vec2(1.7, 9.2);',
      '  v += 0.30 * vnoise(p);',
      '  p = p * 2.09 + vec2(6.3, 2.8);',
      '  v += 0.16 * vnoise(p);',
      '  return v;',
      '}',
      'float fbm4(vec2 p) {',
      '  float v = 0.50 * vnoise(p);',
      '  p = p * 2.04 + vec2(3.1, 7.4);',
      '  v += 0.27 * vnoise(p);',
      '  p = p * 2.08 + vec2(8.7, 1.9);',
      '  v += 0.15 * vnoise(p);',
      '  p = p * 2.11 + vec2(2.3, 5.6);',
      '  v += 0.08 * vnoise(p);',
      '  return v;',
      '}',
      '',
      'void main() {',
      '  vec3 d = normalize(vWorldDir);',
      '  float h = clamp(d.y, 0.0, 1.0);',
      '  float t = mod(uTime, 1200.0);',
      '  vec3 sunD = normalize(uSunDir);',
      '  vec3 moonD = normalize(vec3(-sunD.x * 0.78, max(0.20, -sunD.y * 0.65 + 0.36), sunD.z));',
      '',
      '  // Rain/monsoon intensity (explicit uRain if >= 0, else derived from heavy cloud density)',
      '  float rainAuto = smoothstep(0.64, 0.86, uCloudDensity);',
      '  float rainFac = uRain >= 0.0 ? clamp(uRain, 0.0, 1.0) : rainAuto;',
      '  float overcast = clamp(max(rainFac * 0.85, smoothstep(0.55, 0.95, uCloudDensity) * 0.65), 0.0, 1.0);',
      '',
      '  // Rayleigh vertical scattering gradient with optical-depth zenith contrast',
      '  float midMix = pow(max(smoothstep(0.0, 0.30, h), 0.0001), 0.82);',
      '  float topMix = smoothstep(0.12, 0.72, h);',
      '  vec3 sky = mix(uSkyHor, uSkyMid, midMix);',
      '  sky = mix(sky, uSkyTop, topMix);',
      '  sky *= 1.0 - 0.10 * h * h * (1.0 - uNight);',
      '',
      '  // Warm monsoon desaturation tint on storm skies',
      '  float skyLuma = dot(sky, vec3(0.299, 0.587, 0.114));',
      '  vec3 stormBase = mix(vec3(skyLuma) * vec3(0.86, 0.93, 1.04), vec3(0.20, 0.25, 0.31), 0.38);',
      '  sky = mix(sky, mix(stormBase, stormBase * 0.28, uNight), rainFac * 0.68);',
      '',
      '  // Azimuthal horizon sunset glow band (strongest near solar bearing)',
      '  float cosTheta = max(dot(d, sunD), 0.0);',
      '  float sunAbove = smoothstep(-0.18, 0.15, sunD.y);',
      '  float sunFade = sunAbove * (1.0 - uNight * 0.84) * (1.0 - rainFac * 0.78);',
      '  float horBelt = exp(-abs(d.y) * 9.5);',
      '  float sunAzGlow = pow(max(cosTheta, 0.0001), 3.0) * exp(-max(d.y, 0.0) * 5.2);',
      '  vec3 warmGlowCol = mix(uSkyHor, uSunColor, 0.55);',
      '  sky += warmGlowCol * sunAzGlow * 0.28 * sunFade;',
      '',
      '  // Dual-lobe Mie forward scattering corona around the sun',
      '  float mieBroad = pow(max(cosTheta, 0.0001), 7.0) * 0.14;',
      '  float mieMid = pow(max(cosTheta, 0.0001), 38.0) * 0.26;',
      '  float mieTight = pow(max(cosTheta, 0.0001), 160.0) * 0.58;',
      '  sky += uSunColor * (mieBroad + mieMid + mieTight) * sunFade;',
      '',
      '  // Crisp sun disc with soft golden corona & subtle limb darkening',
      '  float rawSunDot = dot(d, sunD);',
      '  float sunDisc = smoothstep(0.9985, 0.99935, rawSunDot) * sunFade;',
      '  float sunCore = smoothstep(0.99915, 0.9997, rawSunDot) * sunFade;',
      '  vec3 discCol = mix(uSunColor * 1.65, vec3(1.0, 0.97, 0.90) * 2.8, sunCore);',
      '  sky += discCol * sunDisc;',
      '',
      '  // Moon disc with subtle maria shading & soft multi-ring atmospheric halo',
      '  float moonCos = dot(d, moonD);',
      '  float moonClear = uNight * (1.0 - rainFac * 0.72);',
      '  float moonDisc = smoothstep(0.99875, 0.99945, moonCos) * moonClear;',
      '  vec2 moonLocal = (d.xy - moonD.xy) * 18.0;',
      '  float maria = 0.80 + 0.20 * vnoise(moonLocal * 1.9 + 4.2);',
      '  float moonHaloInner = pow(max(moonCos, 0.0001), 72.0) * 0.34 * moonClear;',
      '  float moonHaloOuter = pow(max(moonCos, 0.0001), 14.0) * 0.10 * moonClear;',
      '  vec3 moonTint = vec3(0.84, 0.90, 1.0);',
      '  sky += moonTint * (moonDisc * 1.38 * maria + moonHaloInner + moonHaloOuter);',
      '',
      '  // Subtle horizon atmospheric haze',
      '  vec3 hazeCol = mix(mix(uSkyHor, uSunColor, 0.18 * sunFade), mix(vec3(0.38, 0.44, 0.49), vec3(0.08, 0.11, 0.16), uNight), rainFac * 0.75);',
      '  sky = mix(sky, hazeCol, horBelt * (0.36 + 0.18 * rainFac));',
      '',
      '  // Smooth below-horizon bounce so reflections/low angles never show a hard edge',
      '  if (d.y < 0.0) {',
      '    float groundDrop = 1.0 - smoothstep(-0.35, 0.0, d.y);',
      '    vec3 bounceCol = mix(uSkyHor * 0.52, vec3(0.04, 0.05, 0.08), uNight * 0.85);',
      '    sky = mix(sky, bounceCol, groundDrop * 0.78);',
      '  }',
      '',
      '  // Night starfield (two-tier stars + faint Milky Way band) drawn behind clouds',
      '  float starVis = smoothstep(0.06, 0.42, d.y) * smoothstep(0.10, 0.70, uNight) * (1.0 - overcast * 0.88);',
      '  if (starVis > 0.005) {',
      '    float az = atan(d.z, d.x);',
      '    float el = asin(clamp(d.y, -1.0, 1.0));',
      '    // Subtle diagonal Milky Way glow band',
      '    float mwBand = exp(-abs(d.y * 0.9 - d.x * 0.48 + 0.12) * 5.6);',
      '    float mwNoise = fbm3(vec2(az * 2.8, el * 3.4));',
      '    sky += vec3(0.42, 0.50, 0.72) * mwBand * mwNoise * starVis * 0.13;',
      '',
      '    // Primary bright twinkling stars with warm/cool color temp',
      '    vec2 sGrid1 = vec2(az, el) * 112.0;',
      '    vec2 si1 = floor(sGrid1);',
      '    vec2 sf1 = fract(sGrid1) - 0.5;',
      '    float sr1 = hash21(si1);',
      '    if (sr1 > 0.986) {',
      '      float sjx = (hash21(si1 + 3.1) - 0.5) * 0.48;',
      '      float sjy = (hash21(si1 + 7.7) - 0.5) * 0.48;',
      '      float dist = length(sf1 - vec2(sjx, sjy));',
      '      float core = 1.0 - smoothstep(0.04, 0.26, dist);',
      '      float tw = 0.68 + 0.32 * sin(t * (1.8 + sr1 * 2.5) + sr1 * 50.0);',
      '      vec3 sCol = mix(vec3(0.76, 0.86, 1.0), vec3(1.0, 0.91, 0.76), hash21(si1 + 11.4));',
      '      sky += sCol * core * tw * starVis * 1.15;',
      '    }',
      '    // Dense faint dust stars',
      '    vec2 si2 = floor(vec2(az, el) * 215.0);',
      '    float sr2 = hash21(si2 + 19.3);',
      '    if (sr2 > 0.992) {',
      '      sky += vec3(0.84, 0.89, 0.98) * starVis * 0.42;',
      '    }',
      '  }',
      '',
      '  // Multi-layered drifting clouds (high wispy cirrus + mid cumulus / monsoon)',
      '  if (d.y > 0.025) {',
      '    float persp = 1.0 / (d.y + 0.14);',
      '    float horFade = smoothstep(0.025, 0.17, d.y) * (1.0 - smoothstep(0.34, 0.99, h));',
      '',
      '    // Layer A: High-altitude wispy cirrus streaks',
      '    vec2 cirUv = d.xz * persp * vec2(0.85, 2.15) + vec2(t * 0.008, -t * 0.003);',
      '    float cirWarp = vnoise(cirUv * 0.8 + vec2(t * 0.002, 0.0));',
      '    float cirN = fbm3(cirUv + vec2(cirWarp * 0.35, 0.0));',
      '    float cirrus = smoothstep(0.56 - uCloudDensity * 0.18, 0.86, cirN) * horFade * (1.0 - rainFac * 0.6);',
      '    vec3 cirDay = mix(vec3(0.96, 0.95, 0.93), uSunColor * 1.18, 0.42 + 0.35 * pow(max(cosTheta, 0.0001), 2.0));',
      '    vec3 cirCol = mix(cirDay, vec3(0.16, 0.21, 0.32), uNight * 0.86);',
      '    sky = mix(sky, cirCol, cirrus * 0.32);',
      '',
      '    // Layer B: Billowing cumulus / heavy monsoon stratocumulus with self-shadowing',
      '    vec2 cuv = d.xz * persp * 1.32 + vec2(t * (0.014 + rainFac * 0.016), t * (0.006 + rainFac * 0.007));',
      '    float warp = vnoise(cuv * 0.65 - vec2(t * 0.004, 0.0));',
      '    vec2 wcuv = cuv + vec2(warp - 0.5, warp * 0.6 - 0.3) * 0.38;',
      '    float n = fbm4(wcuv);',
      '    float nSun = fbm3(wcuv + sunD.xz * 0.11);',
      '    float litEdge = clamp((n - nSun) * 3.1 + 0.52, 0.0, 1.0);',
      '    float covLow = mix(0.62 - uCloudDensity * 0.38, 0.24, rainFac);',
      '    float covHigh = max(covLow + 0.08, mix(0.86 - uCloudDensity * 0.16, 0.62, rainFac));',
      '    float cloud = smoothstep(covLow, covHigh, n) * horFade;',
      '',
      '    // Forward-scattering silver-gold lining near sun + crisp sunlit crowns',
      '    float silverLine = pow(max(cosTheta, 0.0001), 5.0) * (1.0 - cloud * 0.45) * sunFade;',
      '    vec3 dayLit = mix(vec3(0.97, 0.95, 0.92), uSunColor * 1.32, 0.35 + 0.45 * pow(max(cosTheta, 0.0001), 2.2));',
      '    vec3 dayShadow = mix(uSkyMid * 0.68, vec3(0.30, 0.31, 0.38), 0.50);',
      '    vec3 stormLit = vec3(0.46, 0.51, 0.57);',
      '    vec3 stormShadow = vec3(0.14, 0.17, 0.23);',
      '    vec3 cDay = mix(mix(dayShadow, dayLit, litEdge), mix(stormShadow, stormLit, litEdge * 0.85), rainFac);',
      '    cDay += uSunColor * silverLine * 0.42;',
      '',
      '    // Night clouds catch cool moonlight rim',
      '    float moonSilver = pow(max(moonCos, 0.0001), 8.0) * (1.0 - rainFac * 0.65);',
      '    vec3 cNight = mix(vec3(0.05, 0.07, 0.12), vec3(0.15, 0.20, 0.31), litEdge * 0.72 + moonSilver * 0.5);',
      '    vec3 cCol = mix(cDay, cNight, uNight * 0.90);',
      '    float cAlpha = cloud * mix(0.72, 0.90, rainFac);',
      '    sky = mix(sky, cCol, cAlpha);',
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
   * 2. Animated GLSL Water Shader Material (Arabian Sea / Canal / Hanna Lake)
   *    Works on both PlaneGeometry (rotated -PI/2 X) and Box/Cylinder top caps.
   * -------------------------------------------------------------------------- */
  const WATER_PRESETS = {
    sea: {
      shallow: '#225368',
      deep: '#0f283d',
      foam: '#e9e3d8',
      sky: '#54738f',
      hor: '#d8a67c',
      waveScale: 1.0,
      waveSpeed: 1.05,
      waveHeight: 0.14,
      foamStrength: 0.62,
      opacity: 0.94
    },
    canal: {
      shallow: '#3d6346',
      deep: '#183123',
      foam: '#d9dfd0',
      sky: '#6b94ad',
      hor: '#d7c8ab',
      waveScale: 1.45,
      waveSpeed: 0.75,
      waveHeight: 0.045,
      foamStrength: 0.34,
      opacity: 0.95
    },
    lake: {
      shallow: '#2699a0',
      deep: '#0b4a5e',
      foam: '#e8f5f4',
      sky: '#5a9bc8',
      hor: '#dfcfb4',
      waveScale: 1.2,
      waveSpeed: 0.65,
      waveHeight: 0.06,
      foamStrength: 0.42,
      opacity: 0.93
    }
  };

  function updateWaterMaterial(mat, time, envState) {
    if (!mat || !mat.uniforms) return mat;
    const u = mat.uniforms;
    if (typeof time === 'number' && u.uTime) {
      u.uTime.value = time;
    }
    if (!envState) return mat;
    if (typeof envState.time === 'number' && u.uTime) u.uTime.value = envState.time;
    if (typeof envState.night === 'number' && u.uNight) u.uNight.value = clamp01(envState.night);
    if (envState.sunDir && u.uSunDir) {
      u.uSunDir.value.copy(envState.sunDir).normalize();
    }
    if (envState.sunColor && u.uSunColor) u.uSunColor.value.set(envState.sunColor);
    if (envState.skyColor && u.uSkyColor) u.uSkyColor.value.set(envState.skyColor);
    if (envState.horizonColor && u.uHorColor) u.uHorColor.value.set(envState.horizonColor);
    if (envState.fogColor && u.uFogColor) u.uFogColor.value.set(envState.fogColor);
    if (typeof envState.fogDensity === 'number' && u.uFogDensity) u.uFogDensity.value = envState.fogDensity;
    return mat;
  }

  function createWaterMaterial(THREE, opts) {
    const o = opts || {};
    const presetName = (o.preset && WATER_PRESETS[o.preset]) ? o.preset : 'sea';
    const base = WATER_PRESETS[presetName];
    const opacity = typeof o.opacity === 'number' ? o.opacity : base.opacity;

    const sunDir = o.sunDir
      ? new THREE.Vector3(o.sunDir.x, o.sunDir.y, o.sunDir.z).normalize()
      : new THREE.Vector3(0.32, 0.28, 0.90).normalize();

    const uniforms = {
      uTime: { value: 0.0 },
      uShallowColor: { value: new THREE.Color(o.color || base.shallow) },
      uDeepColor: { value: new THREE.Color(o.deepColor || base.deep) },
      uFoamColor: { value: new THREE.Color(o.foamColor || base.foam) },
      uSkyColor: { value: new THREE.Color(o.skyColor || base.sky) },
      uHorColor: { value: new THREE.Color(o.horizonColor || base.hor) },
      uSunColor: { value: new THREE.Color(o.sunColor || '#ffd994') },
      uSunDir: { value: sunDir },
      uNight: { value: typeof o.night === 'number' ? o.night : 0.0 },
      uWaveScale: { value: typeof o.waveScale === 'number' ? o.waveScale : base.waveScale },
      uWaveSpeed: { value: typeof o.waveSpeed === 'number' ? o.waveSpeed : base.waveSpeed },
      uWaveHeight: { value: typeof o.waveHeight === 'number' ? o.waveHeight : base.waveHeight },
      uFoamStrength: { value: typeof o.foamStrength === 'number' ? o.foamStrength : base.foamStrength },
      uEdgeFoam: { value: typeof o.edgeFoam === 'number' ? o.edgeFoam : 0.35 },
      uOpacity: { value: opacity },
      uFogColor: { value: new THREE.Color(o.fogColor || base.hor) },
      uFogDensity: { value: typeof o.fogDensity === 'number' ? o.fogDensity : 0.0022 }
    };

    const vertexShader = [
      'uniform float uTime;',
      'uniform float uWaveScale;',
      'uniform float uWaveSpeed;',
      'uniform float uWaveHeight;',
      'varying vec3 vWorldPos;',
      'varying vec3 vWorldNorm;',
      'varying vec2 vUv;',
      'varying float vWaveCrest;',
      '',
      'void main() {',
      '  vUv = uv;',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  mat3 m3 = mat3(modelMatrix[0].xyz, modelMatrix[1].xyz, modelMatrix[2].xyz);',
      '  vec3 wn = normalize(m3 * normal);',
      '  float t = mod(uTime, 1200.0) * uWaveSpeed;',
      '  float sc = uWaveScale;',
      '  // Displace only upward-facing surfaces so Box/Cylinder side walls stay grounded',
      '  float topMask = smoothstep(0.45, 0.85, abs(wn.y));',
      '  float w1 = sin(wp.x * 0.22 * sc + wp.z * 0.14 * sc + t * 1.45);',
      '  float w2 = sin(wp.x * -0.17 * sc + wp.z * 0.29 * sc - t * 1.12);',
      '  float w3 = sin(wp.x * 0.43 * sc + wp.z * -0.31 * sc + t * 2.05);',
      '  float disp = (w1 * 0.50 + w2 * 0.32 + w3 * 0.18) * uWaveHeight * topMask;',
      '  wp.y += disp;',
      '  vWaveCrest = clamp((w1 * 0.5 + w2 * 0.3 + w3 * 0.2) * 0.5 + 0.5, 0.0, 1.0);',
      '  vWorldPos = wp.xyz;',
      '  vWorldNorm = wn;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n');

    const fragmentShader = [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH',
      'precision highp float;',
      '#else',
      'precision mediump float;',
      '#endif',
      'uniform float uTime;',
      'uniform vec3 uShallowColor;',
      'uniform vec3 uDeepColor;',
      'uniform vec3 uFoamColor;',
      'uniform vec3 uSkyColor;',
      'uniform vec3 uHorColor;',
      'uniform vec3 uSunColor;',
      'uniform vec3 uSunDir;',
      'uniform float uNight;',
      'uniform float uWaveScale;',
      'uniform float uWaveSpeed;',
      'uniform float uFoamStrength;',
      'uniform float uEdgeFoam;',
      'uniform float uOpacity;',
      'uniform vec3 uFogColor;',
      'uniform float uFogDensity;',
      'varying vec3 vWorldPos;',
      'varying vec3 vWorldNorm;',
      'varying vec2 vUv;',
      'varying float vWaveCrest;',
      '',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(127.1, 311.7));',
      '  p += dot(p, p + 34.23);',
      '  return fract(p.x * p.y);',
      '}',
      'float vnoise(vec2 p) {',
      '  vec2 i = floor(p);',
      '  vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  return mix(',
      '    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),',
      '    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),',
      '    f.y',
      '  );',
      '}',
      '',
      'float sFbm(vec2 p) {',
      '  float t = 0.0, a = 0.5;',
      '  mat2 R = mat2(0.8, -0.6, 0.6, 0.8);',
      '  for (int i = 0; i < 4; i++) {',
      '    t += a * vnoise(p);',
      '    p = R * p * 2.03 + vec2(17.1, 9.7);',
      '    a *= 0.5;',
      '  }',
      '  return t;',
      '}',
      '/* Ported from Privateer v145: 6-wavelet anisotropic ripple slope + drifting FBM */',
      'vec2 sRipple(vec2 p, float t) {',
      '  vec2 g = vec2(0.0);',
      '  float k0 = 0.21, k1 = 0.29, k2 = 0.37, k3 = 0.47, k4 = 0.61, k5 = 0.83;',
      '  g += vec2( 0.94,  0.34) * cos(dot(vec2( 0.94,  0.34), p) * k0 + t * 0.76) * 0.90;',
      '  g += vec2(-0.41,  0.91) * cos(dot(vec2(-0.41,  0.91), p) * k1 + t * 0.84 + 1.7) * 0.66;',
      '  g += vec2( 0.63, -0.78) * cos(dot(vec2( 0.63, -0.78), p) * k2 + t * 0.92 + 3.4) * 0.53;',
      '  g += vec2(-0.87, -0.49) * cos(dot(vec2(-0.87, -0.49), p) * k3 + t * 1.02 + 5.1) * 0.44;',
      '  g += vec2( 0.17,  0.99) * cos(dot(vec2( 0.17,  0.99), p) * k4 + t * 1.16 + 6.8) * 0.37;',
      '  g += vec2( 0.99, -0.12) * cos(dot(vec2( 0.99, -0.12), p) * k5 + t * 1.38 + 8.5) * 0.32;',
      '  float e = 0.9;',
      '  vec2 q = p * 0.14 + vec2(t * 0.08, -t * 0.055);',
      '  float n0 = sFbm(q);',
      '  g += vec2(sFbm(q + vec2(e * 0.14, 0.0)) - n0, sFbm(q + vec2(0.0, e * 0.14)) - n0) / e * 6.5;',
      '  return g;',
      '}',
      '',
      'void main() {',
      '  float t = mod(uTime, 1200.0) * uWaveSpeed;',
      '  vec2 p = vWorldPos.xz * uWaveScale;',
      '',
      '  // Privateer-style 6-wavelet + FBM normal slopes (faded gently far out)',
      '  float dist = length(cameraPosition - vWorldPos);',
      '  float fade = 1.0 - smoothstep(85.0, 260.0, dist);',
      '  vec2 rg = sRipple(p, t) * (0.048 * (0.35 + 0.65 * fade));',
      '  vec3 N = normalize(vec3(-rg.x, 1.0, -rg.y));',
      '  vec3 V = normalize(cameraPosition - vWorldPos);',
      '  float ndotv = clamp(dot(N, V), 0.0, 1.0);',
      '',
      '  // Broad warped FBM color variation so open sea is NEVER a single flat tone',
      '  vec2 wp = p * 0.032;',
      '  vec2 warp = vec2(sFbm(wp + t * 0.015), sFbm(wp + vec2(5.2, 1.3) - t * 0.012));',
      '  float big = sFbm(p * 0.055 + warp * 1.9);',
      '  float mid = sFbm(p * 0.18 + warp * 1.1 + t * 0.03);',
      '  float shoreMask = 1.0 - smoothstep(0.02, 0.30, vUv.x);',
      '  vec3 waterBody = mix(uDeepColor, uShallowColor, clamp(shoreMask * 0.72 + (big - 0.35) * 0.55, 0.0, 1.0));',
      '  waterBody *= (0.78 + 0.42 * big) * (0.92 + 0.16 * mid);',
      '',
      '  // Schlick Fresnel sky reflection (calibrated like Privateer physical sheen)',
      '  float fresnel = 0.04 + 0.96 * pow(max(1.0 - ndotv, 0.0001), 4.0);',
      '  vec3 R = reflect(-V, N);',
      '  float reflH = clamp(R.y, 0.0, 1.0);',
      '  vec3 skyDayRefl = mix(uHorColor, uSkyColor, pow(max(reflH, 0.0001), 0.55));',
      '  vec3 skyNightRefl = mix(vec3(0.08, 0.12, 0.20), vec3(0.03, 0.05, 0.11), reflH);',
      '  vec3 skyRefl = mix(skyDayRefl, skyNightRefl, uNight * 0.86);',
      '  vec3 col = mix(mix(waterBody, waterBody * 0.28, uNight * 0.80), skyRefl, clamp(fresnel * 0.72, 0.08, 0.78));',
      '',
      '  // Dual-lobe sun specular sparkle (+ subtle cool moon glitter at night)',
      '  vec3 sunD = normalize(uSunDir);',
      '  vec3 H = normalize(sunD + V);',
      '  float specBroad = pow(max(dot(N, H), 0.0001), 42.0) * 0.38;',
      '  float specSharp = pow(max(dot(N, H), 0.0001), 220.0) * 1.25;',
      '  float sunVis = smoothstep(-0.08, 0.16, sunD.y) * (1.0 - uNight * 0.86);',
      '  col += uSunColor * (specBroad + specSharp) * sunVis;',
      '',
      '  vec3 moonD = normalize(vec3(-sunD.x * 0.78, max(0.22, -sunD.y * 0.65 + 0.36), sunD.z));',
      '  vec3 Hm = normalize(moonD + V);',
      '  float mSpec = (pow(max(dot(N, Hm), 0.0001), 58.0) * 0.22 + pow(max(dot(N, Hm), 0.0001), 200.0) * 0.68) * uNight;',
      '  col += vec3(0.76, 0.86, 1.0) * mSpec;',
      '',
      '  // Privateer-style breaking surf lines running steadily toward the sand!',
      '  float band = smoothstep(0.0, 0.06, vUv.x) * (1.0 - smoothstep(0.14, 0.30, vUv.x));',
      '  float rip = 0.5 + 0.5 * sin(vUv.x * 46.0 + t * 1.45 + vnoise(p * 0.28) * 4.8);',
      '  float surf = band * smoothstep(0.45, 0.94, rip) * uEdgeFoam * uFoamStrength;',
      '  float crestN = vnoise(p * 1.2 + vec2(-t * 0.25, t * 0.18));',
      '  float cap = smoothstep(0.68, 0.94, vWaveCrest * 0.62 + crestN * 0.52) * uFoamStrength * 0.32 * (1.0 - shoreMask * 0.6);',
      '  float foam = clamp(max(surf * 0.82, cap), 0.0, 0.88);',
      '  vec3 foamLit = mix(uFoamColor, uFoamColor * 0.32, uNight * 0.82);',
      '  col = mix(col, foamLit, foam);',
      '',
      '  // Gentle exponential distance fog blend so water merges cleanly into horizon haze',
      '  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);',
      '  vec3 fogCol = mix(uFogColor, vec3(0.05, 0.07, 0.13), uNight * 0.85);',
      '  col = mix(col, fogCol, clamp(fogF, 0.0, 0.92));',
      '',
      '  gl_FragColor = vec4(col, uOpacity);',
      '}'
    ].join('\n');

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: opacity < 0.995,
      depthWrite: opacity >= 0.92,
      side: o.side !== undefined ? o.side : THREE.DoubleSide
    });
    mat.userData.isAnimatedWater = true;
    mat.userData.preset = presetName;
    mat.userData.update = function (time, envState) {
      return updateWaterMaterial(mat, time, envState);
    };
    return mat;
  }

  /* --------------------------------------------------------------------------
   * 3. 512px Procedural PBR Road Textures (Albedo + Normal + Roughness)
   *    Seamlessly tileable aggregate, cracks, tar patches, tire tracks,
   *    subtle oil-sheen iridescence & damp puddles.
   * -------------------------------------------------------------------------- */
  function makeRoadPBR(THREE, stage) {
    const isRain = !!(stage && stage.weather === 'rain');
    const isDust = !!(stage && stage.weather === 'dust');
    const city = (stage && stage.city) || '';
    const W = 512, H = 512;
    const seed = hashSeed('road|' + ((stage && stage.id) || 'def'));
    const rng = makeRng(seed);
    const nCoarse = makePeriodicNoise(seed + 11, 8);
    const nMid = makePeriodicNoise(seed + 29, 32);

    const TRACKS = [59, 111, 230, 282, 401, 453];
    const height = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      const v = y / H;
      for (let x = 0; x < W; x++) {
        const u = x / W;
        const agg = (rng() - 0.5) * 0.34;
        const coarse = (nCoarse(u, v) - 0.5) * 0.22;
        const micro = (nMid(u, v) - 0.5) * 0.14;
        let rut = 0;
        for (let k = 0; k < TRACKS.length; k++) {
          const d = Math.abs(x - TRACKS[k]);
          if (d < 16) rut -= (1 - d / 16) * 0.22;
        }
        height[y * W + x] = 0.5 + agg + coarse + micro + rut;
      }
    }

    // Tar-sealed asphalt repair patches stamped into height + albedo + roughness
    const patches = [];
    const patchCount = city === 'Islamabad' ? 1 : (city === 'Peshawar' || city === 'Quetta' ? 4 : 2);
    for (let i = 0; i < patchCount; i++) {
      const px = 44 + Math.floor(rng() * (W - 140));
      const py = 20 + Math.floor(rng() * (H - 120));
      const pw = 42 + Math.floor(rng() * 58);
      const ph = 48 + Math.floor(rng() * 76);
      patches.push({ px, py, pw, ph, darker: rng() > 0.32 });
      for (let yy = py; yy < Math.min(H, py + ph); yy++) {
        for (let xx = px; xx < Math.min(W, px + pw); xx++) {
          const border = xx - px < 2 || yy - py < 2 || px + pw - xx <= 2 || py + ph - yy <= 2;
          height[yy * W + xx] += border ? -0.24 : 0.09;
        }
      }
    }

    // Branching hairline asphalt cracks stamped into height + albedo
    const cracks = [];
    const crackCount = (isRain || city === 'Peshawar' || city === 'Quetta') ? 10 : 6;
    for (let i = 0; i < crackCount; i++) {
      let cx = rng() * W, cy = rng() * H;
      const pts = [[cx, cy]];
      const branchPts = [];
      for (let s = 0; s < 18; s++) {
        cx += (rng() - 0.5) * 26;
        cy += (rng() - 0.5) * 26;
        pts.push([cx, cy]);
        const ix = wrapCoord(Math.round(cx), W);
        const iy = wrapCoord(Math.round(cy), H);
        height[iy * W + ix] = 0.04;
        if (s === 6 && rng() > 0.45) {
          let bx = cx, by = cy;
          const b = [[bx, by]];
          for (let bs = 0; bs < 6; bs++) {
            bx += (rng() - 0.5) * 22;
            by += (rng() - 0.5) * 22;
            b.push([bx, by]);
            height[wrapCoord(Math.round(by), H) * W + wrapCoord(Math.round(bx), W)] = 0.08;
          }
          branchPts.push(b);
        }
      }
      cracks.push({ pts, branchPts });
    }

    // Glossy puddle descriptors (shared across albedo, roughness & flattened normal!)
    const puddles = [];
    const puddleCount = isRain ? 24 : (city === 'Karachi' || city === 'Lahore') ? 6 : 2;
    for (let i = 0; i < puddleCount; i++) {
      const px = 42 + rng() * (W - 84);
      const py = rng() * H;
      const rx = 24 + rng() * (isRain ? 68 : 34);
      const ry = rx * (0.72 + rng() * 0.55);
      puddles.push({ px, py, rx, ry });
      // Calm micro-normal height inside puddles so sky/headlight reflections read glassy
      const maxR = Math.max(rx, ry);
      const x0 = Math.floor(px - maxR), x1 = Math.ceil(px + maxR);
      const y0 = Math.floor(py - maxR), y1 = Math.ceil(py + maxR);
      for (let yy = y0; yy <= y1; yy++) {
        const dy = (yy - py) / ry;
        const wy = wrapCoord(yy, H);
        for (let xx = x0; xx <= x1; xx++) {
          const dx = (xx - px) / rx;
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.85) {
            const blend = 1 - Math.sqrt(d2 / 0.85);
            const idx = wy * W + wrapCoord(xx, W);
            height[idx] = height[idx] * (1 - blend * 0.72) + 0.36 * (blend * 0.72);
          }
        }
      }
    }

    // Albedo map
    const aCv = document.createElement('canvas');
    aCv.width = W; aCv.height = H;
    const ac = aCv.getContext('2d');
    const baseAsphalt = isRain ? '#282e3b' : isDust ? '#564c42' : '#3d414b';
    ac.fillStyle = baseAsphalt;
    ac.fillRect(0, 0, W, H);

    // Subtle wrapped tonal mottling so repeated road slabs never look flat
    for (let i = 0; i < 38; i++) {
      const mx = rng() * W, my = rng() * H, mr = 28 + rng() * 68;
      const isLight = i % 2 === 0;
      drawWrapped(W, mx, my, mr, (px, py) => {
        const mg = ac.createRadialGradient(px, py, 4, px, py, mr);
        mg.addColorStop(0, isLight ? 'rgba(255,250,240,0.048)' : 'rgba(8,10,14,0.085)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ac.fillStyle = mg;
        ac.beginPath(); ac.arc(px, py, mr, 0, Math.PI * 2); ac.fill();
      });
    }

    // Multi-mineral tarmac aggregate (basalt, pale silica, warm quartz grit)
    for (let i = 0; i < 14000; i++) {
      const x = rng() * W, y = rng() * H;
      const lum = rng();
      const sz = lum > 0.93 ? 2.6 : lum > 0.75 ? 1.8 : 1.4;
      if (lum > 0.96 && !isDust) {
        ac.fillStyle = 'rgba(220,214,200,0.16)';
      } else if (lum > 0.52) {
        ac.fillStyle = `rgba(255,250,240,${(0.032 + (lum - 0.5) * 0.095).toFixed(3)})`;
      } else {
        ac.fillStyle = `rgba(0,0,0,${(0.095 + (0.5 - lum) * 0.17).toFixed(3)})`;
      }
      ac.fillRect(x, y, sz, sz);
    }

    // Asphalt patches with tar-sealed borders
    for (const pt of patches) {
      ac.fillStyle = pt.darker ? 'rgba(18,20,26,0.46)' : 'rgba(92,94,104,0.22)';
      ac.fillRect(pt.px, pt.py, pt.pw, pt.ph);
      ac.strokeStyle = 'rgba(8,9,12,0.62)';
      ac.lineWidth = 2.6;
      ac.strokeRect(pt.px, pt.py, pt.pw, pt.ph);
    }

    // Feathered rubberized tire tracks + lane-center oil darkening
    for (const tx of TRACKS) {
      const tg = ac.createLinearGradient(tx - 17, 0, tx + 17, 0);
      const a0 = isRain ? 0.46 : 0.30;
      tg.addColorStop(0, 'rgba(6,8,12,0)');
      tg.addColorStop(0.5, `rgba(6,8,12,${a0})`);
      tg.addColorStop(1, 'rgba(6,8,12,0)');
      ac.fillStyle = tg;
      ac.fillRect(tx - 17, 0, 34, H);
    }
    for (const lc of [85, 256, 427]) {
      const og = ac.createLinearGradient(lc - 11, 0, lc + 11, 0);
      og.addColorStop(0, 'rgba(12,10,8,0)');
      og.addColorStop(0.5, `rgba(10,8,6,${isRain ? 0.18 : 0.13})`);
      og.addColorStop(1, 'rgba(12,10,8,0)');
      ac.fillStyle = og;
      ac.fillRect(lc - 11, 0, 22, H);
    }

    // Subtle iridescent oil-sheen spots along urban/wet center lanes
    const oilCount = isRain ? 7 : (city === 'Karachi' || city === 'Lahore' ? 3 : 1);
    for (let i = 0; i < oilCount; i++) {
      const ox = [85, 256, 427][i % 3] + (rng() - 0.5) * 28;
      const oy = rng() * H;
      const or = 12 + rng() * 20;
      drawWrapped(W, ox, oy, or, (px, py) => {
        const og = ac.createRadialGradient(px, py, 2, px, py, or);
        og.addColorStop(0, isRain ? 'rgba(62,108,136,0.16)' : 'rgba(54,84,104,0.08)');
        og.addColorStop(0.45, isRain ? 'rgba(116,74,122,0.12)' : 'rgba(92,64,98,0.05)');
        og.addColorStop(0.75, 'rgba(124,108,58,0.06)');
        og.addColorStop(1, 'rgba(0,0,0,0)');
        ac.fillStyle = og;
        ac.beginPath(); ac.arc(px, py, or, 0, Math.PI * 2); ac.fill();
      });
    }

    // Subtle darkening where puddles sit on dry/wet asphalt
    for (const pd of puddles) {
      drawWrapped(W, pd.px, pd.py, Math.max(pd.rx, pd.ry), (px, py) => {
        ac.save();
        ac.translate(px, py);
        ac.scale(1, pd.ry / pd.rx);
        const pg = ac.createRadialGradient(0, 0, 2, 0, 0, pd.rx);
        pg.addColorStop(0, isRain ? 'rgba(8,12,20,0.34)' : 'rgba(12,14,18,0.18)');
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ac.fillStyle = pg;
        ac.beginPath(); ac.arc(0, 0, pd.rx, 0, Math.PI * 2); ac.fill();
        ac.restore();
      });
    }

    // Edge grime + wind-blown dust drift along road shoulders
    for (const sx of [0, W - 56]) {
      const g = ac.createLinearGradient(sx, 0, sx === 0 ? 56 : W, 0);
      const edgeCol = isDust ? 'rgba(192,154,106,0.46)' : isRain ? 'rgba(8,12,16,0.44)' : 'rgba(120,106,86,0.24)';
      g.addColorStop(sx === 0 ? 0 : 1, edgeCol);
      g.addColorStop(sx === 0 ? 1 : 0, 'rgba(0,0,0,0)');
      ac.fillStyle = g;
      ac.fillRect(sx, 0, 56, H);
    }

    // Branching tar-sealed cracks
    ac.strokeStyle = 'rgba(7,8,11,0.62)';
    for (const ck of cracks) {
      ac.lineWidth = 1.9;
      ac.beginPath();
      ac.moveTo(ck.pts[0][0], ck.pts[0][1]);
      for (let k = 1; k < ck.pts.length; k++) ac.lineTo(ck.pts[k][0], ck.pts[k][1]);
      ac.stroke();
      ac.lineWidth = 1.1;
      for (const br of ck.branchPts) {
        ac.beginPath();
        ac.moveTo(br[0][0], br[0][1]);
        for (let k = 1; k < br.length; k++) ac.lineTo(br[k][0], br[k][1]);
        ac.stroke();
      }
    }

    // Crisp Pakistani edge lines & weathered lane dashes
    ac.fillStyle = isRain ? 'rgba(232,226,204,0.85)' : 'rgba(246,240,218,0.88)';
    ac.fillRect(10, 0, 10, H);
    ac.fillRect(W - 20, 0, 10, H);
    ac.fillStyle = 'rgba(242,235,212,0.54)';
    for (const oy of [0, 256]) {
      ac.fillRect(168, oy + 12, 8, 126);
      ac.fillRect(336, oy + 12, 8, 126);
    }
    // Aggregate scuffing chipped into painted road stripes
    ac.fillStyle = baseAsphalt;
    for (let i = 0; i < 280; i++) {
      const lx = [12, 170, 338, W - 18][i % 4] + (rng() * 6 - 1);
      ac.fillRect(lx, rng() * H, 2.4, 2 + rng() * 4.5);
    }

    const map = configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(aCv)), true, 8);

    // Roughness map (dark = glossy wet/worn specular reflection)
    const rCv = document.createElement('canvas');
    rCv.width = W; rCv.height = H;
    const rc = rCv.getContext('2d');
    rc.fillStyle = isRain ? '#626262' : '#c8c8c8';
    rc.fillRect(0, 0, W, H);
    for (let i = 0; i < 2800; i++) {
      const v = isRain ? 68 + Math.floor(rng() * 46) : 168 + Math.floor(rng() * 58);
      rc.fillStyle = `rgb(${v},${v},${v})`;
      rc.fillRect(rng() * W, rng() * H, 3, 3);
    }
    // Worn tire tracks are noticeably smoother/glossier
    rc.fillStyle = isRain ? '#323232' : '#888888';
    for (const tx of TRACKS) rc.fillRect(tx - 14, 0, 28, H);
    // Tarred patches reflect slightly differently
    for (const pt of patches) {
      rc.fillStyle = isRain ? '#262626' : '#969696';
      rc.fillRect(pt.px, pt.py, pt.pw, pt.ph);
    }
    // Mirror-like puddles aligned with albedo & flattened normal height
    for (const pd of puddles) {
      drawWrapped(W, pd.px, pd.py, Math.max(pd.rx, pd.ry), (px, py) => {
        rc.save();
        rc.translate(px, py);
        rc.scale(1, pd.ry / pd.rx);
        const g = rc.createRadialGradient(0, 0, 2, 0, 0, pd.rx);
        g.addColorStop(0, isRain ? '#0c0c0c' : '#3a3a3a');
        g.addColorStop(0.55, isRain ? '#242424' : '#686868');
        g.addColorStop(1, 'rgba(110,110,110,0)');
        rc.fillStyle = g;
        rc.beginPath(); rc.arc(0, 0, pd.rx, 0, Math.PI * 2); rc.fill();
        rc.restore();
      });
    }
    const roughnessMap = configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(rCv)), false, 4);
    const normalMap = heightToNormalTexture(THREE, height, W, H, isRain ? 1.85 : 2.9);
    return { map, normalMap, roughnessMap };
  }

  /* --------------------------------------------------------------------------
   * 4. 512px Procedural Terrain PBR Maps (grass, drygrass, sand, soil, rock,
   *    moss, concrete) — cached per kind, returns { map, normalMap, roughnessMap }
   * -------------------------------------------------------------------------- */
  function makeTerrainPBR(THREE, kind, opts) {
    const key = String(kind || 'grass').toLowerCase() + ((opts && opts.seed) ? ('|' + opts.seed) : '');
    if (TERRAIN_CACHE.has(key)) return TERRAIN_CACHE.get(key);

    const k = String(kind || 'grass').toLowerCase();
    const W = 512, H = 512;
    const seed = hashSeed('terrain|' + key);
    const rng = makeRng(seed);
    const nLow = makePeriodicNoise(seed + 7, 8);
    const nMid = makePeriodicNoise(seed + 19, 16);
    const nFine = makePeriodicNoise(seed + 41, 32);
    const height = new Float32Array(W * H);

    const aCv = document.createElement('canvas');
    aCv.width = W; aCv.height = H;
    const ac = aCv.getContext('2d');

    const rCv = document.createElement('canvas');
    rCv.width = W; rCv.height = H;
    const rc = rCv.getContext('2d');
    let normalStrength = 2.4;

    if (k === 'grass' || k === 'drygrass') {
      const dry = k === 'drygrass';
      ac.fillStyle = dry ? '#7d7545' : '#355c2b';
      ac.fillRect(0, 0, W, H);
      rc.fillStyle = dry ? '#dcdcdc' : '#c6c6c6';
      rc.fillRect(0, 0, W, H);

      // Broad turf moisture/sunlight mottling
      for (let i = 0; i < 42; i++) {
        const mx = rng() * W, my = rng() * H, mr = 32 + rng() * 68;
        const bright = rng() > 0.45;
        drawWrapped(W, mx, my, mr, (px, py) => {
          const mg = ac.createRadialGradient(px, py, 4, px, py, mr);
          if (dry) {
            mg.addColorStop(0, bright ? 'rgba(176,158,92,0.22)' : 'rgba(66,62,36,0.20)');
          } else {
            mg.addColorStop(0, bright ? 'rgba(84,136,52,0.24)' : 'rgba(20,44,18,0.22)');
          }
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ac.fillStyle = mg;
          ac.beginPath(); ac.arc(px, py, mr, 0, Math.PI * 2); ac.fill();
        });
      }

      // Height base
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          height[y * W + x] = 0.35 + nLow(u, v) * 0.16 + nMid(u, v) * 0.18 + (rng() - 0.5) * 0.12;
        }
      }

      // Thousands of layered grass blades with root-to-tip tonal variation
      const bladePalette = dry
        ? ['#6e6838', '#8a7c45', '#a39256', '#b8a566', '#5e5832', '#95874c']
        : ['#264b1f', '#316027', '#3f7631', '#4d8a39', '#5a9642', '#2c5321', '#788444'];
      ac.lineCap = 'round';
      for (let i = 0; i < 6500; i++) {
        const bx = rng() * W, by = rng() * H;
        const len = 5 + rng() * 9;
        const ang = -Math.PI * 0.5 + (rng() - 0.5) * 0.95;
        const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
        ac.strokeStyle = bladePalette[i % bladePalette.length];
        ac.lineWidth = 1.0 + rng() * 1.1;
        drawWrapped(W, bx, by, len + 2, (px, py) => {
          ac.beginPath();
          ac.moveTo(px, py);
          ac.lineTo(px + dx, py + dy);
          ac.stroke();
        });
        // Blade ridge in height map
        const tx = wrapCoord(Math.round(bx + dx * 0.6), W);
        const ty = wrapCoord(Math.round(by + dy * 0.6), H);
        height[ty * W + tx] = Math.min(1, height[ty * W + tx] + 0.28);
      }

      // Fine dew/thatch roughness breakup
      for (let i = 0; i < 1600; i++) {
        const v = dry ? 196 + Math.floor(rng() * 44) : 148 + Math.floor(rng() * 68);
        rc.fillStyle = `rgb(${v},${v},${v})`;
        rc.fillRect(rng() * W, rng() * H, 4, 4);
      }
      normalStrength = 2.6;
    } else if (k === 'sand') {
      const aImg = ac.createImageData(W, H);
      const rImg = rc.createImageData(W, H);
      const ad = aImg.data, rd = rImg.data;
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          const warp = (nLow(u, v) - 0.5) * 0.14;
          const ripple = Math.sin((v * 14.0 + warp * 5.0) * Math.PI * 2) * 0.5 + 0.5;
          const micro = nFine(u, v);
          const grit = (rng() - 0.5) * 0.12;
          const hVal = clamp01(0.28 + ripple * 0.42 + micro * 0.22 + grit);
          height[y * W + x] = hVal;

          const i = (y * W + x) * 4;
          const shade = 0.84 + ripple * 0.16 + (micro - 0.5) * 0.10 + grit * 0.35;
          ad[i + 0] = Math.min(255, Math.max(0, Math.round(212 * shade)));
          ad[i + 1] = Math.min(255, Math.max(0, Math.round(182 * shade)));
          ad[i + 2] = Math.min(255, Math.max(0, Math.round(134 * shade)));
          ad[i + 3] = 255;

          // Occasional quartz glint speck with noticeably lower roughness
          const glint = rng() > 0.992 ? -105 : 0;
          const rv = Math.min(255, Math.max(85, Math.round(214 - ripple * 16 + grit * 45 + glint)));
          rd[i + 0] = rd[i + 1] = rd[i + 2] = rv;
          rd[i + 3] = 255;
        }
      }
      ac.putImageData(aImg, 0, 0);
      rc.putImageData(rImg, 0, 0);
      normalStrength = 2.4;
    } else if (k === 'rock') {
      const aImg = ac.createImageData(W, H);
      const rImg = rc.createImageData(W, H);
      const ad = aImg.data, rd = rImg.data;
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          // Tilted geological bedding strata bands + fracture noise
          const warp = (nLow(u, v) - 0.5) * 0.18 + (nMid(u, v) - 0.5) * 0.06;
          const TWO_PI = 6.283185307179586;
          const sCoord = (v * 6.0 + u + warp) % 6.0;
          const sAng = (sCoord < 0 ? sCoord + 6.0 : sCoord) * TWO_PI;
          const sSin = Math.sin(sAng);
          const band = sSin * 0.5 + 0.5;
          const fineBand = Math.sin(sAng * 5.0) * 0.5 + 0.5;
          const frac = nFine(u, v);
          const ledge = sSin < 0 ? -sSin : sSin;
          const crack = ledge < 0.09 ? (ledge / 0.09) : 1.0;
          const grit = (rng() - 0.5) * 0.08;
          const hVal = clamp01((0.35 + band * 0.34 + fineBand * 0.12 + frac * 0.16) * (0.45 + 0.55 * crack) + grit);
          height[y * W + x] = hVal;

          // Blend terracotta sandstone, dusty ochre, and slate-grey mineral bands
          const rBase = 128 + band * 48 - (1 - fineBand) * 16;
          const gBase = 102 + band * 34 - (1 - fineBand) * 14;
          const bBase = 84 + band * 22 + (fineBand > 0.7 ? 10 : -8);
          const mult = (0.72 + crack * 0.28) * (0.90 + frac * 0.20 + grit * 0.4);
          const i = (y * W + x) * 4;
          ad[i + 0] = Math.min(255, Math.max(0, Math.round(rBase * mult)));
          ad[i + 1] = Math.min(255, Math.max(0, Math.round(gBase * mult)));
          ad[i + 2] = Math.min(255, Math.max(0, Math.round(bBase * mult)));
          ad[i + 3] = 255;

          const rv = Math.min(255, Math.max(120, Math.round(212 - band * 26 + (1 - crack) * 28)));
          rd[i + 0] = rd[i + 1] = rd[i + 2] = rv;
          rd[i + 3] = 255;
        }
      }
      ac.putImageData(aImg, 0, 0);
      rc.putImageData(rImg, 0, 0);
      normalStrength = 3.8;
    } else if (k === 'soil') {
      const aImg = ac.createImageData(W, H);
      const rImg = rc.createImageData(W, H);
      const ad = aImg.data, rd = rImg.data;
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          const lo = nLow(u, v), mi = nMid(u, v), fi = nFine(u, v);
          const grit = (rng() - 0.5) * 0.14;
          height[y * W + x] = clamp01(0.25 + lo * 0.26 + mi * 0.28 + fi * 0.18 + grit);
          const shade = 0.72 + lo * 0.26 + (mi - 0.5) * 0.18 + grit * 0.25;
          const i = (y * W + x) * 4;
          ad[i + 0] = Math.min(255, Math.max(0, Math.round(126 * shade)));
          ad[i + 1] = Math.min(255, Math.max(0, Math.round(92 * shade)));
          ad[i + 2] = Math.min(255, Math.max(0, Math.round(62 * shade)));
          ad[i + 3] = 255;
          const rv = Math.min(255, Math.max(130, Math.round(224 - (1 - lo) * 44)));
          rd[i + 0] = rd[i + 1] = rd[i + 2] = rv;
          rd[i + 3] = 255;
        }
      }
      ac.putImageData(aImg, 0, 0);
      rc.putImageData(rImg, 0, 0);
      // Small scattered pebbles
      for (let i = 0; i < 240; i++) {
        const px = rng() * W, py = rng() * H, pr = 1.5 + rng() * 3.8;
        const c = 110 + Math.floor(rng() * 68);
        ac.fillStyle = `rgb(${c},${c - 10},${c - 22})`;
        drawWrapped(W, px, py, pr + 1, (dx, dy) => {
          ac.beginPath(); ac.arc(dx, dy, pr, 0, Math.PI * 2); ac.fill();
        });
        height[wrapCoord(Math.round(py), H) * W + wrapCoord(Math.round(px), W)] = 0.92;
      }
      normalStrength = 3.0;
    } else if (k === 'moss') {
      ac.fillStyle = '#254229';
      ac.fillRect(0, 0, W, H);
      rc.fillStyle = '#9e9e9e';
      rc.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          height[y * W + x] = clamp01(0.32 + nLow(u, v) * 0.30 + nMid(u, v) * 0.24 + (rng() - 0.5) * 0.14);
        }
      }
      // Damp moss cushions
      for (let i = 0; i < 120; i++) {
        const mx = rng() * W, my = rng() * H, mr = 14 + rng() * 38;
        const tone = rng();
        drawWrapped(W, mx, my, mr, (px, py) => {
          const mg = ac.createRadialGradient(px, py, 2, px, py, mr);
          mg.addColorStop(0, tone > 0.5 ? 'rgba(66,112,56,0.44)' : 'rgba(28,54,32,0.42)');
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ac.fillStyle = mg;
          ac.beginPath(); ac.arc(px, py, mr, 0, Math.PI * 2); ac.fill();
        });
      }
      // Fallen brown pine needles
      for (let i = 0; i < 950; i++) {
        const nx = rng() * W, ny = rng() * H;
        const ang = rng() * Math.PI * 2, len = 6 + rng() * 8;
        ac.strokeStyle = i % 2 === 0 ? 'rgba(92,66,40,0.68)' : 'rgba(68,48,28,0.64)';
        ac.lineWidth = 1.2;
        ac.beginPath();
        ac.moveTo(nx, ny);
        ac.lineTo(nx + Math.cos(ang) * len, ny + Math.sin(ang) * len);
        ac.stroke();
      }
      for (let i = 0; i < 1400; i++) {
        const v = 108 + Math.floor(rng() * 88);
        rc.fillStyle = `rgb(${v},${v},${v})`;
        rc.fillRect(rng() * W, rng() * H, 4, 4);
      }
      normalStrength = 2.8;
    } else {
      // 'concrete': brushed promenade / sidewalk slab with joints & weathering
      ac.fillStyle = '#aba69c';
      ac.fillRect(0, 0, W, H);
      rc.fillStyle = '#c8c8c8';
      rc.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          const joint = (x % 128 < 3 || y % 128 < 3);
          const brush = (nMid(u * 2, v * 0.5) - 0.5) * 0.14;
          height[y * W + x] = joint ? 0.12 : clamp01(0.68 + brush + (rng() - 0.5) * 0.16);
        }
      }
      for (let i = 0; i < 6000; i++) {
        const lum = rng();
        ac.fillStyle = lum > 0.5 ? 'rgba(255,252,246,0.08)' : 'rgba(40,38,34,0.09)';
        ac.fillRect(rng() * W, rng() * H, 2.5, 2.5);
      }
      // Slab joints & corner damp grime
      ac.strokeStyle = 'rgba(46,44,40,0.52)';
      ac.lineWidth = 3;
      for (let j = 0; j < W; j += 128) {
        ac.beginPath(); ac.moveTo(j, 0); ac.lineTo(j, H); ac.stroke();
        ac.beginPath(); ac.moveTo(0, j); ac.lineTo(W, j); ac.stroke();
      }
      for (let i = 0; i < 18; i++) {
        const mx = rng() * W, my = rng() * H, mr = 24 + rng() * 52;
        drawWrapped(W, mx, my, mr, (px, py) => {
          const mg = ac.createRadialGradient(px, py, 2, px, py, mr);
          mg.addColorStop(0, 'rgba(54,50,44,0.14)');
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          ac.fillStyle = mg;
          ac.beginPath(); ac.arc(px, py, mr, 0, Math.PI * 2); ac.fill();
        });
      }
      normalStrength = 2.6;
    }

    const map = configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(aCv)), true, 4);
    const roughnessMap = configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(rCv)), false, 2);
    const normalMap = heightToNormalTexture(THREE, height, W, H, normalStrength);
    const out = { map, normalMap, roughnessMap };
    TERRAIN_CACHE.set(key, out);
    return out;
  }

  /* --------------------------------------------------------------------------
   * 5. Alpha-Cutout Foliage Textures & Layered Leaf-Card Trees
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
      // Curved central rib with sunlit highlight
      c.strokeStyle = '#3c5a20';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(128, 250);
      c.quadraticCurveTo(128, 120, 128, 14);
      c.stroke();
      c.strokeStyle = '#5c7c32';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(127, 248);
      c.quadraticCurveTo(127, 120, 127, 16);
      c.stroke();
      // Feather leaflets with tonal depth & tip highlights
      for (let i = 0; i < 22; i++) {
        const t = i / 21;
        const y = 236 - t * 214;
        const len = Math.sin(t * Math.PI * 0.92 + 0.14) * 110;
        for (const s of [-1, 1]) {
          const lg = c.createLinearGradient(128, y, 128 + s * len, y + 18);
          lg.addColorStop(0, i % 2 === 0 ? '#27521d' : '#336624');
          lg.addColorStop(0.7, i % 2 === 0 ? '#3a742b' : '#4a8834');
          lg.addColorStop(1, '#5d933a');
          c.fillStyle = lg;
          c.beginPath();
          c.moveTo(128, y);
          c.quadraticCurveTo(128 + s * len * 0.55, y - 10, 128 + s * len, y + 19);
          c.quadraticCurveTo(128 + s * len * 0.52, y + 4, 128, y + 6);
          c.closePath();
          c.fill();
        }
      }
    });

    const pineBranch = makeTex((c) => {
      const rng = makeRng(7711);
      // Central woody stem
      c.strokeStyle = '#3c2b1e';
      c.lineWidth = 6;
      c.beginPath(); c.moveTo(128, 236); c.lineTo(128, 34); c.stroke();
      for (let i = 0; i < 7; i++) {
        const cy = 216 - i * 28;
        const span = 114 - i * 13;
        c.fillStyle = i % 2 === 0 ? '#153421' : '#1d442c';
        c.beginPath();
        c.moveTo(128, cy - 30);
        c.lineTo(128 + span, cy + 20);
        c.lineTo(128, cy + 6);
        c.lineTo(128 - span, cy + 20);
        c.closePath();
        c.fill();
        // Pine needle tufts catching sky light
        c.lineWidth = 2.6;
        for (let n = 0; n < 22; n++) {
          const sx = 128 + (rng() * 2 - 1) * span * 0.92;
          const sy = cy - 6 + rng() * 24;
          c.strokeStyle = n % 3 === 0 ? '#3b7248' : '#2a5a38';
          c.beginPath();
          c.moveTo(sx, sy);
          c.lineTo(sx + (rng() - 0.5) * 18, sy + 12 + rng() * 10);
          c.stroke();
        }
      }
    });

    const broadLeaf = makeTex((c) => {
      const rng = makeRng(4499);
      // Subtle radiating inner twig structure
      c.strokeStyle = '#3b2c1f';
      c.lineWidth = 3.5;
      for (let b = 0; b < 5; b++) {
        const a = (b / 5) * Math.PI * 2 + 0.3;
        c.beginPath();
        c.moveTo(128, 128);
        c.lineTo(128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62);
        c.stroke();
      }
      const greens = ['#1c4420', '#255628', '#316a32', '#3f7c38', '#4d8e40', '#234c24'];
      for (let i = 0; i < 48; i++) {
        const a = rng() * Math.PI * 2;
        const r = Math.sqrt(rng()) * 82;
        const lx = 128 + Math.cos(a) * r;
        const ly = 128 + Math.sin(a) * r;
        const rad = 18 + rng() * 24;
        c.fillStyle = greens[i % greens.length];
        c.beginPath();
        c.ellipse(lx, ly, rad, rad * 0.62, a, 0, Math.PI * 2);
        c.fill();
        if (i % 3 === 0) {
          c.strokeStyle = 'rgba(130,180,98,0.28)';
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(lx - Math.cos(a) * rad * 0.7, ly - Math.sin(a) * rad * 0.7);
          c.lineTo(lx + Math.cos(a) * rad * 0.7, ly + Math.sin(a) * rad * 0.7);
          c.stroke();
        }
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
      g = markShared(factory());
      SHARED_GEO.set(key, g);
    }
    return g;
  }

  function getCachedMat(key, factory) {
    let m = FOLIAGE_MAT_CACHE.get(key);
    if (!m) {
      m = markShared(factory());
      FOLIAGE_MAT_CACHE.set(key, m);
    }
    return m;
  }

  function makeFoliageTree(THREE, kind, seed) {
    const texs = makeFoliageTextures(THREE);
    const rng = makeRng((seed | 0) + hashSeed(kind || 'neem'));
    const g = new THREE.Group();
    const isPalm = kind === 'palm';
    const trunkMat = getCachedMat(isPalm ? 'palmTrunkMat' : 'woodTrunkMat', () =>
      new THREE.MeshLambertMaterial({ color: isPalm ? 0x5c4632 : 0x3a2a1e })
    );

    if (isPalm) {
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

      const frondMat = getCachedMat('palmFrondMat', () => new THREE.MeshLambertMaterial({
        map: texs.palmFrond,
        alphaTest: 0.40,
        side: THREE.DoubleSide
      }));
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

      const branchMat = getCachedMat('pineBranchMat', () => new THREE.MeshLambertMaterial({
        map: texs.pineBranch,
        alphaTest: 0.42,
        side: THREE.DoubleSide
      }));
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

      const leafMat = getCachedMat('broadLeafMat', () => new THREE.MeshLambertMaterial({
        map: texs.broadLeaf,
        alphaTest: 0.42,
        side: THREE.DoubleSide
      }));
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
   * 6. 512px Procedural Building Facade PBR Maps (Albedo + Normal + Roughness)
   *    Styles: 'brick', 'sandstone', 'glass', 'plaster', 'tile', 'timber', 'stone'
   * -------------------------------------------------------------------------- */
  function makeFacadePBR(THREE, style) {
    const key = style || 'plaster';
    if (FACADE_CACHE.has(key)) return FACADE_CACHE.get(key);
    const W = 512, H = 512;
    const seed = hashSeed('facade|' + key);
    const rng = makeRng(seed);
    const nMid = makePeriodicNoise(seed + 13, 16);
    const height = new Float32Array(W * H);

    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');

    const rCv = document.createElement('canvas');
    rCv.width = W; rCv.height = H;
    const rc = rCv.getContext('2d');
    let normalStrength = 2.4;

    if (key === 'brick') {
      // Sandy recessed mortar base
      c.fillStyle = '#9a8a76';
      c.fillRect(0, 0, W, H);
      rc.fillStyle = '#dcdcdc';
      rc.fillRect(0, 0, W, H);
      for (let row = 0; row < 32; row++) {
        const y = row * 16;
        const off = (row % 2) * 16;
        for (let col = -1; col < 17; col++) {
          const x = col * 32 + off;
          const v = 0.78 + rng() * 0.36;
          const clinker = rng() > 0.91 ? 0.72 : 1.0;
          const rr = Math.round(142 * v * clinker);
          const gg = Math.round(62 * v * clinker);
          const bb = Math.round(46 * v * clinker);
          c.fillStyle = `rgb(${rr},${gg},${bb})`;
          c.fillRect(x + 1, y + 1, 30, 14);
          // Subtle kiln grain highlight on top brick edge
          c.fillStyle = 'rgba(255,220,190,0.08)';
          c.fillRect(x + 1, y + 1, 30, 2);
          const rv = 178 + Math.floor(rng() * 44);
          rc.fillStyle = `rgb(${rv},${rv},${rv})`;
          rc.fillRect(x + 1, y + 1, 30, 14);
        }
      }
      // Subtle vertical weathering/damp streaks
      for (let i = 0; i < 16; i++) {
        const sx = rng() * W, sw = 10 + rng() * 24;
        const sg = c.createLinearGradient(sx, 0, sx, H);
        sg.addColorStop(0, 'rgba(30,22,18,0.16)');
        sg.addColorStop(0.5, 'rgba(30,22,18,0.04)');
        sg.addColorStop(1, 'rgba(220,210,190,0.08)');
        c.fillStyle = sg;
        c.fillRect(sx, 0, sw, H);
      }
      for (let y = 0; y < H; y++) {
        const rowOff = ((y >> 4) % 2) * 16;
        for (let x = 0; x < W; x++) {
          const mortar = (y % 16 <= 1) || (((x + rowOff) % 32) <= 1);
          height[y * W + x] = mortar ? 0.16 : 0.74 + (rng() - 0.5) * 0.16;
        }
      }
      normalStrength = 3.0;
    } else if (key === 'sandstone') {
      c.fillStyle = '#a0845c';
      c.fillRect(0, 0, W, H);
      rc.fillStyle = '#d4d4d4';
      rc.fillRect(0, 0, W, H);
      for (let row = 0; row < 16; row++) {
        const y = row * 32;
        const off = (row % 2) * 32;
        for (let col = -1; col < 9; col++) {
          const x = col * 64 + off;
          const v = 0.86 + rng() * 0.22;
          c.fillStyle = `rgb(${Math.round(202 * v)},${Math.round(166 * v)},${Math.round(118 * v)})`;
          c.fillRect(x + 1, y + 1, 62, 30);
          // Subtle sedimentary bedding streak inside block
          c.fillStyle = rng() > 0.5 ? 'rgba(130,96,60,0.14)' : 'rgba(255,238,204,0.10)';
          c.fillRect(x + 1, y + 8 + Math.floor(rng() * 14), 62, 3);
          const rv = 172 + Math.floor(rng() * 38);
          rc.fillStyle = `rgb(${rv},${rv},${rv})`;
          rc.fillRect(x + 1, y + 1, 62, 30);
        }
      }
      for (let y = 0; y < H; y++) {
        const rowOff = ((y >> 5) % 2) * 32;
        for (let x = 0; x < W; x++) {
          const joint = (y % 32 < 2) || (((x + rowOff) % 64) < 2);
          height[y * W + x] = joint ? 0.22 : 0.72 + (nMid(x / W, y / H) - 0.5) * 0.14 + (rng() - 0.5) * 0.08;
        }
      }
      normalStrength = 2.6;
    } else if (key === 'glass') {
      c.fillStyle = '#1d2e3d';
      c.fillRect(0, 0, W, H);
      // Aluminum mullions = rougher matte than glossy glass panes
      rc.fillStyle = '#8c8c8c';
      rc.fillRect(0, 0, W, H);
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const x = col * 64 + 4, y = row * 64 + 4;
          const isLit = rng() > 0.78;
          const g = c.createLinearGradient(x, y, x, y + 56);
          if (isLit) {
            g.addColorStop(0, '#628aa8');
            g.addColorStop(0.55, '#867856');
            g.addColorStop(1, '#32424d');
          } else {
            g.addColorStop(0, rng() > 0.35 ? '#527da0' : '#355876');
            g.addColorStop(0.5, '#2b4963');
            g.addColorStop(1, '#162433');
          }
          c.fillStyle = g;
          c.fillRect(x, y, 56, 56);
          // Subtle diagonal sky specular reflection band
          c.fillStyle = 'rgba(220,238,255,0.08)';
          c.fillRect(x, y + 6, 56, 8);
          // Spandrel crossbar
          c.fillStyle = 'rgba(18,28,38,0.45)';
          c.fillRect(x, y + 40, 56, 16);
          rc.fillStyle = '#1a1a1a';
          rc.fillRect(x, y, 56, 56);
        }
      }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const mullion = (x % 64 < 4 || y % 64 < 4 || y % 64 > 59 || x % 64 > 59);
          height[y * W + x] = mullion ? 0.94 : 0.28;
        }
      }
      normalStrength = 2.8;
    } else if (key === 'tile') {
      // Glazed Multan/Sindhi terracotta-cobalt geometric tile facade
      c.fillStyle = '#d4cab8';
      c.fillRect(0, 0, W, H);
      rc.fillStyle = '#4c4c4c';
      rc.fillRect(0, 0, W, H);
      const S = 64;
      for (let row = 0; row < H / S; row++) {
        for (let col = 0; col < W / S; col++) {
          const x = col * S, y = row * S;
          c.fillStyle = (row + col) % 2 === 0 ? '#1b4d78' : '#256e78';
          c.fillRect(x + 2, y + 2, S - 4, S - 4);
          // Cream inner diamond motif
          c.fillStyle = '#e2d7be';
          c.beginPath();
          c.moveTo(x + S * 0.5, y + 10);
          c.lineTo(x + S - 10, y + S * 0.5);
          c.lineTo(x + S * 0.5, y + S - 10);
          c.lineTo(x + 10, y + S * 0.5);
          c.closePath();
          c.fill();
          c.fillStyle = '#c45b33';
          c.beginPath();
          c.arc(x + S * 0.5, y + S * 0.5, 9, 0, Math.PI * 2);
          c.fill();
        }
      }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const grout = (x % S < 3 || y % S < 3);
          height[y * W + x] = grout ? 0.18 : 0.78 + (rng() - 0.5) * 0.04;
        }
      }
      rc.fillStyle = '#dcdcdc';
      for (let g = 0; g < W; g += S) {
        rc.fillRect(g, 0, 3, H);
        rc.fillRect(0, g, W, 3);
      }
      normalStrength = 2.6;
    } else if (key === 'timber') {
      // Weathered walnut/deodar horizontal timber planks for jharokas & hill cottages
      c.fillStyle = '#5a3d28';
      c.fillRect(0, 0, W, H);
      rc.fillStyle = '#c4c4c4';
      rc.fillRect(0, 0, W, H);
      for (let row = 0; row < 16; row++) {
        const y = row * 32;
        const v = 0.80 + rng() * 0.34;
        c.fillStyle = `rgb(${Math.round(98 * v)},${Math.round(64 * v)},${Math.round(40 * v)})`;
        c.fillRect(0, y + 1, W, 30);
        // Longitudinal wood grain streaks
        for (let g = 0; g < 14; g++) {
          const gy = y + 2 + rng() * 26;
          c.strokeStyle = g % 2 === 0 ? 'rgba(34,20,10,0.28)' : 'rgba(170,126,84,0.14)';
          c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy + (rng() - 0.5) * 2); c.stroke();
        }
        const rv = 166 + Math.floor(rng() * 52);
        rc.fillStyle = `rgb(${rv},${rv},${rv})`;
        rc.fillRect(0, y + 1, W, 30);
      }
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const seam = (y % 32 < 2);
          const grain = Math.sin(y * 0.65 + nMid(x / W, y / H) * 4.5) * 0.08;
          height[y * W + x] = seam ? 0.14 : clamp01(0.68 + grain + (rng() - 0.5) * 0.08);
        }
      }
      normalStrength = 2.6;
    } else if (key === 'stone') {
      // Dressed ashlar masonry blocks for historic forts & hillside retaining walls
      c.fillStyle = '#706a62';
      c.fillRect(0, 0, W, H);
      rc.fillStyle = '#d8d8d8';
      rc.fillRect(0, 0, W, H);
      for (let row = 0; row < 12; row++) {
        const y = Math.round(row * (H / 12));
        const rh = Math.round(H / 12);
        const off = (row % 2) * 42;
        for (let col = -1; col < 8; col++) {
          const x = col * 84 + off;
          const v = 0.78 + rng() * 0.34;
          c.fillStyle = `rgb(${Math.round(134 * v)},${Math.round(126 * v)},${Math.round(114 * v)})`;
          c.fillRect(x + 2, y + 2, 80, rh - 4);
        }
      }
      for (let i = 0; i < 4200; i++) {
        c.fillStyle = rng() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(24,22,20,0.12)';
        c.fillRect(rng() * W, rng() * H, 3, 3);
      }
      for (let y = 0; y < H; y++) {
        const rh = H / 12;
        const row = Math.floor(y / rh);
        const off = (row % 2) * 42;
        for (let x = 0; x < W; x++) {
          const seam = ((y % Math.round(rh)) < 3) || (((x + off) % 84) < 3);
          height[y * W + x] = seam ? 0.16 : clamp01(0.72 + (nMid(x / W, y / H) - 0.5) * 0.24 + (rng() - 0.5) * 0.10);
        }
      }
      normalStrength = 3.2;
    } else {
      // 'plaster': weathered lime-stucco with trowel texture & subtle damp staining
      c.fillStyle = '#cfc2ab';
      c.fillRect(0, 0, W, H);
      rc.fillStyle = '#dcdcdc';
      rc.fillRect(0, 0, W, H);
      for (let i = 0; i < 36; i++) {
        const mx = rng() * W, my = rng() * H, mr = 28 + rng() * 64;
        const light = rng() > 0.5;
        drawWrapped(W, mx, my, mr, (px, py) => {
          const mg = c.createRadialGradient(px, py, 4, px, py, mr);
          mg.addColorStop(0, light ? 'rgba(255,250,238,0.14)' : 'rgba(84,68,52,0.14)');
          mg.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = mg;
          c.beginPath(); c.arc(px, py, mr, 0, Math.PI * 2); c.fill();
        });
      }
      for (let i = 0; i < 4800; i++) {
        const lum = rng();
        c.fillStyle = lum > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(60,48,36,0.09)';
        c.fillRect(rng() * W, rng() * H, 4, 4);
      }
      // Subtle hairline stucco cracks
      c.strokeStyle = 'rgba(72,60,48,0.28)';
      c.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        let cx = rng() * W, cy = rng() * H;
        c.beginPath(); c.moveTo(cx, cy);
        for (let s = 0; s < 9; s++) {
          cx += (rng() - 0.5) * 24;
          cy += rng() * 22;
          c.lineTo(cx, cy);
        }
        c.stroke();
      }
      for (let y = 0; y < H; y++) {
        const v = y / H;
        for (let x = 0; x < W; x++) {
          const u = x / W;
          height[y * W + x] = clamp01(0.5 + (nMid(u, v) - 0.5) * 0.24 + (rng() - 0.5) * 0.18);
        }
      }
      normalStrength = 2.2;
    }

    const map = configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(cv)), true, 4);
    const roughnessMap = configureRepeatTexture(THREE, markOwned(new THREE.CanvasTexture(rCv)), false, 2);
    const normalMap = heightToNormalTexture(THREE, height, W, H, normalStrength);
    const out = { map, normalMap, roughnessMap };
    FACADE_CACHE.set(key, out);
    return out;
  }

  window.NFSThreeShaders = {
    makeAtmosphericSkyMesh,
    createWaterMaterial,
    updateWaterMaterial,
    makeRoadPBR,
    makeTerrainPBR,
    makeFoliageTextures,
    makeFoliageTree,
    makeFacadePBR
  };
})();
