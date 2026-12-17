const cv=document.querySelector('canvas'),c=cv.getContext('2d'),pi=Math.PI,tau=pi*2,
names='Contour Apex Glacier Meridian Salon Vector Quartz Corsa Summit Atlas'.split(' ');
const M='manrope',B='barlowcondensed',O='orbitron',S='cormorantgaramond',E='exo2';
let A,F,W='#f4f8ff',G='#a4b2c4';
function grad(g,l){l.forEach((v,i)=>g.addColorStop(i/(l.length-1),v));return g}
function lin(x,y,X,Y,...l){return grad(c.createLinearGradient(x,y,X,Y),l)}
function rad(x,y,r,...l){return grad(c.createRadialGradient(x,y,0,x,y,r),l)}
function draw(path,col,w=0){if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(path)}else{c.fillStyle=col;c.fill(path)}}
function path(d,...v){draw(new Path2D(d),...v)}
function box(x,y,w,h,col,r=0,b=0){let p=new Path2D;p.roundRect(x,y,w,h,r);draw(p,col,b)}
function dot(x,y,r,col,b=0){let p=new Path2D;p.arc(x,y,r,0,tau);draw(p,col,b)}
function arc(x,y,r,a,z,col,b=1){let p=new Path2D;p.arc(x,y,r,(a-90)*pi/180,(z-90)*pi/180);draw(p,col,b)}
function pos(x,y,r,a){return [x+r*Math.sin(a*pi/180),y-r*Math.cos(a*pi/180)]}
function line(x,y,X,Y,col,b=1){path('M'+x+' '+y+'L'+X+' '+Y,col,b)}
function glow(color,b,fn){c.save();c.shadowColor=color;c.shadowBlur=b*2;fn();c.restore()}
function text(x,y,s,h=24,col=W,f=F,w=550,k=0,a='center',sl=0){
 if(typeof s==='string' && s.startsWith('{{'))return reading(x,y,s,h,col,f,w,k,sl)
 c.save();c.translate(x,y);c.transform(1,0,-sl,1,0,0);c.font=w+' '+h+'px '+f;c.letterSpacing=k+'px';c.fillStyle=col;c.textAlign=a;c.textBaseline='middle';c.fillText(s,0,0);c.restore()
}
function tag(x,y,s,col=G,h=21){text(x,y,s,h,col,M,750,3)}
function fade(x,y,w,h,base,span=.18){
 let g=c.createLinearGradient(x,0,x+w,0);for(let [t,z] of [[0,base],[span,base+'00'],[1-span,base+'00'],[1,base]])g.addColorStop(t,z)
 box(x,y,w,h,g);box(x,y,w,h,lin(0,y,0,y+42,base,base+'00'));box(x,y+h-42,w,42,lin(0,y+h-42,0,y+h,base+'00',base))
}
function scale(x,y,r,a,z,n,steps,vals,col,sz=28,font=F,hot=99){
 for(let i=0;i<=n*steps;i++){
 let ang=a+(z-a)*i/(n*steps),major=i%steps===0,m=i/steps,ink=m>=hot?'#ff473d':col
 line(...pos(x,y,r,ang),...pos(x,y,r-(major?21:i%2?8:13),ang),major?ink:ink+'90',major?3:1.4)
 if(major&&vals===speed)label(...pos(x,y,r-48,ang),"{{spd:"+m+"}}",64,"fit_caption",27,ink);else if(major&&vals)text(...pos(x,y,r-48,ang),vals[m],sz,ink,font,600)
 }}
