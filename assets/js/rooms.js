/* Talent Home Services · the rooms: small isometric cutaways drawn in SVG, in the order of the work.
   State = class on the svg: r0 frame · r1 walls closed · r2 finished, lights on. CSS does the motion. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var C = 0.8660254, U = 11, OX = 112, OY = 80;
  function pt(x, y, z) { return (OX + (x - y) * C * U).toFixed(1) + ' ' + (OY + (x + y) * 0.5 * U - z * U).toFixed(1); }
  function el(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function poly(p, pts, fill, extra) { var a = { d: 'M' + pts.map(function (q) { return pt(q[0], q[1], q[2]); }).join('L') + 'Z', fill: fill }; for (var k in (extra || {})) a[k] = extra[k]; return el('path', a, p); }
  function seg(p, a, b, extra) { var o = { d: 'M' + pt(a[0], a[1], a[2]) + 'L' + pt(b[0], b[1], b[2]) }; for (var k in (extra || {})) o[k] = extra[k]; return el('path', o, p); }
  /* box: top, left (+y) and right (+x) faces */
  function box(p, x, y, z, w, d, h, f) {
    poly(p, [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], f[1]);
    poly(p, [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], f[2]);
    poly(p, [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], f[0]);
  }
  var BLK = ['#353330', '#22211F', '#191817'], STONE = ['#FBF7EE', '#DDD5C6', '#C9C0AE'], WOOD = ['#C79B5E', '#A67C43', '#8E6835'], PINE = ['#E9D6B2', '#CDB68C', '#B79F74'],
    STEEL = ['#B9BBBC', '#8E9193', '#777A7C'], WHT = ['#FFFFFF', '#E7E1D5', '#D5CDBE'], SOFA = ['#6B665E', '#57524B', '#48443E'], GOLD = '#D9AA4F';
  var W = 10, D = 8, H = 6.4;

  function base(svg, o) {
    var r = {};
    r.defs = el('defs', {}, svg);
    var id = 'rg' + Math.random().toString(36).slice(2, 8);
    var g = el('radialGradient', { id: id }, r.defs);
    el('stop', { offset: 0, 'stop-color': '#FFDF9A', 'stop-opacity': 0.95 }, g); el('stop', { offset: 0.45, 'stop-color': '#F3BE5C', 'stop-opacity': 0.4 }, g); el('stop', { offset: 1, 'stop-color': '#F3BE5C', 'stop-opacity': 0 }, g);
    r.glow = 'url(#' + id + ')';
    r.floor = el('g', { class: 'rm-floor' }, svg);
    r.f = el('g', { class: 'rm-frame' }, svg);
    r.d = el('g', { class: 'rm-wall' }, svg);
    r.n = el('g', { class: 'rm-finish' }, svg);
    r.l = el('g', { class: 'rm-light' }, svg);
    r.i = 0;
    r.item = function () { return el('g', { class: 'rm-item', style: '--i:' + (r.i++) }, r.n); };
    return r;
  }
  function floor(r, c, w, d) {
    w = w || W; d = d || D;
    poly(r.floor, [[0, d, -0.35], [w, d, -0.35], [w, d, 0], [0, d, 0]], '#1B1A18'); poly(r.floor, [[w, 0, -0.35], [w, d, -0.35], [w, d, 0], [w, 0, 0]], '#121110');
    poly(r.floor, [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]], '#2E2C29');
    var g = el('g', { class: 'rm-item rm-item--floor', style: '--i:0' }, r.n);
    poly(g, [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]], c[0]);
    for (var y = 1; y < d; y += 1) seg(g, [0, y, 0], [w, y, 0], { stroke: c[1], 'stroke-width': 0.6, fill: 'none' });
    r.i = 1;
  }
  function studs(r, sides) {
    var k = 0, s = { class: 'rm-ln', pathLength: 1 };
    function ln(a, b) { var e = seg(r.f, a, b, s); e.setAttribute('style', '--i:' + (k++)); }
    if (sides.indexOf('a') > -1) {
      ln([0, 0, 0], [W, 0, 0]); for (var x = 0; x <= W + 0.01; x += 1.25) { ln([x, 0, 0], [x, 0, H]); } ln([0, 0, H], [W, 0, H]);
    }
    if (sides.indexOf('b') > -1) {
      ln([0, 0, 0], [0, D, 0]); for (var y = 1.14; y <= D + 0.01; y += 1.143) { ln([0, y, 0], [0, y, H]); } ln([0, 0, H], [0, D, H]);
    }
  }
  function walls(r, a, b) {
    var T = 0.3;
    var gb = el('g', { class: 'rm-sheet', style: '--i:0' }, r.d);
    poly(gb, [[0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H]], b);
    poly(gb, [[-T, D, 0], [0, D, 0], [0, D, H], [-T, D, H]], '#8F8779'); poly(gb, [[-T, 0, H], [0, 0, H], [0, D, H], [-T, D, H]], '#B5AC9B');
    var ga = el('g', { class: 'rm-sheet', style: '--i:1' }, r.d);
    poly(ga, [[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], a);
    poly(ga, [[W, -T, 0], [W, 0, 0], [W, 0, H], [W, -T, H]], '#A0978A'); poly(ga, [[-T, -T, H], [W, -T, H], [W, 0, H], [0, 0, H]], '#CFC6B5');
  }
  function onA(p, x0, x1, z0, z1, fill, extra) { return poly(p, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], fill, extra); }
  function onB(p, y0, y1, z0, z1, fill, extra) { return poly(p, [[0, y0, z0], [0, y1, z0], [0, y1, z1], [0, y0, z1]], fill, extra); }
  function glow(r, x, y, z, rx, ry) { var q = pt(x, y, z).split(' '); el('ellipse', { cx: q[0], cy: q[1], rx: rx, ry: ry || rx, fill: r.glow, class: 'rm-glow', style: '--i:' + (r.gi = (r.gi || 0) + 1) }, r.l); }
  function winA(r, x0, x1, z0, z1) {
    var g = r.item(); onA(g, x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2, '#FFFDF8'); onA(g, x0, x1, z0, z1, '#23272A');
    onA(r.l, x0, x1, z0, z1, '#FFD684', { class: 'rm-glow rm-glow--pane', style: '--i:0' });
    var m = (x0 + x1) / 2; seg(r.l, [m, 0, z0], [m, 0, z1], { stroke: '#FFFDF8', 'stroke-width': 1.4 }); seg(r.l, [x0, 0, (z0 + z1) / 2], [x1, 0, (z0 + z1) / 2], { stroke: '#FFFDF8', 'stroke-width': 1.4 });
    glow(r, m, 0, (z0 + z1) / 2, 34, 30);
  }
  function doors(g, y, x0, x1, z0, z1, n) { var s = (x1 - x0) / n; for (var i = 0; i < n; i++) { seg(g, [x0 + s * i + s * 0.3, y, z1 - 0.35], [x0 + s * i + s * 0.7, y, z1 - 0.35], { stroke: GOLD, 'stroke-width': 1.1 }); if (i) seg(g, [x0 + s * i, y, z0], [x0 + s * i, y, z1], { stroke: '#0B0B0B', 'stroke-width': 0.6 }); } }

  var ROOMS = {
    kitchen: function (svg) {
      var r = base(svg), g;
      floor(r, ['#C39A62', '#A67F49']); studs(r, 'ab'); walls(r, '#F2ECDF', '#DDD4C3');
      winA(r, 4.0, 6.2, 3.4, 5.6);
      g = r.item(); onA(g, 0.6, 8.4, 2.5, 3.5, '#FFFFFF');
      g = r.item(); box(g, 0.4, 0, 4, 3, 0.9, 2, BLK); doors(g, 0.9, 0.4, 3.4, 4, 6, 3);
      g = r.item(); box(g, 6.7, 0, 4, 1.8, 0.9, 2, BLK); doors(g, 0.9, 6.7, 8.5, 4, 6, 2);
      g = r.item(); box(g, 8.6, 0, 0, 1.4, 1.7, 5.3, STEEL);
      g = r.item(); box(g, 0, 0, 0, 8.5, 1.6, 2.2, BLK); doors(g, 1.6, 1.6, 8.5, 0.2, 2.2, 5); box(g, 0, 0, 2.2, 8.6, 1.75, 0.26, STONE);
      g = r.item(); box(g, 0, 1.6, 0, 1.6, 4.4, 2.2, BLK); box(g, 0, 1.6, 2.2, 1.75, 4.5, 0.26, STONE);
      g = r.item(); box(g, 3.9, 4.3, 0, 4.2, 1.7, 2.2, BLK); doors(g, 6, 3.9, 8.1, 0.2, 2.2, 3); box(g, 3.6, 4.1, 2.2, 4.8, 2.2, 0.28, STONE);
      [4.9, 7.1].forEach(function (x) { seg(r.l, [x, 5.2, 6.9], [x, 5.2, 4.7], { stroke: GOLD, 'stroke-width': 0.9 }); var q = pt(x, 5.2, 4.5).split(' '); el('circle', { cx: q[0], cy: q[1], r: 3, fill: '#FFE6AE' }, r.l); glow(r, x, 5.2, 4.3, 24); });
      glow(r, 2, 0.6, 3.2, 26, 14);
    },
    bath: function (svg) {
      var r = base(svg), g;
      floor(r, ['#CFC8BB', '#B4AC9D']); studs(r, 'ab'); walls(r, '#EFE9DC', '#D9D0C0');
      g = r.item(); onB(g, 0, 4, 0, 5.6, '#2E2C2A'); onA(g, 0, 3.8, 0, 5.6, '#3A3835');
      for (var z = 0.8; z < 5.6; z += 0.8) { seg(g, [0, 0, z], [3.8, 0, z], { stroke: '#55514A', 'stroke-width': 0.5 }); seg(g, [0, 0, z], [0, 4, z], { stroke: '#4A463F', 'stroke-width': 0.5 }); }
      g = r.item(); seg(g, [1.9, 0.1, 2.4], [1.9, 0.1, 4.9], { stroke: GOLD, 'stroke-width': 1.5 }); seg(g, [1.9, 0.1, 4.9], [1.9, 1.2, 4.9], { stroke: GOLD, 'stroke-width': 1.5 }); box(g, 1.5, 0.9, 4.75, 0.8, 0.8, 0.12, [GOLD, '#B58A37', '#9D7529']);
      g = r.item(); box(g, 0, 3.9, 0, 3.8, 0.18, 0.4, STONE); poly(g, [[0, 4, 0.4], [3.8, 4, 0.4], [3.8, 4, 5.2], [0, 4, 5.2]], 'rgba(214,232,232,.2)', { stroke: 'rgba(255,255,255,.55)', 'stroke-width': 0.8 });
      g = r.item(); box(g, 5, 0, 0.9, 4.2, 1.6, 1.5, WOOD); doors(g, 1.6, 5, 9.2, 0.9, 2.4, 3); box(g, 4.9, 0, 2.4, 4.4, 1.75, 0.22, STONE);
      g = r.item(); box(g, 6.4, 0.45, 2.62, 1.5, 0.8, 0.3, WHT); seg(g, [7.15, 0.15, 2.7], [7.15, 0.15, 3.6], { stroke: GOLD, 'stroke-width': 1.4 });
      g = r.item(); onA(g, 5.5, 8.7, 3.5, 5.7, '#4A5254');
      onA(r.l, 5.25, 8.95, 3.25, 5.95, 'none', { stroke: '#FFE3A6', 'stroke-width': 2.2 }); glow(r, 7.1, 0, 4.6, 46, 36);
      g = r.item(); box(g, 1.2, 5.3, 0, 5.2, 2, 1.5, WHT); poly(g, [[1.5, 5.6, 1.5], [6.1, 5.6, 1.5], [6.1, 7, 1.5], [1.5, 7, 1.5]], '#C9D6D8');
      glow(r, 1.9, 1.6, 4.4, 20);
    },
    basement: function (svg) {
      var r = base(svg), g;
      floor(r, ['#BE9A68', '#A28150']); studs(r, 'ab'); walls(r, '#F1EBDE', '#DCD3C2');
      g = r.item(); onA(g, 3.2, 8.6, 1.2, 5.7, '#22211F');
      for (var x = 3.8; x < 8.6; x += 0.6) seg(g, [x, 0, 1.2], [x, 0, 5.7], { stroke: '#34322F', 'stroke-width': 0.8 });
      g = r.item(); box(g, 2.9, 0, 0, 6, 1, 1.2, BLK); doors(g, 1, 2.9, 8.9, 0, 1.2, 4);
      g = r.item(); onA(g, 4.3, 7.5, 2.5, 4.8, '#0A0A0A', { stroke: '#4A4743', 'stroke-width': 0.8 });
      for (var s = 0; s < 6; s++) { g = r.item(); var hh = 5.2 - s * 0.86; box(g, 0, 0.6 + s * 0.95, 0, 2.1, 0.95, hh, [WOOD[0], '#EFE8DA', '#D3CABA']); }
      g = r.item(); box(g, 4, 4.2, 0, 4.6, 1.7, 1, SOFA); box(g, 4, 5.7, 0, 4.6, 0.6, 2, SOFA); box(g, 3.6, 4.2, 0, 0.5, 2.1, 1.5, SOFA); box(g, 8.5, 4.2, 0, 0.5, 2.1, 1.5, SOFA);
      g = r.item(); box(g, 5.2, 2.3, 0, 2, 1, 0.8, PINE);
      [[4, 0, 5.9], [6, 0, 5.9], [8, 0, 5.9]].forEach(function (q) { glow(r, q[0], q[1], q[2], 24, 22); }); [[3.2, 3.2], [6.2, 1.8], [9, 3.4], [3, 7]].forEach(function (q) { glow(r, q[0], q[1], 0.2, 22, 11); });
      [[4, 0, 6.1], [6, 0, 6.1], [8, 0, 6.1]].forEach(function (q) { var c = pt(q[0], q[1], q[2]).split(' '); el('circle', { cx: c[0], cy: c[1], r: 2.2, fill: '#FFF0C9' }, r.l); });
    },
    deck: function (svg) {
      var r = base(svg), g, z = 2;
      poly(r.floor, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#20221C'); poly(r.floor, [[0, D, -0.35], [W, D, -0.35], [W, D, 0], [0, D, 0]], '#161712'); poly(r.floor, [[W, 0, -0.35], [W, D, -0.35], [W, D, 0], [W, 0, 0]], '#10110D');
      var k = 0; function ln(a, b) { seg(r.f, a, b, { class: 'rm-ln', pathLength: 1, style: '--i:' + (k++) }); }
      [[0.6, 5.4], [5, 5.4], [9.4, 5.4], [9.4, 0.2], [0.6, 0.2]].forEach(function (q) { ln([q[0], q[1], 0], [q[0], q[1], z]); });
      ln([0.6, 5.4, z], [9.4, 5.4, z]); ln([9.4, 5.4, z], [9.4, 0.2, z]); ln([0.6, 0.2, z], [0.6, 5.4, z]); for (var x = 0.6; x <= 9.41; x += 1.1) ln([x, 0.2, z], [x, 5.4, z]);
      var ga = el('g', { class: 'rm-sheet', style: '--i:0' }, r.d);
      poly(ga, [[0, 0, 0], [W, 0, 0], [W, 0, 6], [0, 0, 6]], '#4B4E50'); for (var s = 0.5; s < 6; s += 0.5) seg(ga, [0, 0, s], [W, 0, s], { stroke: '#3C3F41', 'stroke-width': 0.7 });
      var gd = el('g', { class: 'rm-sheet', style: '--i:1' }, r.d);
      [[0.6, 5.2], [4.8, 5.2], [9.1, 5.2]].forEach(function (q) { box(gd, q[0], q[1], 0, 0.35, 0.35, z - 0.2, PINE); });
      box(gd, 0.4, 0, z - 0.25, 9.2, 5.6, 0.3, ['#8C8F91', '#F4F0E8', '#E2DCD0']); for (var y = 0.5; y < 5.6; y += 0.5) seg(gd, [0.4, y, z + 0.05], [9.6, y, z + 0.05], { stroke: '#747779', 'stroke-width': 0.6 });
      g = r.item(); onA(g, 3.2, 6.8, z + 0.05, 5.4, '#FFFDF8'); onA(g, 3.5, 6.5, z + 0.05, 5.1, '#1C2022');
      onA(r.l, 3.5, 6.5, z + 0.05, 5.1, '#FFD27A', { class: 'rm-glow rm-glow--pane', style: '--i:0' }); seg(r.l, [5, 0, z], [5, 0, 5.1], { stroke: '#FFFDF8', 'stroke-width': 1.6 }); glow(r, 5, 0.4, 3.6, 48, 34);
      for (var t = 0; t < 4; t++) { g = r.item(); box(g, 1, 5.6 + t * 0.62, 0, 2.4, 0.62, z - 0.4 - t * 0.42, ['#8C8F91', '#FFFDF8', '#E2DCD0']); }
      g = r.item(); box(g, 6.2, 2, z + 0.05, 1.6, 1.6, 0.9, PINE); box(g, 4.2, 2.2, z + 0.05, 1.1, 1.2, 0.8, BLK); box(g, 8.2, 2.2, z + 0.05, 0.9, 1.2, 0.8, BLK);
      function rail(a, b, n) {
        var gr = r.item(), q;
        for (var i = 0; i <= n; i++) { q = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; seg(gr, [q[0], q[1], z], [q[0], q[1], z + 1.7], { stroke: '#0B0B0B', 'stroke-width': i % 6 === 0 ? 2.6 : 0.9 }); }
        seg(gr, [a[0], a[1], z + 1.7], [b[0], b[1], z + 1.7], { stroke: '#0B0B0B', 'stroke-width': 2.4 });
      }
      rail([9.5, 0.2], [9.5, 5.5], 12); rail([3.5, 5.5], [9.5, 5.5], 18);
      [[9.5, 0.3], [9.5, 2.8], [9.5, 5.5], [6.5, 5.5], [3.5, 5.5]].forEach(function (q) { var c = pt(q[0], q[1], z + 1.9).split(' '); el('circle', { cx: c[0], cy: c[1], r: 2, fill: '#FFEBBB' }, r.l); glow(r, q[0], q[1], z + 1.8, 17); });
    }
  };

  var NAME = { 'kitchen-remodeling': 'kitchen', 'bathroom-remodeling': 'bath', 'basement-finishing': 'basement', 'deck-building-and-repair': 'deck' };
  function mount(svg, room) {
    if (!svg || !ROOMS[room]) return;
    if (svg.getAttribute('data-room-on') === room) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '14 0 206 186');
    svg.setAttribute('data-room-on', room);
    ROOMS[room](svg);
  }
  function state(svg, n) { if (!svg) return; svg.classList.remove('r0', 'r1', 'r2'); svg.classList.add('r' + n); }
  window.TalentRooms = { mount: mount, state: state, of: function (service) { return NAME[service] || ''; } };
})();
