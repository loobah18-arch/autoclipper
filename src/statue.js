// The statue — a giant mossy stone knight with gold eyes, gold cracks, and a shoe habit.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeStone, makeShadowBlob } from './tex.js';

export function buildStatue(G) {
  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);

  const stone = new THREE.MeshStandardMaterial({ map: makeStone(31), color: 0x7a85aa, roughness: 0.95, metalness: 0.04 });
  const stoneDark = new THREE.MeshStandardMaterial({ map: makeStone(47), color: 0x566086, roughness: 0.97, metalness: 0.04 });
  const moss = new THREE.MeshStandardMaterial({ color: 0x3f7a4a, roughness: 1.0 });
  const socketMat = new THREE.MeshStandardMaterial({ color: 0x161a2c, roughness: 0.9 });
  const crackMat = new THREE.MeshStandardMaterial({ color: 0xffb238, emissive: 0xff8c1a, emissiveIntensity: 1.4, roughness: 0.4 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffb022, toneMapped: false });
  const eyeCoreMat = new THREE.MeshBasicMaterial({ color: 0xffd467, toneMapped: false });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0xe83030, roughness: 0.4, metalness: 0.12, emissive: 0xff2418, emissiveIntensity: 1.5 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf2eee4, roughness: 0.7, emissive: 0x554433, emissiveIntensity: 0.25 });
  const sackMat = new THREE.MeshStandardMaterial({ color: 0x6c4a2c, roughness: 0.95 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xc9a465, roughness: 0.9 });

  const rbox = (w, h, d, rad, mat) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rad), mat);

  // ---- legs (pivot at hip) ------------------------------------------------
  function makeLeg(side) {
    const leg = new THREE.Group();
    leg.position.set(0.57 * side, 2.05, 0);
    const limb = rbox(0.82, 1.88, 0.92, 0.16, stone);
    limb.position.set(0, -0.93, 0);
    leg.add(limb);
    const knee = rbox(0.88, 0.42, 0.42, 0.14, stoneDark);
    knee.position.set(0, -1.0, 0.42);
    leg.add(knee);
    const foot = rbox(0.94, 0.44, 1.28, 0.14, stoneDark);
    foot.position.set(0, -1.83, 0.17);
    leg.add(foot);
    // glowing crack down the shin
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.05), crackMat);
    crack.position.set(0.12 * side, -0.72, 0.47);
    crack.rotation.z = 0.35 * side;
    leg.add(crack);
    // moss on the calf
    const m = rbox(0.36, 0.28, 0.2, 0.08, moss);
    m.position.set(-0.2 * side, -1.3, 0.45);
    leg.add(m);
    // 1:1 replica of Mika's boots, statue sized — hidden until the statue steals them
    const boots = new THREE.Group();
    boots.position.set(0, -1.78, 0.18);
    const bUpper = rbox(1.12, 0.72, 1.2, 0.18, bootMat);
    bUpper.position.set(0, 0.08, 0.0);
    boots.add(bUpper);
    const bToe = rbox(1.16, 0.52, 0.72, 0.16, bootMat);
    bToe.position.set(0, -0.06, 0.52);
    boots.add(bToe);
    const bSole = rbox(1.22, 0.15, 1.86, 0.06, soleMat);
    bSole.position.set(0, -0.34, 0.3);
    boots.add(bSole);
    const bCuff = rbox(1.24, 0.22, 1.28, 0.08, bootMat);
    bCuff.position.set(0, 0.45, 0.0);
    boots.add(bCuff);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({
      map: G.glow, color: 0xff3a2a, blending: THREE.AdditiveBlending,
      depthWrite: false, transparent: true, opacity: 0.85,
    }));
    gl.position.set(0, -0.02, 0.55);
    gl.scale.set(3.4, 2.4, 1);
    boots.add(gl);
    boots.userData.glow = gl;
    boots.visible = false;
    leg.add(boots);
    rig.add(leg);
    return { group: leg, boots };
  }
  const legR = makeLeg(1);
  const legL = makeLeg(-1);

  // ---- pelvis -------------------------------------------------------------
  const pelvis = rbox(2.15, 0.72, 1.3, 0.2, stoneDark);
  pelvis.position.set(0, 2.2, 0);
  rig.add(pelvis);

  // ---- torso --------------------------------------------------------------
  const torso = new THREE.Group();
  torso.position.set(0, 2.15, 0);
  rig.add(torso);
  const chest = rbox(2.4, 1.98, 1.38, 0.28, stone);
  chest.position.set(0, 0.95, 0);
  torso.add(chest);
  const belt = rbox(2.5, 0.3, 1.48, 0.12, stoneDark);
  belt.position.set(0, 0.1, 0);
  torso.add(belt);
  const buckle = rbox(0.42, 0.42, 0.12, 0.08, stoneDark);
  buckle.position.set(0, 0.1, 0.76);
  torso.add(buckle);
  // gold cracks across the chest
  const crackDefs = [
    [-0.5, 1.2, 0.7, 0.055, 0.82, 0.42],
    [-0.66, 0.72, 0.7, 0.05, 0.5, -0.25],
    [0.5, 0.92, 0.7, 0.05, 0.68, -0.48],
    [0.32, 1.42, 0.705, 0.3, 0.045, 0.12],
    [-0.86, 0.52, 0.7, 0.045, 0.42, 0.6],
    [0.88, 1.46, 0.69, 0.04, 0.38, -0.55],
  ];
  for (const [x, y, z, w, h, rot] of crackDefs) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), crackMat);
    c.position.set(x, y, z);
    c.rotation.z = rot;
    torso.add(c);
  }
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: G.glow, color: 0xff9a2e, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, opacity: 0.22,
  }));
  coreGlow.position.set(0, 1.0, 0.82);
  coreGlow.scale.set(2.4, 2.0, 1);
  torso.add(coreGlow);

  // stolen-item props (scarf / phone episodes; boots ride on the legs instead)
  const scarfProp = new THREE.Group();
  const scarfMatS = new THREE.MeshStandardMaterial({ color: 0xf5b62a, roughness: 0.8, emissive: 0x3a2600, emissiveIntensity: 0.35 });
  const scarfWrap = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.18, 10, 24), scarfMatS);
  scarfWrap.rotation.x = Math.PI / 2;
  scarfWrap.position.set(0, 1.94, 0.02);
  scarfProp.add(scarfWrap);
  const scarfTailS = rbox(0.46, 1.15, 0.2, 0.09, scarfMatS);
  scarfTailS.position.set(0.38, 1.28, 0.74);
  scarfTailS.rotation.z = 0.1;
  scarfProp.add(scarfTailS);
  scarfProp.visible = false;
  torso.add(scarfProp);
  const phoneProp = new THREE.Group();
  const phoneFrame = rbox(0.62, 0.98, 0.1, 0.05, new THREE.MeshStandardMaterial({ color: 0x14161f, roughness: 0.35, metalness: 0.4 }));
  phoneProp.add(phoneFrame);
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.84),
    new THREE.MeshBasicMaterial({ color: 0xaee9ff, toneMapped: false }));
  phoneScreen.position.z = 0.06;
  phoneProp.add(phoneScreen);
  const phoneGlowS = new THREE.Sprite(new THREE.SpriteMaterial({
    map: G.glow, color: 0x7fd8ff, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, opacity: 0.7,
  }));
  phoneGlowS.position.set(0, 0, 0.3);
  phoneGlowS.scale.set(2.1, 2.9, 1);
  phoneProp.add(phoneGlowS);
  phoneProp.position.set(0, 1.05, 0.8);
  phoneProp.rotation.x = -0.12;
  phoneProp.visible = false;
  torso.add(phoneProp);

  // mossy shoulder patches
  const mossDefs = [
    [-1.28, 1.98, 0.1, 0.6, 0.16, 0.72],
    [1.05, 0.45, 0.55, 0.42, 0.22, 0.26],
    [-0.95, 0.32, -0.6, 0.5, 0.2, 0.4],
  ];
  for (const [x, y, z, w, h, d] of mossDefs) {
    const m = rbox(w, h, d, 0.07, moss);
    m.position.set(x, y, z);
    torso.add(m);
  }
  // pauldrons
  for (const side of [-1, 1]) {
    const pauldron = rbox(1.02, 0.6, 1.12, 0.16, stoneDark);
    pauldron.position.set(1.26 * side, 1.74, 0);
    torso.add(pauldron);
  }

  // ---- arms (pivot at shoulders, in torso space) --------------------------
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(1.44 * side, 1.62, 0);
    torso.add(shoulder);
    const upper = rbox(0.66, 1.22, 0.76, 0.16, stone);
    upper.position.set(0, -0.56, 0);
    shoulder.add(upper);
    const fore = new THREE.Group();
    fore.position.set(0, -1.08, 0);
    shoulder.add(fore);
    const forearm = rbox(0.62, 1.08, 0.72, 0.15, stone);
    forearm.position.set(0, -0.5, 0);
    fore.add(forearm);
    const hand = rbox(0.68, 0.58, 0.82, 0.16, stoneDark);
    hand.position.set(0, -1.16, 0.02);
    fore.add(hand);
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.5, 0.04), crackMat);
    crack.position.set(0.14 * side, -0.46, 0.37);
    crack.rotation.z = 0.3 * side;
    fore.add(crack);
    return { shoulder, fore, hand };
  }
  const armR = makeArm(1);
  const armL = makeArm(-1);
  // twitchy stone index finger on the right hand
  const finger = new THREE.Group();
  finger.position.set(0.16, -1.32, 0.3);
  const fingerMesh = rbox(0.24, 0.72, 0.24, 0.09, stoneDark);
  fingerMesh.position.set(0, -0.31, 0);
  finger.add(fingerMesh);
  const tipGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: G.glow, color: 0xffb02a, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, opacity: 0.5,
  }));
  tipGlow.position.set(0, -0.68, 0.1);
  tipGlow.scale.set(0.7, 0.7, 1);
  finger.add(tipGlow);
  armR.fore.add(finger);

  // ---- head (pivot at neck base, in torso space) --------------------------
  const head = new THREE.Group();
  head.position.set(0, 2.0, 0);
  torso.add(head);
  const skull = rbox(1.58, 1.42, 1.52, 0.26, stone);
  skull.position.set(0, 0.78, 0);
  head.add(skull);
  const crownSlab = rbox(1.74, 0.3, 1.66, 0.11, stoneDark);
  crownSlab.position.set(0, 1.56, 0);
  head.add(crownSlab);
  const browRidge = rbox(1.68, 0.26, 0.42, 0.1, stoneDark);
  browRidge.position.set(0, 1.16, 0.7);
  head.add(browRidge);
  const jaw = rbox(1.46, 0.36, 0.34, 0.1, stoneDark);
  jaw.position.set(0, 0.16, 0.68);
  head.add(jaw);
  const nose = rbox(0.28, 0.44, 0.28, 0.08, stoneDark);
  nose.position.set(0, 0.62, 0.78);
  head.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.06), socketMat);
  mouth.position.set(0, 0.33, 0.76);
  head.add(mouth);
  // eye sockets + gold eyes
  const eyes = [];
  const eyeGlows = [];
  for (const side of [-1, 1]) {
    const sock = rbox(0.64, 0.44, 0.16, 0.06, socketMat);
    sock.position.set(0.4 * side, 0.88, 0.73);
    head.add(sock);
    const eye = new THREE.Mesh(new THREE.CircleGeometry(0.185, 26), eyeMat);
    eye.position.set(0.4 * side, 0.88, 0.815);
    eye.scale.set(1.15, 0.82, 1);
    head.add(eye);
    eyes.push(eye);
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), eyeCoreMat);
    core.position.set(0.4 * side, 0.88, 0.82);
    head.add(core);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({
      map: G.glow, color: 0xffb233, blending: THREE.AdditiveBlending,
      depthWrite: false, transparent: true, opacity: 0.7,
    }));
    gl.position.set(0.4 * side, 0.88, 0.9);
    gl.scale.set(0.95, 0.75, 1);
    head.add(gl);
    eyeGlows.push(gl);
  }
  // cracks on the face
  const faceCracks = [
    [0.64, 0.58, 0.765, 0.04, 0.4, -0.42],
    [-0.2, 1.38, 0.75, 0.038, 0.28, 0.5],
    [-0.72, 0.46, 0.755, 0.036, 0.24, 0.3],
  ];
  for (const [x, y, z, w, h, rot] of faceCracks) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), crackMat);
    c.position.set(x, y, z);
    c.rotation.z = rot;
    head.add(c);
  }
  // moss on the head
  const headMoss = rbox(0.62, 0.16, 0.66, 0.07, moss);
  headMoss.position.set(-0.42, 1.72, 0.22);
  head.add(headMoss);
  const headMoss2 = rbox(0.3, 0.42, 0.2, 0.07, moss);
  headMoss2.position.set(0.74, 1.1, -0.2);
  head.add(headMoss2);

  // ---- sack of stolen shoes (only on the run) -----------------------------
  const sack = new THREE.Group();
  sack.position.set(0, 2.9, -1.15);
  const bag = rbox(1.35, 1.35, 0.95, 0.38, sackMat);
  sack.add(bag);
  const neckTie = rbox(0.5, 0.28, 0.36, 0.1, sackMat);
  neckTie.position.set(0, 0.72, 0);
  sack.add(neckTie);
  const rope = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), ropeMat);
  rope.rotation.x = Math.PI / 2;
  rope.position.set(0, 0.78, 0);
  sack.add(rope);
  const shoeCols = [0xff3b30, 0x3fd6ff, 0xffd23f, 0xff5ad1, 0x7dff6b];
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.42;
    const shoe = rbox(0.34, 0.24, 0.58, 0.08, new THREE.MeshStandardMaterial({
      color: shoeCols[i], emissive: shoeCols[i], emissiveIntensity: 0.85, roughness: 0.5,
    }));
    shoe.position.set(Math.sin(a) * 0.5, 0.88 + (i % 2) * 0.14, Math.cos(a) * 0.16);
    shoe.rotation.set(-0.4, a, 0.15 * (i % 2 ? 1 : -1));
    sack.add(shoe);
  }
  const sackGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: G.glow, color: 0xffb347, blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, opacity: 0.5,
  }));
  sackGlow.position.set(0, 0.85, 0.25);
  sackGlow.scale.set(2.6, 2.2, 1);
  sack.add(sackGlow);
  sack.visible = false;
  torso.add(sack);

  // ground shadow sprite (for when he stands off-pedestal)
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 4.2), new THREE.MeshBasicMaterial({
    map: makeShadowBlob(), transparent: true, opacity: 0.65, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  shadow.visible = false;
  group.add(shadow);

  // ---- poses --------------------------------------------------------------
  const state = { pose: 'stand', eyes: 0, fingerTwitch: 0 };
  function baseReset() {
    legR.group.rotation.set(0, 0, 0);
    legL.group.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);
    torso.position.set(0, 2.15, 0);
    armR.shoulder.rotation.set(0.1, 0, -0.14);
    armL.shoulder.rotation.set(0.1, 0, 0.14);
    armR.fore.rotation.set(0.16, 0, 0);
    armL.fore.rotation.set(0.16, 0, 0);
    head.rotation.set(0, 0, 0);
    finger.rotation.set(0, 0, 0);
    sack.visible = false;
  }

  const api = {
    group,
    parts: { head, torso, armR, armL, legR, legL, finger, eyes, eyeGlows, crackMat, eyeMat, sack, shadow, rig },
    setBoots(show) { legR.boots.visible = show; legL.boots.visible = show; },
    setItemProp(name, show) {
      scarfProp.visible = show && name === 'scarf';
      phoneProp.visible = show && name === 'phone';
    },
    setSack(show) { sack.visible = show; },
    setShadow(show) { shadow.visible = show; },
    setPose(name, t, tau = 0) {
      state.pose = name;
      baseReset();
      if (name === 'stand') {
        head.rotation.x = 0.07 + 0.015 * Math.sin(t * 1.4);
        head.rotation.y = 0.05 * Math.sin(t * 0.8);
        torso.rotation.x = 0.01 * Math.sin(t * 1.2);
        armR.shoulder.rotation.x = 0.1 + 0.02 * Math.sin(t * 1.5);
        legR.group.rotation.z = 0.03;
        legL.group.rotation.z = -0.03;
      } else if (name === 'twitch') {
        head.rotation.x = 0.09;
        head.rotation.y = -0.05;
        const amp = Math.max(0, Math.sin(Math.min(1, tau / 0.42) * Math.PI));
        finger.rotation.x = -0.15 - (0.55 + 0.55 * Math.sin(tau * 34)) * amp;
        armR.fore.rotation.x = 0.2 + 0.08 * amp;
      } else if (name === 'flare') {
        const k = Math.min(1, tau / 1.0);
        head.rotation.x = 0.08 + 0.12 * k;
        head.rotation.y = -0.06 * k;
        torso.rotation.x = 0.03 * k;
        armR.shoulder.rotation.z = -0.14 - 0.04 * k;
        armL.shoulder.rotation.z = 0.14 + 0.04 * k;
      } else if (name === 'sit' || name === 'tap') {
        torso.position.set(0, 2.02, 0);
        torso.rotation.x = 0.14;
        legR.group.rotation.x = -0.52;
        legL.group.rotation.x = -0.4;
        legR.group.rotation.z = 0.2;
        legL.group.rotation.z = -0.14;
        armR.shoulder.rotation.set(0.72, 0, -0.34);
        armL.shoulder.rotation.set(0.62, 0, 0.36);
        armR.fore.rotation.set(0.72, 0, -0.12);
        armL.fore.rotation.set(0.78, 0, 0.12);
        if (name === 'tap') {
          const tap = Math.max(0, Math.sin((tau - 0.9) * 5.2));
          legR.group.rotation.x = -0.52 + 0.24 * tap;
        }
        head.rotation.x = 0.12 + 0.03 * Math.sin(t * 1.6);
        head.rotation.y = 0.16 + 0.12 * Math.sin(t * 0.9);
        head.rotation.z = -0.05 + 0.04 * Math.sin(t * 1.1);
      } else if (name === 'run') {
        sack.visible = true;
        const ph = tau * 14.5 + 0.4;
        const stride = 0.95;
        torso.rotation.x = 0.22 + 0.04 * Math.sin(ph * 2);
        torso.position.set(0, 2.15 + 0.12 * Math.abs(Math.sin(ph)), 0);
        legR.group.rotation.x = Math.sin(ph) * stride + 0.15;
        legL.group.rotation.x = -Math.sin(ph) * stride + 0.15;
        legR.group.rotation.z = 0.04;
        legL.group.rotation.z = -0.04;
        armR.shoulder.rotation.set(-Math.sin(ph) * 0.85 + 0.15, 0, -0.28);
        armL.shoulder.rotation.set(Math.sin(ph) * 0.85 + 0.15, 0, 0.28);
        armR.fore.rotation.set(0.9, 0, 0);
        armL.fore.rotation.set(0.9, 0, 0);
        head.rotation.x = -0.06 + 0.03 * Math.sin(ph * 2);
        head.rotation.y = 0;
        sack.rotation.x = -0.3 + 0.25 * Math.sin(ph + 1.2);
        sack.rotation.z = 0.12 * Math.sin(ph);
      }
    },
    setEyes(level, t = 0) {
      state.eyes = level;
      const pulse = 0.92 + 0.08 * Math.sin(t * 7.5);
      const s = (0.4 + level * 0.56) * pulse;
      for (const gl of eyeGlows) {
        gl.scale.set(1.15 * s, 0.85 * s, 1);
        gl.material.opacity = Math.min(0.86, 0.3 + level * 0.34) * (0.9 + 0.1 * Math.sin(t * 9));
        gl.material.color.setHex(level > 0.5 ? 0xffb636 : 0xffa82c);
      }
      crackMat.emissiveIntensity = 0.9 + level * 1.7 + 0.18 * Math.sin(t * 5);
      eyeMat.color.setRGB(1, 0.68 + level * 0.12, 0.11 + level * 0.13);
      eyeCoreMat.color.setRGB(1, 0.82 + level * 0.06, 0.34 + level * 0.12);
    },
  };
  return api;
}
