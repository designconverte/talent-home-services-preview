/* Talent Home Services · /for-builders/ (uses svc-kit.js).
   1. Both forms of the page go out as a general contractor request (site.js reads data-audience and composes
      "Audience: General contractor" in the request; the badge offers "Not a contractor? Switch back").
   2. The model, "Trim, stairs and millwork for builders and GCs.": one unit handed over in drywall, finished in the order
      of the H1: the pencil layout on the walls and the floor (1) · the trim: baseboard, door casing, crown, the chair
      rail of a multi-unit corridor or the wainscoting of a commercial room (2) · the stair: skirt board, treads and
      risers from the bottom, newels, rail and balusters (3) · the millwork: a built-in, or a bar with its back bar in a
      commercial room (4) · lights on (5). What the visitor picks: Trim · Stairs · Millwork (any; none = all three) and
      the building: A house (oak floor, paneled door) · Multi-unit (plank floor, unit door) · Commercial (tile, glass
      door, bar). Illustration.
   3. The unit schedules on the job cards: one box ticked per unit when the card comes on screen. */
(function () {
  'use strict';

  ['quote-hero', 'quote-final'].forEach(function (id) {
    var f = document.getElementById(id);
    if (!f) return;
    f.setAttribute('data-audience', 'gc');
    var badge = f.querySelector('[data-gc-badge]');
    if (badge) badge.hidden = false;
  });

  (function () {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-sched]'));
    if (!cards.length) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { cards.forEach(function (c) { c.classList.add('is-on'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    cards.forEach(function (c) { io.observe(c); });
  })();

  var K = window.TalentSvc;
  if (!K) return;
  var W = 16, D = 10, H = 9;
  var XB = 8.4, R = 0.82, r = 0.68, N = 8, SW = 3.0, LW = 3.2, RH = 3.0;
  var XT = XB - (N - 1) * R, TOP = N * r;
  var DOOR = [5.6, 8.2, 6.8], MX0 = 9.7, MX1 = 15.5, CR = 3.0;
  var WALLA = '#E6DFD2', WALLB = '#D2C9B9', WHT = ['#FFFFFF', '#EFE9DE', '#DCD4C6'], OAK = ['#C99A5B', '#A87C42', '#8F6834'],
    WAL = ['#6B4A31', '#523823', '#402C1B'], TOPK = ['#3A3835', '#262523', '#1C1B1A'], STONE = ['#FBF7EE', '#DDD5C6', '#C9C0AE'],
    IRON = '#191817', GOLD = '#D9AA4F', BS = { stroke: '#D8D0C2', 'stroke-width': 0.5 };
  function zN(x) { return r * (1 + (XB - x) / R); }   // the line through the nosings

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, onB = d.onB, xy = d.xy, pt = d.pt;
    var any = st.trim || st.stairs || st.mill;
    var T = any ? !!st.trim : true, S = any ? !!st.stairs : true, M = any ? !!st.mill : true;
    var bld = st.bld || 'multi', com = bld === 'com';
    var gf = d.glowDef(svg);
    var G = d.layers(svg, ['shell', 'pen', 'trim', 'stair', 'rail', 'mill', 'light']);
    var ti = 0, si = 0, bi = 0, mi = 0;

    /* the room: the slab, the floor of the building type, wall A (the stair and the millwork) and wall B (the door) */
    var s = G.shell;
    poly(s, [[0, D, -0.4], [W, D, -0.4], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.4], [W, D, -0.4], [W, D, 0], [W, 0, 0]], '#121110');
    if (com) {   // commercial: black and white tile
      for (var ix = 0; ix < W; ix++) for (var iy = 0; iy < D; iy++) poly(s, [[ix, iy, 0], [ix + 1, iy, 0], [ix + 1, iy + 1, 0], [ix, iy + 1, 0]], (ix + iy) % 2 ? '#E8E2D6' : '#2A2826');
    } else if (bld === 'house') {   // a house: oak strips
      poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#B98A52');
      for (var fy = 0.55; fy < D; fy += 0.55) seg(s, [0, fy, 0.005], [W, fy, 0.005], { stroke: '#A57843', 'stroke-width': 0.45 });
      for (var fx = 1.7, row = 0; fx < W; fx += 2.3, row++) for (var fy2 = (row % 2) * 0.55; fy2 < D - 0.5; fy2 += 1.1) seg(s, [fx, fy2, 0.006], [fx, fy2 + 0.55, 0.006], { stroke: '#A57843', 'stroke-width': 0.4 });
    } else {   // multi-unit: wide grey planks, like the corridors of the 39-unit building
      poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#8E887F');
      for (var py = 0.8; py < D; py += 0.8) seg(s, [0, py, 0.005], [W, py, 0.005], { stroke: '#77716A', 'stroke-width': 0.5 });
      for (var px = 2.2, prow = 0; px < W; px += 3.6, prow++) for (var py2 = (prow % 2) * 0.8; py2 < D - 0.7; py2 += 1.6) seg(s, [px, py2, 0.006], [px, py2 + 0.8, 0.006], { stroke: '#77716A', 'stroke-width': 0.45 });
    }
    onB(s, 0, 0, D, 0, H, WALLB); poly(s, [[-0.5, D, 0], [0, D, 0], [0, D, H], [-0.5, D, H]], '#8E877B'); poly(s, [[-0.5, 0, H], [0, 0, H], [0, D, H], [-0.5, D, H]], '#A39B8E');
    onA(s, 0, 0, W, 0, H, WALLA); poly(s, [[W, -0.5, 0], [W, 0, 0], [W, 0, H], [W, -0.5, H]], '#9C9587'); poly(s, [[-0.5, -0.5, H], [W, -0.5, H], [W, 0, H], [0, 0, H]], '#B5AD9F');
    // the door on wall B: paneled (house), a unit door with its number plate (multi-unit), glass (commercial)
    var d0 = DOOR[0], d1 = DOOR[1], dh = DOOR[2];
    if (com) {
      onB(s, 0.01, d0, d1, 0, dh, '#1F1E1C'); onB(s, 0.02, d0 + 0.25, d1 - 0.25, 0.25, dh - 0.25, 'rgba(150, 190, 200, .38)');
      seg(s, [0.03, d0 + 0.6, 3.3], [0.03, d1 - 0.6, 3.3], { stroke: GOLD, 'stroke-width': 1.4 });
    } else if (bld === 'house') {
      onB(s, 0.01, d0, d1, 0, dh, '#F7F3EA'); onB(s, 0.02, d0 + 0.25, d1 - 0.25, 0.25, dh - 0.3, '#ECE6DA');
      onB(s, 0.03, d0 + 0.4, d1 - 0.4, 3.7, dh - 0.5, '#E2DBCD'); onB(s, 0.03, d0 + 0.4, d1 - 0.4, 0.45, 3.3, '#E2DBCD');
      var kq = xy(0.04, d1 - 0.5, 3.3); el('circle', { cx: kq[0], cy: kq[1], r: 1.1, fill: '#7C6A4A' }, s);
    } else {
      onB(s, 0.01, d0, d1, 0, dh, '#2E3D58'); onB(s, 0.02, d0 + 0.18, d1 - 0.18, 0.15, dh - 0.18, '#26324A');
      onB(s, 0.03, (d0 + d1) / 2 - 0.35, (d0 + d1) / 2 + 0.35, 5.0, 5.45, GOLD);
      var pq = xy(0.03, (d0 + d1) / 2, 5.95); el('circle', { cx: pq[0], cy: pq[1], r: 0.7, fill: '#C9B27E' }, s);
      var kq2 = xy(0.04, d1 - 0.5, 3.3); el('circle', { cx: kq2[0], cy: kq2[1], r: 1.1, fill: GOLD }, s);
    }

    /* 1 · the pencil layout on the drywall and the floor: where each piece goes */
    var pen = { stroke: GOLD, 'stroke-width': 0.9, 'stroke-dasharray': '3 2', fill: 'none' };
    var pg = el('g', { class: 'gc-pen' }, G.pen);
    function penPath(pts) { el('path', { d: 'M' + pts.map(function (q) { return pt(q[0], q[1], q[2]); }).join('L'), fill: 'none', stroke: GOLD, 'stroke-width': 0.9, 'stroke-dasharray': '3 2' }, pg); }
    if (S) { penPath([[XB + 0.35, 0.03, 0], [XT, 0.03, TOP], [0.05, 0.03, TOP]]); penPath([[XT, 0.02, 0.01], [XT, SW, 0.01], [XB, SW, 0.01], [XB, 0.02, 0.01]]); }
    if (T) {
      penPath([[0.03, d0 - 0.15, 0], [0.03, d0 - 0.15, dh + 0.15], [0.03, d1 + 0.15, dh + 0.15], [0.03, d1 + 0.15, 0]]);
      if (bld !== 'house') seg(pg, [0.03, S ? LW : 0.1, CR], [0.03, D - 0.1, CR], pen);
      seg(pg, [0.1, 0.03, H - 0.45], [W - 0.1, 0.03, H - 0.45], pen);
    }
    if (M) {
      if (com) { penPath([[MX0, 3.6, 0.01], [MX0, 4.8, 0.01], [MX1, 4.8, 0.01], [MX1, 3.6, 0.01], [MX0, 3.6, 0.01]]); penPath([[MX0, 0.02, 0.01], [MX0, 1.4, 0.01], [MX1, 1.4, 0.01], [MX1, 0.02, 0.01]]); }
      else penPath([[MX0, 0.02, 0.01], [MX0, 1.8, 0.01], [MX1, 1.8, 0.01], [MX1, 0.02, 0.01]]);
      seg(pg, [MX0, 0.03, 0.05], [MX0, 0.03, H - 0.55], pen); seg(pg, [MX1, 0.03, 0.05], [MX1, 0.03, H - 0.55], pen);
    }

    /* 2 · the trim: baseboard, casing, chair rail or wainscoting, crown */
    function trim(fn) { var g = el('g', { class: 'gc-t', style: '--i:' + (ti++) }, G.trim); fn(g); }
    if (T) {
      var ax0 = S ? XB + 0.35 : 0, ax1 = M ? MX0 : W, by0 = S ? LW : 0;
      trim(function (g) {
        onA(g, 0.02, ax0, ax1, 0, 0.55, '#FFFFFF', BS);
        if (M) onA(g, 0.02, MX1, W, 0, 0.55, '#FFFFFF', BS);
        if (S) onA(g, 0.02, 0, XT, TOP, TOP + 0.5, '#FFFFFF', BS);
      });
      trim(function (g) {
        onB(g, 0.02, by0, d0 - 0.2, 0, 0.55, '#FFFFFF', BS); onB(g, 0.02, d1 + 0.2, D, 0, 0.55, '#FFFFFF', BS);
        if (S) onB(g, 0.02, 0, LW, TOP, TOP + 0.5, '#FFFFFF', BS);
      });
      trim(function (g) {
        el('path', { d: 'M' + pt(0.03, d0 - 0.12, 0) + 'L' + pt(0.03, d0 - 0.12, dh + 0.12) + 'L' + pt(0.03, d1 + 0.12, dh + 0.12) + 'L' + pt(0.03, d1 + 0.12, 0), fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.6, 'stroke-linejoin': 'miter' }, g);
      });
      if (bld !== 'house') trim(function (g) {   // the chair rail (multi-unit corridor) or the wainscoting (commercial)
        var runs = [[by0, d0 - 0.2], [d1 + 0.2, D]];
        runs.forEach(function (q) {
          if (q[1] - q[0] < 0.5) return;
          if (com) {
            var n = Math.max(1, Math.round((q[1] - q[0]) / 1.6)), w = (q[1] - q[0]) / n;
            for (var k = 0; k < n; k++) onB(g, 0.025, q[0] + k * w + 0.22, q[0] + (k + 1) * w - 0.22, 0.9, CR - 0.35, 'none', { stroke: '#BFB6A5', 'stroke-width': 0.8 });
          }
          onB(g, 0.03, q[0], q[1], CR - 0.12, CR + 0.14, '#FFFFFF', BS);
        });
      });
      trim(function (g) {   // crown along the top of both walls
        onA(g, 0.02, 0, W, H - 0.45, H, '#FFFFFF', BS); onB(g, 0.02, 0, D, H - 0.45, H, '#F4F0E8', BS);
        seg(g, [0.02, 0.02, H - 0.25], [W, 0.02, H - 0.25], { stroke: '#D8D0C2', 'stroke-width': 0.5 });
        seg(g, [0.02, 0.02, H - 0.25], [0.02, D, H - 0.25], { stroke: '#D8D0C2', 'stroke-width': 0.5 });
      });
    }

    /* 3 · the stair along wall A: the landing up top, the skirt board, treads and risers from the bottom, the rail */
    if (S) {
      var L = G.stair;
      box(L, 0, 0, 0, XT, LW, TOP, [OAK[0], WHT[1], WHT[2]]);
      for (var ly = 0.55; ly < LW; ly += 0.55) seg(L, [0.05, ly, TOP + 0.004], [XT - 0.05, ly, TOP + 0.004], { stroke: '#A57843', 'stroke-width': 0.4 });
      var sk = el('g', { class: 'gc-st', style: '--i:0' }, L);
      poly(sk, [[XB + 0.35, 0.02, 0], [XB + 0.35, 0.02, 0.55], [XT, 0.02, TOP + 0.55], [XT, 0.02, TOP - r]], '#FFFFFF', BS);
      for (var k = N - 2; k >= 0; k--) {
        var g = el('g', { class: 'gc-st', style: '--i:' + (k + 1) }, L), x0 = XB - (k + 1) * R;
        box(g, x0, 0, 0, R, SW, (k + 1) * r - 0.1, WHT);
        box(g, x0, 0, (k + 1) * r - 0.1, R + 0.1, SW + 0.08, 0.12, OAK);
      }
      box(el('g', { class: 'gc-st', style: '--i:' + N }, L), XT - 0.12, 0, TOP - 0.12, 0.2, LW + 0.08, 0.14, OAK);   // the landing nosing
      var RL = G.rail, yS = SW - 0.18, xBot = XB - 0.32, yE = LW - 0.2, xE = XT - 0.2, zT = TOP + RH;
      function newel(gg, x, y, z0, h) { box(gg, x - 0.24, y - 0.24, z0, 0.48, 0.48, h, WHT); box(gg, x - 0.31, y - 0.31, z0 + h, 0.62, 0.62, 0.16, OAK); }
      function handrail(gg, a, b) { seg(gg, a, b, { stroke: OAK[2], 'stroke-width': 3 }); seg(gg, [a[0], a[1], a[2] + 0.07], [b[0], b[1], b[2] + 0.07], { stroke: OAK[0], 'stroke-width': 1.3 }); }
      function baluster(x, y, z0, z1) {
        var b = el('g', { class: 'gc-bal', style: '--i:' + (bi++) }, RL);
        if (com) seg(b, [x, y, z0], [x, y, z1], { stroke: IRON, 'stroke-width': 0.9 });
        else { seg(b, [x, y, z0], [x, y, z1], { stroke: '#D9D2C4', 'stroke-width': 1.9 }); seg(b, [x, y - 0.03, z0], [x, y - 0.03, z1], { stroke: '#FFFFFF', 'stroke-width': 1.1 }); }
      }
      var bl = el('g', { class: 'gc-n' }, RL);
      newel(bl, 0.35, yE, TOP, RH + 0.35); newel(bl, xE, yE, TOP, RH + 0.35); newel(bl, xE, yS, TOP, RH + 0.35);
      handrail(bl, [0.35, yE, zT], [xE, yE, zT]); handrail(bl, [xE, SW - 0.1, zT], [xE, yE, zT]);
      for (var by = SW + 0.25; by < yE - 0.2; by += 0.42) baluster(xE, by, TOP, zT - 0.05);
      for (var bx = 0.75; bx < xE - 0.2; bx += 0.42) baluster(bx, yE, TOP, zT - 0.05);
      var sr = el('g', { class: 'gc-n' }, RL);
      newel(sr, xBot, yS, r, RH + 0.75);
      handrail(sr, [xBot, yS, zN(xBot) + RH + 0.1], [XT - 0.2, yS, TOP + RH]);
      for (var t = 0; t < N - 1; t++) [0.3, 0.75].forEach(function (f) { var x = XB - t * R - f * R; if (x > xBot - 0.2) return; baluster(x, yS, (t + 1) * r + 0.02, zN(x) + RH - 0.02); });
    }

    /* 4 · the millwork on wall A: a built-in (house, multi-unit) or a back bar and a bar (commercial) */
    if (M) {
      var Mg = G.mill, w = MX1 - MX0;
      function part() { return el('g', { class: 'gc-m', style: '--i:' + (mi++) }, Mg); }
      if (!com) {
        var dep = 1.8, up = 1.2, zc = 2.9, zt = H - 0.5;
        var lo = part();
        box(lo, MX0 + 0.1, 0, 0, w - 0.2, dep - 0.25, 0.35, ['#CFC6B6', '#B8AE9C', '#A59B89']);
        box(lo, MX0, 0, 0.35, w, dep, zc - 0.35, WHT);
        var nf = 4, fw = (w - 0.24) / nf;
        for (var f = 0; f < nf; f++) {
          var fx0 = MX0 + 0.12 + f * fw;
          onA(lo, dep + 0.01, fx0 + 0.05, fx0 + fw - 0.05, 0.43, zc - 0.1, '#FBF8F2', { stroke: '#D8D0C2', 'stroke-width': 0.6 });
          var kn = xy(f % 2 ? fx0 + 0.3 : fx0 + fw - 0.3, dep + 0.02, zc - 0.55); el('circle', { cx: kn[0], cy: kn[1], r: 0.75, fill: GOLD }, lo);
        }
        box(part(), MX0 - 0.05, 0, zc, w + 0.1, dep + 0.1, 0.14, STONE);
        var upr = part();
        onA(upr, 0.02, MX0, MX1, zc + 0.14, zt, '#E9E2D5');
        box(upr, MX0, 0, zc + 0.14, 0.12, up, zt - zc - 0.14, WHT);
        [4.55, 6.15].forEach(function (z) { box(upr, MX0 + 0.12, 0, z, w - 0.24, up - 0.05, 0.1, WHT); });
        box(upr, MX0 + w / 2 - 0.06, 0, zc + 0.14, 0.12, up, zt - zc - 0.14, WHT);
        box(upr, MX1 - 0.12, 0, zc + 0.14, 0.12, up, zt - zc - 0.14, WHT);
        box(part(), MX0 - 0.05, 0, zt, w + 0.1, up + 0.15, H - zt, ['#EDE7DC', WHT[1], WHT[2]]);
      } else {
        var bb = part();   // the back bar: wood paneling on the wall, a low cabinet, two shelves
        onA(bb, 0.02, MX0, MX1, 2.9, H - 0.5, '#3B2A1D');
        for (var pxx = MX0 + 0.35; pxx < MX1 - 0.3; pxx += 1.45) onA(bb, 0.025, pxx, Math.min(pxx + 1.15, MX1 - 0.3), 6.6, H - 0.85, 'none', { stroke: '#5A4029', 'stroke-width': 0.8 });
        box(bb, MX0, 0, 0, w, 1.4, 2.8, WAL); box(bb, MX0 - 0.05, 0, 2.8, w + 0.1, 1.5, 0.12, TOPK);
        var sh = part();
        [4.2, 5.5].forEach(function (z) { box(sh, MX0 + 0.3, 0, z, w - 0.6, 0.8, 0.12, WAL); });
        var bar = part();   // the bar: a paneled front, a dark top, a brass foot rail
        box(bar, MX0 + 0.1, 3.75, 0, w - 0.2, 0.95, 0.32, ['#2A1E14', '#21170F', '#1A120C']);
        box(bar, MX0, 3.6, 0.32, w, 1.2, 3.2, WAL);
        var np = 4, pw = w / np;
        for (var p = 0; p < np; p++) onA(bar, 4.81, MX0 + p * pw + 0.25, MX0 + (p + 1) * pw - 0.25, 0.8, 3.15, 'none', { stroke: '#8A6545', 'stroke-width': 0.8 });
        box(part(), MX0 - 0.15, 3.45, 3.52, w + 0.3, 1.55, 0.16, TOPK);
        var rail = part();
        for (var rx = MX0 + 0.4; rx < MX1; rx += 1.9) seg(rail, [rx, 4.82, 0.95], [rx, 5.18, 0.72], { stroke: '#A8843B', 'stroke-width': 0.9 });
        seg(rail, [MX0 + 0.2, 5.18, 0.72], [MX1 - 0.2, 5.18, 0.72], { stroke: GOLD, 'stroke-width': 2 });
      }
    }

    /* 5 · lights on */
    var Lt = G.light;
    d.glow(Lt, gf, 6.5, 6.5, 0.05, 56, 22);
    if (M && !com) [MX0 + w / 4, MX0 + 3 * w / 4].forEach(function (x) { d.glow(Lt, gf, x, 0.4, H - 0.9, 26, 16); var q = xy(x, 0.5, H - 0.62); el('ellipse', { cx: q[0], cy: q[1], rx: 2.2, ry: 1, fill: '#FFEBBB' }, Lt); });
    if (M && com) {
      [MX0 + 1, (MX0 + MX1) / 2, MX1 - 1].forEach(function (x) {
        seg(Lt, [x, 4.2, H], [x, 4.2, 5.9], { stroke: '#2A2826', 'stroke-width': 0.6 });
        box(Lt, x - 0.3, 3.9, 5.5, 0.6, 0.6, 0.45, ['#E9C77E', GOLD, '#B88A35']);
        d.glow(Lt, gf, x, 4.2, 4.2, 26, 18);
      });
      seg(Lt, [MX0 + 0.3, 0.6, 4.18], [MX1 - 0.3, 0.6, 4.18], { stroke: '#FFE2A1', 'stroke-width': 1, opacity: 0.8 });
      seg(Lt, [MX0 + 0.3, 0.6, 5.48], [MX1 - 0.3, 0.6, 5.48], { stroke: '#FFE2A1', 'stroke-width': 1, opacity: 0.8 });
    }
    if (S) d.glow(Lt, gf, 1.3, 1.5, TOP + 0.1, 30, 14);
    if (bld === 'multi') d.glow(Lt, gf, 0.3, (d0 + d1) / 2, 5.2, 14, 10);
  }

  K.page({
    service: 'doors-and-small-repairs',
    viewBox: '-95 -99 242 237',
    stages: [650, 1750, 2900, 4000, 5000],
    build: build,
    wordAt: function (n) { return n >= 5 ? 4 : n >= 4 ? 3 : n >= 3 ? 2 : n >= 2 ? 1 : 0; },
    replayFrom: function () { return 1; }
  });
})();
