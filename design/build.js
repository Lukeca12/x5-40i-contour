'use strict';
const fs = require('fs');

const car = fs.readFileSync('design/car.svg', 'utf8');
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rgb = (c) => [...Buffer.from(c.slice(1), 'hex'), 255];
const styles = {
  atlas: ['#95e5ff', '#466da7', 'map'],
  contour: ['#56d9ff', '#2179bd', 'ridge'],
  apex: ['#ff543b', '#d32813', 'race'],
  glacier: ['#60ffdd', '#188990', 'wave'],
  meridian: ['#ffd092', '#b77634', 'sun'],
  salon: ['#95deff', '#3c73b1', 'wave'],
  vector: ['#ff534c', '#2575fc', 'race'],
  quartz: ['#ff4967', '#9e1d52', 'ridge'],
  corsa: ['#ffd334', '#c68000', 'race'],
  summit: ['#ffa854', '#d43b16', 'sun'],
};
const line = (x, y, X, Y, c, w = 1, o = 1) =>
  '<path d="M' +
  x +
  ' ' +
  y +
  'L' +
  X +
  ' ' +
  Y +
  '" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" opacity="' +
  o +
  '"/>';
function defs(a, b) {
  return `<defs>
<radialGradient id="wash"><stop stop-color="${b}" stop-opacity=".54"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>
<radialGradient id="face" cx=".46" cy=".24" r=".78"><stop stop-color="#223246"/><stop offset=".6" stop-color="#101925"/><stop offset="1" stop-color="#040912"/></radialGradient>
<linearGradient id="metal" x1=".2" y1="0" x2=".83" y2="1"><stop stop-color="#283b51"/><stop offset=".17" stop-color="#d3e4f4"/><stop offset=".29" stop-color="#3e5066"/><stop offset=".5" stop-color="#121c28"/><stop offset=".76" stop-color="#9babbe"/><stop offset=".91" stop-color="#263749"/><stop offset="1" stop-color="#667585"/></linearGradient>
<linearGradient id="beam"><stop stop-color="${a}" stop-opacity="0"/><stop offset=".5" stop-color="${a}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></linearGradient>
<linearGradient id="panel" x2="0" y2="1"><stop stop-color="#213047"/><stop offset=".6" stop-color="#0d1724"/><stop offset="1" stop-color="#050b14"/></linearGradient>
<linearGradient id="gold" x2=".16" y2="1"><stop stop-color="#fff09a"/><stop offset=".3" stop-color="#ffda32"/><stop offset="1" stop-color="#ce8000"/></linearGradient>
</defs>`;
}
const label = (x, y, txt, c, size, spacing = 0) =>
  `<text x="${x}" y="${y}" font-family="Barlow Semi Condensed" font-weight="600" font-size="${size}" letter-spacing="${spacing}" fill="${c}" text-anchor="middle">${txt}</text>`;
