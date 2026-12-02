(function () {
  var d = document;
  var nag = d.getElementById('nag'), burger = d.getElementById('burger'), menu = d.getElementById('menu'), mob = d.getElementById('mob');
  var rok = d.getElementById('rok'); if (rok) rok.textContent = new Date().getFullYear();

  function onScroll() { if (!nag.classList.contains('staly')) nag.classList.toggle('pelny', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  function zamknij() { menu.classList.remove('otw'); nag.classList.remove('menu-otw'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Otwórz menu'); }
  burger.addEventListener('click', function () {
    var otw = !menu.classList.contains('otw');
    menu.classList.toggle('otw', otw); nag.classList.toggle('menu-otw', otw);
    burger.setAttribute('aria-expanded', otw ? 'true' : 'false');
    burger.setAttribute('aria-label', otw ? 'Zamknij menu' : 'Otwórz menu');
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') zamknij(); });

  // dolny pasek na telefonie po minięciu pierwszego ekranu
  function mobStan() { var w = window.scrollY > window.innerHeight * 0.75; mob.classList.toggle('widac', w); d.body.classList.toggle('mob-on', w); }
  window.addEventListener('scroll', function () { window.requestAnimationFrame(mobStan); }, { passive: true }); mobStan();

  function przeciagaj(tor) {
    var start = null, sx = 0, moved = false;
    tor.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; start = e.clientX; sx = tor.scrollLeft; moved = false; });
    window.addEventListener('pointermove', function (e) { if (start === null) return; var dx = e.clientX - start; if (Math.abs(dx) > 4) { moved = true; tor.classList.add('ciag'); } tor.scrollLeft = sx - dx; });
    window.addEventListener('pointerup', function () {
      if (start === null) return; start = null; if (!moved) return; tor.classList.remove('ciag');
      var krok = tor.firstElementChild ? tor.firstElementChild.getBoundingClientRect().width : tor.clientWidth;
      var gap = parseFloat(getComputedStyle(tor).columnGap) || 0;
      tor.scrollTo({ left: Math.round(tor.scrollLeft / (krok + gap)) * (krok + gap), behavior: 'smooth' });
    });
    tor.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  [].forEach.call(d.querySelectorAll('[data-kar]'), function (k) {
    var tor = k.querySelector('.kar-tor'), licz = k.querySelector('.kar-licz b'), p = k.querySelector('.kar-p'), n = k.querySelector('.kar-n'), ile = tor.children.length;
    function odswiez() { var i = Math.round(tor.scrollLeft / Math.max(1, tor.clientWidth)); licz.textContent = Math.min(ile, i + 1); p.disabled = i <= 0; n.disabled = i >= ile - 1; }
    p.addEventListener('click', function () { tor.scrollBy({ left: -tor.clientWidth, behavior: 'smooth' }); });
    n.addEventListener('click', function () { tor.scrollBy({ left: tor.clientWidth, behavior: 'smooth' }); });
    tor.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); n.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); p.click(); } });
    tor.addEventListener('scroll', function () { window.requestAnimationFrame(odswiez); }, { passive: true });
    przeciagaj(tor); odswiez();
  });

  var pas = d.getElementById('teren');
  if (pas) {
    przeciagaj(pas);
    var bt = d.querySelectorAll('[data-pas]');
    function stan() { bt[0].disabled = pas.scrollLeft < 4; bt[1].disabled = pas.scrollLeft + pas.clientWidth >= pas.scrollWidth - 4; }
    [].forEach.call(bt, function (b) { b.addEventListener('click', function () { pas.scrollBy({ left: +b.dataset.pas * pas.clientWidth * 0.75, behavior: 'smooth' }); }); });
    pas.addEventListener('scroll', function () { window.requestAnimationFrame(stan); }, { passive: true }); stan();
  }

  // zakładki galerii
  var tabs = [].slice.call(d.querySelectorAll('.gal-tabs [role="tab"]'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); d.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    });
  });

  // powiększanie zdjęć (galeria w obrębie jednej grupy)
  var lb = d.getElementById('lb');
  if (lb) {
    var img = lb.querySelector('img'), opis = lb.querySelector('.lb-l'), lista = [], i = 0, ost = null;
    function pokaz(k) { i = (k + lista.length) % lista.length; var a = lista[i]; img.src = a.getAttribute('href'); img.alt = a.querySelector('img').alt; opis.textContent = a.querySelector('img').alt + '  ' + (i + 1) + ' / ' + lista.length; }
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-lb]'); if (!a) return;
      e.preventDefault(); ost = a; lista = [].slice.call(d.querySelectorAll('a[data-lb="' + a.dataset.lb + '"]'));
      pokaz(lista.indexOf(a)); lb.hidden = false; d.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus();
    });
    function zamk() { lb.hidden = true; d.body.style.overflow = ''; if (ost) ost.focus(); }
    lb.querySelector('.lb-x').addEventListener('click', zamk);
    lb.querySelector('.lb-p').addEventListener('click', function () { pokaz(i - 1); });
    lb.querySelector('.lb-n').addEventListener('click', function () { pokaz(i + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) zamk(); });
    d.addEventListener('keydown', function (e) { if (lb.hidden) return; if (e.key === 'Escape') zamk(); if (e.key === 'ArrowLeft') pokaz(i - 1); if (e.key === 'ArrowRight') pokaz(i + 1); });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) pokaz(i + (dx < 0 ? 1 : -1)); tx = null; });
  }

  // formularz: wysyłka do formularz.php (na serwerze strony); w podglądzie bez PHP komunikat zastępczy
  var TF = ['Formularz zacznie wysyłać wiadomości po uruchomieniu strony na zielonaprzystan.net. Do tego czasu prosimy o telefon: 531 334 576 albo e-mail: biuro@zielonaprzystan.net.', 'Prosimy uzupełnić pola oznaczone gwiazdką i zaznaczyć zgodę.', 'Wysyłanie...'];
  var form = d.getElementById('form');
  if (form) {
    var ts = form.querySelector('[name="ts"]'); if (ts) ts.value = Date.now();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inf = form.querySelector('.form-info'), btn = form.querySelector('[type="submit"]');
      function info(t, k) { inf.textContent = t; inf.className = 'form-info ' + (k || ''); inf.hidden = false; }
      if (!form.checkValidity()) { info(TF[1], 'blad'); var zle = form.querySelector(':invalid'); if (zle) zle.focus(); return; }
      btn.disabled = true; info(TF[2], '');
      fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { info(j.msg, j.ok ? 'ok' : 'blad'); if (j.ok) { form.reset(); if (ts) ts.value = Date.now(); } })
        .catch(function () { info(TF[0], 'blad'); })
        .then(function () { btn.disabled = false; });
    });
  }

  // mapa Google po zgodzie
  var zgoda = null; try { zgoda = localStorage.getItem('zp-zgoda'); } catch (e) {}
  function mapa() {
    var m = d.querySelector('.mapa[data-src]'); if (!m) return;
    var f = d.createElement('iframe'); f.src = m.dataset.src; f.title = 'Mapa dojazdu do Zielonej Przystani'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    var z = m.querySelector('.mapa-z'); if (z) z.remove(); m.appendChild(f); m.removeAttribute('data-src');
  }
  if (zgoda === 'all') mapa();
  [].forEach.call(d.querySelectorAll('[data-mapa]'), function (b) { b.addEventListener('click', mapa); });

  var cookie = d.getElementById('cookie');
  if (!zgoda && cookie) {
    var pokazC = function () { if (window.scrollY > 150) { cookie.hidden = false; window.removeEventListener('scroll', pokazC); } };
    window.addEventListener('scroll', pokazC, { passive: true });
    cookie.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return;
      try { localStorage.setItem('zp-zgoda', b.dataset.c); } catch (er) {}
      cookie.hidden = true; if (b.dataset.c === 'all') mapa();
    });
  }
})();
