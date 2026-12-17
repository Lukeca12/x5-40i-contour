// Desktop artwork source. Run with Node and @resvg/resvg-js 2.6.2, never on the MGU.
// Each strip ends at the map boundary. No full-screen texture or extra vehicle data.
'use strict';
const {Resvg} = require('@resvg/resvg-js');
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '../apps/x5sim/hud');
const palette = {
  atlas: ['#95e5ff','#305176'], contour: ['#60dfff','#174977'],
  apex: ['#ff6149','#81211d'], glacier: ['#79ffe6','#10615e'],
  meridian: ['#ffdc98','#694120'], salon: ['#ceeaff','#355477'],
  quartz: ['#ff6285','#6b183d'], vector: ['#68acff','#193f83'],
  corsa: ['#ffda55','#74501a'], summit: ['#ffac60','#93351e']
};
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const stroke = (d,c,width=1,opacity=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${opacity}"/>`;
const shape = (d,c,opacity=1)=>`<path d="${d}" fill="${c}" opacity="${opacity}"/>`;
const pair = body=>body+'<g transform="translate(1920 0) scale(-1 1)">'+body+'</g>';
function motif(key,a,b) {
  const rail = 'url(#silver)';
  switch(key) {
    case 'summit':
      return repeat(4,i=>shape(`M0 160L220 33L383 50L560 ${8+i*16}L644 39L740 ${11+i*11}L850 46L960 29V164H0Z`,'url(#dusk)',.30))+
        repeat(7,i=>stroke(`M100 ${123+i*8}L352 ${70+i*6}L554 ${17+i*7}L650 ${47+i*6}L746 ${15+i*6}L862 ${57+i*4}H960`,a,1.5,.56-i*.065))+
        stroke('M362 69L554 17L650 47L746 15L811 39',rail,2);
    case 'glacier':
      return repeat(18,i=>stroke(`M-10 ${160+i*7} C190 -55 332 ${130-i*5} 535 ${39+i*3} S780 ${15+i*3} 960 ${32+i*2}`,a,i===5?2.5:1,i===5?.76:.24));
    case 'meridian':
      return repeat(4,i=>stroke(`M140 ${152+i*6} Q515 ${-22+i*8} 905 ${41+i*4}`,i===2?a:rail,i===2?2:1,.86))+
        repeat(11,i=>stroke(`M${907+i*5} ${39-i*2}v${12+i*2}`,a,1.6,.85))+
        stroke('M919 39L960 10L960 61L919 54Z',a,1.4);
    case 'salon':
      return shape('M98 171Q430 -9 828 33L935 65H482Z','url(#satin)',.86)+
        stroke('M72 189Q460 -24 828 33L935 65',rail,4)+
        stroke('M221 134Q502 9 810 38L900 64',a,1.4,.78)+
        repeat(16,i=>stroke(`M${520+i*15} 58l10 -12`,a,1.2,.1+i*.024));
    case 'apex':
      return shape('M285 79L372 27H755L790 61H495L410 100Z','url(#satin)')+
        stroke('M150 141L371 26H751L789 62H948',a,3)+
        repeat(8,i=>shape(`M${773+i*21} 22l13 0 29 28h-13Z`,i===7?'#fff2dd':a,.2+i*.1))+
        stroke('M367 38H691',rail,2);
    case 'corsa':
      return stroke('M175 117L395 42H684L735 61H924',rail,4)+
        shape('M392 39H683L729 58H523Z',a,.87)+
        repeat(13,i=>shape(`M${728+i*16} 24h10l-16 24h-10Z`,a,.13+.065*i))+
        stroke('M789 18H946L930 51',a,1.5);
    case 'vector':
      return repeat(4,i=>stroke(`M96 ${175+i*9}L339 ${28+i*9}H${634+i*20}l37 31H950`,['#449aff','#79cfff','#fcfaff','#ff493d'][i],3,.86))+
        repeat(11,i=>shape(`M${730+i*19} 24h13l-9 22h-13Z`,i<6?'#488bff':i<9?'#dcecff':'#ff524a',.85));
    case 'quartz':
      return repeat(24,i=>shape(`M${371+22*i} 64l31 -36 14 36Z`,i%2?a:rail,.08+.32*(i/24)))+
        stroke('M160 181L368 65H720L755 29H918L952 63',rail,2)+
        stroke('M584 63H739L768 34H916L938 56',a,2.5)+
        shape('M942 38L960 16V56Z',a,.9);
    case 'atlas':
      return repeat(10,i=>stroke(`M208 ${26+i*7}Q${338+i*7} ${111-i*9} 471 ${30+i*5}T713 ${50+i*4}`,a,i===3?2.5:1,.38))+
        stroke('M348 66H638L683 18',rail,2.5);
    default:
      return repeat(12,i=>stroke(`M50 ${264+i*7}L${347+i*8} ${27+i*6}H${676+i*14}l37 31H948`,a,i===0?3:1.3,.8-i*.062))+
        stroke('M695 27H812L852 59H952',rail,2.4);
  }
}
function render(key,a,b) {
  const sport=['apex','corsa','vector'].includes(key);
  const soft=['glacier','meridian','salon'].includes(key);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="660">
  <defs>
    <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#0b1827"/><stop offset=".38" stop-color="#101e30"/><stop offset=".83" stop-color="#091320"/><stop offset="1" stop-color="#080f18"/></linearGradient>
    <linearGradient id="silver"><stop stop-color="#162335"/><stop offset=".23" stop-color="#6d8296"/><stop offset=".38" stop-color="#e0f0ff"/><stop offset=".46" stop-color="#506172"/><stop offset=".7" stop-color="#28384a"/><stop offset=".87" stop-color="#bacfe4"/><stop offset="1" stop-color="#4a627a"/></linearGradient>
    <linearGradient id="satin" x2="0" y2="1"><stop stop-color="#4b627b"/><stop offset=".27" stop-color="#203046"/><stop offset="1" stop-color="#07101b"/></linearGradient>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="${b}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></linearGradient>
    <radialGradient id="aura"><stop stop-color="${b}" stop-opacity=".62"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
    <linearGradient id="light"><stop stop-color="${a}" stop-opacity="0"/><stop offset=".6" stop-color="${a}"/><stop offset="1" stop-color="${a}" stop-opacity=".12"/></linearGradient>
    <pattern id="weave" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path fill="#acc5df" opacity=".042" d="M0 0h5v6H0ZM6 6h5v6H6Z"/></pattern>
  </defs>
  <rect width="1920" height="660" fill="url(#ground)"/>
  ${pair(`<ellipse cx="348" cy="200" rx="560" ry="345" fill="url(#aura)"/><ellipse cx="565" cy="605" rx="528" ry="106" fill="url(#aura)"/>`+
    (sport?'<rect width="960" height="630" fill="url(#weave)"/>':'')+
    (soft ? repeat(22,i=>stroke(`M-20 ${120+i*13}Q200 ${-38+i*11} 346 ${135+i*6}`,a,1,.12)) :
      repeat(12,i=>stroke(`M0 ${234+i*11}L${290+i*10} 80`,a,1.25,.12)))+
    repeat(10,i=>stroke(`M0 ${460+i*10}Q153 ${578+i*6} 351 ${515+i*10}`,a,1.2,.13))+
    motif(key,a,b)+
    stroke('M960 65H341V619H960','#020913',11,.58)+
    (['apex','meridian','quartz','vector'].includes(key)?
      shape('M42 589L64 562H336V614H64Z','url(#satin)')+
      stroke('M336 562H64L42 589L64 614H336','url(#light)',2.3)+
      shape('M54 589L69 572H74L60 589L74 606H69Z',a,.9):'')+
    (['apex','vector'].includes(key)?
      shape('M213 95H327V138H233L213 118Z','#08121f')+
      stroke('M214 118L233 138H327',a,2.25):'')+
    stroke('M960 69H345V615H960','url(#silver)',3)+
    stroke('M686 64H341V614H665','url(#light)',1.5,.9)+
    stroke('M167 646H552L613 625H960','url(#silver)',2,.58)+
    stroke('M435 649H577L633 630H956','url(#light)',2.5)+
    (sport?repeat(12,i=>shape(`M${679+i*22} 635h13l-9 12h-13Z`,a,.11+.04*i)):
     repeat(3,i=>stroke(`M${615+i*28} 647Q762 ${621+i*5} 960 ${641+i*3}`,a,1.3,.55-i*.13))))}
  ${['vector','apex'].includes(key)?repeat(5,i=>shape(`M${1617+i*14} 126l10 -22h9l-10 22Z`,key==='vector'?['#318dff','#64afff','#eef5ff','#ff6360','#f33f36'][i]:a,.35+.15*i)):''}
  </svg>`;
  return new Resvg(svg).render().pixels;
}
for (const [key,colors] of Object.entries(palette)) {
  const file=path.join(root,'layouts',key+'.json');
  const layout=JSON.parse(fs.readFileSync(file));
  if (layout.widgets.some(w=>w.icon==='x5_'+key+'_fit')) continue;
  const pixels=render(key,...colors);
  // Keep the full text boxes on the dark side insets, never on the moving map.
  for (const w of layout.widgets) {
    if (w.id==='map_navFuel') { w.x=78; w.w=256; }
    if (w.id==='map_navRange') { w.x=1586; w.w=256; }
    if (key==='meridian' && ['map_velocity','map_tach'].includes(w.id)) {
      w.w=184; w.x=w.id==='map_velocity'?178:1558; w.y=480;
    }
  }
  layout.widgets=layout.widgets.filter(w=>!w.id.startsWith('map_trim_'));
  const strips=[['top',0,0,1920,72],['bottom',0,612,1920,48]];
  // Atlas already draws full-height side panels.
  if(key!=='atlas') strips.push(['left',0,72,348,540],['right',1572,72,348,540]);
  for(const [name,x,y,w,h] of strips) {
    const icon='x5_'+key+'_trim_'+name, data=Buffer.alloc(w*h*4);
    for(let i=0;i<h;i++) {
      const pos=((y+i)*1920+x)*4;
      pixels.copy(data,i*w*4,pos,pos+w*4);
    }
    const art={w,h,z:zlib.deflateSync(data,{level:9}).toString('base64')};
    write(path.join(root,'art',icon+'.json'),JSON.stringify(art)+'\n');
    layout.widgets.push({id:'map_trim_'+name,type:'icon',icon,x,y,w,h,z:1,class:'content',own:true,conn:2,toggle:'mapUp'});
  }
  write(file,JSON.stringify(layout,null,2)+'\n');
}

function write(file, body) {
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== body) fs.writeFileSync(file, body);
}
