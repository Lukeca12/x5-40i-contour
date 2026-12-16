// Build the twin-dial bezel with @resvg/resvg-js 2.6.2. All readings come from the runtime.
'use strict';
const {Resvg}=require('@resvg/resvg-js'),fs=require('fs'),zlib=require('zlib');
const R=__dirname+'/../apps/x5sim/hud/',a=require(R+'layouts/atlas.json');
const dark=[3,3,5,255],white=[251,246,244,255],gray=[198,193,193,255],red=[255,40,44,255];
const frame={...a.widgets[0],hole:[510,105,900,510],color:dark};
const widgets=[frame];
function put(id,type,x,y,w,h,z,opt){widgets.push({class:'content',id,type,x,y,w,h,z,conn:1,...opt})}
function label(id,x,y,w,font,text,opt={}){
 put(id,'text',x-w/2,y,w,require(R+'fonts/'+font+'.json').cellHeight,4,{align:'center',font,text,color:white,...opt})
}
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="660"><defs><radialGradient id="ring"><stop offset="0.54" stop-color="#010103"/><stop offset="0.62" stop-color="#0d0c0f"/><stop offset="0.89" stop-color="#29282c"/><stop offset="1" stop-color="#0e0e12"/></radialGradient><linearGradient id="steel" x2="0" y2="1"><stop stop-color="#f4eae6"/><stop offset=".36" stop-color="#726e71"/><stop offset=".66" stop-color="#f2e6e1"/><stop offset="1" stop-color="#68666a"/></linearGradient></defs>';
function path(d,c,w=1,fill='none',opacity=1){svg+='<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+opacity+'"/>'}
path('M500 104H1420M506 616H1414M506 657H1414','#bab5b3',2);
path('M810 49V99M1254 49V99','#676267',1.5);
path('M1288 88L1301 55L1314 88L1301 81Z','#c8ebff',2,'#264a59');
const y=351;
for(let side=0;side<=1;side++){
 const x=side?1581:339,pt=(r,deg)=>[x+r*Math.sin(deg*Math.PI/180),y-r*Math.cos(deg*Math.PI/180)];
 function arc(r,s,e,c,w){path('M'+pt(r,s)+'A'+r+' '+r+' 0 '+(e-s>180?1:0)+' 1 '+pt(r,e),c,w)}
 svg+='<circle cx="'+x+'" cy="'+y+'" r="307" fill="#030305"/>';
 arc(295,-136,136,'url(#ring)',1);
 path('M'+pt(297,-136)+'A297 297 0 1 1 '+pt(297,136)+'L'+pt(161,136)+'A161 161 0 1 0 '+pt(161,-136)+'Z','none',0,'url(#ring)');
 arc(300,-136,136,'url(#steel)',4);arc(279,-136,136,'#777275',1.8);arc(168,-136,136,'url(#steel)',2);
 arc(271,-136,136,'#c0b9ba38',13);
 for(let i=0;i<=544;i++){
  let ang=-136+i*.5;path('M'+pt(175,ang)+'L'+pt(262,ang),'#ddd',.7,'none',.095)
 }
 if(!side){arc(300,85,136,'#ee1826',5);arc(271,85,136,'#d02329',12)}
 for(let i=0;i<=40;i++){
  const ang=-136+i*6.8;
  path('M'+pt(278,ang)+'L'+pt(i%5?266:255,ang),!side&&ang>85?'#ff343a':'#ebe8e5',i%5?1.8:3.7);
  if(i%5)continue;
  const k=i/5,[tx,ty]=pt(216,ang);
  label((side?'speed':'rpm')+k,Math.round(tx),Math.round(ty)-21,92,'b_val',side?'{{spd:'+k+'}}':String(k),{color:!side&&k>=7?red:white,conn:side?2:1})
 }
 put(side?'roadPointer':'enginePointer','arc',x-302,y-302,604,604,3,{signal:side?'speed':'rpm',min:0,max:side?320:8000,start:-136,sweep:272,needle:true,width:5,color:[250,10,22,255],conn:0});
}
path('M322 275V241H346V275M318 275H350M323 256H345M346 252Q354 252 354 261V267Q360 277 360 264V248L352 239M369 249L375 256L369 263','#dfdbdb',2.6);
svg+='</svg>';
const px=new Resvg(svg).render().pixels;
// Convert premultiplied RGBA to straight alpha for the icon loader.
for(let i=0;i<px.length;i+=4)if(px[i+3]&&px[i+3]<255)for(let j=0;j<3;j++)px[i+j]=Math.round(255*px[i+j]/px[i+3]);
for (const [part,x,y,w,h] of [['left',0,40,650,620],['right',1270,40,650,620],['top',650,40,620,66],['bottom',650,615,620,45]]) {
const icon='x5_virtual_'+part, crop=Buffer.alloc(w*h*4);
for(let i=0;i<h;i++){
 const start=((y+i)*1920+x)*4;
 px.copy(crop,i*w*4,start,start+4*w);
}
fs.writeFileSync(R+'art/'+icon+'.json',JSON.stringify({w,h,z:zlib.deflateSync(crop,{level:9}).toString('base64')})+'\n');
put(icon,'icon',x,y,w,h,2,{icon,conn:0,own:true});
}
label('gear',339,412,210,'s_gear','{{gear}}');
label('mode',339,488,220,'v_label','{{mode}}',{color:red});
label('scale',339,592,218,'v_label','1 / min x 1000',{color:gray});
label('speed',1581,287,294,'c_speed','{{speed}}',{conn:2});
label('unit',1581,414,144,'v_label','{{u:speed}}',{conn:2});
const slot=(n)=>({slot:String(n),fit:['v_label','head']});
label('fuel',339,337,252,'v_artist','{{slotHeadS:1}}  {{slot:1}} {{slotUnit:1}}',slot(1));
put('fuelBar','meter',228,363,222,11,3,{...a.widgets.find(w=>w.id==='fuelBar'),slot:undefined,x:228,y:298,w:222,segments:12,gap:2,colors:[white,white,white]});
label('range',681,60,242,'v_artist','{{slotHeadS:2}}  {{slot:2}} {{slotUnit:2}}',slot(2));
label('media',1030,60,408,'v_artist','{{mediaTitle}}',{ellipsis:true,showWhen:'media',conn:2});
label('modeTop',1030,60,408,'v_artist','{{mode}}',{color:gray,showWhen:'!media',conn:2});
for(let n=1;n<=2;n++){
 const y=190+(n-1)*180;
 label('name'+n,960,y,510,'v_artist','{{slotHead:'+n+'}}',{showWhen:'!mapUp',color:gray,conn:2});
 label('value'+n,960,y+51,510,'b_val','{{slot:'+n+'}} {{slotUnit:'+n+'}}',{...slot(n),showWhen:'!mapUp',conn:2});
}
for(const w of a.widgets.filter(w=>w.stripRow&&w.id!=='drive')){
 if(w.id==='strip_cover_l') Object.assign(w,{holeWhen:true,hole:[584,661,46,43],holeInset:0,holeRadius:0});
 const xs={strip_time:670,strip_ampm:805,strip_out:1130,strip_out_u:1211};
 widgets.push({...w,x:xs[w.id]||w.x,color:w.type==='fill'?dark:white});
}
fs.writeFileSync(R+'layouts/virtual.json',JSON.stringify({schemaVersion:2,name:'Virtual',theme:'minimal',mapLive:true,widgets,packWaste:1.65,slots:[{id:'1',where:'Left dial',default:'fuel'},{id:'2',where:'Top row',default:'range'}]},null,2)+'\n');
