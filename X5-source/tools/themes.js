// Generate X5 instrument panels and their central-screen sketches. Build host only.
const fs = require('fs');
const {Resvg} = require('@resvg/resvg-js');
const dir = __dirname + '/../apps/x5contour/';
const base = require(dir + 'theme_contour');
const spec = require(dir + 'app.json');
const designs = [
  // The right panels mirror the left. All readout bounds stay within the original layout.
  ['apex', 'X5 Apex', '#ff603b', '#33161a',
    'M0 0H728L706 126L574 149H281L192 222H0Z', 'M0 0H354L460 108H0Z',
    '<path d="M250 108L313 30M224 108L287 30M198 108L261 30" stroke-width="15"/>'],
  ['glacier', 'X5 Glacier', '#41e6ce', '#073536',
    'M310 15H651Q710 15 710 74Q710 145 651 145H310Q250 145 250 80Q250 15 310 15Z',
    'M0 9H352A45 45 0 0 1 352 99H0Z',
    '<circle cx="298" cy="80" r="18"/><circle cx="298" cy="80" r="7" fill="currentColor"/>'],
  ['meridian', 'X5 Meridian', '#ffc16b', '#392614',
    'M0 0H712V146H0Z', 'M0 3H382V105H0Z',
    '<path d="M70 78H303M100 67V89M144 67V89M188 54V102M232 67V89M276 67V89"/>']
];
const themes = [base];
let map;
for (const [key,name,accent,tint,top,low,detail] of designs) {
  const t = JSON.parse(JSON.stringify(base));
  Object.assign(t,{id:'x5-'+key,name,version:'1.0.0',description:name+' / G05 full map',compiledWith:'X5 Contour tools/themes.js'});
  delete t.compiledAt;
  t.palettes.night.colors.accent = accent;
  for (const p of t.pieces) {
    for (const k in p.colors) {
      if (p.colors[k] === '#58d6ff') p.colors[k] = '$accent';
      if (p.colors[k] === '#aed3ee') p.colors[k] = '#e1e8ef';
    }
  }
  for (const p of t.preview) if (p[5] === '#58d6ff') p[5] = '$accent';
  t.sketch = [['r',0,0,1920,720,0,'#162333']];
  // A schematic map only in the picker. The cluster still uses the live map shader.
  for(let x=150;x<=2220;x+=300) {
    t.sketch.push(['l',Math.min(1920,x),Math.max(0,x-1920)*720/350,
      Math.max(0,x-350),Math.min(350,x)*720/350,9,'#25384a']);
  }
  for(let y=-350;y<720;y+=195) {
    t.sketch.push(['l',Math.max(0,-y)*4.8,Math.max(0,y),
      Math.min(400,720-y)*4.8,Math.min(y+400,720),9,'#25384a']);
  }
  t.sketch.push(['l',960,720,960,400,17,'#4889cb'],['l',960,400,1330,235,17,'#4889cb'],['c',960,440,26,'#ffffff'],['c',960,440,17,accent]);
  if(key==='apex') {
    map = t.sketch.slice();
    const contour = JSON.parse(JSON.stringify(base));
    contour.sketch = t.sketch.slice(0,-1).concat([['c',960,440,17,'#58d6ff']],
      base.sketch.filter(p=>p[0]==='m' || p[0]==='t'));
    fs.writeFileSync(dir+'theme_contour.js','module.exports = '+JSON.stringify(contour)+';\n');
  }
  for(const img of t.images) {
    const {w,h,x,y,componentId:id} = img;
    const upper = id.endsWith('brow');
    const flip = id.startsWith('right') ? 'translate('+w+' 0) scale(-1 1)' : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#050910"/><stop offset="1" stop-color="${tint}"/></linearGradient></defs>
      <g transform="${flip}" fill="none" color="${accent}" stroke="${accent}" stroke-width="4">
      <path d="${upper?top:low}" fill="url(#bg)"/>
      ${upper?detail:''}<path opacity=".55" stroke-width="2" d="${upper?'M574 43V114':'M138 30V78'}"/>
      </g></svg>`;
    const pixels = new Resvg(svg).render().pixels;
    img.file = key+'-'+id+'.wad';
    fs.writeFileSync(dir+img.file,pixels);
    // Downsample each panel to short horizontal runs for the kit canvas.
    for(let j=0;j<h;j+=4){
      let last;
      for(let i=0;i<w;i+=4){
        const pos=4*(Math.min(j+2,h-1)*w+Math.min(i+2,w-1));
        if(pixels[pos+3]<128){last=null;continue;}
        const color = pixels[pos]+pixels[pos+1]+pixels[pos+2]>220 ? accent : tint;
        const width = Math.min(4,w-i);
        if(last && last[5]===color) last[3]+=width;
        else {last=['m',x+i,y+j,width,Math.min(4,h-j),color];t.sketch.push(last);}
      }
    }
  }
  t.sketch.push(...t.preview.slice(1));
  fs.writeFileSync(dir+'theme_'+key+'.js','module.exports = '+JSON.stringify(t)+';\n');
  themes.push(t);
}
themes.push(...require('./instruments')(base,dir,map));
const entries = themes.map(t=>({id:t.id,name:t.name,module:'theme_'+t.id.split('-').pop(),palettes:Object.keys(t.palettes)}));
fs.writeFileSync(dir+'themes_index.js',"'use strict';\nmodule.exports = "+JSON.stringify({themes:entries,fonts:base.fonts},null,2)+';\n');
const options = themes.map(t=>[t.id,t.name]);
for(const s of spec.settings) {
  if(s.key==='clusterTheme') s.options=options;
  if(s.key.startsWith('modeTheme')) s.options=s.options.slice(0,2).concat(options);
  if(s.key==='palette') s.options=[s.options[0],...Object.entries(base.palettes).map(([id,p])=>[id,p.name])];
}
spec.version='1.2.0';
spec.description='Nine G05 map themes, parked trials and drive mode selection. Requires Maps on cluster.';
fs.writeFileSync(dir+'app.json',JSON.stringify(spec,null,2)+'\n');
