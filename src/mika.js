// Mika — a blocky girl in a teal rain jacket, yellow scarf... and red boots.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeFace } from './tex.js';

export const MIKA_SCALE = 0.7;

export function buildMika(G) {
  const faces = {};
  const faceNames = ['determined', 'stare', 'strain', 'closed', 'smug', 'laugh', 'shock', 'angry', 'nervous'];
  for (const n of faceNames) faces[n] = makeFace(n);

  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);
  group.scale.setScalar(MIKA_SCALE);

  const skin = new THREE.MeshStandardMaterial({ color: 0xe0a676, roughness: 0.8 });
  const teal = new THREE.MeshStandardMaterial({ color: 0x168f8c, roughness: 0.82 });
  const tealDark = new THREE.MeshStandardMaterial({ color: 0x116866, roughness: 0.85 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xf5b62a, roughness: 0.8, emissive: 0x3a2600, emissiveIntensity: 0.35 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a3154, roughness: 0.9 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1b110e, roughness: 0.72 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xc9cdd9, roughness: 0.9 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xdfe3ee, roughness: 0.95 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0xe02f2f, roughness: 0.45, metalness: 0.1, emissive: 0x5a0808, emissiveIntensity: 0.7 });
  const zipMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.5, metalness: 0.3 });

  const rbox = (w, h, d, rad, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rad), mat);

  // ---- boots & socks ------------------------------------------------------
  const boots = new THREE.Group();
  for (const sx of [-0.28, 0.28]) {
    const boot = new THREE.Group();
    const upper = rbox(0.38, 0.36, 0.44, 0.09, bootMat);
    upper.position.set(0, 0.24, 0.02);
    boot.add(upper);
    const toe = rbox(0.4, 0.24, 0.28, 0.08, bootMat);
    toe.position.set(0, 0.17, 0.26);
    boot.add(toe);
    const sole = rbox(0.43, 0.085, 0.66, 0.03, whiteMat);
    sole.position.set(0, 0.045, 0.1);
    boot.add(sole);
    const cuff = rbox(0.42, 0.12, 0.46, 0.05, whiteMat);
    cuff.position.set(0, 0.42, 0.02);
    boot.add(cuff);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({
      map: G.glow, color: 0xff4030, blending: THREE.AdditiveBlending,
      depthWrite: false, transparent: true, opacity: 0.38,
    }));
    gl.position.set(0, 0.14, 0.3);
    gl.scale.set(1.1, 0.8, 1);
    boot.add(gl);
    boot.position.set(sx, 0, 0);
    boots.add(boot);
    // white socks underneath
    const sock = rbox(0.3, 0.44, 0.34, 0.09, sockMat);
    sock.position.set(sx, 0.42, 0.0);
    rig.add(sock);
    const sockCuff = rbox(0.34, 0.1, 0.38, 0.04, whiteMat);
    sockCuff.position.set(sx, 0.62, 0.0);
    rig.add(sockCuff);
  }
  rig.add(boots);

  // ---- legs / hips --------------------------------------------------------
  for (const sx of [-0.28, 0.28]) {
    const leg = rbox(0.32, 0.58, 0.36, 0.08, pantsMat);
    leg.position.set(sx, 0.86, 0);
    rig.add(leg);
  }
  const hips = rbox(0.86, 0.34, 0.5, 0.12, pantsMat);
  hips.position.set(0, 1.08, 0);
  rig.add(hips);

  // ---- body (jacket + scarf) ---------------------------------------------
  const body = new THREE.Group();
  rig.add(body);
  const jacket = rbox(1.06, 0.98, 0.62, 0.16, teal);
  jacket.position.set(0, 1.66, 0);
  body.add(jacket);
  const zip = rbox(0.065, 0.88, 0.05, 0.02, zipMat);
  zip.position.set(0, 1.66, 0.315);
  body.add(zip);
  const hood = rbox(0.78, 0.32, 0.32, 0.12, tealDark);
  hood.position.set(0, 2.13, -0.26);
  body.add(hood);
  for (const sx of [-0.3, 0.3]) {
    const pocket = rbox(0.26, 0.12, 0.05, 0.02, tealDark);
    pocket.position.set(sx, 1.38, 0.305);
    body.add(pocket);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.24, 12), skin);
  neck.position.set(0, 2.22, 0);
  body.add(neck);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.12, 10, 26), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 2.2, 0.02);
  scarf.scale.set(1.08, 0.95, 1);
  body.add(scarf);
  const scarfTail = new THREE.Group();
  scarfTail.position.set(0.26, 2.16, 0.34);
  const tail = rbox(0.27, 0.62, 0.15, 0.07, scarfMat);
  tail.position.set(0, -0.28, 0.02);
  scarfTail.add(tail);
  const tailTip = rbox(0.29, 0.1, 0.17, 0.04, tealDark);
  tailTip.position.set(0, -0.56, 0.02);
  scarfTail.add(tailTip);
  body.add(scarfTail);

  // ---- arms ---------------------------------------------------------------
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.64 * side, 2.02, 0);
    const upper = rbox(0.32, 0.54, 0.36, 0.11, teal);
    upper.position.set(0, -0.24, 0);
    shoulder.add(upper);
    const fore = new THREE.Group();
    fore.position.set(0, -0.45, 0);
    const sleeve = rbox(0.29, 0.42, 0.33, 0.1, teal);
    sleeve.position.set(0, -0.17, 0);
    fore.add(sleeve);
    const cuff = rbox(0.31, 0.1, 0.35, 0.04, tealDark);
    cuff.position.set(0, -0.36, 0);
    fore.add(cuff);
    const hand = rbox(0.29, 0.28, 0.31, 0.09, skin);
    hand.position.set(0, -0.54, 0);
    fore.add(hand);
    shoulder.add(fore);
    body.add(shoulder);
    return { shoulder, fore };
  }
  const armR = makeArm(1);
  const armL = makeArm(-1);

  // glowing phone in her right hand (the stolen item in phone episodes)
  const phone = new THREE.Group();
  const phoneBody = rbox(0.37, 0.63, 0.08, 0.03, new THREE.MeshStandardMaterial({ color: 0x14161f, roughness: 0.35, metalness: 0.4 }));
  phone.add(phoneBody);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.54),
    new THREE.MeshBasicMaterial({ color: 0xaee9ff, toneMapped: false }));
  screen.position.z = 0.045;
  phone.add(screen);
  const phoneGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: G.glow, color: 0x7fd8ff, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, opacity: 0.75,
  }));
  phoneGlow.position.z = 0.14;
  phoneGlow.scale.set(1.25, 1.65, 1);
  phone.add(phoneGlow);
  phone.position.set(0.04, -0.6, 0.3);
  phone.rotation.x = -0.45;
  phone.visible = false;
  armR.fore.add(phone);

  // ---- head ---------------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 2.26, 0);
  body.add(head);
  const headMesh = rbox(0.94, 0.92, 0.86, 0.19, skin);
  headMesh.position.set(0, 0.44, 0);
  head.add(headMesh);
  // face
  const faceMat = new THREE.MeshBasicMaterial({ map: faces.determined, transparent: true, depthWrite: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.8), faceMat);
  face.position.set(0, 0.45, 0.447);
  head.add(face);
  // hair: top cap, fringe, side bob, back
  const hairTop = rbox(1.06, 0.34, 0.98, 0.15, hairMat);
  hairTop.position.set(0, 0.86, -0.02);
  head.add(hairTop);
  const fringeL = rbox(0.5, 0.24, 0.18, 0.08, hairMat);
  fringeL.position.set(-0.24, 0.72, 0.41);
  fringeL.rotation.z = 0.1;
  head.add(fringeL);
  const fringeR = rbox(0.46, 0.2, 0.18, 0.08, hairMat);
  fringeR.position.set(0.27, 0.73, 0.41);
  fringeR.rotation.z = -0.12;
  head.add(fringeR);
  for (const sx of [-0.5, 0.5]) {
    const side = rbox(0.24, 0.72, 0.68, 0.1, hairMat);
    side.position.set(sx, 0.5, 0.0);
    head.add(side);
  }
  const backHair = rbox(1.02, 0.86, 0.32, 0.12, hairMat);
  backHair.position.set(0, 0.48, -0.36);
  head.add(backHair);

  // ---- pose library -------------------------------------------------------
  const BASE = {
    armR: [0, 0, -0.08], armL: [0, 0, 0.08], foreR: [0.08, 0, 0], foreL: [0.08, 0, 0],
    head: [0, 0, 0], body: [0, 0, 0], scarf: 0.12,
  };
  const POSES = {
    idle: (t, tau) => ({
      armR: [0.02 * Math.sin(t * 1.7), 0, -0.1],
      armL: [0.02 * Math.sin(t * 1.7 + 1), 0, 0.1],
      head: [-0.08 + 0.03 * Math.sin(t * 1.3), 0.06 * Math.sin(t * 0.9), 0],
      body: [0, 0, 0.015 * Math.sin(t * 1.4)],
      bob: 0.012 * Math.sin(t * 2.2),
    }),
    stare: (t, tau) => ({
      armR: [0.06, 0, -0.16], armL: [0.06, 0, 0.16],
      foreR: [0.16, 0, 0], foreL: [0.16, 0, 0],
      head: [-0.2 + 0.015 * Math.sin(t * 2.3), 0.02 * Math.sin(t * 1.1), 0],
      body: [0.03, 0, 0],
      bob: 0.012 * Math.sin(t * 2.4),
    }),
    strain: (t, tau) => {
      const sh = Math.sin(t * 41) * 0.012;
      return {
        armR: [0.1, 0, -0.22], armL: [0.1, 0, 0.22],
        foreR: [0.25, 0, 0], foreL: [0.25, 0, 0],
        head: [-0.12 + sh, 0.02 * Math.sin(t * 37), sh * 2],
        body: [0.06, 0, sh],
        bob: 0.008 * Math.sin(t * 5),
        face: 'strain',
      };
    },
    crossed: (t, tau) => ({
      armR: [1.12, 0, -0.5], armL: [1.12, 0, 0.5],
      foreR: [0.62, 0, -0.95], foreL: [0.62, 0, 0.95],
      head: [-0.12, -0.06, 0.04],
      body: [0, 0, -0.02],
      bob: 0.01 * Math.sin(t * 2.0),
    }),
    laugh: (t, tau) => {
      const bounce = Math.abs(Math.sin(tau * 9.2));
      return {
        armR: [1.35, 0.1, 0.15], armL: [1.0, 0, 0.55],
        foreR: [1.25, 0, 0.3], foreL: [0.55, 0, 0.9],
        head: [-0.16 - 0.1 * bounce, 0.06 * Math.sin(tau * 9.2), 0.05 * Math.sin(tau * 9.2)],
        body: [-0.04 - 0.04 * bounce, 0, 0.02 * Math.sin(tau * 9.2)],
        bob: 0.045 * bounce,
        scarf: 0.1 + 0.2 * bounce,
      };
    },
    shock: (t, tau) => ({
      armR: [0.35, 0, -0.85], armL: [0.35, 0, 0.85],
      foreR: [0.9, 0, 0.1], foreL: [0.9, 0, -0.1],
      head: [-0.02 + 0.02 * Math.sin(t * 8), 0.09 * Math.sin(t * 6), 0.02],
      body: [0, 0, 0],
      bob: 0.02 + 0.008 * Math.sin(t * 9),
    }),
    point: (t, tau) => {
      const bounce = Math.abs(Math.sin(tau * 10.5));
      return {
        armR: [0.5, 0, 2.15 + 0.08 * Math.sin(tau * 14)], armL: [-0.2, 0, 0.55],
        foreR: [0.06, 0, 0.05], foreL: [0.5, 0, 0.4],
        head: [-0.05 - 0.04 * bounce, 0.16, -0.05],
        body: [-0.05 - 0.03 * bounce, 0.1, 0.03],
        bob: 0.05 * bounce,
        scarf: 0.25 + 0.2 * bounce,
      };
    },
    lookDown: (t, tau) => ({
      armR: [0.05, 0, -0.12], armL: [0.05, 0, 0.12],
      head: [0.42, 0, 0],
      body: [0.12, 0, 0],
      bob: 0,
    }),
  };

  let currentFace = 'determined';
  const api = {
    group, rig,
    setFace(name) {
      if (!faces[name] || currentFace === name) return;
      currentFace = name;
      faceMat.map = faces[name];
      faceMat.needsUpdate = true;
    },
    setBoots(show) { boots.visible = show; },
    setScarf(show) { scarf.visible = show; scarfTail.visible = show; },
    setPhone(show) { phone.visible = show; },
    setPose(name, t, tau, faceOverride) {
      const p = (POSES[name] || POSES.idle)(t, tau);
      const base = { ...BASE, ...p };
      armR.shoulder.rotation.set(...base.armR);
      armL.shoulder.rotation.set(...base.armL);
      armR.fore.rotation.set(...base.foreR);
      armL.fore.rotation.set(...base.foreL);
      head.rotation.set(...base.head);
      body.rotation.set(...base.body);
      scarfTail.rotation.x = base.scarf ?? 0.12;
      scarfTail.rotation.z = 0.08 * Math.sin(t * 2.8);
      rig.position.y = base.bob ?? 0;
      api.setFace(faceOverride || p.face || 'determined');
    },
    anchors: {
      head: new THREE.Vector3(0, 1.89, 0),      // world offsets relative to group position, in baked scale
      eyes: new THREE.Vector3(0, 1.93, -0.3),
      feet: new THREE.Vector3(0, 0.2, 0.05),
    },
  };
  return api;
}
