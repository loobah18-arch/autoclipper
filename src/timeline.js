// The whole 30-second film as a pure function of time: camera, characters, captions, flashes.
import * as THREE from 'three';

export const DURATION = 30.0;
export const MIKA_POS = [0, 0, 5.2];
export const GATE_YAW = Math.atan2(-6.2, 2.4);

const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = x => Math.max(0, Math.min(1, x));
const easeInOut = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOut = u => 1 - Math.pow(1 - u, 3);
const easeIn = u => u * u * u;

// Camera shots. from/to are camera positions, look/lookTo the aim points.
const SHOTS = [
  { id: 'title', t0: 0.0, t1: 2.2, from: [0.5, 3.3, 17.2], to: [0.1, 3.05, 15.7], look: [0, 3.7, 0.5], lookTo: [0, 3.55, 0.5], fov: 46, ease: 'inout' },
  { id: 'wide1', t0: 2.2, t1: 4.6, from: [5.9, 3.0, 13.4], to: [4.7, 2.65, 12.3], look: [0.2, 3.8, 1.2], fov: 46, ease: 'inout' },
  { id: 'ots', t0: 4.6, t1: 6.7, from: [0.34, 1.97, 7.3], to: [0.24, 1.97, 7.05], look: [-0.12, 3.95, 0.5], lookTo: [-0.1, 4.15, 0.5], fov: 60, fovTo: 56, ease: 'inout' },
  { id: 'mikaCU', t0: 6.7, t1: 8.3, from: [0.38, 2.02, 2.55], to: [0.24, 2.0, 2.8], look: [0, 1.88, 5.2], fov: 32, ease: 'out' },
  { id: 'statueCU', t0: 8.3, t1: 9.9, from: [2.35, 6.55, 6.6], to: [1.75, 6.3, 5.5], look: [0, 5.82, 0.95], fov: 30, ease: 'inout' },
  { id: 'lowWide', t0: 9.9, t1: 11.3, from: [-3.4, 1.0, 10.2], to: [-2.9, 0.95, 9.6], look: [0.2, 3.3, 0.9], fov: 52, ease: 'inout' },
  { id: 'finger', t0: 11.3, t1: 11.8, from: [2.5, 2.44, 3.15], to: [2.18, 2.38, 2.78], look: [1.3, 2.36, -0.25], fov: 30, ease: 'inout' },
  { id: 'mikaEyes', t0: 11.8, t1: 12.5, from: [0.1, 1.97, 3.5], to: [0.04, 1.94, 3.32], look: [0, 1.88, 5.2], fov: 29, ease: 'out' },
  { id: 'statueEyesCU', t0: 12.5, t1: 13.3, from: [-0.35, 6.08, 4.95], to: [-0.25, 6.04, 4.6], look: [0, 5.86, 0.95], fov: 28, ease: 'inout' },
  { id: 'statueFlare', t0: 13.3, t1: 14.35, from: [0.9, 6.12, 5.25], to: [0.55, 6.04, 4.6], look: [0, 5.86, 0.95], fov: 30, ease: 'in' },
  { id: 'mikaBlink', t0: 14.35, t1: 14.9, from: [0.05, 1.96, 3.44], to: [0.05, 1.96, 3.34], look: [0, 1.88, 5.2], fov: 29, ease: 'inout' },
  { id: 'black', t0: 14.9, t1: 15.15, from: [0.05, 1.96, 3.12], to: [0.05, 1.96, 3.12], look: [0, 1.92, 5.0], fov: 28 },
  { id: 'emptyWide', t0: 15.15, t1: 15.65, from: [3.55, 1.6, 8.95], to: [3.0, 1.5, 8.5], look: [-0.4, 2.45, 2.8], fov: 52, ease: 'out' },
  { id: 'smugWide', t0: 15.65, t1: 17.4, from: [1.9, 1.75, 10.1], to: [1.55, 1.72, 9.65], look: [0, 2.85, 1.4], fov: 45, ease: 'inout' },
  { id: 'smugCU', t0: 17.4, t1: 19.4, from: [-0.55, 2.1, 8.7], to: [-0.36, 2.05, 8.15], look: [0, 1.92, 5.2], fov: 29, ease: 'out' },
  { id: 'socks', t0: 19.4, t1: 21.0, from: [1.1, 0.66, 7.72], to: [0.84, 0.57, 7.38], look: [0, 0.42, 5.2], fov: 35, ease: 'inout' },
  { id: 'gateReveal', t0: 21.0, t1: 22.7, from: [1.25, 0.9, 8.6], to: [1.5, 1.45, 9.1], look: [3.2, 5.4, 0.2], lookTo: [6.0, 10.3, -2.3], fov: 40, fovTo: 48, ease: 'out' },
  { id: 'gateFace', t0: 22.7, t1: 23.95, from: [1.35, 9.7, 2.3], to: [1.65, 9.9, 1.75], look: [5.78, 11.55, -2.24], fov: 30, ease: 'inout' },
  { id: 'gateBoots', t0: 23.95, t1: 25.4, from: [5.3, 8.35, 10.95], to: [4.98, 8.26, 10.55], look: [4.85, 8.2, -1.8], lookTo: [4.85, 8.27, -1.8], fov: 39, ease: 'inout' },
  { id: 'roofRun', t0: 25.4, t1: 26.8, from: [0.2, 4.9, 9.4], to: [-0.3, 5.0, 8.9], look: [0, 12.5, -16.5], fov: 35, ease: 'out' },
  { id: 'hey', t0: 26.8, t1: 27.8, from: [0.12, 2.12, 7.55], to: [0.06, 2.1, 7.35], look: [0, 2.35, 5.2], lookTo: [0, 2.42, 5.2], fov: 46, ease: 'out' },
  { id: 'endcard', t0: 27.8, t1: 30.0, from: [0, 4.6, 10.4], to: [0, 4.75, 10.0], look: [0, 12.4, -16.5], fov: 37, ease: 'inout' },
];

