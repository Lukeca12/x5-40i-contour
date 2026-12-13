// Desktop only. A synthetic neighbourhood for checking contrast against the live window.
// Never included as a map layer in a cluster layout.
const {Resvg}=require('../X5-source/tools/node_modules/@resvg/resvg-js');
module.exports=function mapPreview(){
 let state=1349;
 const rand=()=> (state=state*16807%2147483647)/2147483647;
 const road=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'" fill="none"/>';
 const label=(x,y,s,r=0,size=22,color='#f4f6ff')=>`<text transform="translate(${x} ${y}) rotate(${r})" font-family="Barlow Semi Condensed" font-size="${size}" font-weight="600" text-anchor="middle" fill="${color}" stroke="#33445d" stroke-width="5" paint-order="stroke">${s}</text>`;
 let s='<rect width="1920" height="486" fill="#43516c"/><g transform="rotate(-12 960 250)">';
 for(let i=-2;i<14;i++)for(let j=-5;j<8;j++){
   const x=i*168,y=j*103;
   s+=`<rect x="${x+5}" y="${y+4}" rx="9" width="158" height="95" fill="${rand()<.09?'#415e62':'#495975'}"/>`;
   for(let m=0;m<3;m++)for(let n=0;n<2;n++){
     if(rand()<.19)continue;
     const w=18+rand()*29,h=12+rand()*24;
     s+=`<rect x="${x+12+m*50}" y="${y+n*42+13}" width="${w}" height="${h}" rx="2" fill="#687997" stroke="#596b89" stroke-width="2"/>`;
   }
 }
 for(let i=-2;i<14;i++)s+=road('M'+168*i+' -480v1600','#8593ad',i%3===0?8:4);
 for(let i=-4;i<10;i++)s+=road('M-300 '+103*i+'H2300','#8390ab',i%2===0?6:3);
 s+='</g><path d="M1190 0L1510 0 1478 146 1307 187 1194 115Z" fill="#365d58"/>';
 for(let i=0;i<95;i++)s+='<circle cx="'+(1318+rand()*149)+'" cy="'+(rand()*133)+'" r="'+(3+rand()*10)+'" fill="#48766b"/>';
 s+=road('M-50 473Q309 547 578 158T1046 -102','#405b86',52)+road('M-50 473Q309 547 578 158T1046 -102','#527aaf',37);
 const main='M-20 257L540 302Q650 310 723 285L1150 159Q1200 145 1250 164L1960 372';
 const bypass='M1430 540Q1532 343 1580 203T1685 -22';
 const north='M960 545L960 215 Q960 167 928 129L805 -40';
 const west='M358 548L717 -54';
 for(const d of [west,bypass,main,north]){
   s+=road(d,'#293b54',30)+road(d,'#a6b3c5',23)+road(d,'#475c73',17)+road(d,'#63cba3',12)+road(d,'#3d716d',2);
 }
 s+=road('M1512 241L1750 311','#ed9e5d',11)+road('M1650 282L1750 311','#ed6959',11);
 const route='M960 503V252 Q960 222 990 206L1150 159Q1200 145 1250 164L1515 242Q1554 252 1570 226L1686 -32';
 s+=road(route,'#17346f',27)+road(route,'#bedfff',21)+road(route,'#397bf4',15);
 s+=label(628,148,'Cedar Avenue',-59)+label(1195,339,'Pacific Street',-12)+label(768,406,'Birch Lane',-12,19)+label(1773,243,'Hillcrest Road',16)+label(1404,76,'RIVERSIDE',0,23,'#bcf5d1')+label(1404,102,'PARK',0,21,'#bcf5d1')+label(804,229,'Harbour Drive',-16,20)+label(1080,400,'Bayside',0,26);
 s+='<g transform="translate(960 333)"><circle r="64" fill="#529afa" fill-opacity=".21"/><circle r="35" fill="#123c85" stroke="#feffff" stroke-width="4"/><circle r="29" fill="#357efa"/><path d="M0 -23L19 18L0 10L-19 18Z" fill="#fff"/></g>';
 s+=label(1714,393,'150 m',0,21)+road('M1648 401v6h132v-6','#f7fbff',3);
 s+='<defs><radialGradient id="shade" r=".69"><stop offset=".36" stop-color="#060f21" stop-opacity="0"/><stop offset="1" stop-color="#060f21" stop-opacity=".47"/></radialGradient></defs><rect width="1920" height="486" fill="url(#shade)"/>';
 return new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="486">'+s+'</svg>',{font:{loadSystemFonts:false,fontFiles:['design/BarlowSemiCondensed-SemiBold.ttf']}}).render().pixels;
};
