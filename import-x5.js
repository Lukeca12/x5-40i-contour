// Run from this directory with the 1.2.0 source's apps/x5contour as argv[2].
const path=require('path'),fs=require('fs'),z=require('zlib');
const src=path.resolve(process.argv[2]), out='apps/x5bench/';
const save=(f,v)=>fs.writeFileSync(out+f,JSON.stringify(v,null,2)+'\n');
const spec=require('./apps/x5bench/app.json');
const options=[['off',"Off (BMW's own cluster)"]];
for(const entry of require(src+'/themes_index').themes){
  const t=require(src+'/'+entry.module), key=entry.module.slice(6);
  const name=entry.name.replace(/^X5 (40i )?/,'');
  options.push([key,name]);
  const accent=Array.from(Buffer.from((key==='contour'?'#58d6ff':t.palettes.night.colors.accent).slice(1),'hex')).concat(255);
  const widgets=[{id:'frame',type:'boxes',class:'content',z:0,x:0,y:0,w:1920,h:646,
    color:[8,16,25,255],hole:[0,0,1920,646],holeWhen:'mapUp',holeInset:0,holeRadius:0,boxes:[]}];
  const pods=t.signals.includes('engine.rpm');
  for(const p of t.images){
    const {x,y,w,h}=p;
    const icon='x5_'+key+'_'+p.componentId.replace(/-/g,'_');
    const buf=fs.readFileSync(path.join(src,p.file));
    if(buf.length!==4*w*h)throw Error(icon);
    save('hud/art/'+icon+'.json',{w,h,z:z.deflateSync(buf).toString('base64')});
    widgets.push({id:icon,type:'icon',icon,x,y,w,h,z:x<960?1:2,class:'content',own:!pods});
  }
  function text(id,x,y,w,font,value,color='fg'){
    const h=require('./'+out+'hud/fonts/'+font+'.json').cellHeight;
    widgets.push({id,type:'text',class:'content',z:pods?(x<960?4:5):(y<500?4:5),x:x-w/2,y:y-Math.floor(h/2),w,h,
      font,text:value,color,align:'center'});
  }
  const dark=[8,14,24,255],ink=key==='corsa'?dark:'fg';
  if(pods){
    const cy=key==='summit'?302:286;
    text('speed',320,cy,206,'m_speed','{{speed}}');
    text('speedunit',320,cy-52,110,'m_label','{{u:speed}}');
    text('gear',320,cy+68,160,'b_gear','{{gear}}',accent);
    text('rpm',1600,cy,204,'m_val','{{rpm}}',ink);
    text('rpmUnit',1600,cy-40,90,'m_label','RPM',ink);
    text('outside',1600,cy+56,160,'r_label','{{ambientN}}{{u:temp}}',ink);
    // Shift the clock inwards on the sloping instrument hood.
    text('clock',1320,65,204,'m_val','{{time}}');
    widgets.push({id:'clockBg',type:'fill',class:'content',x:1202,y:32,w:236,h:66,z:3,color:dark});
    for(const p of t.pieces.filter(p=>p.key.endsWith('-band'))){
      const b=p.dynamics[0].binding,arc=p.shader==='arc-band';
      const r=arc?p.statics.u_geo[3]+6-(key==='corsa'?5:0):0;
      widgets.push(Object.assign({id:p.key,type:arc?'arc':'meter',class:'content',z:3,
        signal:b.signal==='engine.rpm'?'rpm':'speed',min:0,max:b.rangeMax,color:accent},
        arc?{x:p.x+p.w/2-r,y:p.y+p.h/2-r,w:r*2,h:r*2,width:12,start:225,sweep:270}:
        {x:p.x,y:p.y,w:p.w,h:p.h,vertical:p.h>p.w,segments:p.statics.u_seg[1],gap:3,colors:[accent,accent,accent]}));
    }
  }else{
    text('speed',455,82,200,'m_speed','{{speed}}');
    text('speedunit',455,128,110,'m_label','{{u:speed}}');
    text('gear',636,83,122,'b_gear','{{gear}}',accent);
    text('clock',1450,88,206,'m_val','{{time}}');
    text('outside',1276,84,142,'r_label','{{ambientN}}{{u:temp}}');
  }
  text('fuelTitle',72,592,116,'m_label','FUEL');
  text('fuel',244,592,188,'b_val','{{fuelPct}}%');
  text('range',1668,592,196,'m_val','{{range}}');
  text('rangeUnit',1842,592,144,'r_label','{{u:dist}}');
  save('hud/layouts/'+key+'.json',{schemaVersion:2,name,theme:'minimal',mapLive:true,widgets});
}
Object.assign(spec,{id:'x5bench',title:'X5 Contour Lab',version:'0.1.0',autostart:false,loggingId:'X5BL',
 description:'Bench simulation only. Nine X5 themes on Bimmer Lab Cluster Themes.'});
const defaults={byMode:false,keepStrip:true,autoStart:false,units:'metric',clock:'24h',holiday:'off',mapInTheme:false,demo:false};
for(const s of spec.settings){
  if(['hudLayout','inComfort','inSport','inEco','inHybrid','inElectric'].includes(s.key)){
    s.options=(s.key==='inElectric'||s.key==='inHybrid')?[['same','Same as the drive mode'],...options]:options;
    s.default='off';
  }
  if(s.key in defaults)s.default=defaults[s.key];
}
save('app.json',spec);
