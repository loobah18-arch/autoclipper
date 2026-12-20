// v2 director: cameras + character acting sampled from the generated SHOTS2 list.
// Same overlay contract as v1 (title/endcard/hey/flash) so main.js can share overlay code.
import * as THREE from 'three';
import * as EP from './episode.js';
const EPISODE = EP.EPISODE;
const SHOTS2 = EP.SHOTS2 || [];
const BEATS = EP.BEATS || { climax: 15, reveal: 21, finale: 27.8 };

const lerp = (a, b, u) => a + (b - a) * u;
const clamp01 = x => Math.max(0, Math.min(1, x));
const easeInOut = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOut = u => 1 - Math.pow(1 - u, 3);

export function castPos(i) {
  const n = EPISODE.cast.length;
  const xs = n === 1 ? [0] : n === 2 ? [-1.05, 1.05] : [-1.85, 0, 1.85];
  return [xs[i] ?? 0, 0, 0];
}

export function shotAt2(t) {
  for (const s of SHOTS2) if (t >= s.t0 && t < s.t1) return s;
  return SHOTS2[SHOTS2.length - 1];
}

function focusInfo(id) {
  const i = EPISODE.cast.findIndex(c => c.id === id);
  if (i < 0) return { x: 0, headY: 1.85 };
  const sc = EPISODE.cast[i].scale ?? 0.7;
  return { x: castPos(i)[0], headY: 2.65 * sc };
}

function camTemplate(shot) {
  const f = focusInfo(shot.focus);
  switch (shot.type) {
    case 'cu':
      return { from: [f.x + 0.55, f.headY + 0.3, 3.2], to: [f.x + 0.28, f.headY + 0.2, 2.75],
               look: [f.x, f.headY - 0.18, 0], fov: 30 };
    case 'reaction':
      return { from: [f.x - 0.75, f.headY + 0.22, 3.7], to: [f.x - 0.5, f.headY + 0.16, 3.25],
               look: [f.x, f.headY - 0.12, 0], fov: 34 };
    case 'two': {
      const xs = EPISODE.cast.map((_, i) => castPos(i)[0]);
      const mid = xs.reduce((a, b) => a + b, 0) / xs.length;
      return { from: [mid - 0.6, 2.05, 7.0], to: [mid + 0.45, 1.95, 6.4],
               look: [mid, 1.5, 0], fov: 42 };
    }
    case 'action':
      return { from: [-3.5, 1.15, 8.4], to: [-2.6, 1.4, 7.5], look: [0, 2.0, 0], fov: 50 };
    default: // wide / title / endcard
      return { from: [-0.5, 2.3, 9.4], to: [0.45, 2.05, 8.7], look: [0, 1.6, 0], fov: 46 };
  }
}

export function sampleCamera2(t) {
  const s = shotAt2(t);
  const raw = clamp01((t - s.t0) / Math.max(0.001, s.t1 - s.t0));
  const u = easeInOut(raw);
  const c = camTemplate(s);
  const pos = new THREE.Vector3(lerp(c.from[0], c.to[0], u), lerp(c.from[1], c.to[1], u), lerp(c.from[2], c.to[2], u));
  const look = new THREE.Vector3(...c.look);
  pos.x += 0.018 * Math.sin(t * 1.31 + 0.4);
  pos.y += 0.014 * Math.sin(t * 1.73 + 1.1);
  look.x += 0.016 * Math.sin(t * 1.07 + 2.0);
  // climax impact shake
  const dt = t - BEATS.climax;
  if (dt >= 0 && dt < 1.2) {
    const env = 0.07 * Math.exp(-dt * 7);
    pos.x += Math.sin(dt * 61) * env;
    pos.y += Math.cos(dt * 53 + 0.6) * env * 0.8;
  }
  return { pos, look, fov: c.fov, shot: s.id, raw };
}

export function sampleState2(t) {
  const s = shotAt2(t);
  const characters = {};
  for (const c of EPISODE.cast) {
    const isSpeaker = c.id === s.speaker && s.speaker !== 'narrator';
    let pose = 'idle', emotion = 'neutral', talking = false;
    if (isSpeaker && (s.type === 'cu' || s.type === 'two' || s.type === 'action')) {
      pose = 'talk'; emotion = s.emotion; talking = true;
    } else if (s.type === 'reaction' && c.id === s.focus) {
      pose = s.emotion === 'laugh' ? 'laugh' : 'shock';
      emotion = s.emotion;
    } else if (s.speaker !== 'narrator' && !isSpeaker) {
      if (s.emotion === 'laugh' || s.emotion === 'happy') { pose = 'laugh'; emotion = 'laugh'; }
      else if (s.emotion === 'angry') { pose = 'stare'; emotion = 'angry'; }
      else if (s.emotion === 'shock' || s.emotion === 'fear') { pose = 'shock'; emotion = 'shock'; }
      else { pose = 'stare'; emotion = 'neutral'; }
    }
    characters[c.id] = { pose, emotion, talking, tau: t - s.t0 };
  }

  const titleEnd = SHOTS2[0].t1;
  const title = clamp01((t - 0.12) / 0.33) * (1 - clamp01((t - (titleEnd - 0.25)) / 0.2));
  const endT = BEATS.finale + 0.15;
  const endcard = clamp01((t - endT) / 0.3);
  const endSlide = 1 - easeOut(clamp01((t - endT) / 0.45));
  const heyIn = clamp01((t - BEATS.reveal) / 0.07) * (1 - clamp01((t - BEATS.reveal - 0.85) / 0.1));
  const heyScale = 1 + 0.14 * Math.abs(Math.sin(Math.max(0, t - BEATS.reveal) * 11.5));

  let flash = { color: '#000000', opacity: 0 };
  const fd = t - BEATS.climax;
  if (fd >= 0 && fd < 0.16) {
    flash = { color: '#fff0bf', opacity: Math.sin(Math.PI * clamp01(fd / 0.16)) * 0.85 };
  }

  return {
    shot: s.id, characters, flash,
    title, titleScale: easeOut(clamp01((t - 0.12) / 0.45)),
    endcard, endSlide,
    hey: { opacity: heyIn, scale: heyScale },
  };
}