export const CAPTIONS = [
  { t0: 2.35, t1: 4.55, html: 'In this town, nobody<br><span class="em">blinks</span> after dark.' },
  { t0: 4.75, t1: 6.6, html: 'Because the statue<br><span class="em">moves</span> whenever you do.' },
  { t0: 6.85, t1: 8.25, html: 'Mika didn\u2019t<br>believe it.' },
  { t0: 8.45, t1: 9.85, html: 'So she <span class="em">stared</span><br>it down.' },
  { t0: 10.1, t1: 13.15, html: 'One minute\u2026<br>two\u2026 <span class="em">three.</span>' },
  { t0: 13.4, t1: 14.8, html: 'The statue\u2019s eyes<br>went <span class="em">gold.</span>' },
  { t0: 15.75, t1: 17.35, html: 'Then it was<br><span class="em">gone.</span>' },
  { t0: 17.55, t1: 19.4, html: 'Mika laughed.<br>\u201c<span class="em">Coward.</span>\u201d' },
  { t0: 19.5, t1: 21.0, html: 'Then she looked<br><span class="em">down.</span>' },
  { t0: 21.15, t1: 22.65, html: 'And then<br><span class="em">up.</span>' },
  { t0: 22.85, t1: 25.3, html: 'It never wanted<br>her <span class="em">soul.</span>' },
  { t0: 25.55, t1: 26.78, html: 'It wanted her<br><span class="em">sneakers.</span>' },
];

const ROOF_Y = 10.7;
const ROOF_Z = -16.5;
const ROOF_SCALE = 0.85;

export function shotAt(t) {
  for (const s of SHOTS) if (t >= s.t0 && t < s.t1) return s;
  return SHOTS[SHOTS.length - 1];
}

const SHAKES = [
  { t: 14.86, amp: 0.10, decay: 6.5 },
  { t: 15.16, amp: 0.045, decay: 8 },
  { t: 21.05, amp: 0.04, decay: 7 },
  { t: 23.95, amp: 0.03, decay: 9 },
  { t: 25.4, amp: 0.035, decay: 8 },
  { t: 27.8, amp: 0.05, decay: 7 },
];

export function sampleCamera(t) {
  const s = shotAt(t);
  const raw = clamp01((t - s.t0) / (s.t1 - s.t0));
  let u = raw;
  if (s.ease === 'inout') u = easeInOut(raw);
  else if (s.ease === 'out') u = easeOut(raw);
  else if (s.ease === 'in') u = easeIn(raw);
  const a = s.from, b = s.to, la = s.look, lb = s.lookTo || s.look;
  const fovB = s.fovTo ?? s.fov;
  const pos = new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
  const look = new THREE.Vector3(lerp(la[0], lb[0], u), lerp(la[1], lb[1], u), lerp(la[2], lb[2], u));
  const fov = lerp(s.fov, fovB, u);
  // subtle handheld breathing
  pos.x += 0.018 * Math.sin(t * 1.31 + 0.4);
  pos.y += 0.014 * Math.sin(t * 1.73 + 1.1);
  look.x += 0.016 * Math.sin(t * 1.07 + 2.0);
  look.y += 0.012 * Math.sin(t * 1.49 + 0.3);
  // impact shakes
  for (const k of SHAKES) {
    const dt = t - k.t;
    if (dt >= 0 && dt < 1.2) {
      const env = k.amp * Math.exp(-dt * k.decay);
      const sx = Math.sin(dt * 61) * env;
      const sy = Math.cos(dt * 53 + 0.6) * env * 0.8;
      pos.x += sx; pos.y += sy;
      look.x += sx * 0.6; look.y += sy * 0.6;
    }
  }
  return { pos, look, fov, shot: s.id, raw };
}

