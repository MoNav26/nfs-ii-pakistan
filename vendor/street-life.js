/* NFS II — PAKISTAN : instanced roadside pedestrians, vendors and carts.
 * Every measurement is in metres. `project(z, x)` owns road projection; x is
 * normalised (±1 is the 7.6m road edge), so 1.26–1.50 is a 9.6–11.4m sidewalk.
 */
(function (root) {
  'use strict';

  const ROAD_HALF_M = 7.6, PEOPLE_CAP = 96, CART_CAP = 18, OFFSCREEN_Y = -9999;
  const TWO_PI = Math.PI * 2;
  const OUTFIT = ['#efe8d2','#d5c6ac','#738b72','#315c58','#344e74','#71406c','#b66742','#cf9228','#954f42','#94a0b3','#ba8f9b','#576877'];
  const SKIN = ['#70412e','#875238','#9b6243','#ae714e','#c48861','#d4a47d'];
  const AWNING = ['#d6503a','#e1aa37','#2d765b','#397aac','#bd5072','#e8d9b5'];
  const CITY = {
    karachi: { people: 22, vendors: 72, groups: .46, umbrellas: .04, carts: ['fruit','chai','sugarcane','snacks'] },
    lahore: { people: 25, vendors: 80, groups: .48, umbrellas: .06, carts: ['chai','kulfi','fruit','snacks'] },
    islamabad: { people: 45, vendors: 136, groups: .25, umbrellas: .05, carts: ['chai','fruit','books'] },
    peshawar: { people: 23, vendors: 69, groups: .50, umbrellas: .03, carts: ['chai','fruit','spices','snacks'] },
    quetta: { people: 60, vendors: 148, groups: .22, umbrellas: .02, carts: ['tea','fruit','spices'] },
    murree: { people: 36, vendors: 112, groups: .35, umbrellas: .38, carts: ['chai','corn','snacks'] },
    default: { people: 34, vendors: 104, groups: .34, umbrellas: .07, carts: ['chai','fruit','snacks'] }
  };
  let S = null;

  function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let n = seed >>> 0; return () => { n += 0x6D2B79F5; let t = n; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function wrap(n, length) { return ((n % length) + length) % length; }
  function relative(a, b, length) { let d = a - b; if (d > length * .5) d -= length; if (d < -length * .5) d += length; return d; }

  function instanced(THREE, geo, mat, cap) {
    const m = new THREE.InstancedMesh(geo, mat, cap);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false;
    return m;
  }
  function mat(THREE, alpha) { return new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: !!alpha, opacity: alpha || 1, depthWrite: !alpha, fog: true }); }

  function create(THREE, scene) {
    const group = new THREE.Group(); group.name = 'NFS Street Life (instanced)'; scene.add(group);
    const cloth = mat(THREE), skin = mat(THREE), tyre = mat(THREE), canopy = mat(THREE, .94);
    const M = {
      // The five human batches together form a kurta/shalwar silhouette with
      // walking arms, headwear/dupattas, and rain umbrellas.
      torso: instanced(THREE, new THREE.CylinderGeometry(.23, .285, 1, 6), cloth, PEOPLE_CAP),
      lower: instanced(THREE, new THREE.BoxGeometry(.48, 1, .30), cloth, PEOPLE_CAP*2),
      head: instanced(THREE, new THREE.IcosahedronGeometry(.19, 1), skin, PEOPLE_CAP),
      arm: instanced(THREE, new THREE.BoxGeometry(.115, .72, .13), cloth, PEOPLE_CAP * 2),
      headwear: instanced(THREE, new THREE.CylinderGeometry(.20, .23, .085, 7), cloth, PEOPLE_CAP),
      handle: instanced(THREE,new THREE.CylinderGeometry(.016,.016,1,5),new THREE.MeshLambertMaterial({color:0x353031}),PEOPLE_CAP),
      mast: instanced(THREE,new THREE.CylinderGeometry(.04,.04,1,5),new THREE.MeshLambertMaterial({color:0x644630}),CART_CAP),
      umbrella: instanced(THREE, new THREE.ConeGeometry(.50, .20, 10), canopy, PEOPLE_CAP),
      // A 1.4m x .8m pushcart is rendered in five shared batches.
      cartBase: instanced(THREE, new THREE.BoxGeometry(1.38, .56, .78), cloth, CART_CAP),
      cartTop: instanced(THREE, new THREE.BoxGeometry(1.48, .16, .88), cloth, CART_CAP),
      cartWheel: instanced(THREE, new THREE.CylinderGeometry(.17, .17, .10, 8), tyre, CART_CAP * 2),
      cartCrate: instanced(THREE, new THREE.BoxGeometry(.42, .34, .38), cloth, CART_CAP * 2),
      cartCanopy: instanced(THREE, new THREE.ConeGeometry(.82, .29, 10), canopy, CART_CAP)
    };
    Object.keys(M).forEach(k => group.add(M[k]));
    const s = { THREE, scene, group, M, people: [], carts: [], stage: '', length: 0,
      matrix: new THREE.Matrix4(), position: new THREE.Vector3(), scale: new THREE.Vector3(), quat: new THREE.Quaternion(), euler: new THREE.Euler(0, 0, 0, 'YXZ'), color: new THREE.Color() };
    return s;
  }
  function pose(s, m, i, x, y, z, yaw, sx, sy, sz, pitch, roll) {
    s.position.set(x, y, z); s.scale.set(sx, sy, sz); s.euler.set(pitch || 0, yaw || 0, roll || 0, 'YXZ'); s.quat.setFromEuler(s.euler); s.matrix.compose(s.position, s.quat, s.scale); m.setMatrixAt(i, s.matrix);
  }
  function colour(s, m, i, value) { s.color.set(value); m.setColorAt(i, s.color); }
  function hide(s, m, i) { pose(s, m, i, 0, OFFSCREEN_Y, 0, 0, .001, .001, .001); }
  function clearSlots(s, fromPeople, fromCarts) {
    const M = s.M;
    for(const key of ['torso','head','headwear','umbrella','handle']) M[key].count=fromPeople;
    M.arm.count=M.lower.count=fromPeople*2;
    for(const key of ['cartBase','cartTop','cartCanopy','mast']) M[key].count=fromCarts;
    M.cartWheel.count=M.cartCrate.count=fromCarts*2;
  }
  function commit(s) { Object.keys(s.M).forEach(k => { s.M[k].instanceMatrix.needsUpdate = true; if (s.M[k].instanceColor) s.M[k].instanceColor.needsUpdate = true; }); }

  function person(r, z, side, role, profile, rainy, group) {
    const vendor = role === 'vendor', child = role === 'child';
    const height = child ? 1.02 + r() * .32 : 1.45 + r() * .37;
    return {
      z, side, role, group, height,
      // Strictly 9.6–11.4m from road centre: x=1.26–1.50 in renderer units.
      x: side * (1.26 + r() * .24), outfit: (r() * OUTFIT.length) | 0, skin: (r() * SKIN.length) | 0,
      cap: r() < (vendor ? .62 : .27), umbrella: !vendor && r() < (rainy ? Math.max(.24, profile.umbrellas) : profile.umbrellas),
      phase: r() * TWO_PI, rate: 1.35 + r() * .55, stroll: vendor ? 0 : (role === 'waiter' ? .5 : 3.2 + r() * 7.5),
      moving: vendor ? 0 : (role === 'chat' ? .16 : 1), facing: r() < .5 ? 1 : -1, react: 0
    };
  }
  function layout(s, race) {
    const stage = race.stage || {}, id = String(stage.id || 'default').toLowerCase(), profile = CITY[id] || CITY.default;
    const length = Math.max(400, Number(race.track && race.track.length) || Number(race.track && race.track.N) * 2.4 || 2400);
    const r = rng(hash(id + '|' + Math.round(length) + '|street-life'));
    const rainy = String(stage.weather || '').toLowerCase() === 'rain';
    const people = [], carts = [];
    const vendors = clamp(Math.round(length / profile.vendors), 5, 58), walkers = clamp(Math.round(length / profile.people), 70, 420);
    for (let i = 0; i < vendors; i++) {
      const z = wrap((i + .30 + r() * .4) * length / vendors, length), side = r() < .5 ? -1 : 1;
      const kind = profile.carts[(r() * profile.carts.length) | 0];
      carts.push({ z, x: side * (1.30 + r() * .17), side, kind, canopy: r() < .86, colour: (r() * AWNING.length) | 0, crate: (r() * OUTFIT.length) | 0, phase: r() * TWO_PI });
      people.push(person(r, z + side * (1.0 + r()), side, 'vendor', profile, rainy, i));
      const customers = r() < profile.groups ? 2 + ((r() * 3) | 0) : 1;
      for (let c = 0; c < customers; c++) people.push(person(r, z + (r() - .5) * 6, side, c === 2 && r() < .32 ? 'child' : 'chat', profile, rainy, i));
    }
    for (let i = 0; i < walkers; i++) {
      const z = wrap((i + r()) * length / walkers, length), side = r() < .5 ? -1 : 1, grouped = r() < profile.groups;
      people.push(person(r, z, side, grouped ? 'chat' : (r() < .15 ? 'waiter' : 'walker'), profile, rainy, -1));
      if (grouped) for (let g = 0, n = r() < .32 ? 2 : 1; g < n; g++) people.push(person(r, z + (r() - .5) * 3.3, side, r() < .12 ? 'child' : 'chat', profile, rainy, -1));
    }
    s.people = people; s.carts = carts; s.stage = id; s.length = length;
  }

  function drawPerson(s, e, slot, race, now, project) {
    const M = s.M, player = race.player || {}, sec = now * .001, cycle = sec * e.rate + e.phase;
    const travel = e.moving ? Math.sin(cycle * .31) * e.stroll : 0, z = wrap(e.z + travel, s.length);
    const close = Math.abs(relative(z, Number(player.z) || 0, s.length));
    const lateral = Math.abs((e.x - (Number(player.x) || 0)) * ROAD_HALF_M);
    const startled = (Number(player.speed) || 0) > 38 && close < 17 && lateral < 12 ? 1 - close / 17 : 0;
    e.react += (startled - e.react) * .12;
    const p = project(z, e.x + e.side * e.react * .055 + (e.moving ? Math.sin(cycle * .77) * .006 : 0));
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) return false;
    const h = e.height, stride = e.moving ? Math.sin(cycle) : .06 * Math.sin(cycle * .35), bob = e.moving ? Math.abs(Math.sin(cycle)) * .045 : 0;
    const direction = e.moving ? Math.sign(Math.cos(cycle*.31)) : e.facing;
    const yaw = (Number(p.yaw) || 0) + (direction < 0 ? Math.PI : 0) + e.side * e.react * .45;
    const legH = h * .34, torsoH = h * .47, ground = p.y + bob, torsoY = ground + legH + torsoH * .49, headY = ground + legH + torsoH + h * .11, outfit = OUTFIT[e.outfit];
    pose(s,M.torso,slot,p.x,torsoY,p.z,yaw,h*.66,torsoH,h*.57,e.react*.11);
    pose(s,M.head,slot,p.x,headY,p.z,yaw+e.side*e.react*.18,h*.49,h*.6,h*.53);
    for(let j=0;j<2;j++){
      const side=j*2-1, across=side*h*.056, step=side*stride*.095*h;
      pose(s,M.lower,slot*2+j,p.x+Math.cos(yaw)*across+Math.sin(yaw)*step,ground+legH*.5,p.z-Math.sin(yaw)*across+Math.cos(yaw)*step,yaw,h*.18,legH,h*.31,-side*stride*.48);
      colour(s,M.lower,slot*2+j,OUTFIT[(e.outfit+1)%OUTFIT.length]);
    }
    colour(s,M.torso,slot,outfit); colour(s,M.head,slot,SKIN[e.skin]);
    const off = h * .181, sin = Math.sin(yaw), cos = Math.cos(yaw), armY = torsoY + torsoH * .05;
    pose(s,M.arm,slot*2,p.x+cos*off,armY,p.z-sin*off,yaw,h*.63,h*.51,h*.61,stride*.52+e.react*e.side*.18); pose(s,M.arm,slot*2+1,p.x-cos*off,armY,p.z+sin*off,yaw,h*.63,h*.51,h*.61,-stride*.52-e.react*e.side*.18);
    colour(s,M.arm,slot*2,outfit); colour(s,M.arm,slot*2+1,outfit);
    if (e.cap) { pose(s,M.headwear,slot,p.x,headY+h*.095,p.z,yaw,h*.53,h*.53,h*.53); colour(s,M.headwear,slot,e.role === 'vendor' ? '#f0ead7' : OUTFIT[(e.outfit+3)%OUTFIT.length]); } else hide(s,M.headwear,slot);
    if(e.umbrella){
      pose(s,M.umbrella,slot,p.x,headY+h*.32,p.z,yaw,h*.78,h*.78,h*.78);
      colour(s,M.umbrella,slot,AWNING[(e.outfit+e.skin)%AWNING.length]);
      pose(s,M.handle,slot,p.x+.16,headY+h*.04,p.z,yaw,1,h*.56,1);
    }else{hide(s,M.umbrella,slot); hide(s,M.handle,slot);}
    return true;
  }
  function drawCart(s, c, slot, now, project) {
    const M = s.M, p = project(c.z, c.x); if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) return false;
    const yaw = Number(p.yaw) || 0, x = p.x, y = p.y, z = p.z, color = AWNING[c.colour], sx = Math.cos(yaw), sz = Math.sin(yaw), lx = -sz*.50, lz = sx*.50;
    pose(s,M.cartBase,slot,x,y+.38,z,yaw,1,1,1); pose(s,M.cartTop,slot,x,y+.74,z,yaw,1,1,1); colour(s,M.cartBase,slot,'#70442c'); colour(s,M.cartTop,slot,c.kind === 'fruit' ? '#48744b' : (c.kind === 'chai' || c.kind === 'tea' ? '#b66e32' : color));
    pose(s,M.cartWheel,slot*2,x+lx,y+.17,z+lz,yaw,1,1,1,0,Math.PI*.5); pose(s,M.cartWheel,slot*2+1,x-lx,y+.17,z-lz,yaw,1,1,1,0,Math.PI*.5); colour(s,M.cartWheel,slot*2,'#252629'); colour(s,M.cartWheel,slot*2+1,'#252629');
    pose(s,M.cartCrate,slot*2,x+sx*.32*c.side,y+1.01,z+sz*.32*c.side,yaw,1,1,1); pose(s,M.cartCrate,slot*2+1,x-sx*.32*c.side,y+1.01,z-sz*.32*c.side,yaw,1,1,1); colour(s,M.cartCrate,slot*2,OUTFIT[c.crate]); colour(s,M.cartCrate,slot*2+1,c.kind === 'spices' ? '#c98726' : OUTFIT[c.crate]);
    if (c.canopy) { pose(s,M.cartCanopy,slot,x+Math.sin(now*.0014+c.phase)*.025,y+2.16,z,yaw,1,1,1); colour(s,M.cartCanopy,slot,color); } else hide(s,M.cartCanopy,slot);
    if(c.canopy)pose(s,M.mast,slot,x,y+1.42,z,yaw,1,1.4,1); else hide(s,M.mast,slot);
    return true;
  }

  function update(THREE, scene, race, now, project) {
    if (!THREE || !scene || !race || typeof project !== 'function') return null;
    if (!S || S.THREE !== THREE || S.scene !== scene) { if (S && S.group.parent) S.group.parent.remove(S.group); S = create(THREE, scene); clearSlots(S, 0, 0); }
    const stage = String((race.stage && race.stage.id) || 'default').toLowerCase();
    const length = Math.max(400, Number(race.track && race.track.length) || Number(race.track && race.track.N) * 2.4 || 2400);
    if (S.stage !== stage || Math.abs(S.length-length) > 1) layout(S, race);
    const playerZ = Number(race.player && race.player.z) || 0; let ps = 0, cs = 0;
    // Matrix pool is intentionally capped; all other generated life is cheap data.
    for (let i = 0; i < S.people.length && ps < PEOPLE_CAP; i++) { const e = S.people[i], d = relative(e.z,playerZ,length); if (d >= -52 && d <= 285 && drawPerson(S,e,ps,race,now,project)) ps++; }
    for (let i = 0; i < S.carts.length && cs < CART_CAP; i++) { const c = S.carts[i], d = relative(c.z,playerZ,length); if (d >= -58 && d <= 300 && drawCart(S,c,cs,now,project)) cs++; }
    clearSlots(S, ps, cs); commit(S); return { people: ps, carts: cs, group: S.group };
  }
  function reset() { if (!S) return; S.stage = ''; S.people.length = S.carts.length = 0; clearSlots(S,0,0); commit(S); }
  function dispose() { if (!S) return; if (S.group.parent) S.group.parent.remove(S.group); S.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); S = null; }
  root.StreetLife = { update, reset, dispose };
})(typeof window !== 'undefined' ? window : globalThis);
