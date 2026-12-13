'use strict';
// Atlas: a live host window with two static trim sheets and two text sheets.
// The demo streets are only composited by the desktop preview tool.
const {rgb,label,line,repeat}=require('./build');
module.exports=function atlas({widgets,art,txt,save}){
 widgets[0].hole[3]=486;
 const white=rgb('#fffaf0'),ice=rgb('#95e5ff');
 const pump='<path d="M-13 14V-14H4V14M-16 14H7M-13 -3H4M4 1Q10 0 10 7V10Q16 16 16 9V-5L10 -12" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>';
 const top=`<defs><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#19212d" stop-opacity=".96"/><stop offset="1" stop-color="#040911" stop-opacity=".90"/></linearGradient></defs>
 <path d="M425 0H1075L1065 63Q1064 73 1052 73H448Q436 73 435 63Z" fill="url(#glass)" stroke="#94aab9" stroke-opacity=".55"/>
 <path d="M440 69H1060" stroke="#e6f2fb" stroke-width="2"/>
 <g color="#fffaf0" transform="translate(469 36)">${pump}</g>
 ${line(660,14,660,58,'#647382')}${line(983,14,983,58,'#647382')}
 <path d="M691 42V24L713 19V37M691 28L713 23" stroke="#dde7f4" stroke-width="3" fill="none"/>
 <g fill="#dde7f4"><ellipse cx="686" cy="43" rx="7" ry="5"/><ellipse cx="708" cy="38" rx="7" ry="5"/></g>
 <path d="M1024 16L1040 53L1024 45L1008 53Z" fill="#95e5ff" stroke="#e3f7ff" stroke-width="2"/>
 <rect x="3" y="96" rx="16" width="316" height="202" fill="url(#glass)" stroke="#9baec3" stroke-opacity=".52"/>
 <g color="#a0ebae" transform="translate(46 140)">${pump}</g>
 ${label(141,146,'FUEL LEVEL','#dce3ec',20,2)}
 ${line(29,226,291,226,'#394354')}
 ${repeat(5,i=>line(36+62*i,252,36+62*i,259,'#aab1c0',2))}
 ${label(37,283,'E','#fba18f',20)}${label(160,283,'1/2','#c7ced5',18)}${label(285,283,'F','#ecf4fc',20)}`;
 art('status',210,49,1100,306,top);
 const trim=`<defs><linearGradient id="deck" x2="0" y2="1"><stop stop-color="#10141e"/><stop offset="1" stop-color="#030609"/></linearGradient></defs>
 <path d="M0 40H167L189 4H649L682 42H1238L1271 4H1731L1753 40H1920V202H1320V126H740V202H0Z" fill="url(#deck)"/>
 <path d="M0 40H167L189 4H649L682 42H1238L1271 4H1731L1753 40H1920" fill="none" stroke="#aab6c8" stroke-width="2"/>
 ${[205,1287].map(x=>`<path d="M${x-9} 33L${x} 15H${x+418}L${x+427} 33Z" stroke="#e4e0db" stroke-width="2" fill="#222932"/>`).join('')}
 <path d="M573 15H623L632 33H580Z" fill="none" stroke="#fb5f2c" stroke-width="4"/>
 ${label(558,63,'1 / min × 1000','#f5eedd',18,1)}
 ${label(1360,63,'SPEED','#dfebfc',17,3)}
 ${line(712,113,1208,113,'#8395a9',1.5)}
 ${line(960,62,960,99,'#8093a4',2)}
 <path d="M772 73a12 12 0 1 1 0 1M784 63v11l7 4" stroke="#a8c9de" fill="none" stroke-width="2.5"/>
 <path d="M1006 80V62a4 4 0 0 1 8 0V80a8 8 0 1 1-8 0Z" fill="none" stroke="#a8c9de" stroke-width="2.5"/>
 <path d="M100 165H278L300 190H100M1820 165H1642L1620 190H1820" fill="#151e2a" opacity=".65"/>`;
 art('base',0,444,1920,202,trim);
 function text(id,x,y,w,font,value,color=white){
   txt(id,x,y,w,font,value,color);
   const item=widgets[widgets.length-1];
   item.z=y<400?4:5;
   return item;
 }
 text('range',742,86,112,'m_val','{{range}}');
 text('distance',832,91,66,'r_label','{{u:distLc}}');
 Object.assign(text('media',1060,86,250,'v_artist','{{mediaTitle}}'),{ellipsis:true,showWhen:'media'});
 text('fuel',370,237,210,'b_val','{{fuelPct}}%');
 text('gear',398,550,204,'n_gear','{{gear}}');
 text('drive',398,617,380,'s_label','{{mode}}');
 text('speed',1510,550,262,'big','{{speed}}');
 text('speedUnit',1510,618,138,'r_label','{{u:speedLc}}');
 text('clock',873,523,144,'v_artist','{{time}}');
 text('ambient',1100,523,156,'r_label','{{ambientN}}{{u:temp}}');
 function meter(id,signal,x,y,w,h,max,n,color){
   widgets.push({id,type:'meter',class:'content',z:3,signal,x,y,w,h,min:0,max,segments:n,gap:3,
    trackColor:rgb('#404a58'),colors:[color,color,color]});
 }
 meter('fuelBar','fuel',246,284,248,12,1,20,rgb('#aceda3'));
 meter('tach','rpm',206,463,416,10,8000,8,white);
 meter('velocity','speed',1288,463,416,10,330,8,white);
 save('layouts/atlas',{schemaVersion:2,name:'Atlas',theme:'minimal',mapLive:true,widgets});
};
