/*
 * Dependency-free smoke test for the shipped race engine.
 *
 * Runs the actual inline engine in a VM with a deliberately tiny browser shell.
 * The 3D renderer is mocked as successful: this test exercises gameplay state,
 * not GPU rendering. Run with: node tests/race.cjs
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const marker = "Grand Trunk '97 — GT Pakistan  ·  js/engine.js";
const markerAt = html.indexOf(marker);
assert.notEqual(markerAt, -1, 'Could not find the inline race engine');
const scriptStart = html.lastIndexOf('<script', markerAt);
const codeStart = html.indexOf('>', scriptStart) + 1;
const codeEnd = html.indexOf('</script>', markerAt);
assert.ok(scriptStart >= 0 && codeStart > scriptStart && codeEnd > codeStart, 'Could not isolate the inline race engine');
const engine = html.slice(codeStart, codeEnd);

class ClassList {
  constructor() { this.values = new Set(); }
  add(...items) { items.forEach(item => this.values.add(item)); }
  remove(...items) { items.forEach(item => this.values.delete(item)); }
  toggle(item, force) {
    const on = force === undefined ? !this.values.has(item) : !!force;
    if (on) this.values.add(item); else this.values.delete(item);
    return on;
  }
  contains(item) { return this.values.has(item); }
}

function noop() {}
function makeContext2d(canvas) {
  const gradient = { addColorStop: noop };
  const raw = {
    canvas,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    createPattern: () => null,
    measureText: () => ({ width: 0 })
  };
  return new Proxy(raw, {
    get(target, key) { return key in target ? target[key] : noop; },
    set(target, key, value) { target[key] = value; return true; }
  });
}

const parentStub = { querySelector: () => new Element('parent-query') };

class Element {
  constructor(id = '') {
    this.id = id;
    this.style = { setProperty: noop };
    this.classList = new ClassList();
    this.dataset = {};
    this.children = [];
    this.clientWidth = 320;
    this.clientHeight = 180;
    this.width = 320;
    this.height = 180;
    this.textContent = '';
    this.innerHTML = '';
    this.value = '';
    this.disabled = false;
    this.parentElement = parentStub;
    this._ctx = makeContext2d(this);
  }
  getContext() { return this._ctx; }
  addEventListener() {}
  removeEventListener() {}
  appendChild(child) { child.parentElement = this; this.children.push(child); return child; }
  remove() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  scrollIntoView() {}
  setAttribute() {}
  getAttribute() { return null; }
  setPointerCapture() {}
  releasePointerCapture() {}
  focus() {}
}

const elements = new Map();
const getElement = id => {
  if (!elements.has(id)) elements.set(id, new Element(id));
  return elements.get(id);
};
const listeners = new Map();
const document = {
  readyState: 'complete',
  hidden: false,
  body: new Element('body'),
  documentElement: new Element('html'),
  fonts: null,
  fullscreenElement: null,
  getElementById: getElement,
  querySelector: selector => getElement(`selector:${selector}`),
  querySelectorAll: () => [],
  createElement: tag => new Element(tag),
  addEventListener: (type, fn) => listeners.set(`document:${type}`, fn),
  exitFullscreen: noop
};

const local = new Map();
const raf = [];
let webglFrames = 0;
const car = {
  id: 'smoke', name: 'Smoke Test', year: 1997, klass: 'Street', hp: 110,
  topSpeed: 180, accel: 8, handling: 62, braking: 60, drive: 'FWD',
  colors: ['#c73535', '#2c5d9d', '#eeeeee', '#111111', '#e0ac34', '#2b724d'],
  blurb: 'Test car.', fact: 'Test fact.'
};
const stage = {
  id: 'smoke', city: 'Smoke City', name: 'Engine Test Circuit', province: 'Test',
  timeLabel: 'night', lengthKm: 1, difficulty: 1, weather: 'clear', radio: 'smoke',
  road: [{ len: 1, curve: 0, hill: 0 }], props: [], traffic: [], features: [],
  blurb: 'A deterministic test circuit.',
  palette: { road: '#33353a', rumbleA: '#e9e3d4', rumbleB: '#b93535', ground: '#273528', accent: '#ff9d3c', glow: '#ffd166', lane: '#ffffff' }
};
const art = {
  mix: color => color,
  rgba: color => color,
  hashStr: () => 7,
  mulberry: seed => {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 0x100000000;
    };
  },
  drawGauge: noop,
  drawPreviewCar: noop,
  drawBackground: noop,
  drawCarSprite: () => ({ w: 0, h: 0 })
};
const audio = new Proxy({}, { get: () => noop });
const context = {
  console,
  document,
  navigator: { maxTouchPoints: 0, getGamepads: () => [] },
  screen: { width: 1280, height: 720 },
  innerWidth: 1280,
  innerHeight: 720,
  devicePixelRatio: 1,
  performance: { now: () => 0 },
  Math,
  JSON,
  Date,
  Promise,
  Map,
  Set,
  Array,
  Object,
  Number,
  String,
  Boolean,
  RegExp,
  Error,
  parseInt,
  parseFloat,
  isFinite,
  Image: class { constructor() { this.complete = false; this.naturalWidth = 0; } },
  localStorage: { getItem: key => local.get(key) || null, setItem: (key, value) => local.set(key, String(value)) },
  matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }),
  addEventListener: (type, fn) => listeners.set(`window:${type}`, fn),
  removeEventListener: noop,
  requestAnimationFrame: fn => { raf.push(fn); return raf.length; },
  cancelAnimationFrame: noop,
  setTimeout: () => 0,
  clearTimeout: noop,
  NFS_CARS: [car],
  NFS_STAGES: [stage],
  NFS_RIVALS: [],
  NFS_TIPS: ['Smoke test'],
  NFSArt: art,
  NFSPlatform: {
    set: noop, getAxes: () => null, getButtons: () => null, haptic: noop,
    setRaceActive: noop, toggleFullscreen: noop
  },
  NFSAudio: audio,
  NFSAudioExt: audio,
  NFSThreeRace: {
    render: () => { webglFrames++; return true; },
    hide: noop, getCurrentZone: () => null, getTimeOfDay: () => null
  }
};
context.window = context;
context.globalThis = context;
vm.createContext(context);
vm.runInContext(engine, context, { filename: 'index.html:engine' });

function step(now) {
  const callback = raf.shift();
  assert.ok(callback, 'The game loop did not schedule a frame');
  callback(now);
}
function runUntilRacing(start) {
  for (let now = start; now <= start + 3500; now += 50) {
    step(now);
    if (context.NFS_GAME.race.state === 'racing') return now;
  }
  throw new Error('Race did not leave the countdown');
}

// Finish a real race and assert persistent rewards are written by the engine.
context.NFS_GAME.startRace('quick', 0, 0);
let now = runUntilRacing(50);
let race = context.NFS_GAME.race;
race.laps = 1;
race.player.z = race.track.length - 10;
race.player.speed = 180;
const cashBefore = context.NFS_GAME.save.cash;
step(now += 50);
race = context.NFS_GAME.race;
assert.equal(race.state, 'finished', 'Crossing the final line must finish the race');
assert.ok(race.totalCashAwarded > 0, 'A completed race must award cash');
assert.ok(context.NFS_GAME.save.cash > cashBefore, 'Cash must persist after a finish');
assert.equal(context.NFS_GAME.save.career.races, 1, 'Career race count must increment');
assert.ok(local.has('nfs2pk_save_v1'), 'Race rewards must be saved');

// A paused race must not advance, and must resume through the real frame loop.
context.NFS_GAME.startRace('quick', 0, 0);
now = runUntilRacing(now + 50);
race = context.NFS_GAME.race;
race.player.speed = 120;
const beforePause = race.player.z;
context.NFS_GAME.togglePause();
assert.equal(context.NFS_GAME.screen, 'pause', 'Pause must open the pause screen');
step(now += 50);
assert.equal(race.player.z, beforePause, 'Paused gameplay must not advance player progress');
context.NFS_GAME.togglePause();
assert.equal(context.NFS_GAME.screen, 'race', 'Resume must restore the race screen');
step(now += 50);
assert.ok(race.player.z > beforePause, 'Resumed gameplay must advance player progress');

assert.ok(webglFrames > 0, 'The WebGL race renderer should receive game frames');
const render = context.NFSThreeRace.render;
context.NFSThreeRace.render = () => false;
step(now += 50);
assert.equal(context.NFS_GAME.screen, 'pause', 'Losing WebGL must pause the race');
const frozen = race.time;
step(now += 50);
assert.equal(race.time, frozen);
context.NFSThreeRace.render = render;
context.NFS_GAME.togglePause();
step(now += 50);
assert.equal(context.NFS_GAME.screen, 'race');
assert.ok(race.time > frozen);
console.log('race smoke test passed');