// Character + overlay state for a given time.
export function sampleState(t) {
  const s = shotAt(t);
  const id = s.id;

  // ---- statue -------------------------------------------------------------
  const statue = {
    mode: 'hidden', pose: 'stand', tau: 0, eyes: 0.2,
    pos: [0, 0.95, 0], rotY: 0, scale: 1, boots: false, sack: false,
  };
  if (t < 14.9) {
    statue.mode = 'pedestal';
    if (id === 'statueCU') {
      statue.pose = 'flare'; statue.tau = t - s.t0;
      statue.eyes = 0.45 + 0.35 * clamp01((t - s.t0) / (s.t1 - s.t0));
    } else if (id === 'statueEyesCU') {
      statue.pose = 'flare'; statue.tau = t - s.t0;
      statue.eyes = 0.6 + 0.3 * clamp01((t - s.t0) / (s.t1 - s.t0));
    } else if (id === 'statueFlare') {
      statue.pose = 'flare'; statue.tau = (t - s.t0) + 1.0;
      statue.eyes = 0.95 + 0.4 * clamp01((t - s.t0) / (s.t1 - s.t0));
    } else if (id === 'finger') {
      statue.pose = 'twitch'; statue.tau = t - s.t0; statue.eyes = 0.45;
    } else if (id === 'mikaBlink' || id === 'black') {
      statue.pose = 'stand'; statue.eyes = 1.25;
    } else {
      const base = id === 'lowWide' ? 0.3 : id === 'mikaEyes' ? 0.4 : 0.18;
      statue.pose = 'stand'; statue.eyes = base + 0.03 * Math.sin(t * 2);
    }
  } else if (t >= 21.0 && t < 25.4) {
    statue.mode = 'gate';
    statue.pos = [6.2, 6.85, -2.4];
    statue.rotY = GATE_YAW;
    statue.scale = 1;
    statue.boots = true;
    if (t < 22.7) {
      statue.pose = 'sit'; statue.tau = t - 21.0; statue.eyes = 0.85 + 0.1 * Math.sin(t * 2.3);
    } else {
      statue.pose = 'tap'; statue.tau = t - 22.7; statue.eyes = 0.95 + 0.1 * Math.sin(t * 2.3);
    }
  } else if (t >= 25.4 && t < 26.8) {
    statue.mode = 'roof';
    const u = clamp01((t - 25.4) / 1.4);
    statue.pos = [-6.6 + u * 11.2, ROOF_Y, ROOF_Z];
    statue.rotY = Math.PI / 2;
    statue.scale = ROOF_SCALE;
    statue.pose = 'run'; statue.tau = t - 25.4; statue.eyes = 0.8;
    statue.boots = true; statue.sack = true;
  } else if (t >= 26.8 && t < 27.8) {
    statue.mode = 'roof';
    const u = clamp01((t - 26.8) / 1.0);
    statue.pos = [1.5 + u * 2.3, ROOF_Y, ROOF_Z];
    statue.rotY = Math.PI / 2;
    statue.scale = ROOF_SCALE;
    statue.pose = 'run'; statue.tau = 1.4 + (t - 26.8); statue.eyes = 0.8;
    statue.boots = true; statue.sack = true;
  } else if (t >= 27.8) {
    statue.mode = 'roof';
    const u = clamp01((t - 27.8) / 2.2);
    statue.pos = [-3.9 + u * 2.9, ROOF_Y, ROOF_Z];
    statue.rotY = Math.PI / 2;
    statue.scale = ROOF_SCALE;
    statue.pose = 'run'; statue.tau = (t - 27.8) + 2.1; statue.eyes = 0.75;
    statue.boots = true; statue.sack = true;
  }

  // ---- Mika ---------------------------------------------------------------
  const mika = {
    pos: MIKA_POS, rotY: Math.PI, pose: 'idle', face: 'determined',
    tau: t - s.t0, boots: true, visible: true,
  };
  if (t >= 15.65) {
    mika.rotY = Math.PI * (1 - easeOut(clamp01((t - 15.65) / 0.24)));
  }
  if (id === 'title') { mika.pose = 'idle'; mika.face = 'determined'; }
  else if (id === 'wide1') { mika.pose = 'stare'; mika.face = 'stare'; }
  else if (id === 'ots') { mika.pose = 'stare'; mika.face = 'stare'; }
  else if (id === 'mikaCU') { mika.pose = 'stare'; mika.face = 'determined'; }
  else if (id === 'lowWide') { mika.pose = 'stare'; mika.face = 'stare'; }
  else if (id === 'mikaEyes') { mika.pose = 'stare'; mika.face = 'determined'; }
  else if (id === 'statueFlare') { mika.pose = 'stare'; mika.face = 'strain'; }
  else if (id === 'mikaBlink') { mika.pose = 'stare'; mika.face = 'closed'; }
  else if (id === 'black') { mika.pose = 'idle'; mika.face = 'closed'; }
  else if (id === 'emptyWide') { mika.pose = 'idle'; mika.face = 'shock'; }
  else if (id === 'smugWide') { mika.pose = 'crossed'; mika.face = 'smug'; }
  else if (id === 'smugCU') {
    if (t < 17.75) { mika.pose = 'crossed'; mika.face = 'smug'; }
    else { mika.pose = 'laugh'; mika.face = 'laugh'; mika.tau = t - 17.75; }
  } else if (id === 'socks') {
    mika.pose = 'lookDown'; mika.face = 'shock'; mika.boots = false;
  } else if (id === 'gateReveal') {
    mika.pose = 'shock'; mika.face = 'shock'; mika.boots = false;
  } else if (id === 'gateFace' || id === 'gateBoots') {
    mika.pose = 'shock'; mika.face = 'shock'; mika.boots = false; mika.visible = false;
  } else if (id === 'roofRun') {
    mika.pose = 'shock'; mika.face = 'shock'; mika.boots = false; mika.visible = false;
  } else if (id === 'hey') {
    mika.pose = 'point'; mika.face = 'angry'; mika.boots = false;
  } else if (id === 'endcard') {
    mika.pose = 'shock'; mika.face = 'shock'; mika.boots = false; mika.visible = false;
  }

  // ---- overlays -----------------------------------------------------------
  const title = clamp01((t - 0.12) / 0.33) * (1 - clamp01((t - 1.95) / 0.2));
  const titleScale = t < 2.2 ? easeOut(clamp01((t - 0.12) / 0.45)) : 1;
  const endcard = clamp01((t - 27.95) / 0.3);
  const endSlide = 1 - easeOut(clamp01((t - 27.95) / 0.45));
  const heyIn = clamp01((t - 26.88) / 0.07) * (1 - clamp01((t - 27.68) / 0.1));
  const heyTau = Math.max(0, t - 26.88);
  const heyScale = 1 + 0.14 * Math.abs(Math.sin(heyTau * 11.5));

  // flash: white-gold blink burst then a black beat before the empty pedestal
  let flash = { color: '#000000', opacity: 0 };
  if (t >= 14.86 && t < 15.0) {
    const u = (t - 14.86) / 0.14;
    flash = { color: '#fff0bf', opacity: Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.95 };
  } else if (t >= 15.0 && t < 15.18) {
    const u = (t - 15.0) / 0.18;
    flash = { color: '#02030a', opacity: 1 - easeIn(u) };
  } else if (t >= 14.9 && t < 15.0) {
    flash = { color: '#02030a', opacity: 0.9 };
  }

  return {
    shot: id,
    chain: t >= 15.05 && t < 22.0,
    mika, statue, flash,
    title, titleScale, endcard, endSlide,
    hey: { opacity: heyIn, scale: heyScale },
    captionT: t,
  };
}

export const NARRATION = [
  { start: 2.35, text: 'In this town, nobody blinks after dark.' },
  { start: 4.75, text: 'Because the statue moves whenever you do.' },
  { start: 6.85, text: "Mika didn't believe it." },
  { start: 8.45, text: 'So she stared it down.' },
  { start: 10.1, text: 'One minute... two... three.' },
  { start: 13.4, text: "The statue's eyes went gold." },
  { start: 15.75, text: 'Then it was gone.' },
  { start: 17.55, text: 'Mika laughed. Coward.' },
  { start: 19.5, text: 'Then she looked down.' },
  { start: 21.15, text: 'And then up.' },
  { start: 22.85, text: 'It never wanted her soul.' },
  { start: 25.55, text: 'It wanted her sneakers.' },
  { start: 27.95, text: 'Every night... new shoes.' },
];
