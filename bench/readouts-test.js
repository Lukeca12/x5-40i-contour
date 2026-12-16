// Run after building x5sim. Exercise the packaged page and saved picks without a vehicle.
'use strict';
const assert = require('assert');
const fs = require('fs');
const dir = fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'x5-readouts-'));
const load = name => require('../dist/x5sim/source/javascript/' + name);
const Hud = load('hud'), Page = load('page'), { Recorder, play } = load('kit/record');
const { Canvas } = load('kit/canvas'), sensors = load('sensors'), raster = load('hud_text');
const spec = require('../apps/x5sim/app.json');
const item = key => spec.settings.find(s => s.key === key);
let units = 'metric';
const ctx = { dataDir: dir, spec, log: { warn() {}, info() {} },
    settings: { item, onChange() {}, get: k => k === 'units' ? units : (item(k) || {}).default } };
class TestHud extends Hud {
    _setupVehicleData() { this.score = { last:null }; this.car = { data: () => ({ stage:'D', gear:4 }) }; }
    _shift() { return {rpm:6500}; }
    _raw(key) { return {oil:103, boost:1.23, fuel:0.62, range:450}[key]; }
}
const hud = new TestHud(ctx);
hud.activeName = 'corsa';
hud.layoutSlots = hud.layouts.load('corsa').slots;
const page = new Page(ctx, hud, { tabs: ['readouts'] });
const cv = new Recorder(1600,520);
function draw() {
    cv.reset();
    page.readoutsTab(cv, 504);
    for (const [i,t] of cv.targets.entries()) {
        assert(t.x >= 300 && t.x+t.w <= 1584 && t.y+t.h <= 504,t.key+' outside');
        for (const b of cv.targets.slice(0,i)) {
            assert(t.x >= b.x+b.w || b.x >= t.x+t.w || t.y >= b.y+b.h || b.y >= t.y+t.h, t.key+' overlaps '+b.key);
        }
    }
}
function tap(key) {
    const t = cv.targets.find(x=>x.key===key);
    assert(t,key);
    t.run();
    draw();
}
draw();
const themes = page.slotLayouts();
assert.strictEqual(themes.length,11);
for (const name of themes) {
    tap('slots:'+name);
    assert.strictEqual(page.editLayout(),name);
    const layout = hud.layouts.load(name);
    assert.deepStrictEqual(layout.slots.map(s=>s.default),['fuel','range']);
    // Test both unit systems, including values that require a fallback font.
    for (const w of layout.widgets.filter(w=>w.type==='text' && w.text.includes('{{slot'))) {
        for (const sn of sensors.LIST) for (const us of [true,false]) {
            const unit = sn.unit ? sn.unit(us) : 'PM';
            const value = {gear:'D8',time:'12:59',boost:'1.23',ambient:'-40'}[sn.id] || '1000';
            const text = w.text.replace(/{{slotHeadS:\d}}/g,sn.short||sn.head)
                .replace(/{{slotUnit:\d}}/g,unit).replace(/{{slot:\d}}/g,value);
            assert([w.font].concat(w.fit||[]).some(font=>{
                const {glyphs} = raster.loadFont(font).metrics;
                return [...text].every(c=>c===' '||glyphs[c]) && raster.measure(text,font)<=w.w;
            }),name+' '+w.id+' cannot fit '+text);
        }
    }
    for(const map of [false,true]) {
        const texts=layout.widgets.filter(w=>w.type==='text' && (!w.toggle || w.toggle===(map?'mapUp':'!mapUp'))).map(w=>w.text).join(' ');
        for(const id of ['1','2']) for(const tok of ['slot','slotUnit','slotHeadS']) assert(texts.includes('{{'+tok+':'+id+'}}'),name+' '+tok);
    }
    tap('slot:1'); tap('cat:Temps'); tap('sensor:oil');
    tap('slot:2'); tap('cat:Engine'); tap('sensor:boost');
    if(name==='corsa' && process.env.READOUT_PNG) {
        const c = new Canvas(1600,520);
        c.clear('#080e15'); play(cv.words(),c);
        fs.writeFileSync(process.env.READOUT_PNG,c.png());
    }
}
assert.strictEqual(hud._resolve('{{slotHeadS:1}} {{slot:1}}{{slotUnit:1}}'),'OIL 103°C');
assert.strictEqual(hud._resolve('{{slotHeadS:2}} {{slot:2}} {{slotUnit:2}}'),'BOOST 1.23 BAR');
units = 'us';
assert.strictEqual(hud._resolve('{{slot:1}}{{slotUnit:1}}'),'217°F');
assert.strictEqual(hud._resolve('{{slotUnit:2}}'),'PSI');
const restarted = new TestHud(ctx);
for(const name of themes) assert.deepStrictEqual(restarted.slotPicks[name],{'1':'oil','2':'boost'});
for(const cat of sensors.CATS) {
    tap('cat:'+cat);
    for(const sn of sensors.LIST.filter(s=>s.cat===cat)) {
        tap('sensor:'+sn.id);
        assert.strictEqual(hud.slotPicks[page.editLayout()]['2'],sn.id);
    }
}
tap('slots:corsa'); tap('slots:reset');
assert(!hud.slotPicks.corsa && hud.slotPicks.atlas);
for(const name of themes) { tap('slots:'+name); tap('slots:reset'); }
assert.deepStrictEqual(new TestHud(ctx).slotPicks,{});
fs.rmSync(dir, {recursive:true,force:true});
console.log(themes.length,'themes,',sensors.LIST.length,'choices, units, restart, reset OK');
// Touch and rotary actions share these targets.
let selected = 'off';
const get = ctx.settings.get;
ctx.settings.get = k => k === 'mapInTheme' ? selected : get(k);
ctx.settings.set = (k,v) => { assert.strictEqual(k,'mapInTheme'); selected=v; };
for(const [mode,label] of [['bmw','BMW map'],['carplay','CarPlay map'],['off','Off']]){
    cv.reset();
    page.mapTab(cv);
    cv.targets.find(t=>t.key==='set:mapInTheme').run();
    cv.reset();
    page.drawPicker(cv,504);
    cv.targets.find(t=>t.key==='pick:mapInTheme:'+mode).run();
    assert.strictEqual(selected,mode);
    assert.strictEqual(page.tabValue('map'),label);
}
console.log('Map picker OK');
