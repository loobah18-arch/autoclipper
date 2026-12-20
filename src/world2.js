// Generated episode worlds: one stage per theme from primitives only.
// buildWorld2(scene, G, {theme, time}) -> { update(t), glows, theme, time }
import * as THREE from 'three';
import { rng, makeNeon } from './tex.js';

const PAL = {
  plaza:  { ground: 0x59638f, night: 0x0a0e2c, dusk: 0x2c1e4a, day: 0x87b5dd, hemiGround: 0x2a2440 },
  beach:  { ground: 0xc9a86a, night: 0x0a1230, dusk: 0x34204e, day: 0x7fc4e8, hemiGround: 0x6a5a3a },
  forest: { ground: 0x2e4a34, night: 0x06160e, dusk: 0x1c2c30, day: 0x9fd4a8, hemiGround: 0x1e3324 },
  space:  { ground: 0x3a3f52, night: 0x05060f, dusk: 0x0d0a24, day: 0x2a3050, hemiGround: 0x232838 },
  school: { ground: 0x6a7080, night: 0x0c1226, dusk: 0x3a2440, day: 0x8fc0e8, hemiGround: 0x42404a },
  city:   { ground: 0x33364a, night: 0x0a0c20, dusk: 0x341c3e, day: 0x7aa8d8, hemiGround: 0x2c2c3c },
  desert: { ground: 0xd8b078, night: 0x140f2c, dusk: 0x4a2440, day: 0xf2c078, hemiGround: 0x8a6a44 },
  snow:   { ground: 0xcdd8ee, night: 0x0e1830, dusk: 0x2e2a52, day: 0xaed4f2, hemiGround: 0x8a9ab8 },
};

