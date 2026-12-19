// Frame capture: serve the scene over local HTTP, drive it frame-by-frame in headless Chrome
// (software WebGL, no GPU), save PNG frames for ffmpeg.
// Usage:
//   node capture.mjs --stills 1,3.4,7.5 --out stills
//   node capture.mjs --start-frame 0 --end-frame 149 --fps 30 --out frames
// GL_BACKEND=mesa uses Mesa llvmpipe via ANGLE (stable on Alpine/Android local Chromium);
// the default is Chrome's bundled SwiftShader, what GitHub Actions uses.
import http from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer';

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) args[argv[i].replace(/^--/, '')] = argv[i + 1];
}
const OUT = args.out || 'frames';
const FPS = parseInt(args.fps || '30', 10);
mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.wav': 'audio/wav',
};
const root = process.cwd();
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fp = normalize(join(root, rel));
  if (!fp.startsWith(root) || !existsSync(fp)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {
    'Content-Type': MIME[extname(fp)] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  res.end(readFileSync(fp));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const mesa = process.env.GL_BACKEND === 'mesa';
const launchOpts = {
  headless: true,
  args: [
    '--no-sandbox', '--disable-dev-shm-usage', '--ignore-gpu-blocklist',
    '--window-size=1080,1920',
    ...(mesa
      ? ['--use-gl=angle', '--use-angle=gl-egl']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox']),
  ],
  env: mesa ? { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', EGL_PLATFORM: 'surfaceless' } : process.env,
};
const exe = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
if (exe) launchOpts.executablePath = exe;
const browser = await puppeteer.launch(launchOpts);
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', String(e)));
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle0', timeout: 120000 });
await page.waitForFunction(() => window.__ready === true, { timeout: 180000 });
console.log('scene ready');

async function shoot(t, file) {
  await page.evaluate(tt => window.__setTime(tt), t);
  const buf = await page.screenshot({ type: 'png' });
  writeFileSync(file, buf);
}

const t0 = Date.now();
if (args.stills) {
  let n = 0;
  for (const s of args.stills.split(',')) {
    const t = parseFloat(s);
    n++;
    await shoot(t, join(OUT, `still_${String(n).padStart(2, '0')}.png`));
    console.log(`still t=${t} elapsed=${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
} else {
  const start = parseInt(args['start-frame'] || '0', 10);
  const end = parseInt(args['end-frame'] || '899', 10);
  for (let f = start; f <= end; f++) {
    await shoot(f / FPS, join(OUT, `frame_${String(f).padStart(6, '0')}.png`));
    if ((f - start) % 15 === 0) {
      console.log(`frame ${f} t=${(f / FPS).toFixed(2)}s elapsed=${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
await browser.close();
server.close();
