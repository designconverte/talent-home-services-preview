/* Talent Home Services · page motion and UI.
   Everything is readable in the HTML first; motion starts from that final state (gsap.from with clearProps).
   GSAP, ScrollTrigger and the wall are optional: without them the page still works and shows everything. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // GSAP + ScrollTrigger are decoration: they load after the page (relative to this file) and only animate what is
  // still below the fold, so they never hold the first paint or touch the LCP text.
  var gsap = null, hasST = false;
  var refreshST = function () { if (hasST) window.ScrollTrigger.refresh(); };
  var below = function (el) { return !!el && el.getBoundingClientRect().top > window.innerHeight; };
  var script = document.currentScript;
  var here = script && script.src ? script.src : window.location.href;

  var $ = function (sel, rootEl) { return (rootEl || document).querySelector(sel); };
  var $$ = function (sel, rootEl) { return Array.prototype.slice.call((rootEl || document).querySelectorAll(sel)); };
  var isDesktop = function () { return window.innerWidth >= 1024; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* long trips are driven here: the native smooth scroll stops halfway when sections change height on the way.
     `y` may be a function, read again on every frame; the first wheel or touch gives the page back to the visitor */
  var tripId = 0;
  function scrollToY(y) {
    var id = ++tripId, from = window.scrollY, t0 = 0;
    var goal = function () { return Math.max(0, typeof y === 'function' ? y() : y); };
    if (reduce) { window.scrollTo({ top: goal(), behavior: 'instant' }); return; }
    var ms = clamp(Math.abs(goal() - from) * 0.35, 350, 1000);
    var stop = function () { tripId++; };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    requestAnimationFrame(function step(now) {
      if (id !== tripId) return;
      if (!t0) t0 = now;
      var t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      window.scrollTo({ top: from + (goal() - from) * e, behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step);
    });
  }

  /* ── header: transparent over the dark stage, solid after it ── */
  var hdr = $('[data-hdr]');
  var hero = $('[data-hero]');
  function onScrollHeader() {
    if (!hdr) return;
    hdr.classList.toggle('is-solid', !hero || window.scrollY > 24);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* the same menu on every page: "Our work / Reviews / Areas" (data-here) stay on the current page when it has that
     section (service pages have #work, #reviews and #areas); without it they go to the home's */
  $$('a[data-here]').forEach(function (a) {
    var h = a.getAttribute('href') || '', id = h.slice(h.indexOf('#'));
    if (id.length > 1 && $(id)) a.setAttribute('href', id);
  });

  var NS = 'http://www.w3.org/2000/svg';

  /* ── reveals (after load, only what is still below the fold: nothing on screen blinks) ── */
  function initReveals() {
    $$('[data-reveal]').filter(below).forEach(function (group) {
      gsap.from(group.children, { y: 28, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity', scrollTrigger: { trigger: group, start: 'top 88%', once: true } });
    });
    $$('[data-reveal-title]').filter(below).forEach(function (el) {
      gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
  }

  /* ═════ the rooms: step 1 is the four projects, each one built in the order of the work ═════ */
  var Rooms = window.TalentRooms;
  var NAMES = { 'kitchen-remodeling': 'Kitchen', 'bathroom-remodeling': 'Bathroom', 'basement-finishing': 'Basement', 'deck-building-and-repair': 'Deck or porch', 'doors-and-small-repairs': 'Something smaller' };
  var tileTimers = [];
  function buildRoom(svg, fast) {
    if (!Rooms || !svg) return;
    clearTimeout(svg.__t1); clearTimeout(svg.__t2);
    if (reduce || fast) { Rooms.state(svg, 2); return; }
    Rooms.state(svg, 1);
    svg.__t2 = setTimeout(function () { Rooms.state(svg, 2); }, 420);
  }
  function unbuildRoom(svg) { if (!Rooms || !svg) return; clearTimeout(svg.__t2); Rooms.state(svg, 0); }
  var tiles = $$('[data-rtiles] .rtile[data-room]');
  var idle = { on: true, k: -1, t: 0 };
  function picked() { var c = $('[data-rtiles] input:checked'); return c ? c.closest('.rtile') : null; }
  function idleStep() {
    if (!idle.on || document.hidden || picked()) { idle.t = setTimeout(idleStep, 1500); return; }
    if (idle.k >= 0) unbuildRoom($('svg', tiles[idle.k]));
    idle.k = (idle.k + 1) % tiles.length;
    buildRoom($('svg', tiles[idle.k]));
    idle.t = setTimeout(idleStep, 2600);
  }
  if (Rooms && tiles.length) {
    tiles.forEach(function (tile, k) {
      var svg = $('svg', tile);
      Rooms.mount(svg, tile.getAttribute('data-room'));
      if (!reduce) { svg.classList.add('is-undrawn'); setTimeout(function () { svg.classList.remove('is-undrawn'); }, 200 + k * 160); }
      tile.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { idle.on = false; tiles.forEach(function (o) { if (o !== tile && o !== picked()) unbuildRoom($('svg', o)); }); buildRoom(svg); } });
      tile.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { idle.on = true; if (picked() !== tile) unbuildRoom(svg); } });
      $('input', tile).addEventListener('focus', function () { if (svg.classList.contains('r0')) buildRoom(svg); });
    });
    if (reduce) tiles.forEach(function (t) { Rooms.state($('svg', t), 2); });
    else { var startIdle = function () { idle.t = setTimeout(idleStep, 1500); }; if (document.readyState === 'complete') startIdle(); else window.addEventListener('load', startIdle, { once: true }); }
  }
  /* a tap or click answers step 1 by itself; with the keyboard the Next button stays in charge */
  function pickRoom(input, advance) {
    if (!input) return;
    var form = input.form, tile = input.closest('.rtile');
    tiles.forEach(function (o) { if (o !== tile) unbuildRoom($('svg', o)); });
    if (tile && $('svg.room', tile)) buildRoom($('svg.room', tile));
    form.classList.add('has-pick');
    if (finalRoom && Rooms.of(input.value)) { Rooms.mount(finalRoom, Rooms.of(input.value)); Rooms.state(finalRoom, 2); }
    if (!advance) return;
    form.classList.add('is-advancing');
    clearTimeout(form.__adv);
    form.__adv = setTimeout(function () {
      form.classList.remove('is-advancing');
      var s1 = $('[data-cs-step="1"]', form);
      if (s1 && !s1.hidden) $('[data-cs-next]', s1).click();
    }, reduce ? 120 : (Rooms && Rooms.of(input.value) ? 1250 : 260));
  }
  var finalRoom = $('[data-room-final]');
  if (Rooms && finalRoom) { Rooms.mount(finalRoom, 'basement'); Rooms.state(finalRoom, 2); }
  var thanksRoom = $('[data-room-thanks]');
  if (Rooms && thanksRoom) { Rooms.mount(thanksRoom, 'basement'); Rooms.state(thanksRoom, 2); }

  /* ═════ forms ═════ */
  var heroForm = $('#quote-hero');
  var finalForm = $('#quote-final');
  var forms = $$('form[data-cs-form]');
  function svcOf(form) { var el = form.querySelector('[name="service"]'); if (!el) return ''; if (el.tagName === 'SELECT') return el.value; var c = form.querySelector('[name="service"]:checked'); return c ? c.value : ''; }
  function one(form, name) { var el = form.querySelector('[name="' + name + '"]:checked'); return el ? el.value : ''; }
  /* the radio of the project in this form (or, for the final sentence's select, the hero's radio with the same value):
     service pages whose request goes as "doors-and-small-repairs" (stairs, built-ins, floors) name it there
     (data-name for the ticket, data-project for the request: "Project: Stairs & finish carpentry") */
  function projOf(form) {
    var v = svcOf(form), r = form.querySelector('input[name="service"]:checked');
    if (!r && v && heroForm && form !== heroForm) r = heroForm.querySelector('input[name="service"][value="' + v + '"]');
    return r && r.value === v ? r : null;
  }

  forms.forEach(function (form) {
    var details = $('[data-details]', form);
    var sumBox = $('[data-request-summary]', form), sumText = $('[data-request-summary-text]', form), sumRoom = $('[data-ticket-room]', form);
    var stepEls = $$('[data-cs-step]', form);
    var nowEl = $('[data-step-now]', form);
    var needErr = $('[data-need-error]', form);

    // answers that are not module fields but belong to one project (the basement page's parts): "Basement plan: …"
    function extras() {
      var by = {}, svc = svcOf(form), own = $$('[data-detail-key]', form);
      // the final sentence has no parts of its own: it carries the ones picked up top
      if (!own.length && heroForm && form !== heroForm) own = $$('[data-detail-key]', heroForm);
      own.forEach(function (i) {
        if (!i.checked || i.disabled || (i.getAttribute('data-detail-for') && i.getAttribute('data-detail-for') !== svc)) return;
        var k = i.getAttribute('data-detail-key');
        (by[k] = by[k] || []).push(i.value);
      });
      return by;
    }
    function compose() {
      var sms = one(form, 'sms_consent');
      var parts = [], ex = extras(), pr = projOf(form);
      if (form.getAttribute('data-audience') === 'gc') parts.push('Audience: General contractor');
      if (pr && pr.getAttribute('data-project')) parts.push('Project: ' + pr.getAttribute('data-project'));
      Object.keys(ex).forEach(function (k) { parts.push(k + ': ' + ex[k].join(', ')); });
      if (one(form, 'size')) parts.push('Size: ' + one(form, 'size'));
      if (one(form, 'when')) parts.push('Start: ' + one(form, 'when'));
      parts.push('Text messages: ' + (sms || 'unanswered'));
      if (details) details.value = parts.join(' | ').slice(0, 1000);
      if (sumBox && sumText) {
        var zip = (form.querySelector('[name="zip"]') || {}).value || '';
        var exl = []; Object.keys(ex).forEach(function (k) { exl = exl.concat(ex[k]); });
        var bits = [form.getAttribute('data-audience') === 'gc' ? 'GC' : '', (pr && pr.getAttribute('data-name')) || NAMES[svcOf(form)] || '', exl.join(' + '), one(form, 'size'), one(form, 'when'), /^\d{5}$/.test(zip) ? 'ZIP ' + zip : ''].filter(Boolean);
        sumText.textContent = bits.join(' · ');
        sumBox.hidden = bits.length === 0;
        var rm = Rooms ? Rooms.of(svcOf(form)) : '';
        sumBox.classList.toggle('is-plain', !rm);
        if (rm && sumRoom) Rooms.mount(sumRoom, rm);
      }
    }
    // step 2 needs a size and a start; neither is a module field, so they are checked here before the module moves on
    function need(show) {
      var step2 = $('[data-cs-step="2"]', form);
      if (!step2 || step2.hidden) return [];
      var miss = $$('[data-need]', form).filter(function (fs) { return !form.querySelector('[name="' + fs.getAttribute('data-need') + '"]:checked'); });
      if (needErr && (show || !miss.length)) needErr.hidden = !miss.length;
      $$('[data-need]', form).forEach(function (fs) {
        var bad = miss.indexOf(fs) > -1;
        if (show || !bad) $$('input', fs).forEach(function (i) { i.setAttribute('aria-invalid', bad ? 'true' : 'false'); });
      });
      return miss;
    }
    form.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-cs-next]');
      if (!btn) return;
      var miss = need(true);
      if (miss.length) { e.preventDefault(); e.stopImmediatePropagation(); var first = $('input', miss[0]); if (first) first.focus(); }
    }, true);
    form.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || (e.target && e.target.tagName === 'TEXTAREA')) return;
      if (need(false).length) { need(true); e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    form.addEventListener('submit', compose, true);
    form.addEventListener('change', function (e) {
      if (e.target && (e.target.name === 'size' || e.target.name === 'when')) need(false);
      compose();
    });
    form.addEventListener('input', compose);
    var edit = $('[data-edit-request]', form);
    if (edit) edit.addEventListener('click', function () {
      var hop = function () { var b = stepEls.filter(function (x) { return !x.hidden; })[0]; b = b && $('[data-cs-back]', b); if (b) { b.click(); setTimeout(hop, 40); } };
      hop();
    });
    var sync = function () {
      var vis = stepEls.filter(function (s) { return !s.hidden; })[0];
      if (!vis) return;
      var k = vis.getAttribute('data-cs-step');
      if (nowEl && /^\d$/.test(k)) nowEl.textContent = k;
      form.setAttribute('data-step-at', k);
      if (sumRoom && Rooms) Rooms.state(sumRoom, k === '2' ? 0 : k === '3' ? 1 : 2);
      if (sumRoom && Rooms && k === '2' && !reduce) { sumRoom.classList.add('is-undrawn'); setTimeout(function () { sumRoom.classList.remove('is-undrawn'); }, 120); }
      form.classList.toggle('is-done-form', k === 'done');
      compose();
    };
    if (typeof MutationObserver !== 'undefined') {
      var mo = new MutationObserver(sync);
      stepEls.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['hidden'] }); });
    }
    form.__tSync = compose;
    sync();
  });

  /* general contractor: same form, another audience (tagged in the request) */
  function setAudience(form, gc) {
    if (!form) return;
    if (gc) form.setAttribute('data-audience', 'gc'); else form.removeAttribute('data-audience');
    var badge = $('[data-gc-badge]', form); if (badge) badge.hidden = !gc;
    if (form.__tSync) form.__tSync();
  }
  $$('[data-gc-off]').forEach(function (b) { b.addEventListener('click', function () { setAudience(b.closest('form'), false); }); });
  $$('[data-gc-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var own = a.closest('form');
      var form = own || heroForm;
      if (!form) return;
      e.preventDefault();
      setAudience(form, true);
      if (!own) goEstimate({});
      else { var f = form.querySelector('[name="service"]'); if (f) f.focus(); }
    });
  });
  if (/[?&]audience=gc\b/.test(window.location.search) && heroForm) setAudience(heroForm, true);

  if (heroForm) {
    heroForm.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'service') pickRoom(e.target, false);
      syncFinal();
    });
    heroForm.addEventListener('input', function (e) { if (e.target && e.target.name === 'zip') syncFinal(); });
    // pointer only (detail > 0): arrow keys move between options without leaving the step
    $$('.rtile', heroForm).forEach(function (l) { l.addEventListener('pointerup', function () { heroForm.__ptr = Date.now(); }); });
    $$('.rtile input', heroForm).forEach(function (inp) { inp.addEventListener('click', function () { if (Date.now() - (heroForm.__ptr || 0) < 700) { heroForm.__ptr = 0; pickRoom(inp, true); } }); });
  }

  /* the final sentence starts from what the visitor chose up top (until they touch it) */
  var finalTouched = false;
  if (finalForm) {
    finalForm.addEventListener('input', function (e) { if (e.isTrusted) finalTouched = true; });
    finalForm.addEventListener('change', function (e) {
      if (e.isTrusted) finalTouched = true;
      if (e.target && e.target.name === 'service' && finalRoom && Rooms && Rooms.of(e.target.value)) { Rooms.mount(finalRoom, Rooms.of(e.target.value)); Rooms.state(finalRoom, 0); setTimeout(function () { buildRoom(finalRoom); }, 60); }
    });
  }
  function syncFinal() {
    if (!finalForm || !heroForm || finalTouched) return;
    var s = svcOf(heroForm), z = heroForm.querySelector('[name="zip"]');
    var fs = finalForm.querySelector('[name="service"]'), fz = finalForm.querySelector('[name="zip"]');
    // set silently: the visitor has not touched the final form yet (no form_start for it)
    if (s && fs && fs.value !== s) fs.value = s;
    if (z && fz && /^\d{5}$/.test(z.value)) fz.value = z.value;
    if (finalForm.__tSync) finalForm.__tSync();
  }

  /* any CTA → the hero form; a service picked elsewhere arrives already answered (and rebuilds the wall) */
  function goEstimate(o) {
    o = o || {};
    if (!heroForm) { window.location.href = '/#estimate'; return; }
    var onStep1 = !$('[data-cs-step="1"]', heroForm).hidden;
    var wait = reduce ? 0 : Math.min(1150, 300 + window.scrollY / 4);
    scrollToY(function () { return isDesktop() ? 0 : heroForm.getBoundingClientRect().top + window.scrollY - 76; });
    setTimeout(function () {
      if (o.zip) { var z = heroForm.querySelector('[name="zip"]'); if (z) { z.value = o.zip; z.dispatchEvent(new Event('input', { bubbles: true })); } }
      if (o.service && onStep1) {
        var r = heroForm.querySelector('input[name="service"][value="' + o.service + '"]');
        if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); pickRoom(r, true); }
      } else if (onStep1) { var f0 = heroForm.querySelector('[data-first-field]') || heroForm.querySelector('[name="service"]'); if (f0) f0.focus({ preventScroll: true }); }
    }, wait);
  }
  $$('[data-service], [data-go-estimate]').forEach(function (a) {
    if (a.closest('form')) return;
    a.addEventListener('click', function (e) {
      if (a.hasAttribute('data-menu-link')) return;
      e.preventDefault();
      goEstimate({ service: a.getAttribute('data-service') || '' });
    });
  });

  /* ═════ 3 · behind the walls: the frame follows the step on screen; the next photo rises like a drywall sheet ═════ */
  (function () {
    var steps = $$('[data-bstep]'), figs = $$('[data-bf]'), fill = $('[data-behind-fill]');
    if (!steps.length || !('IntersectionObserver' in window)) return;
    function show(n) {
      steps.forEach(function (s) { s.classList.toggle('is-on', +s.getAttribute('data-bstep') === n); });
      figs.forEach(function (f) { var k = +f.getAttribute('data-bf'); f.classList.toggle('is-on', k === n); f.classList.toggle('is-past', k < n); });
      if (fill) fill.style.setProperty('--p', String(n / steps.length));
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) show(+e.target.getAttribute('data-bstep')); });
    }, { rootMargin: isDesktop() ? '-45% 0px -45% 0px' : '-68% 0px -24% 0px' });
    steps.forEach(function (s) { io.observe(s); });
    show(1);
  })();

  /* ═════ pinned horizontal rails (work: every width; services: phones). Reduced motion: native swipe rail. ═════ */
  function rail(opts) {
    var sec = opts.sec, track = opts.track, cards = $$(opts.cards, track), N = cards.length;
    if (!sec || !track || !N) return;
    var on = false, raf = 0, dist = 0;
    function paint(t) {
      if (opts.fill) opts.fill.style.setProperty('--p', (1 / N + (1 - 1 / N) * t).toFixed(4));
      if (opts.count) { var i = Math.round(t * (N - 1)) + 1; opts.count.textContent = opts.pad ? (i < 10 ? '0' + i : String(i)) : String(i); }
    }
    function measure() {
      track.style.transform = '';
      var view = opts.view ? opts.view() : window.innerWidth;
      dist = Math.max(0, Math.round(track.scrollWidth - view));
      sec.style.setProperty('--dist', dist + 'px');
    }
    function update() {
      raf = 0;
      if (!on) return;
      var r = sec.getBoundingClientRect(), T = sec.offsetHeight - window.innerHeight;
      var t = T > 0 ? clamp(-r.top / T, 0, 1) : 0;
      track.style.transform = 'translate3d(' + (-t * dist).toFixed(1) + 'px,0,0)';
      paint(t);
    }
    var kick = function () { if (!raf) raf = requestAnimationFrame(update); };
    function set() {
      var want = !reduce && (!opts.mq || window.matchMedia(opts.mq).matches);
      if (want !== on) {
        on = want;
        sec.classList.toggle('is-pin', on);
        if (!on) { track.style.transform = ''; sec.style.removeProperty('--dist'); }
        refreshST();
      }
      if (on) { measure(); kick(); }
    }
    window.addEventListener('scroll', kick, { passive: true });
    // keyboard: the card that gets focus comes on screen (the page scrolls to its place on the rail)
    track.addEventListener('focusin', function (e) {
      if (!on) return;
      var k = cards.indexOf(e.target.closest(opts.cards));
      if (k < 0) return;
      var T = sec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY + (N > 1 ? T * k / (N - 1) : 0), behavior: 'auto' });
    });
    var scroller = opts.scroller || track.parentNode;
    scroller.addEventListener('scroll', function () { if (!on) paint(scroller.scrollWidth > scroller.clientWidth ? scroller.scrollLeft / (scroller.scrollWidth - scroller.clientWidth) : 0); }, { passive: true });
    var lastW = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; set(); } });
    window.addEventListener('load', set);
    set();
    paint(0);
  }
  rail({ sec: $('.work'), track: $('[data-work-track]'), cards: '.wcard', fill: $('.work__bar'), count: $('[data-work-i]'), pad: true, scroller: $('[data-work-rail]') });
  rail({ sec: $('[data-svc-rail]'), track: $('[data-svcs]'), cards: 'li', fill: $('.svc-rail__bar i'), count: $('[data-svc-i]'), mq: '(max-width: 767px)', scroller: $('.svc-rail__stick'), view: function () { return window.innerWidth - 32; } });

  rail({ sec: $('[data-cov-rail]'), track: $('[data-slabs]'), cards: 'li', fill: $('.cov-rail__bar i'), count: $('[data-cov-i]'), mq: '(max-width: 1023px)', scroller: $('.cov-wrap'), view: function () { return window.innerWidth - 32; } });

  /* ═════ 4 · slabs: hover, click or focus opens one (desktop) ═════ */
  (function () {
    var list = $$('.slab');
    function open(sl) { list.forEach(function (o) { var on = o === sl; o.classList.toggle('is-open', on); $('.slab__btn', o).setAttribute('aria-expanded', on ? 'true' : 'false'); }); }
    list.forEach(function (sl) {
      var b = $('.slab__btn', sl);
      b.addEventListener('click', function () { open(sl); });
      b.addEventListener('focus', function () { if (isDesktop()) open(sl); });
      sl.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && isDesktop()) open(sl); });
    });
  })();

  /* ═════ 2 · the tape measure: the scroll pulls the blade; on phones it also walks the tape until the visitor swipes ═════ */
  (function () {
    var view = $('[data-track]');
    if (!view || reduce) return;
    var sec = view.closest('.track'), tape = $('.mtape', view), blade = $('.mtape__blade', view), stops = $$('.stop', view), raf = 0, taken = false;
    sec.classList.add('is-scrub');
    function upd() {
      raf = 0;
      var vh = window.innerHeight, top = sec.getBoundingClientRect().top, wide = isDesktop();
      var t = wide ? clamp((vh * 0.8 - top) / (vh * 0.5), 0, 1) : clamp((vh * 0.8 - top) / (vh * 0.7), 0, 1);
      var p = taken ? 1 : wide ? t : clamp(0.3 + t * 0.85, 0, 1);
      blade.style.setProperty('--p', p.toFixed(4));
      var end = blade.offsetLeft + blade.offsetWidth * p;
      stops.forEach(function (s) { s.classList.toggle('is-on', s.offsetLeft + 24 <= end); });
      if (!wide && !taken) view.scrollLeft = clamp((t - 0.4) / 0.58, 0, 1) * (tape.offsetWidth - view.clientWidth);
    }
    var kick = function () { if (!raf) raf = requestAnimationFrame(upd); };
    /* a sideways swipe or the keyboard takes the tape; a vertical swipe is just the page scrolling */
    var sx = 0, sy = 0;
    view.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    view.addEventListener('touchmove', function (e) { var dx = Math.abs(e.touches[0].clientX - sx), dy = Math.abs(e.touches[0].clientY - sy); if (dx > 8 && dx > dy) { taken = true; kick(); } }, { passive: true });
    view.addEventListener('focus', function () { if (view.matches(':focus-visible')) { taken = true; kick(); } });
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    upd();
  })();

  /* ═════ 1 · hero video: after the page, right size, pausable; poster only with Save-Data or reduced motion ═════ */
  (function () {
    var v = $('[data-hero-video]'), btn = $('[data-hero-pause]');
    if (!v) return;
    var slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
    if (reduce || slow) return;
    var userPaused = false;
    function go() {
      v.src = new URL('../video/' + v.getAttribute(window.innerWidth < 768 ? 'data-m' : 'data-d'), here).href;
      v.addEventListener('playing', function () { v.classList.add('is-on'); if (btn) btn.hidden = false; }, { once: true });
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    if (document.readyState === 'complete') setTimeout(go, 200); else window.addEventListener('load', function () { setTimeout(go, 200); }, { once: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!v.src) return; if (es[0].isIntersecting) { if (!userPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } } else v.pause(); }).observe(v);
    if (btn) btn.addEventListener('click', function () {
      userPaused = !v.paused;
      if (v.paused) v.play(); else v.pause();
      btn.setAttribute('aria-label', userPaused ? 'Play the background video' : 'Pause the background video');
      $('use', btn).setAttribute('href', userPaused ? '#i-play' : '#i-pause');
    });
  })();

  /* lightbox: the work photos, arrows, keys and swipe; Esc returns the focus */
  var lb = null;
  function lightbox(items, start, opener) {
    if (typeof HTMLDialogElement === 'undefined' || !items.length) return;
    if (!lb) {
      lb = document.createElement('dialog');
      lb.className = 'lb';
      lb.setAttribute('aria-label', 'Photos of Talent jobs');
      lb.innerHTML = '<div class="lb__stage"><img class="lb__img" alt=""></div><div class="lb__bar"><p class="lb__cap"></p><p class="lb__count"></p></div>' +
        '<button class="lb__btn lb__close" type="button" aria-label="Close"><svg class="ic" aria-hidden="true"><use href="#i-close"></use></svg></button>' +
        '<button class="lb__btn lb__prev" type="button" aria-label="Previous photo"><svg class="ic" aria-hidden="true"><use href="#i-arrow-left"></use></svg></button>' +
        '<button class="lb__btn lb__next" type="button" aria-label="Next photo"><svg class="ic" aria-hidden="true"><use href="#i-arrow"></use></svg></button>';
      document.body.appendChild(lb);
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__stage')) lb.close(); });
      $('.lb__close', lb).addEventListener('click', function () { lb.close(); });
      $('.lb__prev', lb).addEventListener('click', function () { lb.__show(lb.__i - 1); });
      $('.lb__next', lb).addEventListener('click', function () { lb.__show(lb.__i + 1); });
      lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') lb.__show(lb.__i - 1); if (e.key === 'ArrowRight') lb.__show(lb.__i + 1); });
      lb.addEventListener('close', function () { document.body.style.overflow = ''; if (lb.__opener) lb.__opener.focus({ preventScroll: true }); });
      var sx = null;
      lb.addEventListener('pointerdown', function (e) { sx = e.clientX; });
      lb.addEventListener('pointerup', function (e) { if (sx === null) return; var d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) lb.__show(lb.__i + (d < 0 ? 1 : -1)); });
    }
    lb.__items = items; lb.__opener = opener;
    lb.__show = function (i) {
      var n = lb.__items.length; lb.__i = (i + n) % n;
      var it = lb.__items[lb.__i];
      $('.lb__img', lb).src = it.src; $('.lb__img', lb).alt = it.alt;
      $('.lb__cap', lb).textContent = it.cap; $('.lb__count', lb).textContent = (lb.__i + 1) + ' / ' + n;
    };
    lb.__show(start || 0);
    lb.showModal();
    document.body.style.overflow = 'hidden';
  }
  var wcards = $$('.wcard');
  var witems = wcards.map(function (c) {
    var img = $('img', c);
    var ss = img.getAttribute('srcset') || '';
    var big = ss.split(',').map(function (s) { return s.trim().split(' ')[0]; }).filter(Boolean).pop() || img.src;
    var cap = $('.wcard__cap', c), tag = cap ? $('.tag', cap) : null;
    var line = cap ? cap.textContent.replace(tag ? tag.textContent : '', '').replace(/\s+/g, ' ').trim() : '';
    return { src: big, alt: img.alt, cap: (tag ? tag.textContent.trim() + ' — ' : '') + line };
  });
  $$('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { lightbox(witems, +b.getAttribute('data-zoom'), b); }); });

  /* ═════ 7 · Johnny's phone: the real reel plays only near the section; pause button (WCAG 2.2.2) ═════ */
  (function () {
    var v = $('.phone__video'), btn = $('[data-phone-toggle]');
    if (!v || !('IntersectionObserver' in window)) return;
    var saveData = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
    var userPaused = false;
    function setBtn() {
      if (!btn) return;
      btn.hidden = false;
      var playing = !v.paused;
      btn.setAttribute('aria-label', playing ? 'Pause the video' : 'Play the video');
      $('use', btn).setAttribute('href', playing ? '#i-pause' : '#i-play');
    }
    function load() { if (!v.getAttribute('src')) v.src = new URL('../video/' + v.getAttribute('data-src'), here).href; }
    function play() { load(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    if (btn) {
      btn.addEventListener('click', function () { if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); } });
      v.addEventListener('play', setBtn); v.addEventListener('pause', setBtn);
      btn.hidden = false;
      setBtn();
    }
    if (reduce || saveData || navigator.webdriver) return; // stays on the poster; the button still plays it
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { if (!userPaused) play(); } else if (!v.paused) v.pause(); });
    }, { threshold: 0.35 });
    io.observe(v);
  })();

  /* ═════ 8 · reviews: one at a time ═════ */
  var qs = $$('[data-quotes] .quote'), qi = 0, qNow = $('[data-q-now]');
  function showQ(i) {
    qi = (i + qs.length) % qs.length;
    qs.forEach(function (q, k) { q.classList.toggle('is-on', k === qi); });
    if (qNow) qNow.textContent = String(qi + 1);
  }
  var qp = $('[data-q-prev]'), qn = $('[data-q-next]');
  if (qp) qp.addEventListener('click', function () { showQ(qi - 1); });
  if (qn) qn.addEventListener('click', function () { showQ(qi + 1); });
  var qsx = null, qtrack = $('.quotes__track');
  if (qtrack) {
    qtrack.addEventListener('pointerdown', function (e) { qsx = e.clientX; });
    qtrack.addEventListener('pointerup', function (e) { if (qsx === null) return; var d = e.clientX - qsx; qsx = null; if (Math.abs(d) > 50) showQ(qi + (d < 0 ? 1 : -1)); });
  }

  /* ═════ 9 · the descent: the scroll walks down the stairs, from the dark to the lit basement ═════ */
  (function () {
    var sec = $('[data-descent]');
    if (!sec) return;
    var cv = $('canvas', sec), N = 64, imgs = [], ready = 0, last = -1, raf = 0;
    var saver = navigator.connection && navigator.connection.saveData;
    if (reduce || saver || !cv.getContext || !('IntersectionObserver' in window)) { sec.classList.add('is-flat', 'is-lit'); return; }
    var ctx = cv.getContext('2d');
    function src(k) { return new URL('../img/descent/' + ('00' + k).slice(-3) + '.webp', here).href; }
    function draw(k) {
      for (var d = 0; d < N; d++) { var c = imgs[k - d] && imgs[k - d].__ok ? k - d : imgs[k + d] && imgs[k + d].__ok ? k + d : -1; if (c >= 0) { if (c !== last) { ctx.drawImage(imgs[c], 0, 0, 720, 1280); last = c; } return; } }
    }
    function upd() {
      raf = 0;
      var r = sec.getBoundingClientRect(), T = sec.offsetHeight - window.innerHeight;
      var t = clamp(-r.top / (T * 0.9), 0, 1);
      sec.classList.toggle('is-lit', t > 0.66);
      if (ready) draw(Math.round(t * (N - 1)));
    }
    var kick = function () { if (!raf) raf = requestAnimationFrame(upd); };
    function load() {
      var order = [];
      for (var st = 8; st >= 1; st /= 2) for (var k = 0; k < N; k += st) if (order.indexOf(k) < 0) order.push(k);
      order.push(N - 1);
      order.forEach(function (k) { if (imgs[k]) return; var im = new Image(); imgs[k] = im; im.decoding = 'async'; im.onload = function () { im.__ok = true; ready++; if (ready === 1) sec.classList.add('is-live'); last = -1; kick(); }; im.src = src(k); });
    }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '1600px 0px' });
    io.observe(sec);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    upd();
  })();

  /* ═════ 10 · map: the towns light up outward from Maynard; a ZIP lights its own ═════ */
  var map = $('[data-map]');
  if (map && !reduce && 'IntersectionObserver' in window && below(map)) {
    map.classList.add('is-off');
    var mio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { mio.disconnect(); map.classList.remove('is-off'); } }, { threshold: 0.3 });
    mio.observe(map);
  }
  var TOWN_ZIPS = { maynard: ['01754'], stow: ['01775'], sudbury: ['01776'], acton: ['01720'], concord: ['01742'], wayland: ['01778'], bolton: ['01740'], bedford: ['01730'], westford: ['01886'], wellesley: ['02481', '02482'], westborough: ['01581'], 'nashua-nh': ['03060', '03062', '03063', '03064'], 'manchester-nh': ['03101', '03102', '03103', '03104', '03109'], 'concord-nh': ['03301', '03303'] };
  var TOWN_NAMES = { 'nashua-nh': 'Nashua, NH', 'manchester-nh': 'Manchester, NH', 'concord-nh': 'Concord, NH' };
  var zc = $('[data-zipcheck]');
  if (zc) {
    var zcZip = '';
    zc.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('input', zc), err = $('[data-zipcheck-err]', zc), ans = $('[data-zipcheck-ans]', zc), txt = $('[data-zipcheck-text]', zc);
      var z = (input.value || '').replace(/\D/g, '');
      var ok = /^\d{5}$/.test(z);
      err.hidden = ok; input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) { ans.hidden = true; input.focus(); return; }
      zcZip = z;
      var town = Object.keys(TOWN_ZIPS).filter(function (k) { return TOWN_ZIPS[k].indexOf(z) > -1; })[0];
      var zips = (window.CS_CONFIG && window.CS_CONFIG.serviceArea && window.CS_CONFIG.serviceArea.zips) || [];
      if (map) { map.classList.toggle('has-hit', !!town); $$('[data-town]', map).forEach(function (t) { t.classList.toggle('is-hit', t.getAttribute('data-town') === town); }); }
      txt.textContent = town ? 'Yes. ' + (TOWN_NAMES[town] || town.charAt(0).toUpperCase() + town.slice(1) + ', MA') + ' is on the list.' : zips.indexOf(z) > -1 ? 'That ZIP is near the towns Talent serves. Send it and Johnny will confirm.' : 'That ZIP may be outside our usual area. Send it anyway and Johnny will tell you honestly if he can take it on.';
      ans.hidden = false;
    });
    $('[data-zipcheck-go]', zc).addEventListener('click', function (e) { e.preventDefault(); goEstimate({ zip: zcZip }); });
  }

  /* ── open now? (Maynard time: Mon–Fri 8 AM–5 PM, Sat 8 AM–1 PM) ── */
  (function () {
    var els = $$('[data-open-status]');
    if (!els.length || typeof Intl === 'undefined') return;
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ''; };
      var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      var t = (parseInt(get('hour'), 10) % 24) + parseInt(get('minute'), 10) / 60;
      var close = day >= 1 && day <= 5 ? 17 : day === 6 ? 13 : 0;
      var open = close > 0 && t >= 8 && t < close;
      var text;
      if (open) text = 'Open now · until ' + (close === 17 ? '5 PM' : '1 PM') + ' in Maynard';
      else if (close > 0 && t < 8) text = 'Opens today at 8 AM';
      else if (day >= 0 && day <= 4) text = 'Opens tomorrow at 8 AM';
      else if (day === 5) text = 'Opens Saturday at 8 AM';
      else text = 'Opens Monday at 8 AM';
      els.forEach(function (el) { el.classList.toggle('is-open', open); var tx = $('[data-open-text]', el); if (tx) tx.textContent = text; });
    } catch (_e) { /* keeps the static hours */ }
  })();

  /* ── mobile bar: after the hero form, hidden while the final form is on screen ── */
  var mbar = $('[data-mbar]');
  var heroBox = $('[data-hero-form]');
  var finalBox = $('[data-final-form]');
  if (mbar && 'IntersectionObserver' in window) {
    var pastHero = !heroBox, finalOn = false;
    var paintBar = function () { mbar.classList.toggle('is-on', pastHero && !finalOn); };
    if (heroBox) new IntersectionObserver(function (es) { es.forEach(function (e) { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; }); paintBar(); }).observe(heroBox);
    if (finalBox) new IntersectionObserver(function (es) { es.forEach(function (e) { finalOn = e.isIntersecting; }); paintBar(); }, { threshold: 0.15 }).observe(finalBox);
    paintBar();
  }

  /* ── mobile menu: focus trapped, Esc closes, focus returns to the button ── */
  var menu = $('[data-menu]');
  var toggle = $('[data-menu-toggle]');
  if (menu && toggle) {
    var main = $('#main'), footer = $('.ftr');
    var focusables = function () { return $$('a[href], button:not([disabled])', menu); };
    var open = function () {
      menu.hidden = false; doc.classList.add('menu-open'); toggle.setAttribute('aria-expanded', 'true');
      [main, footer, mbar].forEach(function (el) { if (el) el.inert = true; });
      document.body.style.overflow = 'hidden';
      var f = focusables(); if (f[1]) f[1].focus();
    };
    var close = function (back) {
      doc.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false');
      [main, footer, mbar].forEach(function (el) { if (el) el.inert = false; });
      document.body.style.overflow = '';
      menu.hidden = true;
      if (back !== false) toggle.focus();
    };
    toggle.addEventListener('click', open);
    $('[data-menu-close]', menu).addEventListener('click', function () { close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) close(); });
    menu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    $$('[data-menu-link]', menu).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href') || '';
        var id = href.indexOf('#') > -1 ? href.slice(href.indexOf('#')) : '';
        close(false);
        if (a.hasAttribute('data-go-estimate')) { e.preventDefault(); goEstimate({}); return; }
        if (id && $(id)) { e.preventDefault(); scrollToY($(id).getBoundingClientRect().top + window.scrollY - 70); }
      });
    });
  }

  /* ── motion libraries: after the page, never with reduced motion or Save-Data ── */
  function loadScript(rel, done) {
    var s = document.createElement('script');
    s.src = new URL(rel, here).href;
    s.onload = done;
    document.head.appendChild(s);
  }
  var saveData = navigator.connection && navigator.connection.saveData;
  if (!reduce && !saveData) {
    var startMotion = function () {
      loadScript('../vendor/gsap.min.js', function () {
        loadScript('../vendor/ScrollTrigger.min.js', function () {
          if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
          gsap = window.gsap;
          gsap.registerPlugin(window.ScrollTrigger);
          hasST = true;
          initReveals();
          window.ScrollTrigger.refresh();
          // sections drawn on demand (content-visibility) change the page height: keep the trigger positions true
          if ('ResizeObserver' in window) {
            var rt = 0, lastH = document.body.offsetHeight;
            new ResizeObserver(function () {
              var h = document.body.offsetHeight;
              if (Math.abs(h - lastH) < 2) return;
              lastH = h; clearTimeout(rt); rt = setTimeout(refreshST, 150);
            }).observe(document.body);
          }
        });
      });
    };
    if (document.readyState === 'complete') setTimeout(startMotion, 50); else window.addEventListener('load', function () { setTimeout(startMotion, 50); }, { once: true });
  }
})();
