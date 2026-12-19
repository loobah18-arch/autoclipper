// The town plaza: wet cobbles, a rune-ringed pedestal, a clockwork gate, leaning houses, moon.
import * as THREE from 'three';
import { rng, texFrom, makeCobble, makeStone, makeMoon, makeNeon } from './tex.js';

export const LAYOUT = {
  pedestalTop: 0.95,
  gatePos: [6.2, 0, -2.4],
  gateTopY: 8.4,
  moonPos: [-2.0, 19.5, -40],
  plazaRadius: 10.5,
};

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function clockTexture() {
  const c = canvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#0d1028';
  g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
  const grd = g.createRadialGradient(110, 100, 10, 128, 128, 122);
  grd.addColorStop(0, '#fff0c2'); grd.addColorStop(0.7, '#f3cf7a'); grd.addColorStop(1, '#b98a3c');
  g.fillStyle = grd;
  g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2a1c10';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g.lineWidth = i % 3 === 0 ? 8 : 4;
    g.beginPath();
    g.moveTo(128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84);
    g.lineTo(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98);
    g.stroke();
  }
  // hands frozen near midnight
  g.lineCap = 'round';
  g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(-0.22) * 54, 128 - Math.cos(-0.22) * 54); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(5.95) * 80, 128 - Math.cos(5.95) * 80); g.stroke();
  g.fillStyle = '#2a1c10'; g.beginPath(); g.arc(128, 128, 9, 0, Math.PI * 2); g.fill();
  return texFrom(c);
}

function skyTexture() {
  const c = canvas(64, 512), g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0.0, '#04061a');
  grd.addColorStop(0.38, '#0c1238');
  grd.addColorStop(0.62, '#1d1d5c');
  grd.addColorStop(0.8, '#3a2568');
  grd.addColorStop(0.92, '#6b3570');
  grd.addColorStop(1.0, '#20204a');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 512);
  return texFrom(c);
}

function addGlow(parent, glowTex, color, x, y, z, sx, sy, opacity = 1) {
  const m = new THREE.SpriteMaterial({
    map: glowTex, color, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, opacity,
  });
  const s = new THREE.Sprite(m);
  s.position.set(x, y, z);
  s.scale.set(sx, sy ?? sx, 1);
  s.userData.baseOpacity = opacity;
  parent.add(s);
  return s;
}