function scene(a, b, motif) {
  let s = '<ellipse cx="460" cy="245" rx="452" ry="180" fill="url(#wash)"/>';
  if (motif === 'ridge' || motif === 'wave') {
    s += repeat(28, (i) => {
      const points = repeat(151, (j) => {
        const x = j * 6.12,
          y =
            235 +
            3.4 * i +
            (motif === 'wave'
              ? Math.sin(x * 0.014 + i * 0.065) * 41 + Math.sin(x * 0.024) * 8
              : Math.sin(0.019 * x + 0.035 * i) * 27 +
                14 * Math.cos(x * 0.049 + 0.08 * i) +
                Math.sin(x * 0.173) * 3 -
                48 * Math.cos(0.008 * x - 1));
        return (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      });
      return `<path d="${points}" fill="none" stroke="url(#beam)" opacity="${0.53 - i * 0.015}"/>`;
    });
  } else if (motif === 'sun') {
    s +=
      '<circle cx="460" cy="231" r="150" fill="url(#wash)" stroke="' + a + '" stroke-opacity=".42"/>';
    s += repeat(
      24,
      (i) =>
        '<rect x="10" y="' +
        (176 + i * 6) +
        '" width="900" height="' +
        (1 + 0.07 * i) +
        '" fill="url(#beam)" opacity=".37"/>',
    );
  } else {
    s += repeat(
      16,
      (i) =>
        `<path d="M${i * 15} 318L${180 + i * 13} 140H${740 - i * 13}L${920 - i * 15} 318" stroke="url(#beam)" opacity="${0.04 + i * 0.027}" stroke-width="${i % 4 ? 1 : 4}" fill="none"/>`,
    );
  }
  s += repeat(17, (i) => line(460 + (i - 8) * 30, 294, 460 + (i - 8) * 67, 420, b, 1, 0.18));
  s += repeat(
    9,
    (i) =>
      '<rect x="0" y="' +
      (300 + i * i * 1.8) +
      '" width="920" height="1" fill="url(#beam)" opacity=".24"/>',
  );
  s += '<ellipse cx="460" cy="362" rx="265" ry="36" fill="url(#wash)"/>';
  s +=
    '<g transform="translate(460 124) scale(1.08)">' +
    car
      .replaceAll('ACCENT', a)
      .replace(
        'GRILLE',
        repeat(10, (i) => line(-10 - i * 6.4, 111, -10 - i * 6, 155, 'url(#chrome)', 2.4)).replaceAll(
          'url(#chrome)',
          '#43596d',
        ),
      ) +
    '</g>';
  s +=
    '<g transform="translate(423 26) skewX(-16)" fill="#e5f2ff"><path d="M0 0H12L22 10L32 0H44L28 15L44 30H31L21 20L11 30H-1L15 15Z"/><path d="M48 0H81V7H57V11H73Q82 11 82 19V22Q82 30 74 30H46V23H72V18H47Z"/></g>' +
    label(460, 81, 'xDrive40i', a, 20, 4);
  s += '<path d="M249 40H407M510 40H671" stroke="url(#beam)" opacity=".65"/>';
  return s;
}
function ring(r, fill, stroke, w = 1, opacity = 1) {
  return `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${opacity}"/>`;
}
function dial(key, right, a, b) {
  const gold = key === 'corsa' && right,
    compact = key === 'quartz';
  const R = compact ? 184 : gold ? 209 : 198;
  let s =
    ring(R + 12, '#050911', 'url(#metal)', 2) +
    ring(R + 5, 'url(#face)', key === 'salon' ? 'url(#metal)' : a, key === 'salon' ? 7 : 2);
  s +=
    ring(R - 4, 'none', '#68788b', 1, 0.52) +
    ring(R - 60, gold ? 'url(#gold)' : 'url(#face)', 'url(#metal)', 2);
  s += repeat(11, (i) => ring(R - 62 - i * 1.6, 'none', gold ? '#a56714' : b, 0.6, 0.16));
  s += repeat(81, (i) => {
    const th = ((135 + (270 * i) / 80) * Math.PI) / 180;
    const p = R - 11,
      q = p - (i % 10 === 0 ? 24 : i % 5 === 0 ? 16 : 8);
    const c = right && i >= 70 ? '#ff514b' : i % 10 === 0 ? a : '#dce9f7';
    let tick = line(
      p * Math.cos(th),
      p * Math.sin(th),
      q * Math.cos(th),
      q * Math.sin(th),
      c,
      i % 10 === 0 ? 4 : 1.6,
      i % 5 ? 0.58 : 1,
    );
    if (right && i % 10 === 0)
      tick += label(
        (R - 49) * Math.cos(th),
        (R - 49) * Math.sin(th) + 6,
        String(i / 10),
        i >= 70 ? '#ff6e60' : '#d7e2f1',
        19,
      );
    return tick;
  });
  s += `<path d="M-80 ${R - 21} Q0 ${R + 17} 80 ${R - 21}" fill="none" stroke="url(#beam)" stroke-width="3"/>`;
  return s;
}
function wing(k, right, a, b) {
  const fast = ['apex', 'vector'].includes(k),
    flat = k === 'summit',
    soft = k === 'glacier';
  if (k === 'apex') {
    let body =
      '<path d="M-275 -72L-204 -143H211L263 -92V90L204 142H-229L-275 99Z" fill="url(#face)" stroke="#573339" stroke-width="2"/>';
    body += repeat(33, (i) =>
      line(-205 + i * 12, -128, -211 + i * 12, -116, i < 25 ? '#b0bdcc' : a, 6, 0.8),
    );
    body += repeat(
      5,
      (i) =>
        '<path d="M' +
        (-244 + i * 20) +
        ' -39l22 39 -22 39" fill="none" stroke="' +
        a +
        '" stroke-width="8" opacity="' +
        (0.12 + i * 0.21) +
        '"/>',
    );
    body +=
      '<path d="M-269 102L-230 142H201L262 85V-88L209 -142H78" fill="none" stroke="' +
      a +
      '" stroke-width="4"/>';
    return body;
  }
  if (k === 'meridian') {
    return (
      '<rect x="-265" y="-144" width="530" height="288" rx="16" fill="url(#face)" stroke="url(#metal)" stroke-width="3"/><rect x="-254" y="-133" width="508" height="266" rx="12" stroke="' +
      a +
      '" fill="none" opacity=".48"/>' +
      repeat(15, (i) =>
        line(-228 + 6 * i, -68 + i * 2, -228 + 6 * i, 68 - i * 2, a, 2, i === 7 ? 1 : 0.22),
      ) +
      '<rect x="-206" y="115" width="412" height="1" fill="url(#beam)"/>'
    );
  }
  const shape = soft
    ? 'M-226 -134H226Q264 -134 264 -96V94Q264 139 220 139H-226Q-264 139 -264 96V-96Q-264 -134 -226 -134Z'
    : flat
      ? 'M-226 -145H220L258 -95V93L216 136H-210L-254 92V-102Z'
      : fast
        ? 'M-290 -139H176L258 -47V91L199 150H-287Z'
        : 'M-303 -128H193Q213 -128 226 -107L264 -37V58L192 136H-304Z';
  let s = `<path d="${shape}" fill="url(#panel)" stroke="url(#metal)" stroke-width="2"/>
 <clipPath id="clip"><path d="${shape}"/></clipPath><g clip-path="url(#clip)">
 <ellipse cx="160" cy="116" rx="350" ry="118" fill="url(#wash)"/>`;
  if (fast) {
    s += repeat(27, (i) => line(-323 + 9 * i, 180, -242 + i * 9, -175, b, i % 5 ? 1 : 4, 0.19));
    s += repeat(
      3,
      (i) => `<path d="M${-220 + 22 * i} -40h14l-24 80h-14Z" fill="${[b, '#508db9', a][i]}"/>`,
    );
  } else {
    s += repeat(
      19,
      (i) =>
        `<path d="M-306 ${-90 + i * 11} Q-210 ${-92 + i * 9} -164 ${-24 + i * 8}T30 ${143 + i * 5}" fill="none" stroke="${a}" opacity=".16"/>`,
    );
  }
  s += '</g>';
  if (!soft && !flat)
    s += `<path d="M-288 144H194L268 69V-42L202 -137H72" fill="none" stroke="${a}" stroke-width="3"/><path d="M193 154L278 73V-46L211 -145" fill="none" stroke="${b}" stroke-width="2"/>`;
  else s += '<rect x="-208" y="135" width="416" height="3" fill="url(#beam)"/>';
  return s;
}
module.exports = { scene, defs, styles, repeat, dial, wing, label, line, rgb };
