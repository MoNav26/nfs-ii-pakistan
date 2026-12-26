/* ============================================================================
 * NFS II — PAKISTAN : vendor/tracks/karachi.js
 * Karachi — Clifton Seafront stage detail module (SUNSET · clear)
 * UMD/IIFE compatible with Three.js 0.149.0, zero external dependencies.
 * Every procedural CanvasTexture is marked with tex._nfsOwned = true.
 * Shared geometries/materials are marked userData._nfsShared = true.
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

  // --------------------------------------------------------------------------
  // Module-scoped Geometry / Material / Texture Caches (zero per-frame alloc)
  // --------------------------------------------------------------------------
  const _cache = {
    T: null,
    geo: new Map(),
    mat: new Map(),
    tex: new Map(),
    waterMat: null,
    waterStart: 0
  };

  function ensureCache(T) {
    if (_cache.T !== T) {
      _cache.T = T;
      _cache.geo.clear();
      _cache.mat.clear();
      _cache.tex.clear();
      _cache.waterMat = null;
    }
  }

  function cachedGeo(T, key, factory) {
    ensureCache(T);
    let g = _cache.geo.get(key);
    if (!g) {
      g = factory();
      g.userData = g.userData || {};
      g.userData._nfsShared = true;
      _cache.geo.set(key, g);
    }
    return g;
  }

  function cachedMat(T, key, factory) {
    ensureCache(T);
    let m = _cache.mat.get(key);
    if (!m) {
      m = factory();
      m.userData = m.userData || {};
      m.userData._nfsShared = true;
      _cache.mat.set(key, m);
    }
    return m;
  }

  function cachedTex(T, key, factory) {
    ensureCache(T);
    if (_cache.tex.has(key)) return _cache.tex.get(key);
    const t = factory();
    if (t) _cache.tex.set(key, t);
    return t;
  }

  function lambert(T, hex, extra) {
    const key = 'L|' + hex + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      return new T.MeshLambertMaterial(Object.assign({ color: hex }, extra || {}));
    });
  }

  function standard(T, hex, rough, metal, extra) {
    const key = 'S|' + hex + '|' + rough + '|' + metal + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      return new T.MeshStandardMaterial(Object.assign({
        color: hex,
        roughness: rough !== undefined ? rough : 0.7,
        metalness: metal !== undefined ? metal : 0.08
      }, extra || {}));
    });
  }

  function basic(T, hex, extra) {
    const key = 'B|' + hex + '|' + (extra ? JSON.stringify(extra) : '');
    return cachedMat(T, key, function () {
      return new T.MeshBasicMaterial(Object.assign({ color: hex }, extra || {}));
    });
  }

  function markNight(mesh) {
    if (mesh) {
      mesh.userData = mesh.userData || {};
      mesh.userData.nightEmissive = true;
    }
    return mesh;
  }

  function markAnim(mesh) {
    if (mesh) {
      mesh.userData = mesh.userData || {};
      mesh.userData.animated = true;
      mesh.userData.keepSeparate = true;
    }
    return mesh;
  }

  // Safe compact CanvasTexture helper (<= 256px, always marked _nfsOwned)
  function makeCanvasTex(T, w, h, drawFn, wrap) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext && cv.getContext('2d');
    if (c && typeof drawFn === 'function') drawFn(c, w, h);
    const tex = new T.CanvasTexture(cv);
    if (T.sRGBEncoding !== undefined) tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 8;
    if (wrap && T.RepeatWrapping !== undefined) {
      tex.wrapS = T.RepeatWrapping;
      tex.wrapT = T.RepeatWrapping;
    }
    tex.needsUpdate = true;
    tex._nfsOwned = true;
    return tex;
  }

  // --------------------------------------------------------------------------
  // Procedural Textures (compact <=256px, cached per city)
  // --------------------------------------------------------------------------
  function getPalmFrondTex(T, variant) {
    const key = 'palmFrond|' + (variant || 0);
    return cachedTex(T, key, function () {
      return makeCanvasTex(T, 128, 256, function (c, w, h) {
        c.clearRect(0, 0, w, h);
        // Central woody-green rachis rib
        c.strokeStyle = variant ? '#3f5a23' : '#4a6228';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(w * 0.5, h - 2);
        c.quadraticCurveTo(w * 0.5, h * 0.45, w * 0.5, 8);
        c.stroke();

        // Crisp pinnate date-palm leaflets tapering toward base & tip
        const count = 24;
        for (let i = 0; i < count; i++) {
          const t = i / (count - 1);
          const y = h - 18 - t * (h - 32);
          const env = Math.sin(Math.pow(t, 0.78) * Math.PI * 0.94 + 0.12);
          const len = (18 + env * 44);
          const shadeA = variant ? '#2a5926' : '#326629';
          const shadeB = variant ? '#3b702e' : '#487d34';
          const tipCol = '#6c8d3a';
          for (const s of [-1, 1]) {
            const dx = s * len;
            const dy = -12 + (1 - t) * 18;
            c.fillStyle = (i % 2 === 0) ? shadeA : shadeB;
            c.beginPath();
            c.moveTo(w * 0.5, y + 3);
            c.quadraticCurveTo(w * 0.5 + dx * 0.55, y - 5 + dy * 0.3, w * 0.5 + dx, y + dy);
            c.quadraticCurveTo(w * 0.5 + dx * 0.52, y + 5 + dy * 0.4, w * 0.5, y - 1);
            c.closePath();
            c.fill();
            // Subtle sunlit leaflet highlight
            c.strokeStyle = tipCol;
            c.lineWidth = 1.2;
            c.beginPath();
            c.moveTo(w * 0.5 + dx * 0.55, y + dy * 0.45);
            c.lineTo(w * 0.5 + dx * 0.95, y + dy * 0.96);
            c.stroke();
          }
        }
      });
    });
  }

  function getPalmBarkTex(T) {
    return cachedTex(T, 'palmBark', function () {
      return makeCanvasTex(T, 128, 256, function (c, w, h) {
        c.fillStyle = '#6c513a';
        c.fillRect(0, 0, w, h);
        // Horizontal fibrous date-palm leaf-base scar rings
        for (let y = 0; y < h; y += 16) {
          c.fillStyle = (y / 16) % 2 ? '#59402b' : '#785a40';
          c.fillRect(0, y, w, 10);
          c.fillStyle = '#3f2c1c';
          c.fillRect(0, y + 10, w, 4);
          c.fillStyle = '#8b6d50';
          c.fillRect(0, y + 14, w, 2);
          // Diamond scar notches
          for (let x = ((y / 16) % 2) * 12; x < w; x += 24) {
            c.fillStyle = 'rgba(42,28,16,0.45)';
            c.beginPath();
            c.moveTo(x, y + 10);
            c.lineTo(x + 9, y + 4);
            c.lineTo(x + 18, y + 10);
            c.lineTo(x + 9, y + 15);
            c.closePath();
            c.fill();
          }
        }
      }, true);
    });
  }

  function getSandstoneTex(T, baseHex, mortarHex) {
    const key = 'sand|' + baseHex + '|' + mortarHex;
    return cachedTex(T, key, function () {
      return makeCanvasTex(T, 128, 128, function (c, w, h) {
        c.fillStyle = baseHex;
        c.fillRect(0, 0, w, h);
        for (let k = 0; k < 240; k++) {
          const sx = (k * 53) % w, sy = (k * 97) % h;
          c.fillStyle = k % 2 ? 'rgba(255,244,224,0.08)' : 'rgba(62,42,22,0.09)';
          c.fillRect(sx, sy, 3, 2);
        }
        c.fillStyle = mortarHex;
        for (let y = 0; y < h; y += 8) {
          c.fillRect(0, y, w, 1);
          const offset = ((y / 8) % 2) * 8;
          for (let x = offset; x < w; x += 16) c.fillRect(x, y, 1, 8);
        }
      }, true);
    });
  }

  function getSeaFallbackTex(T) {
    return cachedTex(T, 'seaFallback', function () {
      return makeCanvasTex(T, 256, 256, function (c, w, h) {
        const g = c.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#2c939e');
        g.addColorStop(0.28, '#166a84');
        g.addColorStop(1, '#0d3f5c');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) {
          const x = (i * 41) % w, y = (i * 29) % h;
          c.fillStyle = i % 3 === 0 ? 'rgba(255,220,175,0.22)' : 'rgba(130,220,235,0.16)';
          c.fillRect(x, y, 26 + (i % 3) * 12, 2);
        }
      }, true);
    });
  }

  function makeSignTexture(T, title, subtitle, opts) {
    const o = opts || {};
    const sw = (o.width || 256) * 2;
    const sh = (o.height || 128) * 2;
    const key = 'sign2x|' + title + '|' + subtitle + '|' + (o.accent || '') + '|' + (o.bgTop || '') + '|' + sw + 'x' + sh;
    return cachedTex(T, key, function () {
      const bgTop = o.bgTop || '#132033';
      const bgBot = o.bgBot || '#0a1220';
      const border = o.border || '#ff9f43';
      const fg1 = o.fg1 || '#fff5df';
      const fg2 = o.fg2 || '#ffd180';
      const accent = o.accent || '#ff6b4a';
      return makeCanvasTex(T, sw, sh, function (c, w, h) {
        if (typeof c.createLinearGradient === 'function') {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, bgTop);
          g.addColorStop(1, bgBot);
          c.fillStyle = g;
        } else {
          c.fillStyle = bgTop;
        }
        c.fillRect(0, 0, w, h);
        c.fillStyle = accent;
        c.fillRect(0, h - 22, w, 22);
        c.fillStyle = border;
        c.fillRect(0, 0, w, 10);
        c.strokeStyle = border;
        c.lineWidth = 8;
        c.strokeRect(10, 10, w - 20, h - 20);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const px1 = parseInt(String(o.font1 || '26px'), 10) || 26;
        const px2 = parseInt(String(o.font2 || '14px'), 10) || 14;
        c.fillStyle = fg1;
        c.font = 'bold ' + (px1 * 2) + 'px "Arial Narrow", Arial, sans-serif';
        c.fillText(String(title || 'KARACHI'), w * 0.5, subtitle ? h * 0.41 : h * 0.5, w - 44);
        if (subtitle) {
          c.fillStyle = fg2;
          c.font = 'bold ' + (px2 * 2) + 'px Arial, sans-serif';
          c.fillText(String(subtitle), w * 0.5, h * 0.71, w - 48);
        }
      });
    });
  }

  function makeWindowFacadeTex(T, baseHex, litHex, cols, rows) {
    const key = 'win|' + baseHex + '|' + litHex + '|' + cols + 'x' + rows;
    return cachedTex(T, key, function () {
      return makeCanvasTex(T, 128, 256, function (c, w, h) {
        c.fillStyle = baseHex;
        c.fillRect(0, 0, w, h);
        const cw = w / cols;
        const rh = h / rows;
        for (let r = 0; r < rows; r++) {
          // Subtle horizontal concrete slab / balcony shadow band
          c.fillStyle = 'rgba(32,28,24,0.22)';
          c.fillRect(0, r * rh, w, 3);
          c.fillStyle = 'rgba(255,248,236,0.12)';
          c.fillRect(0, r * rh + 3, w, 2);
          for (let col = 0; col < cols; col++) {
            const rnd = hash(r * 19 + col * 37 + cols * 7);
            const lit = rnd > 0.88;
            const wx = col * cw + 5;
            const wy = r * rh + 7;
            const ww = Math.max(6, cw - 10);
            const wh = Math.max(8, rh - 14);
            // Outer recess frame
            c.fillStyle = '#252c38';
            c.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
            // Glass interior: mostly dark slate-blue architectural glass with sparse warm amber lit cells
            c.fillStyle = lit ? litHex : (rnd > 0.35 ? '#1b2838' : '#24364a');
            c.fillRect(wx, wy, ww, wh);
            // Subtle sky reflection sheen on unlit panes
            if (!lit) {
              c.fillStyle = 'rgba(130,165,205,0.16)';
              c.fillRect(wx, wy, ww, Math.max(2, Math.floor(wh * 0.32)));
            }
            // Center mullion
            c.fillStyle = 'rgba(28,34,44,0.65)';
            c.fillRect(wx + ww * 0.48, wy, 2, wh);
            c.fillRect(wx, wy + wh * 0.52, ww, 2);
            // Sill highlight
            c.fillStyle = 'rgba(220,210,192,0.55)';
            c.fillRect(wx - 2, wy + wh + 1, ww + 4, 2);
          }
        }
      });
    });
  }

  function makeFlagTex(T) {
    return cachedTex(T, 'pkFlag', function () {
      return makeCanvasTex(T, 128, 80, function (c, w, h) {
        c.fillStyle = '#01411c';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#f8f9f5';
        c.fillRect(0, 0, Math.round(w * 0.26), h);
        const cx = w * 0.62, cy = h * 0.5;
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(cx, cy, h * 0.27, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#01411c';
        c.beginPath(); c.arc(cx + 6, cy - 4, h * 0.22, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(cx + 16, cy - 11, 5.5, 0, Math.PI * 2); c.fill();
      });
    });
  }

  function makeNeonBannerTex(T, text, colorHex) {
    const key = 'neon|' + text + '|' + colorHex;
    return cachedTex(T, key, function () {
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
    });
  }

  // --------------------------------------------------------------------------
  // Animated Arabian Sea ShaderMaterial (shared across coastal backdrop tiles)
  // --------------------------------------------------------------------------
  function getArabianSeaMaterial(T) {
    ensureCache(T);
    if (_cache.waterMat) return _cache.waterMat;
    if (gRoot.NFSThreeShaders && typeof gRoot.NFSThreeShaders.createWaterMaterial === 'function') {
      const wm = gRoot.NFSThreeShaders.createWaterMaterial(T, {
        preset: 'sea',
        waveHeight: 0.16,
        waveSpeed: 1.0,
        foamStrength: 0.85,
        edgeFoam: 0.55,
        side: T.DoubleSide
      });
      wm.userData = wm.userData || {};
      wm.userData._nfsShared = true;
      _cache.waterMat = wm;
      return wm;
    }
    if (typeof T.ShaderMaterial === 'function') {
      const mat = new T.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uShallow: { value: new T.Color(0x225368) },
          uDeep: { value: new T.Color(0x0f283d) },
          uSkyRef: { value: new T.Color(0xd89f72) },
          uSunCol: { value: new T.Color(0xf2c58a) },
          uFoamCol: { value: new T.Color(0xece4d8) },
          uFogCol: { value: new T.Color(0x4c6582) }
        },
        vertexShader: [
          'uniform float uTime;',
          'varying vec2 vUv;',
          'varying float vWave;',
          'varying float vDepth;',
          'void main() {',
          '  vUv = uv;',
          '  vec3 p = position;',
          '  // uv.x = 0 at shoreline edge, 1 far out to sea',
          '  float shore = smoothstep(0.0, 0.25, uv.x);',
          '  float w1 = sin(p.z * 0.34 + uTime * 1.6 + p.x * 0.22) * 0.14;',
          '  float w2 = sin(p.z * 0.72 - uTime * 2.1 + p.x * 0.55) * 0.06;',
          '  float w = (w1 + w2) * (0.28 + 0.72 * shore);',
          '  p.y += w;',
          '  vWave = w1 + w2;',
          '  vDepth = uv.x;',
          '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
          '  gl_Position = projectionMatrix * mv;',
          '}'
        ].join('\n'),
        fragmentShader: [
          '#ifdef GL_FRAGMENT_PRECISION_HIGH',
          'precision highp float;',
          '#else',
          'precision mediump float;',
          '#endif',
          'uniform float uTime;',
          'uniform vec3 uShallow;',
          'uniform vec3 uDeep;',
          'uniform vec3 uSkyRef;',
          'uniform vec3 uSunCol;',
          'uniform vec3 uFoamCol;',
          'uniform vec3 uFogCol;',
          'varying vec2 vUv;',
          'varying float vWave;',
          'varying float vDepth;',
          'void main() {',
          '  vec3 col = mix(uShallow, uDeep, smoothstep(0.0, 0.42, vDepth));',
          '  // Subtle cross-wave ripple shimmer lines',
          '  float r1 = sin(vUv.y * 46.0 + uTime * 1.8 + sin(vUv.x * 24.0) * 1.5);',
          '  float r2 = sin(vUv.x * 78.0 - uTime * 2.4 + vUv.y * 16.0);',
          '  float glints = smoothstep(0.72, 0.98, r1 * 0.55 + r2 * 0.45);',
          '  // Sunset sky Fresnel tint increasing toward horizon',
          '  float fres = 0.16 + 0.44 * smoothstep(0.15, 0.95, vDepth);',
          '  col = mix(col, uSkyRef, fres * 0.42);',
          '  col += uSunCol * glints * (0.14 + 0.24 * smoothstep(0.05, 0.65, vDepth));',
          '  // Animated breaking surf foam bands hugging the sandy shoreline',
          '  float surfEdge = 0.04 + 0.022 * sin(vUv.y * 18.0 + uTime * 1.3);',
          '  float foam1 = 1.0 - smoothstep(surfEdge, surfEdge + 0.045, vDepth);',
          '  float surfBand = smoothstep(0.07, 0.09, vDepth + 0.025 * sin(uTime * 1.9 + vUv.y * 10.0))',
          '                 * (1.0 - smoothstep(0.09, 0.135, vDepth + 0.025 * sin(uTime * 1.9 + vUv.y * 10.0)));',
          '  float crest = smoothstep(0.14, 0.20, vWave) * 0.22 * smoothstep(0.02, 0.2, vDepth);',
          '  float foam = clamp(foam1 * 0.85 + surfBand * 0.55 + crest, 0.0, 1.0);',
          '  col = mix(col, uFoamCol, foam * 0.82);',
          '  // Gentle aerial perspective blend at outer horizon edge',
          '  col = mix(col, uFogCol, smoothstep(0.72, 1.0, vDepth) * 0.55);',
          '  gl_FragColor = vec4(col, 1.0);',
          '}'
        ].join('\n'),
        side: T.DoubleSide
      });
      mat.userData = mat.userData || {};
      mat.userData._nfsShared = true;
      _cache.waterMat = mat;
      return mat;
    }
    const fallbackTex = getSeaFallbackTex(T);
    const fb = new T.MeshStandardMaterial({
      color: 0x166a84,
      map: fallbackTex || null,
      roughness: 0.22,
      metalness: 0.22
    });
    fb.userData = fb.userData || {};
    fb.userData._nfsShared = true;
    _cache.waterMat = fb;
    return fb;
  }

  function bindWaterTick(mesh, mat) {
    if (!mat) return;
    const sh = gRoot.NFSThreeShaders;
    if (sh && typeof sh.updateWaterMaterial === 'function' && mat.uniforms) {
      mesh.onBeforeRender = function (_renderer, scene) {
        const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (!_cache.waterStart) _cache.waterStart = now;
        sh.updateWaterMaterial(mat, (now - _cache.waterStart) * 0.001, {
          fogColor: (scene && scene.fog && scene.fog.color) || undefined,
          fogDensity: (scene && scene.fog && scene.fog.density) || undefined
        });
      };
      return;
    }
    if (!mat.uniforms || !mat.uniforms.uTime) return;
    mesh.onBeforeRender = function (_renderer, scene) {
      const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (!_cache.waterStart) _cache.waterStart = now;
      mat.uniforms.uTime.value = (now - _cache.waterStart) * 0.001;
      if (scene && scene.fog && scene.fog.color && mat.uniforms.uFogCol) {
        mat.uniforms.uFogCol.value.copy(scene.fog.color);
      }
    };
  }

  // Reusable primitive helpers using cached geometries
  function addBox(T, parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    const g = cachedGeo(T, 'B|' + w.toFixed(3) + '|' + h.toFixed(3) + '|' + d.toFixed(3), function () {
      return new T.BoxGeometry(w, h, d);
    });
    const mesh = new T.Mesh(g, mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (rx) mesh.rotation.x = rx;
    if (ry) mesh.rotation.y = ry;
    if (rz) mesh.rotation.z = rz;
    parent.add(mesh);
    return mesh;
  }

  function addCyl(T, parent, rt, rb, h, segs, mat, x, y, z, rx, ry, rz) {
    const g = cachedGeo(T, 'C|' + rt.toFixed(3) + '|' + rb.toFixed(3) + '|' + h.toFixed(3) + '|' + segs, function () {
      return new T.CylinderGeometry(rt, rb, h, segs);
    });
    const mesh = new T.Mesh(g, mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (rx) mesh.rotation.x = rx;
    if (ry) mesh.rotation.y = ry;
    if (rz) mesh.rotation.z = rz;
    parent.add(mesh);
    return mesh;
  }

  function addSphere(T, parent, r, ws, hs, mat, x, y, z, sx, sy, sz) {
    const g = cachedGeo(T, 'S|' + r.toFixed(3) + '|' + ws + '|' + hs, function () {
      return new T.SphereGeometry(r, ws, hs);
    });
    const mesh = new T.Mesh(g, mat);
    mesh.position.set(x || 0, y || 0, z || 0);
    if (sx !== undefined) mesh.scale.set(sx, sy !== undefined ? sy : sx, sz !== undefined ? sz : sx);
    parent.add(mesh);
    return mesh;
  }

  // Cached arched V-folded palm frond BufferGeometry (realistic 3D crown cross-section)
  function getArchedFrondGeo(T, len, halfW, archRise, droopDrop) {
    const key = 'PF|' + len.toFixed(2) + '|' + halfW.toFixed(2) + '|' + archRise.toFixed(2) + '|' + droopDrop.toFixed(2);
    return cachedGeo(T, key, function () {
      const segs = 6;
      const positions = [];
      const uvs = [];
      const indices = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const z = t * len;
        // Parabolic upward arch then graceful drooping tip
        const y = Math.sin(t * Math.PI * 0.78) * archRise - (t * t) * droopDrop;
        // Leaf width taper + subtle V fold downward on left/right edges
        const w = halfW * (0.35 + 0.65 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.94 + 0.1));
        const vDip = -w * 0.28 * (0.4 + 0.6 * t);
        // 3 vertices across: left wing, center rib, right wing
        positions.push(-w, y + vDip, z);
        uvs.push(0, t);
        positions.push(0, y, z);
        uvs.push(0.5, t);
        positions.push(w, y + vDip, z);
        uvs.push(1, t);
        if (i < segs) {
          const a = i * 3;
          const b = (i + 1) * 3;
          // Left wing quad
          indices.push(a, a + 1, b, a + 1, b + 1, b);
          // Right wing quad
          indices.push(a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    });
  }

  // Cached coastal Arabian Sea plane (uv.x = 0 at shoreline, 1 far sea)
  function getSeaPlaneGeo(T, widthX, lengthZ) {
    const key = 'SEA|' + widthX + '|' + lengthZ;
    return cachedGeo(T, key, function () {
      const g = new T.PlaneGeometry(widthX, lengthZ, 16, 10);
      g.rotateX(-Math.PI * 0.5);
      // Shift so local x=0 is shoreline, extending to +widthX
      g.translate(widthX * 0.5, 0, 0);
      return g;
    });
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
    bgTop: '#161b2c',
    bgBot: '#2d1e36',
    text: '#fff7e8',
    glow: '#ffb74d'
  };

  // --------------------------------------------------------------------------
  // Realistic Curved Ringed Date-Palm & Coastal Bougainvillea Builders
  // --------------------------------------------------------------------------
  function buildDatePalmCore(T, seed, side, height, leanAmp, withPlanter) {
    const g = new T.Group();
    const barkTex = getPalmBarkTex(T);
    const trunkMat = cachedMat(T, 'palmTrunkMat', function () {
      return new T.MeshLambertMaterial({ color: 0xffffff, map: barkTex || null });
    });
    const ringMat = lambert(T, 0x4f3825);
    const dryMat = lambert(T, 0x7c623d, { side: T.DoubleSide });
    const nutMat = lambert(T, 0x4a3118);
    const dateMat = lambert(T, 0xb87624);

    // Optional grounded limestone planter curb (protects trunk from road verge)
    if (withPlanter) {
      const curbMat = lambert(T, 0xd8cab2);
      const soilMat = lambert(T, 0x4c3c2c);
      addCyl(T, g, 0.95, 1.06, 0.34, 10, curbMat, 0, 0.17, 0);
      addCyl(T, g, 0.80, 0.84, 0.08, 10, soilMat, 0, 0.34, 0);
    }

    // Bias gentle lean AWAY from the asphalt lane & overhead gantries!
    const outwardSign = side ? (side > 0 ? 1 : -1) : (hash(seed + 19) > 0.5 ? 1 : -1);
    const leanX = outwardSign * leanAmp;
    const leanZ = (hash(seed + 23) - 0.5) * 0.25;

    const segs = 7;
    const sh = height / segs;
    let curX = 0, curY = withPlanter ? 0.28 : 0.0, curZ = 0;

    // Flared fibrous root collar grounded cleanly
    addCyl(T, g, 0.28, 0.42, 0.65, 8, ringMat, 0, curY + 0.3, 0);

    for (let i = 0; i < segs; i++) {
      const t = i / (segs - 1);
      // Graceful S-curve coastal lean staying well clear of road
      const slopeX = leanX * (0.35 + t * 0.95);
      const slopeZ = leanZ * (0.4 + t * 0.7);
      const rBot = 0.29 - t * 0.11;
      const rTop = 0.26 - t * 0.105;
      const midX = curX + Math.sin(slopeX) * sh * 0.48;
      const midZ = curZ + Math.sin(slopeZ) * sh * 0.48;
      const midY = curY + Math.cos(Math.hypot(slopeX, slopeZ)) * sh * 0.5;

      const seg = addCyl(T, g, rTop, rBot, sh * 1.12, 8, trunkMat, midX, midY, midZ);
      seg.rotation.z = -slopeX;
      seg.rotation.x = slopeZ;

      // Subtle tactile ring collar every segment so ringed date-palm profile reads cleanly
      const ring = addCyl(T, g, rBot * 1.09, rBot * 1.02, 0.11, 8, ringMat, curX, curY + 0.06, curZ);
      ring.rotation.z = -slopeX * 0.85;
      ring.rotation.x = slopeZ * 0.85;

      curX += Math.sin(slopeX) * sh * 0.92;
      curZ += Math.sin(slopeZ) * sh * 0.92;
      curY += Math.cos(Math.hypot(slopeX, slopeZ)) * sh * 0.92;
    }

    // Crown shaft bulb & shaggy dried lower frond skirt
    addSphere(T, g, 0.27, 7, 6, ringMat, curX, curY - 0.12, curZ, 1.0, 1.25, 1.0);
    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2 + hash(seed + s) * 0.4;
      const stub = addBox(T, g, 0.22, 0.07, 0.65, dryMat, curX + Math.cos(sa) * 0.34, curY - 0.42, curZ + Math.sin(sa) * 0.34);
      stub.rotation.y = -sa + Math.PI * 0.5;
      stub.rotation.x = 0.85;
    }

    // Hanging coconuts & date bunches right beneath crown
    for (let c = 0; c < 5; c++) {
      const na = (c / 5) * Math.PI * 2 + seed * 0.5;
      const isDate = (seed % 3 === 0) && (c % 2 === 0);
      addSphere(T, g, isDate ? 0.13 : 0.15, 6, 5, isDate ? dateMat : nutMat,
        curX + Math.cos(na) * 0.28, curY - 0.34 - (c % 2) * 0.08, curZ + Math.sin(na) * 0.28,
        1.0, isDate ? 1.45 : 1.08, 1.0);
    }

    // 3-whorl arched V-folded pinnate frond crown (radius capped <= 2.85m for gantry/lamp clearance!)
    const fTexA = getPalmFrondTex(T, 0);
    const fTexB = getPalmFrondTex(T, 1);
    const frondMatA = cachedMat(T, 'palmFrondMatA', function () {
      return new T.MeshLambertMaterial({
        map: fTexA || null,
        color: fTexA ? 0xffffff : 0x3a7a38,
        alphaTest: fTexA ? 0.36 : 0,
        side: T.DoubleSide
      });
    });
    const frondMatB = cachedMat(T, 'palmFrondMatB', function () {
      return new T.MeshLambertMaterial({
        map: fTexB || null,
        color: fTexB ? 0xffffff : 0x2c6430,
        alphaTest: fTexB ? 0.36 : 0,
        side: T.DoubleSide
      });
    });

    const scaleK = Math.min(1.0, height / 8.2);
    const whorls = [
      { n: 4, len: 2.35 * scaleK, w: 0.56, rise: 1.05, drop: 0.65, pitch: -0.34, mat: frondMatA }, // upper rising fronds
      { n: 5, len: 2.75 * scaleK, w: 0.66, rise: 0.72, drop: 1.38, pitch: 0.02, mat: frondMatB },  // arching mid crown
      { n: 4, len: 2.45 * scaleK, w: 0.58, rise: 0.35, drop: 1.65, pitch: 0.34, mat: frondMatA }   // lower drooping skirt
    ];

    for (let wi = 0; wi < whorls.length; wi++) {
      const wh = whorls[wi];
      const fGeo = getArchedFrondGeo(T, wh.len, wh.w, wh.rise, wh.drop);
      for (let i = 0; i < wh.n; i++) {
        const a = (i / wh.n) * Math.PI * 2 + wi * 0.68 + (hash(seed + i * 7 + wi) - 0.5) * 0.25;
        const m = new T.Mesh(fGeo, wh.mat);
        m.position.set(curX, curY + 0.05 - wi * 0.08, curZ);
        m.rotation.order = 'YXZ';
        m.rotation.y = a;
        m.rotation.x = wh.pitch;
        g.add(m);
      }
    }
    return g;
  }

  function buildBougainvilleaPlanter(T, seed, lengthX) {
    const g = new T.Group();
    const len = lengthX || 2.6;
    const stoneMat = lambert(T, 0xd8cbb4);
    const trimMat = lambert(T, 0xb8a384);
    const soilMat = lambert(T, 0x4b3b2b);
    const leafDark = lambert(T, 0x265429);
    const leafMid = lambert(T, 0x356e32);
    const bloomHex = pick([0xc92a6a, 0xd94848, 0xb83280, 0xe05d44], seed);
    const bloomMat = lambert(T, bloomHex);
    const bloomHi = lambert(T, 0xf27ea8);

    // Grounded stone planter box
    addBox(T, g, len, 0.42, 1.35, stoneMat, 0, 0.21, 0);
    addBox(T, g, len + 0.14, 0.09, 1.48, trimMat, 0, 0.44, 0);
    addBox(T, g, len - 0.22, 0.08, 1.12, soilMat, 0, 0.42, 0);

    // Layered multi-cluster shrubs & vibrant bougainvillea bract clusters
    const clusters = Math.max(3, Math.round(len * 1.4));
    for (let i = 0; i < clusters; i++) {
      const lx = -len * 0.36 + (i / (clusters - 1)) * len * 0.72 + (hash(seed + i) - 0.5) * 0.2;
      const lz = (hash(seed + i * 3) - 0.5) * 0.36;
      const r = 0.44 + hash(seed + i * 5) * 0.18;
      addSphere(T, g, r, 7, 5, i % 2 ? leafDark : leafMid, lx, 0.68 + r * 0.35, lz, 1.15, 0.78, 1.0);
      addSphere(T, g, r * 0.72, 6, 5, leafMid, lx + 0.16, 0.92 + r * 0.25, lz - 0.1, 1.05, 0.72, 0.95);
      // Natural flower sprigs dotting outer/top canopy
      for (let b = 0; b < 3; b++) {
        const ba = b * 2.1 + hash(seed + i * 11 + b) * 1.2;
        addSphere(T, g, 0.18 + (b === 0 ? 0.06 : 0), 6, 4, b === 2 ? bloomHi : bloomMat,
          lx + Math.cos(ba) * r * 0.78, 0.94 + hash(seed + b) * 0.28, lz + Math.sin(ba) * r * 0.62,
          1.2, 0.85, 1.05);
      }
    }
    return g;
  }

  function buildPalm(T, seed, side) {
    const height = 7.6 + hash(seed + 7) * 2.4;
    const leanAmp = 0.12 + hash(seed + 3) * 0.10;
    return buildDatePalmCore(T, seed, side, height, leanAmp, true);
  }

  function buildPalmCluster(T, seed, side) {
    const g = new T.Group();
    const outSign = side ? (side > 0 ? 1 : -1) : 1;
    // Tall hero date palm
    const hero = buildDatePalmCore(T, seed, side, 8.4 + hash(seed + 11) * 2.0, 0.14, true);
    g.add(hero);

    // Shorter curved low coastal palm tucked outward (never toward the lane!)
    const low = buildDatePalmCore(T, seed + 17, side, 4.4 + hash(seed + 5) * 1.1, 0.20, false);
    low.position.set(outSign * 1.75, 0, -1.15);
    low.rotation.y = 1.2;
    g.add(low);

    // Grounded bougainvillea planter shrub beside trunks
    const planter = buildBougainvilleaPlanter(T, seed + 9, 2.35);
    planter.position.set(outSign * 0.75, 0, 1.25);
    planter.rotation.y = (hash(seed + 2) - 0.5) * 0.25;
    g.add(planter);
    return g;
  }

  // --------------------------------------------------------------------------
  // Clifton Promenade Seawall (clean prop, no mini-sea clipping!)
  // --------------------------------------------------------------------------
  function buildCoastalWall(T, seed) {
    const g = new T.Group();
    const stoneTex = getSandstoneTex(T, '#d9cbb4', '#b4a186');
    const stoneMat = cachedMat(T, 'cwStone', function () {
      return new T.MeshLambertMaterial({ color: 0xffffff, map: stoneTex || null });
    });
    const capMat = lambert(T, seed % 2 ? 0xe0895c : 0x3b8ea5);
    const railMat = standard(T, 0x3a434e, 0.45, 0.65);
    const deckMat = lambert(T, 0xcfc2ab);
    const glowMat = basic(T, 0xffd27a);

    // Grounded promenade sidewalk pad
    addBox(T, g, 3.2, 0.18, 8.4, deckMat, -0.4, 0.09, 0);
    // Low seawall parapet (1.05m realistic waist height!)
    addBox(T, g, 0.75, 0.85, 8.2, stoneMat, 0.65, 0.58, 0);
    addBox(T, g, 0.94, 0.14, 8.35, capMat, 0.65, 1.04, 0);

    // Stone piers + cast-iron twin railings
    for (const pz of [-3.4, 0, 3.4]) {
      addBox(T, g, 0.96, 1.25, 0.72, stoneMat, 0.65, 0.76, pz);
      addBox(T, g, 1.08, 0.14, 0.84, capMat, 0.65, 1.44, pz);
    }
    // Tubular top & mid rails between piers
    addBox(T, g, 0.08, 0.08, 6.8, railMat, 0.65, 1.38, 0);
    addBox(T, g, 0.06, 0.06, 6.8, railMat, 0.65, 1.2, 0);

    // Grounded promenade bollard lights facing street
    for (const bz of [-2.4, 2.4]) {
      addCyl(T, g, 0.12, 0.15, 0.72, 8, railMat, -0.78, 0.52, bz);
      const lens = addCyl(T, g, 0.11, 0.11, 0.16, 8, glowMat, -0.78, 0.94, bz);
      markNight(lens);
      addCyl(T, g, 0.15, 0.15, 0.06, 8, railMat, -0.78, 1.05, bz);
    }

    // Small coastal bougainvillea planter tucked along the promenade
    const planter = buildBougainvilleaPlanter(T, seed + 31, 1.9);
    planter.rotation.y = Math.PI * 0.5;
    planter.position.set(-0.65, 0.16, 0);
    planter.scale.set(0.85, 0.85, 0.78);
    g.add(planter);
    return g;
  }

  // --------------------------------------------------------------------------
  // Architecture & Props (realistic car/human scale: door 2.1m, story 3.2m)
  // --------------------------------------------------------------------------
  function buildBeachHut(T, seed) {
    const g = new T.Group();
    const wallMat = lambert(T, pick([0xf0e1cc, 0xf2d1c1, 0xd8eaf0, 0xf2e6b6], seed));
    const roofMat = lambert(T, pick([0xc94a42, 0x2674a6, 0xd97324, 0x168a73], seed + 1));
    const woodMat = lambert(T, 0x734b2e);
    const plinthMat = lambert(T, 0xbfb39f);
    const doorMat = lambert(T, 0x452b19);
    const glowMat = basic(T, 0xffd17d);

    // Concrete/timber raised plinth + front entry step
    addBox(T, g, 5.2, 0.4, 4.6, plinthMat, 0, 0.2, 0);
    addBox(T, g, 1.8, 0.2, 0.6, plinthMat, 0, 0.1, 2.55);
    addBox(T, g, 4.9, 0.12, 4.3, woodMat, 0, 0.44, 0);

    // Hut walls (realistic 2.9m ceiling, 2.1m door)
    addBox(T, g, 4.2, 2.7, 3.0, wallMat, 0, 1.85, -0.35);
    // Recessed doorway + frame
    addBox(T, g, 1.15, 2.2, 0.12, woodMat, -0.95, 1.58, 1.16);
    addBox(T, g, 0.96, 2.08, 0.1, doorMat, -0.95, 1.52, 1.19);
    // Warm shuttered window
    const win = addBox(T, g, 1.25, 0.95, 0.08, glowMat, 0.95, 1.82, 1.17);
    markNight(win);
    addBox(T, g, 1.42, 0.1, 0.18, woodMat, 0.95, 1.32, 1.22);

    // Pitched coastal roof with overhanging eaves
    addBox(T, g, 5.1, 0.16, 2.4, roofMat, 0, 3.42, -0.82, 0.36);
    addBox(T, g, 5.1, 0.16, 2.65, roofMat, 0, 3.36, 0.98, -0.32);

    // Veranda timber posts + knee braces
    for (const px of [-2.05, 2.05]) {
      addCyl(T, g, 0.09, 0.1, 2.55, 6, woodMat, px, 1.72, 1.88);
    }

    // Coastal beach umbrella weighted on sand pad beside hut
    const umbX = seed % 2 ? -3.35 : 3.35;
    addCyl(T, g, 0.36, 0.42, 0.18, 8, plinthMat, umbX, 0.09, 0.95);
    addCyl(T, g, 0.055, 0.065, 2.65, 6, woodMat, umbX, 1.4, 0.95);
    const coneGeo = cachedGeo(T, 'umbCone', function () { return new T.ConeGeometry(1.55, 0.58, 10); });
    const cone = new T.Mesh(coneGeo, roofMat);
    cone.position.set(umbX, 2.75, 0.95);
    g.add(cone);
    return g;
  }

  function buildDhaba(T, seed) {
    const g = new T.Group();
    const deckMat = lambert(T, 0xb8ab96);
    const woodMat = lambert(T, 0x69452a);
    const wallMat = lambert(T, 0xe9dbc2);
    const awningMat = lambert(T, pick([0xc83e3b, 0x0e7448, 0xd87f20, 0x1e608e], seed));
    const darkMat = standard(T, 0x2c2826, 0.65, 0.3);
    const steelMat = standard(T, 0xa8b0b8, 0.35, 0.72);
    const bulbMat = basic(T, 0xffe08a);

    // Grounded concrete plinth + timber dining deck
    addBox(T, g, 6.2, 0.34, 5.2, deckMat, 0, 0.17, 0);
    addBox(T, g, 5.9, 0.12, 4.9, woodMat, 0, 0.38, 0);

    // Back kiosk & warm interior opening (3.2m story height)
    addBox(T, g, 5.4, 3.1, 2.2, wallMat, 0, 1.98, -1.2);
    const glowInt = addBox(T, g, 4.2, 1.65, 0.12, basic(T, 0xffbe66), 0, 1.72, -0.07);
    markNight(glowInt);

    // Tiled karahi counter + steel hood
    addBox(T, g, 4.8, 1.0, 0.75, darkMat, 0, 0.92, 0.2);
    addBox(T, g, 2.1, 0.14, 0.85, steelMat, -1.1, 1.48, 0.2);

    // Sloped striped canopy awning (2.85m clear height)
    addBox(T, g, 5.9, 0.15, 3.1, awningMat, 0, 3.05, 0.72, 0.16);
    for (const px of [-2.75, 2.75]) {
      addCyl(T, g, 0.08, 0.09, 2.75, 6, darkMat, px, 1.76, 2.02);
    }

    // Two low outdoor stools / dining table grounded on deck
    for (const tx of [-1.2, 1.2]) {
      addBox(T, g, 1.1, 0.08, 0.72, woodMat, tx, 1.18, 1.55);
      addCyl(T, g, 0.05, 0.05, 0.74, 5, darkMat, tx, 0.78, 1.55);
      addBox(T, g, 0.42, 0.42, 0.42, darkMat, tx - 0.65, 0.64, 1.55);
      addBox(T, g, 0.42, 0.42, 0.42, darkMat, tx + 0.65, 0.64, 1.55);
    }

    // Signboard fascia facing road (+Z) and back (-Z)
    const sPick = pick([
      ['CHAI & PARATHA', 'KARACHI DHABA'],
      ['DO DARYA', 'BBQ & KARAHI'],
      ['BOAT BASIN', 'BUN KABAB']
    ], seed);
    const tex = makeSignTexture(T, sPick[0], sPick[1], {
      bgTop: '#24140e', bgBot: '#120a07', border: '#ffb347', accent: '#d64541', font1: '24px'
    });
    const signMat = cachedMat(T, 'dhSign|' + sPick[0], function () {
      return tex ? new T.MeshBasicMaterial({ map: tex }) : new T.MeshBasicMaterial({ color: 0xffb347 });
    });
    addBox(T, g, 4.7, 1.15, 0.2, darkMat, 0, 3.88, -0.05);
    const pGeo = cachedGeo(T, 'dhSignP', function () { return new T.PlaneGeometry(4.45, 0.96); });
    const sf1 = new T.Mesh(pGeo, signMat);
    sf1.position.set(0, 3.88, 0.06);
    markNight(sf1);
    g.add(sf1);
    const sf2 = new T.Mesh(pGeo, signMat);
    sf2.position.set(0, 3.88, -0.16);
    sf2.rotation.y = Math.PI;
    markNight(sf2);
    g.add(sf2);

    // Warm string bulbs
    for (let i = -2; i <= 2; i++) {
      const b = addSphere(T, g, 0.1, 6, 5, bulbMat, i * 1.18, 2.74 - Math.abs(i) * 0.04, 2.18);
      markNight(b);
    }
    return g;
  }

  function buildNeonSign(T, seed) {
    const g = new T.Group();
    const cHex = pick(['#ff477e', '#00f5d4', '#ffd166', '#ff8c42'], seed);
    const label = pick(['BOAT BASIN', 'KARACHI NIGHTS', 'CHAI CORNER', 'TEEN TALWAR'], seed);
    const poleMat = standard(T, 0x3b4252, 0.45, 0.55);
    const plinthMat = lambert(T, 0x9aa0a8);
    const frameMat = basic(T, cHex);

    addBox(T, g, 0.85, 0.4, 0.85, plinthMat, 0, 0.2, 0);
    addCyl(T, g, 0.14, 0.2, 5.9, 8, poleMat, 0, 3.15, 0);
    addBox(T, g, 4.4, 1.48, 0.3, poleMat, 0, 5.4, 0);

    markNight(addBox(T, g, 4.55, 0.1, 0.36, frameMat, 0, 6.16, 0));
    markNight(addBox(T, g, 4.55, 0.1, 0.36, frameMat, 0, 4.64, 0));

    const tex = makeNeonBannerTex(T, label, cHex);
    const faceMat = cachedMat(T, 'nFace|' + label + cHex, function () {
      return tex ? new T.MeshBasicMaterial({ map: tex }) : new T.MeshBasicMaterial({ color: cHex });
    });
    const pGeo = cachedGeo(T, 'neonP', function () { return new T.PlaneGeometry(4.15, 1.2); });
    const p1 = new T.Mesh(pGeo, faceMat);
    p1.position.set(0, 5.4, 0.16);
    markNight(p1);
    g.add(p1);
    const p2 = new T.Mesh(pGeo, faceMat);
    p2.position.set(0, 5.4, -0.16);
    p2.rotation.y = Math.PI;
    markNight(p2);
    g.add(p2);
    return g;
  }

  function buildBillboard(T, seed) {
    const g = new T.Group();
    const steelMat = standard(T, 0x434c5e, 0.5, 0.55);
    const plinthMat = lambert(T, 0x9aa0a6);
    const entry = pick([
      ['CLIFTON', 'SEA VIEW · KARACHI'],
      ['DO DARYA', 'SUNSET COASTAL DRIVE'],
      ['BOAT BASIN', 'FOOD STREET OPEN LATE'],
      ['SHAHRAH-E-FAISAL', 'METRO EXPRESSWAY'],
      ['KARACHI GT', 'CITY OF LIGHTS']
    ], seed);
    const accent = pick(['#ff7043', '#29b6f6', '#ffb300', '#26a69a'], seed);

    // Grounded concrete footing pads
    addBox(T, g, 0.9, 0.45, 0.9, plinthMat, -2.0, 0.225, 0);
    addBox(T, g, 0.9, 0.45, 0.9, plinthMat, 2.0, 0.225, 0);
    addCyl(T, g, 0.18, 0.24, 6.2, 8, steelMat, -2.0, 3.3, 0);
    addCyl(T, g, 0.18, 0.24, 6.2, 8, steelMat, 2.0, 3.3, 0);
    addBox(T, g, 6.9, 3.35, 0.36, steelMat, 0, 6.5, 0);

    const tex = makeSignTexture(T, entry[0], entry[1], {
      bgTop: '#16243a', bgBot: '#0d1522', border: accent, accent: accent, font1: '26px', font2: '15px'
    });
    const faceMat = cachedMat(T, 'bbF|' + entry[0], function () {
      return tex ? new T.MeshBasicMaterial({ map: tex }) : new T.MeshBasicMaterial({ color: accent });
    });
    const pGeo = cachedGeo(T, 'bbP', function () { return new T.PlaneGeometry(6.45, 2.92); });
    const f1 = new T.Mesh(pGeo, faceMat);
    f1.position.set(0, 6.5, -0.2);
    f1.rotation.y = Math.PI;
    g.add(f1);
    const f2 = new T.Mesh(pGeo, faceMat);
    f2.position.set(0, 6.5, 0.2);
    g.add(f2);

    const bulbMat = basic(T, 0xffe6a8);
    addBox(T, g, 5.2, 0.12, 0.24, steelMat, 0, 4.7, -0.68);
    markNight(addBox(T, g, 4.6, 0.08, 0.12, bulbMat, 0, 4.77, -0.68));
    return g;
  }

  function buildTower(T, seed) {
    const g = new T.Group();
    // Authentic 3.2m story rhythm (5 to 8 stories = 16m–25.6m + 4m ground podium)
    const floors = 5 + Math.floor(hash(seed + 13) * 4);
    const h = 4.0 + floors * 3.2;
    const w = 6.2 + hash(seed + 3) * 2.2;
    const d = 5.8 + hash(seed + 5) * 1.8;
    const baseHex = pick(['#cfc6b6', '#bcc3cc', '#d4c3aa', '#a4b0bd'], seed);
    const tex = makeWindowFacadeTex(T, baseHex, '#d4a862', 4, floors);
    const bodyMat = cachedMat(T, 'twBody|' + baseHex + '|' + floors, function () {
      return new T.MeshLambertMaterial({ color: tex ? 0xffffff : baseHex, map: tex || null });
    });
    const trimMat = lambert(T, 0x5c6470);
    const plinthMat = lambert(T, 0x8e9299);
    const lobbyMat = lambert(T, 0x263547);
    const beaconMat = basic(T, 0xff5252);
    const acMat = lambert(T, 0xd8dce0);

    // Grounded concrete podium + 4m recessed commercial lobby
    addBox(T, g, w + 1.0, 0.5, d + 1.0, plinthMat, 0, 0.25, 0);
    addBox(T, g, w + 0.5, 3.6, d + 0.5, trimMat, 0, 2.2, 0);
    addBox(T, g, w * 0.78, 2.7, d + 0.56, lobbyMat, 0, 1.85, 0);
    // Entrance canopy awning
    addBox(T, g, 3.6, 0.22, 1.5, trimMat, 0, 3.2, d * 0.5 + 0.65);

    // Upper tower floors
    const upperH = h - 4.0;
    const body = addBox(T, g, w, upperH, d, bodyMat, 0, 4.0 + upperH * 0.5, 0);
    if (tex) markNight(body);

    // Subtle protruding balcony ledges + AC condenser units
    for (let f = 1; f < floors; f += 2) {
      const ly = 4.0 + f * 3.2;
      addBox(T, g, w + 0.26, 0.22, d + 0.26, plinthMat, 0, ly, 0);
      addBox(T, g, 0.72, 0.5, 0.42, acMat, (f % 4 === 1 ? -1 : 1) * (w * 0.34), ly + 0.45, d * 0.5 + 0.24);
    }

    // Rooftop parapet, bulkhead, blue Karachi tank & aviation beacon
    addBox(T, g, w + 0.45, 0.75, d + 0.45, trimMat, 0, h + 0.35, 0);
    addBox(T, g, w * 0.46, 2.1, d * 0.46, trimMat, -0.6, h + 1.4, -0.3);
    addCyl(T, g, 0.85, 0.85, 1.55, 8, lambert(T, 0x1e6da8), w * 0.26, h + 1.4, 0.6);
    addCyl(T, g, 0.06, 0.11, 3.6, 5, trimMat, -0.6, h + 4.1, -0.3);
    markNight(addSphere(T, g, 0.19, 6, 5, beaconMat, -0.6, h + 5.95, -0.3));
    return g;
  }

  function buildFlyoverPillar(T, seed) {
    const g = new T.Group();
    const concMat = lambert(T, 0x9aa0a6);
    const stripeMat = lambert(T, seed % 2 ? 0xf5b700 : 0x2c3e50);
    // Grounded concrete pile cap
    addBox(T, g, 3.4, 0.55, 3.4, concMat, 0, 0.275, 0);
    addCyl(T, g, 0.92, 1.18, 7.6, 10, concMat, 0, 4.1, 0);
    addBox(T, g, 5.6, 1.18, 2.3, concMat, 0, 8.2, 0);
    addBox(T, g, 6.0, 0.55, 2.6, stripeMat, 0, 9.0, 0);
    addCyl(T, g, 1.24, 1.28, 0.72, 10, stripeMat, 0, 0.85, 0);
    return g;
  }

  function buildFlag(T, seed) {
    const g = new T.Group();
    const poleMat = standard(T, 0xd9dde2, 0.35, 0.68);
    const baseMat = lambert(T, 0x8b9096);
    const goldMat = standard(T, 0xf0c14b, 0.3, 0.72);
    addCyl(T, g, 0.28, 0.38, 0.42, 8, baseMat, 0, 0.21, 0);
    addCyl(T, g, 0.06, 0.1, 7.4, 8, poleMat, 0, 4.0, 0);

    const tex = makeFlagTex(T);
    const flagMat = cachedMat(T, 'pkFlagMat', function () {
      return new T.MeshLambertMaterial({ color: tex ? 0xffffff : 0x01411c, map: tex || null, side: T.DoubleSide });
    });
    const cloth = new T.Mesh(cachedGeo(T, 'flagCloth', function () { return new T.PlaneGeometry(2.2, 1.35); }), flagMat);
    cloth.position.set(1.12, 6.85, 0);
    cloth.rotation.y = (hash(seed) - 0.5) * 0.22;
    g.add(cloth);
    addSphere(T, g, 0.14, 6, 5, goldMat, 0, 7.75, 0);
    return g;
  }

  function buildBusStop(T, seed) {
    const g = new T.Group();
    const metalMat = standard(T, 0x3b4d63, 0.45, 0.55);
    const roofMat = lambert(T, seed % 2 ? 0xc93a3c : 0xe8b92a);
    const padMat = lambert(T, 0xb6b2aa);
    const glassMat = cachedMat(T, 'busGlass', function () {
      return new T.MeshLambertMaterial({ color: 0x89c4d7, transparent: true, opacity: 0.48 });
    });

    addBox(T, g, 4.8, 0.22, 2.2, padMat, 0, 0.11, 0);
    addBox(T, g, 4.7, 0.16, 2.2, roofMat, 0, 2.82, 0.05, 0.08);
    addBox(T, g, 4.1, 2.25, 0.08, glassMat, 0, 1.42, -0.78);
    for (const px of [-2.05, 2.05]) {
      addBox(T, g, 0.14, 2.65, 0.14, metalMat, px, 1.48, 0.72);
      addBox(T, g, 0.14, 2.65, 0.14, metalMat, px, 1.48, -0.78);
    }
    addBox(T, g, 3.1, 0.12, 0.48, lambert(T, 0x734b2e), 0, 0.65, -0.35);
    addBox(T, g, 0.1, 0.44, 0.36, metalMat, -1.2, 0.42, -0.35);
    addBox(T, g, 0.1, 0.44, 0.36, metalMat, 1.2, 0.42, -0.35);
    return g;
  }

  function buildCamel(T) {
    const g = new T.Group();
    const hideMat = lambert(T, 0xb88f62);
    const hideDark = lambert(T, 0x916d47);
    const blanketMat = lambert(T, 0x9f2c2a);
    const goldMat = lambert(T, 0xd8a846);
    const hoofMat = lambert(T, 0x42352a);
    // Tapered organic dromedary silhouette (~1.9m shoulder, ~2.55m head height)
    const body = addSphere(T, g, 0.56, 10, 8, hideMat, 0, 1.48, 0);
    body.scale.set(0.84, 0.80, 1.62);
    const chest = addSphere(T, g, 0.44, 9, 7, hideMat, 0, 1.44, 0.58);
    chest.scale.set(0.92, 0.96, 1.05);
    const hump = addSphere(T, g, 0.40, 9, 7, hideDark, 0, 1.94, -0.05);
    hump.scale.set(0.82, 0.92, 1.15);
    // Traditional Sindhi ajrak saddle blanket draped over hump
    const blanket = addCyl(T, g, 0.44, 0.54, 0.56, 10, blanketMat, 0, 1.82, -0.05);
    blanket.scale.set(0.94, 1.0, 1.38);
    addCyl(T, g, 0.53, 0.55, 0.08, 10, goldMat, 0, 1.56, -0.05).scale.set(0.94, 1.0, 1.38);
    // Curved neck (two tapered segments) + sculpted head, muzzle & ears
    addCyl(T, g, 0.17, 0.25, 0.72, 8, hideMat, 0, 1.72, 0.98, 0.75);
    addCyl(T, g, 0.13, 0.17, 0.68, 8, hideMat, 0, 2.22, 1.24, -0.18);
    const head = addSphere(T, g, 0.20, 8, 7, hideMat, 0, 2.52, 1.32);
    head.scale.set(0.82, 0.86, 1.35);
    const muzzle = addCyl(T, g, 0.09, 0.13, 0.30, 7, hideDark, 0, 2.45, 1.60, Math.PI * 0.5 + 0.15);
    addSphere(T, g, 0.06, 5, 4, hideDark, -0.11, 2.66, 1.24);
    addSphere(T, g, 0.06, 5, 4, hideDark,  0.11, 2.66, 1.24);
    // Four jointed tapered legs with hooves
    for (const lx of [-0.26, 0.26]) {
      for (const lz of [-0.58, 0.56]) {
        const lean = lz > 0 ? 0.06 : -0.06;
        addCyl(T, g, 0.085, 0.125, 0.68, 7, hideMat, lx, 0.98, lz, lean);
        addSphere(T, g, 0.085, 6, 5, hideDark, lx, 0.66, lz + lean * 0.2);
        addCyl(T, g, 0.06, 0.08, 0.62, 7, hideMat, lx, 0.34, lz - lean * 0.3);
        addCyl(T, g, 0.075, 0.085, 0.08, 7, hoofMat, lx, 0.04, lz - lean * 0.3);
      }
    }
    // Tail
    addCyl(T, g, 0.025, 0.04, 0.55, 5, hideDark, 0, 1.22, -0.96, -0.35);
    g.scale.setScalar(0.88);
    return g;
  }

  function buildStreetCart(T, seed) {
    const g = new T.Group();
    const woodMat = lambert(T, 0x8a5a36);
    const clothMat = lambert(T, pick([0xd93a45, 0xe8984e, 0x268e80, 0xebb81c], seed));
    const wheelMat = lambert(T, 0x222222);
    const glowMat = basic(T, 0xffd166);

    addBox(T, g, 2.0, 0.85, 1.25, woodMat, 0, 0.88, 0);
    addBox(T, g, 2.3, 0.14, 1.55, clothMat, 0, 2.28, 0);
    for (const px of [-0.92, 0.92]) {
      addCyl(T, g, 0.045, 0.045, 1.05, 5, woodMat, px, 1.76, -0.52);
      addCyl(T, g, 0.045, 0.045, 1.05, 5, woodMat, px, 1.76, 0.52);
    }
    for (const wx of [-0.68, 0.68]) {
      for (const wz of [-0.68, 0.68]) {
        addCyl(T, g, 0.38, 0.38, 0.12, 8, wheelMat, wx, 0.38, wz, Math.PI * 0.5);
      }
    }
    markNight(addSphere(T, g, 0.13, 6, 5, glowMat, 0, 2.08, 0.66));
    return g;
  }

  function buildParkedCar(T, seed) {
    const g = new T.Group();
    const isRickshaw = Math.abs(seed) % 4 === 0;
    const wheelMat = lambert(T, 0x1e1e1e);
    const glassMat = lambert(T, 0x223344);
    const headMat = basic(T, 0xfff3c4);
    const tailMat = basic(T, 0xff3b30);

    if (isRickshaw) {
      const bodyMat = lambert(T, 0xf4c430);
      const topMat = lambert(T, 0x1d1f24);
      addBox(T, g, 1.35, 0.72, 2.28, bodyMat, 0, 0.56, 0);
      addBox(T, g, 1.38, 0.64, 1.88, topMat, 0, 1.24, -0.08);
      addBox(T, g, 1.18, 0.42, 0.08, glassMat, 0, 1.22, 0.88);
      addCyl(T, g, 0.24, 0.24, 0.14, 8, wheelMat, 0, 0.24, 0.94, 0, 0, Math.PI * 0.5);
      addCyl(T, g, 0.24, 0.24, 0.14, 8, wheelMat, -0.66, 0.24, -0.64, 0, 0, Math.PI * 0.5);
      addCyl(T, g, 0.24, 0.24, 0.14, 8, wheelMat, 0.66, 0.24, -0.64, 0, 0, Math.PI * 0.5);
      markNight(addBox(T, g, 0.26, 0.16, 0.08, headMat, 0, 0.72, 1.15));
    } else {
      // Exact ~4.1m x 1.7m x 1.4m Pakistani sedan reference scale
      const bodyMat = standard(T, pick([0xf2f2ee, 0xbfc5cc, 0x204d78, 0x8d2e2e, 0x2f6845], seed), 0.42, 0.28);
      addBox(T, g, 1.7, 0.62, 4.1, bodyMat, 0, 0.56, 0);
      addBox(T, g, 1.5, 0.56, 2.02, bodyMat, 0, 1.12, -0.14);
      addBox(T, g, 1.44, 0.42, 1.82, glassMat, 0, 1.12, -0.14);
      for (const wx of [-0.84, 0.84]) {
        for (const wz of [-1.24, 1.24]) {
          addCyl(T, g, 0.31, 0.31, 0.2, 8, wheelMat, wx, 0.31, wz, 0, 0, Math.PI * 0.5);
        }
      }
      markNight(addBox(T, g, 0.36, 0.14, 0.08, tailMat, -0.56, 0.66, -2.06));
      markNight(addBox(T, g, 0.36, 0.14, 0.08, tailMat, 0.56, 0.66, -2.06));
    }
    return g;
  }

  function buildOverheadBanner(T, seed, side) {
    const g = new T.Group();
    const poleMat = standard(T, 0x3b4252, 0.45, 0.55);
    const plinthMat = lambert(T, 0x9aa0a6);
    const entry = pick([
      ['CLIFTON SEAFRONT', 'WELCOME TO KARACHI'],
      ['DO DARYA STRIP', 'COASTAL FOOD & CHAI'],
      ['BOAT BASIN', 'OPEN ALL NIGHT'],
      ['SHAHRAH-E-FAISAL', 'DRIVE SAFE · 80 KM/H'],
      ['KARACHI ZINDABAD', 'CITY OF LIGHTS']
    ], seed);
    const accent = pick(['#ff7f50', '#ffb347', '#ff5277', '#4cd3ff', '#2ecc71'], seed);

    // ALWAYS overhang inward toward the road centerline!
    const dir = (side && side > 0) ? -1 : 1;
    addBox(T, g, 0.72, 0.42, 0.72, plinthMat, 0, 0.21, 0);
    addCyl(T, g, 0.12, 0.18, 6.9, 8, poleMat, 0, 3.6, 0);
    addBox(T, g, 5.0, 0.18, 0.18, poleMat, dir * 2.4, 6.55, 0);

    const tex = makeSignTexture(T, entry[0], entry[1], {
      bgTop: '#161f33', bgBot: '#0c1220', border: accent, accent: accent, font1: '22px', font2: '13px', width: 256, height: 96
    });
    const faceMat = cachedMat(T, 'obFace|' + entry[0], function () {
      return tex ? new T.MeshBasicMaterial({ map: tex }) : new T.MeshBasicMaterial({ color: accent });
    });
    const pGeo = cachedGeo(T, 'obPlane', function () { return new T.PlaneGeometry(4.5, 1.32); });
    const b1 = new T.Mesh(pGeo, faceMat);
    b1.position.set(dir * 2.45, 5.8, -0.06);
    b1.rotation.y = Math.PI;
    markNight(b1);
    g.add(b1);
    const b2 = new T.Mesh(pGeo, faceMat);
    b2.position.set(dir * 2.45, 5.8, 0.06);
    markNight(b2);
    g.add(b2);

    const pColors = [0xff5277, 0xffd166, 0x00f5d4, 0xff8a4c];
    const triGeo = cachedGeo(T, 'penTri', function () { return new T.ConeGeometry(0.22, 0.46, 3); });
    for (let i = 0; i < 4; i++) {
      const tri = new T.Mesh(triGeo, basic(T, pColors[i % pColors.length], { side: T.DoubleSide }));
      tri.position.set(dir * (0.9 + i * 1.05), 4.92, 0);
      tri.rotation.z = Math.PI;
      g.add(tri);
    }
    return g;
  }

  function buildUtilityPole(T, seed) {
    const g = new T.Group();
    const concMat = lambert(T, 0x8f949a);
    const darkMat = standard(T, 0x3b4252, 0.55, 0.45);
    const lampMat = basic(T, 0xffc86b);
    addBox(T, g, 0.62, 0.35, 0.62, concMat, 0, 0.175, 0);
    addBox(T, g, 0.28, 7.6, 0.28, concMat, 0, 4.0, 0);
    addBox(T, g, 2.4, 0.16, 0.18, darkMat, 0, 7.1, 0);
    addBox(T, g, 1.8, 0.14, 0.16, darkMat, 0, 6.4, 0);
    for (const ix of [-0.95, 0, 0.95]) addCyl(T, g, 0.06, 0.08, 0.26, 6, concMat, ix, 7.3, 0);
    if (seed % 2 === 0) addBox(T, g, 0.92, 1.15, 0.68, darkMat, 0.48, 4.6, 0);
    markNight(addBox(T, g, 0.45, 0.1, 0.24, lampMat, -1.0, 6.1, 0));
    return g;
  }

  function buildWaterTank(T, seed) {
    const g = new T.Group();
    const standMat = lambert(T, 0x7c828a);
    const tankMat = lambert(T, seed % 2 ? 0x2271b3 : 0xdde3e8);
    const rimMat = lambert(T, 0x45505c);
    addBox(T, g, 2.7, 0.24, 2.7, standMat, 0, 0.12, 0);
    for (const px of [-0.9, 0.9]) {
      for (const pz of [-0.9, 0.9]) addBox(T, g, 0.22, 2.2, 0.22, standMat, px, 1.25, pz);
    }
    addBox(T, g, 2.4, 0.22, 2.4, standMat, 0, 2.42, 0);
    addCyl(T, g, 1.02, 1.02, 2.1, 10, tankMat, 0, 3.56, 0);
    addCyl(T, g, 1.06, 1.06, 0.18, 10, rimMat, 0, 4.66, 0);
    addCyl(T, g, 0.34, 0.38, 0.25, 8, rimMat, 0, 4.84, 0);
    return g;
  }

  function buildLampInternal(T, style) {
    const g = new T.Group();
    const s = String(style || 'coastalSodium');
    const isNeon = s === 'neonMast';
    const isArch = s === 'boulevardArch' || s === 'archLamp';
    const isPlaza = s === 'plazaTwin';

    const poleMat = standard(T, isPlaza ? 0x2f3b36 : 0x4b5563, 0.45, 0.55);
    const plinthMat = lambert(T, 0x9aa0a6);
    const bulbMat = basic(T, isNeon ? 0xff6b8b : isArch ? 0xfff1c9 : isPlaza ? 0xffe49e : 0xffb347);

    const height = isArch ? 8.2 : isPlaza ? 7.0 : 6.8;
    addBox(T, g, 0.62, 0.34, 0.62, plinthMat, 0, 0.17, 0);
    addCyl(T, g, 0.08, 0.16, height, 8, poleMat, 0, height * 0.5 + 0.16, 0);

    if (isArch) {
      addBox(T, g, 2.9, 0.16, 0.16, poleMat, 1.3, height, 0, 0, 0, -0.18);
      markNight(addBox(T, g, 0.72, 0.12, 0.36, bulbMat, 2.5, height - 0.26, 0));
    } else if (isPlaza) {
      addBox(T, g, 2.2, 0.14, 0.14, poleMat, 0, height - 0.05, 0);
      markNight(addSphere(T, g, 0.28, 8, 6, bulbMat, -1.05, height + 0.24, 0));
      markNight(addSphere(T, g, 0.28, 8, 6, bulbMat, 1.05, height + 0.24, 0));
    } else {
      addBox(T, g, 2.8, 0.14, 0.14, poleMat, 0, height - 0.05, 0);
      markNight(addBox(T, g, 0.55, 0.12, 0.28, bulbMat, -1.25, height - 0.17, 0));
      markNight(addBox(T, g, 0.55, 0.12, 0.28, bulbMat, 1.25, height - 0.17, 0));
    }
    return g;
  }

  function buildProp(threeArg, kind, ctx) {
    const T = resolveTHREE(threeArg, ctx);
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;
    const side = (ctx && typeof ctx.side === 'number') ? ctx.side : 0;
    switch (kind) {
      case 'palm': return buildPalm(T, seed, side);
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
      case 'overheadBanner': return buildOverheadBanner(T, seed, side);
      case 'palmCluster': return buildPalmCluster(T, seed, side);
      case 'utilityPole': return buildUtilityPole(T, seed);
      case 'waterTank': return buildWaterTank(T, seed);
      case 'archLamp': return buildLampInternal(T, 'boulevardArch');
      default: return buildPalm(T, seed, side);
    }
  }

  function buildLamp(threeArg, style, ctx) {
    return buildLampInternal(resolveTHREE(threeArg, ctx), style);
  }

  // --------------------------------------------------------------------------
  // Hero Landmarks
  // --------------------------------------------------------------------------
  function buildMazar(T) {
    const g = new T.Group();
    const marbleMat = standard(T, 0xf7f5ef, 0.32, 0.06);
    const recessMat = lambert(T, 0x3b4856);
    const lawnMat = lambert(T, 0x2c6e3b);
    const poolMat = standard(T, 0x2a8fb0, 0.18, 0.2);
    const goldMat = standard(T, 0xe6b94c, 0.25, 0.78);
    const glowMat = basic(T, 0xffe49e);

    addBox(T, g, 28, 0.55, 28, lawnMat, 0, 0.275, 0);
    addBox(T, g, 4.6, 0.2, 9.4, marbleMat, 0, 0.58, 10.1);
    addBox(T, g, 3.8, 0.12, 8.6, poolMat, 0, 0.66, 10.1);

    addBox(T, g, 19, 1.4, 19, marbleMat, 0, 1.25, -1.0);
    addBox(T, g, 15.5, 1.4, 15.5, marbleMat, 0, 2.65, -1.0);
    addBox(T, g, 11.4, 9.0, 11.4, marbleMat, 0, 7.85, -1.0);
    for (const r of [[0, 6.25, 4.75, 3.6, 5.8, 0.4], [0, 6.25, -6.75, 3.6, 5.8, 0.4], [5.75, 6.25, -1.0, 0.4, 5.8, 3.6], [-5.75, 6.25, -1.0, 0.4, 5.8, 3.6]]) {
      addBox(T, g, r[3], r[4], r[5], recessMat, r[0], r[1], r[2]);
    }
    const domeGeo = cachedGeo(T, 'mazarDome', function () {
      return new T.SphereGeometry(5.1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
    });
    const dome = new T.Mesh(domeGeo, marbleMat);
    dome.position.set(0, 12.15, -1.0);
    g.add(dome);
    addCyl(T, g, 0.08, 0.24, 2.6, 8, goldMat, 0, 18.25, -1.0);
    addSphere(T, g, 0.32, 8, 6, goldMat, 0, 19.35, -1.0);
    // Warm architectural uplights on terrace corners
    for (const ux of [-8.8, 8.8]) {
      for (const uz of [-9.8, 7.8]) markNight(addSphere(T, g, 0.26, 6, 5, glowMat, ux, 2.1, uz));
    }
    return g;
  }

  function buildFrere(T) {
    const g = new T.Group();
    const sandTex = getSandstoneTex(T, '#d8b47c', '#b68f56');
    const stoneMat = cachedMat(T, 'frereStone', function () {
      return new T.MeshLambertMaterial({ color: sandTex ? 0xffffff : 0xd8b47c, map: sandTex || null });
    });
    const trimMat = lambert(T, 0xf1e1c4);
    const roofMat = lambert(T, 0x9c4a35);
    const winMat = lambert(T, 0x26384c);
    const lawnMat = lambert(T, 0x3b7a45);

    addBox(T, g, 24, 0.45, 16, lawnMat, 0, 0.225, 0);
    addBox(T, g, 18, 0.55, 10.6, trimMat, 0, 0.65, 0);
    addBox(T, g, 17, 6.4, 9.6, stoneMat, 0, 4.1, 0);
    for (let x = -6; x <= 6; x += 3) {
      markNight(addBox(T, g, 1.4, 3.0, 0.28, winMat, x, 3.9, 4.84));
      markNight(addBox(T, g, 1.4, 3.0, 0.28, winMat, x, 3.9, -4.84));
    }
    addBox(T, g, 17.8, 0.5, 5.9, roofMat, 0, 8.1, -2.1, 0.48);
    addBox(T, g, 17.8, 0.5, 5.9, roofMat, 0, 8.1, 2.1, -0.48);
    addBox(T, g, 3.4, 6.2, 3.4, stoneMat, 0, 10.3, 0);
    addBox(T, g, 3.8, 0.45, 3.8, trimMat, 0, 13.4, 0);
    const spireGeo = cachedGeo(T, 'frereSpire', function () { return new T.ConeGeometry(2.1, 5.8, 4); });
    const spire = new T.Mesh(spireGeo, roofMat);
    spire.position.set(0, 16.5, 0);
    spire.rotation.y = Math.PI * 0.25;
    g.add(spire);
    return g;
  }

  function buildTeenTalwar(T) {
    const g = new T.Group();
    const marbleMat = standard(T, 0xf5f3ee, 0.28, 0.08);
    const baseMat = lambert(T, 0x3a6b40);
    const trimMat = standard(T, 0xd9b355, 0.35, 0.6);

    addCyl(T, g, 6.8, 7.4, 0.7, 16, baseMat, 0, 0.35, 0);
    addCyl(T, g, 4.5, 5.0, 0.85, 14, marbleMat, 0, 1.05, 0);
    addCyl(T, g, 4.65, 4.65, 0.18, 14, trimMat, 0, 1.48, 0);

    const tipGeo = cachedGeo(T, 'ttTip', function () { return new T.ConeGeometry(0.62, 2.6, 4); });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const pivot = new T.Group();
      pivot.rotation.y = a;
      addBox(T, pivot, 1.15, 11.2, 0.42, marbleMat, 2.05, 7.0, 0, 0, 0, 0.14);
      const tip = new T.Mesh(tipGeo, marbleMat);
      tip.position.set(1.25, 13.5, 0);
      tip.rotation.z = 0.14;
      tip.scale.set(1.0, 1.0, 0.4);
      pivot.add(tip);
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
  // Continuous Midground Backdrops (Arabian Sea + grounded Karachi city blocks)
  // --------------------------------------------------------------------------
  function buildSailboat(T, seed, waterY) {
    const bg = new T.Group();
    const hullMat = lambert(T, pick([0x5d3d28, 0x3b4e63, 0x7c3e2c], seed));
    const cabinMat = lambert(T, 0xe8dfd0);
    const mastMat = lambert(T, 0x4b331e);
    const sailMat = lambert(T, 0xf6efe2, { side: T.DoubleSide });
    // Boat hull resting cleanly on waterline (keel submerged -0.35m below surface)
    const hull = addBox(T, bg, 1.85, 0.78, 5.2, hullMat, 0, 0.14, 0);
    addBox(T, bg, 1.5, 0.35, 1.4, cabinMat, 0, 0.68, -0.7);
    addCyl(T, bg, 0.06, 0.09, 5.4, 6, mastMat, 0, 2.95, 0.25);
    const sailGeo = cachedGeo(T, 'dhowSail', function () { return new T.ConeGeometry(2.0, 4.6, 3); });
    const sail = new T.Mesh(sailGeo, sailMat);
    sail.position.set(0.18, 3.2, 0.55);
    sail.scale.set(0.28, 1.0, 1.05);
    bg.add(sail);
    // Gentle animated ocean bobbing (attached to hull Mesh; Group.onBeforeRender is ignored by Three.js)
    const phase = hash(seed) * Math.PI * 2;
    markAnim(bg);
    bg.traverse(function (ch) { if (ch.isMesh) markAnim(ch); });
    bg.position.y = waterY;
    hull.onBeforeRender = function () {
      const t = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) * 0.001;
      bg.position.y = waterY + Math.sin(t * 1.45 + phase) * 0.12;
      bg.rotation.z = Math.sin(t * 1.1 + phase) * 0.05;
      bg.rotation.x = Math.cos(t * 0.9 + phase) * 0.025;
    };
    return bg;
  }

  function buildBackdrop(threeArg, zone, ctx) {
    const T = resolveTHREE(threeArg, ctx);
    const g = new T.Group();
    const zid = (zone && zone.id) || 'clifton';
    const side = (ctx && typeof ctx.side === 'number') ? ctx.side : 1;
    const faceDir = side > 0 ? -1 : 1;
    const seed = (ctx && typeof ctx.seed === 'number') ? ctx.seed : 0;

    // Right side on coastal zones: wide golden sandy Clifton beach, umbrellas, camels & Arabian Sea!
    if (side > 0 && (zid === 'clifton' || zid === 'dodarya')) {
      const sandTex = cachedTex(T, 'cliftonSandTex', function () {
        return makeCanvasTex(T, 256, 256, function (c, w, h) {
          c.fillStyle = '#c8aa7a';
          c.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 6) {
            c.fillStyle = (y % 12 === 0) ? 'rgba(155,120,72,0.16)' : 'rgba(235,212,168,0.14)';
            c.fillRect(0, y, w, 3);
          }
          for (let i = 0; i < 420; i++) {
            const x = ((i * 73) % w), y = ((i * 137) % h);
            c.fillStyle = (i % 2) ? 'rgba(125,95,55,0.22)' : 'rgba(246,228,192,0.22)';
            c.fillRect(x, y, 2, 2);
          }
        }, true);
      });
      const sandMat = cachedMat(T, 'cliftonSandMat', function () {
        return new T.MeshLambertMaterial({ color: sandTex ? 0xffffff : 0xc8aa7a, map: sandTex || null });
      });
      const wetSandMat = lambert(T, 0x8f7550);
      const wallTex = getSandstoneTex(T, '#d8cab2', '#b3a086');
      const wallMat = cachedMat(T, 'bdSeaWall', function () {
        return new T.MeshLambertMaterial({ color: wallTex ? 0xffffff : 0xd8cab2, map: wallTex || null });
      });
      const deckMat = lambert(T, 0xcfbda2);
      const railMat = standard(T, 0x38424d, 0.45, 0.65);
      const bulbMat = basic(T, 0xffd07a);
      const waterY = -0.34;

      // Grounded sandstone promenade embankment + low wall + railing
      addBox(T, g, 3.8, 0.55, 22.4, deckMat, -5.6, 0.0, 0);
      addBox(T, g, 0.64, 0.92, 22.4, wallMat, -3.9, 0.42, 0);
      addBox(T, g, 0.78, 0.12, 22.5, lambert(T, 0xc89a70), -3.9, 0.90, 0);
      for (const pz of [-9, -3, 3, 9]) {
        addBox(T, g, 0.78, 1.15, 0.56, wallMat, -3.9, 0.55, pz);
        markNight(addSphere(T, g, 0.14, 6, 5, bulbMat, -3.9, 1.24, pz));
      }
      addBox(T, g, 0.07, 0.07, 22.0, railMat, -3.9, 1.12, 0);

      // WIDE golden sandy Clifton beach (18m dry sand + 6m damp shoreline) clearly visible from the road!
      addBox(T, g, 18.0, 0.42, 22.6, sandMat, 5.1, -0.02, 0, 0, 0, -0.022);
      addBox(T, g, 6.2, 0.28, 22.6, wetSandMat, 16.8, -0.26, 0, 0, 0, -0.032);

      // Occasional colorful beach umbrella & seating on the real sand
      if (zid === 'clifton' && seed % 3 === 1) {
        const umbCol = pick([0xc84b36, 0x266c8a, 0xd4a23d, 0x3b7252], seed);
        const ux = 5.5 + (hash(seed + 9) * 6.5);
        const uz = (hash(seed + 4) - 0.5) * 10;
        addCyl(T, g, 0.05, 0.06, 2.3, 6, lambert(T, 0x5c4632), ux, 1.0, uz);
        const cap = new T.Mesh(new T.ConeGeometry(1.75, 0.65, 10), lambert(T, umbCol));
        cap.position.set(ux, 2.25, uz);
        g.add(cap);
      }

      // Animated Arabian Sea plane pushed out past the sandy beach
      const seaMat = getArabianSeaMaterial(T);
      const seaGeo = getSeaPlaneGeo(T, 95, 23.0);
      const seaMesh = new T.Mesh(seaGeo, seaMat);
      seaMesh.position.set(64.0, waterY, 0);
      markAnim(seaMesh);
      bindWaterTick(seaMesh, seaMat);
      g.add(seaMesh);

      // Soft translucent shore foam hugging the wet sand tide line
      const foamMat = cachedMat(T, 'seaFoamEdge', function () {
        return new T.MeshBasicMaterial({ color: 0xf2ebe0, transparent: true, opacity: 0.42 });
      });
      addBox(T, g, 1.25, 0.06, 22.4, foamMat, 19.2, waterY + 0.04, 0);

      // Do Darya timber deck restaurant standing on pilings out over the sand & surf
      if (zid === 'dodarya') {
        const dz = (seed % 2 ? -2.0 : 2.0);
        const timberMat = lambert(T, 0x67452a);
        const stuccoMat = lambert(T, 0xe8d9c0);
        const awningMat = lambert(T, seed % 2 ? 0xb54b38 : 0x265e78);
        for (const px of [12.0, 16.5, 21.0]) {
          for (const pz of [-4.6, 0, 4.6]) {
            addCyl(T, g, 0.2, 0.24, 2.6, 6, timberMat, px, -0.05, dz + pz);
          }
        }
        addBox(T, g, 11.2, 0.36, 11.4, timberMat, 16.5, 1.15, dz);
        addBox(T, g, 0.16, 0.95, 11.4, timberMat, 22.0, 1.72, dz);
        addBox(T, g, 6.8, 3.0, 9.2, stuccoMat, 16.8, 2.8, dz);
        addBox(T, g, 7.8, 0.24, 10.2, awningMat, 17.0, 4.35, dz, 0, 0, -0.05);
        markNight(addBox(T, g, 0.24, 1.5, 6.4, basic(T, 0xffc86b), 13.3, 2.55, dz));
        for (let z = -4.2; z <= 4.21; z += 2.1) {
          markNight(addSphere(T, g, 0.19, 6, 5, bulbMat, 12.9, 3.95, dz + z));
        }
      } else if (seed % 2 === 0) {
        const boat = buildSailboat(T, seed, waterY);
        boat.position.x = 34 + (hash(seed + 5) * 22);
        boat.position.z = (hash(seed) - 0.5) * 10;
        boat.rotation.y = (hash(seed + 2) - 0.5) * 0.9;
        g.add(boat);
      }

      // Far sunset headland silhouette behind the sea
      const ridgeMat = lambert(T, 0x324156);
      const ridgeGeo = cachedGeo(T, 'khRidge', function () { return new T.DodecahedronGeometry(1, 0); });
      const ridge = new T.Mesh(ridgeGeo, ridgeMat);
      ridge.scale.set(16, 2.8 + hash(seed + 1) * 4.5, 22);
      ridge.position.set(92, -1.2, 0);
      g.add(ridge);
      return g;
    }

    // Mazar-e-Quaid & Frere Hall ceremonial sandstone colonnade (faces inward!)
    if (zid === 'mazar_plaza') {
      const stoneMat = lambert(T, 0xe6dac4);
      const trimMat = lambert(T, 0xd0b07a);
      const hedgeMat = lambert(T, 0x2d6639);
      const glowMat = basic(T, 0xffe49e);

      addBox(T, g, 3.4, 1.35, 22.0, hedgeMat, faceDir * 2.2, 0.675, 0);
      addBox(T, g, 5.6, 0.6, 22.0, trimMat, -faceDir * 2.2, 0.3, 0);
      addBox(T, g, 5.4, 9.6, 21.0, stoneMat, -faceDir * 2.2, 5.1, 0);
      addBox(T, g, 6.2, 0.85, 21.6, trimMat, -faceDir * 2.2, 10.1, 0);
      for (let z = -7; z <= 7; z += 7) {
        markNight(addBox(T, g, 0.3, 4.0, 2.8, glowMat, -faceDir * 2.2 + faceDir * 2.75, 3.8, z));
      }
      return g;
    }

    // Dense mid-rise Karachi city block (ALWAYS facing inward toward the road!)
    const isShahrah = zid === 'shahrah';
    const isBoat = zid === 'boatbasin';
    const blockCount = 3;
    const zSpan = 21.0;
    const segZ = zSpan / blockCount;
    const plinthMat = lambert(T, 0x7f828a);
    const roofMat = lambert(T, 0x464f5e);
    const tankMat = lambert(T, 0x1e6da8);
    const acMat = lambert(T, 0xd4d8dc);

    for (let i = 0; i < blockCount; i++) {
      const s = seed * 7 + i * 13 + (side < 0 ? 101 : 0);
      const floors = isShahrah ? 4 + Math.floor(hash(s) * 3) : isBoat ? 2 + Math.floor(hash(s) * 2) : 3 + Math.floor(hash(s) * 2);
      const h = 3.8 + floors * 3.2;
      const w = 6.6 + hash(s + 3) * 2.6;
      const cz = -zSpan * 0.5 + segZ * (i + 0.5);
      const baseHex = isShahrah
        ? pick(['#95a2b2', '#b8c0ca', '#748396', '#c6bda9'], s)
        : isBoat
          ? pick(['#32283d', '#ccb89a', '#bda488', '#3c495e'], s)
          : pick(['#e2d5bf', '#d8c7ad', '#cdd6da', '#e5cbb8'], s);
      const litHex = isBoat ? '#ff8aa6' : '#ffd280';

      const tex = makeWindowFacadeTex(T, baseHex, litHex, 4, floors);
      const wallMat = cachedMat(T, 'bdW|' + baseHex + '|' + litHex + '|' + floors, function () {
        return new T.MeshLambertMaterial({ color: tex ? 0xffffff : baseHex, map: tex || null });
      });

      // Grounded plinth + commercial 3.8m ground floor with inward awning
      addBox(T, g, w + 0.4, 0.45, segZ - 0.35, plinthMat, 0, 0.225, cz);
      const bldg = addBox(T, g, w, h, segZ - 0.55, wallMat, 0, h * 0.5 + 0.25, cz);
      if (tex) markNight(bldg);
      addBox(T, g, w + 0.45, 0.65, segZ - 0.35, roofMat, 0, h + 0.55, cz);

      const frontX = faceDir * (w * 0.5);
      // Shopfront awning facing road
      const awnMat = lambert(T, pick([0xc8463e, 0x1c6f88, 0xd88c2c, 0x266c4a], s));
      addBox(T, g, 1.2, 0.16, segZ - 1.2, awnMat, frontX + faceDir * 0.55, 3.35, cz);
      // AC unit accent + recessed balcony ledge
      if (floors >= 2) {
        addBox(T, g, 0.45, 0.2, segZ - 1.0, plinthMat, frontX + faceDir * 0.22, 7.0, cz);
        addBox(T, g, 0.38, 0.46, 0.68, acMat, frontX + faceDir * 0.22, 7.38, cz + 1.4);
      }

      if (isBoat) {
        const neonMat = basic(T, pick([0xff477e, 0x00f5d4, 0xffd166], s));
        markNight(addBox(T, g, 0.28, 0.48, segZ - 1.3, neonMat, frontX + faceDir * 0.16, 4.1, cz));
      } else if (i === 1) {
        // Karachi blue rooftop water tank
        addCyl(T, g, 0.85, 0.85, 1.5, 8, tankMat, 0, h + 1.55, cz);
      }
      if (isShahrah && i === 1) {
        markNight(addSphere(T, g, 0.28, 6, 5, basic(T, 0xff5252), 0, h + 1.3, cz));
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
