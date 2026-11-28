/* Talent Home Services · the Frame → Finish wall.
   A wall elevation drawn in SVG and built in the order the work happens: frame, rough-in, insulation, drywall,
   finish with the lights on (deck: footings, framing, decking, railing, lights on). One instance per <svg>; every
   id inside the drawing carries the instance prefix, so the hero and the final section can each have one.
   It is an illustration: the real jobs are the photos further down the page. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var PINE = '#E6D3B0', GOLD = '#D9AA4F', TRIM = '#FFFDF8', SEAM = '#DCD6C8', CAB = '#1F1E1C', CAB_D = '#0C0C0C', NIGHT = '#0C0C0C';
  var X0 = 120, X1 = 1080, TOP = 128, FL = 553, OC = 72; // 72 drawing units = 16 in on center

  var PROJ = {
    basement: { open: [{ t: 'win', x: 192, w: 192, y: 150, h: 90 }, { t: 'door', x: 864, w: 144, y: 200 }], floor: 'concrete' },
    kitchen: { open: [{ t: 'win', x: 312, w: 192, y: 190, h: 140 }, { t: 'door', x: 888, w: 144, y: 200 }], floor: 'wood' },
    bath: { open: [{ t: 'win', x: 888, w: 120, y: 168, h: 96 }], floor: 'tile' },
    deck: { exterior: true }
  };

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function assign(a, b) { for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) a[k] = b[k]; return a; }
  function rect(p, x, y, w, h, a) { return el('rect', assign({ x: x, y: y, width: w, height: h }, a || {}), p); }
  function line(p, x1, y1, x2, y2, a) { return el('line', assign({ x1: x1, y1: y1, x2: x2, y2: y2 }, a || {}), p); }
  function path(p, d, a) { return el('path', assign({ d: d }, a || {}), p); }
  function drawn(i, extra) { return assign({ class: 'dr', pathLength: 1, style: '--i:' + i, fill: 'rgba(230,211,176,.07)', stroke: PINE, 'stroke-width': 1.6 }, extra || {}); }
  function inOpen(x, o) { return x + 7 > o.x - 7 && x < o.x + o.w + 7; }

  function defs(svg, P) {
    var d = el('defs', {}, svg);
    function pat(id, w, h, inner) { var p = el('pattern', { id: P + id, width: w, height: h, patternUnits: 'userSpaceOnUse' }, d); p.innerHTML = inner; }
    pat('batt', 24, 18, '<path d="M0 9 Q6 0 12 9 T24 9" fill="none" stroke="#E6D3B0" stroke-opacity=".3" stroke-width="1.3"/>');
    pat('subway', 48, 24, '<rect width="48" height="24" fill="#F9F7F1"/><path d="M0 .5H48M0 12.5H48M24 0V12M.5 12V24M47.5 12V24" stroke="#DCD6C8" stroke-width="1"/>');
    pat('tile', 72, 36, '<rect width="72" height="36" fill="#2A2927"/><path d="M0 .5H72M.5 0V36" stroke="#141414" stroke-opacity=".7" stroke-width="1.2"/>');
    pat('siding', 24, 18, '<rect width="24" height="18" fill="#262523"/><path d="M0 17.25H24" stroke="#0C0C0C" stroke-width="1.5"/><path d="M0 1H24" stroke="#E6D3B0" stroke-opacity=".07"/>');
    pat('lvp', 216, 40, '<rect width="216" height="40" fill="#B79D78"/><path d="M0 .5H216M0 20.5H216M140 0V20M60 20V40" stroke="#957B57" stroke-width="1"/>');
    pat('ftile', 48, 48, '<rect width="48" height="48" fill="#D8D3C7"/><path d="M0 .5H48M.5 0V48" stroke="#B9B2A3" stroke-width="1"/>');
    var g1 = el('linearGradient', { id: P + 'winLit', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    g1.innerHTML = '<stop offset="0" stop-color="#FFF1CF"/><stop offset=".5" stop-color="#D9AA4F"/><stop offset="1" stop-color="#C98A24"/>';
    var g2 = el('radialGradient', { id: P + 'bloom' }, d);
    g2.innerHTML = '<stop offset="0" stop-color="#D9AA4F" stop-opacity=".7"/><stop offset=".5" stop-color="#D9AA4F" stop-opacity=".2"/><stop offset="1" stop-color="#D9AA4F" stop-opacity="0"/>';
    var g3 = el('linearGradient', { id: P + 'cone', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    g3.innerHTML = '<stop offset="0" stop-color="#D9AA4F" stop-opacity=".26"/><stop offset="1" stop-color="#D9AA4F" stop-opacity="0"/>';
    var g4 = el('linearGradient', { id: P + 'dusk', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    g4.innerHTML = '<stop offset="0" stop-color="#0C0C0C"/><stop offset="1" stop-color="#2A2216"/>';
    var m = el('mask', { id: P + 'open' }, d);
    rect(m, 0, 0, 1200, 640, { fill: '#fff' });
    return el('g', { fill: '#000' }, m);
  }

  function create(svg, opts) {
    opts = opts || {};
    var P = (opts.prefix || 'w') + '-';
    var url = function (id) { return 'url(#' + P + id + ')'; };
    svg.setAttribute('viewBox', '0 0 1200 640');
    svg.innerHTML = '';
    var holes = defs(svg, P);
    var root = el('g', {}, svg);
    var api = { proj: null, cur: -1, playing: false };
    var layers = [], timer = null;

    var label = function (p, x, y, txt, extra) {
      var t = el('text', assign({ x: x, y: y, fill: GOLD, style: 'font:600 13px "Instrument Sans",system-ui,sans-serif;letter-spacing:.14em' }, extra || {}), p);
      t.textContent = txt;
      return t;
    };

    function trim(A, Pj, k0) {
      var k = k0 || 0;
      var crown = el('g', { class: 'up', style: '--i:' + (k++) }, A);
      rect(crown, X0, TOP - 14, X1 - X0, 16, { fill: TRIM });
      path(crown, 'M' + X0 + ' ' + (TOP + 2) + ' H' + X1 + ' M' + X0 + ' ' + (TOP - 6) + ' H' + X1, { stroke: SEAM, 'stroke-width': 1 });
      var base = el('g', { class: 'up', style: '--i:' + (k++) }, A);
      rect(base, X0, FL - 16, X1 - X0, 23, { fill: TRIM });
      path(base, 'M' + X0 + ' ' + (FL - 10) + ' H' + X1, { stroke: SEAM, 'stroke-width': 1 });
      Pj.open.forEach(function (o) {
        var g = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        if (o.t === 'win') {
          rect(g, o.x - 14, o.y - 14, o.w + 28, o.h + 28, { fill: TRIM, stroke: SEAM });
          rect(g, o.x - 22, o.y + o.h + 8, o.w + 44, 8, { fill: TRIM, stroke: SEAM });
          rect(g, o.x, o.y, o.w, o.h, { fill: NIGHT });
        } else {
          rect(g, o.x - 14, o.y - 14, o.w + 28, FL - o.y + 21, { fill: TRIM, stroke: SEAM });
          rect(g, o.x, o.y, o.w, FL - o.y + 7, { fill: CAB });
          rect(g, o.x + 16, o.y + 20, o.w - 32, 130, { fill: 'none', stroke: 'rgba(230,211,176,.35)' });
          rect(g, o.x + 16, o.y + 176, o.w - 32, 150, { fill: 'none', stroke: 'rgba(230,211,176,.35)' });
          el('circle', { cx: o.x + o.w - 20, cy: o.y + 180, r: 5, fill: GOLD }, g);
        }
      });
      return k;
    }
    function winGlow(L, Pj) {
      Pj.open.filter(function (o) { return o.t === 'win'; }).forEach(function (o, n) {
        rect(L, o.x, o.y, o.w, o.h, { class: 'glow', style: '--i:' + n, fill: url('winLit') });
        path(L, 'M' + (o.x + o.w / 2) + ' ' + o.y + ' V' + (o.y + o.h) + ' M' + o.x + ' ' + (o.y + o.h / 2) + ' H' + (o.x + o.w), { class: 'glow', style: '--i:' + n, stroke: TRIM, 'stroke-width': 5 });
        el('ellipse', { class: 'glow', style: '--i:' + n, cx: o.x + o.w / 2, cy: o.y + o.h / 2, rx: o.w * 1.1, ry: o.h * 1.3, fill: url('bloom'), 'pointer-events': 'none' }, L);
      });
    }
    function floorBand(A, k, fill) {
      var g = el('g', { class: 'up', style: '--i:' + k }, A);
      rect(g, 60, FL + 7, 1080, 70, { fill: fill });
      line(g, 60, FL + 7, 1140, FL + 7, { stroke: 'rgba(20,23,20,.3)' });
    }
    function panelDoors(g, x, y, w, h, n, low) {
      var dw = w / n;
      for (var c = 0; c < n; c++) {
        rect(g, x + c * dw + 6, y + 8, dw - 12, h - 16, { fill: 'none', stroke: 'rgba(230,211,176,.3)' });
        rect(g, x + c * dw + dw / 2 - 14, low ? y + h - 24 : y + 20, 28, 3, { fill: GOLD });
      }
    }

    var FINISH = {
      basement: function (A, Pj, Lg) {
        var k = trim(A, Pj);
        floorBand(A, k++, url('lvp'));
        var b = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(b, 432, 400, 384, 138, { fill: CAB, stroke: CAB_D });
        panelDoors(b, 432, 400, 384, 138, 4);
        rect(b, 428, 390, 392, 12, { fill: '#E9DFC9' });
        var sh = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        [432, 744].forEach(function (x) { rect(sh, x, 150, 72, 240, { fill: CAB }); [210, 270, 330].forEach(function (y) { rect(sh, x, y, 72, 6, { fill: '#E9DFC9' }); }); });
        rect(sh, 528, 228, 192, 120, { fill: '#070707', stroke: '#262523', 'stroke-width': 3, rx: 3 });
        [300, 624, 960].forEach(function (cx, n) {
          el('circle', { cx: cx, cy: TOP + 6, r: 9, class: 'pop', style: '--i:' + n, fill: TRIM, stroke: SEAM }, A);
          path(Lg, 'M' + (cx - 9) + ' ' + (TOP + 12) + ' L' + (cx - 110) + ' ' + FL + ' H' + (cx + 110) + ' L' + (cx + 9) + ' ' + (TOP + 12) + 'Z', { class: 'glow', style: '--i:' + n, fill: url('cone') });
        });
        winGlow(Lg, Pj);
      },
      kitchen: function (A, Pj, Lg) {
        var k = trim(A, Pj);
        floorBand(A, k++, url('lvp'));
        var bs = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(bs, X0, 300, 740, 128, { fill: url('subway') });
        rect(bs, 298, 176, 220, 168, { fill: TRIM, stroke: SEAM });
        rect(bs, 312, 190, 192, 140, { fill: NIGHT });
        var wc = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        [[X0, 168], [528, 332]].forEach(function (a) { rect(wc, a[0], 128, a[1], 168, { fill: CAB, stroke: CAB_D }); panelDoors(wc, a[0], 128, a[1], 168, Math.round(a[1] / 84), true); });
        var bc = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(bc, X0, 440, 740, 98, { fill: CAB, stroke: CAB_D });
        panelDoors(bc, X0, 440, 740, 98, 8);
        rect(bc, X0, 538, 740, 15, { fill: '#0A0A0A' });
        rect(bc, X0 - 6, 424, 752, 16, { fill: '#F1ECE2', stroke: SEAM });
        path(bc, 'M388 424 Q388 404 408 400 Q424 398 424 412', { fill: 'none', stroke: GOLD, 'stroke-width': 4, 'stroke-linecap': 'round' });
        [[X0, 168], [528, 332]].forEach(function (a, n) {
          rect(Lg, a[0] + 8, 296, a[1] - 16, 4, { class: 'glow', style: '--i:' + n, fill: '#FFF1CF' });
          rect(Lg, a[0], 300, a[1], 120, { class: 'glow', style: '--i:' + n, fill: url('cone') });
        });
        winGlow(Lg, Pj);
      },
      bath: function (A, Pj, Lg) {
        var k = trim(A, Pj);
        floorBand(A, k++, url('ftile'));
        var sh = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(sh, 768, TOP + 2, 312, FL - TOP - 18, { fill: url('tile') });
        rect(sh, 874, 154, 148, 124, { fill: TRIM, stroke: SEAM });
        rect(sh, 888, 168, 120, 96, { fill: NIGHT });
        rect(sh, 948, 340, 64, 96, { fill: '#0C0C0C', stroke: 'rgba(230,211,176,.4)' });
        rect(sh, 948, 388, 64, 4, { fill: 'rgba(230,211,176,.4)' });
        path(sh, 'M830 352 V196 H858', { fill: 'none', stroke: GOLD, 'stroke-width': 4, 'stroke-linecap': 'round' });
        rect(sh, 846, 196, 34, 9, { fill: GOLD, rx: 3 });
        el('circle', { cx: 830, cy: 364, r: 12, fill: 'none', stroke: GOLD, 'stroke-width': 3 }, sh);
        var wc2 = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(wc2, 528, 376, 68, 92, { fill: TRIM, stroke: SEAM, rx: 4 });
        rect(wc2, 522, 368, 80, 10, { fill: TRIM, stroke: SEAM, rx: 3 });
        path(wc2, 'M512 474 H612 Q612 512 580 520 L578 537 H546 L544 520 Q512 512 512 474Z', { fill: TRIM, stroke: SEAM });
        rect(wc2, 576, 392, 12, 3, { fill: GOLD });
        path(wc2, 'M640 300 H700', { stroke: GOLD, 'stroke-width': 4, 'stroke-linecap': 'round' });
        rect(wc2, 646, 302, 48, 70, { fill: '#E6D3B0', rx: 2 });
        var gl = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(gl, 724, TOP + 30, 44, FL - TOP - 46, { fill: 'rgba(200,225,220,.14)', stroke: 'rgba(255,241,207,.6)', 'stroke-width': 1.5 });
        path(gl, 'M734 ' + (TOP + 60) + ' l20 -24 M734 ' + (TOP + 100) + ' l26 -32', { stroke: 'rgba(255,255,255,.4)', 'stroke-width': 3 });
        rect(gl, 718, TOP + 30, 6, FL - TOP - 46, { fill: GOLD });
        var v = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(v, 168, 410, 300, 14, { fill: '#F1ECE2', stroke: SEAM });
        rect(v, 176, 424, 284, 82, { fill: CAB, stroke: CAB_D });
        panelDoors(v, 176, 424, 284, 82, 2);
        el('ellipse', { cx: 318, cy: 404, rx: 58, ry: 10, fill: TRIM, stroke: SEAM }, v);
        path(v, 'M318 394 V370 Q318 360 334 360', { fill: 'none', stroke: GOLD, 'stroke-width': 4, 'stroke-linecap': 'round' });
        var m = el('g', { class: 'up', style: '--i:' + (k++) }, A);
        rect(Lg, 196, 184, 244, 172, { class: 'glow', rx: 22, fill: 'none', stroke: GOLD, 'stroke-width': 10, 'stroke-opacity': 0.35 });
        rect(m, 206, 194, 224, 152, { rx: 18, fill: '#2B2D2E', stroke: '#B8BDB4', 'stroke-width': 2 });
        path(m, 'M232 214 L262 194 M232 244 L292 194', { stroke: 'rgba(255,255,255,.16)', 'stroke-width': 6 });
        [150, 486].forEach(function (x, n) { rect(m, x, 222, 12, 60, { fill: GOLD, rx: 6 }); el('ellipse', { class: 'glow', style: '--i:' + n, cx: x + 6, cy: 252, rx: 70, ry: 90, fill: url('bloom') }, Lg); });
        winGlow(Lg, Pj);
      }
    };

    function buildInterior(Pj, proj) {
      var bg = el('g', {}, root);
      rect(bg, X0, TOP - 14, X1 - X0, FL - TOP + 21, { fill: '#0A0A0A' });
      rect(bg, 60, FL + 7, 1080, 70, { fill: Pj.floor === 'concrete' ? '#191918' : '#161615' });
      line(bg, 60, FL + 7, 1140, FL + 7, { stroke: PINE, 'stroke-opacity': 0.4, 'stroke-width': 1.2 });
      var L = [0, 1, 2, 3, 4].map(function () { return el('g', { class: 'L' }); });
      root.appendChild(L[2]); root.appendChild(L[0]); root.appendChild(L[1]); root.appendChild(L[3]); root.appendChild(L[4]);
      var lightG = el('g', {}, root);
      holes.innerHTML = '';
      Pj.open.forEach(function (o) { rect(holes, o.x, o.y, o.w, o.t === 'door' ? FL - o.y : o.h); });

      /* 1 · frame: pine studs marked in pencil */
      var i = 0, F = L[0];
      rect(F, X0, FL, X1 - X0, 7, drawn(i++));
      rect(F, X0, TOP - 14, X1 - X0, 7, drawn(i++));
      rect(F, X0, TOP - 7, X1 - X0, 7, drawn(i++));
      var studs = [];
      for (var x = X0; x <= X1 - 7; x += OC) studs.push(x);
      if (studs[studs.length - 1] !== X1 - 7) studs.push(X1 - 7);
      studs.forEach(function (sx) {
        var o = Pj.open.filter(function (q) { return inOpen(sx, q); })[0];
        if (!o) { rect(F, sx, TOP, 7, FL - TOP, drawn(i++)); return; }
        var head = o.y - 22;
        if (head - TOP > 6) rect(F, sx, TOP, 7, head - TOP, drawn(i++));
        if (o.t === 'win') { var sill = o.y + o.h + 7; rect(F, sx, sill, 7, FL - sill, drawn(i++)); }
      });
      Pj.open.forEach(function (o) {
        rect(F, o.x - 14, o.y - 22, 7, FL - o.y + 22, drawn(i++));
        rect(F, o.x + o.w + 7, o.y - 22, 7, FL - o.y + 22, drawn(i++));
        rect(F, o.x - 7, o.y, 7, FL - o.y, drawn(i++));
        rect(F, o.x + o.w, o.y, 7, FL - o.y, drawn(i++));
        rect(F, o.x - 7, o.y - 22, o.w + 14, 22, drawn(i++, { fill: 'rgba(230,211,176,.14)' }));
        if (o.t === 'win') rect(F, o.x, o.y + o.h, o.w, 7, drawn(i++));
      });
      // pencil layout marks on the plate (the X beside each stud) and the one dimension
      var pm = el('g', { class: 'pop dim', style: '--i:3' }, F);
      studs.slice(0, -1).forEach(function (sx) { path(pm, 'M' + (sx + 11) + ' ' + (FL + 16) + ' l8 10 M' + (sx + 19) + ' ' + (FL + 16) + ' l-8 10', { stroke: GOLD, 'stroke-width': 1.4, 'stroke-linecap': 'round', fill: 'none' }); });
      var s1 = studs[6], s2 = studs[7];
      line(pm, s1 + 3.5, 92, s2 + 3.5, 92, { stroke: GOLD, 'stroke-width': 1 });
      line(pm, s1 + 3.5, 84, s1 + 3.5, 100, { stroke: GOLD });
      line(pm, s2 + 3.5, 84, s2 + 3.5, 100, { stroke: GOLD });
      label(pm, (s1 + s2) / 2 + 3.5, 78, '16" O.C.', { 'text-anchor': 'middle' });

      /* 2 · rough-in (the order of the work; the drawing does not say who does it) */
      var R = L[1], j = 0;
      var free = studs.filter(function (sx) { return !Pj.open.some(function (o) { return inOpen(sx, o); }); });
      var boxes = [];
      for (var k = 1; k < free.length - 1; k += 3) boxes.push([free[k] + 9, FL - 78]);
      Pj.open.filter(function (o) { return o.t === 'door'; }).forEach(function (o) { boxes.push([o.x - 40, FL - 216]); });
      path(R, 'M' + X0 + ' ' + (TOP + 40) + ' H' + X1, drawn(j++, { stroke: GOLD, 'stroke-width': 2, fill: 'none' }));
      boxes.forEach(function (b) {
        path(R, 'M' + (b[0] + 7) + ' ' + (TOP + 40) + ' V' + b[1], drawn(j++, { stroke: GOLD, 'stroke-width': 2, fill: 'none' }));
        rect(R, b[0], b[1], 14, 22, { class: 'pop', style: '--i:' + j, fill: '#262523', stroke: GOLD, 'stroke-width': 1.4, rx: 2 });
      });
      if (proj === 'kitchen' || proj === 'bath') {
        var cx = proj === 'kitchen' ? 408 : 318, top = proj === 'kitchen' ? 430 : 420;
        path(R, 'M' + (cx - 10) + ' ' + FL + ' V' + top, drawn(j++, { stroke: '#E07A5F', 'stroke-width': 3, fill: 'none' }));
        path(R, 'M' + (cx + 10) + ' ' + FL + ' V' + top, drawn(j++, { stroke: '#7FB0C9', 'stroke-width': 3, fill: 'none' }));
        path(R, 'M' + (cx + 34) + ' ' + FL + ' V' + (top + 10), drawn(j++, { stroke: '#8C918A', 'stroke-width': 7, fill: 'none' }));
        if (proj === 'bath') {
          path(R, 'M822 ' + FL + ' V372 M838 ' + FL + ' V372', drawn(j++, { stroke: GOLD, 'stroke-width': 3, fill: 'none' }));
          rect(R, 816, 350, 28, 26, { class: 'pop', style: '--i:' + (j++), fill: '#262523', stroke: GOLD, rx: 3 });
          path(R, 'M830 350 V196', drawn(j++, { stroke: GOLD, 'stroke-width': 3, fill: 'none' }));
          path(R, 'M560 ' + FL + ' V500', drawn(j++, { stroke: '#8C918A', 'stroke-width': 9, fill: 'none' }));
        }
      }
      if (proj !== 'bath') [300, 600, 900].forEach(function (cx2, n) { el('circle', { cx: cx2, cy: TOP + 6, r: 12, class: 'pop', style: '--i:' + n, fill: '#262523', stroke: GOLD, 'stroke-width': 1.4 }, R); });

      /* 3 · insulation */
      rect(L[2], X0, TOP, X1 - X0, FL - TOP, { fill: url('batt'), mask: url('open') });
      rect(L[2], X0, TOP, X1 - X0, FL - TOP, { fill: 'rgba(230,211,176,.05)', mask: url('open') });

      /* 4 · drywall, sheet by sheet */
      var D = L[3], dg = el('g', { mask: url('open') }, D), p = 0;
      for (var dx = X0; dx < X1; dx += 216) {
        var w = Math.min(216, X1 - dx);
        var g = el('g', { class: 'up', style: '--i:' + (p++) }, dg);
        rect(g, dx, TOP - 14, w, FL - TOP + 21, { fill: '#F6F3EC', stroke: 'rgba(20,23,20,.16)', 'stroke-width': 1 });
        for (var sx3 = dx; sx3 <= dx + w; sx3 += OC) for (var sy = TOP + 20; sy < FL; sy += 64) el('circle', { cx: Math.min(sx3 + 3.5, dx + w - 3), cy: sy, r: 1.6, fill: 'rgba(20,23,20,.25)' }, g);
      }
      for (var tx = X0 + 216; tx < X1; tx += 216) rect(D, tx - 4, TOP - 14, 8, FL - TOP + 21, { class: 'pop', style: '--i:6', fill: '#ECE6DA' });
      Pj.open.forEach(function (o) { rect(D, o.x, o.y, o.w, o.t === 'door' ? FL - o.y + 7 : o.h, { fill: NIGHT }); });

      /* 5 · finish and the lights */
      FINISH[proj](L[4], Pj, lightG);
      return L;
    }

    function buildDeck() {
      holes.innerHTML = '';
      var DK = 330, GR = 560;
      var bg = el('g', {}, root);
      rect(bg, 0, 0, 1200, 640, { fill: url('dusk') });
      rect(bg, 60, 40, 960, GR - 40, { fill: url('siding') });
      rect(bg, 60, 40, 960, 6, { fill: NIGHT });
      rect(bg, 470, 170, 240, 160, { fill: NIGHT, stroke: TRIM, 'stroke-width': 7 }); line(bg, 590, 170, 590, 330, { stroke: TRIM, 'stroke-width': 5 });
      rect(bg, 820, 70, 150, 110, { fill: NIGHT, stroke: TRIM, 'stroke-width': 7 }); line(bg, 895, 70, 895, 180, { stroke: TRIM, 'stroke-width': 4 });
      [808, 970].forEach(function (x) { rect(bg, x, 70, 12, 110, { fill: CAB }); });
      rect(bg, 0, GR, 1200, 80, { fill: '#0A0A0A' });
      line(bg, 0, GR, 1200, GR, { stroke: PINE, 'stroke-opacity': 0.4 });
      var L = [0, 1, 2, 3, 4].map(function () { return el('g', { class: 'L' }, root); });
      var Lg = el('g', {}, root);
      var posts = [180, 470, 760], i = 0;
      posts.forEach(function (x) {
        path(L[0], 'M' + (x - 22) + ' ' + (GR + 4) + ' H' + (x + 22) + ' L' + (x + 30) + ' ' + (GR + 60) + ' H' + (x - 30) + 'Z', drawn(i++));
        rect(L[0], x - 12, DK + 30, 24, GR - DK - 26, drawn(i++));
      });
      rect(L[1], 60, DK, 920, 22, drawn(i++));
      rect(L[1], 120, DK + 22, 720, 10, drawn(i++));
      rect(L[1], 120, DK + 32, 720, 10, drawn(i++));
      for (var x = 66; x < 980; x += OC) rect(L[1], x, DK + 2, 7, 18, drawn(i++, { stroke: GOLD }));
      posts.forEach(function (px) { path(L[1], 'M' + (px - 12) + ' ' + (DK + 110) + ' L' + (px - 70) + ' ' + (DK + 42), drawn(i++)); path(L[1], 'M' + (px + 12) + ' ' + (DK + 110) + ' L' + (px + 70) + ' ' + (DK + 42), drawn(i++)); });
      path(L[1], 'M980 ' + DK + ' L1150 ' + GR, drawn(i++, { 'stroke-width': 3, fill: 'none' }));
      var dim = el('g', { class: 'pop dim' }, L[1]);
      line(dim, 66 + 5 * OC + 3.5, DK - 26, 66 + 6 * OC + 3.5, DK - 26, { stroke: GOLD });
      label(dim, 66 + OC * 5.5 + 3.5, DK - 34, '16" O.C.', { 'text-anchor': 'middle' });
      var wood = el('g', { class: 'up', style: '--i:0' }, L[2]);
      posts.forEach(function (px) {
        rect(wood, px - 12, DK + 30, 24, GR - DK - 26, { fill: '#8A7356' });
        path(wood, 'M' + (px - 12) + ' ' + (DK + 110) + ' L' + (px - 70) + ' ' + (DK + 42) + ' M' + (px + 12) + ' ' + (DK + 110) + ' L' + (px + 70) + ' ' + (DK + 42), { stroke: '#8A7356', 'stroke-width': 9 });
      });
      rect(wood, 120, DK + 22, 720, 20, { fill: '#7A6449' });
      path(wood, 'M980 ' + DK + ' L1150 ' + GR, { stroke: '#7A6449', 'stroke-width': 12 });
      var d3 = el('g', { class: 'up', style: '--i:0' }, L[2]);
      rect(d3, 60, DK - 8, 940, 8, { fill: '#8C918A' });
      rect(d3, 60, DK, 940, 24, { fill: '#5D635C' });
      for (var bx = 60; bx < 1000; bx += 120) line(d3, bx, DK - 8, bx, DK, { stroke: '#3C413B' });
      var st = el('g', { class: 'up', style: '--i:1' }, L[2]);
      for (var s = 0; s < 6; s++) { var sx = 1000 + s * 26, sy = DK + 6 + s * 38; rect(st, sx, sy, 30, 8, { fill: '#8C918A' }); rect(st, sx + 4, sy + 8, 4, 30, { fill: TRIM }); }
      var RT = DK - 96;
      var r4 = el('g', { class: 'up', style: '--i:0' }, L[3]);
      for (var rx = 60; rx <= 1000; rx += 188) rect(r4, rx - 7, RT - 6, 14, DK - RT, { fill: '#070707', stroke: 'rgba(230,211,176,.3)' });
      rect(r4, 60, RT - 8, 940, 10, { fill: '#070707', stroke: 'rgba(230,211,176,.3)' });
      rect(r4, 60, DK - 20, 940, 6, { fill: '#070707' });
      for (var bl = 72; bl < 1000; bl += 16) rect(r4, bl, RT + 2, 3, DK - RT - 22, { fill: '#070707', stroke: 'rgba(230,211,176,.15)', 'stroke-width': 0.6 });
      var r5 = el('g', { class: 'up', style: '--i:1' }, L[3]);
      path(r5, 'M1000 ' + RT + ' L1160 ' + (GR - 96), { stroke: '#070707', 'stroke-width': 9 });
      for (var s2 = 0; s2 < 10; s2++) { var x2 = 1010 + s2 * 15, y2 = RT + (s2 * 15) * (GR - 96 - RT) / 160; line(r5, x2, y2, x2, y2 + 86, { stroke: '#070707', 'stroke-width': 3 }); }
      var caps = el('g', {}, L[4]);
      for (var cx = 60, n = 0; cx <= 1000; cx += 188, n++) {
        rect(caps, cx - 9, RT - 14, 18, 8, { fill: '#262523' });
        el('ellipse', { class: 'glow', style: '--i:' + n, cx: cx, cy: RT - 8, rx: 46, ry: 40, fill: url('bloom') }, Lg);
        rect(Lg, cx - 7, RT - 8, 14, 3, { class: 'glow', style: '--i:' + n, fill: '#FFF1CF' });
      }
      for (var s3 = 0; s3 < 6; s3++) { var x3 = 1004 + s3 * 26, y3 = DK + 26 + s3 * 38; el('circle', { class: 'glow', style: '--i:' + s3, cx: x3 + 6, cy: y3, r: 3, fill: '#FFF1CF' }, Lg); el('ellipse', { class: 'glow', style: '--i:' + s3, cx: x3 + 6, cy: y3 + 6, rx: 22, ry: 12, fill: url('bloom') }, Lg); }
      rect(Lg, 474, 174, 232, 152, { class: 'glow', fill: url('winLit'), opacity: 0.9 });
      line(Lg, 590, 174, 590, 326, { class: 'glow', stroke: TRIM, 'stroke-width': 5 });
      rect(Lg, 824, 74, 142, 102, { class: 'glow', style: '--i:2', fill: url('winLit'), opacity: 0.85 });
      line(Lg, 895, 74, 895, 176, { class: 'glow', style: '--i:2', stroke: TRIM, 'stroke-width': 4 });
      el('ellipse', { class: 'glow', cx: 590, cy: 250, rx: 260, ry: 160, fill: url('bloom') }, Lg);
      return L;
    }

    // phones: crop the empty margin of the drawing so the wall gets bigger in the strip
    var VIEW = { wide: '0 0 1200 640', interior: '96 70 1024 548', deck: '40 150 1150 470' };
    api.fit = function () {
      var narrow = (opts.narrow ? opts.narrow() : window.innerWidth < 700);
      svg.setAttribute('viewBox', !narrow ? VIEW.wide : PROJ[api.proj] && PROJ[api.proj].exterior ? VIEW.deck : VIEW.interior);
    };
    api.build = function (proj) {
      if (!PROJ[proj]) return;
      api.proj = proj;
      svg.classList.remove('is-lit', 'is-closed'); // a new room starts dark, never with the last room's lights
      root.innerHTML = '';
      layers = PROJ[proj].exterior ? buildDeck() : buildInterior(PROJ[proj], proj);
      api.fit();
      void svg.getBoundingClientRect();
      api.cur = -1;
    };
    api.setStage = function (n) {
      api.cur = n;
      layers.forEach(function (g, k) { g.classList.toggle('on', k <= n); });
      svg.classList.toggle('is-lit', n === 4);
      svg.classList.toggle('is-closed', n >= 2);
      if (opts.onStage) opts.onStage(n, api.proj);
    };
    api.stop = function () { clearTimeout(timer); api.playing = false; };
    api.play = function (from, reduce) {
      api.stop();
      if (reduce) { api.setStage(4); return; }
      api.playing = true;
      var n = from || 0;
      api.setStage(n);
      var step = function () {
        if (!api.playing) return;
        n++;
        if (n > 4) { api.playing = false; if (opts.onDone) opts.onDone(api.proj); return; }
        api.setStage(n);
        timer = setTimeout(step, n === 3 ? 1150 : 950);
      };
      timer = setTimeout(step, 1000);
    };
    api.choose = function (proj, reduce) {
      api.stop();
      api.build(proj);
      if (reduce) { api.setStage(4); return; }
      requestAnimationFrame(function () { requestAnimationFrame(function () { api.play(0, false); }); });
    };
    api.show = function (proj, n) { api.stop(); if (proj !== api.proj) api.build(proj); api.setStage(n); };
    return api;
  }

  window.TalentWall = { create: create, PROJECTS: Object.keys(PROJ) };
})();