export function buildWorld2(scene, G, spec) {
  const theme = spec?.theme || 'plaza';
  const time = spec?.time || 'night';
  const pal = PAL[theme] || PAL.plaza;
  const r = rng(1234 + theme.length * 77);
  const group = new THREE.Group();
  const glows = [];
  const animated = [];

  const sky = new THREE.Color(time === 'night' ? pal.night : time === 'dusk' ? pal.dusk : pal.day);
  scene.background = sky;
  scene.fog = new THREE.Fog(sky.clone(), time === 'day' ? 30 : 20, time === 'day' ? 80 : 58);

  const hemi = new THREE.HemisphereLight(sky.clone().lerp(new THREE.Color(0xffffff), 0.35),
    pal.hemiGround, time === 'day' ? 0.95 : 0.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(
    time === 'day' ? 0xffe8b8 : time === 'dusk' ? 0xffb078 : 0xbcd0ff,
    time === 'day' ? 1.7 : time === 'dusk' ? 1.0 : 0.65);
  sun.position.set(-7, 13, 7);
  scene.add(sun);
  const warm1 = new THREE.PointLight(0xffc27a, time === 'night' ? 30 : 8, 16, 2);
  warm1.position.set(-4, 3.4, 3.5);
  scene.add(warm1);
  const warm2 = new THREE.PointLight(0xff9a7a, time === 'night' ? 22 : 6, 15, 2);
  warm2.position.set(4.5, 3, 3);
  scene.add(warm2);

  const std = (c, rough = 0.95, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, ...extra });
  const glowAt = (parent, color, x, y, z, s, op = 0.7) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: G.glow, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op,
    }));
    sp.position.set(x, y, z);
    sp.scale.set(s, s, 1);
    parent.add(sp);
    glows.push(sp);
    return sp;
  };

  // ---- ground ------------------------------------------------------------
  const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 40), std(pal.ground, 1));
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);
  const patchMat = std(new THREE.Color(pal.ground).multiplyScalar(0.82), 1);
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.5 + r() * 1.4, 14), patchMat);
    p.rotation.x = -Math.PI / 2;
    const a = r() * Math.PI * 2, d = 2 + r() * 13;
    p.position.set(Math.cos(a) * d, 0.01 + i * 0.0004, Math.sin(a) * d * 0.8 - 1);
    group.add(p);
  }
  let water = null;
  if (theme === 'beach') {
    water = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), std(0x2a5a8a, 0.3, { metalness: 0.25 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.04, -17);
    group.add(water);
    animated.push((t) => { water.position.y = 0.04 + 0.03 * Math.sin(t * 1.3); });
  }

  // ---- sky body + stars ----------------------------------------------------
  const bodyColor = time === 'day' ? 0xffd76b : time === 'dusk' ? 0xffb877 : 0xf5eeda;
  const body = new THREE.Mesh(new THREE.CircleGeometry(time === 'day' ? 2.2 : 3.1, 36),
    new THREE.MeshBasicMaterial({ color: bodyColor, toneMapped: false, fog: false }));
  body.position.set(theme === 'space' ? 9 : -7, time === 'day' ? 15 : 12.5, -36);
  group.add(body);
  glowAt(group, bodyColor, body.position.x, body.position.y, -35.4, 11, 0.5);
  if (time !== 'day') {
    const n = theme === 'space' ? 700 : 320;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = r() * Math.PI * 2, ph = r() * Math.PI * 0.42;
      const d = 55;
      pos[i * 3] = Math.cos(th) * Math.sin(ph) * d;
      pos[i * 3 + 1] = Math.cos(ph) * d - 4;
      pos[i * 3 + 2] = -Math.abs(Math.sin(th)) * Math.sin(ph) * d - 8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xffffff, size: 0.35, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.85,
    }));
    group.add(stars);
  }

  // ---- prop builders ---------------------------------------------------------
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false });
  function house(w, h, cBody, cRoof) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.6), std(cBody));
    b.position.y = h / 2;
    g.add(b);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, h * 0.5, 4), std(cRoof));
    roof.position.y = h + h * 0.24;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.62);
    g.add(roof);
    const cols = Math.max(1, Math.floor(w / 0.9)), rows = Math.max(1, Math.floor(h / 1.1));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (r() < 0.35) continue;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), winMat);
      win.position.set(-w / 2 + 0.55 + i * 0.9, 0.8 + j * 1.05, 0.81);
      g.add(win);
    }
    return g;
  }
  function palm() {
    const g = new THREE.Group();
    const trunkM = std(0x7a5a3a, 1);
    let x = 0, y = 0, lean = (r() - 0.5) * 0.5;
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.13 - i * 0.02, 0.17 - i * 0.02, 1.3, 7), trunkM);
      seg.position.set(x, y + 0.65, 0);
      seg.rotation.z = lean;
      g.add(seg);
      x += Math.sin(lean) * 1.3 * -1;
      y += 1.25;
    }
    const leafM = std(0x2e8a4a, 0.9);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.2, 5), leafM);
      const a = (i / 6) * Math.PI * 2;
      leaf.position.set(x + Math.cos(a) * 0.8, y + 0.35, Math.sin(a) * 0.8);
      leaf.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
      g.add(leaf);
    }
    return g;
  }
  function pine(snowy) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1, 7), std(0x5a4030));
    trunk.position.y = 0.5;
    g.add(trunk);
    const greens = [0x26543a, 0x2e6344, 0x357052];
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5 - i * 0.38, 1.7, 9), std(greens[i]));
      cone.position.y = 1.5 + i * 1.05;
      g.add(cone);
      if (snowy) {
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.8 - i * 0.2, 0.5, 9), std(0xeef2fa, 1));
        cap.position.y = 2.05 + i * 1.05;
        g.add(cap);
      }
    }
    return g;
  }
  function crystal(color) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.8),
      std(color, 0.25, { emissive: new THREE.Color(color).multiplyScalar(0.7), emissiveIntensity: 0.9 }));
    m.scale.set(0.5, 1.7, 0.5);
    m.position.y = 1.1;
    m.rotation.z = (r() - 0.5) * 0.4;
    g.add(m);
    glowAt(g, color, 0, 1.2, 0, 3.2, 0.4);
    return g;
  }
  function cityBlock() {
    const g = new THREE.Group();
    const w = 2.2 + r() * 1.6, h = 4 + r() * 5;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.8), std(new THREE.Color(0x2c3049).offsetHSL(0, 0, (r() - 0.5) * 0.08)));
    b.position.y = h / 2;
    g.add(b);
    for (let i = 0; i < 14; i++) {
      if (r() < 0.5) continue;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), r() < 0.8 ? winMat : new THREE.MeshBasicMaterial({ color: 0x9fd8ff, toneMapped: false }));
      win.position.set(-w / 2 + 0.4 + r() * (w - 0.8), 0.6 + r() * (h - 1.1), 0.91);
      g.add(win);
    }
    return g;
  }
  function cactus() {
    const g = new THREE.Group();
    const m = std(0x2e7a44, 0.9);
    const main = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 2.2, 10), m);
    main.position.y = 1.1;
    g.add(main);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), m);
    top.position.y = 2.2;
    g.add(top);
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1, 8), m);
      arm.rotation.z = Math.PI / 2.4 * s;
      arm.position.set(s * 0.55, 1.35, 0);
      g.add(arm);
    }
    return g;
  }
  function rock(c = 0x7a7f8c) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + r() * 0.5), std(c, 1));
    m.position.y = 0.3;
    m.scale.y = 0.65;
    m.rotation.set(r(), r() * 3, r());
    const g = new THREE.Group();
    g.add(m);
    return g;
  }
  function lampPost() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3, 8), std(0x2a2d38, 0.6, { metalness: 0.4 }));
    pole.position.y = 1.5;
    g.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false }));
    bulb.position.y = 3.05;
    g.add(bulb);
    glowAt(g, 0xffb85a, 0, 3.05, 0, 2.6, 0.75);
    return g;
  }
  function umbrella(color) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 7), std(0xd8d8e0, 0.5));
    pole.position.y = 1.2;
    pole.rotation.z = 0.25;
    g.add(pole);
    const can = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 10), std(color, 0.85));
    can.position.set(-0.28, 2.45, 0);
    can.rotation.z = 0.25;
    g.add(can);
    return g;
  }

  // ---- backdrop ring ---------------------------------------------------------
  const housesC = [0x4a4a72, 0x5a4460, 0x3d4a68, 0x6a4a58];
  for (let i = 0; i < 14; i++) {
    const x = -17 + i * 2.6 + (r() - 0.5) * 1.2;
    const z = -12.5 - r() * 4.5;
    let prop = null;
    if (theme === 'plaza' || theme === 'snow') {
      prop = house(2 + r() * 1.4, 2.4 + r() * 1.8, housesC[i % 4], theme === 'snow' ? 0xdfe8f5 : 0x2e3247);
    } else if (theme === 'beach') {
      prop = i % 3 === 0 ? palm() : i % 3 === 1 ? umbrella([0xe8507a, 0x2aa8a0, 0xf5b62a][i % 3]) : rock(0x9a8a72);
    } else if (theme === 'forest') {
      prop = i % 4 === 3 ? rock() : pine(false);
    } else if (theme === 'space') {
      prop = i % 3 === 0 ? crystal(0x4ad8ff) : i % 3 === 1 ? crystal(0xb46aff) : rock(0x565e78);
    } else if (theme === 'school') {
      if (i === 0) {
        prop = new THREE.Group();
        const main = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 2), std(0x8a5a48));
        main.position.y = 2.5;
        prop.add(main);
        for (let k = 0; k < 10; k++) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1), winMat);
          win.position.set(-6.8 + k * 1.5, 3.1, 1.01);
          prop.add(win);
        }
        prop.position.set(0, 0, -15);
        group.add(prop);
        continue;
      }
      prop = pine(false);
    } else if (theme === 'city') {
      prop = cityBlock();
    } else if (theme === 'desert') {
      prop = i % 3 === 0 ? cactus() : i % 3 === 1 ? rock(0xa8845c) : null;
      if (!prop) {
        const dune = new THREE.Mesh(new THREE.SphereGeometry(3 + r() * 2, 14, 8), std(0xe0bc84, 1));
        dune.scale.set(1, 0.32, 1);
        dune.position.y = -0.3;
        prop = new THREE.Group();
        prop.add(dune);
      }
    }
    if (!prop) continue;
    prop.position.set(x, 0, z);
    prop.rotation.y = (r() - 0.5) * 0.35;
    const s = 0.9 + r() * 0.5;
    prop.scale.setScalar(s);
    group.add(prop);
  }
  if (theme === 'snow') {
    for (let i = 0; i < 8; i++) {
      const p = pine(true);
      p.position.set(-13 + i * 3.7 + (r() - 0.5), 0, -9 - r() * 3);
      group.add(p);
    }
  }
  if (theme === 'city') {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.5),
      new THREE.MeshBasicMaterial({ map: makeNeon(spec?.signText || 'OPEN', '#ff5fa2'), transparent: true }));
    sign.position.set(-6.5, 4.6, -11.2);
    group.add(sign);
    glowAt(group, 0xff5fa2, -6.5, 4.6, -10.8, 5, 0.5);
  }
  if (theme === 'space') {
    for (let i = 0; i < 7; i++) {
      const c = crystal(i % 2 ? 0x4ad8ff : 0xb46aff);
      c.position.set(-11 + i * 3.6 + (r() - 0.5), 0, -8.5 - r() * 2);
      group.add(c);
    }
  }
  // hero props near stage
  const heroSpots = theme === 'plaza' ? [-3.4, 3.4] : theme === 'beach' ? [-3.8, 3.8] : [-3.2, 3.2];
  for (const hx of heroSpots) {
    const p = theme === 'forest' || theme === 'snow' ? pine(theme === 'snow') : theme === 'space' ? crystal(0x4ad8ff) : lampPost();
    p.position.set(hx, 0, -2.6);
    group.add(p);
  }
  if (theme === 'forest' && time === 'night') {
    const ff = new THREE.Group();
    for (let i = 0; i < 26; i++) {
      const s = glowAt(ff, 0xbfff7a, (r() - 0.5) * 16, 0.5 + r() * 2.2, -3 - r() * 8, 0.35, 0.8);
      s.userData.seed = r() * 10;
    }
    group.add(ff);
    animated.push((t) => {
      for (const s of ff.children) {
        s.position.y += Math.sin(t * 0.9 + s.userData.seed) * 0.0022;
        s.material.opacity = 0.45 + 0.4 * Math.abs(Math.sin(t * 0.7 + s.userData.seed));
      }
    });
  }

  scene.add(group);
  return {
    group, glows, theme, time,
    update(t) {
      for (let i = 0; i < glows.length; i++) {
        const g = glows[i];
        g.material.opacity = g.userData.baseOp !== undefined
          ? g.userData.baseOp * (0.9 + 0.1 * Math.sin(t * 2.4 + i))
          : g.material.opacity;
      }
      for (const fn of animated) fn(t);
    },
  };
}