function pill(x,y,t,w=97,col=A){box(x-w/2,y-25,w,50,col+'18',10);box(x-w/2,y-25,w,50,col+'9f',10,1.7);text(x,y,t,32,col,E,600)}
function footer(){line(187,613,1733,613,lin(187,0,1733,0,A+'00',A+'74',A+'00'))}
function mesh(x,y,w,h,color,step=25){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 for(let i=x-h;i<x+w+h;i+=step){line(i,y,i+h*.7,y+h,color,1);line(i,y,i-h*.7,y+h,color,1)}
 c.restore()
}
function metal(x,y,r,gold=false){let p=gold?['#61402b','#ffedce','#9e6f45','#ffe8ba','#634227']:['#505664','#f6faff','#787b83','#e1ebf5','#363f4d'];return lin(x-r,y-r,x+r,y+r,...p,...p)}
function bezel(x,y,r,gold=false){
 glow('#000',24,()=>dot(x,y,r+5,'#050609'))
 dot(x,y,r,metal(x,y,r,gold));dot(x,y,r-9,'#111315');dot(x,y,r-12,metal(x,y,r,gold),2)
 for(let j=0;j<300;j++)line(...pos(x,y,r-17,j*1.2),...pos(x,y,r-13,j*1.2+.32),'#ffffff8a',1)
}
const speed='live speed scale',rpm=[0,1,2,3,4,5,6,7,8]
let mode
// Build time only. Live data always goes into widgets, never the texture.
let index,widgets,fonts
function map(x,y,w,h){c.clearRect(x,y,w,h)}
function rgba(hex){return hex.slice(1).match(/../g).map(v=>parseInt(v,16)).concat(255)}
function place(x,y){
 const m=c.getTransform()
 return [Math.round((x*m.a+m.e)/2),Math.round((y*m.d+m.f)/2),m.a/2]
}
function label(x,y,s,width,font,h,col,spacing=0){
 const [X,Y]=place(x,y)
 widgets.push({type:'text',text:s,x:X-width/2,y:Y-Math.floor(h/2),w:width,h,font,spacing,
  fit:['b_val','v_artist','v_label','m_label'].filter(n=>({b_val:45,v_artist:31,v_label:24,m_label:21})[n]<=h),
  align:'center',z:4,color:rgba(col),conn:X<=960?1:2})
}
function reading(x,y,s,h,col,f,w,k,sl){
 const scale=place(x,y)[2]
 if(h<=55){
  const width=s==='{{gear}}'?92:s==='{{u:speed}}'?138:index===1?148:index===6?156:240
  let [font,size]=h>=42?['fit_value',43]:h>=30?['fit_detail',35]:['fit_caption',27]
  return label(x,y,s,width,font,size,col,h<30?1:0)
 }
 const size=Math.round(h*scale),font='fit_'+names[index].toLowerCase()+'_'+size
 const width=s==='{{speed}}'?[402,366,306,268,386,322,318,364,350,266][index]:
             s==='{{gear}}'?[0,340,0,236,336,0,0,206,322,262][index]:index===3?246:328
 const chars=s==='{{gear}}'?'DMSPNR0123456789-':'0123456789.-'
 // Keep three-digit readings within their dial without a font change.
 const height=Math.ceil(size*1.04)
 if(!fonts[font]) bake(font,chars,f,w,size,height,sl,s,width)
 label(x,y,s,width,font,height,col,Math.round(k*scale))
}
function bake(font,chars,f,w,size,height,sl=0,s=null,width=0){
 const scratch=document.createElement('canvas'),ctx=scratch.getContext('2d')
 const setFont=()=>ctx.font=w+' '+size+'px '+f
 setFont()
 const max=Math.max(...Array.from('0123456789',n=>ctx.measureText(n).width))
 const sx=!width?1:Math.min(1,(width-12)/(s==='{{gear}}'?ctx.measureText('M8').width:s==='{{rpmK}}'?2*max+ctx.measureText('.').width:3*max))
 const pad=Math.ceil(size*(.08+sl*.5))
 const glyphs={};let pen=0
 for(const ch of chars){
  const advance=Math.ceil(ctx.measureText(ch).width*sx),width=advance+2*pad
  glyphs[ch]={x:pen,y:0,w:width,h:height,ox:-pad,advance};pen+=width
 }
 scratch.width=pen;scratch.height=height;setFont();ctx.textBaseline='middle'
 for(const [ch,g] of Object.entries(glyphs)){
  ctx.setTransform(sx,0,-sl,1,g.x+pad,height/2);ctx.fillText(ch,0,0)
 }
 fonts[font]={source:f,size,cellHeight:height,baseline:Math.round(height*.84),glyphs,width:pen,height,png:scratch.toDataURL().split(',')[1]}
}
function needle(x,y,r,a,signal,col){
 const [X,Y,s]=place(x,y),R=Math.round(r*s/.95)
 widgets.push({type:'arc',signal,min:0,max:signal==='speed'?320:8000,x:X-R,y:Y-R,w:2*R,h:2*R,
   start:-a,sweep:a*2,width:4,needle:true,z:3,conn:0,color:rgba(col)})
}
function bar(fitBar,x,y,w,h,signal,col){
 widgets.push({type:'arc',signal,min:0,max:signal==='speed'?240:8000,x,y,w,h,fitBar,z:3,conn:0,color:rgba(col)})
}
function render(i){
 c.setTransform(2,0,0,2,0,0);F=M;A=['#67e1ff','#ff5138','#88d7ff','#e6c390','#efc9a3','#60f5d8','#c9c1ff','#ffc727','#ffb55a','#a9dbff'][i]

 index=i; widgets=[];fonts={};c.clearRect(0,0,1920,720)
 if(i===0){
  const symbols='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ °/.-+:%'
  bake('fit_caption',symbols,M,700,22,27)
  bake('fit_detail',symbols,E,550,30,35)
  bake('fit_value',symbols,M,550,38,43)
 }
 design[i]()
 // Feather the bottom edge around the entire host marker region.
 c.save();c.globalCompositeOperation='destination-out'
 const edge=lin(0,428,0,478,'#0000','#000')
 box(870,428,180,184,edge)
 for(let i=0;i<230;i++){c.globalAlpha=(1+Math.cos(i*pi/230))/2;box(869-i,428,1,184,edge);box(1050+i,428,1,184,edge)}
 c.restore()
 const out=document.createElement('canvas');out.width=1920;out.height=660
 const k=out.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(cv,0,0,1920,720)
 return {name:names[i],art:out.toDataURL().split(',')[1],widgets,fonts,accent:rgba(A)}
}
const design=[]
// Contour
design.push(()=>{
 F=E;let base='#06101d';box(0,0,1920,720,base)
 map(348,72,1224,540);fade(348,72,1224,540,base,.24)
 for(let d of [0,1]){
 c.save();if(d){c.translate(1920,0);c.scale(-1,1)}
 box(0,0,610,610,rad(268,336,335,'#15518470','#0d254675','#07162c00'))
 for(let j=0;j<30;j++)path('M-10 '+(410+j*4)+'Q177 '+(910-j*7)+' 522 '+(215+j*5)+'L638 '+(82+j*4), '#2898d4'+Math.round(12+j*1.9).toString(16).padStart(2,'0'),1)
 const s='M211 562L93 441Q63 410 76 365L129 212Q152 147 221 126L383 101H633L705 68H738'
 path(s,lin(95,493,451,98,'#0f1d32','#307ac2','#0e3954','#327caa44'),14)
 glow('#0083fc',12,()=>path(s,lin(65,499,588,70,A+'55',W,A,A+'12'),3.3))
 for(let j=0;j<=60;j++){let a=-129+j*2.93;line(...pos(346,377,248,a),...pos(346,377,j%6?239:225,a),j>43&&d?'#ff6547':j%6?'#96dbff8e':W,j%6?1.7:3)}
 if(!d){bar(1,75,106,542,542,'speed',A);bar(2,1303,106,542,542,'rpm',A)}
 c.restore()}
 text(321,303,'{{speed}}',166,W,E,450,-7);tag(321,408,'{{u:speed}}',A,23);pill(299,465,'{{gear}}')
 text(1596,305,'{{rpmK}}',143,W,E,400,-4);tag(1596,408,'RPM × 1000',A);text(1596,483,'{{oil}} {{u:temp}}',33,W,E,500)
 footer()
})
// Apex
design.push(()=>{
 F=B;box(0,0,1920,720,'#09090c');map(479,204,962,402);fade(479,204,962,402,'#09090c',.2)
 for(let x of [0,1460]){mesh(x,140,460,432,'#ffffff09',15)}
 const track=(i)=>[255+17.3*i,218-27*Math.sin(i*pi/80)]
 for(let j=0;j<80;j++){let [x,y]=track(j);let clr=j>=65?'#de2b24':'#42424a'
 let d='M'+x+' '+y+'l14 0 13 -31h-14Z';path(d,clr)
 if(j%10===0)text(x+24,y-53,j/10,32,j>=65?A:W,B,600)}
 bar(3,255,151,1400,70,'rpm',A);text(1656,159,8,32,A);line(603,197,1317,197,'#f1493e',1.5)
 tag(1315,244,'RPM × 1000',G,18)
 path('M95 458H382L520 207H622M1825 458H1538L1400 207H1298','#65616a',2)
 path('M108 460H248M1812 460H1672',A,6)
 text(282,338,'{{speed}}',212,W,B,600,0,'center',.13);tag(278,434,'{{u:speed}}')
 text(1615,338,'{{gear}}',186,W,B,600,0,'center',.13);tag(1611,434,'GEAR',A)
 tag(222,514,'OIL',G);text(355,514,'{{oil}}{{u:temp}}',37);tag(1558,514,'RPM',G);text(1696,514,'{{rpm}}',37)
 footer()
})
// Glacier
design.push(()=>{
 F=M;let base='#0a1927';box(0,0,1920,720,base);c.save();c.beginPath();c.roundRect(460,110,1048,486,62);c.clip();map(460,110,1048,486);c.restore();box(460,110,1048,486,'#98b6c5',62,3)
 let x=369,y=357;c.save();c.translate(x,y);c.scale(.91,.91);c.translate(-x,-y);bezel(x,y,271);dot(x,y,250,rad(332,252,325,'#ffffff','#e5eff4','#a2b6c6'))

 scale(x,y,232,-134,134,8,5,speed,'#203444',26,M)
 needle(x,y,238,134,'speed','#0585bf')
 text(x,y-17,'{{speed}}',118,'#102436',M,550,-6);tag(x,y+60,'{{u:speed}}','#245779',18)
 text(x,y+145,'{{gear}}',42,'#14364f',M,750)
 c.restore();path('M1550 118Q1503 325 1550 541','#bee7ff90',2)
 for(let i=0;i<61;i++){let a=-23+i*.76;line(...pos(1090,332,492,a+90),...pos(1090,332,i%6?501:514,a+90),'#556371',2)}
 tag(1688,204,'ENGINE',G,18);text(1688,253,'{{rpm}}',49,W,M,500,-1);tag(1688,307,'RPM',A,17)
 line(1638,366,1782,366,'#85b3d377');text(1711,438,'{{oil}}{{u:temp}}',54);tag(1710,489,'OIL TEMP',A,17)
 footer()
})
// Meridian
design.push(()=>{
 let base='#041a19';F=S;box(0,0,1920,720,base);mesh(0,0,1920,613,'#f3d39512',26)
 map(441,102,1038,478);fade(441,102,1038,478,base,.18)
 line(388,100,1532,100,A+'8a');line(388,584,1532,584,A+'8a')
 for(let d=0;d<2;d++){
 let x=d?1552:368,y=353;c.save();c.translate(x,y);c.scale(.93,.93);c.translate(-x,-y);bezel(x,y,264,true);dot(x,y,244,rad(x-26,y-60,318,'#185052','#0a3433','#001212'))
 for(let i=0;i<400;i++)line(...pos(x,y,128,i*.9),...pos(x,y,240,i*.9+.25),'#f1dbbd11')
 scale(x,y,232,-137,137,8,5,d?rpm:speed,'#fae9cf',33,S,d?7:99)
 arc(x,y,149,-137,137,A,1.2);arc(x,y,142,-137,137,A+'6a')
 needle(x,y,234,137,d?'rpm':'speed',A)
 text(x,y-12,d?'{{rpmK}}':'{{speed}}',101,'#fff7df',S,600);tag(x,y+52,d?'RPM × 1000':'{{u:speed}}',A,16)
 text(x,y+169,d?'{{gear}}':'{{oil}} {{u:temp}}',35,A,M,500);c.restore()}
 footer()
})
// Salon
design.push(()=>{
 let base='#1a0e19';box(0,0,1920,720,base)
 map(421,112,1078,439);fade(421,112,1078,439,base,.17)
 for(let side of [0,1]){
 c.save();if(side){c.translate(1920,0);c.scale(-1,1)}
 box(0,0,530,612,rad(185,254,390,'#81415182','#54203465','#38132000'))
 for(let i=0;i<72;i++){
 let k=i*3.6;path('M-20 '+(320+k)+'C134 '+(699-k*.12)+' 454 '+(596-k*.22)+' '+(539+k*1.3)+' 82',lin(0,0,590,0,'#aa65746a','#ffe2bd4c','#d67a8c00'),1.05)}
 path('M100 181Q292 73 659 73H790M160 568H758',lin(85,0,735,0,A+'11',A,A+'48'),1.7)
 c.restore()}
 text(286,290,'{{speed}}',202,'#fff4e4',S,500,-5);tag(286,411,'{{u:speed}}',A,21)
 text(1634,290,'{{gear}}',147,'#fff4e4',S,500,-3);tag(1634,411,'{{rpm}} RPM',A,21)
 for(let x of [286,1634]){
 line(x-103,371,x-12,371,A);line(x+12,371,x+103,371,A);path('M'+x+' 365l6 6 -6 6 -6 -6Z',A)}
 footer()
})
// Vector
design.push(()=>{
 let base='#050d15';box(0,0,1920,720,base)
 map(524,93,879,459);fade(524,93,879,459,base,.13)
 for(let side of [0,1]){
 c.save();if(side){c.translate(1920,0);c.scale(-1,1)}
 let col=side?'#ff7966':A
 box(6,79,510,521,rad(272,291,277,col+'29',col+'00'))
 for(let i=0;i<45;i++){
 let y=513-i*8.1,x=89+Math.pow(i/45,2)*151
 let fill=i>36&&side?'#ff534b':col
 let d='M'+x+' '+y+'h'+(i%5?44:62)+'l3 -5h-'+(i%5?44:62)+'Z'
 path(d,fill+'4c')
 }
 for(let j=0;j<28;j++)path('M'+(135+j*12)+' 543l19 -16',col+'46',2)
 path('M74 532L128 568H476L562 114H732',lin(0,560,620,110,col+'26',col,col+'08'),2)
 path('M220 126H470L493 148',col,3);c.restore()}
 F=O;text(321,309,'{{speed}}',132,W,O,600,0,'center',.12);tag(319,409,'{{u:speed}}',A,22)
 text(1593,306,'{{rpmK}}',111,W,O,550,0,'center',.12);tag(1594,409,'RPM × 1000','#ff917b')
 bar(4,88,145,224,372,'speed',A);bar(5,1608,145,224,372,'rpm','#ff7966');pill(960,631,'{{gear}}',135)
 footer()
})
// Quartz
design.push(()=>{
 let base='#11131b';box(0,0,1920,720,base);F=M
 map(490,92,1070,516);fade(490,92,1070,516,base,.12)
 for(let i=0;i<34;i++)path('M65 '+(228+9*i)+'L347 '+(25+9*i)+'L974 '+(82+9*i), '#d0cfff0b',1.5)
 const gems=[[376,360,255],[1580,222,123],[1580,487,116]]
 for(let j=0;j<3;j++){
 let [x,y,r]=gems[j];bezel(x,y,r);dot(x,y,r-15,rad(x-18,y-32,r,'#4c4961','#282735','#100e19'))
 for(let i=0;i<84;i++)arc(x,y,(r-17)*i/84,0,360,'#c2c9f519',.75)
 if(j===0){
 scale(x,y,238,-124,124,8,5,rpm,W,24,M,7)
 arc(x,y,191,-124,124,'#827a90',2);needle(x,y,242,124,'rpm','#fa8f91')
 text(x,y-21,'{{speed}}',123,W,M,400,-8);tag(x,y+60,'{{u:speed}}',A,18)
 text(x,y+161,'{{gear}}',43,W,E,450);tag(x,y+206,'RPM × 1000',G,14)
 }else{
 for(let k=0;k<33;k++)line(...pos(x,y,r-24,-132+k*8.25),...pos(x,y,r-(k%4?30:37),-132+k*8.25),'#88819c',k%4?2:3)
 if(j===2)text(x,y-9,'{{oil}}{{u:temp}}',43,W,M,500,-1)
 if(j===2)tag(x,y+34,'OIL',A,15)}
 }
 footer()

})
// Corsa
design.push(()=>{
 F=B;box(0,0,1920,720,'#0b0b0b')
 for(let j=0;j<170;j++)line(j*15-350,605,j*15+50,30,'#ffffff09',5)
 map(440,95,1030,502);fade(440,95,1030,502,'#0b0b0b',.16)
 path('M450 598H1350L1466 95H487',lin(100,130,987,450,'#ffffff00','#bcbab8','#4f5053'),2)
 let x=374,y=353;c.save();c.translate(x,y);c.scale(.895,.895);c.translate(-x,-y);bezel(x,y,278)
 dot(x,y,259,rad(x-65,y-100,375,'#ffe985','#ffcb0c','#d28e00'))
 scale(x,y,249,-134,134,8,10,rpm,'#141414',39,B,7)
 for(let i=67;i<=80;i++){let a=-134+i*3.35;arc(x,y,238,a-1.35,a+1.35,'#e33111',24)}
 arc(x,y,170,-134,134,'#a96e00',2)
 needle(x,y,252,134,'rpm','#181712');dot(x,y,130,'#211f1e');dot(x,y,125,rad(x-50,y-45,182,'#343333','#101010'))
 text(x,y-20,'{{gear}}',110,W,B,600,0,'center',.08);tag(x,y+56,'GEAR',A,17)
 text(x,y+180,'RPM × 1000',24,'#282017',E,800)
 c.restore();text(1590,322,'{{speed}}',201,W,B,600,0,'center',.1);tag(1588,439,'{{u:speed}}',A,24)
 for(let j=0;j<7;j++)path('M'+(1494+j*26)+' 179l9 -20h17l-9 20Z','#3c3a38')
 bar(6,1494,159,182,20,'rpm',A);text(1588,512,'{{oil}} {{u:temp}}',38,W,E,500)
 footer()
})
// Summit
design.push(()=>{
 F=E;let base='#161614';box(0,0,1920,720,base)
 map(370,96,1180,496);fade(370,96,1180,496,base,.19)
 for(let side of [0,1]){
 c.save();if(side){c.translate(1920,0);c.scale(-1,1)}
 box(0,0,538,613,rad(224,322,325,'#99521150','#54321310','#19181100'))
 for(let i=0;i<50;i++){let d=''
 for(let j=0;j<121;j++){
 let k=j*tau/120,r=110+i*7+18*Math.sin(4*k+i*.02)+21*Math.cos(3*k-i*.016)+7*Math.sin(k*10)
 d+=(j?'L':'M')+(262+r*Math.sin(k))+' '+(328+r*Math.cos(k)*.84)
 }path(d,rad(260,328,345,'#ffd09700','#ffd09705','#ffd09740','#ffd09700'),1.15)}
 path('M76 448L178 150H413L475 209',lin(80,424,469,92,'#ffaa3200',A,'#ffa13108'),2.4)
 for(let j=0;j<36;j++)line(128+j*8.7,466,135+j*8.7,450,'#726451',5)
 c.restore()}
 text(298,292,'{{speed}}',152,W,E,550,-5);tag(298,392,'{{u:speed}}',A,22)
 text(1622,292,'{{gear}}',126,W,E,550,-4);tag(1622,392,'{{rpm}} RPM',A,19)
 bar(7,125,449,322,18,'speed',A);bar(8,1473,449,322,18,'rpm',A);text(1630,531,'{{oil}} {{u:temp}}',31,W,E)
 footer()
})
// Atlas
design.push(()=>{
 F=M;box(0,0,1920,720,'#091525');map(348,72,1224,540);fade(348,72,1224,540,'#091525',.103)
 for(let j=0;j<34;j++)for(let side of [0,1]){
 c.save();if(side){c.translate(1920,0);c.scale(-1,1)}
 path('M-30 '+(355+j*6)+'Q250 '+(889-j*9)+' 429 '+(160+j*3)+'L558 68',lin(40,370,530,230,'#1e74bb20','#7bceff67','#71befe00'),1.3);c.restore()}
 box(0,0,1920,720,rad(960,320,1010,'#07121a00','#09131b00','#060f1adc'))
 box(0,0,1920,720,lin(0,0,0,720,'#030d1bdd','#030d1b00','#030d1b00','#030d1b00','#030d1bf9'))
 for(let side=0;side<2;side++){
 let x=side?1575:345
 glow('#040b15',23,()=>box(x-143,185,286,337,'#081320dc',72))
 box(x-143,185,286,337,lin(0,185,0,521,'#bde2ff80','#c4efff0b','#c7ecff61'),72,1.8)
 line(x-90,403,x+90,403,'#a4cfff52')
 text(x,292,side?'{{gear}}':'{{speed}}',side?100:122,W,M,500,-6)
 tag(x,363,side?'{{rpm}} RPM':'{{u:speed}}',A,18)
 if(side)text(x,460,'{{oil}} {{u:temp}}',32,W,M);
 }

 footer()
})
