// Parametric blocky character — every episode's cast is built from its spec
// (colors, hair, accessory, scale). Poses shared; faces from tex.js makeFace.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeFace } from './tex.js';

const FACE_MAP = {
  neutral: 'determined', happy: 'laugh', laugh: 'laugh', angry: 'angry',
  shock: 'shock', fear: 'shock', smug: 'smug', sad: 'nervous', determined: 'determined',
};
const FACE_NAMES = ['determined', 'stare', 'strain', 'closed', 'smug', 'laugh', 'shock', 'angry', 'nervous'];

export function buildCharacter(spec, G) {
  const faces = {};
  for (const n of FACE_NAMES) faces[n] = makeFace(n);

  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);
  group.scale.setScalar(spec.scale ?? 0.7);

  const mat = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: r, ...extra });
  const skin = mat(spec.skin, 0.8);
  const top = mat(spec.top);
  const topDark = mat(spec.top, 0.88);
  topDark.color.multiplyScalar(0.75);
  const bottom = mat(spec.bottom, 0.9);
  const shoesM = mat(spec.shoes, 0.5, { metalness: spec.metallic ? 0.7 : 0.05 });
  const hairM = mat(spec.hairColor, 0.72);
  const accM = mat(spec.accessoryColor || spec.top, 0.8);

  const rbox = (w, h, d, rad, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rad), m);

  // ---- shoes / legs / hips --------------------------------------------------
  for (const sx of [-0.28, 0.28]) {
    const shoe = rbox(0.4, 0.26, 0.62, 0.08, shoesM);
    shoe.position.set(sx, 0.15, 0.08);
    rig.add(shoe);
    const sole = rbox(0.43, 0.09, 0.66, 0.03, mat(0xf2f0e8, 0.9));
    sole.position.set(sx, 0.05, 0.1);
    rig.add(sole);
    const leg = rbox(0.32, 0.6, 0.36, 0.08, bottom);
    leg.position.set(sx, 0.84, 0);
    rig.add(leg);
  }
  const hips = rbox(0.86, 0.34, 0.5, 0.12, bottom);
  hips.position.set(0, 1.08, 0);
  rig.add(hips);

  // ---- torso ---------------------------------------------------------------
  const body = new THREE.Group();
  rig.add(body);
  const torsoM = rbox(1.06, 0.98, 0.62, 0.16, top);
  torsoM.position.set(0, 1.66, 0);
  body.add(torsoM);
  const stripe = rbox(1.08, 0.16, 0.64, 0.05, topDark);
  stripe.position.set(0, 1.32, 0);
  body.add(stripe);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.24, 12), skin);
  neck.position.set(0, 2.22, 0);
  body.add(neck);

  // ---- head + hair ------------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 2.26, 0);
  body.add(head);

  // ---- accessory ------------------------------------------------------------
  if (spec.accessory === 'scarf') {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.12, 10, 26), accM);
    wrap.rotation.x = Math.PI / 2;
    wrap.position.set(0, 2.2, 0.02);
    wrap.scale.set(1.08, 0.95, 1);
    body.add(wrap);
    const tail = rbox(0.27, 0.62, 0.15, 0.07, accM);
    tail.position.set(0.28, 1.86, 0.34);
    tail.rotation.x = 0.12;
    body.add(tail);
  } else if (spec.accessory === 'cap') {
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.3, 16), accM);
    capTop.position.set(0, 0.98, 0);
    head.add(capTop);
    const brim = rbox(0.62, 0.08, 0.42, 0.03, accM);
    brim.position.set(0, 0.86, 0.52);
    head.add(brim);
  } else if (spec.accessory === 'glasses') {
    for (const sx of [-0.24, 0.24]) {
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20), mat(0x22242e, 0.4));
      lens.position.set(sx, 0.48, 0.46);
      head.add(lens);
    }
    const bridge = rbox(0.16, 0.05, 0.04, 0.02, mat(0x22242e, 0.4));
    bridge.position.set(0, 0.5, 0.46);
    head.add(bridge);
  } else if (spec.accessory === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.07, 8, 20, Math.PI), accM);
    band.position.set(0, 0.62, 0);
    band.rotation.z = 0;
    head.add(band);
    for (const sx of [-0.52, 0.52]) {
      const cup = rbox(0.16, 0.34, 0.3, 0.06, accM);
      cup.position.set(sx, 0.48, 0);
      head.add(cup);
    }
  }

  // ---- arms -----------------------------------------------------------------
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.64 * side, 2.02, 0);
    const upper = rbox(0.32, 0.54, 0.36, 0.11, top);
    upper.position.set(0, -0.24, 0);
    shoulder.add(upper);
    const fore = new THREE.Group();
    fore.position.set(0, -0.45, 0);
    const sleeve = rbox(0.29, 0.42, 0.33, 0.1, top);
    sleeve.position.set(0, -0.17, 0);
    fore.add(sleeve);
    const hand = rbox(0.29, 0.28, 0.31, 0.09, skin);
    hand.position.set(0, -0.54, 0);
    fore.add(hand);
    shoulder.add(fore);
    body.add(shoulder);
    return { shoulder, fore };
  }
  const armR = makeArm(1);
  const armL = makeArm(-1);

  // ---- head + hair (group created above accessory block) ----------------------
  const headMesh = rbox(0.94, 0.92, 0.86, 0.19, skin);
  headMesh.position.set(0, 0.44, 0);
  head.add(headMesh);
  const faceMat = new THREE.MeshBasicMaterial({ map: faces.determined, transparent: true, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.8), faceMat);
  face.position.set(0, 0.45, 0.447);
  head.add(face);

  const style = spec.hairStyle || 'cap';
  if (style !== 'bald') {
    const top1 = rbox(1.06, 0.34, 0.98, 0.15, hairM);
    top1.position.set(0, 0.86, -0.02);
    head.add(top1);
  }
  if (style === 'bob' || style === 'long') {
    for (const sx of [-0.5, 0.5]) {
      const side = rbox(0.24, style === 'long' ? 1.15 : 0.72, 0.68, 0.1, hairM);
      side.position.set(sx, style === 'long' ? 0.28 : 0.5, 0);
      head.add(side);
    }
    const back = rbox(1.02, style === 'long' ? 1.3 : 0.86, 0.32, 0.12, hairM);
    back.position.set(0, style === 'long' ? 0.22 : 0.48, -0.36);
    head.add(back);
    const fringe = rbox(0.96, 0.22, 0.16, 0.08, hairM);
    fringe.position.set(0, 0.74, 0.42);
    head.add(fringe);
  } else if (style === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), hairM);
    bun.position.set(0, 1.12, -0.08);
    head.add(bun);
    for (const sx of [-0.5, 0.5]) {
      const side = rbox(0.2, 0.5, 0.6, 0.09, hairM);
      side.position.set(sx, 0.56, 0);
      head.add(side);
    }
  } else if (style === 'spiky') {
    for (const [x, z, rz] of [[-0.3, 0, 0.25], [0, 0.05, 0], [0.3, 0, -0.25], [-0.14, -0.25, 0.15], [0.16, -0.2, -0.15]]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.5, 8), hairM);
      spike.position.set(x, 1.08, z);
      spike.rotation.z = rz;
      head.add(spike);
    }
  } else if (style === 'cap') {
    const back = rbox(1.0, 0.5, 0.3, 0.12, hairM);
    back.position.set(0, 0.6, -0.37);
    head.add(back);
  }

  // ---- poses ------------------------------------------------------------------
  let currentFace = 'determined';
  const api = {
    group, rig, spec,
    setFace(name) {
      if (!faces[name] || currentFace === name) return;
      currentFace = name;
      faceMat.map = faces[name];
      faceMat.needsUpdate = true;
    },
    setPose(name, t, tau = 0, emotion = 'neutral', talking = false) {
      const talkBob = talking ? Math.abs(Math.sin(t * 13)) * 0.05 : 0;
      let armRr = [0.02 * Math.sin(t * 1.7), 0, -0.08], armLr = [0.02 * Math.sin(t * 1.7 + 1), 0, 0.08];
      let foreR = [0.08, 0, 0], foreL = [0.08, 0, 0];
      let headR = [0, 0, 0], bodyR = [0, 0, 0], bob = 0.012 * Math.sin(t * 2.2);
      if (name === 'talk') {
        const g = Math.sin(t * 6.5);
        armRr = [0.55 + 0.18 * g, 0, -0.3];
        armLr = [0.3 - 0.12 * g, 0, 0.28];
        foreR = [0.5 + 0.2 * Math.sin(t * 9), 0, 0];
        foreL = [0.35, 0, 0];
        headR = [-0.06 + talkBob * 0.5, 0.05 * Math.sin(t * 3.1), 0];
        bob += talkBob;
      } else if (name === 'stare') {
        armRr = [0.06, 0, -0.16]; armLr = [0.06, 0, 0.16];
        foreR = [0.16, 0, 0]; foreL = [0.16, 0, 0];
        headR = [-0.1 + 0.015 * Math.sin(t * 2.3), 0, 0];
      } else if (name === 'shock') {
        armRr = [0.35, 0, -0.85]; armLr = [0.35, 0, 0.85];
        foreR = [0.9, 0, 0.1]; foreL = [0.9, 0, -0.1];
        headR = [-0.02 + 0.02 * Math.sin(t * 8), 0.06, 0.02];
        bob = 0.02;
      } else if (name === 'laugh') {
        const bounce = Math.abs(Math.sin(tau * 9.2));
        armRr = [1.35, 0.1, 0.15]; armLr = [1.0, 0, 0.55];
        foreR = [1.25, 0, 0.3]; foreL = [0.55, 0, 0.9];
        headR = [-0.16 - 0.1 * bounce, 0, 0.05 * Math.sin(tau * 9.2)];
        bob = 0.045 * bounce;
      } else if (name === 'point') {
        armRr = [0.5, 0, 2.15 + 0.08 * Math.sin(tau * 14)]; armLr = [-0.2, 0, 0.55];
        foreR = [0.06, 0, 0.05]; foreL = [0.5, 0, 0.4];
        headR = [-0.05, 0.16, -0.05];
      } else if (name === 'crossed') {
        armRr = [1.12, 0, -0.5]; armLr = [1.12, 0, 0.5];
        foreR = [0.62, 0, -0.95]; foreL = [0.62, 0, 0.95];
        headR = [-0.12, -0.06, 0.04];
      } else if (name === 'sad') {
        armRr = [0.1, 0, -0.12]; armLr = [0.1, 0, 0.12];
        foreR = [0.2, 0, 0]; foreL = [0.2, 0, 0];
        headR = [0.3, 0, 0];
      }
      armR.shoulder.rotation.set(...armRr);
      armL.shoulder.rotation.set(...armLr);
      armR.fore.rotation.set(...foreR);
      armL.fore.rotation.set(...foreL);
      head.rotation.set(...headR);
      body.rotation.set(...bodyR);
      rig.position.y = bob;
      api.setFace(FACE_MAP[emotion] || 'determined');
    },
    headY: () => 2.7 * (spec.scale ?? 0.7),
  };
  return api;
}
