/*!
 * nfs-audio-ext.js  --  window.NFSAudioExt
 * NFS2PK audio extension: procedural per-city ambience, speed wind/road noise,
 * pass-by doppler, richer engine layer, tyre/gravel/curb/crash layers, chiptune
 * city themes, volume buses, compressor+limiter, mobile-safe voice budget.
 * 100% WebAudio synthesis, no assets. Every public method is wrapped: never throws.
 *
 * ---------------------------------------------------------------------------
 * HOOKS in NFS2PK.html that this module extends (read, NOT edited):
 *  - window.NFSAudio (≈L7842-7919): init, setSettings({music,sfx,volume 0..1|0..100}),
 *    startEngine/stopEngine/updateEngine({rpm,speed(=player.speed/1.2),throttle,gear,load}),
 *    skid(amount), crash(intensity), horn, click, beep, countdownTick, go, finishFanfare,
 *    positionUp, playRadio(stageId: karachi|lahore|islamabad|peshawar|quetta|murree),
 *    stopRadio, suspend, resume, getTrackerState() -> {active,track,bpm,step,channels[4]}.
 *    That module owns a PRIVATE AudioContext + 4-ch tracker; we run our OWN context
 *    (additive layer) so nothing existing is altered. Use NFSAudioExt.playTheme() in
 *    place of / alongside playRadio, and getTrackerState() has the same shape.
 *  - Call sites (≈L19441-19453 init/settings, L19692-19693 race start playRadio+startEngine,
 *    L19780-19785 per-frame updateEngine+skid, L19998 crash, L20013 finish, L20769 resume).
 *    Mirror each: init (on first user gesture) / setSettings / startEngine / update / crash /
 *    stopEngine / resume.
 *  - window.NFSThreeRace.getCurrentZone() -> {id,name,subtitle,accent}|null (≈L19252).
 *    We poll it (~2 Hz) and switch ambience if id/name/subtitle contains a city name.
 *    Otherwise call NFSAudioExt.setCity(stage.radio || stage.id) explicitly.
 *
 * PUBLIC API (all safe, return undefined / values, never throw):
 *   init(opts?{lowTier:boolean})            create ctx + buses (auto-called by start())
 *   start(stageId) / stop()                 high-level race lifecycle (ambience + engine + theme if base radio inactive)
 *   setZone(zoneId)                         zone change hook (crossfades city ambience if zone matches city)
 *   setCity(id) / getCity()                 'karachi'|'lahore'|'islamabad'|'peshawar'|'quetta'|'murree'
 *   startAmbience() / stopAmbience()        (setCity starts it automatically when ambOn)
 *   startEngine() / stopEngine()            engine layer (richer, additive to NFSAudio's)
 *   update({rpm,speed,throttle,gear,load,skid,surface,weather,wet,rain,nitro,boost,dt})
 *        speed in km/h (200 ~ full), rpm raw (>1.5) or normalised 0..1,
 *        surface 'road'|'dirt'|'gravel'|'curb'|'grass'|'wet', skid 0..1, wet/rain 0..1, nitro bool
 *   event(name, intensity0..1)              'crash'|'nearMiss'|'nitro'|'horn'|'gust'|'rockfall'|'checkpoint'|'lap'
 *   trafficUpdate([{id,dx,dz,rel}])         auto pass-by detect (dz sign flip, |dx| lateral)
 *   passBy({side:-1..1,speed:0..1,kind:'car'|'truck'|'bike'})
 *   shiftBlip(up) / backfire(i) / crash(i) / skidChirp(i)
 *   playTheme(cityId) / stopTheme() / getTrackerState()
 *   setBus(bus,v) / setVolume(bus,v)        bus: master|sfx|music|ambient ; v 0..1 or 0..100
 *   setVolumes({master,sfx,music,ambient}) / getVolumes() / setSettings({volume,music,sfx,ambient})
 *   setQuality('low'|'med'|'high') / setLowTier(bool) / isLowTier() / setRain(0..1)
 *   suspend() / resume()                    (auto on document visibilitychange)
 *   dispose()  getStats() -> {voices,maxVoices,state,city,zone,lowTier,quality}
 */
