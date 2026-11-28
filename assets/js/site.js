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
  var mapMotion = null;
  var script = document.currentScript;
  var here = script && script.src ? script.src : window.location.href;

  var $ = function (sel, rootEl) { return (rootEl || document).querySelector(sel); };
  var $$ = function (sel, rootEl) { return Array.prototype.slice.call((rootEl || document).querySelectorAll(sel)); };
  var isDesktop = function () { return window.innerWidth >= 1024; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function scrollToY(y) { window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' }); }

  /* ── header: transparent over the dark stage, solid after it ── */
  var hdr = $('[data-hdr]');
  var hero = $('[data-hero]');
  function onScrollHeader() {
    if (!hdr) return;
    hdr.classList.toggle('is-solid', !hero || window.scrollY > 24);
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ── the carpenter's layout plate: a line every 16" with the pencil X beside each stud ── */
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  $$('[data-plate]').forEach(function (svg) {
    var g = svgEl('g', { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' }, svg);
    var W = 1200, step = 48, base = 26, n = Math.floor(W / step);
    svgEl('path', { d: 'M0 ' + base + 'H' + W, class: 'dr', pathLength: 1 }, g);
    for (var k = 0; k <= n; k++) {
      var x = k * step;
      svgEl('path', { d: 'M' + x + ' ' + (k % 4 === 0 ? 3 : 9) + 'V' + (base + 4), class: 'dr', pathLength: 1, style: '--i:' + k }, g);
      if (k < n) svgEl('path', { d: 'M' + (x + step * 0.14) + ' ' + (base - 13) + 'l' + (step * 0.16) + ' 11M' + (x + step * 0.3) + ' ' + (base - 13) + 'l' + (-step * 0.16) + ' 11', class: 'dr', pathLength: 1, style: '--i:' + k }, g);
    }
    if (reduce || !('IntersectionObserver' in window)) { svg.classList.add('in'); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { svg.classList.add('in'); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(svg);
  });

  /* ── reveals (after load, only what is still below the fold: nothing on screen blinks) ── */
  function initReveals() {
    $$('[data-reveal]').filter(below).forEach(function (group) {
      gsap.from(group.children, { y: 28, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity', scrollTrigger: { trigger: group, start: 'top 88%', once: true } });
    });
    $$('[data-reveal-title]').filter(below).forEach(function (el) {
      gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    var stamps = $$('[data-stamps] > *');
    if (stamps.length && below($('[data-stamps]'))) gsap.from(stamps, { scale: 1.14, opacity: 0, rotate: function (i) { return i % 2 ? 2 : -2; }, duration: 0.42, ease: 'back.out(2.2)', stagger: 0.1, clearProps: 'transform,opacity', scrollTrigger: { trigger: '[data-stamps]', start: 'top 92%', once: true } });
    $$('[data-boards] .board').filter(below).forEach(function (b) {
      gsap.from(b, { x: -24, opacity: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
      var marks = $$('.board__x path', b);
      gsap.fromTo(marks, { strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', delay: 0.25, scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
    });
  }

  /* ═════ the wall (hero) + step 1 are the same answer ═════ */
  var CAPS = {
    interior: [['Frame', 'Square and plumb, laid out for the finish.'], ['Rough-in', 'Wiring and plumbing go in before anything closes.'], ['Insulation', 'Every bay filled before the walls close.'], ['Drywall', 'Flat walls, ready for trim.'], ['Finish', 'Trim, cabinets, tile. Lights on.']],
    deck: [['Footings', 'Posts set first.'], ['Framing', 'The structure under the boards.'], ['Decking', 'Boards, fascia and stairs.'], ['Railing', 'Rails and balusters.'], ['Lights on', 'Ready for the evening.']]
  };
  var WALL_OF = { 'kitchen-remodeling': 'kitchen', 'bathroom-remodeling': 'bath', 'basement-finishing': 'basement', 'deck-building-and-repair': 'deck' };
  var ICON_OF = { 'kitchen-remodeling': 'i-kitchen', 'bathroom-remodeling': 'i-bath', 'basement-finishing': 'i-basement', 'deck-building-and-repair': 'i-deck', 'doors-and-small-repairs': 'i-door' };
  var NAMES = { 'kitchen-remodeling': 'Kitchen', 'bathroom-remodeling': 'Bathroom', 'basement-finishing': 'Basement', 'deck-building-and-repair': 'Deck or porch', 'doors-and-small-repairs': 'Something smaller' };

  var stageEl = $('[data-stage]');
  var tape = $('[data-tape]');
  var hudName = $('[data-hud-name]'), hudCap = $('[data-hud-cap]');
  var tapeBtns = tape ? $$('button', tape) : [];
  var heroWall = null, finalWall = null;
  var narrowHero = function () { return window.innerWidth < 1024; };

  function paintHud(n, proj) {
    var set = proj === 'deck' ? CAPS.deck : CAPS.interior;
    if (hudName) hudName.textContent = set[n][0];
    if (hudCap) hudCap.textContent = set[n][1];
    tapeBtns.forEach(function (b, k) {
      b.classList.toggle('is-done', k <= n);
      if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      $('.t', b).textContent = set[k][0];
    });
    if (tape) tape.style.setProperty('--fill', String((n + 1) / 5));
    if (stageEl) stageEl.classList.toggle('is-lit', n === 4);
  }
  if (window.TalentWall && $('[data-wall="hero"]')) {
    // the drawing is built right after the first paint (text and form first; the wall then draws itself)
    var buildHero = function () {
      heroWall = window.TalentWall.create($('[data-wall="hero"]'), { prefix: 'h', narrow: narrowHero, onStage: paintHud });
      var picked = heroForm && heroForm.querySelector('[name="service"]:checked');
      heroWall.build((picked && WALL_OF[picked.value]) || 'basement');
      if (reduce) { heroWall.setStage(4); return; }
      heroWall.setStage(0);
      var startHero = function () { setTimeout(function () { if (heroWall.cur === 0 && !heroWall.playing) heroWall.play(0); }, 400); };
      if (document.readyState === 'complete') startHero(); else window.addEventListener('load', startHero, { once: true });
    };
    requestAnimationFrame(function () { setTimeout(buildHero, 0); });
    if (tape) {
      var drag = false;
      var fromX = function (e) { var r = tape.getBoundingClientRect(); return clamp(Math.floor((e.clientX - r.left) / r.width * 5), 0, 4); };
      tape.addEventListener('pointerdown', function (e) { if (!heroWall) return; drag = true; heroWall.stop(); heroWall.setStage(fromX(e)); });
      window.addEventListener('pointermove', function (e) { if (drag) { var n = fromX(e); if (n !== heroWall.cur) heroWall.setStage(n); } });
      window.addEventListener('pointerup', function () { drag = false; });
      tapeBtns.forEach(function (b, k) { b.addEventListener('click', function () { if (!heroWall) return; heroWall.stop(); heroWall.setStage(k); }); });
      tape.addEventListener('keydown', function (e) {
        if (!heroWall || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
        e.preventDefault();
        heroWall.stop();
        heroWall.setStage(clamp(heroWall.cur + (e.key === 'ArrowRight' ? 1 : -1), 0, 4));
        tapeBtns[heroWall.cur].focus();
      });
    }
    var replay = $('[data-replay]');
    if (replay) replay.addEventListener('click', function () { if (heroWall) heroWall.choose(heroWall.proj, reduce); });
    // phones: tapping the strip builds it again
    var svgHero = $('[data-wall="hero"]');
    svgHero.addEventListener('click', function () { if (heroWall && narrowHero() && !heroWall.playing) heroWall.choose(heroWall.proj, reduce); });
    var lastW = window.innerWidth;
    window.addEventListener('resize', function () { if (heroWall && Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; heroWall.fit(); } });
  }
  function wallFor(service) {
    if (!heroWall || !service) return;
    var proj = WALL_OF[service];
    if (proj) heroWall.choose(proj, reduce);
    else heroWall.show(heroWall.proj || 'basement', 4); // "Something smaller": straight to the finish carpentry
    if (finalWall) finalWall.show(proj || finalWall.proj || 'basement', 4);
  }

  /* ═════ forms ═════ */
  var heroForm = $('#quote-hero');
  var finalForm = $('#quote-final');
  var forms = $$('form[data-cs-form]');
  function svcOf(form) { var el = form.querySelector('[name="service"]'); if (!el) return ''; if (el.tagName === 'SELECT') return el.value; var c = form.querySelector('[name="service"]:checked'); return c ? c.value : ''; }
  function one(form, name) { var el = form.querySelector('[name="' + name + '"]:checked'); return el ? el.value : ''; }

  forms.forEach(function (form) {
    var details = $('[data-details]', form);
    var sumBox = $('[data-request-summary]', form), sumText = $('[data-request-summary-text]', form), sumIcon = $('[data-ticket-icon] use', form);
    var stepEls = $$('[data-cs-step]', form);
    var nowEl = $('[data-step-now]', form);
    var needErr = $('[data-need-error]', form);

    function compose() {
      var sms = one(form, 'sms_consent');
      var parts = [];
      if (form.getAttribute('data-audience') === 'gc') parts.push('Audience: General contractor');
      if (one(form, 'size')) parts.push('Size: ' + one(form, 'size'));
      if (one(form, 'when')) parts.push('Start: ' + one(form, 'when'));
      parts.push('Text messages: ' + (sms || 'unanswered'));
      if (details) details.value = parts.join(' | ').slice(0, 1000);
      if (sumBox && sumText) {
        var zip = (form.querySelector('[name="zip"]') || {}).value || '';
        var bits = [form.getAttribute('data-audience') === 'gc' ? 'GC' : '', NAMES[svcOf(form)] || '', one(form, 'size'), one(form, 'when'), /^\d{5}$/.test(zip) ? 'ZIP ' + zip : ''].filter(Boolean);
        sumText.textContent = bits.join(' · ');
        sumBox.hidden = bits.length === 0;
        if (sumIcon) sumIcon.setAttribute('href', '#' + (ICON_OF[svcOf(form)] || 'i-basement'));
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
      var back = $('[data-cs-step="3"] [data-cs-back]', form);
      if (back) back.click();
      setTimeout(function () { var b2 = $('[data-cs-step="2"] [data-cs-back]', form); if (b2) b2.click(); }, 30);
    });
    var sync = function () {
      var vis = stepEls.filter(function (s) { return !s.hidden; })[0];
      if (!vis) return;
      var k = vis.getAttribute('data-cs-step');
      if (nowEl && /^\d$/.test(k)) nowEl.textContent = k;
      form.classList.toggle('is-done-form', k === 'done');
      compose();
    };
    if (typeof MutationObserver !== 'undefined') {
      var mo = new MutationObserver(sync);
      stepEls.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['hidden'] }); });
    }
    form.__tSync = compose;
    compose();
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
      if (e.target && e.target.name === 'service') wallFor(e.target.value);
      syncFinal();
    });
    heroForm.addEventListener('input', function (e) { if (e.target && e.target.name === 'zip') syncFinal(); });
  }

  /* the final sentence starts from what the visitor chose up top (until they touch it) */
  var finalTouched = false;
  if (finalForm) {
    finalForm.addEventListener('input', function (e) { if (e.isTrusted) finalTouched = true; });
    finalForm.addEventListener('change', function (e) {
      if (e.isTrusted) finalTouched = true;
      if (e.target && e.target.name === 'service' && finalWall) finalWall.show(WALL_OF[e.target.value] || finalWall.proj || 'basement', 4);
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
    var target = isDesktop() ? 0 : ($('.hero__stage') || heroForm).getBoundingClientRect().top + window.scrollY - 70;
    scrollToY(target);
    var wait = reduce ? 0 : Math.min(1200, 300 + window.scrollY / 4);
    setTimeout(function () {
      if (o.service && onStep1) {
        var r = heroForm.querySelector('input[name="service"][value="' + o.service + '"]');
        if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (r) wallFor(o.service);
      }
      if (o.zip) { var z = heroForm.querySelector('[name="zip"]'); if (z) { z.value = o.zip; z.dispatchEvent(new Event('input', { bubbles: true })); } }
      var focusEl = onStep1 ? (o.zip ? (heroForm.querySelector('[name="service"]:checked') ? $('[data-cs-step="1"] [data-cs-next]', heroForm) : heroForm.querySelector('[name="service"]')) : heroForm.querySelector('[name="zip"]')) : null;
      if (focusEl) focusEl.focus({ preventScroll: true });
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

  /* ═════ 9 · season: the lights come on in the basement as it scrolls in ═════ */
  (function () {
    var strip = $('[data-season]');
    if (!strip || reduce) return;
    var raf = 0;
    function upd() {
      raf = 0;
      var r = strip.getBoundingClientRect(), vh = window.innerHeight;
      var t = clamp((vh - r.top) / (vh * 0.75), 0, 1);
      strip.style.setProperty('--lit', (0.42 + 0.58 * t).toFixed(3));
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    upd();
  })();

  /* ═════ 10 · map: a chalk line snaps from Maynard to each town ═════ */
  (function () {
    var map = $('[data-map]');
    if (!map) return;
    var grid = $('.map__grid', map), lines = $('[data-map-lines]', map), hq = $('.town--hq', map);
    for (var x = 0; x <= 600; x += 50) svgEl('line', { x1: x, y1: 60, x2: x, y2: 680 }, grid);
    for (var y = 60; y <= 680; y += 50) svgEl('line', { x1: 0, y1: y, x2: 600, y2: y }, grid);
    var pos = function (g) { var m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
    var o = pos(hq), paths = [];
    $$('.town:not(.town--hq)', map).forEach(function (t) { var p = pos(t); paths.push(svgEl('path', { d: 'M' + o[0] + ' ' + o[1] + 'L' + p[0] + ' ' + p[1] }, lines)); });
    paths.push(svgEl('path', { d: 'M' + o[0] + ' ' + o[1] + 'L300 24' }, lines));
    mapMotion = function () {
      if (!below(map)) return;
      gsap.from(paths, { attr: { d: 'M' + o[0] + ' ' + o[1] + 'L' + o[0] + ' ' + o[1] }, duration: 0.7, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: map, start: 'top 75%', once: true } });
      gsap.from($$('.town:not(.town--hq) path', map), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(3)', stagger: 0.05, delay: 0.35, scrollTrigger: { trigger: map, start: 'top 75%', once: true } });
    };
  })();
  var zc = $('[data-zipcheck]');
  if (zc) zc.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('input', zc), err = $('[data-zipcheck-err]', zc), out = $('[data-zipcheck-out]', zc);
    var z = (input.value || '').replace(/\D/g, '');
    var ok = /^\d{5}$/.test(z);
    err.hidden = ok; input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok) { input.focus(); return; }
    var zips = (window.CS_CONFIG && window.CS_CONFIG.serviceArea && window.CS_CONFIG.serviceArea.zips) || [];
    if (out) out.hidden = !zips.length || zips.indexOf(z) > -1;
    goEstimate({ zip: z });
  });

  /* ═════ 12 · final: the visitor's own wall, finished and lit ═════ */
  if (window.TalentWall) {
    var fw = $('[data-wall="final"]');
    if (fw) {
      // drawn only when the section comes near, already in the project the visitor picked up top
      var buildFinal = function () {
        if (finalWall) return;
        finalWall = window.TalentWall.create(fw, { prefix: 'f', narrow: function () { return false; } });
        var s = finalForm ? svcOf(finalForm) : '';
        finalWall.show(WALL_OF[s] || (heroWall && heroWall.proj) || 'basement', 4);
      };
      if ('IntersectionObserver' in window) {
        var fio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { buildFinal(); fio.disconnect(); } }, { rootMargin: '600px 0px' });
        fio.observe(fw);
      } else buildFinal();
    }
    var tw = $('[data-wall="thanks"]');
    if (tw) { var thanks = window.TalentWall.create(tw, { prefix: 't', narrow: function () { return false; } }); thanks.show('basement', 4); }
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
          if (mapMotion) mapMotion();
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
