const fs = require('fs'),
  { styles } = require('./build');
const names = {
  atlas: '全景导航',
  salon: '银环双表',
  corsa: '竞速黄盘',
  contour: '冰蓝等高线',
  apex: '赤红赛道',
  glacier: '极光绿',
  meridian: '琥珀细纹',
  vector: '蓝红折线',
  quartz: '玫红晶环',
  summit: '落日地平线',
};
const html =
  `<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>X5 Contour · 仪表设计</title>
<style>
*{box-sizing:border-box}body{background:#04090f;color:#ebf2fc;margin:0;font:16px system-ui,sans-serif}main{max-width:1600px;width:94%;margin:3vh auto}
header,footer{display:flex;justify-content:space-between;align-items:center;gap:15px;color:#98aebe;font-size:13px;letter-spacing:1px}
header strong{color:white;font-size:22px;font-weight:550}header em{color:#8ecaf9;font-size:13px;letter-spacing:3px;font-style:normal}
section{display:grid;grid-template-columns:repeat(10,1fr);gap:8px;margin:22px auto}input{position:absolute;opacity:0;width:1px;height:1px}
figure{display:none;margin:0;grid-area:1/1/2/-1;background:#081019;overflow:hidden;border:1px solid #1f3042;border-radius:16px}
img{width:100%;height:auto;display:block}label{grid-row:2;cursor:pointer;border:1px solid #233242;color:#b7c8d8;padding:15px 5px;text-align:center;border-radius:8px;background:#0b121c}
label:before{content:"";display:block;background:var(--a);height:3px;width:28%;margin:0 auto 10px;border-radius:2px}
label:hover{background:#162430}input:focus-visible+label{outline:2px solid white}input:checked+label{border-color:var(--a);color:white;background:color-mix(in srgb,var(--a) 11%,#081019)}input:checked+label+figure{display:block}
span{display:block;font-size:12px;color:#9cb0c6;margin-top:5px}footer{letter-spacing:0;font-size:12px}
@media(max-width:950px){section{grid-template-columns:repeat(5,1fr)}label{grid-row:auto;padding:9px 0}header strong{font-size:18px}header em{display:none}footer{flex-wrap:wrap}label:before{margin-bottom:5px}main{width:97%}}
@media(max-width:500px){section{grid-template-columns:repeat(2,1fr)}}
</style><main><header><strong>X5 Contour <em>　G05 / xDrive40i</em></strong> 10 款仪表设计</header><section>` +
  Object.keys(names)
    .map(
      (id, i) =>
        `<input type="radio" name="style" id="${id}" ${i ? '' : 'checked'}><label for="${id}" style="--a:${styles[id][0]}">${id[0].toUpperCase() + id.slice(1)}<span>${names[id]}</span></label><figure><img width="1920" height="720" alt="${names[id]}" src="data:image/png;base64,${fs.readFileSync('captures/' + id + '-full.png').toString('base64')}"></figure>`,
    )
    .join('') +
  '<\/section><footer>点击主题或用方向键切换　·　1920 × 720 <small>模拟地图与读数 / 未经实车验证</small></footer></main></html>';
fs.writeFileSync(process.argv[2] || 'gallery.html', html);
