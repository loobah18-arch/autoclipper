// esha — "In This Town: Never Blink". Every frame is a pure function of time.
import * as THREE from 'three';
import { buildWorld, LAYOUT } from './world.js';
import { buildMika } from './mika.js';
import { buildStatue } from './statue.js';
import { makeGlow, makeShadowBlob } from './tex.js';
import { DURATION, CAPTIONS, sampleCamera, sampleState } from './timeline.js';

const W = 1080, H = 1920, FPS = 30;

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05081d);

const camera = new THREE.PerspectiveCamera(45, W / H, 0.05, 220);

const G = { glow: makeGlow(), shadow: makeShadowBlob() };
const world = buildWorld(scene, G);
const mika = buildMika(G);
const statue = buildStatue(G);

mika.group.position.set(0, 0, 5.2);
scene.add(mika.group);
scene.add(statue.group);

// ---- DOM overlay refs -----------------------------------------------------
const el = {
  flash: document.getElementById('flash'),
  title: document.getElementById('titlecard'),
  end: document.getElementById('endcard'),
  caps: document.getElementById('captions'),
  hey: document.getElementById('hey'),
};

el.title.innerHTML = `
  <div class="tc-kicker">In This Town</div>
  <div class="tc-main">Never<br>Blink</div>
  <div class="tc-rule"></div>
  <div class="tc-sub">a cautionary tale</div>`;

el.end.innerHTML = `
  <div class="ec-main">Every night…<br><em>new shoes.</em></div>
  <div class="ec-title">IN THIS TOWN · NEVER BLINK</div>`;
el.hey.textContent = 'HEY!';

let capIndex = -2;
const capEl = document.createElement('div');
capEl.className = 'cap';
el.caps.appendChild(capEl);

const easeOut = u => 1 - Math.pow(1 - u, 3);
const clamp01 = x => Math.max(0, Math.min(1, x));

function updateOverlays(t, st) {
  // title card
  el.title.style.opacity = st.title.toFixed(3);
  const ts = 0.92 + 0.08 * easeOut(st.titleScale);
  el.title.style.transform = `scale(${ts.toFixed(4)})`;

  // end card
  el.end.style.opacity = st.endcard.toFixed(3);
  el.end.style.transform = `translateY(${(st.endSlide * 46).toFixed(1)}px)`;

  // HEY!
  el.hey.style.opacity = st.hey.opacity.toFixed(3);
  el.hey.style.transform = `scale(${st.hey.scale.toFixed(3)}) rotate(${(-4 + 2 * Math.sin((t - 26.88) * 9)).toFixed(2)}deg)`;

  // flash
  el.flash.style.background = st.flash.color;
  el.flash.style.opacity = st.flash.opacity.toFixed(3);

  // captions (one visible at a time, pops in and fades out)
  let found = -1;
  for (let i = 0; i < CAPTIONS.length; i++) {
    const c = CAPTIONS[i];
    if (t >= c.t0 && t < c.t1) { found = i; break; }
  }
  if (found !== capIndex) {
    capIndex = found;
    if (found >= 0) {
      capEl.innerHTML = CAPTIONS[found].html;
      capEl.style.display = 'block';
    } else {
      capEl.style.display = 'none';
    }
  }
  if (found >= 0) {
    const c = CAPTIONS[found];
    const fadeIn = clamp01((t - c.t0) / 0.08);
    const fadeOut = clamp01((c.t1 - t) / 0.08);
    const op = Math.min(fadeIn, fadeOut);
    const u = easeOut(clamp01((t - c.t0) / 0.16));
    const scale = 1.07 - 0.07 * u;
    const dy = 14 * (1 - u);
    capEl.style.opacity = op.toFixed(3);
    capEl.style.transform = `translateY(${dy.toFixed(2)}px) scale(${scale.toFixed(4)})`;
  }
}

function applyState(t, st) {
  // statue
  const s = st.statue;
  statue.group.visible = s.mode !== 'hidden';
  if (statue.group.visible) {
    statue.group.position.set(s.pos[0], s.pos[1], s.pos[2]);
    statue.group.rotation.set(0, s.rotY, 0);
    statue.group.scale.setScalar(s.scale);
    statue.setBoots(s.boots);
    statue.setSack(s.sack);
    statue.setPose(s.pose, t, s.tau);
    statue.setEyes(s.eyes, t);
  }
  world.statueShadow.visible = s.mode === 'pedestal';

  // Mika
  const m = st.mika;
  mika.group.visible = m.visible;
  if (m.visible) {
    mika.group.position.set(m.pos[0], m.pos[1], m.pos[2]);
    mika.group.rotation.set(0, m.rotY, 0);
    mika.setBoots(m.boots);
    mika.setPose(m.pose, t, m.tau);
    mika.setFace(m.face);
  }
  world.mikaShadow.visible = m.visible;
  world.chain.visible = st.chain;
  world.update(t, st);
}

function frame(t) {
  const cam = sampleCamera(t);
  camera.position.copy(cam.pos);
  camera.lookAt(cam.look);
  if (Math.abs(camera.fov - cam.fov) > 1e-4) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  const st = sampleState(t);
  applyState(t, st);
  updateOverlays(t, st);
  renderer.render(scene, camera);
}

window.__duration = DURATION;
window.__fps = FPS;
window.__setTime = (t) => { frame(Math.max(0, Math.min(DURATION - 1e-4, t))); return true; };

await document.fonts.load('900 100px "Playfair Display"');
await document.fonts.load('700 60px "Playfair Display"');
await document.fonts.load('italic 600 60px "Playfair Display"');
await document.fonts.ready;
frame(0);
window.__ready = true;
window.__dbg = { mika, statue, world, camera, renderer, scene, sampleState };
