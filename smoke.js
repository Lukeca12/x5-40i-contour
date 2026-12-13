// Exercise the real bench endpoints; optional software thumbnails from its image layers.
const fs = require('fs'),
  assert = require('assert'),
  z = require('zlib');
const { Canvas } = require('./dist/x5sim/source/javascript/kit/canvas');
const spec = require('./apps/x5sim/app.json');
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
    values: { condition, speed: 0, rpm: 740, gear: 0, ambient: 18 },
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
(async()=>{
 await set('byMode',false);
 await condition(10);
 await sleep(600);
 for(const [name] of spec.settings[0].options.slice(1)){
  await set('hudLayout', name);
  await sleep(950);
  const {layers,pixels}=await scene();
  console.log(name,layers.length,pixels,layers.every(l=>l.state==='shown'));
  assert(layers.length>0 && layers.every(l=>l.state==='shown') && pixels<16777216);
 }
 await set('hudLayout','off');
 await sleep(650);
 assert.equal((await scene()).layers.length,0);
 console.log('Off OK');
})().catch(e=>{console.error(e);process.exitCode=1})
