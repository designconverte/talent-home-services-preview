/* Talent Home Services · bathroom remodeling page (uses svc-kit.js).
   The bathroom model, "down to the studs and back": the old bathroom (0) comes out down to the framing and the rough-in
   (1), backer board in the wet area, drywall elsewhere and the floor membrane (2), tile and fixtures (3), the glass or
   the curtain and the gold trim (4), lights on (5). What the visitor picks changes what comes back:
   Walk-in shower (glass, tile to the ceiling) instead of a tub · Tile (wainscot and a mosaic floor) instead of paint ·
   Vanity (cabinet, top, mirror and light bar) instead of a pedestal sink. Illustration. */
(function () {
  'use strict';
  var K = window.TalentSvc;
  if (!K) return;
  var W = 12, D = 9, H = 7, T = 0.6, OC = 4 / 3;
  var WET = { x0: 0.45, x1: 5.4, y1: 2.85 }, PART = { x0: 5.5, x1: 5.85, y1: 2.95 }, WIN = [7.6, 9.8, 4.6, 6.2];
  var VAN = { y0: 4.0, y1: 7.4, d: 1.95 };
  var PH = 2.4;   // the wet-wall partition, cut low like a cutaway so the tub or the shower behind it reads
  var WHT = ['#FFFFFF', '#E9E3D7', '#D7CFC0'], STONE = ['#FBF7EE', '#DDD5C6', '#C9C0AE'], GREEN = ['#3E5A4C', '#2B4237', '#22362C'],
    OLDW = ['#EADBC4', '#D6C4A8', '#C3AE8E'], OAK = ['#C79A5E', '#A67C43', '#8E6835'], GOLD = '#D9AA4F', BLACK = '#161514';

  function build(svg, st, d) {
    var el = d.el, poly = d.poly, seg = d.seg, box = d.box, onA = d.onA, onB = d.onB, xy = d.xy, studsAlong = d.studsAlong;
    var gf = d.glowDef(svg), shower = !!st.shower, tile = !!st.tile, vanity = !!st.vanity;
    var G = d.layers(svg, ['shell', 'frame', 'rough', 'sheet', 'floor', 'wet', 'part', 'cab', 'trim', 'light', 'old']);
    G.rough.setAttribute('class', 'b-rough'); G.old.setAttribute('class', 'b-old');
    var li = 0, si = 0, ci = 0;
    function stud(a, b) { return seg(G.frame, a, b, { class: 'bm-ln', pathLength: 1, style: '--i:' + (li++) }); }
    function item(g) { return el('g', { class: 'k-it', style: '--i:' + (ci++) }, g); }
    function subwayA(g, y, x0, x1, z0, z1, c) { var r = 0; for (var z = z0 + 0.3; z < z1 - 0.01; z += 0.3, r++) { seg(g, [x0, y, z], [x1, y, z], { stroke: c, 'stroke-width': 0.35 }); } for (z = z0, r = 0; z < z1 - 0.05; z += 0.3, r++) for (var x = x0 + (r % 2 ? 0.3 : 0.6); x < x1 - 0.05; x += 0.6) seg(g, [x, y, z], [x, y, Math.min(z1, z + 0.3)], { stroke: c, 'stroke-width': 0.3 }); }
    function subwayB(g, x, y0, y1, z0, z1, c) { var r = 0; for (var z = z0 + 0.3; z < z1 - 0.01; z += 0.3) seg(g, [x, y0, z], [x, y1, z], { stroke: c, 'stroke-width': 0.35 }); for (z = z0, r = 0; z < z1 - 0.05; z += 0.3, r++) for (var y = y0 + (r % 2 ? 0.3 : 0.6); y < y1 - 0.05; y += 0.6) seg(g, [x, y, z], [x, y, Math.min(z1, z + 0.3)], { stroke: c, 'stroke-width': 0.3 }); }

    /* shell: subfloor and the outside walls opened to the sheathing */
    var s = G.shell;
    poly(s, [[0, D, -0.5], [W, D, -0.5], [W, D, 0], [0, D, 0]], '#1B1A18'); poly(s, [[W, 0, -0.5], [W, D, -0.5], [W, D, 0], [W, 0, 0]], '#121110');
    poly(s, [[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], '#2D2B28');
    for (var py = 1.2; py < D; py += 1.2) seg(s, [0, py, 0.01], [W, py, 0.01], { stroke: '#34322E', 'stroke-width': 0.5 });
    onB(s, 0, 0, D, 0, H, '#3A3833'); poly(s, [[-T, D, 0], [0, D, 0], [0, D, H], [-T, D, H]], '#2A2927'); poly(s, [[-T, 0, H], [0, 0, H], [0, D, H], [-T, D, H]], '#4A4844');
    onA(s, 0, 0, W, 0, H, '#423F3A'); poly(s, [[W, -T, 0], [W, 0, 0], [W, 0, H], [W, -T, H]], '#2A2927'); poly(s, [[-T, -T, H], [W, -T, H], [W, 0, H], [0, 0, H]], '#4F4D48');
    onA(s, 0.01, WIN[0], WIN[1], WIN[2], WIN[3], '#151617');

    /* 1 · down to the studs: walls A and B, the window, the wet-wall partition */
    var sa = studsAlong(W, 0.42, OC), sb = studsAlong(D, 0.42, OC);
    stud([0.35, 0.35, 0.12], [W, 0.35, 0.12]); stud([0.35, 0.35, H - 0.12], [W, 0.35, H - 0.12]);
    sa.forEach(function (v) { var inW = v > WIN[0] && v < WIN[1]; stud([v, 0.35, 0.12], [v, 0.35, inW ? WIN[2] : H - 0.12]); if (inW) stud([v, 0.35, WIN[3]], [v, 0.35, H - 0.12]); });
    [WIN[0], WIN[1]].forEach(function (v) { stud([v, 0.35, 0.12], [v, 0.35, H - 0.12]); });
    stud([WIN[0], 0.35, WIN[2]], [WIN[1], 0.35, WIN[2]]); stud([WIN[0], 0.35, WIN[3]], [WIN[1], 0.35, WIN[3]]);
    stud([0.35, 0.35, 0.12], [0.35, D, 0.12]); stud([0.35, 0.35, H - 0.12], [0.35, D, H - 0.12]);
    sb.forEach(function (v) { stud([0.35, v, 0.12], [0.35, v, H - 0.12]); });
    var pm = (PART.x0 + PART.x1) / 2;
    stud([pm, 0.4, 0.12], [pm, PART.y1, 0.12]); stud([pm, 0.4, PH], [pm, PART.y1, PH]);
    studsAlong(PART.y1, 0.45, OC).forEach(function (v) { stud([pm, v, 0.12], [pm, v, PH]); });
    // blocking for the grab bar / glass and the vanity, between the studs
    stud([0.35, 3.2, 3.0], [0.35, 4.0, 3.0]);

    /* the rough-in: supply lines and the valve on the wet wall, the drains, the toilet flange, the vanity stubs, the
       wire to the light (a sequence of the work, not who does it) */
    var r = G.rough, CU = '#C9844F';
    seg(r, [0.5, 1.6, 0.2], [0.5, 1.6, 5.9], { stroke: CU, 'stroke-width': 1.3 }); seg(r, [0.5, 1.3, 0.2], [0.5, 1.3, 3.6], { stroke: CU, 'stroke-width': 1.3 });
    box(r, 0.5, 1.2, 3.4, 0.25, 0.6, 0.55, ['#5A5753', '#3E3C39', '#34322F']);
    seg(r, [0.5, 1.6, 1.9], [0.9, 1.6, 1.9], { stroke: CU, 'stroke-width': 1.3 });
    var dq = xy(shower ? 2.9 : 1.0, 1.7, 0.02); el('ellipse', { cx: dq[0], cy: dq[1], rx: 3, ry: 1.7, fill: '#141414', stroke: '#8E9193', 'stroke-width': 1 }, r);
    var tq = xy(7.3, 1.9, 0.02); el('ellipse', { cx: tq[0], cy: tq[1], rx: 3.4, ry: 1.9, fill: '#141414', stroke: '#8E9193', 'stroke-width': 1.2 }, r);
    seg(r, [0.5, 5.5, 0.2], [0.5, 5.5, 1.8], { stroke: CU, 'stroke-width': 1.1 }); seg(r, [0.5, 5.9, 0.2], [0.5, 5.9, 1.8], { stroke: CU, 'stroke-width': 1.1 });
    seg(r, [0.5, 5.7, 0.2], [0.5, 5.7, 1.4], { stroke: '#D9D9D6', 'stroke-width': 1.8 });
    seg(r, [0.5, 5.2, H - 0.1], [0.5, 5.7, 6.4], { stroke: GOLD, 'stroke-width': 1.2, fill: 'none' }); box(r, 0.5, 5.5, 6.3, 0.2, 0.45, 0.35, ['#2A2927', '#1F1E1C', '#1A1918']);

    /* 2 · boards: backer board in the wet area (seams taped), drywall elsewhere, the floor membrane */
    function sheet(fn, args, fill, stroke) { var a = args.concat([fill, { class: 'bm-sh', style: '--i:' + (si++), stroke: stroke, 'stroke-width': 0.5 }]); return fn.apply(null, a); }
    sheet(onA, [G.sheet, 0.45, 0.45, 3, 0, H], '#A9A7A0', '#8F8D86'); sheet(onA, [G.sheet, 0.45, 3, PART.x0, 0, H], '#A9A7A0', '#8F8D86');
    sheet(onB, [G.sheet, 0.45, 0.45, PART.y1, 0, H], '#9E9C95', '#86847D');
    [[PART.x1, 8.5], [8.5, W]].forEach(function (q) { sheet(onA, [G.sheet, 0.45, q[0], q[1], 0, H], '#F1EBDE', '#E1D8C7'); });
    [[PART.y1, 6], [6, D]].forEach(function (q) { sheet(onB, [G.sheet, 0.45, q[0], q[1], 0, H], '#DDD4C3', '#CEC4B2'); });
    poly(G.sheet, [[0.45, 0.45, 0.02], [W, 0.45, 0.02], [W, D, 0.02], [0.45, D, 0.02]], '#E07A2E', { class: 'bm-sh', style: '--i:' + (si++) });
    var mem = el('g', { class: 'bm-sh', style: '--i:' + (si - 1) }, G.sheet);
    for (var my = 0.95; my < D; my += 0.5) seg(mem, [0.45, my, 0.03], [W, my, 0.03], { stroke: '#C9681F', 'stroke-width': 0.35 });

    /* 3 · tile and finish: the floor, the wet-area walls, the wainscot (Tile) */
    var fl = G.floor;
    if (tile) {
      poly(fl, [[0.45, 0.45, 0.04], [W, 0.45, 0.04], [W, D, 0.04], [0.45, D, 0.04]], '#F4F2EC', { class: 'bm-fl' });
      var mo = el('g', { class: 'bm-fl' }, fl);
      for (var gx = 0.75, i = 0; gx < W; gx += 0.5, i++) for (var gy = 0.75 + (i % 2) * 0.25; gy < D; gy += 0.5) { var q = xy(gx, gy, 0.05); el('ellipse', { cx: q[0], cy: q[1], rx: 1.25, ry: 0.72, fill: '#1E1D1B' }, mo); }
    } else {
      poly(fl, [[0.45, 0.45, 0.04], [W, 0.45, 0.04], [W, D, 0.04], [0.45, D, 0.04]], '#D9D5CC', { class: 'bm-fl' });
      var lt = el('g', { class: 'bm-fl' }, fl);
      for (var fx = 2.0; fx < W; fx += 1.6) seg(lt, [fx, 0.45, 0.05], [fx, D, 0.05], { stroke: '#BDB8AE', 'stroke-width': 0.4 });
      for (var fy = 2.0; fy < D; fy += 1.6) seg(lt, [0.45, fy, 0.05], [W, fy, 0.05], { stroke: '#BDB8AE', 'stroke-width': 0.4 });
    }
    var wt = el('g', { class: 'bm-fl' }, fl), top = shower ? H : 6.2, bot = shower ? 0.25 : 1.6;
    onA(wt, 0.47, 0.45, PART.x0, bot, top, '#FBFAF6'); subwayA(wt, 0.48, 0.45, PART.x0, bot, top, '#D8D5CE');
    onB(wt, 0.47, 0.45, PART.y1, bot, top, '#EEECE6'); subwayB(wt, 0.48, 0.45, PART.y1, bot, top, '#CFCCC4');
    if (shower) { onA(wt, 0.5, 2.0, 3.2, 3.6, 4.8, '#3A3936'); onA(wt, 0.51, 2.1, 3.1, 3.7, 4.7, '#2B2A28'); }
    if (tile) {
      onA(wt, 0.47, PART.x1, W, 0, 3.6, '#FBFAF6'); subwayA(wt, 0.48, PART.x1, W, 0, 3.6, '#D8D5CE');
      onB(wt, 0.47, PART.y1, D, 0, 3.6, '#EEECE6'); subwayB(wt, 0.48, PART.y1, D, 0, 3.6, '#CFCCC4');
      onA(wt, 0.49, PART.x1, W, 3.6, 3.78, '#2B2A28'); onB(wt, 0.49, PART.y1, D, 3.6, 3.78, '#2B2A28');
    } else { onA(wt, 0.47, PART.x1, W, 0, 0.35, '#FFFDF8'); onB(wt, 0.47, PART.y1, D, 0, 0.35, '#F4EFE5'); }
    onA(wt, 0.47, WIN[0] - 0.18, WIN[1] + 0.18, WIN[2] - 0.1, WIN[3] + 0.18, '#FFFDF8'); onA(wt, 0.48, WIN[0] + 0.05, WIN[1] - 0.05, WIN[2] + 0.05, WIN[3] - 0.05, '#BFC8CA');

    /* the wet area: a tub with its apron, or a walk-in shower (curb, linear drain) */
    var g = item(G.wet);
    if (shower) {
      box(g, WET.x0 + 0.05, 0.5, 0, WET.x1 - WET.x0 - 0.05, WET.y1 - 0.5, 0.22, ['#F1EFEA', '#DAD6CE', '#C8C3B9']);
      seg(g, [0.7, 1.0, 0.23], [4.8, 1.0, 0.23], { stroke: '#8E9193', 'stroke-width': 1.4 });
    } else {
      box(g, WET.x0 + 0.05, 0.5, 0, WET.x1 - WET.x0 - 0.05, WET.y1 - 0.5, 1.6, WHT);
      poly(g, [[0.9, 0.85, 1.6], [5.0, 0.85, 1.6], [5.0, 2.45, 1.6], [0.9, 2.45, 1.6]], '#E7E3DA');
      poly(g, [[1.1, 1.0, 1.61], [4.8, 1.0, 1.61], [4.8, 2.3, 1.61], [1.1, 2.3, 1.61]], '#D5D1C7');
    }

    /* the partition that closes the wet area, in front of it */
    var pt = el('g', { class: 'bm-sh', style: '--i:' + (si++) }, G.part);
    onB(pt, PART.x1, 0.45, PART.y1, 0, PH, '#E4DCCD'); poly(pt, [[PART.x0, PART.y1, 0], [PART.x1, PART.y1, 0], [PART.x1, PART.y1, PH], [PART.x0, PART.y1, PH]], '#CFC6B5');
    poly(pt, [[PART.x0, 0.45, PH], [PART.x1, 0.45, PH], [PART.x1, PART.y1, PH], [PART.x0, PART.y1, PH]], '#B5AC9B');
    if (tile) { var ptt = el('g', { class: 'bm-fl' }, G.part); onB(ptt, PART.x1 + 0.01, 0.45, PART.y1, 0, PH, '#EEECE6'); subwayB(ptt, PART.x1 + 0.02, 0.45, PART.y1, 0, PH, '#CFCCC4'); }
    else { var ptb = el('g', { class: 'bm-fl' }, G.part); onB(ptb, PART.x1 + 0.01, 0.45, PART.y1, 0, 0.35, '#F4EFE5'); }

    /* the toilet, then the vanity (or a pedestal sink) and the mirror */
    g = item(G.cab);
    box(g, 6.75, 0.5, 1.45, 1.3, 0.62, 1.35, WHT); box(g, 6.9, 1.12, 0, 1.0, 1.0, 1.3, WHT); box(g, 6.82, 1.08, 1.3, 1.16, 1.45, 0.14, ['#FFFFFF', '#ECE7DD', '#DCD5C8']);
    g = item(G.cab);
    if (vanity) {
      box(g, 0.45, VAN.y0, 0, VAN.d, VAN.y1 - VAN.y0, 2.6, GREEN);
      [VAN.y0 + 1.15, VAN.y0 + 2.3].forEach(function (yy) { seg(g, [VAN.d + 0.45, yy, 0.25], [VAN.d + 0.45, yy, 2.45], { stroke: '#1C2C24', 'stroke-width': 0.6 }); });
      [VAN.y0 + 0.57, VAN.y0 + 1.72, VAN.y0 + 2.87].forEach(function (yy) { seg(g, [VAN.d + 0.46, yy - 0.18, 2.0], [VAN.d + 0.46, yy + 0.18, 2.0], { stroke: GOLD, 'stroke-width': 1 }); });
      box(g, 0.45, VAN.y0 - 0.05, 2.6, VAN.d + 0.12, VAN.y1 - VAN.y0 + 0.1, 0.18, STONE);
      poly(g, [[0.95, 5.15, 2.79], [1.9, 5.15, 2.79], [1.9, 6.25, 2.79], [0.95, 6.25, 2.79]], '#E7E3DA');
      g = item(G.cab); onB(g, 0.5, 4.35, 7.05, 3.7, 6.2, '#1F2526', { stroke: '#161514', 'stroke-width': 1.2 }); onB(g, 0.51, 4.55, 6.85, 3.9, 6.0, '#5C6A6D');
    } else {
      box(g, 0.75, 5.45, 0, 0.5, 0.5, 2.3, WHT); box(g, 0.45, 5.0, 2.3, 1.55, 1.4, 0.45, WHT); poly(g, [[0.75, 5.25, 2.76], [1.75, 5.25, 2.76], [1.75, 6.15, 2.76], [0.75, 6.15, 2.76]], '#E3DFD6');
      g = item(G.cab); onB(g, 0.5, 4.95, 6.45, 3.8, 5.7, '#F7F3EA', { stroke: '#D7CFC0', 'stroke-width': 0.8 }); onB(g, 0.51, 5.1, 6.3, 3.95, 5.55, '#6A7779');
    }

    /* 4 · back: the glass (walk-in) or the curtain (tub), the gold shower trim, the faucet, the towel bar */
    var tg = G.trim;
    if (shower) {
      poly(tg, [[2.4, WET.y1, 0.22], [WET.x1, WET.y1, 0.22], [WET.x1, WET.y1, 6.3], [2.4, WET.y1, 6.3]], 'rgba(214,232,232,.16)', { stroke: BLACK, 'stroke-width': 0.9 });
      seg(tg, [2.4, WET.y1, 6.3], [2.4, 0.5, 6.3], { stroke: BLACK, 'stroke-width': 0.9 });
      var rq = xy(2.4, 1.5, H - 0.05); el('rect', { x: rq[0] - 5, y: rq[1] - 1.2, width: 10, height: 2.4, fill: GOLD }, tg);
      seg(tg, [2.4, 1.5, H - 0.05], [2.4, 1.5, H - 0.3], { stroke: GOLD, 'stroke-width': 1 });
    } else {
      seg(tg, [WET.x0, WET.y1, 6.2], [WET.x1, WET.y1, 6.2], { stroke: BLACK, 'stroke-width': 1.1 });
      poly(tg, [[3.7, WET.y1 + 0.02, 1.9], [WET.x1, WET.y1 + 0.02, 1.9], [WET.x1, WET.y1 + 0.02, 6.15], [3.7, WET.y1 + 0.02, 6.15]], '#F7F5F0', { stroke: '#E2DED5', 'stroke-width': 0.5 });
      for (var cx = 3.9; cx < WET.x1; cx += 0.35) seg(tg, [cx, WET.y1 + 0.03, 2.0], [cx, WET.y1 + 0.03, 6.1], { stroke: '#E6E2DA', 'stroke-width': 0.6 });
      seg(tg, [0.5, 1.6, 5.8], [1.1, 1.6, 5.8], { stroke: BLACK, 'stroke-width': 1.3 }); seg(tg, [0.5, 1.6, 1.9], [1.0, 1.6, 1.9], { stroke: BLACK, 'stroke-width': 1.4 });
    }
    if (shower) { seg(tg, [0.5, 1.5, 3.7], [0.75, 1.5, 3.7], { stroke: GOLD, 'stroke-width': 1.6 }); }
    else { var vq = xy(0.5, 1.45, 3.7); el('circle', { cx: vq[0], cy: vq[1], r: 2, fill: BLACK }, tg); }
    seg(tg, [0.5, vanity ? 5.7 : 5.7, vanity ? 2.78 : 2.75], [0.5, 5.7, 3.35], { stroke: shower ? GOLD : BLACK, 'stroke-width': 1.2 }); seg(tg, [0.5, 5.7, 3.35], [0.95, 5.7, 3.35], { stroke: shower ? GOLD : BLACK, 'stroke-width': 1.2 });
    seg(tg, [9.0, 0.5, 3.9], [11.0, 0.5, 3.9], { stroke: GOLD, 'stroke-width': 1.2 });
    if (vanity) box(tg, 0.5, 4.6, 6.35, 0.3, 2.2, 0.22, ['#2B2A28', '#1E1D1B', '#191817']);

    /* lights on */
    var L = G.light;
    if (vanity) { d.glow(L, gf, 0.9, 5.7, 6.2, 30, 16); d.glow(L, gf, 1.4, 5.7, 2.8, 26, 10); }
    else d.glow(L, gf, 0.9, 5.7, 5.9, 22, 14);
    [[3, 1.7], [9, 4.5], [5, 6.5]].forEach(function (c) { d.glow(L, gf, c[0], c[1], 0.06, 22, 11); var q = xy(c[0], c[1], H - 0.05); el('ellipse', { cx: q[0], cy: q[1], rx: 2, ry: 1.1, fill: '#FFF2CF' }, L); });
    if (shower) onA(L, 0.52, 2.1, 3.1, 3.7, 4.7, 'rgba(255,214,132,.35)');
    onA(L, 0.5, WIN[0] + 0.05, WIN[1] - 0.05, WIN[2] + 0.05, WIN[3] - 0.05, 'rgba(255,226,161,.35)');

    /* 0 · the old bathroom, on top of everything until the work starts: almond tub, beige tile, an oak vanity, vinyl */
    var o = G.old;
    poly(o, [[0.45, 0.45, 0.03], [W, 0.45, 0.03], [W, D, 0.03], [0.45, D, 0.03]], '#CBBF9F');
    for (var dx = -D; dx < W; dx += 1.1) seg(o, [Math.max(0.45, dx), Math.max(0.45, Math.max(0.45, dx) - dx), 0.04], [Math.min(W, dx + D), Math.min(D, Math.min(W, dx + D) - dx), 0.04], { stroke: '#B5A985', 'stroke-width': 0.4 });
    onA(o, 0.45, 0.45, W, 0, H, '#E9E1CF'); onB(o, 0.45, 0.45, D, 0, H, '#D9D0BC');
    onA(o, 0.46, 0.45, W, 0, 4, '#D9C9A6'); onB(o, 0.46, 0.45, D, 0, 4, '#C9B994');
    for (var oz = 0.5; oz < 4; oz += 0.5) { seg(o, [0.45, 0.47, oz], [W, 0.47, oz], { stroke: '#B8A57E', 'stroke-width': 0.4 }); seg(o, [0.47, 0.45, oz], [0.47, D, oz], { stroke: '#AE9C74', 'stroke-width': 0.4 }); }
    onA(o, 0.47, 0.45, W, 3.95, 4.15, '#8F7C55'); onB(o, 0.47, 0.45, D, 3.95, 4.15, '#86734C');
    onA(o, 0.47, WIN[0] - 0.15, WIN[1] + 0.15, WIN[2] - 0.1, WIN[3] + 0.15, '#F2EBDD'); onA(o, 0.48, WIN[0] + 0.05, WIN[1] - 0.05, WIN[2] + 0.05, WIN[3] - 0.05, '#9FA9AB');
    box(o, 0.5, 0.5, 0, 4.9, 2.35, 1.5, OLDW); seg(o, [0.45, 2.85, 6.0], [5.4, 2.85, 6.0], { stroke: '#8E8A80', 'stroke-width': 1 });
    poly(o, [[0.6, 2.87, 1.5], [3.0, 2.87, 1.5], [3.0, 2.87, 5.95], [0.6, 2.87, 5.95]], '#D8B7A8'); for (var ox = 0.8; ox < 3; ox += 0.4) seg(o, [ox, 2.88, 1.6], [ox, 2.88, 5.9], { stroke: '#C49F8F', 'stroke-width': 0.6 });
    onB(o, PART.x1, 0.45, PART.y1, 0, PH, '#E2D8C3'); onB(o, PART.x1 + 0.01, 0.45, PART.y1, 0, PH, '#C9B994'); poly(o, [[PART.x0, 0.45, PH], [PART.x1, 0.45, PH], [PART.x1, PART.y1, PH], [PART.x0, PART.y1, PH]], '#B5A57F');
    box(o, 6.75, 0.5, 1.45, 1.3, 0.62, 1.35, OLDW); box(o, 6.9, 1.12, 0, 1.0, 1.0, 1.3, OLDW);
    box(o, 0.45, 4.3, 0, 1.8, 2.8, 2.5, OAK); seg(o, [2.25, 5.7, 0.2], [2.25, 5.7, 2.3], { stroke: '#7A5A2E', 'stroke-width': 0.6 }); box(o, 0.45, 4.25, 2.5, 1.9, 2.9, 0.15, ['#E8DCC8', '#D6C8AF', '#C7B79B']);
    onB(o, 0.5, 4.5, 6.9, 3.9, 5.9, '#9EA6A8', { stroke: '#C9B994', 'stroke-width': 1 });
  }

  K.page({
    service: 'bathroom-remodeling',
    viewBox: '-90 -82 204 196',
    stages: [900, 1900, 2800, 3700, 4300],
    build: build,
    wordAt: function (n) { return n >= 4 ? 3 : n >= 1 ? 1 : 0; },
    replayFrom: function () { return 3; }
  });
})();