export function buildWorld(scene, G) {
  const world = { glows: [], sprites: [], updaters: [] };
  const r = rng(20261219);

  scene.fog = new THREE.FogExp2(0x070b26, 0.011);

  // ---- sky & moon ---------------------------------------------------------
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 85),
    new THREE.MeshBasicMaterial({ map: skyTexture(), fog: false, depthWrite: false })
  );
  sky.position.set(0, 26, -48);
  scene.add(sky);

  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  const sr = rng(77);
  for (let i = 0; i < 420; i++) {
    const x = (sr() - 0.5) * 140;
    const y = 6 + sr() * 55;
    const z = -42 - sr() * 20;
    starPos.push(x, y, z);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xd8e2ff, size: 0.42, sizeAttenuation: true, transparent: true, opacity: 0.85,
    map: G.glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  scene.add(stars);

  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(5.1, 48),
    new THREE.MeshBasicMaterial({ map: makeMoon(), fog: false, depthWrite: false })
  );
  moon.position.set(...LAYOUT.moonPos);
  scene.add(moon);
  const moonHalo = addGlow(scene, G.glow, 0xffe7b0, LAYOUT.moonPos[0], LAYOUT.moonPos[1], LAYOUT.moonPos[2] - 1.5, 28, 28, 0.32);
  world.moon = moon;
  world.moonHalo = moonHalo;

  // ---- lights -------------------------------------------------------------
  scene.add(new THREE.HemisphereLight(0x4456cc, 0x181030, 0.66));
  const moonLight = new THREE.DirectionalLight(0x9db4ff, 1.15);
  moonLight.position.set(-12, 22, -10);
  scene.add(moonLight);
  const fillLight = new THREE.DirectionalLight(0x7a5cff, 0.32);
  fillLight.position.set(9, 8, 12);
  scene.add(fillLight);
  const lampL = new THREE.PointLight(0xffb45c, 70, 30, 2.0);
  lampL.position.set(-6.0, 4.9, 2.2);
  scene.add(lampL);
  const lampR = new THREE.PointLight(0xff9a52, 44, 24, 2.0);
  lampR.position.set(4.2, 4.4, 3.6);
  scene.add(lampR);
  const magenta = new THREE.PointLight(0xd050ff, 65, 26, 2.0);
  magenta.position.set(8.5, 4.4, -5.2);
  scene.add(magenta);
  const cyan = new THREE.PointLight(0x3fd6ff, 48, 24, 2.0);
  cyan.position.set(-9.5, 4.0, -4.0);
  scene.add(cyan);
  const goldCore = new THREE.PointLight(0xffcf62, 24, 12, 2.0);
  goldCore.position.set(0, 3.6, 2.0);
  scene.add(goldCore);
  const faceKey = new THREE.PointLight(0xffd28a, 26, 12, 2.0);
  faceKey.position.set(1.2, 6.6, 3.6);
  scene.add(faceKey);
  const mikaKey = new THREE.PointLight(0xffd28a, 36, 13, 2.0);
  mikaKey.position.set(1.7, 3.3, 8.3);
  scene.add(mikaKey);
  world.lights = { moonLight, fillLight, lampL, lampR, magenta, cyan, goldCore, faceKey, mikaKey };

  // ---- ground -------------------------------------------------------------
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({ map: makeCobble(), roughness: 0.3, metalness: 0.2, color: 0xa8b3ea })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // wet neon pools on the cobbles (additive glow decals)
  const pools = [
    [0, 0, 0.8, 0xffc65e, 11, 0.26],
    [-6.0, 3, 2.2, 0xffae55, 9, 0.24],
    [4.2, 3.6, 3.6, 0xff9a52, 8, 0.22],
    [8.5, -5.2, -5.2, 0xd050ff, 12, 0.22],
    [-9.5, -4.0, -4.0, 0x3fd6ff, 11, 0.2],
    [-15, -10, -10, 0x5a4bff, 14, 0.12],
  ];
  for (const [x, y, z, col, size, op] of pools) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({
        map: G.glow, color: col, transparent: true, opacity: op,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.02 + r() * 0.01, z);
    scene.add(p);
  }

  // ---- pedestal -----------------------------------------------------------
  const stoneMat = new THREE.MeshStandardMaterial({ map: makeStone(5), roughness: 0.82, metalness: 0.05, color: 0xb9c2e2 });
  const stoneDark = new THREE.MeshStandardMaterial({ map: makeStone(9), roughness: 0.88, metalness: 0.04, color: 0x8f98bd });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x35523f, roughness: 1.0 });
  const pedestal = new THREE.Group();
  const tiers = [[3.15, 0.30, 0.15], [2.72, 0.30, 0.45], [2.32, 0.35, 0.775]];
  for (const [rad, h, y] of tiers) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad + 0.08, h, 40), stoneMat);
    m.position.y = y;
    pedestal.add(m);
  }
  // rune ring on top
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd15c, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.05, 8, 72), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = LAYOUT.pedestalTop + 0.012;
  pedestal.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.028, 8, 64), ringMat);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = LAYOUT.pedestalTop + 0.012;
  pedestal.add(ring2);
  // little rune ticks around the ring
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.26), ringMat);
    tick.position.set(Math.sin(a) * 1.52, LAYOUT.pedestalTop + 0.02, Math.cos(a) * 1.52);
    tick.rotation.y = a;
    pedestal.add(tick);
  }
  addGlow(pedestal, G.glow, 0xffcf62, 0, 1.25, 0, 8.5, 8.5, 0.22);
  const ringPool = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 7.6),
    new THREE.MeshBasicMaterial({ map: G.glow, color: 0xffc65a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  ringPool.rotation.x = -Math.PI / 2;
  ringPool.position.y = LAYOUT.pedestalTop + 0.02;
  pedestal.add(ringPool);
  // blotchy moss on the pedestal
  for (let i = 0; i < 5; i++) {
    const a = r() * Math.PI * 2, rr = 2.7 + r() * 0.3;
    const moss = new THREE.Mesh(new THREE.BoxGeometry(0.7 + r() * 0.7, 0.12, 0.5 + r() * 0.5), mossMat);
    moss.position.set(Math.sin(a) * rr, 0.5 + r() * 0.15, Math.cos(a) * rr);
    moss.rotation.y = r() * 3;
    pedestal.add(moss);
  }
  scene.add(pedestal);
  world.pedestal = pedestal;

  // swinging broken shackle (appears when the statue vanishes)
  const chain = new THREE.Group();
  chain.position.set(0, 1.02, 0.55);
  const shackleMat = new THREE.MeshStandardMaterial({ color: 0x3c4664, roughness: 0.55, metalness: 0.65 });
  const linkGeo = new THREE.TorusGeometry(0.17, 0.055, 8, 20);
  for (let i = 0; i < 4; i++) {
    const link = new THREE.Mesh(linkGeo, shackleMat);
    link.position.set(0, -i * 0.24, 0.05 * (i % 2));
    link.rotation.y = (i % 2) * Math.PI / 2;
    link.scale.setScalar(1 - i * 0.07);
    chain.add(link);
  }
  const brokenCuff = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.075, 8, 22, Math.PI * 1.45), shackleMat);
  brokenCuff.rotation.set(Math.PI / 2, 0.4, 0.6);
  brokenCuff.position.y = -0.98;
  chain.add(brokenCuff);
  chain.visible = false;
  scene.add(chain);
  world.chain = chain;

  // blob shadow under pedestal
  const pedShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(9.5, 9.5),
    new THREE.MeshBasicMaterial({ map: G.shadow, transparent: true, opacity: 0.75, depthWrite: false })
  );
  pedShadow.rotation.x = -Math.PI / 2;
  pedShadow.position.y = 0.015;
  scene.add(pedShadow);

  // ---- gate / clock arch --------------------------------------------------
  const gate = new THREE.Group();
  const [gx, gy, gz] = LAYOUT.gatePos;
  gate.position.set(gx, gy, gz);
  gate.lookAt(0, 0, 0);
  const pillarGeo = new THREE.BoxGeometry(1.45, 7.4, 1.5);
  for (const sx of [-2.15, 2.15]) {
    const pil = new THREE.Mesh(pillarGeo, stoneDark);
    pil.position.set(sx, 3.7, 0);
    gate.add(pil);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.7, 1.95), stoneMat);
    base.position.set(sx, 0.35, 0);
    gate.add(base);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 1.9), stoneMat);
    cap.position.set(sx, 7.4, 0);
    gate.add(cap);
    for (let i = 0; i < 3; i++) {
      const moss = new THREE.Mesh(new THREE.BoxGeometry(0.4 + r() * 0.4, 0.3 + r() * 0.5, 0.2), mossMat);
      moss.position.set(sx + (r() - 0.5) * 1.2, 1.2 + r() * 5.5, 0.78);
      gate.add(moss);
    }
    // pillar lantern
    const lampGlow = addGlow(gate, G.glow, 0xffb85a, sx * 0.82, 4.9, 1.0, 2.2, 2.2, 0.85);
    world.glows.push(lampGlow);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false }));
    bulb.position.set(sx * 0.82, 4.9, 0.95);
    gate.add(bulb);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.5, 1.65), stoneMat);
  bridge.position.set(0, 8.1, 0);
  gate.add(bridge);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.28, 1.95), stoneDark);
  cornice.position.set(0, 8.95, 0);
  gate.add(cornice);
  const clockTex = clockTexture();
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.84, 40), new THREE.MeshBasicMaterial({ map: clockTex }));
  clock.position.set(0, 8.1, 0.84);
  gate.add(clock);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.08, 8, 40), new THREE.MeshStandardMaterial({ color: 0x3a2a14, roughness: 0.5, metalness: 0.6 }));
  clockRim.position.set(0, 8.1, 0.86);
  gate.add(clockRim);
  const clockGlow = addGlow(gate, G.glow, 0xffd88a, 0, 8.1, 1.05, 4.4, 4.4, 0.34);
  world.glows.push(clockGlow);
  // hanging lanterns under the bridge
  for (const sx of [-1.45, 1.45]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffcf7a, toneMapped: false }));
    bulb.position.set(sx, 6.9, 0.7);
    gate.add(bulb);
    const gl = addGlow(gate, G.glow, 0xffb45a, sx, 6.9, 0.78, 2.4, 2.4, 0.8);
    world.glows.push(gl);
  }
  scene.add(gate);
  world.gate = gate;

  // ---- houses in a ring ----------------------------------------------------
  const winLit = new THREE.MeshBasicMaterial({ color: 0xffc56e });
  const winDim = new THREE.MeshBasicMaterial({ color: 0x243063 });
  const winWarm2 = new THREE.MeshBasicMaterial({ color: 0xffe2a6 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x151a36, roughness: 0.9 });
  const wallColors = [0x262b58, 0x30264f, 0x1f3054, 0x352a52, 0x233052, 0x2b2350];
  const wallMats = wallColors.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 }));
  const winGeo = new THREE.PlaneGeometry(0.66, 0.94);
  const signSpecs = [
    { a: 2.55, text: 'SHOES', color: '#ff5ad1', w: 3.8 },
    { a: 3.72, text: 'TIME', color: '#57e3ff', w: 3.4 },
    { a: 1.42, text: 'AURA', color: '#ffd45e', w: 3.4 },
    { a: 4.75, text: '24H', color: '#b96bff', w: 3.0 },
    { a: 5.75, text: 'LUCKY', color: '#ff7a6b', w: 3.8 },
  ];
  const MOON_A = Math.atan2(LAYOUT.moonPos[0], LAYOUT.moonPos[2]) + Math.PI * 2; // ~3.19 rad
  const buildings = [];
  const nB = 16;
  for (let i = 0; i < nB; i++) {
    const a = (i / nB) * Math.PI * 2 + (r() - 0.5) * 0.12;
    const rad = 20.0 + r() * 5.0;
    const w = 4.4 + r() * 2.2, d = 3.8 + r() * 1.2;
    let h = 7.2 + r() * 6.4;
    if (Math.abs(a - MOON_A) < 0.8) h = 5.8 + r() * 1.6; // keep the moon clear
    const b = new THREE.Group();
    b.position.set(Math.sin(a) * rad, 0, Math.cos(a) * rad);
    b.lookAt(0, 0, 0);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMats[i % wallMats.length]);
    body.position.y = h / 2;
    b.add(body);
    const rh = 2.2 + r() * 1.4;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) * 0.56, rh, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + rh / 2;
    b.add(roof);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5 + r(), 0.55), roofMat);
    chimney.position.set(w * 0.24, h + rh * 0.55, -d * 0.15);
    b.add(chimney);
    // windows grid on the face toward the plaza
    const cols = Math.max(2, Math.round(w / 1.7));
    const rows = Math.max(2, Math.floor((h - 1.6) / 2.15));
    for (let rr = 0; rr < rows; rr++) {
      for (let cc = 0; cc < cols; cc++) {
        const lit = r() < 0.46;
        const win = new THREE.Mesh(winGeo, lit ? (r() < 0.35 ? winWarm2 : winLit) : winDim);
        win.position.set((cc - (cols - 1) / 2) * (w / cols) * 0.86, 1.9 + rr * 2.15, d / 2 + 0.03);
        b.add(win);
        if (lit && r() < 0.5) {
          const gl = addGlow(b, G.glow, 0xffc370, win.position.x, win.position.y, d / 2 + 0.12, 1.5, 1.7, 0.22);
          world.sprites.push(gl);
        }
      }
    }
    // ground-floor awning strip
    const awningColor = [0xff5ad1, 0x57e3ff, 0xffd45e, 0xa45bff][i % 4];
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.74, 0.16, 0.16),
      new THREE.MeshBasicMaterial({ color: awningColor, toneMapped: false })
    );
    awning.position.set(0, 2.85, d / 2 + 0.16);
    b.add(awning);
    const agl = addGlow(b, G.glow, awningColor, 0, 2.85, d / 2 + 0.3, w * 0.95, 1.8, 0.28);
    world.sprites.push(agl);
    buildings.push({ a, b, d, w, h });
    scene.add(b);
  }
  // neon signs go on the building closest to each requested angle
  for (const s of signSpecs) {
    let best = null, bd = 99;
    for (const bd0 of buildings) {
      const da = Math.abs(Math.atan2(Math.sin(bd0.a - s.a), Math.cos(bd0.a - s.a)));
      if (da < bd) { bd = da; best = bd0; }
    }
    if (!best) continue;
    const tex = makeNeon(s.text, s.color);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(s.w, s.w / 4),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })
    );
    sign.position.set(0, Math.min(best.h - 1.4, 5.4), best.d / 2 + 0.24);
    best.b.add(sign);
    const sglow = addGlow(best.b, G.glow, s.color, 0, sign.position.y, best.d / 2 + 0.4, s.w * 1.25, s.w * 0.7, 0.24);
    world.glows.push(sglow);
    s.sign = sign; s.glow = sglow;
  }
  // far skyline silhouettes (cheap boxes + fog), kept away from the moon
  const farMat = new THREE.MeshBasicMaterial({ color: 0x131a3e });
  for (let i = 0; i < 16; i++) {
    const a = 0.75 + (i / 16) * (Math.PI * 2 - 1.5) + (r() - 0.5) * 0.1;
    if (Math.abs(Math.atan2(Math.sin(a - MOON_A), Math.cos(a - MOON_A))) < 0.55) continue;
    const rad = 31 + r() * 9;
    const w = 5 + r() * 5, h = 10 + r() * 5;
    const bb = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.8), farMat);
    bb.position.set(Math.sin(a) * rad, h / 2, Math.cos(a) * rad);
    bb.rotation.y = a;
    scene.add(bb);
  }
  // rooftop run silhouettes in front of the moon (for the finale run)
  const roofRunMat = new THREE.MeshBasicMaterial({ color: 0x0b1030 });
  const roofs = new THREE.Group();
  const roofSpec = [
    [-11, 8.4, 6.5], [-5.2, 9.4, 6.0], [1.5, 8.8, 6.8], [8.0, 9.6, 6.2], [13.6, 8.2, 5.8],
  ];
  for (const [x, top, w] of roofSpec) {
    const bodyH = top - 2.0;
    const bx = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, 4), roofRunMat);
    bx.position.set(x, bodyH / 2 + 2.0, -17.5);
    roofs.add(bx);
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(w * 0.62, 2.4, 4), roofRunMat);
    ridge.rotation.y = Math.PI / 4;
    ridge.position.set(x, top + 1.1, -17.5);
    roofs.add(ridge);
    // a couple of tiny lit windows so the roof line reads as town, not a block
    for (let k = 0; k < 2; k++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.62), new THREE.MeshBasicMaterial({ color: 0xffb85e }));
      win.position.set(x - w * 0.22 + k * w * 0.42, top - 2.6, -15.46);
      roofs.add(win);
    }
  }
  scene.add(roofs);
  world.roofRunTop = 10.7;

  // ---- string lights & lamps ----------------------------------------------
  const wireMat = new THREE.LineBasicMaterial({ color: 0x10142e });
  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false });
  const strings = [
    [new THREE.Vector3(-14.0, 10.4, -7.0), new THREE.Vector3(-3.5, 8.6, -11.5), new THREE.Vector3(8.5, 10.2, -6.5)],
    [new THREE.Vector3(-12.5, 11.6, -14.0), new THREE.Vector3(-1.0, 13.0, -16.0), new THREE.Vector3(11.5, 11.2, -13.0)],
  ];
  for (const pts of strings) {
    const curve = new THREE.QuadraticBezierCurve3(...pts);
    const linePts = curve.getPoints(28);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(linePts), wireMat);
    scene.add(line);
    for (let i = 1; i < 14; i++) {
      const p = curve.getPoint(i / 14);
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.copy(p);
      scene.add(bulb);
      const gl = addGlow(scene, G.glow, 0xffc06a, p.x, p.y, p.z, 1.25, 1.25, 0.5);
      world.glows.push(gl);
    }
  }

  // street lamps
  const postMat = new THREE.MeshStandardMaterial({ color: 0x161c3a, roughness: 0.6, metalness: 0.5 });
  const lamps = [[-6.0, 2.2, 5.2], [4.9, 3.4, 4.6]];
  for (const [x, z, h] of lamps) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, h, 10), postMat);
    post.position.set(x, h / 2, z);
    scene.add(post);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.1), postMat);
    arm.position.set(x + 0.4, h + 0.02, z);
    scene.add(arm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffdf9a, toneMapped: false }));
    bulb.position.set(x + 0.82, h - 0.24, z);
    scene.add(bulb);
    const gl = addGlow(scene, G.glow, 0xffb45e, x + 0.82, h - 0.24, z, 3.0, 3.0, 0.85);
    world.glows.push(gl);
  }

  // floating embers / dust motes
  const N = 70;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(N * 3);
  const moteSeeds = [];
  for (let i = 0; i < N; i++) {
    moteSeeds.push({ x: (r() - 0.5) * 22, y: 0.4 + r() * 7.5, z: (r() - 0.5) * 16 + 1, ph: r() * 6.28, sp: 0.25 + r() * 0.5, amp: 0.4 + r() * 1.1 });
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({
    map: G.glow, color: 0xffd28a, size: 0.17, sizeAttenuation: true, transparent: true,
    opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  scene.add(motes);

  // hero blob shadow for Mika (tracks her at ground level)
  const mikaShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.7),
    new THREE.MeshBasicMaterial({ map: G.shadow, transparent: true, opacity: 0.75, depthWrite: false })
  );
  mikaShadow.rotation.x = -Math.PI / 2;
  mikaShadow.position.set(0, 0.025, 5.2);
  scene.add(mikaShadow);
  world.mikaShadow = mikaShadow;
  const statueShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 4.0),
    new THREE.MeshBasicMaterial({ map: G.shadow, transparent: true, opacity: 0.7, depthWrite: false })
  );
  statueShadow.rotation.x = -Math.PI / 2;
  statueShadow.position.set(0, LAYOUT.pedestalTop + 0.03, 0);
  scene.add(statueShadow);
  world.statueShadow = statueShadow;

  // ---- animation ----------------------------------------------------------
  world.update = (t, state = {}) => {
    // gentle flicker of practical lights
    for (let i = 0; i < world.glows.length; i++) {
      const s = world.glows[i];
      const base = s.userData.baseOpacity ?? 0.8;
      s.material.opacity = base * (0.86 + 0.14 * Math.sin(t * 6.3 + i * 1.7) * Math.sin(t * 2.1 + i));
    }
    for (let i = 0; i < world.sprites.length; i++) {
      const s = world.sprites[i];
      const base = s.userData.baseOpacity ?? 0.25;
      s.material.opacity = base * (0.8 + 0.2 * Math.sin(t * 3.1 + i * 2.3));
    }
    if (world.chain.visible) {
      const dt = Math.max(0, t - 15.05);
      const swing = Math.exp(-dt * 1.1) * Math.sin(dt * 7.5);
      world.chain.rotation.z = swing * 0.55;
      world.chain.rotation.x = Math.cos(dt * 6.8) * 0.25 * Math.exp(-dt * 1.3);
    }
    const pos = moteGeo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      const s = moteSeeds[i];
      pos[i * 3] = s.x + Math.sin(t * s.sp + s.ph) * s.amp + 0.12 * Math.sin(t * 1.7 + s.ph * 2);
      pos[i * 3 + 1] = ((s.y + t * 0.22) % 8.5) + 0.3 + 0.15 * Math.sin(t * 0.9 + s.ph);
      pos[i * 3 + 2] = s.z + Math.cos(t * s.sp * 0.8 + s.ph) * s.amp * 0.7;
    }
    moteGeo.attributes.position.needsUpdate = true;
    // moon halo breathing
    world.moonHalo.material.opacity = 0.3 + 0.05 * Math.sin(t * 1.3);
    // star twinkle (subtle via opacity)
    stars.material.opacity = 0.78 + 0.1 * Math.sin(t * 2.2);
    // neon pulse
    for (const s of signSpecs) {
      if (s.glow) s.glow.material.opacity = (s.glow.userData.baseOpacity ?? 0.24) * (0.85 + 0.25 * Math.sin(t * 4.2 + s.a * 3));
    }
    // gold ring glow breathes
    ringPool.material.opacity = 0.26 + 0.07 * Math.sin(t * 2.4);
  };

  return world;
}
