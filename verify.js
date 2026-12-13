'use strict';
const fs = require('fs');
const assert = require('assert');
const zlib = require('zlib');
const Layouts = require('./layouts');
const icons = require('./icons');
const themes = fs.readdirSync('hud/layouts').filter(f=>f.endsWith('.json'));
const path = require('path');
const os = require('os');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'x5-art-'));
const layouts = new Layouts(dir, {warn:console.warn,info:console.log}, [1920,720]);
const seen = new Set();
assert.strictEqual(themes.length,10);
for(const file of themes) {
    const name = file.slice(0,-5);
    const layout = layouts.load(name);
    const preview = require('./hud/previews/'+file);
    for (const p of [preview.big,preview.small]) {
        assert.strictEqual(zlib.inflateSync(Buffer.from(p.z,'base64')).length,p.w*p.h*4);
    }
    const art = layout.widgets.filter(w=>w.type==='icon');
    for(const w of art) {
        const bytes = icons.paintIcon(w.icon,w.w,w.h,[255,255,255,255]);
        assert.strictEqual(bytes.length,w.w*w.h*4);
        assert(bytes.some((v,i)=>i%4===3 && v>0));
        seen.add(w.icon);
    }
    console.log(name,art.length,'panels, two previews');
}
assert.strictEqual(seen.size,29);
console.log('10 layouts, 29 unique art panels, 20 previews decoded');
fs.rmdirSync(path.join(dir,'layouts'));
fs.rmdirSync(dir);
