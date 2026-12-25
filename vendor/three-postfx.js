/* ============================================================================
 * NFS II — PAKISTAN : vendor/three-postfx.js
 * Lightweight multi-pass WebGL post-processing composer (Three.js 0.149.0):
 *   Pass 1: Render scene into sceneRT
 *   Pass 2: Bright-pass extract + separable H/V 9-tap Gaussian bloom
 *   Pass 3: Composite with HDR bloom, speed-scaled radial motion blur,
 *           subtle nitro chromatic aberration, filmic tone-map & vignette.
 * Auto-bypasses cleanly to renderer.render() on low tier or WebGL failures.
 * ============================================================================ */
(function () {
  'use strict';

  function create(renderer) {
    const THREE = window.THREE;
    if (!renderer || !THREE || !THREE.WebGLRenderTarget || !THREE.ShaderMaterial) {
      return {
        resize: function () {},
        render: function (r, scene, camera) { r.render(scene, camera); },
        dispose: function () {}
      };
    }

    let ok = true;
    let sceneRT = null;
    let bloomRT1 = null;
    let bloomRT2 = null;
    let w = 0, h = 0;

    const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const vtx = [
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  gl_Position = vec4(position.xy, 0.0, 1.0);',
      '}'
    ].join('\n');

    const brightMat = new THREE.ShaderMaterial({
      uniforms: {
        tInput: { value: null },
        uThreshold: { value: 0.78 }
      },
      vertexShader: vtx,
      fragmentShader: [
        'precision mediump float;',
        'varying vec2 vUv;',
        'uniform sampler2D tInput;',
        'uniform float uThreshold;',
        'void main() {',
        '  vec3 c = texture2D(tInput, vUv).rgb;',
        '  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));',
        '  float knee = smoothstep(uThreshold, uThreshold + 0.25, luma);',
        '  gl_FragColor = vec4(c * knee, 1.0);',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false
    });

    const blurMat = new THREE.ShaderMaterial({
      uniforms: {
        tInput: { value: null },
        uDir: { value: new THREE.Vector2(1 / 256, 0) }
      },
      vertexShader: vtx,
      fragmentShader: [
        'precision mediump float;',
        'varying vec2 vUv;',
        'uniform sampler2D tInput;',
        'uniform vec2 uDir;',
        'void main() {',
        '  vec3 sum = texture2D(tInput, vUv).rgb * 0.227027;',
        '  sum += texture2D(tInput, vUv + uDir * 1.3846).rgb * 0.316216;',
        '  sum += texture2D(tInput, vUv - uDir * 1.3846).rgb * 0.316216;',
        '  sum += texture2D(tInput, vUv + uDir * 3.2308).rgb * 0.070270;',
        '  sum += texture2D(tInput, vUv - uDir * 3.2308).rgb * 0.070270;',
        '  gl_FragColor = vec4(sum, 1.0);',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false
    });

    const compMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tBloom: { value: null },
        uBloomStrength: { value: 0.42 },
        uMotionBlur: { value: 0.0 },
        uChroma: { value: 0.0 },
        uNight: { value: 0.0 }
      },
      vertexShader: vtx,
      fragmentShader: [
        'precision mediump float;',
        'varying vec2 vUv;',
        'uniform sampler2D tScene;',
        'uniform sampler2D tBloom;',
        'uniform float uBloomStrength;',
        'uniform float uMotionBlur;',
        'uniform float uChroma;',
        'uniform float uNight;',
        'vec3 acesApprox(vec3 x) {',
        '  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);',
        '}',
        'void main() {',
        '  vec2 center = vUv - 0.5;',
        '  float dist = length(center);',
        '  vec2 dir = center * (dist + 0.001);',
        '',
        '  vec3 col;',
        '  if (uMotionBlur > 0.002) {',
        '    vec2 stepV = dir * uMotionBlur * 0.032;',
        '    col = texture2D(tScene, vUv).rgb * 0.40;',
        '    col += texture2D(tScene, vUv - stepV * 0.5).rgb * 0.25;',
        '    col += texture2D(tScene, vUv - stepV * 1.0).rgb * 0.20;',
        '    col += texture2D(tScene, vUv - stepV * 1.6).rgb * 0.15;',
        '  } else {',
        '    col = texture2D(tScene, vUv).rgb;',
        '  }',
        '',
        '  if (uChroma > 0.0005) {',
        '    vec2 ca = dir * uChroma * 0.009;',
        '    col.r = mix(col.r, texture2D(tScene, vUv + ca).r, 0.72);',
        '    col.b = mix(col.b, texture2D(tScene, vUv - ca).b, 0.72);',
        '  }',
        '',
        '  vec3 bloom = texture2D(tBloom, vUv).rgb;',
        '  col += bloom * uBloomStrength;',
        '',
        '  // Slight warm-1997 contrast & saturation grading',
        '  col = acesApprox(col * 1.06);',
        '  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));',
        '  col = mix(vec3(luma), col, mix(1.12, 1.04, uNight));',
        '',
        '  // Soft arcade vignette',
        '  float vig = smoothstep(0.95, 0.36, dist * 1.12);',
        '  col *= mix(0.80, 1.0, vig);',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false
    });

    const quadScene = new THREE.Scene();
    const quadMesh = new THREE.Mesh(quadGeo, compMat);
    quadScene.add(quadMesh);

    function allocRT(width, height) {
      return new THREE.WebGLRenderTarget(width, height, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      });
    }

    function disposeRTs() {
      if (sceneRT) { sceneRT.dispose(); sceneRT = null; }
      if (bloomRT1) { bloomRT1.dispose(); bloomRT1 = null; }
      if (bloomRT2) { bloomRT2.dispose(); bloomRT2 = null; }
    }

    function resize(width, height, dpr) {
      if (!ok) return;
      const rw = Math.max(2, Math.floor(width * (dpr || 1)));
      const rh = Math.max(2, Math.floor(height * (dpr || 1)));
      if (rw === w && rh === h && sceneRT) return;
      w = rw; h = rh;
      try {
        disposeRTs();
        sceneRT = allocRT(w, h);
        const bw = Math.max(2, Math.floor(w * 0.25));
        const bh = Math.max(2, Math.floor(h * 0.25));
        bloomRT1 = allocRT(bw, bh);
        bloomRT2 = allocRT(bw, bh);
      } catch (e) {
        ok = false;
        disposeRTs();
      }
    }

    function render(r, scene, camera, opts) {
      opts = opts || {};
      if (!ok || opts.tier === 'low' || !sceneRT || !bloomRT1 || !bloomRT2) {
        r.render(scene, camera);
        return;
      }
      try {
        const speed = Number(opts.speed) || 0;
        const nitro = !!opts.nitro;
        const night = Math.max(0, Math.min(1, Number(opts.nightFactor) || 0));

        // Pass 1: main scene -> sceneRT
        r.setRenderTarget(sceneRT);
        r.clear();
        r.render(scene, camera);

        // Pass 2a: bright extract -> bloomRT1
        brightMat.uniforms.tInput.value = sceneRT.texture;
        brightMat.uniforms.uThreshold.value = 0.80 - night * 0.16;
        quadMesh.material = brightMat;
        r.setRenderTarget(bloomRT1);
        r.clear();
        r.render(quadScene, quadCamera);

        // Pass 2b: separable horizontal blur -> bloomRT2
        blurMat.uniforms.tInput.value = bloomRT1.texture;
        blurMat.uniforms.uDir.value.set(1.0 / bloomRT1.width, 0.0);
        quadMesh.material = blurMat;
        r.setRenderTarget(bloomRT2);
        r.clear();
        r.render(quadScene, quadCamera);

        // Pass 2c: separable vertical blur -> bloomRT1
        blurMat.uniforms.tInput.value = bloomRT2.texture;
        blurMat.uniforms.uDir.value.set(0.0, 1.0 / bloomRT1.height);
        quadMesh.material = blurMat;
        r.setRenderTarget(bloomRT1);
        r.clear();
        r.render(quadScene, quadCamera);

        // Pass 3: composite -> screen (speed effects scaled to car's own top speed!)
        const topSpd = Math.max(95, Number(opts.topSpeed) || 180);
        const spdFrac = speed / topSpd;
        compMat.uniforms.tScene.value = sceneRT.texture;
        compMat.uniforms.tBloom.value = bloomRT1.texture;
        compMat.uniforms.uBloomStrength.value = 0.34 + night * 0.28 + (nitro ? 0.18 : 0.0);
        const blurAmt = Math.max(0, Math.min(1, (spdFrac - 0.66) / 0.42)) + (nitro ? 0.36 : 0.0);
        compMat.uniforms.uMotionBlur.value = Math.min(1.0, blurAmt);
        compMat.uniforms.uChroma.value = nitro ? 0.78 : Math.max(0, (spdFrac - 0.88) / 0.30) * 0.32;
        compMat.uniforms.uNight.value = night;
        quadMesh.material = compMat;
        r.setRenderTarget(null);
        r.render(quadScene, quadCamera);
      } catch (e) {
        ok = false;
        r.setRenderTarget(null);
        r.render(scene, camera);
      }
    }

    function dispose() {
      disposeRTs();
      quadGeo.dispose();
      brightMat.dispose();
      blurMat.dispose();
      compMat.dispose();
    }

    return { resize, render, dispose };
  }

  window.NFSThreePostFX = { create };
})();
