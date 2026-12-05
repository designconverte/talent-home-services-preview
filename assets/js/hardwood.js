/* Talent Home Services · hardwood floors page (uses svc-kit.js).
   The H1 is the choice: "installed, repaired and refinished." The word the visitor picks turns gold, and the model tells
   that job in an empty room (window on one wall, a door on the other):
   Install: the plywood subfloor (0) · underlayment in strips (1) · the boards, row by row, joints staggered (2) · sanded
   (3) · stain and finish, the shoe molding (4) · lights on, the sheen (5).
   Repair: the old floor with a stain and cupped boards (0) · the bad boards cut out to the subfloor (1) · new boards woven
   in (2) · the whole floor sanded (3) · stain and finish, the patch gone (4) · lights on (5).
   Refinish (also with no answer): the old floor, worn on the path from the door (0) · the drum sander, pass by pass, to
   bare wood (1, 2) · the edges (3) · stain and finish (4) · lights on (5). Illustration. */
(function () {
  'use strict';
  var K = window.TalentSvc;
  if (!K) return;
  var $$ = K.$$;
  var W = 14, D = 10, H = 4.4, BW = 0.5, ROWS = Math.round(D / BW), EDGE = 0.4;
  var WIN = [7.6, 11.0, 1.3, 3.6], DOOR = [6.4, 8.6, 3.6];
  var WALLA = '#E6DFD2', WALLB = '#D2C9B9', RAW = '#E6CFA6', RAWL = '#CDB487', OLD = '#B9773B', OLDL = '#9A5F2C',
    SUB = '#C9AC7E', SUBL = '#A98D60', GOLD = '#D9AA4F';
  var FIN = { 'new': ['#8E5A2E', '#774A25'], repair: ['#A8662F', '#8C5427'], refinish: ['#A0582A', '#854822'] };

  /* the joints of each row (staggered, the same every time) */
  var JOINTS = [];
  for (var r = 0; r < ROWS; r++) {
    var xs = [0], x = 0.6 + ((r * 37) % 11) * 0.28;
    while (x < W - 0.6) { xs.push(+x.toFixed(2)); x += 2.2 + ((r * 13 + xs.length * 7) % 9) * 0.25; }
    xs.push(W); JOINTS.push(xs);
  }
  var PATCH = { r0: 6, r1: 11, x0: 5.4, x1: 9.3 };

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, onB = d.onB, xy = d.xy;
    var gf = d.glowDef(svg), plan = st.plan || 'refinish', isNew = plan === 'new', isRep = plan === 'repair', isRef = plan === 'refinish';
    var G = d.layers(svg, ['shell', 'old', 'paper', 'boards', 'patch', 'raw', 'fin', 'trim', 'tool', 'light']);
    function rect(g, x0, x1, y0, y1, z, fill, o) { return poly(g, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill, o); }
    function seams(g, r0, r1, z, c, xa, xb) {   // row lines and joints for rows r0..r1-1, clipped to [xa, xb]
      xa = xa || 0; xb = xb || W;
      for (var r = r0; r < r1; r++) {
        if (r > 0) seg(g, [xa, r * BW, z], [xb, r * BW, z], { stroke: c, 'stroke-width': 0.4 });
        JOINTS[r].forEach(function (j) { if (j > xa + 0.05 && j < xb - 0.05) seg(g, [j, r * BW, z], [j, (r + 1) * BW, z], { stroke: c, 'stroke-width': 0.4 }); });
      }
    }

    /* the room: plywood subfloor, wall A with the window, wall B with the door, baseboards */
    var s = G.shell;
    poly(s, [[0, D, -0.4], [W, D, -0.4], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.4], [W, D, -0.4], [W, D, 0], [W, 0, 0]], '#121110');
    rect(s, 0, W, 0, D, 0, SUB);
    for (var sy = 4; sy < D; sy += 4) seg(s, [0, sy, 0.005], [W, sy, 0.005], { stroke: SUBL, 'stroke-width': 0.6 });
    for (var sx = 2, k2 = 0; sx < W; sx += 4, k2++) for (var sy2 = 0; sy2 < D; sy2 += 4) seg(s, [sx + (Math.floor(sy2 / 4) % 2) * 2, sy2, 0.005], [sx + (Math.floor(sy2 / 4) % 2) * 2, Math.min(D, sy2 + 4), 0.005], { stroke: SUBL, 'stroke-width': 0.6 });
    onB(s, 0, 0, D, 0, H, WALLB); poly(s, [[-0.5, D, 0], [0, D, 0], [0, D, H], [-0.5, D, H]], '#8E877B'); poly(s, [[-0.5, 0, H], [0, 0, H], [0, D, H], [-0.5, D, H]], '#A39B8E');
    onA(s, 0, 0, W, 0, H, WALLA); poly(s, [[W, -0.5, 0], [W, 0, 0], [W, 0, H], [W, -0.5, H]], '#9C9587'); poly(s, [[-0.5, -0.5, H], [W, -0.5, H], [W, 0, H], [0, 0, H]], '#B5AD9F');
    onA(s, 0.01, WIN[0], WIN[1], WIN[2], WIN[3], '#24313A'); seg(s, [(WIN[0] + WIN[1]) / 2, 0.02, WIN[2]], [(WIN[0] + WIN[1]) / 2, 0.02, WIN[3]], { stroke: '#F4F0E8', 'stroke-width': 1 });
    el('path', { d: 'M' + d.pt(WIN[0] - 0.1, 0.03, WIN[2] - 0.1) + 'L' + d.pt(WIN[0] - 0.1, 0.03, WIN[3] + 0.1) + 'L' + d.pt(WIN[1] + 0.1, 0.03, WIN[3] + 0.1) + 'L' + d.pt(WIN[1] + 0.1, 0.03, WIN[2] - 0.1) + 'Z', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2 }, s);
    onB(s, 0.01, DOOR[0], DOOR[1], 0, DOOR[2], '#2A2927');
    el('path', { d: 'M' + d.pt(0.03, DOOR[0] - 0.1, 0) + 'L' + d.pt(0.03, DOOR[0] - 0.1, DOOR[2] + 0.1) + 'L' + d.pt(0.03, DOOR[1] + 0.1, DOOR[2] + 0.1) + 'L' + d.pt(0.03, DOOR[1] + 0.1, 0), fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2 }, s);
    onA(s, 0.02, 0, W, 0, 0.36, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 });
    onB(s, 0.02, 0, DOOR[0] - 0.1, 0, 0.36, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 }); onB(s, 0.02, DOOR[1] + 0.1, D, 0, 0.36, '#FFFFFF', { stroke: '#D8D0C2', 'stroke-width': 0.5 });

    /* 0 · the old floor (repair, refinish) */
    if (!isNew) {
      var o = G.old;
      rect(o, 0, W, 0, D, 0.015, OLD); seams(o, 0, ROWS, 0.016, OLDL);
      if (isRef) {   // worn where people walk: from the door toward the window
        poly(o, [[0, 6.5, 0.017], [0, 8.5, 0.017], [4.5, 7.6, 0.017], [8.6, 5.4, 0.017], [10.6, 2.6, 0.017], [9.0, 2.0, 0.017], [7.2, 4.3, 0.017], [3.8, 6.3, 0.017]], 'rgba(222, 204, 176, .5)');
        [[2, 7, 4.5, 6.9], [6, 5.4, 8.2, 4.7], [8.8, 3.6, 9.9, 2.9], [3.2, 7.6, 5, 7.2]].forEach(function (q) { seg(o, [q[0], q[1], 0.018], [q[2], q[3], 0.018], { stroke: 'rgba(236, 224, 205, .7)', 'stroke-width': 0.5 }); });
      } else {   // a dark stain where water sat, the boards cupped
        poly(o, [[5.9, 3.4, 0.017], [8.1, 3.1, 0.017], [9.0, 4.4, 0.017], [8.4, 5.7, 0.017], [6.4, 5.9, 0.017], [5.6, 4.7, 0.017]], 'rgba(62, 34, 14, .55)');
        for (var cr = PATCH.r0 + 1; cr < PATCH.r1; cr++) seg(o, [PATCH.x0 + 0.3, cr * BW + 0.08, 0.018], [PATCH.x1 - 0.3, cr * BW + 0.08, 0.018], { stroke: 'rgba(230, 190, 140, .45)', 'stroke-width': 0.5 });
      }
    }

    /* install · 1 underlayment in strips, 2 the boards row by row */
    if (isNew) {
      for (var pk = 0; pk < 4; pk++) { var pg = el('g', { class: 'fl-s1', style: '--i:' + pk }, G.paper); rect(pg, 0, W, pk * 2.5, pk * 2.5 + 2.6, 0.01, '#3A3733'); seg(pg, [0, pk * 2.5 + 2.5, 0.011], [W, pk * 2.5 + 2.5, 0.011], { stroke: '#55514B', 'stroke-width': 0.5 }); }
      var tones = ['#E2C79B', '#D9BC8D', '#E8D2AA', '#DCC093'];
      for (var rr = 0; rr < ROWS; rr++) {
        var rg = el('g', { class: 'fl-s2', style: '--i:' + rr }, G.boards), js = JOINTS[rr];
        for (var b = 0; b < js.length - 1; b++) rect(rg, js[b], js[b + 1], rr * BW, (rr + 1) * BW, 0.02, tones[(rr * 3 + b) % 4], { stroke: RAWL, 'stroke-width': 0.4 });
      }
    }
    /* repair · 1 the bad boards cut out, 2 new boards woven in */
    if (isRep) {
      var hole = el('g', { class: 'fl-s1' }, G.patch), nb = el('g', {}, G.patch);
      for (var pr = PATCH.r0; pr < PATCH.r1; pr++) {
        var j = JOINTS[pr], a = 0, z = W;
        for (var q = 0; q < j.length; q++) { if (j[q] <= PATCH.x0) a = j[q]; if (j[q] >= PATCH.x1) { z = j[q]; break; } }
        rect(hole, a, z, pr * BW, (pr + 1) * BW, 0.02, '#7E6747', { stroke: '#5E4C33', 'stroke-width': 0.5 });
        el('g', { class: 'fl-s2', style: '--i:' + (pr - PATCH.r0) }, nb);
        rect(nb.lastChild, a, z, pr * BW, (pr + 1) * BW, 0.021, pr % 2 ? '#E2C79B' : '#D9BC8D', { stroke: RAWL, 'stroke-width': 0.4 });
      }
    }

    /* sanding: the drum sander's passes to bare wood (refinish: half at 1, the rest at 2; the others at 3), the edges */
    var NS = Math.ceil(D / 1.0);
    for (var k = 0; k < NS; k++) {
      var cls = 'fl-raw ' + (isRef ? (k < NS / 2 ? 'fl-a' : 'fl-b') : 'fl-c');
      var sg = el('g', { class: cls, style: '--i:' + (isRef ? k % Math.ceil(NS / 2) : k) }, G.raw);
      rect(sg, EDGE, W, k * 1.0, Math.min(D, (k + 1) * 1.0), 0.03, RAW); seams(sg, k * 2, Math.min(ROWS, k * 2 + 2), 0.031, RAWL, EDGE, W);
    }
    var eg = el('g', { class: 'fl-edge' }, G.raw); rect(eg, 0, EDGE, 0, D, 0.03, RAW); seams(eg, 0, ROWS, 0.031, RAWL, 0, EDGE);

    /* 4 · stain and finish, pass by pass; the shoe molding */
    var fc = FIN[plan];
    for (var f = 0; f < NS; f++) { var fg = el('g', { class: 'fl-fin', style: '--i:' + f }, G.fin); rect(fg, 0, W, f * 1.0, Math.min(D, (f + 1) * 1.0), 0.04, fc[0]); seams(fg, f * 2, Math.min(ROWS, f * 2 + 2), 0.041, fc[1]); }
    var sh = el('g', { class: 'fl-t' }, G.trim);
    box(sh, 0.02, 0.02, 0, W - 0.02, 0.13, 0.15, ['#FFFFFF', '#EFE9DE', '#DCD4C6']);
    box(sh, 0.02, 0.15, 0, 0.13, DOOR[0] - 0.25, 0.15, ['#FFFFFF', '#EFE9DE', '#DCD4C6']); box(sh, 0.02, DOOR[1] + 0.1, 0, 0.13, D - DOOR[1] - 0.1, 0.15, ['#FFFFFF', '#EFE9DE', '#DCD4C6']);

    /* the drum sander (during the sanding), moving with the grain */
    var tl = el('g', { class: 'fl-sand' + (isRef ? ' fl-sand--early' : '') }, G.tool);
    var tg = el('g', { class: 'fl-sand__go' }, tl);
    var SX = 10.2, SY = isRef ? 4.6 : 6.6;
    box(tg, SX, SY, 0.04, 1.3, 1.0, 0.75, ['#5E7A66', '#3E5A4C', '#2F463B']);
    box(tg, SX + 1.3, SY + 0.35, 0.5, 0.9, 0.3, 0.12, ['#2A2928', '#1F1E1C', '#1A1918']);
    box(tg, SX + 0.2, SY + 0.15, 0.79, 0.9, 0.7, 1.1, ['#F4F0E8', '#E2DCD0', '#CFC7B8']);
    seg(tg, [SX + 1.2, SY + 0.5, 0.8], [SX + 2.6, SY + 0.5, 2.4], { stroke: '#2A2928', 'stroke-width': 1.4 });
    seg(tg, [SX + 2.6, SY + 0.1, 2.4], [SX + 2.6, SY + 0.9, 2.4], { stroke: '#2A2928', 'stroke-width': 1.6 });
    seg(tg, [SX + 2.6, SY + 0.5, 2.4], [SX + 3.6, SY + 2.4, 0.04], { stroke: GOLD, 'stroke-width': 0.8, fill: 'none' });

    /* 5 · lights on: the window, the sheen on the finish */
    var L = G.light;
    onA(L, 0.03, WIN[0], WIN[1], WIN[2], WIN[3], 'rgba(255, 214, 132, .32)');
    poly(L, [[WIN[0], 0.5, 0.05], [WIN[1], 0.5, 0.05], [WIN[1] + 1.4, 4.6, 0.05], [WIN[0] + 1.4, 4.6, 0.05]], 'rgba(255, 238, 205, .2)');
    poly(L, [[WIN[0] + 0.6, 0.5, 0.05], [WIN[1] - 0.6, 0.5, 0.05], [WIN[1] + 0.3, 2.8, 0.05], [WIN[0] + 1.2, 2.8, 0.05]], 'rgba(255, 246, 228, .22)');
    d.glow(L, gf, 6.5, 5.5, 0.05, 60, 26);
  }

  var verbs = $$('[data-verb]');
  K.page({
    service: 'doors-and-small-repairs',
    viewBox: '-90 -50 216 170',
    stages: [650, 1700, 2700, 3800, 4800],
    build: build,
    wordAt: function (n) { return n >= 4 ? 3 : n >= 1 ? 1 : 0; },
    replayFrom: function () { return 0; },
    onState: function (m) { verbs.forEach(function (v) { v.classList.toggle('is-pick', v.getAttribute('data-verb') === (m.plan || 'refinish')); }); }
  });
})();
