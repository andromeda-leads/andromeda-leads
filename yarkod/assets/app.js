/* Сайт компании - интерактив: шапка, меню, появление блоков, аккордеон услуг,
   демо «ИИ-агент», демо «Планирование смены», анимация процесса, форма заявки */

(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- шапка: тень и полоса прокрутки ---------------- */
  var hdr = $('#hdr'), prog = $('#progress');
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    if (hdr) hdr.classList.toggle('scrolled', y > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- мобильное меню ---------------- */
  var burger = $('#burger'), nav = $('#nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (ev) {
      if (ev.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------------- появление блоков ---------------- */
  var anim = $$('.reveal').concat($$('.pstep'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    anim.forEach(function (el) { io.observe(el); });
  } else {
    anim.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- активный пункт меню ---------------- */
  var navLinks = $$('#nav a').filter(function (a) {
    return (a.getAttribute('href') || '').charAt(0) === '#';
  });
  var targets = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function markNav() {
    if (!navLinks.length) return;
    var y = (window.pageYOffset || 0) + window.innerHeight * 0.35;
    var idx = -1;
    targets.forEach(function (t, i) { if (t && t.offsetTop <= y) idx = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('on', i === idx); });
  }
  window.addEventListener('scroll', markNav, { passive: true });
  markNav();

  /* ---------------- аккордеон услуг ---------------- */
  $$('[data-acc]').forEach(function (acc) {
    acc.addEventListener('click', function (ev) {
      var q = ev.target.closest ? ev.target.closest('.acc-q') : null;
      if (!q) return;
      var item = q.parentNode;
      var wasOpen = item.classList.contains('open');
      $$('.acc-item', acc).forEach(function (it) {
        it.classList.remove('open');
        var b = $('.acc-q', it);
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------- лента: параллакс по курсору ---------------- */
  var rib = $('#ribbon');
  if (rib && !reduce && window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
    var ribImg = $('img, video', rib);
    if (ribImg) {
      rib.addEventListener('mousemove', function (ev) {
        var r = rib.getBoundingClientRect();
        var dx = (ev.clientX - r.left) / r.width - 0.5;
        var dy = (ev.clientY - r.top) / r.height - 0.5;
        ribImg.style.transform = 'scale(1.06) translate3d(' + (-dx * 12).toFixed(1) + 'px,' +
          (-dy * 12).toFixed(1) + 'px,0)';
      });
      rib.addEventListener('mouseleave', function () { ribImg.style.transform = ''; });
    }
  }

  /* ---------------- заставка: ролик ---------------- */
  var video = $('#heroVideo'), playBtn = $('#ribPlay');
  if (video && playBtn) {
    if (reduce) {
      video.removeAttribute('autoplay');
      video.pause();
      playBtn.hidden = false;
    }
    playBtn.addEventListener('click', function () {
      var p = video.play();
      if (p && p.catch) p.catch(function () { });
      playBtn.hidden = true;
    });
    video.addEventListener('play', function () {
      playBtn.hidden = true;
      if (rib) rib.classList.remove('is-paused');
    });
    video.addEventListener('pause', function () {
      if (rib) rib.classList.add('is-paused');
    });
    video.addEventListener('error', function () {
      document.documentElement.classList.add('no-video');
      playBtn.hidden = true;
    });
    var pr = video.play();
    if (pr && pr.catch) pr.catch(function () { playBtn.hidden = false; });
  }

  /* ---------------- просмотр схемы ---------------- */
  var zoomTrig = $('[data-zoom]');
  if (zoomTrig) {
    var zbox = document.createElement('div');
    zbox.className = 'zoom';
    zbox.hidden = true;
    zbox.innerHTML = '<div class="zoom-bar"><span>Карта обработки обращений · ' +
      'нажмите Esc, чтобы закрыть</span><button type="button">Закрыть</button></div>' +
      '<div class="zoom-scroll"><img alt=""></div>';
    document.body.appendChild(zbox);
    var zimg = $('.zoom-scroll img', zbox);
    var zclose = $('.zoom-bar button', zbox);
    function closeZoom() {
      zbox.hidden = true;
      document.body.style.overflow = '';
    }
    zoomTrig.addEventListener('click', function () {
      var src = $('img', zoomTrig);
      zimg.src = src.dataset.full || src.getAttribute('src');
      zimg.alt = src.getAttribute('alt') || '';
      zbox.hidden = false;
      document.body.style.overflow = 'hidden';
      zclose.focus();
    });
    zclose.addEventListener('click', closeZoom);
    zbox.addEventListener('click', function (ev) { if (ev.target === zbox) closeZoom(); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !zbox.hidden) closeZoom();
    });
  }

  /* ---------------- уведомление о cookie ---------------- */
  (function () {
    var bar = $('#cookieBar'), ok = $('#cookieOk');
    if (!bar) return;
    var KEY = 'yarkod_cookie_ok';
    var saved = null;
    try { saved = window.localStorage.getItem(KEY); } catch (e) { saved = '1'; }
    if (!saved) bar.hidden = false;
    if (ok) {
      ok.addEventListener('click', function () {
        bar.hidden = true;
        try { window.localStorage.setItem(KEY, '1'); } catch (e) { }
      });
    }
  })();

  /* ---------------- демо «ИИ-агент» ---------------- */
  var agent = $('[data-panel="agent"]');
  if (agent) {
    var A = window.YARKOD_AGENT || {};
    var feed = $('.feed', agent);
    var jEl = $('[data-journal]', agent);
    var hint = $('[data-hint]', agent);
    var mainBtn = $('[data-act="main"]', agent);
    var againBtn = $('[data-act="again"]', agent);
    var steps = $$('.step', agent);
    var tabs = $$('.tab', agent);
    var branch = 'known';
    var state = 'idle';
    var timers = [];
    var started = false;

    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    function addRow(obj, hot) {
      var row = document.createElement('div');
      row.className = 'row' + (hot ? ' hot' : '');
      row.innerHTML = '<div class="who"><span></span><span></span></div><div class="txt"></div>';
      var who = row.querySelector('.who');
      who.children[0].textContent = obj.label || '';
      who.children[1].textContent = obj.who || '';
      row.querySelector('.txt').textContent = obj.text || '';
      feed.appendChild(row);
      return row;
    }

    function setStep(n) {
      steps.forEach(function (s, i) {
        s.classList.toggle('on', i === n);
        s.classList.toggle('done', i < n);
      });
    }

    function journal(text) {
      $$('li', jEl).forEach(function (li) { li.classList.remove('on'); });
      var li = document.createElement('li');
      li.textContent = text;
      li.className = 'on';
      jEl.appendChild(li);
      return li;
    }

    function run() {
      clearTimers();
      feed.innerHTML = '';
      jEl.innerHTML = '';
      state = 'idle';
      setStep(0);
      mainBtn.disabled = true;
      mainBtn.textContent = branch === 'known' ? A.btn_ok : A.btn_ask;
      hint.textContent = A.hint || '';
      addRow(A.letter);
      later(function () {
        setStep(1);
        addRow(branch === 'known' ? A.order_known : A.order_unknown);
        journal(branch === 'known' ? A.journal.known : A.journal.check_unknown);
      }, 520);
      later(function () {
        setStep(2);
        if (branch === 'known') {
          addRow(A.draft, true);
          hint.textContent = 'Проверьте черновик и согласуйте ответ';
        } else {
          addRow(A.ask, true);
          hint.textContent = 'В заказе нет срока: вопрос уходит планировщику';
        }
        state = 'ready';
        mainBtn.disabled = false;
      }, 1150);
    }

    function approve() {
      journal(A.journal.approved);
      journal(A.journal.sent);
      setStep(3);
      state = 'done';
      mainBtn.textContent = 'Готово';
      mainBtn.disabled = true;
      hint.textContent = 'Ответ ушёл клиенту, история обращения сохранена';
    }

    mainBtn.addEventListener('click', function () {
      if (state === 'ready' && branch === 'known') { approve(); return; }
      if (state === 'ready' && branch === 'unknown') {
        state = 'asking';
        mainBtn.disabled = true;
        addRow(A.plan);
        journal(A.journal.unknown);
        journal(A.journal.planned);
        hint.textContent = 'Срок вернулся в журнал, агент готовит черновик';
        later(function () {
          addRow(A.draft, true);
          mainBtn.textContent = A.btn_ok;
          mainBtn.disabled = false;
          state = 'ready';
          hint.textContent = 'Проверьте черновик и согласуйте ответ';
        }, 700);
        return;
      }
    });

    againBtn.addEventListener('click', run);

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        branch = t.getAttribute('data-branch');
        tabs.forEach(function (o) {
          o.classList.toggle('on', o === t);
          o.setAttribute('aria-selected', o === t ? 'true' : 'false');
        });
        run();
      });
    });

    if ('IntersectionObserver' in window) {
      var aio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !started) { started = true; run(); }
        });
      }, { threshold: 0.3 });
      aio.observe(agent);
    } else { run(); }
  }

  /* ---------------- демо «Планирование смены» ---------------- */
  var plan = $('[data-panel="plan"]');
  if (plan) {
    var P = window.YARKOD_PLAN || {};
    var planTotal = parseInt(plan.getAttribute('data-plan'), 10) || 240;
    var caps = (plan.getAttribute('data-caps') || '160,160').split(',').map(Number);
    var loads0 = (plan.getAttribute('data-loads') || '120,120').split(',').map(Number);
    var posts = $$('.post', plan);
    var kpi = {
      plan: $('[data-kpi="plan"]', plan),
      placed: $('[data-kpi="placed"]', plan),
      left: $('[data-kpi="left"]', plan)
    };
    var stopBtn = $('[data-act="stop"]', plan);
    var resetBtn = $('[data-act="reset"]', plan);
    var note = $('[data-note]', plan);

    function tween(el, from, to, dur) {
      if (!el) return;
      var t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        var v = Math.round(from + (to - from) * (k < 0.5 ? 2 * k * k : -1 + (4 - 2 * k) * k));
        el.textContent = v;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function render(loads, changed) {
      var placed = 0;
      posts.forEach(function (post, i) {
        var load = loads[i], cap = caps[i];
        var pct = Math.round((load / cap) * 100);
        placed += load;
        $('.bar i', post).style.width = pct + '%';
        $('[data-val]', post).textContent = load + ' из ' + cap;
        $('[data-pct]', post).textContent = pct + '%';
        post.classList.toggle('off', load === 0);
        post.classList.toggle('changed', !!changed && changed[i]);
        var st = $('[data-state]', post);
        st.textContent = load === 0 ? 'остановлен' : (changed && changed[i] ? 'догружен' : '');
      });
      tween(kpi.placed, parseInt(kpi.placed.textContent, 10) || 0, placed, 600);
      tween(kpi.left, parseInt(kpi.left.textContent, 10) || 0, planTotal - placed, 600);
    }

    function reset() {
      render(loads0, null);
      stopBtn.hidden = false;
      resetBtn.hidden = true;
      note.textContent = P.note_ok || '';
    }

    stopBtn.addEventListener('click', function () {
      var loads = loads0.slice();
      var stopped = loads.length - 1;
      var free = caps[0] - loads[0];
      var move = Math.max(0, Math.min(free, loads[stopped]));
      loads[0] += move;
      loads[stopped] = 0;
      var placed = loads.reduce(function (a, b) { return a + b; }, 0);
      var changed = loads.map(function (v, i) { return i === stopped || (i === 0 && move > 0); });
      render(loads, changed);
      stopBtn.hidden = true;
      resetBtn.hidden = false;
      note.textContent = (P.note_stop || '')
        .replace('{move}', move)
        .replace('{left}', planTotal - placed);
    });

    resetBtn.addEventListener('click', reset);
    render(loads0, null);
  }

  /* ---------------- раскрыть направление из ссылки ---------------- */
  (function () {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var item = document.getElementById(h);
    if (!item || !item.classList.contains('acc-item')) return;
    var q = $('.acc-q', item);
    if (q && item.className.indexOf('open') < 0) {
      $$('.acc-item', $('[data-acc]') || document).forEach(function (it) {
        it.classList.remove('open');
        var b = $('.acc-q', it);
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      item.classList.add('open');
      q.setAttribute('aria-expanded', 'true');
    }
  })();

  /* ---------------- форма заявки ---------------- */
  var form = $('#leadForm');
  if (form) {
    var t0 = Date.now();
    var msg = $('.msg', form);
    var val = function (n) {
      var el = form.querySelector('[name="' + n + '"]');
      return el ? String(el.value || '').trim() : '';
    };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = $('button[type="submit"]', form);
      var name = val('name');
      var phone = val('phone');
      var email = val('email');
      var dir = val('direction');
      var task = val('task');
      if (name.length < 2) { msg.className = 'msg err'; msg.textContent = 'Укажите имя'; return; }
      if (phone.replace(/\D/g, '').length < 10) {
        msg.className = 'msg err'; msg.textContent = 'Укажите телефон'; return;
      }
      if (email && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) {
        msg.className = 'msg err'; msg.textContent = 'Проверьте адрес почты'; return;
      }
      var robot = $('.lead-check', form);
      if (robot && !robot.checked) {
        msg.className = 'msg err'; msg.textContent = 'Отметьте, что вы не робот'; return;
      }
      var hp = $('.lead-hp input', form);
      var body = {
        kind: 'Заявка с сайта',
        name: name,
        phone: phone,
        email: email,
        company: val('company'),
        comment: [dir ? 'Направление: ' + dir : '', task].filter(Boolean).join('\n'),
        page: 'yarkod · ' + location.pathname,
        hp: hp ? hp.value : '',
        robot_ok: true,
        elapsed: Math.round((Date.now() - t0) / 1000)
      };
      btn.disabled = true;
      var old = btn.innerHTML;
      btn.textContent = 'Отправляем';
      msg.className = 'msg';
      msg.textContent = '';
      fetch('https://agrosignal.mypetlab.org/contracts/andromeda.site-lead-api/1.0/lead?key=0bc512399e2f6838846f71c8e679dd9db9d7b847510da086463c8aeabb06b2fd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.json().catch(function () { return {}; });
      }).then(function (res) {
        msg.className = 'msg ok';
        msg.textContent = 'Заявка принята, номер ' + (res.number || res.id || 'присвоен') +
          '. Свяжемся в рабочее время';
        form.reset();
      }).catch(function () {
        msg.className = 'msg err';
        msg.textContent = 'Не удалось отправить. Попробуйте ещё раз или напишите нам';
      }).then(function () {
        btn.disabled = false;
        btn.innerHTML = old;
      });
    });
  }
})();
