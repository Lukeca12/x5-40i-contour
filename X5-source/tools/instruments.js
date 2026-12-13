// Paired 560 px side pods leave x=560..1360 open for navigation and telltales.
// Static artwork and picker shapes share coordinates. Only the cluster binds live values.
const fs = require('fs');
const {Resvg} = require('@resvg/resvg-js');
const designs = [
  ['salon','Salon','#88d9ff','#142944'],
  ['vector','Vector','#ff5439','#1b233a'],
  ['quartz','Quartz','#f35462','#171b22'],
  ['corsa','Corsa','#ffcc21','#272322'],
  ['summit','Summit','#ff9945','#20262e'],
];
const copy = obj=>JSON.parse(JSON.stringify(obj));
module.exports = function instruments(base,dir,map) {
  return designs.map(([key,name,accent,tint])=>{
    const t=copy(base);
    Object.assign(t,{id:'x5-'+key,name:'X5 '+name,version:'1.0.0',
      description:name+' / G05 map and live engine speed',compiledWith:'X5 Contour tools/instruments.js'});
    delete t.compiledAt;
    t.palettes.night.colors.accent=accent;
    t.signals.push('engine.rpm');
    t.sketch=copy(map);
    t.sketch[t.sketch.length-1][4]=accent;
    const rpm=copy(t.pieces[2]);
    Object.assign(rpm,{key:'rpm:value',componentId:'rpm',z:14});
    Object.assign(rpm.dynamics[0].binding,{signal:'engine.rpm',rangeMax:8000,catalogUnit:'rpm',unitSymbol:'rpm'});
    rpm.dynamics[0].secondary.text='rpm';
    t.pieces.push(rpm);
    const readouts=[];
    function place(index,cx,cy,w,h,sample,color='#ffffff') {
      const piece=t.pieces[index];
      for(const p of [piece,...Object.values(t.units).map(g=>g[piece.key]).filter(Boolean)]) {
        Object.assign(p,{x:cx-w/2,y:cy-h/2,w,h});
        p.colors.u_color=color;
        p.colors.u_color2=color;
      }
      readouts.push(['t',sample,cx,cy,Math.round(h*.88),color,1,1]);
    }
    for(const right of [false,true]) {
      const offset=right?1360:0;
      const cx=right?1600:320;
      const x=cx-offset;
      const y=308;
      let svg='';
      function circle(a,b,r,c) {
        svg+='<circle cx="'+a+'" cy="'+b+'" r="'+r+'" fill="'+c+'"/>';
        t.sketch.push(['c',a+offset,b,r,c]);
      }
      function box(a,b,w,h,r,c) {
        svg+='<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
        t.sketch.push(['r',a+offset,b,w,h,r,c]);
      }
      function line(a,b,u,v,w,c) {
        svg+='<path d="M'+a+' '+b+'L'+u+' '+v+'" stroke="'+c+'" stroke-width="'+w+'"/>';
        t.sketch.push(['l',a+offset,b,u+offset,v,w,c]);
      }
      const dark='#080e18';
      const silver='#c6d1df';
      const round=key==='salon'||key==='quartz'||(key==='corsa'&&right);
      const r=key==='quartz'?154:key==='corsa'?221:202;
      const binding=copy(right?rpm.dynamics[0].binding:t.pieces[2].dynamics[0].binding);
      binding.fallback='zero';
      const id=right?'rpm-band':'speed-band';
      const gauge={key:id,componentId:id,z:right?16:15,rotation:0,opacity:1,usesFont:false,usesTime:false,
        dynamics:[{kind:'norm',binding,uniform:'u_value'}],animations:[],
        colors:{u_track:'#394654',u_fill:accent,u_fill2:'transparent'}};
      if(round){
        const gold=key==='corsa';
        circle(x,y,r+7,key==='salon'?silver:accent);
        circle(x,y,r+4,dark);
        circle(x,y,r,tint);
        circle(x,y,r-26,dark);
        circle(x,y,r-50,gold?accent:tint);
        for(let i=0;i<=60;i++){
          const a=(135+4.5*i)*Math.PI/180;
          const p=r-5,q=r-(i%5===0?25:12);
          line(x+p*Math.cos(a),y+p*Math.sin(a),x+q*Math.cos(a),y+q*Math.sin(a),
            i%5===0?4:2,right&&i>52?'#fe4949':silver);
        }
        const rad=r-37;
        Object.assign(gauge,{shader:'arc-band',x:cx-r,y:y-r,w:2*r,h:2*r,
          statics:{u_geo:[r,12,12,rad],u_arc:[135,270,0,0],u_seg:key==='quartz'?[1,40,1,0]:[0,0,0,0]}});
        t.sketch.push(['a',cx,y,rad-6,rad+6,225,495,'#394654'],
          ['a',cx,y,rad-6,rad+6,225,225+270*(right?3200/8000:112/330),accent]);
      } else {
        const vec=key==='vector';
        box(x-212,153,424,310,vec?5:32,dark);
        box(x-200,167,400,278,vec?2:26,tint);
        if(vec) {
          const d=right?-1:1;
          for(const [gap,c] of [[0,accent],[11,'#4f94fe']]) {
            const a=x+d*(222+gap);
            line(x-d*202,131-gap,x+d*136,131-gap,6,c);
            line(x+d*136,131-gap,a,235,6,c);
            line(a,233,a,405,6,c);
            line(a,403,x+d*140,485+gap,6,c);
          }
        } else {
          box(x-192,177,384,52,6,dark);
          for(let i=0;i<12;i++)box(x-179+i*30,185,24,4,1,i<10?silver:'#ff4040');
          line(x-162,425,x+162,425,3,silver);
        }
        const vertical=vec;
        const bx=vertical?cx+(right?-184:166):cx-180;
        const by=vertical?193:195;
        Object.assign(gauge,{shader:'bar',x:bx,y:by,w:vertical?18:360,h:vertical?226:24,
          statics:{u_geo:[vertical?1:0,0,0,0],u_seg:[1,vertical?18:24,3,0]}});
        t.sketch.push(['r',bx,by,gauge.w,gauge.h,0,'#394654']);
        const n=right?0.4:112/330;
        t.sketch.push(['r',bx,by+(vertical?226*(1-n):0),vertical?18:360*n,vertical?226*n:24,0,accent]);
      }
      t.pieces.push(gauge);
      const compact=key==='quartz';
      const ink=key==='corsa'&&right?dark:'#ffffff';
      const centerY=key==='summit'?302:286;
      if(right) {
        place(10,cx,centerY,compact?208:268,compact?54:72,'3200',ink);
        place(5,cx,centerY+65,134,34,'18.5',ink);
        box(x-128,8,256,68,22,dark);
        place(4,cx,42,210,56,'10:08');
      } else {
        place(2,cx,centerY,compact?206:262,compact?68:88,'112');
        place(3,cx,centerY+70,112,compact?46:56,'D','$accent');
      }
      const panel=right?'right':'left';
      const img=t.images.find(v=>v.componentId===panel+'-brow');
      Object.assign(img,{file:key+'-'+panel+'.wad',x:offset,y:0,w:560,h:534,iw:560,ih:534});
      const pixels=new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="560" height="534">'+svg+'</svg>').render().pixels;
      fs.writeFileSync(dir+img.file,pixels);
      const sill=t.images.find(v=>v.componentId===panel+'-sill');
      const sx=right?1532:0;
      const footer='<rect width="388" height="100" rx="20" fill="'+dark+'"/><rect x="28" y="2" width="332" height="3" fill="'+accent+'"/>';
      Object.assign(sill,{file:key+'-'+panel+'-sill.wad',x:sx,y:542,w:388,h:100,iw:388,ih:100});
      fs.writeFileSync(dir+sill.file,new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="388" height="100">'+footer+'</svg>').render().pixels);
      t.sketch.push(['r',sx,542,388,100,20,dark],['r',sx+28,544,332,3,0,accent]);
    }
    for(const item of base.preview.slice(5))readouts.push(item);
    t.sketch.push(...readouts);
    t.preview=[base.preview[0],...readouts];
    t.layers=t.pieces.length+t.images.length;
    fs.writeFileSync(dir+'theme_'+key+'.js','module.exports = '+JSON.stringify(t)+';\n');
    return t;
  });
};
