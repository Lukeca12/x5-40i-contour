const fs = require('fs'),
  z = require('zlib');
const { Resvg } = require('../X5-source/tools/node_modules/@resvg/resvg-js');
const { scene, defs, styles, repeat, dial, wing, label, line, rgb } = require('./build');
const dir = 'apps/x5bench/hud/';
function save(file, v) {
  fs.writeFileSync(dir + file + '.json', JSON.stringify(v, null, 2) + '\n');
}
for (const [key, [a, b, motif]] of Object.entries(styles)) {
  const widgets = [
    {
      id: 'frame',
      type: 'boxes',
      class: 'content',
      z: 0,
      x: 0,
      y: 0,
      w: 1920,
      h: 646,
      color: rgb('#081019'),
      hole: [0, 0, 1920, 646],
      holeWhen: 'mapUp',
      holeInset: 0,
      holeRadius: 0,
      boxes: [],
    },
  ];
  function art(id, x, y, w, h, s, extra = {}) {
    const icon = 'x5_' + key + '_' + id;
    const doc = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}">${defs(a, b)}${s}</svg>`;
    const pixels = new Resvg(doc, {
      font: { loadSystemFonts: false, fontFiles: ['design/BarlowSemiCondensed-SemiBold.ttf'] },
    }).render().pixels;
    // resvg returns premultiplied RGBA; the upstream image painter accepts straight RGBA.
    for (let i = 0; i < pixels.length; i += 4) {
      const alpha = pixels[i + 3];
      if (!alpha || alpha === 255) continue;
      for (let j = 0; j < 3; j++)
        pixels[i + j] = Math.min(255, Math.round((pixels[i + j] * 255) / alpha));
    }
    save('art/' + icon, { w, h, z: z.deflateSync(pixels).toString('base64') });
    widgets.push({
      id: icon,
      type: 'icon',
      icon,
      x,
      y,
      w,
      h,
      z: id === 'car' ? 1 : 2,
      class: 'content',
      own: true,
      ...extra,
    });
  }

  const white = rgb('#f3f8ff'),
    dark = rgb('#181814'),
    pale = rgb('#b6cce1');
  function txt(id, x, y, w, font, text, color = white) {
    const h = JSON.parse(fs.readFileSync(dir + 'fonts/' + font + '.json')).cellHeight;
    widgets.push({
      id,
      type: 'text',
      text,
      font,
      color,
      x: x - w / 2,
      y: y - Math.floor(h / 2),
      w,
      h,
      z: x < 960 ? 4 : 5,
      align: 'center',
      class: 'content',
    });
  }
  if(key==='atlas'){
    require('./atlas')({widgets,art,txt,save});
    continue;
  }
  art('car', 500, 98, 920, 440, scene(a, b, motif), { toggle: '!mapUp' });
  for (const right of [false, true]) {
    const cx = right ? 1580 : 340,
      cy = 311;
    const circle = ['salon', 'quartz'].includes(key) || (key === 'corsa' && right);
    const gold = key === 'corsa' && right,
      ink = gold ? dark : white;
    const R = key === 'quartz' ? 184 : gold ? 209 : 198;
    const accent = rgb(a);
    let s = '<ellipse cx="340" cy="327" rx="338" ry="318" fill="url(#wash)"/>';
    s +=
      '<g transform="translate(340 311)">' +
      (circle ? dial(key, right, a, b) : wing(key, right, a, b)) +
      '</g>';
    const face = s;
    s = '';
    // Footer with a custom fuel pump or journey symbol.
    s +=
      '<path d="M60 553H477L516 589L477 628H60Z" fill="url(#panel)"/><path d="M60 553H476L514 589L476 628H60" stroke="url(#beam)" stroke-width="2" fill="none"/>';
    s += '<path d="M170 568V612" stroke="#42536a"/>';
    if (right) s = '<g transform="translate(680 0) scale(-1 1)">' + s + '</g>';
    s += '<rect x="224" y="531" width="232" height="1" fill="url(#beam)" opacity=".5"/>';
    s = (right && !circle ? '<g transform="translate(680 0) scale(-1 1)">' + face + '</g>' : face) + s;
    const sym = right
      ? 'M0 -17L16 15L0 9L-16 15Z'
      : 'M-14 16V-14H4V16M-17 16H7M-13 -3H4M5 1Q12 0 11 7V11Q16 16 17 10V-5L11 -12';
    s +=
      '<g transform="translate(' +
      (right ? 553 : 127) +
      ' 591)"><path d="' +
      sym +
      '" stroke="' +
      a +
      '" stroke-linejoin="round" fill="none" stroke-width="3"/></g>';
    if (right) {
      s += label(231, 599, 'RANGE', '#acbed4', 19, 3);
      txt('range', 1590, 591, 150, 'b_val', '{{range}}');
      txt('rangeUnit', 1720, 592, 110, 'r_label', '{{u:dist}}', pale);
      txt('clock', 1442, 71, 194, 'm_val', '{{time}}');
      s += '<path d="M68 42H309L348 96H42Z" fill="#081019" opacity=".92"/>';
    } else {
      s += label(430, 599, 'FUEL', '#acbed4', 19, 3);
      txt('fuel', 270, 591, 182, 'b_val', '{{fuelPct}}%');
      s += '<path d="M350 42H595L622 96H321Z" fill="#081019" opacity=".92"/>';
      s += label(476, 80, key.toUpperCase(), a, 23, 4);
      s += repeat(3, (i) => line(359 + i * 9, 80, 367 + i * 9, 62, a, 4, 0.38 + 0.28 * i));
    }
    const signal = right ? 'rpm' : 'speed',
      band = {
        id: signal + 'Band',
        signal,
        class: 'content',
        z: 3,
        min: 0,
        max: right ? 8000 : 330,
        color: gold ? rgb('#fb5e28') : accent,
      };
    if (circle) {
      const radius = R - 68;
      widgets.push({
        ...band,
        type: 'arc',
        start: 225,
        sweep: 270,
        width: 7,
        x: cx - radius,
        y: cy - radius,
        w: 2 * radius,
        h: 2 * radius,
      });
    } else {
      const vert = key === 'vector' || key === 'apex';
      const w = vert ? 10 : 366,
        h = vert ? 164 : 8;
      widgets.push({
        ...band,
        type: 'meter',
        vertical: vert,
        x: vert ? cx + (right ? -207 : 197) : cx - 183,
        y: vert ? 229 : 212,
        w,
        h,
        segments: vert ? 22 : 46,
        gap: 2,
        colors: [accent, accent, accent],
      });
      if (vert)
        s += repeat(13, (i) =>
          line(
            right ? 150 : 530,
            229 + i * 13.5,
            right ? 150 + (i % 3 ? 8 : 18) : 530 - (i % 3 ? 8 : 18),
            229 + i * 13.5,
            '#a4b8cd',
            1.5,
            0.8,
          ),
        );
      else
        s += repeat(47, (i) =>
          line(157 + i * 7.95, 205, 157 + i * 7.95, 205 - (i % 5 ? 4 : 10), '#a4b8cd', 1.5, 0.68),
        );
    }
    const compact = key === 'quartz';
    if (right) {
      txt('rpm', cx, 295, compact ? 202 : 252, compact ? 'm_val' : 'value', '{{rpm}}', ink);
      txt('outside', cx, 386, 166, 'r_label', '{{ambientN}}{{u:temp}}', gold ? dark : pale);
      s += label(340, 354, 'R P M', gold ? '#292521' : a, 18, 2);
    } else {
      txt(
        'speed',
        cx,
        compact ? 291 : 286,
        compact ? 196 : 244,
        compact ? 'value' : 'big',
        '{{speed}}',
      );
      txt('unit', cx, 349, 120, 'm_label', '{{u:speed}}', pale);
      s +=
        '<rect x="291" y="368" width="98" height="46" rx="13" fill="' +
        a +
        '" fill-opacity=".12" stroke="' +
        a +
        '" stroke-opacity=".56"/>';
      txt('gear', cx, 391, 104, 's_label', '{{gear}}', accent);
    }
    art(right ? 'east' : 'west', right ? 1240 : 0, 0, 680, 642, s);
  }
  save('layouts/' + key, {
    schemaVersion: 2,
    name: key[0].toUpperCase() + key.slice(1),
    theme: 'minimal',
    mapLive: false,
    widgets,
  });
}
