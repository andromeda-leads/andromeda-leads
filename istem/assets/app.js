(function () {
  'use strict';

  /* ---------- шапка, прогресс скролла ---------- */
  var hdr = document.getElementById('hdr');
  var bar = document.getElementById('progress');
  function onScroll() {
    var top = window.pageYOffset || document.documentElement.scrollTop;
    if (hdr) { hdr.classList.toggle('small', top > 12); }
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (top / h) * 100) : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    [].forEach.call(mnav.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () {
        mnav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- появление блоков ---------- */
  var items = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- просмотр наград ---------- */
  var lb = document.getElementById('lb');
  if (lb) {
    var lbImg = lb.querySelector('img');
    var close = function () { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
    [].forEach.call(document.querySelectorAll('[data-lb]'), function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        lbImg.src = a.getAttribute('data-lb');
        lb.classList.add('open');
        lb.setAttribute('aria-hidden', 'false');
      });
    });
    lb.addEventListener('click', function (ev) {
      if (ev.target === lb || ev.target.className === 'lb-x') { close(); }
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { close(); } });
  }

  /* ---------- заявка ---------- */
  var form = document.getElementById('leadForm');
  if (form) {
    var msg = document.getElementById('formMsg');
    var t0 = Date.now();
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (form.name.value || '').trim();
      var phone = (form.phone.value || '').trim();
      var email = (form.email.value || '').trim();
      var robot = document.getElementById('robotOk');
      if (name.length < 2) { msg.className = 'msg err'; msg.textContent = 'Укажите имя.'; return; }
      if (phone.replace(/\D/g, '').length < 10) { msg.className = 'msg err'; msg.textContent = 'Проверьте номер телефона.'; return; }
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { msg.className = 'msg err'; msg.textContent = 'Проверьте адрес почты.'; return; }
      if (robot && !robot.checked) { msg.className = 'msg err'; msg.textContent = 'Отметьте, что вы не робот.'; return; }

      var body = {
        kind: 'Заявка с сайта istem',
        name: name,
        phone: phone,
        email: email,
        company: (form.company && form.company.value.trim()) || '',
        comment: (form.comment && form.comment.value.trim()) || '',
        page: 'istem · ' + location.pathname,
        hp: (form.querySelector('.lead-hp input') || {}).value || '',
        robot_ok: true,
        elapsed: Math.round((Date.now() - t0) / 1000)
      };
      var btn = form.querySelector('button[type=submit]');
      var old = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Отправляем...';
      fetch('https://agrosignal.mypetlab.org/contracts/andromeda.site-lead-api/1.0/lead?key=0bc512399e2f6838846f71c8e679dd9db9d7b847510da086463c8aeabb06b2fd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (res) {
        msg.className = 'msg ok';
        msg.textContent = 'Заявка принята. Номер ' + (res.number || res.id || 'присвоен') + '. Перезвоним в рабочее время.';
        form.reset();
        t0 = Date.now();
      }).catch(function () {
        msg.className = 'msg err';
        msg.textContent = 'Не удалось отправить. Позвоните: 8 (912) 88-13-212.';
      }).then(function () {
        btn.disabled = false;
        btn.textContent = old;
      });
    });
  }

  /* ---------- год в подвале ---------- */
  [].forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
