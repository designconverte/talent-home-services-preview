/* Talent Home Services · custom built-ins & closets page (uses svc-kit.js).
   The model, "built to fit the wall they're in": a room corner with the wall of the built-in between the side wall and a
   return. In a finish carpenter's order: the pencil layout, a level line on the wall, plumb lines and the footprint on
   the floor (1) · the boxes, one by one (2) · shelves, rods, drawers and doors, or the bench and its cushion (3) · the
   trim: crown on top, base, and the filler strips cut to the two walls, which flash where they meet them (4) · lights on
   (5). "built to fit" lights with the boxes, "the wall they're in." with the trim.
   What the visitor picks: Closet · Shelves · Window seat. Illustration. */
(function () {
  'use strict';
  var K = window.TalentSvc;
  if (!K) return;
  var W = 15, D = 7.6, H = 8, XC = 13.0, X0 = 0.25, X1 = XC - 0.18, TOPZ = H - 0.42;
  var WALLA = '#E6DFD2', WALLB = '#D2C9B9', WHT = ['#FFFFFF', '#EFE9DE', '#DCD4C6'], BACK = '#E9E2D5', GOLD = '#D9AA4F',
    NAVY = ['#3A4A66', '#26324A', '#1C2638'], CLOTH = ['#4B5563', '#8C7B6B', '#2F3B4E', '#B9A58C', '#5C4A3E', '#A7B0B8'];

  /* the built-in as columns: [x0, x1, kind of column, depth of the lower part, depth of the upper part] */
  function plan(kind) {
    var a = X0, b = 4.45, c = 8.75, e = X1;
    if (kind === 'closet') return { win: null, top: 2.0, cols: [{ a: a, b: b, t: 'hang2', d: 2.0 }, { a: b, b: c, t: 'drawers', d: 2.0 }, { a: c, b: e, t: 'hang1', d: 2.0 }] };
    if (kind === 'seat') return { win: [4.95, 8.25, 2.6, 6.3], top: 1.3, cols: [{ a: a, b: b, t: 'tower', d: 1.3 }, { a: b, b: c, t: 'seat', d: 1.9 }, { a: c, b: e, t: 'tower', d: 1.3 }] };
    return { win: null, top: 1.1, cols: [{ a: a, b: b, t: 'case', d: 1.8 }, { a: b, b: c, t: 'case', d: 1.8 }, { a: c, b: e, t: 'case', d: 1.8 }] };
  }

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, onB = d.onB, xy = d.xy;
    var gf = d.glowDef(svg), kind = st.kind || 'shelves', P = plan(kind);
    var G = d.layers(svg, ['shell', 'pen', 'fillL', 'cols', 'trim', 'cwall', 'light']);
    var bi = 0, ci = 0, ti = 0;
    function part(cls, i) { return el('g', { class: cls, style: '--i:' + i }, G.cols); }

    /* the room: oak floor, wall A (the built-in's wall) and wall B; the window only for the seat */
    var s = G.shell;
    poly(s, [[0, D, -0.4], [W, D, -0.4], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.4], [W, D, -0.4], [W, D, 0], [W, 0, 0]], '#121110');
    poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#B98A52');
    for (var fy = 0.55; fy < D; fy += 0.55) seg(s, [0, fy, 0.005], [W, fy, 0.005], { stroke: '#A57843', 'stroke-width': 0.45 });
    for (var fx = 1.7, row = 0; fx < W; fx += 2.3, row++) for (var fy2 = (row % 2) * 0.55; fy2 < D - 0.5; fy2 += 1.1) seg(s, [fx, fy2, 0.006], [fx, fy2 + 0.55, 0.006], { stroke: '#A57843', 'stroke-width': 0.4 });
    onB(s, 0, 0, D, 0, H, WALLB); poly(s, [[-0.5, D, 0], [0, D, 0], [0, D, H], [-0.5, D, H]], '#8E877B'); poly(s, [[-0.5, 0, H], [0, 0, H], [0, D, H], [-0.5, D, H]], '#A39B8E');
    onA(s, 0, 0, W, 0, H, WALLA); poly(s, [[W, -0.5, 0], [W, 0, 0], [W, 0, H], [W, -0.5, H]], '#9C9587'); poly(s, [[-0.5, -0.5, H], [W, -0.5, H], [W, 0, H], [0, 0, H]], '#B5AD9F');
    onB(s, 0.01, D - 0.01, D - 0.01, 0, 0.5, '#FFFFFF');
    onA(s, 0.01, XC + 0.8, W, 0, 0.5, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 });
    if (P.win) { var w = P.win; onA(s, 0.01, w[0], w[1], w[2], w[3], '#24313A'); seg(s, [(w[0] + w[1]) / 2, 0.02, w[2]], [(w[0] + w[1]) / 2, 0.02, w[3]], { stroke: '#F4F0E8', 'stroke-width': 1 }); seg(s, [w[0], 0.02, (w[2] + w[3]) / 2], [w[1], 0.02, (w[2] + w[3]) / 2], { stroke: '#F4F0E8', 'stroke-width': 1 }); }

    /* 1 · the pencil layout: a level line on the wall, plumb lines, the footprint on the floor */
    var pen = { stroke: GOLD, 'stroke-width': 0.9, 'stroke-dasharray': '3 2', fill: 'none' };
    var pg = el('g', { class: 'bi-pen' }, G.pen);
    seg(pg, [0.15, 0.03, 3.0], [XC - 0.05, 0.03, 3.0], pen);
    P.cols.forEach(function (c) { seg(pg, [c.a, 0.03, 0.05], [c.a, 0.03, H - 0.05], pen); });
    seg(pg, [X1, 0.03, 0.05], [X1, 0.03, H - 0.05], pen);
    var dm = Math.max.apply(null, P.cols.map(function (c) { return c.d; }));
    el('path', { d: 'M' + d.pt(X0, 0.02, 0.01) + 'L' + d.pt(X0, dm, 0.01) + 'L' + d.pt(X1, dm, 0.01) + 'L' + d.pt(X1, 0.02, 0.01), fill: 'none', stroke: GOLD, 'stroke-width': 0.9, 'stroke-dasharray': '3 2' }, pg);
    [[X0, 3.0], [X1, 3.0]].forEach(function (q) { var p = xy(q[0], 0.03, q[1]); el('path', { d: 'M' + (p[0] - 2.4) + ' ' + (p[1] - 2.4) + 'l4.8 4.8M' + (p[0] + 2.4) + ' ' + (p[1] - 2.4) + 'l-4.8 4.8', stroke: GOLD, 'stroke-width': 0.9 }, pg); });

    /* 4 (painted early) · the filler strip against wall B, cut to the wall */
    var fl = el('g', { class: 'bi-t bi-fill', style: '--i:' + (ti++) }, G.fillL);
    box(fl, 0.06, 0, 0, X0 - 0.06, P.cols[0].d, TOPZ, WHT);

    /* 2 · boxes and 3 · what goes in them, column by column (left to right) */
    function carcass(c, z0, z1, dep, open) {
      var g = part('bi-b', bi++);
      if (open) onA(g, 0.02, c.a, c.b, z0, z1, BACK);
      box(g, c.a, 0, z0, 0.12, dep, z1 - z0, WHT);
      box(g, c.a, 0, z0, c.b - c.a, dep, 0.12, WHT);
      return g;
    }
    function closeCarcass(c, z0, z1, dep) { var g = part('bi-b', bi++); box(g, c.b - 0.12, 0, z0, 0.12, dep, z1 - z0, WHT); box(g, c.a, 0, z1 - 0.12, c.b - c.a, dep, 0.12, WHT); return g; }
    function shelf(c, z, dep) { box(part('bi-c', ci++), c.a + 0.12, 0, z, c.b - c.a - 0.24, dep - 0.05, 0.1, WHT); }
    function solid(c, z0, z1, dep, fronts, pulls) {
      var g = part('bi-b', bi++);
      box(g, c.a, 0, z0 + 0.35, c.b - c.a, dep, z1 - z0 - 0.35, WHT);
      box(g, c.a + 0.1, 0, z0, c.b - c.a - 0.2, dep - 0.25, 0.35, ['#CFC6B6', '#B8AE9C', '#A59B89']);
      var f = part('bi-c', ci++);
      var n = fronts.length, span = c.b - c.a - 0.24;
      fronts.forEach(function (fr) {   // fr = [x0, x1, z0, z1] as fractions of the box front
        var x0 = c.a + 0.12 + fr[0] * span, x1 = c.a + 0.12 + fr[1] * span, za = z0 + 0.35 + 0.08 + fr[2] * (z1 - z0 - 0.5), zb = z0 + 0.35 + 0.08 + fr[3] * (z1 - z0 - 0.5);
        onA(f, dep + 0.01, x0 + 0.05, x1 - 0.05, za, zb, '#FBF8F2', { stroke: '#D8D0C2', 'stroke-width': 0.6 });
        if (pulls === 'bar') seg(f, [(x0 + x1) / 2 - 0.35, dep + 0.02, zb - 0.22], [(x0 + x1) / 2 + 0.35, dep + 0.02, zb - 0.22], { stroke: GOLD, 'stroke-width': 1.4 });
        else { var k = xy(fr[0] < 0.5 && n > 1 && fr[1] <= 0.5 ? x1 - 0.25 : x0 + 0.25, dep + 0.02, (za + zb) / 2 + 0.2); el('circle', { cx: k[0], cy: k[1], r: 0.8, fill: GOLD }, f); }
      });
      return g;
    }
    function books(c, z, dep) {
      var g = part('bi-c', ci++), x = c.a + 0.3, col = 0;
      while (x < c.a + (c.b - c.a) * 0.45) { var bw = 0.11 + ((col * 7) % 3) * 0.03, bh = 0.62 + ((col * 5) % 4) * 0.07; box(g, x, 0.12, z + 0.1, bw, Math.min(0.75, dep * 0.6), bh, [CLOTH[(col + 3) % 6], CLOTH[col % 6], CLOTH[(col + 1) % 6]]); x += bw + 0.015; col++; }
    }
    function hang(c, z, len, dep) {
      var g = part('bi-c', ci++), y = dep * 0.5, n = 0;
      for (var x = c.a + 0.45; x < c.b - 0.4; x += 0.42, n++) poly(g, [[x, y, z - 0.15], [x + 0.32, y, z - 0.15], [x + 0.36, y, z - 0.25 - len * (0.75 + (n % 3) * 0.1)], [x - 0.04, y, z - 0.25 - len * (0.75 + (n % 3) * 0.1)]], CLOTH[n % 6], { opacity: 0.92 });
      seg(g, [c.a + 0.12, y, z], [c.b - 0.12, y, z], { stroke: '#B8BBBD', 'stroke-width': 1.3 });
    }

    P.cols.forEach(function (c) {
      if (c.t === 'case') {   // closed cabinets below, open shelves above (a counter between)
        solid(c, 0, 2.9, c.d, [[0, 0.5, 0, 1], [0.5, 1, 0, 1]]);
        var ct = part('bi-b', bi++); box(ct, c.a - 0.02, 0, 2.9, c.b - c.a + 0.04, c.d + 0.1, 0.14, WHT);
        carcass(c, 3.04, TOPZ, P.top, true); shelf(c, 4.45, P.top); shelf(c, 5.85, P.top); books(c, 3.16, P.top); books(c, 4.57, P.top); closeCarcass(c, 3.04, TOPZ, P.top);
      } else if (c.t === 'tower') {   // drawers below, shelves above, beside the seat
        solid(c, 0, 1.9, c.d, [[0, 1, 0, 0.5], [0, 1, 0.5, 1]], 'bar');
        carcass(c, 1.9, TOPZ, c.d, true); shelf(c, 3.3, c.d); shelf(c, 4.7, c.d); shelf(c, 6.1, c.d); books(c, 3.42, c.d); books(c, 6.22, c.d); closeCarcass(c, 1.9, TOPZ, c.d);
      } else if (c.t === 'seat') {   // the bench under the window, two drawers, a cushion; a header box over the window
        solid(c, 0, 1.9, c.d, [[0, 0.5, 0, 1], [0.5, 1, 0, 1]], 'bar');
        box(part('bi-c', ci++), c.a + 0.1, 0.05, 1.9, c.b - c.a - 0.2, c.d - 0.15, 0.32, NAVY);
        var hd = part('bi-b', bi++); box(hd, c.a, 0, 6.5, c.b - c.a, P.top, TOPZ - 6.5, WHT);
      } else if (c.t === 'drawers') {   // the closet's drawer stack, shelves above
        solid(c, 0, 3.2, c.d, [[0, 1, 0, 0.2], [0, 1, 0.2, 0.4], [0, 1, 0.4, 0.6], [0, 1, 0.6, 0.8], [0, 1, 0.8, 1]], 'bar');
        carcass(c, 3.2, TOPZ, c.d, true); shelf(c, 4.5, c.d); shelf(c, 5.8, c.d); closeCarcass(c, 3.2, TOPZ, c.d);
      } else {   // hanging: two rods (hang2) or one long (hang1), a shelf on top
        carcass(c, 0, TOPZ, c.d, true);
        shelf(c, 6.9, c.d);
        if (c.t === 'hang2') { hang(c, 6.6, 2.3, c.d); hang(c, 3.3, 2.3, c.d); } else hang(c, 6.6, 4.4, c.d);
        closeCarcass(c, 0, TOPZ, c.d);
      }
    });

    /* 4 · the trim: crown on top, base on the fronts, the filler against the return wall (cut to it) */
    var T = G.trim;
    function trim() { return el('g', { class: 'bi-t', style: '--i:' + (ti++) }, T); }
    var cr = trim(); box(cr, 0.06, 0, TOPZ, XC - 0.06, P.top + 0.14, H - TOPZ, ['#EDE7DC', WHT[1], WHT[2]]);
    seg(cr, [0.06, P.top + 0.15, TOPZ + 0.14], [XC, P.top + 0.15, TOPZ + 0.14], { stroke: '#D2C9B9', 'stroke-width': 0.8 });
    seg(cr, [0.06, P.top + 0.15, TOPZ + 0.3], [XC, P.top + 0.15, TOPZ + 0.3], { stroke: '#E4DDD0', 'stroke-width': 0.6 });
    var bs = trim(); P.cols.forEach(function (c) { onA(bs, c.d + 0.02, c.a + 0.1, c.b - 0.1, 0, 0.36, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); });
    var fr = el('g', { class: 'bi-t bi-fill', style: '--i:' + (ti++) }, T); box(fr, X1, 0, 0, XC - X1, P.cols[2].d, TOPZ, WHT);
    if (P.win) { var cw = trim(), wn = P.win; el('path', { d: 'M' + d.pt(wn[0] - 0.1, 0.03, wn[2] - 0.1) + 'L' + d.pt(wn[0] - 0.1, 0.03, wn[3] + 0.1) + 'L' + d.pt(wn[1] + 0.1, 0.03, wn[3] + 0.1) + 'L' + d.pt(wn[1] + 0.1, 0.03, wn[2] - 0.1) + 'Z', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.2 }, cw); }

    /* the return wall the built-in fits against (drawn over it) */
    box(G.cwall, XC, 0, 0, 0.8, 2.1, H, ['#B5AD9F', '#D8D0C2', WALLA]);
    onA(G.cwall, 2.11, XC, XC + 0.8, 0, 0.5, '#FFFFFF');

    /* 5 · lights on: under the top of each open column, the window, the room */
    var L = G.light;
    P.cols.forEach(function (c) { if (c.t === 'seat') return; var x = (c.a + c.b) / 2; d.glow(L, gf, x, 0.4, TOPZ - 0.5, 26, 16); var q = xy(x, 0.5, TOPZ - 0.13); el('ellipse', { cx: q[0], cy: q[1], rx: 2.2, ry: 1, fill: '#FFEBBB' }, L); });
    if (P.win) onA(L, 0.03, P.win[0], P.win[1], P.win[2], P.win[3], 'rgba(255, 214, 132, .30)');
    d.glow(L, gf, 6.6, 4.4, 0.05, 56, 22);
  }

  K.page({
    service: 'doors-and-small-repairs',
    viewBox: '-75 -88 224 205',
    stages: [650, 1700, 2800, 3900, 4900],
    build: build,
    wordAt: function (n) { return n >= 4 ? 3 : n >= 2 ? 1 : 0; },
    replayFrom: function () { return 1; }
  });
})();
