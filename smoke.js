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
function checkTrim(name, layers, enabled) {
 const layout = require('./apps/x5sim/hud/layouts/'+name+'.json');
 const parts = layout.widgets.filter(w=>w.id.startsWith('map_trim_'));
 assert.equal(parts.length, name==='virtual'?0:name==='atlas'?2:4);
 for (const w of parts) {
  assert(w.x+w.w<=348 || w.x>=1572 || w.y+w.h<=72 || w.y>=612, name+' trim covers map');
  assert(w.y+w.h<=660 && w.toggle==='mapUp');
  const live=layers.some(l=>l.kind==='image' && l.x===w.x && l.y===w.y && l.w===w.w && l.h===w.h && l.z===w.z);
  assert.strictEqual(live,enabled,name+' '+w.id);
 }
}
(async()=>{
 await set('byMode',false);
 await set('keepStrip',false);
 await set('mapInTheme','off');
 await condition(10);
 await sleep(600);
 for(const [name] of spec.settings[0].options.slice(1)){
  await set('hudLayout', name);
  await sleep(950);
  const {layers,pixels}=await scene();
  checkTrim(name,layers,false);
  const rects=layers.map(l=>[l.x,l.y,l.w,l.h].join(','));
  for(const rect of ['0,0,1920,660','0,660,1380,60','1460,660,460,60']) {
   assert(rects.includes(rect),name+' missing '+rect);
  }
  assert(!layers.some(l=>l.y+l.h>660 && l.x<1460 && l.x+l.w>1380),name+' covers gear');
  console.log(name,layers.length,pixels,layers.every(l=>l.state==='shown'));
  assert(layers.length>0 && layers.every(l=>l.state==='shown') && pixels<16777216);
 }
 if(process.env.TEST_MAP){
  await set('mapInTheme', 'carplay');
  for (const [name] of spec.settings[0].options.slice(1)) {
   await set('hudLayout',name);
   await sleep(2200);
   const {layers,pixels}=await scene();
   checkTrim(name,layers,true);
   assert(pixels<16777216,name+' exceeds image budget');
   assert.deepStrictEqual(layers.find(l=>l.w===1920 && l.y===0 && l.uniforms && l.uniforms.u_hole).uniforms.u_hole.v,name==="virtual"?[510,105,900,510]:[348,72,1224,540]);
   assert(layers.every(l=>l.state==='shown'));
   assert(layers.some(l=>l.y===660 && l.w===1380));
   // No theme should paint over the navigation marker at the bottom centre.
   for(const l of layers.filter(l=>l.kind==='image' && l.x<1050 && l.x+l.w>870 && l.y<612 && l.y+l.h>480)){
    const x=Math.max(870-l.x,0), y=Math.max(480-l.y,0);
    const w=Math.min(l.w-x,1050-l.x-x), h=Math.min(l.h-y,612-l.y-y);
    const r=await fetch(base+'/px?'+new URLSearchParams({key:l.key,x,y,w,h}));
    const buf=Buffer.from(await r.arrayBuffer());
    assert.equal(buf.length,w*h*4);
    for(let i=3;i<buf.length;i+=4) assert(buf[i]<16,name+' obstructs marker');
   }
   console.log(name,'map OK');
  }
  // Virtual stays mounted. Only its map aperture and centre readouts change.
  const original=(await scene()).layers.map(l=>[l.key,l.x,l.y,l.w,l.h]);
  for(const [mode,window] of [
   ['bmw',[510,120,900,480]], ['off',[0,0,0,0]], ['bmw',[510,120,900,480]],
   ['carplay',[510,105,900,510]], ['off',[0,0,0,0]]]){
   await set('mapInTheme',mode);
   await sleep(mode==='carplay'?2600:900);
   const {layers}=await scene();
   assert.deepStrictEqual(layers.map(l=>[l.key,l.x,l.y,l.w,l.h]),original,'Virtual moved or rebuilt in '+mode);
   const frame=layers.find(l=>l.w===1920 && l.y===0 && l.uniforms && l.uniforms.u_hole);
   assert.deepStrictEqual(frame.uniforms.u_hole.v,window,mode+' aperture '+JSON.stringify(frame.uniforms.u_hole.v));
   assert(layers.every(l=>l.state==='shown'));
   console.log('Virtual',mode,'OK');
  }
 }
 await set('keepStrip',true);
 await sleep(900);
 const clear=await scene();
 assert(clear.layers.length && clear.layers.every(l=>l.y+l.h<=660));
 await set('hudLayout','off');
 await set('keepStrip',false);
 await sleep(650);
 assert.equal((await scene()).layers.length,0);
 console.log('Off OK');
})().catch(e=>{console.error(e);process.exitCode=1})