(function (global) {
  'use strict';

  var AC = global.AudioContext || global.webkitAudioContext;
  var CITIES = ['karachi', 'lahore', 'islamabad', 'peshawar', 'quetta', 'murree'];

  var ctx = null, ready = false, disposed = false, lowTier = false, quality = 'high', maxVoices = 24;
  var master, comp, limiter, buses = {}, vols = { master: 0.9, sfx: 1, music: 0.7, ambient: 0.8 };
  var enabled = { music: true, sfx: true };
  var voices = 0, noiseBuf = null, pinkBuf = null;
  var city = null, currentZone = null, layers = {}, ambTimer = null, zoneTimer = null, ambOn = false;
  var eng = null, road = null, rain = 0, lastGear = 0, lastThr = 0, lastRpm = 0, lastBackfire = 0;
  var traffic = {}, theme = null, hooksBound = false, cleanupTimers = [];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { v = +v; return isFinite(v) ? v : d; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function safe(fn, dflt) {
    return function () {
      try { return fn.apply(null, arguments); } catch (e) { return dflt; }
    };
  }
  function now() { return ctx ? ctx.currentTime : 0; }
  function running() { return ready && ctx && ctx.state !== 'closed' && ctx.state !== 'suspended'; }
  function disc(n) { try { n && n.disconnect && n.disconnect(); } catch (e) { /* ignore */ } }
  function setT(param, v, tc) {
    if (!param) return;
    try { param.setTargetAtTime(v, now(), tc || 0.08); } catch (e) { try { param.value = v; } catch (e2) { /* */ } }
  }

  /* ------------------------------------------------------------ graph basics */
  function mkGain(v) { var g = ctx.createGain(); g.gain.value = v === undefined ? 1 : v; return g; }
  function mkFilter(type, f, q) {
    var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b;
  }
  function mkPan(p) {
    if (!ctx.createStereoPanner) return null;
    var n = ctx.createStereoPanner(); n.pan.value = clamp(p || 0, -1, 1); return n;
  }
  function buildBuffers() {
    var sr = ctx.sampleRate, len = Math.floor(sr * 2);
    noiseBuf = ctx.createBuffer(1, len, sr);
    pinkBuf = ctx.createBuffer(1, len, sr);
    var a = noiseBuf.getChannelData(0), b = pinkBuf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      a[i] = w;
      last = (last + 0.02 * w) / 1.02; // brown-ish
      b[i] = last * 3.5;
    }
  }
  function noiseSrc(pink) {
    var s = ctx.createBufferSource();
    s.buffer = pink ? pinkBuf : noiseBuf; s.loop = true;
    try { s.playbackRate.value = rnd(0.9, 1.1); } catch (e) { /* */ }
    return s;
  }
  function startAt(src) { try { src.start(0, Math.random() * 1.5); } catch (e) { try { src.start(0); } catch (e2) { /* */ } } }

  /* a "rig" = set of nodes/sources we can fully stop & disconnect */
  function Rig() { this.nodes = []; this.srcs = []; }
  Rig.prototype.n = function (x) { this.nodes.push(x); return x; };
  Rig.prototype.s = function (x) { this.srcs.push(x); this.nodes.push(x); return x; };
  Rig.prototype.stop = function () {
    for (var i = 0; i < this.srcs.length; i++) { try { this.srcs[i].stop(0); } catch (e) { /* */ } }
    for (var j = 0; j < this.nodes.length; j++) disc(this.nodes[j]);
    this.nodes = []; this.srcs = [];
  };
  Rig.prototype.lfo = function (freq, depth, param, type) {
    var o = this.s(ctx.createOscillator()); o.type = type || 'sine'; o.frequency.value = freq;
    var g = this.n(mkGain(depth)); o.connect(g); g.connect(param); o.start(0); return o;
  };
  Rig.prototype.osc = function (type, f) { var o = this.s(ctx.createOscillator()); o.type = type; o.frequency.value = f; return o; };
  Rig.prototype.noise = function (pink) { var s = this.s(noiseSrc(pink)); startAt(s); return s; };

  /* one-shot voices with cap */
  function canVoice(cost) { return ready && voices + (cost || 1) <= maxVoices; }
  function release(list, tEnd) {
    voices += 0; // accounting done by caller
    return function () { for (var i = 0; i < list.length; i++) disc(list[i]); };
  }
  function tone(o) {
    // {f, f2, dur, type, vol, bus, pan, attack, vib:[hz,cents], lp}
    if (!running() || !canVoice(1)) return;
    var t = now() + (o.delay || 0), dur = o.dur || 0.2, att = o.attack === undefined ? 0.01 : o.attack;
    var os = ctx.createOscillator(), g = mkGain(0), list = [os, g], last = g;
    os.type = o.type || 'sine';
    os.frequency.setValueAtTime(o.f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t + dur);
    if (o.vib && !lowTier) {
      var lf = ctx.createOscillator(), lg = mkGain(o.vib[1]); lf.frequency.value = o.vib[0];
      lf.connect(lg); lg.connect(os.detune); lf.start(t); lf.stop(t + dur + 0.1); list.push(lf, lg);
    }
    os.connect(g);
    if (o.lp) { var f = mkFilter('lowpass', o.lp, 0.7); g.connect(f); last = f; list.push(f); }
    var p = o.pan ? mkPan(o.pan) : null;
    if (p) { last.connect(p); last = p; list.push(p); }
    last.connect(buses[o.bus || 'sfx'] || master);
    var v = (o.vol === undefined ? 0.2 : o.vol);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    voices++;
    os.onended = function () { voices = Math.max(0, voices - 1); for (var i = 0; i < list.length; i++) disc(list[i]); };
    os.start(t); os.stop(t + dur + 0.05);
  }
  function burst(o) {
    // {dur, vol, type, f, f2, q, bus, pan, attack, delay}
    if (!running() || !canVoice(1)) return;
    var t = now() + (o.delay || 0), dur = o.dur || 0.2, att = o.attack === undefined ? 0.005 : o.attack;
    var s = noiseSrc(o.pink), fl = mkFilter(o.type || 'bandpass', o.f || 1000, o.q || 1), g = mkGain(0);
    var list = [s, fl, g], last;
    if (o.f2) { fl.frequency.setValueAtTime(o.f || 1000, t); fl.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + dur); }
    s.connect(fl); fl.connect(g); last = g;
    var p = o.pan ? mkPan(o.pan) : null;
    if (p) { g.connect(p); last = p; list.push(p); }
    last.connect(buses[o.bus || 'sfx'] || master);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol || 0.2, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    voices++;
    s.onended = function () { voices = Math.max(0, voices - 1); for (var i = 0; i < list.length; i++) disc(list[i]); };
    try { s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); } catch (e) { s.onended(); }
  }

  /* --------------------------------------------------------------- init/graph */
  function init(opts) {
    if (ready || disposed || !AC) return ready;
    opts = opts || {};
    ctx = new AC();
    var ua = (global.navigator && navigator.userAgent) || '';
    var weak = /Android|iPhone|iPad|Mobile/i.test(ua) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2);
    lowTier = opts.lowTier !== undefined ? !!opts.lowTier : !!weak;
    quality = lowTier ? 'low' : 'high';
    maxVoices = lowTier ? 10 : 24;
    master = mkGain(vols.master);
    comp = ctx.createDynamicsCompressor();
    try {
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.005; comp.release.value = 0.2;
    } catch (e) { /* */ }
    limiter = ctx.createDynamicsCompressor();
    try {
      limiter.threshold.value = -2; limiter.knee.value = 0; limiter.ratio.value = 20;
      limiter.attack.value = 0.001; limiter.release.value = 0.08;
    } catch (e) { /* */ }
    master.connect(comp); comp.connect(limiter); limiter.connect(ctx.destination);
    ['sfx', 'music', 'ambient'].forEach(function (k) {
      buses[k] = mkGain(vols[k]); buses[k].connect(master);
    });
    buildBuffers();
    ready = true;
    bindHooks();
    resume();
    return true;
  }

  function bindHooks() {
    if (hooksBound || !global.document) return;
    hooksBound = true;
    document.addEventListener('visibilitychange', function () {
      try { if (document.hidden) suspend(); else resume(); } catch (e) { /* */ }
    });
    var kick = function () { try { if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume(); } catch (e) { /* */ } };
    ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { global.addEventListener(ev, kick, { passive: true }); });
    global.addEventListener('pagehide', function () { suspend(); });
  }
  function suspend() {
    if (!ready) return;
    try { var p = ctx.suspend(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* */ }
  }
  function resume() {
    if (!ready) return;
    try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* */ }
  }

  /* ------------------------------------------------------------ volume buses */
  function normVol(v, d) { v = num(v, d); if (v > 1) v /= 100; return clamp(v, 0, 1); }
  function applyVolumes() {
    if (!ready) return;
    setT(master.gain, vols.master, 0.05);
    setT(buses.sfx.gain, enabled.sfx ? vols.sfx : 0, 0.05);
    setT(buses.music.gain, enabled.music ? vols.music : 0, 0.1);
    setT(buses.ambient.gain, enabled.sfx ? vols.ambient : 0, 0.1);
  }
  function setVolume(bus, v) {
    if (!(bus in vols)) return;
    vols[bus] = normVol(v, vols[bus]); applyVolumes();
  }
  function setSettings(o) {
    if (!o) return;
    if (o.volume !== undefined) vols.master = normVol(o.volume, vols.master);
    if (o.master !== undefined) vols.master = normVol(o.master, vols.master);
    if (o.ambient !== undefined) vols.ambient = normVol(o.ambient, vols.ambient);
    if (typeof o.music === 'boolean') enabled.music = o.music;
    if (typeof o.sfx === 'boolean') enabled.sfx = o.sfx;
    applyVolumes();
  }

  /* ------------------------------------------------------------ AMBIENCE */
  function cityFromText(s) {
    s = String(s || '').toLowerCase();
    for (var i = 0; i < CITIES.length; i++) if (s.indexOf(CITIES[i]) >= 0) return CITIES[i];
    return null;
  }
  function norm(id) { return cityFromText(id) || (CITIES.indexOf(id) >= 0 ? id : null); }

  // ---- gull / bird / bell / etc. one-shot event makers (all use 'ambient' bus)
  function evGull() {
    var base = rnd(1500, 2100), pan = rnd(-0.8, 0.8), n = 2 + Math.floor(Math.random() * 3);
    for (var i = 0; i < n; i++) tone({ f: base * 1.1, f2: base * 0.7, dur: 0.28, type: 'triangle', vol: 0.05, bus: 'ambient', pan: pan, delay: i * 0.34, vib: [28, 60], lp: 3500, attack: 0.04 });
  }
  function evBird() {
    var base = rnd(2400, 4200), pan = rnd(-0.9, 0.9), n = 3 + Math.floor(Math.random() * 5), sp = rnd(0.07, 0.13);
    for (var i = 0; i < n; i++) tone({ f: base, f2: base * rnd(1.15, 1.5), dur: 0.07, type: 'sine', vol: 0.035, bus: 'ambient', pan: pan, delay: i * sp });
  }
  function evAzaan() {
    // distant sung call, Hijaz-inspired melodic line, formant-ish low-passed
    var root = 220, ratios = [1, 1.0595, 1.26, 1.335, 1.498, 1.335, 1.26, 1.0595, 1, 1.26, 1.498, 1.68, 1.498, 1.335, 1.26, 1];
    var durs = [1.1, 0.4, 0.9, 0.5, 1.4, 0.5, 0.6, 0.5, 1.2, 0.7, 1.0, 1.1, 0.5, 0.5, 0.7, 1.6];
    var t = 0, pan = rnd(-0.5, 0.5), lim = lowTier ? 8 : 16;
    for (var i = 0; i < lim; i++) {
      tone({ f: root * ratios[i] * 0.99, f2: root * ratios[i], dur: durs[i] + 0.15, type: 'sawtooth', vol: 0.022, bus: 'ambient', pan: pan, delay: t, vib: [5.5, 28], lp: 1300, attack: 0.12 });
      t += durs[i];
    }
  }
  function evBells(n, f0) {
    var pan = rnd(-0.7, 0.7);
    for (var i = 0; i < n; i++) {
      var f = f0 * rnd(0.97, 1.03), d = i * rnd(0.12, 0.2);
      tone({ f: f, dur: 0.5, type: 'sine', vol: 0.03, bus: 'ambient', pan: pan, delay: d, attack: 0.002 });
      tone({ f: f * 2.76, dur: 0.25, type: 'sine', vol: 0.012, bus: 'ambient', pan: pan, delay: d, attack: 0.002 });
    }
  }
  function evTonga() {
    var pan = rnd(-0.6, 0.6), n = lowTier ? 4 : 8;
    for (var i = 0; i < n; i++) {
      burst({ dur: 0.06, vol: 0.05, type: 'bandpass', f: 220, q: 3, bus: 'ambient', pan: pan, delay: i * 0.4 });
      evBellsOne(3200 + rnd(-200, 200), pan, i * 0.4 + 0.02);
    }
  }
  function evBellsOne(f, pan, delay) { tone({ f: f, dur: 0.18, type: 'sine', vol: 0.02, bus: 'ambient', pan: pan, delay: delay, attack: 0.002 }); }
  function evGoat() {
    var f = rnd(300, 420), pan = rnd(-0.8, 0.8);
    tone({ f: f * 1.2, f2: f * 0.9, dur: 0.7, type: 'sawtooth', vol: 0.035, bus: 'ambient', pan: pan, vib: [32, 80], lp: 1400, attack: 0.05 });
    if (Math.random() < 0.5) tone({ f: f * 1.3, f2: f, dur: 0.5, type: 'sawtooth', vol: 0.03, bus: 'ambient', pan: pan, delay: 0.9, vib: [30, 70], lp: 1300, attack: 0.04 });
  }
  function evThunder() {
    burst({ dur: 4.5, vol: 0.28, type: 'lowpass', f: 380, f2: 50, q: 0.7, pink: true, bus: 'ambient', attack: 0.35 });
    burst({ dur: 2.5, vol: 0.12, type: 'lowpass', f: 150, f2: 40, q: 0.7, pink: true, bus: 'ambient', delay: 1.2, attack: 0.5 });
    tone({ f: 48, f2: 28, dur: 3, type: 'sine', vol: 0.2, bus: 'ambient', attack: 0.3 });
  }
  function evDrip() { tone({ f: rnd(900, 1800), f2: rnd(400, 700), dur: 0.08, type: 'sine', vol: 0.02, bus: 'ambient', pan: rnd(-1, 1) }); }
  function evGust() { burst({ dur: 2.5, vol: 0.08, type: 'bandpass', f: 400, f2: 900, q: 2, bus: 'ambient', attack: 1.2, pink: true }); }

  // ---- continuous bed builders: each returns layer {rig, out, events:[{min,max,fn}]}
  function bed(rig, out, type, f, q, gain, lfoHz, lfoDepth, pink) {
    var s = rig.noise(pink), fl = rig.n(mkFilter(type, f, q)), g = rig.n(mkGain(gain));
    s.connect(fl); fl.connect(g); g.connect(out);
    if (lfoHz && !lowTier) rig.lfo(lfoHz, lfoDepth, g.gain);
    return g;
  }
  var BUILD = {
    karachi: function (r, out) {
      bed(r, out, 'lowpass', 700, 0.5, 0.22, 0.11, 0.14, true);
      bed(r, out, 'highpass', 2500, 0.5, 0.025, 0.17, 0.02, false);
      return [{ min: 6, max: 14, fn: evGull }];
    },
    lahore: function (r, out) {
      bed(r, out, 'bandpass', 420, 1.2, 0.1, 2.3, 0.05, false); // crowd murmur
      bed(r, out, 'bandpass', 1100, 2, 0.04, 3.7, 0.03, false);
      var o = r.osc('sawtooth', 72), l = r.n(mkFilter('lowpass', 260, 0.7)), g = r.n(mkGain(0.035)); // rickshaw
      o.connect(l); l.connect(g); g.connect(out); o.start(0);
      if (!lowTier) r.lfo(11, 0.02, g.gain, 'square');
      return [{ min: 40, max: 70, fn: evAzaan, first: 4 }];
    },
    islamabad: function (r, out) {
      bed(r, out, 'bandpass', 650, 0.8, 0.1, 0.13, 0.07, true);
      return [{ min: 2.5, max: 7, fn: evBird }, { min: 12, max: 25, fn: evGust }];
    },
    peshawar: function (r, out) {
      bed(r, out, 'bandpass', 900, 1.6, 0.12, 3.1, 0.06, false);
      bed(r, out, 'bandpass', 1800, 2.5, 0.05, 4.3, 0.03, false);
      return [{ min: 7, max: 15, fn: evTonga }, { min: 5, max: 12, fn: function () { evBells(3, 1800); } }];
    },
    quetta: function (r, out) {
      bed(r, out, 'bandpass', 320, 3, 0.2, 0.09, 0.12, true);
      var o = r.osc('sine', 700), g = r.n(mkGain(0.012)); o.connect(g); g.connect(out); o.start(0);
      if (!lowTier) { r.lfo(0.2, 150, o.frequency); r.lfo(0.13, 0.01, g.gain); }
      return [{ min: 9, max: 20, fn: evGoat }, { min: 10, max: 22, fn: function () { evBells(2, 690); } }];
    },
    murree: function (r, out) {
      bed(r, out, 'highpass', 1200, 0.5, 0.1, 0.07, 0.03, false);
      bed(r, out, 'bandpass', 5000, 0.6, 0.06, 0, 0, false);
      return [{ min: 14, max: 32, fn: evThunder, first: 6 }, { min: 0.6, max: 2.2, fn: evDrip }, { min: 15, max: 30, fn: evGust }];
    }
  };

  function makeLayer(id) {
    var rig = new Rig(), out = rig.n(mkGain(0));
    out.connect(buses.ambient);
    var ev = BUILD[id](rig, out), t = now();
    for (var i = 0; i < ev.length; i++) ev[i].next = t + (ev[i].first || rnd(ev[i].min * 0.3, ev[i].max));
    return { id: id, rig: rig, out: out, events: ev, target: 0, deadAt: 0 };
  }
  function setCity(id) {
    id = norm(id);
    if (!id || !ready) { if (id) city = id; return; }
    city = id;
    if (!layers[id]) layers[id] = makeLayer(id);
    for (var k in layers) {
      var L = layers[k]; L.target = (k === id && ambOn) ? 1 : 0;
      setT(L.out.gain, L.target, 1.2);
      if (L.target === 0) L.deadAt = now() + 5; else L.deadAt = 0;
    }
    if (ambOn) startTimers();
  }
  function startAmbience() {
    if (!ready) return;
    ambOn = true; if (!city) city = 'karachi';
    setCity(city); startTimers();
  }
  function stopAmbience() {
    ambOn = false;
    for (var k in layers) { layers[k].target = 0; setT(layers[k].out.gain, 0, 0.6); layers[k].deadAt = now() + 2; }
  }
  function startTimers() {
    if (!ambTimer) ambTimer = setInterval(safe(ambTick), 250);
    if (!zoneTimer) zoneTimer = setInterval(safe(zoneTick), 500);
  }
  function zoneTick() {
    var R = global.NFSThreeRace;
    if (!R || !R.getCurrentZone) return;
    var z = R.getCurrentZone();
    if (!z) return;
    var c = cityFromText(z.id) || cityFromText(z.name) || cityFromText(z.subtitle);
    if (c && c !== city) setCity(c);
  }
  function ambTick() {
    if (!running()) return;
    var t = now();
    for (var k in layers) {
      var L = layers[k];
      if (L.target === 0 && L.deadAt && t > L.deadAt) { // free nodes of faded layers
        L.rig.stop(); disc(L.out); delete layers[k]; continue;
      }
      if (L.target === 0) continue;
      for (var i = 0; i < L.events.length; i++) {
        var e = L.events[i];
        if (t >= e.next) {
          e.next = t + rnd(e.min, e.max) * (lowTier ? 1.5 : 1);
          if (voices < maxVoices - 4) e.fn();
        }
      }
    }
    // idle timers when nothing active
    if (!ambOn && !theme && !eng && !road && !Object.keys(layers).length) {
      clearInterval(ambTimer); ambTimer = null; clearInterval(zoneTimer); zoneTimer = null;
    }
  }

  /* ------------------------------------------------- road / wind / tyre layer */
  function buildRoad() {
    var r = new Rig(), R = { rig: r };
    var out = r.n(mkGain(1)); out.connect(buses.sfx); R.out = out;
    // wind
    var ws = r.noise(false), wf = r.n(mkFilter('bandpass', 500, 0.6)), wg = r.n(mkGain(0));
    ws.connect(wf); wf.connect(wg); wg.connect(out); R.windF = wf; R.windG = wg;
    // road rumble
    var rs = r.noise(true), rf = r.n(mkFilter('lowpass', 220, 0.7)), rg = r.n(mkGain(0));
    rs.connect(rf); rf.connect(rg); rg.connect(out); R.roadF = rf; R.roadG = rg;
    // tyre squeal: two detuned squares + noise through bandpass
    var sq = r.n(mkGain(0)), sf = r.n(mkFilter('bandpass', 1100, 4)); sf.connect(sq); sq.connect(out);
    var o1 = r.osc('sawtooth', 780), o2 = r.osc('square', 1180); o1.connect(sf);
    var og = r.n(mkGain(0.5)); o2.connect(og); og.connect(sf); o1.start(0); o2.start(0);
    var sn = r.noise(false), sng = r.n(mkGain(0.5)); sn.connect(sng); sng.connect(sf);
    R.sqG = sq; R.o1 = o1; R.o2 = o2; R.sqF = sf;
    if (!lowTier) {
      // gravel crackle: noise gated by random-ish square LFO
      var gs = r.noise(false), gf = r.n(mkFilter('bandpass', 2400, 0.8)), gg = r.n(mkGain(0)), gm = r.n(mkGain(0));
      gs.connect(gf); gf.connect(gm); gm.connect(gg); gg.connect(out);
      var gl = r.osc('square', 23); var glg = r.n(mkGain(0.5)); gl.connect(glg); glg.connect(gm.gain); gm.gain.value = 0.5; gl.start(0);
      R.grG = gg;
      // curb rumble
      var co = r.osc('square', 34), cf = r.n(mkFilter('lowpass', 120, 0.7)), cg = r.n(mkGain(0));
      co.connect(cf); cf.connect(cg); cg.connect(out); co.start(0); R.cbO = co; R.cbG = cg;
      // wet hiss
      var hs = r.noise(false), hf = r.n(mkFilter('highpass', 3500, 0.5)), hg = r.n(mkGain(0));
      hs.connect(hf); hf.connect(hg); hg.connect(out); R.hiG = hg;
    }
    return R;
  }

  /* ------------------------------------------------------------ engine layer */
  function startEngine() {
    if (!ready || eng) return;
    var r = new Rig(), E = { rig: r };
    var out = r.n(mkGain(0.0)); out.connect(buses.sfx); E.out = out;
    var lp = r.n(mkFilter('lowpass', 900, 0.8)); lp.connect(out); E.lp = lp;
    var hs = lowTier ? [[1, 'sawtooth', 0.35], [0.5, 'triangle', 0.4]] : [[1, 'sawtooth', 0.3], [2, 'square', 0.1], [3, 'sawtooth', 0.06], [0.5, 'triangle', 0.4]];
    E.osc = [];
    hs.forEach(function (h) {
      var o = r.osc(h[1], 60), g = r.n(mkGain(h[2])); o.connect(g); g.connect(lp); o.start(0); E.osc.push({ o: o, m: h[0] });
    });
    // turbo whistle
    var tb = r.osc('sine', 2500), tg = r.n(mkGain(0)); tb.connect(tg); tg.connect(out); tb.start(0); E.tb = tb; E.tg = tg;
    // intake noise
    var ns = r.noise(true), nf = r.n(mkFilter('bandpass', 600, 1)), ng = r.n(mkGain(0));
    ns.connect(nf); nf.connect(ng); ng.connect(out); E.nf = nf; E.ng = ng;
    eng = E;
    if (!road) road = buildRoad();
    setT(out.gain, 0.5, 0.3);
    startTimers();
  }
  function stopEngine(immediate) {
    var E = eng, R = road; eng = null; road = null;
    if (immediate) {
      if (E) { E.rig.stop(); disc(E.out); }
      if (R) { R.rig.stop(); disc(R.out); }
      return;
    }
    if (E) { setT(E.out.gain, 0, 0.15); cleanupTimers.push(setTimeout(function () { E.rig.stop(); disc(E.out); }, 500)); }
    if (R) { setT(R.out.gain, 0, 0.15); cleanupTimers.push(setTimeout(function () { R.rig.stop(); disc(R.out); }, 500)); }
  }

  function update(s) {
    if (!running() || !s) return;
    var spd = clamp(num(s.speed, 0) / 200, 0, 1.4);
    var thr = clamp(num(s.throttle, 0), 0, 1), load = clamp(num(s.load, thr), 0, 1);
    var rpm = num(s.rpm, 1000); if (rpm <= 1.5) rpm = 900 + rpm * 7100;
    rpm = clamp(rpm, 500, 10000);
    var gear = num(s.gear, 0), surface = s.surface || 'road';
    var weatherWet = (s.weather === 'rain' || s.weather === 'storm') ? 0.8 : 0;
    var rainV = s.wet !== undefined ? clamp(num(s.wet, 0), 0, 1) : (s.rain !== undefined ? clamp(num(s.rain, 0), 0, 1) : Math.max(rain, weatherWet));
    var skid = clamp(num(s.skid, 0), 0, 1), t = now();
    var isDirt = surface === 'gravel' || surface === 'grass' || surface === 'dirt';

    if (eng) {
      var f = rpm / 60 * 2;
      for (var i = 0; i < eng.osc.length; i++) setT(eng.osc[i].o.frequency, f * eng.osc[i].m, 0.04);
      setT(eng.lp.frequency, 500 + load * 2200 + rpm * 0.1 + (s.nitro ? 800 : 0), 0.06);
      setT(eng.out.gain, 0.3 + load * 0.25 + (rpm / 10000) * 0.15 + (s.nitro ? 0.08 : 0), 0.08);
      var boost = s.nitro ? 1 : (s.boost !== undefined ? clamp(num(s.boost, 0), 0, 1) : (thr > 0.6 ? clamp((rpm - 3000) / 5000, 0, 1) : 0));
      setT(eng.tb.frequency, 1800 + boost * 3800, 0.1);
      setT(eng.tg.gain, boost * Math.max(thr, s.nitro ? 1 : 0) * (lowTier ? 0.015 : 0.03), 0.12);
      setT(eng.nf.frequency, 400 + spd * 600 + thr * 500 + (s.nitro ? 500 : 0), 0.1);
      setT(eng.ng.gain, 0.02 + thr * 0.06 + (s.nitro ? 0.05 : 0), 0.1);
      // gear change blip
      if (lastGear && gear !== lastGear && gear > 0) shiftBlip(gear > lastGear);
      // throttle lift at high rpm -> backfire / blow-off
      if (lastThr > 0.7 && thr < 0.15 && rpm > 4500 && t - lastBackfire > 0.6) { lastBackfire = t; backfire(clamp((rpm - 4000) / 5000, 0.2, 1)); }
      lastGear = gear || lastGear; lastThr = thr; lastRpm = rpm;
    }
    if (road) {
      var onRoad = surface === 'road' || surface === 'wet';
      setT(road.windG.gain, spd * spd * 0.22, 0.1);
      setT(road.windF.frequency, 300 + spd * 1800, 0.1);
      setT(road.roadG.gain, (onRoad ? 0.1 : 0.05) * Math.min(1, spd * 2), 0.1);
      setT(road.roadF.frequency, 120 + spd * 380, 0.1);
      var sqv = skid * Math.min(1, 0.3 + spd * 2) * (isDirt ? 0.2 : 1);
      setT(road.sqG.gain, sqv * 0.09, 0.04);
      setT(road.o1.frequency, 700 + skid * 260 + spd * 200, 0.08);
      setT(road.o2.frequency, 1050 + skid * 300 + spd * 250, 0.08);
      if (road.grG) {
        setT(road.grG.gain, isDirt ? 0.14 * Math.min(1, spd * 3) + skid * 0.1 : 0, 0.08);
        setT(road.cbG.gain, surface === 'curb' ? 0.35 * Math.min(1, spd * 3) : 0, 0.04);
        setT(road.cbO.frequency, 18 + spd * 45, 0.05);
        setT(road.hiG.gain, (surface === 'wet' ? 1 : 0.6) * rainV * Math.min(1, spd * 2.2) * 0.12, 0.15);
      }
    }
  }

  function shiftBlip(up) {
    if (!running()) return;
    burst({ dur: 0.18, vol: lowTier ? 0.03 : 0.05, type: 'highpass', f: 3000, q: 0.5, attack: 0.01 }); // blow-off pssh
    if (eng) {
      // brief rpm dip
      var fs = eng.osc[0].o.frequency, t = now();
      try { fs.cancelScheduledValues(t); fs.setValueAtTime(fs.value, t); fs.linearRampToValueAtTime(fs.value * (up ? 0.8 : 1.15), t + 0.05); } catch (e) { /* */ }
    }
    tone({ f: up ? 180 : 140, f2: up ? 110 : 190, dur: 0.1, type: 'square', vol: 0.03, lp: 700 });
  }
  function backfire(i) {
    if (!running()) return;
    i = clamp(num(i, 0.5), 0, 1);
    var n = lowTier ? 1 : 1 + Math.floor(Math.random() * 3);
    for (var k = 0; k < n; k++) {
      burst({ dur: 0.12, vol: 0.12 * i + 0.04, type: 'bandpass', f: 900, f2: 200, q: 0.8, delay: k * rnd(0.06, 0.12), attack: 0.002 });
      tone({ f: 110, f2: 45, dur: 0.12, type: 'square', vol: 0.08 * i, delay: k * 0.09, lp: 400, attack: 0.002 });
    }
  }
  function crash(i) {
    if (!running()) return;
    i = clamp(num(i, 0.5), 0.05, 1);
    burst({ dur: 0.35 + i * 0.5, vol: 0.35 * i + 0.05, type: 'lowpass', f: 2600, f2: 200, q: 0.8, attack: 0.002 });
    tone({ f: 130, f2: 35, dur: 0.4 + i * 0.4, type: 'sine', vol: 0.4 * i + 0.05, attack: 0.002 });
    var n = lowTier ? 2 : 2 + Math.floor(i * 4);
    for (var k = 0; k < n; k++) // metallic scrape/ping + glass tinkle
      tone({ f: rnd(900, 3800), dur: rnd(0.08, 0.3), type: k % 2 ? 'triangle' : 'square', vol: 0.03 * i, delay: rnd(0, 0.25), lp: 5000, attack: 0.001 });
    if (i > 0.6) burst({ dur: 0.6, vol: 0.12, type: 'highpass', f: 5000, q: 0.5, delay: 0.1 });
  }
  function skidChirp(i) {
    if (!running()) return;
    var f = rnd(900, 1300);
    tone({ f: f, f2: f * 1.25, dur: 0.18, type: 'sawtooth', vol: 0.05 * clamp(num(i, 0.7), 0, 1), lp: 2500 });
  }

  /* -------------------------------------------------------------- pass-by */
  function passBy(o) {
    if (!running()) return;
    o = o || {};
    var side = clamp(num(o.side, rnd(-1, 1)), -1, 1), sp = clamp(num(o.speed, 0.5), 0.1, 1.5), kind = o.kind || 'car';
    var dur = clamp(1.6 - sp * 0.8, 0.5, 1.6), t = now();
    var base = kind === 'truck' ? 70 : kind === 'bike' ? 160 : 110;
    var os = ctx.createOscillator(), os2 = ctx.createOscillator(), lp = mkFilter('lowpass', 900, 0.7), g = mkGain(0), list = [os, os2, lp, g];
    if (!canVoice(2)) { disc(os); disc(os2); disc(lp); disc(g); return; }
    os.type = 'sawtooth'; os2.type = 'square';
    var f1 = base * (1 + sp * 0.25 + 0.15), f2 = base * (1 + sp * 0.25 - 0.15); // doppler: approaching high, receding low
    os.frequency.setValueAtTime(f1, t); os.frequency.exponentialRampToValueAtTime(f2, t + dur);
    os2.frequency.setValueAtTime(f1 * 0.5, t); os2.frequency.exponentialRampToValueAtTime(f2 * 0.5, t + dur);
    os.connect(lp); os2.connect(lp); lp.connect(g);
    lp.frequency.setValueAtTime(700 + sp * 600, t); lp.frequency.linearRampToValueAtTime(350, t + dur);
    var vol = 0.12 * Math.min(1, 0.4 + sp), last = g, p = mkPan(-side);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    if (p) { g.connect(p); last = p; list.push(p); p.pan.setValueAtTime(clamp(-side * 0.9, -1, 1), t); p.pan.linearRampToValueAtTime(clamp(side * 0.9, -1, 1), t + dur); }
    last.connect(buses.sfx);
    voices += 2;
    var fin = false;
    os.onended = function () { if (fin) return; fin = true; voices = Math.max(0, voices - 2); for (var i = 0; i < list.length; i++) disc(list[i]); };
    os.start(t); os2.start(t); os.stop(t + dur + 0.05); os2.stop(t + dur + 0.05);
    burst({ dur: dur, vol: 0.06 * sp, type: 'bandpass', f: 800, f2: 400, q: 0.6, pan: side, attack: dur * 0.4 });
  }
  // list of {id, dx (lateral, +right), dz (+ahead of player), rel (relative speed 0..1)}
  function trafficUpdate(list) {
    if (!running() || !list) return;
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      var c = list[i]; if (!c) continue;
      var id = c.id !== undefined ? c.id : i, dz = num(c.dz, 0), dx = num(c.dx, 0);
      seen[id] = 1;
      var prev = traffic[id];
      if (prev !== undefined && prev > 0 && dz <= 0 && Math.abs(dx) < 12 && Math.abs(prev - dz) < 40) {
        passBy({ side: clamp(dx / 6, -1, 1), speed: clamp(num(c.rel, 0.5), 0.1, 1.5), kind: c.kind });
      } else if (prev !== undefined && prev < 0 && dz >= 0 && Math.abs(dx) < 12 && Math.abs(prev - dz) < 40) {
        passBy({ side: clamp(dx / 6, -1, 1), speed: clamp(num(c.rel, 0.5), 0.1, 1.5), kind: c.kind });
      }
      traffic[id] = dz;
    }
    for (var k in traffic) if (!seen[k]) delete traffic[k];
  }

  /* ------------------------------------------------- chiptune city themes */
  var SCALES = {
    karachi:   { s: [0, 2, 4, 7, 9], root: 62, bpm: 124, name: 'KARACHI WAVES (major pentatonic)' },
    lahore:    { s: [0, 1, 3, 5, 7, 8, 10], root: 57, bpm: 112, name: 'LAHORE SHAAM (raga Bhairavi)' },
    islamabad: { s: [0, 2, 4, 6, 7, 9, 11], root: 60, bpm: 118, name: 'MARGALLA MORNING (raga Yaman)' },
    peshawar:  { s: [0, 1, 4, 5, 7, 8, 10], root: 59, bpm: 132, name: 'QISSA KHWANI (Hijaz)' },
    quetta:    { s: [0, 3, 5, 7, 10], root: 55, bpm: 104, name: 'BOLAN PASS (minor pentatonic)' },
    murree:    { s: [0, 2, 3, 5, 7, 9, 10], root: 57, bpm: 108, name: 'MURREE MIST (raga Kafi)' }
  };
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function seeded(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function degree(sc, d) { var n = sc.s.length, oct = Math.floor(d / n); return sc.s[((d % n) + n) % n] + 12 * oct; }

  function genTheme(id) {
    var sc = SCALES[id], rr = seeded(id.split('').reduce(function (a, c) { return a * 31 + c.charCodeAt(0); }, 7));
    var lead = [], arp = [], bass = [], noise = [], d = 5, bar, st;
    for (bar = 0; bar < 4; bar++) {
      var chordRoot = [0, 0, 3, 4][bar] % sc.s.length;
      for (st = 0; st < 16; st++) {
        var idx = bar * 16 + st, on = (st % 4 === 0) ? rr() < 0.85 : (st % 2 === 0 ? rr() < 0.5 : rr() < 0.22);
        if (on) { d += Math.floor(rr() * 5) - 2; d = clamp(d, 2, 11); if (bar === 3 && st >= 12 && rr() < 0.6) d = 5; lead[idx] = sc.root + 12 + degree(sc, d); } else lead[idx] = null;
        arp[idx] = (st % 2 === 0) ? sc.root + 12 + degree(sc, chordRoot + [0, 2, 4, 2][(st / 2) % 4]) : null;
        bass[idx] = (st % 4 === 0) ? sc.root - 12 + degree(sc, chordRoot + (st === 8 ? 4 : 0)) : (st % 8 === 6 && rr() < 0.5 ? sc.root - 12 + degree(sc, chordRoot) : null);
        noise[idx] = (st % 8 === 0) ? 'k' : (st % 8 === 4) ? 's' : (st % 2 === 1 ? 'h' : null);
      }
    }
    return { sc: sc, lead: lead, arp: arp, bass: bass, noise: noise };
  }

  function playTheme(id) {
    if (!ready) return;
    id = norm(id) || 'karachi';
    if (theme && theme.id === id) return;
    stopTheme(true);
    var r = new Rig(), T = { id: id, rig: r, data: genTheme(id), step: 0, next: now() + 0.1 };
    var out = r.n(mkGain(0)); out.connect(buses.music); T.out = out;
    function ch(type, vol, lpf) {
      var o = r.osc(type, 220), g = r.n(mkGain(0)), last = g;
      o.connect(g);
      if (lpf) { var f = r.n(mkFilter('lowpass', lpf, 0.7)); g.connect(f); last = f; }
      last.connect(out); o.start(0); return { o: o, g: g, v: vol };
    }
    T.lead = ch('square', 0.16, 4000); T.arp = lowTier ? null : ch('square', 0.07, 2500);
    T.bass = ch('triangle', 0.32); T.bassOn = true;
    theme = T;
    setT(out.gain, 1, 0.5);
    T.timer = setInterval(safe(themeTick), 30);
    startTimers();
  }
  function stopTheme(immediate) {
    var T = theme; theme = null;
    if (!T) return;
    clearInterval(T.timer);
    if (immediate) { T.rig.stop(); disc(T.out); return; }
    setT(T.out.gain, 0, 0.2);
    cleanupTimers.push(setTimeout(function () { T.rig.stop(); disc(T.out); }, 700));
  }
  function note(c, f, t, len) {
    if (!c) return;
    c.o.frequency.setValueAtTime(f, t);
    c.g.gain.cancelScheduledValues(t);
    c.g.gain.setValueAtTime(0.0001, t);
    c.g.gain.linearRampToValueAtTime(c.v, t + 0.01);
    c.g.gain.exponentialRampToValueAtTime(c.v * 0.3, t + len * 0.6);
    c.g.gain.linearRampToValueAtTime(0.0001, t + len);
  }
  function themeTick() {
    var T = theme; if (!T || !running()) { if (T && ctx) T.next = Math.max(T.next, now()); return; }
    var spb = 60 / T.data.sc.bpm / 4, t = now();
    if (T.next < t - 0.5) T.next = t;
    while (T.next < t + 0.12) {
      var i = T.step % 64, D = T.data, tt = T.next;
      if (D.lead[i]) note(T.lead, mtof(D.lead[i]), tt, spb * 1.6);
      if (D.arp[i]) note(T.arp, mtof(D.arp[i]), tt, spb * 0.9);
      if (D.bass[i]) note(T.bass, mtof(D.bass[i]), tt, spb * 3);
      var nz = D.noise[i];
      if (nz && canVoice(1)) {
        if (nz === 'k') { tone({ f: 150, f2: 40, dur: 0.12, type: 'sine', vol: 0.18, bus: 'music', delay: tt - now() }); }
        else burst({ dur: nz === 's' ? 0.12 : 0.04, vol: nz === 's' ? 0.1 : 0.04, type: 'highpass', f: nz === 's' ? 1800 : 6500, q: 0.5, bus: 'music', delay: tt - now(), attack: 0.002 });
      }
      T.next += spb; T.step++;
    }
    T.cur = T.step;
  }
  function getTrackerState() {
    var ch = ['CH1 LEAD', 'CH2 ARP', 'CH3 BASS', 'CH4 NOISE'];
    if (!theme) return { active: false, track: null, bpm: 0, step: 0, channels: ch };
    return { active: true, track: theme.data.sc.name, bpm: theme.data.sc.bpm, step: (theme.step || 0) % 16, channels: ch };
  }

  /* ------------------------------------------------- high-level & event API */
  function start(stageId) {
    if (!ready) init();
    if (!ready) return false;
    resume();
    var c = norm(stageId) || city || 'karachi';
    setCity(c);
    startAmbience();
    startEngine();
    // Play chiptune city theme unless base NFSAudio radio is already active
    var baseActive = false;
    try { baseActive = !!(global.NFSAudio && global.NFSAudio.getTrackerState && global.NFSAudio.getTrackerState().active); } catch (e) { /* */ }
    if (enabled.music && !baseActive) playTheme(c);
    return true;
  }
  function stop() {
    stopEngine(false);
    stopAmbience();
    stopTheme(false);
  }
  function setZone(zoneId) {
    currentZone = zoneId || null;
    var c = cityFromText(zoneId && typeof zoneId === 'object' ? (zoneId.id || zoneId.name || zoneId.subtitle) : zoneId);
    if (c && c !== city) setCity(c);
  }
  function event(name, intensity) {
    if (!ready) init();
    if (!running()) return;
    var v = clamp(num(intensity, 0.7), 0.05, 1);
    switch (name) {
      case 'crash': crash(v); break;
      case 'nearMiss': passBy({ side: rnd(-1, 1), speed: clamp(0.4 + v * 0.9, 0.4, 1.4), kind: 'car' }); break;
      case 'nitro':
        burst({ dur: 0.45, vol: 0.14 * v, type: 'bandpass', f: 600, f2: 2600, q: 0.9, attack: 0.02 });
        tone({ f: 220, f2: 680, dur: 0.4, type: 'sawtooth', vol: 0.07 * v, lp: 2400, attack: 0.02 });
        break;
      case 'horn':
        [392, 466.16, 587.33].forEach(function (f, idx) {
          tone({ f: f, dur: 0.42, type: 'sawtooth', vol: 0.06 * v, lp: 1800, delay: idx * 0.015, attack: 0.015 });
        });
        break;
      case 'gust': evGust(); break;
      case 'rockfall':
        burst({ dur: 0.9, vol: 0.25 * v, type: 'lowpass', f: 420, f2: 80, q: 0.8, pink: true, attack: 0.05 });
        for (var k = 0; k < (lowTier ? 2 : 5); k++) {
          burst({ dur: 0.14, vol: 0.12 * v, type: 'bandpass', f: rnd(300, 1200), q: 1.5, delay: rnd(0.05, 0.55), attack: 0.005 });
        }
        break;
      case 'checkpoint':
        [523.25, 659.25, 783.99].forEach(function (f, i) {
          tone({ f: f, dur: 0.18, type: 'triangle', vol: 0.09 * v, delay: i * 0.07, attack: 0.005 });
        });
        break;
      case 'lap':
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
          tone({ f: f, dur: i === 3 ? 0.35 : 0.14, type: 'square', vol: 0.08 * v, lp: 3200, delay: i * 0.08, attack: 0.005 });
        });
        break;
      default: break;
    }
  }

  /* -------------------------------------------------------------- misc */
  function setLowTier(b) {
    lowTier = !!b; quality = lowTier ? 'low' : 'high'; maxVoices = lowTier ? 10 : 24;
  }
  function setQuality(q) {
    if (q === 'low') { lowTier = true; quality = 'low'; maxVoices = 10; }
    else if (q === 'med') { lowTier = false; quality = 'med'; maxVoices = 18; }
    else { lowTier = false; quality = 'high'; maxVoices = 24; }
  }
  function setRain(v) { rain = clamp(num(v, 0), 0, 1); }
  function dispose() {
    disposed = true; ambOn = false;
    while (cleanupTimers.length) clearTimeout(cleanupTimers.pop());
    stopTheme(true); stopEngine(true);
    for (var k in layers) { layers[k].rig.stop(); disc(layers[k].out); }
    layers = {};
    clearInterval(ambTimer); clearInterval(zoneTimer); ambTimer = zoneTimer = null;
    ['sfx', 'music', 'ambient'].forEach(function (b) { disc(buses[b]); });
    disc(master); disc(comp); disc(limiter);
    var c = ctx; ready = false;
    try { var p = c && c.close && c.close(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* */ }
  }

  global.NFSAudioExt = {
    init: safe(init, false),
    start: safe(start, false), stop: safe(stop), setZone: safe(setZone), event: safe(event),
    setCity: safe(setCity), getCity: function () { return city; },
    startAmbience: safe(startAmbience), stopAmbience: safe(stopAmbience),
    startEngine: safe(startEngine), stopEngine: safe(function () { stopEngine(false); }), update: safe(update),
    trafficUpdate: safe(trafficUpdate), passBy: safe(passBy),
    shiftBlip: safe(shiftBlip), backfire: safe(backfire), crash: safe(crash), skidChirp: safe(skidChirp),
    playTheme: safe(playTheme), stopTheme: safe(function () { stopTheme(false); }),
    getTrackerState: safe(getTrackerState, { active: false, track: null, bpm: 0, step: 0, channels: [] }),
    setBus: safe(setVolume), setVolume: safe(setVolume),
    setVolumes: safe(function (o) { if (o) for (var k in o) setVolume(k, o[k]); }),
    getVolumes: function () { return { master: vols.master, sfx: vols.sfx, music: vols.music, ambient: vols.ambient }; },
    setSettings: safe(setSettings),
    setQuality: safe(setQuality), setLowTier: safe(setLowTier), isLowTier: function () { return lowTier; }, setRain: safe(setRain),
    suspend: safe(suspend), resume: safe(resume), dispose: safe(dispose),
    getStats: function () { return { voices: voices, maxVoices: maxVoices, state: ctx ? ctx.state : 'none', city: city, zone: currentZone, lowTier: lowTier, quality: quality }; },
    CITIES: CITIES.slice()
  };
})(typeof window !== 'undefined' ? window : this);
