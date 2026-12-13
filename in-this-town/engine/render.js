// usage: EP=<episode> node engine/render.js video <out.mp4> [start] [dur]  |  ... stills <dir> t1 t2 ...  |  ... check <dur>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const FPS = 24; const ROOT = path.join(__dirname, '..'); const EP = process.env.EP;
if (!EP) { console.error('set EP=<episode dir name>'); process.exit(1); }
(async () => {
  const [mode, outp, ...rest] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('console', m => console.log('PAGE', m.text()));
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); process.exit(1); });
  await p.route('http://local/**', r => {
    if (new URL(r.request().url()).pathname === '/bundle.js') return r.fulfill({ contentType: 'text/javascript', body: `const EP = '${EP}';\n` + ['engine/core.js', 'engine/fx.js', `episodes/${EP}/shots.js`, 'engine/footer.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n') });
    const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    const ext = path.extname(f); const ct = { '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.wasm': 'application/wasm' }[ext] || 'text/html';
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
    r.fulfill({ path: f, contentType: ct });
  });
  await p.goto('http://local/engine/index.html');
  await p.waitForFunction(() => window.READY === true, null, { timeout: 180000 });
  if (mode === 'check') {
    // pre-render check: sample every 0.25 s, report held props that are not at a hand
    const dur = parseFloat(outp || '60');
    await p.evaluate(() => { window.CHECKING = true; });
    for (let t = 0; t < dur; t += 0.25) await p.evaluate(t => { window.renderAt(t); }, t);
    const log = await p.evaluate(() => window.PROPLOG);
    if (!log.length) console.log('PROPS OK: every held prop is in a hand');
    else { const by = {}; for (const e of log) (by[e.char] = by[e.char] || []).push(e); for (const k in by) console.log(`FLOATING PROP: ${k} at`, by[k].map(e => `${e.t}s (${e.dist})`).join(', ')); process.exitCode = 2; }
    const fl = await p.evaluate(() => window.FACELOG);
    if (!fl.length) console.log('FACES OK: no named face behind a caption');
    else { const sp = []; for (const e of fl) { const l = sp.filter(q => q.char === e.char).pop(); if (l && e.t - l.t1 <= 0.26) { l.t1 = e.t; l.y = Math.max(l.y, e.y); } else sp.push({ char: e.char, t0: e.t, t1: e.t, y: e.y, word: e.word }); }
      sp.sort((a, b) => a.t0 - b.t0); for (const q of sp) console.log(`FACE UNDER CAPTION: ${q.char} ${q.t0}s to ${q.t1}s (face ${q.y}% down, word "${q.word}")`); }
  } else if (mode === 'stills') {
    fs.mkdirSync(outp, { recursive: true });
    for (const ts of rest) {
      const t0 = Date.now();
      const d = await p.evaluate(t => window.renderAt(t), parseFloat(ts));
      fs.writeFileSync(path.join(outp, `t_${ts.padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
      console.log('still', ts, Date.now() - t0, 'ms');
    }
  } else {
    const start = parseFloat(rest[0] || '0'), dur = parseFloat(rest[1] || '60');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', outp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round(dur * FPS); const T0 = Date.now();
    for (let i = 0; i < n; i++) {
      const t = start + i / FPS;
      const d = await p.evaluate(t => window.renderAt(t), t);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 120 === 0) console.log('frame', i, '/', n, ((Date.now() - T0) / 1000).toFixed(0) + 's');
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('done', ((Date.now() - T0) / 1000).toFixed(0) + 's');
  }
  await b.close();
})();
