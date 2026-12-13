// Exercise the real bench endpoints; optional software thumbnails from its image layers.
const fs = require('fs'),
  assert = require('assert'),
  z = require('zlib');
const { Canvas } = require('./dist/x5bench/source/javascript/kit/canvas');
const spec = require('./apps/x5bench/app.json');
const base = 'http://127.0.0.1:' + (process.env.BENCH_PORT || 8096);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function send(endpoint, body) {
  const res = await fetch(base + '/' + endpoint, { method: 'POST', body: JSON.stringify(body) });
  assert(res.ok);
}
const set = (key, value) => send('setting', { key, value });
const condition = (condition) =>
  send('signals', {
    mode: 'manual',
    values: { condition, speed: 96, rpm: 2800, gear: 5, ambient: 18 },
  });
async function scene() {
  const r = await fetch(base + '/events', { signal: AbortSignal.timeout(3000) });
  const reader = r.body.getReader();
  let text = '';
  try {
    for (;;) {
      text += Buffer.from((await reader.read()).value).toString();
      const line = text
        .split('\n')
        .slice(0, -1)
        .find((l) => l.startsWith('data: {"t":"scene"'));
      if (line) return JSON.parse(line.slice(6));
    }
  } finally {
    await reader.cancel();
  }
}
async function capture(name, layers) {
  const cv = new Canvas(1920, 720);
  cv.fillRect(0, 0, 1920, 720, '#081019');
  if (name === 'atlas') cv.d.set(require('./design/atlas-preview')());
  for (const l of layers.sort((a, b) => a.z - b.z)) {
    const { x, y, w, h } = l;
    if (l.kind === 'image') {
      const res = await fetch(base + '/px?' + new URLSearchParams({ key: l.key, x: 0, y: 0, w, h }));
      const buf = Buffer.from(await res.arrayBuffer());
      assert.equal(buf.length, 4 * w * h);
      for (let i = 0; i < w * h; i++) {
        const a = buf[i * 4 + 3] / 255;
        if (!a) continue;
        const k = ((y + Math.floor(i / w)) * 1920 + x + (i % w)) * 4;
        for (let j = 0; j < 3; j++)
          cv.d[k + j] = Math.round(a * buf[i * 4 + j] + (1 - a) * cv.d[k + j]);
      }
    } else {
      const u = (k) => l.uniforms[k] && l.uniforms[k].v;
      if (!u('u_value')) continue;
      const v = u('u_value')[0],
        c = (u('u_color') || u('u_c1'))
          .map((a) => Math.round(255 * a))
          .slice(0, 3)
          .concat(255);
      if (u('u_sweep')) {
        for (const [f, color] of [
          [1, '#303846'],
          [v, c],
        ]) {
          const end = 225 + 270 * f;
          cv.arc(x + w / 2, y + h / 2, w / 2 - 7, w / 2, 225, Math.min(360, end), color);
          if (end > 360) cv.arc(x + w / 2, y + h / 2, w / 2 - 7, w / 2, 0, end - 360, color);
        }
      } else {
        const n = u('u_segs')[0],
          gap = u('u_gap')[0],
          len = Math.max(w, h) / n;
        for (let j = 0; j < n; j++) {
          const color = j < Math.round(n * v) ? c : '#303846';
          if (w > h) cv.fillRect(x + j * len, y, len - gap, h, color);
          else cv.fillRect(x, y + h - (j + 1) * len, w, len - gap, color);
        }
      }
    }
  }
  fs.writeFileSync('captures/' + name + '-full.png', cv.png());
  const file = {};
  for (const [key, w, h] of [
    ['big', 888, 333],
    ['small', 280, 105],
  ]) {
    const scaled = new Canvas(w, h);
    const step = 1920 / w;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const rgb = [0, 0, 0];
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const off =
              4 *
              (Math.floor((y + (j + 0.5) / 4) * step) * 1920 + Math.floor((x + (i + 0.5) / 4) * step));
            for (let k = 0; k < 3; k++) rgb[k] += cv.d[off + k];
          }
        const dst = 4 * (y * w + x);
        for (let k = 0; k < 3; k++) scaled.d[dst + k] = Math.round(rgb[k] / 16);
        scaled.d[dst + 3] = 255;
      }
    file[key] = { w, h, z: z.deflateSync(scaled.d).toString('base64') };
    if (key === 'big') fs.writeFileSync('captures/' + name + '.png', scaled.png());
  }
  fs.writeFileSync('captures/' + name + '.json', JSON.stringify(file));
}
async function test() {
  fs.mkdirSync('captures', { recursive: true });
  await set('mapInTheme',false);
  await set('nightDim', 'off');
  await set('byMode', false);
  await set('hudLayout', 'off');
  await condition(8);
  await sleep(450);
  assert.equal((await scene()).layers.length, 0);
  await set('hudLayout', 'salon');
  await sleep(500);
  assert.equal((await scene()).layers.length, 0, 'switch-on hold');
  await condition(10);
  await sleep(700);
  for (const [name] of spec.settings.find((s) => s.key === 'hudLayout').options.slice(1)) {
    if(name==='atlas'){
      await send('drive',{value:4});
      await send('signals',{mode:'manual',values:{condition:10,speed:88,rpm:2450,gear:6,ambient:27,mediaTitle:'Ocean Drive'}});
      await sleep(1150);
    }
    await set('hudLayout', name);
    await sleep(680);
    const { layers, pixels } = await scene();
    console.log(name, layers.length, pixels, layers.map((l) => l.state).join(','));
    assert(layers.length > 0 && layers.length <= 8 && pixels < 16 * 1024 * 1024);
    assert(layers.every((l) => l.state === 'shown' && l.y + l.h <= 646 && l.target === 'panel'));
    if (process.argv.includes('--capture') || (name==='atlas' && process.argv.includes('--atlas'))) await capture(name, layers);
  }
  if (process.env.TEST_MAP) {
    const hole = async () => (await scene()).layers.find((l) => l.z === 0).uniforms.u_hole.v;
    await set('mapInTheme', true);
    await sleep(3500);
    assert.deepStrictEqual(await hole(), [0, 0, 1920, 486]);
    const atlas = (await scene()).layers;
    assert.equal(atlas.length,8);
    assert(atlas.every(l=>l.state==='shown'));
    await set('hudLayout','summit');
    await sleep(3500);
    assert.deepStrictEqual(await hole(), [0, 0, 1920, 646]);
    assert(!(await scene()).layers.some((l) => l.w === 920 && l.h === 440));
    await set('mapInTheme', false);
    await sleep(750);
    assert.deepStrictEqual(await hole(), [0, 0, 0, 0]);
    assert((await scene()).layers.some((l) => l.w === 920 && l.h === 440));
    console.log('Map host opened and closed');
  }
  await condition(12);
  await sleep(700);
  assert.equal((await scene()).layers.length, 0, 'shutdown');
  await condition(5);
  await sleep(400);
  assert.equal((await scene()).layers.length, 0, 'off');
  await condition(10);
  await sleep(800);
  assert((await scene()).layers.length > 0);
  await set('hudLayout', 'off');
  await sleep(500);
  assert.equal((await scene()).layers.length, 0);
  console.log('Passed: ignition hold, drive-ready, shutdown, parked, resume and factory Off');
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
