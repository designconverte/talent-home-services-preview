/* Talent Home Services · deck builder page (uses svc-kit.js).
   The deck model, in the copy's deck order (copy §1.1): footings, posts set first (1) · framing: ledger, beam and joists
   at 16 in. on center (2) · decking: boards, fascia and stairs (3) · railing: posts, rails and the balusters one by one,
   each spot marked in pencil first, a finish carpenter's layout (4) · lights on (5).
   What the visitor picks: "A new deck" (built from the ground) · "Redo my deck" (the old boards, rails and stairs come
   off, the frame stays, new decking and rails go on) · "A repair" (the old deck stays; the stairs, one rail and a patch of
   boards are replaced). Illustration. */
(function () {
  'use strict';
  var K = window.TalentSvc;
  if (!K) return;
  var W = 15, D = 11, HW = 8.2, DZ = 3.2, OC = 4 / 3;
  var X0 = 1.0, X1 = 13.0, Y0 = 0.35, Y1 = 7.0, RH = 2.9;
  var ST = { x0: 8.6, x1: 11.4, n: 5, run: 0.9 }, RISE = DZ / 5;
  var PATCH = { x0: 9.4, x1: X1 + 0.15, y0: 3.9, y1: Y1 + 0.15 };
  var PINE = ['#E9D6B2', '#CDB68C', '#B79F74'], AGED = ['#C9B38A', '#AE976D', '#987F57'], CONC = ['#A9A6A0', '#8E8B85', '#7A7772'],
    GREYB = ['#8E9296', '#777B80', '#64686C'], FASC = ['#6A6E72', '#55595D', '#46494D'], OLDB = ['#8F7D63', '#77674F', '#655740'],
    BLACK = ['#2A2928', '#1B1A19', '#141312'], GOLD = '#D9AA4F';

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, xy = d.xy;
    var gf = d.glowDef(svg), mode = st.plan || 'new', isNew = mode === 'new', isRepair = mode === 'repair';
    var G = d.layers(svg, ['shell', 'foot', 'keep', 'joist', 'deck', 'keepold', 'rail', 'stairs', 'srail', 'light', 'old']);
    G.old.setAttribute('class', 'b-old');
    var fi = 0, ji = 0, bi = 0, ti = 0, si = 0;

    /* the yard and the back of the house: lap siding, a sliding door at deck height, a window */
    var s = G.shell;
    poly(s, [[0, D, -0.4], [W, D, -0.4], [W, D, 0], [0, D, 0]], '#1A2216'); poly(s, [[W, 0, -0.4], [W, D, -0.4], [W, D, 0], [W, 0, 0]], '#141A11');
    poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#27331F');
    for (var gy = 1; gy < D; gy += 1.3) seg(s, [0, gy, 0.01], [W, gy, 0.01], { stroke: '#2E3B25', 'stroke-width': 0.5 });
    onA(s, 0, 0, W, 0, 1.0, '#7E7B76');
    onA(s, 0, 0, W, 1.0, HW, '#C9CDCF'); for (var lz = 1.35; lz < HW; lz += 0.35) seg(s, [0, 0.005, lz], [W, 0.005, lz], { stroke: '#AEB3B6', 'stroke-width': 0.4 });
    poly(s, [[W, -0.5, 0], [W, 0, 0], [W, 0, HW], [W, -0.5, HW]], '#9FA4A7'); poly(s, [[-0.5, -0.5, HW], [W, -0.5, HW], [W, 0, HW], [0, 0, HW]], '#5C6064');
    onA(s, 0.01, 4.9, 8.1, DZ, DZ + 3.5, '#FFFDF8'); onA(s, 0.02, 5.05, 7.95, DZ + 0.05, DZ + 3.35, '#1F2629'); seg(s, [6.5, 0.03, DZ + 0.05], [6.5, 0.03, DZ + 3.35], { stroke: '#FFFDF8', 'stroke-width': 1.2 });
    onA(s, 0.01, 9.9, 12.1, DZ + 1.2, DZ + 3.2, '#FFFDF8'); onA(s, 0.02, 10.05, 11.95, DZ + 1.35, DZ + 3.05, '#1F2629'); seg(s, [11, 0.03, DZ + 1.35], [11, 0.03, DZ + 3.05], { stroke: '#FFFDF8', 'stroke-width': 1 });

    /* 1 · footings and posts (a new deck), or the frame that stays (redo, repair) */
    var POSTS = [1.5, 5.3, 9.1, 12.5], BEAMY = 6.3;
    var fg = isNew ? G.foot : G.keep;
    POSTS.forEach(function (px) {
      var g = el('g', isNew ? { class: 'd-s1', style: '--i:' + (fi++) } : {}, fg);
      box(g, px - 0.45, BEAMY - 0.2, 0, 0.9, 0.9, 0.18, CONC);
      box(g, px - 0.22, BEAMY + 0.03, 0.18, 0.45, 0.45, DZ - 0.95 - 0.18, isNew ? PINE : AGED);
    });
    /* 2 · the framing: the ledger on the house, the beam on the posts, joists at 16 in. on center, the rim */
    var jg = isNew ? G.joist : G.keep, F = isNew ? PINE : AGED;
    function piece(fn) { var g = el('g', isNew ? { class: 'd-s2', style: '--i:' + (ji++) } : {}, jg); fn(g); return g; }
    piece(function (g) { box(g, X0, Y0, DZ - 0.95, X1 - X0, 0.22, 0.7, F); for (var bx = X0 + 0.8; bx < X1; bx += 1.6) { var q = xy(bx, Y0 + 0.23, DZ - 0.6); el('circle', { cx: q[0], cy: q[1], r: 0.9, fill: '#57534C' }, g); } });
    piece(function (g) { box(g, X0, BEAMY, DZ - 1.65, X1 - X0, 0.5, 0.7, F); });
    for (var jx = X0; jx <= X1 - 0.1; jx += OC) (function (x) { piece(function (g) { box(g, x, Y0 + 0.22, DZ - 0.95, 0.16, Y1 - Y0 - 0.22, 0.7, F); }); })(jx);
    piece(function (g) { box(g, X1 - 0.16, Y0 + 0.22, DZ - 0.95, 0.16, Y1 - Y0 - 0.22, 0.7, F); });
    piece(function (g) { box(g, X0, Y1 - 0.16, DZ - 0.95, X1 - X0, 0.16, 0.7, F); });
    if (isNew) { var pen = el('g', { class: 'd-s2' }, G.joist); for (var px2 = X0 + OC; px2 < X1; px2 += OC) seg(pen, [px2, Y1 + 0.01, DZ - 0.4], [px2, Y1 + 0.01, DZ - 0.15], { stroke: '#57534C', 'stroke-width': 0.6 }); }

    /* 3 · decking (boards run along the house, a picture-frame border), fascia, the stairs */
    var dk = G.deck;
    function boards(g, x0, x1, y0, y1, c, line) {
      poly(g, [[x0, y0, DZ], [x1, y0, DZ], [x1, y1, DZ], [x0, y1, DZ]], c);
      for (var by = y0 + 0.5; by < y1 - 0.25; by += 0.5) seg(g, [x0 + 0.25, by, DZ], [x1 - 0.25, by, DZ], { stroke: line, 'stroke-width': 0.4 });
    }
    var nb = el('g', { class: 'bm-fl' }, dk);
    boards(nb, X0 - 0.1, X1 + 0.15, Y0, Y1 + 0.15, '#9A9EA2', '#7E8286');
    poly(nb, [[X0 - 0.1, Y1 - 0.2, DZ + 0.005], [X1 + 0.15, Y1 - 0.2, DZ + 0.005], [X1 + 0.15, Y1 + 0.15, DZ + 0.005], [X0 - 0.1, Y1 + 0.15, DZ + 0.005]], '#7B7F84');
    poly(nb, [[X1 - 0.2, Y0, DZ + 0.005], [X1 + 0.15, Y0, DZ + 0.005], [X1 + 0.15, Y1 + 0.15, DZ + 0.005], [X1 - 0.2, Y1 + 0.15, DZ + 0.005]], '#7B7F84');
    onA(nb, Y1 + 0.15, X0 - 0.1, X1 + 0.15, DZ - 0.95, DZ, FASC[1]); poly(nb, [[X1 + 0.15, Y0, DZ - 0.95], [X1 + 0.15, Y1 + 0.15, DZ - 0.95], [X1 + 0.15, Y1 + 0.15, DZ], [X1 + 0.15, Y0, DZ]], FASC[2]);
    if (isRepair) {
      // the old decking stays, except a patch of boards by the stairs
      var ko = G.keepold;
      boards(ko, X0 - 0.1, X1 + 0.15, Y0, PATCH.y0, OLDB[0], '#6F604A'); boards(ko, X0 - 0.1, PATCH.x0, PATCH.y0, Y1 + 0.15, OLDB[0], '#6F604A');
      onA(ko, Y1 + 0.16, X0 - 0.1, PATCH.x0, DZ - 0.95, DZ, OLDB[1]);
    }
    for (var k = 0; k < ST.n; k++) { var g2 = el('g', { class: 'k-it', style: '--i:' + (si++) }, G.stairs); box(g2, ST.x0, Y1 + 0.15 + k * ST.run, 0, ST.x1 - ST.x0, ST.run, DZ - (k + 1) * RISE, ['#9A9EA2', FASC[1], FASC[2]]); seg(g2, [ST.x0 + 0.1, Y1 + 0.15 + k * ST.run + 0.45, DZ - (k + 1) * RISE], [ST.x1 - 0.1, Y1 + 0.15 + k * ST.run + 0.45, DZ - (k + 1) * RISE], { stroke: '#7E8286', 'stroke-width': 0.4 }); }
    box(el('g', { class: 'k-it', style: '--i:' + (si++) }, G.stairs), ST.x0 - 0.5, Y1 + 0.15 + ST.n * ST.run, 0, ST.x1 - ST.x0 + 1.0, 1.2, 0.12, CONC);

    /* 4 · the railing: posts, top and bottom rails; every baluster spot marked in pencil, then the balusters, one by one */
    function rail(g, a, b, z0a, z0b, posts, oldStyle) {
      var len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / 0.4)), pc = oldStyle ? OLDB : BLACK, lc = oldStyle ? '#5E513D' : '#141312';
      posts.forEach(function (t) { var p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z0 = z0a + (z0b - z0a) * t; var pg = el('g', oldStyle ? {} : { class: 'd-s4' }, g); box(pg, p[0] - 0.17, p[1] - 0.17, z0, 0.34, 0.34, RH + 0.25, pc); box(pg, p[0] - 0.22, p[1] - 0.22, z0 + RH + 0.25, 0.44, 0.44, 0.1, pc); });
      var rl = el('g', oldStyle ? {} : { class: 'd-s4' }, g);
      seg(rl, [a[0], a[1], z0a + RH], [b[0], b[1], z0b + RH], { stroke: lc, 'stroke-width': oldStyle ? 2.6 : 2.2 });
      seg(rl, [a[0], a[1], z0a + 0.35], [b[0], b[1], z0b + 0.35], { stroke: lc, 'stroke-width': 1.3 });
      for (var i = 1; i < n; i++) {
        var t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], z0 = z0a + (z0b - z0a) * t;
        if (!oldStyle) seg(el('g', { class: 'd-tick', style: '--i:' + (ti++) }, g), [p[0], p[1], z0 + 0.35], [p[0], p[1], z0 + 0.62], { stroke: GOLD, 'stroke-width': 0.9 });
        seg(el('g', oldStyle ? {} : { class: 'd-bal', style: '--i:' + (bi++) }, g), [p[0], p[1], z0 + 0.35], [p[0], p[1], z0 + RH], { stroke: lc, 'stroke-width': oldStyle ? 1.4 : 0.75 });
      }
    }
    var R = G.rail;
    var front = isRepair ? G.keepold : R;
    rail(front, [X0, Y0 + 0.2], [X0, Y1], DZ, DZ, [0, 0.5, 1], isRepair);
    rail(R, [X1, Y0 + 0.2], [X1, Y1], DZ, DZ, [0, 0.5, 1], false);
    rail(front, [X0, Y1], [ST.x0, Y1], DZ, DZ, [0, 0.5, 1], isRepair);
    rail(front, [ST.x1, Y1], [X1, Y1], DZ, DZ, [0, 1], isRepair);
    var by0 = Y1 + 0.15, by1 = Y1 + 0.15 + ST.n * ST.run;
    rail(G.srail, [ST.x0, by0], [ST.x0, by1], DZ, 0.1, [0, 1], false);
    rail(G.srail, [ST.x1, by0], [ST.x1, by1], DZ, 0.1, [0, 1], false);

    /* lights on: post caps, the stair risers, the door and the window */
    var L = G.light;
    [[X0, Y0 + 0.2], [X0, (Y0 + Y1) / 2], [X1, Y0 + 0.2], [X1, (Y0 + Y1) / 2], [X1, Y1], [X0, Y1], [(X0 + ST.x0) / 2, Y1], [ST.x0, Y1], [ST.x1, Y1], [ST.x0, by1], [ST.x1, by1]].forEach(function (p) {
      var z = p[1] > Y1 + 0.5 ? 0.1 : DZ; var q = xy(p[0], p[1], z + RH + 0.42); el('circle', { cx: q[0], cy: q[1], r: 1.4, fill: '#FFEBBB' }, L); d.glow(L, gf, p[0], p[1], z + RH + 0.3, 9);
    });
    for (var r2 = 0; r2 < ST.n; r2++) { var q2 = xy((ST.x0 + ST.x1) / 2, Y1 + 0.16 + r2 * ST.run, DZ - (r2 + 1) * RISE + RISE * 0.5); d.glow(L, gf, (ST.x0 + ST.x1) / 2, Y1 + 0.2 + r2 * ST.run, DZ - (r2 + 1) * RISE + 0.3, 14, 5); }
    onA(L, 0.03, 5.05, 7.95, DZ + 0.05, DZ + 3.35, 'rgba(255,214,132,.30)'); onA(L, 0.03, 10.05, 11.95, DZ + 1.35, DZ + 3.05, 'rgba(255,214,132,.26)');
    d.glow(L, gf, 6.5, 1.2, DZ + 0.05, 46, 20);

    /* 0 · the old deck (redo, repair): weathered boards, wood rails, the old stairs; it comes off when the work starts */
    if (!isNew) {
      var o = G.old;
      if (!isRepair) {
        boards(o, X0 - 0.1, X1 + 0.15, Y0, Y1 + 0.15, OLDB[0], '#6F604A');
        onA(o, Y1 + 0.16, X0 - 0.1, X1 + 0.15, DZ - 0.95, DZ, OLDB[1]); poly(o, [[X1 + 0.16, Y0, DZ - 0.95], [X1 + 0.16, Y1 + 0.15, DZ - 0.95], [X1 + 0.16, Y1 + 0.15, DZ], [X1 + 0.16, Y0, DZ]], OLDB[2]);
        rail(o, [X0, Y0 + 0.2], [X0, Y1], DZ, DZ, [0, 0.5, 1], true); rail(o, [X0, Y1], [ST.x0, Y1], DZ, DZ, [0, 0.5, 1], true); rail(o, [ST.x1, Y1], [X1, Y1], DZ, DZ, [0, 1], true);
      } else {
        boards(o, PATCH.x0, PATCH.x1, PATCH.y0, PATCH.y1, OLDB[0], '#6F604A');
        onA(o, Y1 + 0.16, PATCH.x0, X1 + 0.15, DZ - 0.95, DZ, OLDB[1]);
      }
      rail(o, [X1, Y0 + 0.2], [X1, Y1], DZ, DZ, [0, 0.5, 1], true);
      for (var k2 = 0; k2 < ST.n; k2++) box(o, ST.x0, Y1 + 0.15 + k2 * ST.run, 0, ST.x1 - ST.x0, ST.run, DZ - (k2 + 1) * RISE, OLDB);
      rail(o, [ST.x0, by0], [ST.x0, by1], DZ, 0.1, [0, 1], true); rail(o, [ST.x1, by0], [ST.x1, by1], DZ, 0.1, [0, 1], true);
    }
  }

  K.page({
    service: 'deck-building-and-repair',
    viewBox: '-100 -88 232 222',
    stages: [700, 1700, 2700, 3700, 4700],
    build: build,
    wordAt: function (n) { return n >= 4 ? 3 : n >= 2 ? 1 : 0; },
    replayFrom: function () { return 0; }
  });
})();
