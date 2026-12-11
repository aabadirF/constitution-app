/* Ethiopian Constitution – library of swipeable books. */
(function () {
  'use strict';

  var LANGS = [
    { code: 'om', name: 'Afaan Oromoo', short: 'OM', flag: 'oromia', sh: 162, sw: 42 },
    { code: 'am', name: 'አማርኛ · English', short: 'AM·EN', flag: 'amhara', sh: 170, sw: 46 },
    { code: 'ti', name: 'ትግርኛ', short: 'TI', flag: 'tigray', sh: 156, sw: 40 },
    { code: 'aa', name: 'Qafar Af', short: 'AA', flag: 'afar', soon: true, sh: 150, sw: 38 },
    { code: 'so', name: 'Af-Soomaali', short: 'SO', flag: 'somali', sh: 166, sw: 44 }
  ];
  var BY = {}; LANGS.forEach(function (l) { BY[l.code] = l; });
  var OPEN = { am: 'ክፈት · Open', om: 'Bani · Open', ti: 'ክፈት · Open', so: 'Fur · Open' };
  var TOC = { am: 'ማውጫ', om: 'Qabiyyee', ti: 'ትሕዝቶ', so: 'Tusmada' };
  var RIGHTCOL = { am: 'English', om: 'Afaan Oromoo', ti: 'ትግርኛ', so: 'Af-Soomaali' };
  var BOOKS = window.BOOKS;

  function sget(k, d) { try { var v = localStorage.getItem('cbook.' + k); return v === null ? d : v; } catch (e) { return d; } }
  function sset(k, v) { try { localStorage.setItem('cbook.' + k, v); } catch (e) { /* ignore */ } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(code, n) { return 'pages/' + code + '/' + n + '.webp'; }
  function $(s, r) { return (r || document).querySelector(s); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function icon(n) {
    var P = {
      back: '<path d="M15 18l-6-6 6-6"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
      zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
      prev: '<path d="M15 6l-6 6 6 6"/>', next: '<path d="M9 6l6 6-6 6"/>', shelf: '<path d="M3 20h18M5 20V6h3v14M10 20V4h3v16M15.5 20l-1.5-13 3-.5 2 13.3"/>'
    };
    return '<svg viewBox="0 0 24 24">' + P[n] + '</svg>';
  }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2500); }

  var app = document.getElementById('app');
  var state = { sel: 'am', mode: 'lib' };

  // ---------- Tiny language chooser ----------
  function chooser(current, onPick) {
    var l = BY[current];
    var wrap = document.createElement('div'); wrap.className = 'lc';
    wrap.innerHTML = '<button aria-haspopup="true" aria-label="Language"><span class="fl">' + FLAGS[l.flag]() + '</span>' + esc(l.short) + '<span class="car"></span></button>';
    var btn = wrap.firstChild, menu = null;
    function close() { if (menu) { menu.remove(); menu = null; document.removeEventListener('pointerdown', outside, true); } }
    function outside(e) { if (!wrap.contains(e.target)) close(); }
    btn.onclick = function (e) {
      e.stopPropagation();
      if (menu) { close(); return; }
      menu = document.createElement('menu');
      menu.innerHTML = LANGS.map(function (x) {
        return '<li><button data-c="' + x.code + '" class="' + (x.code === current ? 'on' : '') + '"><span class="fl">' + FLAGS[x.flag]() + '</span>' + esc(x.name) + (x.soon ? '<span class="tag">soon</span>' : '') + '</button></li>';
      }).join('');
      menu.onclick = function (ev) { var b = ev.target.closest('button[data-c]'); if (!b) return; close(); onPick(b.getAttribute('data-c')); };
      wrap.appendChild(menu);
      document.addEventListener('pointerdown', outside, true);
    };
    return wrap;
  }

  // ---------- 3D book markup ----------
  function bookHTML(code) {
    if (BY[code].soon) {
      return '<div class="b3 kraftbook"><div class="shadow"></div><div class="bk"></div><div class="sp" style="background:linear-gradient(90deg,#8a6a3e,#b9935d,#8a6a3e)"></div><div class="pe"></div>' +
        '<div class="fc"><span class="twine"></span><span class="twine2"></span><div class="label"><span class="fl">' + FLAGS.afar() + '</span><b>Qafar Af</b><em>Coming soon</em><small>በቅርቡ ይመጣል</small></div></div></div>';
    }
    return '<div class="b3"><div class="shadow"></div><div class="bk"></div><div class="sp"></div><div class="pe"></div><div class="fc" style="background-image:url(' + img(code, 1) + ')"></div></div>';
  }

  // ---------- Library ----------
  var FILL = [['#5B1F1A', 26, 150], ['#23402B', 22, 138], ['#6A4A26', 28, 158], ['#3B2A4A', 20, 132], ['#7A2E22', 24, 146]];
  function filler(i, extra) { var f = FILL[i]; return '<div class="spine filler ' + (extra || '') + '" style="--c:' + f[0] + ';--sw:' + f[1] + 'px;--sh:' + f[2] + 'px" aria-hidden="true"></div>'; }
  function spine(l) {
    return '<div class="spine lang' + (l.soon ? ' kraft' : '') + (l.code === state.sel ? ' out' : '') + '" tabindex="0" role="button" data-c="' + l.code + '" aria-label="' + esc(l.name) + '" style="--sw:' + l.sw + 'px;--sh:' + l.sh + 'px">' +
      '<span class="flag">' + FLAGS[l.flag]() + '</span><span class="ttl"><span>' + esc(l.name) + '</span></span>' + (l.soon ? '<span class="soon">SOON</span>' : '') + '</div>';
  }

  function renderLib() {
    state.mode = 'lib';
    document.title = 'Constitution of Ethiopia';
    var narrow = window.innerWidth < 420;
    var shelf = '<div class="bookend"></div>' + (narrow ? '' : filler(0)) + spine(BY.om) + filler(1) + spine(BY.am) + spine(BY.ti) + (narrow ? '' : filler(2)) + spine(BY.aa) + spine(BY.so) + filler(3) + filler(4, 'lean') + '<div class="bookend"></div>';
    var dust = ''; for (var i = 0; i < 14; i++) dust += '<i style="left:' + (25 + Math.random() * 50) + '%;top:' + (35 + Math.random() * 55) + '%;animation-delay:' + (-Math.random() * 9).toFixed(1) + 's;animation-duration:' + (7 + Math.random() * 6).toFixed(1) + 's"></i>';
    app.innerHTML = '<div class="room"><header class="top"><div class="brand">ሕገ መንግሥት <small>Constitution · 2026</small></div><div class="sp"></div></header>' +
      '<div class="lib"><div class="wall"><div class="shelf">' + shelf + '<div class="plank"></div></div></div>' +
      '<div class="stage-lib"><div class="spot"></div><div class="dust">' + (reduce ? '' : dust) + '</div>' +
      '<div class="stand" id="stand"><div class="slot"></div><div class="lectern"></div><div id="bookslot"></div></div>' +
      '<div class="cap"><div class="nm" id="bname"></div><button class="btn-open" id="open"></button><div class="hint">Tap or drag a book from the shelf · መጽሐፍ ከመደርደሪያው ይምረጡ</div></div></div></div></div>';
    $('.top', app).appendChild(chooser(state.sel, pick));
    sizeLib();
    setStand(state.sel);
    wireShelf();
    $('#open').onclick = function () { openFromStand(); };
  }

  function sizeLib() {
    var stage = $('.stage-lib'); if (!stage) return;
    var h = stage.clientHeight - 34 - 150, w = window.innerWidth - 60;
    var bh = Math.max(150, Math.min(h, 380, w / 0.707)), bw = Math.round(bh * 0.707);
    var st = $('#stand'); st.style.setProperty('--bw', bw + 'px'); st.style.setProperty('--bh', Math.round(bh) + 'px');
  }

  function setStand(code) {
    state.sel = code; sset('sel', code);
    var slot = $('#bookslot'); slot.innerHTML = bookHTML(code);
    slot.firstChild.onclick = openFromStand;
    $('#bname').textContent = BY[code].name;
    var ob = $('#open');
    ob.textContent = BY[code].soon ? 'Coming soon · በቅርቡ ይመጣል' : OPEN[code];
    ob.disabled = !!BY[code].soon;
    var lc = $('.top .lc'); if (lc) lc.replaceWith(chooser(code, pick));
  }

  function rectOf(el) { return el.getBoundingClientRect(); }

  // Fly a book between two rectangles: from shelf/ghost to stand, or back.
  function fly(code, from, to, opts) {
    opts = opts || {};
    var st = $('#stand'), bw = st.offsetWidth, bh = st.offsetHeight;
    var f = document.createElement('div'); f.className = 'fly';
    f.style.cssText = 'width:' + bw + 'px;height:' + bh + 'px;--bw:' + bw + 'px;--bh:' + bh + 'px;left:' + (to.left + to.width / 2 - bw / 2) + 'px;top:' + (to.top + to.height / 2 - bh / 2) + 'px';
    f.innerHTML = bookHTML(code);
    document.body.appendChild(f);
    var b = f.firstChild;
    var cx = from.left + from.width / 2 - (to.left + to.width / 2), cy = from.top + from.height / 2 - (to.top + to.height / 2);
    var s0 = Math.max(.12, from.height / bh), s1 = to.height / bh;
    var r0 = opts.r0 || 'rotateX(0deg) rotateY(86deg)', r1 = opts.r1 || 'rotateX(8deg) rotateY(-24deg)';
    var dur = reduce ? 1 : (opts.dur || 950);
    var outer = [
      { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(' + s0 + ')' },
      { offset: .45, transform: 'translate(' + (cx * .45) + 'px,' + (cy * .5 - 50) + 'px) scale(' + ((s0 + s1) / 2 * 1.1) + ')' },
      { offset: .82, transform: 'translate(0px,-10px) scale(' + (s1 * 1.03) + ')' },
      { transform: 'translate(0px,0px) scale(' + s1 + ')' }
    ];
    var inner = [{ transform: r0 }, { offset: .5, transform: 'rotateX(16deg) rotateY(18deg) rotateZ(-7deg)' }, { transform: r1 }];
    if (opts.reverse) { outer.reverse().forEach(function (k, i, a) { if (k.offset !== undefined) k.offset = 1 - k.offset; }); inner.reverse().forEach(function (k) { if (k.offset !== undefined) k.offset = 1 - k.offset; }); }
    var ease = 'cubic-bezier(.25,.75,.25,1)';
    var a1 = f.animate(outer, { duration: dur, easing: ease, fill: 'forwards' });
    b.animate(inner, { duration: dur, easing: ease, fill: 'forwards' });
    return a1.finished.then(function () { return f; });
  }

  var busy = false;
  function pick(code, fromRect, fromCover) {
    if (busy) return;
    if (state.mode === 'read') { switchReaderBook(code); return; }
    if (code === state.sel) { var bb = $('#bookslot .b3'); if (bb && !reduce) bb.animate([{ transform: 'rotateX(8deg) rotateY(-24deg)' }, { transform: 'rotateX(8deg) rotateY(-24deg) translateY(-14px)' }, { transform: 'rotateX(8deg) rotateY(-24deg)' }], { duration: 380, easing: 'ease-out' }); return; }
    busy = true;
    var prev = state.sel, sp = $('.spine[data-c="' + code + '"]'), prevSp = $('.spine[data-c="' + prev + '"]');
    var stand = $('#stand'), slot = $('#bookslot');
    var standR = rectOf(stand);
    if (!fromRect) { sp.classList.add('lift'); }
    var go = function () {
      var spR = fromRect || rectOf(sp);
      sp.classList.remove('lift'); sp.classList.add('out');
      slot.style.visibility = 'hidden';
      // previous book goes back to the shelf
      var back = fly(prev, prevSp.getBoundingClientRect(), standR, { reverse: true, dur: 720 }).then(function (f) { f.remove(); prevSp.classList.remove('out'); if (!reduce) prevSp.animate([{ transform: 'translateY(-22px)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 380, easing: 'ease-out' }); });
      var come = fly(code, spR, standR, fromCover ? { r0: 'rotateX(0deg) rotateY(0deg) rotateZ(-6deg)', dur: 700 } : {}).then(function (f) {
        setStand(code); slot.style.visibility = ''; f.remove();
        var nb = $('#bookslot .b3'); if (nb && !reduce) nb.animate([{ transform: 'rotateX(8deg) rotateY(-24deg) translateY(0)' }, { transform: 'rotateX(10deg) rotateY(-24deg) translateY(4px) scaleY(.985)' }, { transform: 'rotateX(8deg) rotateY(-24deg)' }], { duration: 260 });
      });
      Promise.all([back, come]).then(function () { busy = false; }, function () { busy = false; });
    };
    if (fromRect || reduce) go(); else setTimeout(go, 220);
  }

  function wireShelf() {
    Array.prototype.forEach.call(document.querySelectorAll('.spine.lang'), function (sp) {
      var code = sp.getAttribute('data-c'), down = null, ghost = null;
      sp.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(code); } };
      sp.onpointerdown = function (e) { if (busy) return; down = { x: e.clientX, y: e.clientY }; sp.setPointerCapture(e.pointerId); };
      sp.onpointermove = function (e) {
        if (!down) return;
        var dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!ghost && Math.hypot(dx, dy) > 8) {
          ghost = document.createElement('div'); ghost.className = 'ghost';
          if (BY[code].soon) { ghost.style.background = '#B9935D'; ghost.innerHTML = '<div style="position:absolute;inset:30% 15%;">' + FLAGS.afar() + '</div>'; }
          else ghost.style.backgroundImage = 'url(' + img(code, 1) + ')';
          document.body.appendChild(ghost); sp.classList.add('lift');
          if (code !== state.sel) $('#stand').classList.add('target');
        }
        if (ghost) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; }
      };
      sp.onpointerup = sp.onpointercancel = function (e) {
        if (!down) return;
        var wasDrag = !!ghost; down = null;
        $('#stand').classList.remove('target');
        if (!wasDrag) { if (e.type === 'pointerup') pick(code); return; }
        var r = $('#stand').getBoundingClientRect(), pad = 50;
        var over = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
        var gR = ghost.getBoundingClientRect(), g = ghost; ghost = null;
        if (over && e.type === 'pointerup' && code !== state.sel) { g.remove(); sp.classList.remove('lift'); pick(code, gR, true); }
        else {
          sp.classList.remove('lift');
          var sR = sp.getBoundingClientRect();
          var anim = g.animate([{ left: g.style.left, top: g.style.top, opacity: 1 }, { left: (sR.left + sR.width / 2) + 'px', top: (sR.top + sR.height / 2) + 'px', opacity: 0 }], { duration: 280, easing: 'ease-in' });
          anim.onfinish = function () { g.remove(); };
        }
      };
    });
  }

  function openFromStand() {
    var code = state.sel;
    if (BY[code].soon) { toast('Qafar Af — coming soon · በቅርቡ ይመጣል'); return; }
    var b = $('#bookslot .b3');
    if (b && !reduce) {
      busy = true;
      b.animate([{ transform: 'rotateX(8deg) rotateY(-24deg) scale(1)' }, { transform: 'rotateX(0deg) rotateY(0deg) scale(1.08)' }], { duration: 380, easing: 'ease-in-out', fill: 'forwards' })
        .finished.then(function () { busy = false; startReading(code, null, true); });
    } else startReading(code, null, true);
  }

  // ---------- Reader ----------
  var R = null; // reader state

  function startReading(code, page, fromCover) {
    var B = BOOKS[code], saved = parseInt(sget('pos.' + code, '0'), 10) || 0;
    var target = page || (saved > 2 ? saved : 2);
    target = Math.max(1, Math.min(B.pages, target));
    state.mode = 'read';
    R = { code: code, n: fromCover ? 1 : target, B: B, anim: false };
    var h = '#/read/' + code + '/' + R.n;
    if (location.hash.indexOf('#/read/') === 0) history.replaceState(null, '', h); else { history.pushState(null, '', h); state.pushed = true; }
    renderReader();
    if (fromCover && target !== 1) setTimeout(function () { turnTo(target, 1100); }, reduce ? 0 : 420);
  }

  function artAt(code, n) {
    var B = BOOKS[code], cur = null;
    if (n >= B.pre.p && (!B.arts.length || n < B.arts[0].p)) return { l: B.pre.l, h: '' };
    for (var i = 0; i < B.arts.length; i++) { if (B.arts[i].p <= n) cur = B.arts[i]; else break; }
    return cur;
  }

  function renderReader() {
    var code = R.code, B = R.B;
    document.title = BY[code].name + ' · ' + R.n;
    app.innerHTML = '<div class="room"></div><div class="reader" id="reader">' +
      '<header class="top"><button class="ib" id="r-back" aria-label="Back to shelf">' + icon('shelf') + '</button>' +
      '<div class="rtitle" id="r-title"></div><div class="sp"></div>' +
      '<button class="ib" id="r-toc" aria-label="' + esc(TOC[code]) + '">' + icon('list') + '</button>' +
      '<button class="ib" id="r-zoom" aria-label="Zoom">' + icon('zoom') + '</button></header>' +
      '<div class="desk" id="desk"><div class="bk2" id="bk2"><div class="edges"></div>' +
      '<div class="pg" id="under"><div class="dark"></div><div class="loadhint">…</div></div><div class="castshadow" id="cast"></div>' +
      '<div class="flip hidden" id="flip"><div class="face front"><div class="light"></div></div><div class="face back"></div></div></div>' +
      (sget('hinted', '') ? '' : '<div class="swipehint">Swipe to turn pages · ገጽ ለመግለጥ ያንሸራትቱ</div>') + '</div>' +
      '<footer class="bottom"><button class="ib" id="r-prev" aria-label="Previous page">' + icon('prev') + '</button>' +
      '<input type="range" id="r-range" min="1" max="' + B.pages + '" value="' + R.n + '" aria-label="Page">' +
      '<button class="ib" id="r-next" aria-label="Next page">' + icon('next') + '</button><span class="pno" id="r-pno"></span></footer></div>';
    sset('hinted', '1');
    $('#reader .top').appendChild(chooser(code, pick));
    $('#r-back').onclick = closeReader;
    $('#r-toc').onclick = openToc;
    $('#r-zoom').onclick = function () { openZoom(R.n, 'r'); };
    $('#r-prev').onclick = function () { turn(-1); };
    $('#r-next').onclick = function () { turn(1); };
    var rg = $('#r-range');
    rg.oninput = function () { $('#r-pno').textContent = rg.value + ' / ' + B.pages; };
    rg.onchange = function () { turnTo(parseInt(rg.value, 10)); };
    sizeReader();
    show(R.n);
    wireDesk();
  }

  function sizeReader() {
    var d = $('#desk'); if (!d || !R) return;
    var a = R.B.h / R.B.w, W = d.clientWidth - 48, H = d.clientHeight - 24;
    var pw = Math.min(W, H / a, 900), ph = pw * a;
    var bk = $('#bk2'); bk.style.setProperty('--pw', Math.round(pw) + 'px'); bk.style.setProperty('--ph', Math.round(ph) + 'px');
    bk.style.marginLeft = '10px';
  }

  function setBg(el, n) { el.style.backgroundImage = 'url(' + img(R.code, n) + ')'; }
  function preload(n) { [n + 1, n + 2, n - 1].forEach(function (k) { if (k >= 1 && k <= R.B.pages) { var i = new Image(); i.src = img(R.code, k); } }); }

  function show(n) {
    R.n = n;
    var u = $('#under'); setBg(u, n); $('.dark', u).style.opacity = 0;
    $('#flip').classList.add('hidden'); $('#cast').style.opacity = 0;
    $('#r-range').value = n;
    $('#r-pno').textContent = n + ' / ' + R.B.pages;
    var art = artAt(R.code, n);
    $('#r-title').innerHTML = esc(BY[R.code].name) + '<small>' + (art ? esc(art.l + (art.h ? ' · ' + art.h : '')) : '&nbsp;') + '</small>';
    document.title = BY[R.code].name + ' · ' + n;
    history.replaceState(null, '', '#/read/' + R.code + '/' + n);
    sset('pos.' + R.code, String(n));
    preload(n);
  }

  // Flip geometry: angle 0 = page lying flat on the right; -180 = turned over to the left.
  function setAngle(a, dir) {
    var f = $('#flip'), rad = a * Math.PI / 180, s = Math.abs(Math.sin(rad)), pw = $('#bk2').offsetWidth;
    f.style.transform = 'rotateY(' + a + 'deg)';
    $('.light', f).style.background = 'linear-gradient(90deg, rgba(0,0,0,' + (.28 * s).toFixed(3) + '), rgba(255,255,255,' + (.18 * s).toFixed(3) + ') 60%, rgba(0,0,0,' + (.12 * s).toFixed(3) + '))';
    var cast = $('#cast');
    if (a > -90) { cast.style.opacity = (s * .9).toFixed(3); cast.style.left = (pw * Math.cos(rad)) + 'px'; cast.style.width = (20 + 80 * s) + 'px'; }
    else cast.style.opacity = 0;
    $('#under .dark').style.opacity = (.32 * (1 - Math.abs(a) / 180) * (a > -90 ? 1 : .4)).toFixed(3);
  }

  function prepFlip(dir, target) {
    // dir 1: current page turns away revealing target; dir -1: target page comes back over current.
    var f = $('#flip'), front = $('.front', f), under = $('#under');
    if (dir > 0) { setBg(front, R.n); setBg(under, target); }
    else { setBg(front, target); setBg(under, R.n); }
    f.classList.remove('hidden');
    $('.loadhint', under).style.display = 'none';
  }

  function tween(from, to, ms, done) {
    if (reduce) { setAngle(to); done(); return; }
    var t0 = performance.now();
    function step(t) {
      var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setAngle(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else done();
    }
    requestAnimationFrame(step);
  }

  function turnTo(target, ms) {
    if (!R || R.anim || target === R.n || target < 1 || target > R.B.pages) {
      if (R && !R.anim && (target < 1 || target > R.B.pages)) bump(target < 1 ? 1 : -1);
      return;
    }
    R.anim = true;
    var dir = target > R.n ? 1 : -1;
    prepFlip(dir, target);
    var from = dir > 0 ? 0 : -180, to = dir > 0 ? -180 : 0;
    setAngle(from);
    tween(from, to, ms || 620, function () { R.anim = false; show(target); });
  }
  function turn(d) { turnTo(R.n + d); }
  function bump(d) { var b = $('#bk2'); if (b && !reduce) b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (d * 12) + 'px)' }, { transform: 'translateX(0)' }], { duration: 260 }); }

  function wireDesk() {
    var desk = $('#desk'), g = null, lastTap = 0, tapTimer = null;
    desk.onpointerdown = function (e) {
      if (R.anim || e.button > 0) return;
      g = { x: e.clientX, y: e.clientY, t: performance.now(), drag: 0, a: 0 };
      desk.setPointerCapture(e.pointerId);
    };
    desk.onpointermove = function (e) {
      if (!g) return;
      var dx = e.clientX - g.x, dy = e.clientY - g.y, pw = $('#bk2').offsetWidth;
      if (!g.drag) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        g.drag = dx < 0 ? 1 : -1;
        var target = R.n + g.drag;
        if (target < 1 || target > R.B.pages) { g.drag = 'edge'; return; }
        prepFlip(g.drag, target);
      }
      if (g.drag === 'edge') return;
      var k = Math.max(0, Math.min(1, Math.abs(dx) / (pw * 1.1)));
      g.a = g.drag > 0 ? (dx < 0 ? -180 * k : 0) : (dx > 0 ? -180 + 180 * k : -180);
      g.lastX = e.clientX; g.lastT = performance.now();
      setAngle(g.a);
    };
    desk.onpointerup = desk.onpointercancel = function (e) {
      if (!g) return;
      var gg = g; g = null;
      if (gg.drag === 'edge') { bump(e.clientX < gg.x ? -1 : 1); return; }
      if (gg.drag) {
        var dt = performance.now() - gg.t, v = (e.clientX - gg.x) / Math.max(dt, 1); // px per ms
        var target = R.n + gg.drag;
        var commit = gg.drag > 0 ? (gg.a < -70 || v < -0.45) : (gg.a > -110 || v > 0.45);
        if (e.type === 'pointercancel') commit = false;
        R.anim = true;
        var end = commit ? (gg.drag > 0 ? -180 : 0) : (gg.drag > 0 ? 0 : -180);
        tween(gg.a, end, 160 + 300 * Math.abs(end - gg.a) / 180, function () { R.anim = false; if (commit) show(target); else show(R.n); });
        return;
      }
      // tap
      var r = $('#bk2').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, now = performance.now();
      if (now - lastTap < 300) { clearTimeout(tapTimer); lastTap = 0; openZoom(R.n, fx < .5 ? 'l' : 'r'); return; }
      lastTap = now;
      var dw = desk.clientWidth, x = e.clientX - desk.getBoundingClientRect().left;
      if (x < dw * .28) { turn(-1); lastTap = 0; return; }
      if (x > dw * .72) { turn(1); lastTap = 0; return; }
      tapTimer = setTimeout(function () { $('#reader').classList.toggle('bare'); }, 300);
    };
  }

  function closeReader() {
    if (state.pushed) { state.pushed = false; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.search);
    backToShelf();
  }
  function backToShelf() {
    var code = R ? R.code : state.sel; R = null; state.sel = code;
    renderLib();
    var b = $('#bookslot .b3');
    if (b && !reduce) b.animate([{ transform: 'rotateX(0deg) rotateY(0deg) scale(1.1)', opacity: .3 }, { transform: 'rotateX(8deg) rotateY(-24deg) scale(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  function switchReaderBook(code) {
    if (BY[code].soon) { toast('Qafar Af — coming soon · በቅርቡ ይመጣል'); return; }
    if (code === R.code) return;
    var art = artAt(R.code, R.n), nb = BOOKS[code], page;
    if (R.n <= 2) page = R.n;
    else if (art && art.n) page = nb.arts[art.n - 1].p;
    else if (art) page = nb.pre.p;
    else page = Math.min(R.n, nb.pages);
    if (R.n === R.B.pages) page = nb.pages;
    var bk = $('#bk2');
    var go = function () {
      state.sel = code; sset('sel', code);
      R = { code: code, n: page, B: nb, anim: false };
      renderReader();
      var nb2 = $('#bk2'); if (!reduce) nb2.animate([{ transform: 'translateY(-60px) rotateX(18deg)', opacity: 0 }, { transform: 'translateY(0) rotateX(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    if (reduce) go(); else bk.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(70px) rotateX(-14deg)', opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).finished.then(go);
  }

  // ---------- Contents ----------
  function openToc() {
    var B = R.B, code = R.code, cur = artAt(code, R.n);
    var html = '<button class="it' + (cur && !cur.n ? ' cur' : '') + '" data-p="' + B.pre.p + '"><span class="n">§</span><span class="t">' + esc(B.pre.l) + '</span><span class="p">' + B.pre.p + '</span></button>';
    var ci = 0;
    B.arts.forEach(function (a) {
      while (ci < B.chaps.length && B.chaps[ci].a === a.n) { var c = B.chaps[ci++]; html += '<div class="ch">' + esc(c.l) + '<span>' + esc(c.h) + '</span></div>'; }
      html += '<button class="it' + (cur && cur.n === a.n ? ' cur' : '') + '" data-p="' + a.p + '"><span class="n">' + a.n + '</span><span class="t">' + esc(a.h || a.l) + '</span><span class="p">' + a.p + '</span></button>';
    });
    var sh = document.createElement('div'); sh.className = 'sheet';
    sh.innerHTML = '<div class="panel"><div class="ph"><b>' + esc(TOC[code]) + '</b><button class="ib" aria-label="Close">' + icon('x') + '</button></div><div class="list">' + html + '</div></div>';
    sh.onclick = function (e) {
      if (e.target === sh || e.target.closest('.ph .ib')) { sh.remove(); return; }
      var it = e.target.closest('.it'); if (!it) return;
      sh.remove(); turnTo(parseInt(it.getAttribute('data-p'), 10), 700);
    };
    $('#reader').appendChild(sh);
    var c = $('.it.cur', sh); if (c) c.scrollIntoView({ block: 'center' });
  }

  // ---------- Zoom (read one column at full width) ----------
  function openZoom(n, mode) {
    var code = R.code, B = R.B;
    var z = document.createElement('div'); z.className = 'zoom';
    z.innerHTML = '<div class="zt"><button class="ib" id="z-x" aria-label="Close">' + icon('x') + '</button><span class="pno" id="z-pno"></span>' +
      '<div class="seg"><button data-m="l">አማርኛ</button><button data-m="r">' + esc(RIGHTCOL[code]) + '</button><button data-m="p">▭</button></div></div>' +
      '<div class="zs" id="zs"><img id="zi" alt=""></div>' +
      '<div class="zb"><button class="ib" id="z-prev" aria-label="Previous page">' + icon('prev') + '</button><div class="sp"></div><button class="ib" id="z-next" aria-label="Next page">' + icon('next') + '</button></div>';
    $('#reader').appendChild(z);
    var zs = $('#zs', z), zi = $('#zi', z);
    function lay(keepTop) {
      var vw = zs.clientWidth;
      zi.style.width = (mode === 'p' ? Math.min(vw, 900) : Math.round(Math.min(vw - 8, 760) / 0.455)) + 'px';
      zi.style.margin = zi.offsetWidth < vw ? '0 auto' : '0';
      zs.scrollLeft = mode === 'l' ? zi.offsetWidth * 0.062 : mode === 'r' ? zi.offsetWidth * 0.488 : 0;
      if (!keepTop) zs.scrollTop = mode === 'p' ? 0 : zi.offsetWidth * 0.04;
      Array.prototype.forEach.call(z.querySelectorAll('.seg button'), function (b) { b.classList.toggle('on', b.getAttribute('data-m') === mode); });
    }
    function load(k) {
      n = k; zi.src = img(code, n); $('#z-pno', z).textContent = n + ' / ' + B.pages;
      if (zi.complete) lay(); else zi.onload = function () { lay(); };
    }
    z.querySelector('.seg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; mode = b.getAttribute('data-m'); lay(true); };
    $('#z-prev', z).onclick = function () { if (n > 1) load(n - 1); };
    $('#z-next', z).onclick = function () { if (n < B.pages) load(n + 1); };
    $('#z-x', z).onclick = function () { z.remove(); if (n !== R.n) show(n); };
    load(n);
  }

  // ---------- Routing, keys, resize ----------
  function route() {
    var m = location.hash.match(/^#\/read\/(om|am|ti|so)\/(\d+)/);
    if (m) {
      if (!R || R.code !== m[1]) { state.sel = m[1]; R = null; startReading(m[1], parseInt(m[2], 10), false); }
      return;
    }
    if (state.mode === 'read') backToShelf();
    else if (!$('.lib')) renderLib();
  }
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);
  window.addEventListener('keydown', function (e) {
    if (state.mode !== 'read' || !R || $('.zoom') || $('.sheet')) { if (e.key === 'Escape') { var o = $('.zoom') || $('.sheet'); if (o) o.remove(); } return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); turn(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); }
    else if (e.key === 'Home') turnTo(1); else if (e.key === 'End') turnTo(R.B.pages);
    else if (e.key === 'Escape') closeReader();
  });
  var rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(function () { if (state.mode === 'read') sizeReader(); else { var w = window.innerWidth < 420; if (w !== (window.__narrow)) { window.__narrow = w; renderLib(); } else sizeLib(); } }, 120);
  });
  window.__narrow = window.innerWidth < 420;

  // Default: the Amharic & English edition stands on the lectern.
  state.sel = 'am';
  var m0 = location.hash.match(/^#\/read\/(om|am|ti|so)\/(\d+)/);
  if (m0) { state.sel = m0[1]; startReading(m0[1], parseInt(m0[2], 10), false); }
  else renderLib();
})();
