// Procedural textures — everything is generated in-page from code, no image assets.
import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function texFrom(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function makeGlow() {
  const c = canvas(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0.0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.22, 'rgba(255,255,255,0.72)');
  grd.addColorStop(0.55, 'rgba(255,255,255,0.2)');
  grd.addColorStop(1.0, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeShadowBlob() {
  const c = canvas(128, 128), g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,0.78)');
  grd.addColorStop(0.55, 'rgba(0,0,0,0.4)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function makeCobble() {
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(11);
  g.fillStyle = '#0d1228';
  g.fillRect(0, 0, 512, 512);
  const rows = 7, cols = 7, cell = 512 / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const off = (j % 2) * cell * 0.5;
      const x = i * cell + off - cell * 0.5 + 2, y = j * cell + 2;
      const w = cell - 5, h = cell - 6;
      const base = 34 + r() * 26, b = 66 + r() * 34, gcol = base + 10;
      const rr = 5;
      g.beginPath();
      g.roundRect(x, y, w, h, rr);
      g.fillStyle = `rgb(${Math.round(base + 8)},${Math.round(gcol + 8)},${Math.round(b + 18)})`;
      g.fill();
      const grd = g.createLinearGradient(x, y, x + w * 0.4, y + h);
      grd.addColorStop(0, 'rgba(150,170,235,0.28)');
      grd.addColorStop(0.35, 'rgba(90,110,190,0.05)');
      grd.addColorStop(1, 'rgba(4,6,20,0.45)');
      g.fillStyle = grd;
      g.fill();
      g.strokeStyle = 'rgba(150,170,240,0.18)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x + rr, y + 1);
      g.lineTo(x + w - rr, y + 1);
      g.stroke();
      // wet glints
      if (r() > 0.55) {
        g.fillStyle = 'rgba(180,200,255,0.16)';
        g.beginPath();
        g.ellipse(x + w * (0.25 + r() * 0.5), y + h * (0.25 + r() * 0.5), 9 + r() * 16, 3 + r() * 4, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  return texFrom(c, [10, 10]);
}

export function makeStone(seed = 3) {
  const c = canvas(256, 256), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#6c7594';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v > 0.5 ? `rgba(210,220,250,${0.03 + r() * 0.07})` : `rgba(18,22,44,${0.04 + r() * 0.1})`;
    const s = 1 + r() * 4;
    g.fillRect(r() * 256, r() * 256, s, s);
  }
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = `rgba(16,18,38,${0.25 + r() * 0.25})`;
    g.lineWidth = 1 + r() * 1.6;
    g.beginPath();
    let x = r() * 256, y = r() * 256;
    g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
    g.stroke();
  }
  return texFrom(c, [1, 1]);
}

export function makeMoon() {
  const c = canvas(512, 512), g = c.getContext('2d'), r = rng(23);
  const grd = g.createRadialGradient(240, 230, 20, 256, 256, 256);
  grd.addColorStop(0, '#fffbe8');
  grd.addColorStop(0.55, '#f8e9b8');
  grd.addColorStop(1, '#e9cc84');
  g.fillStyle = grd;
  g.beginPath(); g.arc(256, 256, 254, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 26; i++) {
    const x = 70 + r() * 372, y = 70 + r() * 372, rad = 8 + r() * 42;
    const d = Math.hypot(x - 256, y - 256);
    if (d + rad > 250) continue;
    g.fillStyle = `rgba(180,150,86,${0.06 + r() * 0.1})`;
    g.beginPath(); g.ellipse(x, y, rad, rad * (0.6 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.fill();
  }
  return texFrom(c);
}

export function makeNeon(text, color) {
  const c = canvas(512, 128), g = c.getContext('2d');
  g.clearRect(0, 0, 512, 128);
  g.font = '900 86px "Playfair Display", Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = color;
  g.shadowBlur = 26;
  g.fillStyle = color;
  g.fillText(text, 256, 68);
  g.shadowBlur = 8;
  g.fillStyle = '#fff';
  g.globalAlpha = 0.75;
  g.fillText(text, 256, 68);
  g.globalAlpha = 1;
  return texFrom(c);
}

// ---------------------------------------------------------------------------
// Mika's face: drawn on a transparent 256x256 canvas and laid over her head.
// ---------------------------------------------------------------------------
function drawEye(g, x, y, o) {
  const rx = o.rx ?? 27, ry = o.ry ?? 32;
  const dx = o.pupilDx ?? 0, dy = o.pupilDy ?? 0;
  const pr = o.pupil ?? 13;
  if (o.closed === 'blink' || o.closed === 'happy') {
    g.strokeStyle = '#241812';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    if (o.closed === 'happy') {
      g.arc(x, y + 8, 25, Math.PI * 1.12, Math.PI * 1.88);
    } else {
      g.arc(x, y - 6, 25, Math.PI * 0.14, Math.PI * 0.86);
    }
    g.stroke();
    return;
  }
  g.save();
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = '#fbf7ee';
  g.fillRect(x - 40, y - 45, 80, 90);
  g.fillStyle = '#2a1a12';
  g.beginPath();
  g.ellipse(x + dx, y + dy, pr, pr * 1.06, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#120b08';
  g.beginPath();
  g.ellipse(x + dx, y + dy, pr * 0.55, pr * 0.58, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.beginPath();
  g.ellipse(x + dx - pr * 0.32, y + dy - pr * 0.36, pr * 0.26, pr * 0.3, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // eyelid line at top
  g.strokeStyle = '#241812';
  g.lineWidth = 5;
  g.lineCap = 'round';
  if (o.lid) {
    g.beginPath();
    g.moveTo(x - rx - 2, y - ry + o.lid);
    g.quadraticCurveTo(x, y - ry + o.lid - 7, x + rx + 2, y - ry + o.lid);
    g.stroke();
  } else {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
  }
}

function drawBrow(g, side, inner, outer, thick = 10) {
  // side: -1 left eyebrow (viewer left), +1 right
  g.strokeStyle = '#2a1c17';
  g.lineWidth = thick;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(inner[0], inner[1]);
  g.quadraticCurveTo((inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 - 4, outer[0], outer[1]);
  g.stroke();
}

export function makeFace(expr) {
  const c = canvas(256, 256), g = c.getContext('2d');
  const L = 88, R = 168, EY = 116;
  const skin = '#f0c39c';
  if (expr === 'determined') {
    drawEye(g, L, EY, { rx: 26, ry: 25, lid: 6 });
    drawEye(g, R, EY, { rx: 26, ry: 25, lid: 6 });
    drawBrow(g, -1, [56, 78], [112, 66]);
    drawBrow(g, 1, [200, 78], [144, 66]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(102, 190); g.quadraticCurveTo(128, 184, 156, 190); g.stroke();
  } else if (expr === 'stare') {
    drawEye(g, L, EY, { rx: 28, ry: 34, pupil: 14 });
    drawEye(g, R, EY, { rx: 28, ry: 34, pupil: 14 });
    drawBrow(g, -1, [58, 62], [112, 58]);
    drawBrow(g, 1, [198, 62], [144, 58]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(114, 192); g.quadraticCurveTo(128, 196, 142, 192); g.stroke();
  } else if (expr === 'strain') {
    drawEye(g, L, EY + 4, { rx: 26, ry: 19, lid: 9, pupil: 12 });
    drawEye(g, R, EY + 4, { rx: 26, ry: 19, lid: 9, pupil: 12 });
    drawBrow(g, -1, [56, 74], [112, 58]);
    drawBrow(g, 1, [200, 74], [144, 58]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(102, 194);
    g.quadraticCurveTo(112, 185, 122, 194); g.quadraticCurveTo(132, 203, 142, 194); g.quadraticCurveTo(148, 189, 154, 193);
    g.stroke();
    // sweat drop
    g.fillStyle = 'rgba(160,215,255,0.9)';
    g.beginPath();
    g.moveTo(212, 70);
    g.quadraticCurveTo(224, 92, 212, 102);
    g.quadraticCurveTo(200, 92, 212, 70);
    g.fill();
  } else if (expr === 'closed') {
    drawEye(g, L, EY, { closed: 'blink' });
    drawEye(g, R, EY, { closed: 'blink' });
    drawBrow(g, -1, [58, 68], [112, 64]);
    drawBrow(g, 1, [198, 68], [144, 64]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(108, 192); g.lineTo(148, 192); g.stroke();
  } else if (expr === 'smug') {
    drawEye(g, L, EY + 2, { rx: 27, ry: 21, lid: 14, pupilDx: 4 });
    drawEye(g, R, EY + 2, { rx: 27, ry: 21, lid: 14, pupilDx: 4 });
    drawBrow(g, -1, [56, 60], [112, 66]);
    drawBrow(g, 1, [198, 50], [144, 58]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(100, 194); g.quadraticCurveTo(128, 200, 160, 180); g.stroke();
    // raised brow crease
    g.strokeStyle = 'rgba(180,120,90,0.6)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(178, 70); g.lineTo(186, 78); g.stroke();
  } else if (expr === 'laugh') {
    drawEye(g, L, EY - 2, { closed: 'happy' });
    drawEye(g, R, EY - 2, { closed: 'happy' });
    drawBrow(g, -1, [58, 76], [110, 66]);
    drawBrow(g, 1, [198, 76], [146, 66]);
    g.fillStyle = '#4a1418';
    g.beginPath();
    g.moveTo(92, 176);
    g.quadraticCurveTo(128, 190, 164, 176);
    g.quadraticCurveTo(158, 222, 128, 222);
    g.quadraticCurveTo(98, 222, 92, 176);
    g.fill();
    g.fillStyle = '#fbf7ee';
    g.beginPath();
    g.moveTo(98, 179);
    g.quadraticCurveTo(128, 190, 158, 179);
    g.quadraticCurveTo(128, 196, 98, 179);
    g.fill();
    g.fillStyle = 'rgba(240,120,110,0.45)';
    g.beginPath(); g.ellipse(58, 168, 15, 9, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(198, 168, 15, 9, 0, 0, Math.PI * 2); g.fill();
  } else if (expr === 'shock') {
    drawEye(g, L, EY, { rx: 31, ry: 38, pupil: 7 });
    drawEye(g, R, EY, { rx: 31, ry: 38, pupil: 7 });
    drawBrow(g, -1, [52, 54], [112, 58]);
    drawBrow(g, 1, [204, 54], [144, 58]);
    g.fillStyle = '#38131a';
    g.beginPath();
    g.ellipse(128, 198, 22, 27, 0, 0, Math.PI * 2);
    g.fill();
  } else if (expr === 'angry') {
    drawEye(g, L, EY + 2, { rx: 26, ry: 19, lid: 8, pupil: 12 });
    drawEye(g, R, EY + 2, { rx: 26, ry: 19, lid: 8, pupil: 12 });
    drawBrow(g, -1, [56, 82], [114, 64], 12);
    drawBrow(g, 1, [200, 82], [142, 64], 12);
    g.fillStyle = '#42141a';
    g.beginPath();
    g.moveTo(96, 186); g.quadraticCurveTo(128, 176, 160, 186);
    g.quadraticCurveTo(152, 216, 128, 216);
    g.quadraticCurveTo(104, 216, 96, 186);
    g.fill();
    g.fillStyle = '#fbf7ee';
    g.beginPath();
    g.moveTo(102, 190); g.lineTo(154, 190); g.quadraticCurveTo(128, 198, 102, 190);
    g.fill();
  } else if (expr === 'nervous') {
    drawEye(g, L, EY - 2, { rx: 28, ry: 32, pupil: 11, pupilDy: -9 });
    drawEye(g, R, EY - 2, { rx: 28, ry: 32, pupil: 11, pupilDy: -9 });
    drawBrow(g, -1, [56, 76], [112, 60]);
    drawBrow(g, 1, [200, 76], [144, 60]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(108, 196); g.quadraticCurveTo(118, 188, 128, 196); g.quadraticCurveTo(138, 204, 148, 196);
    g.stroke();
    g.fillStyle = 'rgba(160,215,255,0.85)';
    g.beginPath(); g.ellipse(208, 80, 7, 10, 0, 0, Math.PI * 2); g.fill();
  } else {
    drawEye(g, L, EY, {});
    drawEye(g, R, EY, {});
    drawBrow(g, -1, [58, 68], [112, 64]);
    drawBrow(g, 1, [198, 68], [144, 64]);
    g.strokeStyle = '#3a1c18'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(110, 192); g.lineTo(146, 192); g.stroke();
  }
  return texFrom(c);
}
