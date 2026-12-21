/* Noble Plumbing and Heating - site interactions.
   Navigation: desktop dropdowns open on hover and keyboard focus (CSS), toggle with arrow button,
   close with Escape. Mobile: hamburger menu with accordions.
   Forms: client-side validation (name, 10-digit phone, town) + inline confirmation card. */
(function () {
  var DESKTOP = '(min-width: 1280px)';
  var isDesktop = function () { return window.matchMedia(DESKTOP).matches; };
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var parents = Array.prototype.slice.call(document.querySelectorAll('.has-dropdown'));

  function setExpanded(li, open) {
    var btn = li.querySelector('.submenu-toggle');
    li.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeItem(li) {
    setExpanded(li, false);
    if (isDesktop()) li.classList.add('is-dismissed');
  }
  function closeAll(except) {
    parents.forEach(function (li) {
      if (li !== except) { setExpanded(li, false); li.classList.remove('is-dismissed'); }
    });
  }
  function isShown(li) {
    if (li.classList.contains('is-dismissed')) return false;
    if (li.classList.contains('is-open')) return true;
    return isDesktop() && li.matches(':hover, :focus-within');
  }
  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) parents.forEach(function (li) { setExpanded(li, false); li.classList.remove('is-dismissed'); });
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  parents.forEach(function (li) {
    var btn = li.querySelector('.submenu-toggle');
    if (!btn) return;
    var pointerFocus = false;
    btn.addEventListener('mousedown', function () { pointerFocus = true; setTimeout(function () { pointerFocus = false; }, 0); });

    btn.addEventListener('click', function (e) {
      var keyboard = e.detail === 0 && !pointerFocus;
      if (isDesktop() && keyboard && isShown(li) && !li.classList.contains('is-open')) {
        setExpanded(li, true);
        var first = li.querySelector('.submenu a');
        if (first) first.focus();
        return;
      }
      var shown = isShown(li);
      closeAll(li);
      li.classList.remove('is-dismissed');
      if (shown) closeItem(li); else setExpanded(li, true);
    });

    li.addEventListener('mouseleave', function () { li.classList.remove('is-dismissed'); if (isDesktop()) setExpanded(li, false); });
    li.addEventListener('focusout', function (e) {
      if (!li.contains(e.relatedTarget)) { li.classList.remove('is-dismissed'); if (isDesktop()) setExpanded(li, false); }
    });
    li.addEventListener('mouseenter', function () { if (isDesktop()) closeAll(li); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var handled = false;
    parents.forEach(function (li) {
      if (isShown(li)) {
        var hadFocus = li.contains(document.activeElement);
        closeItem(li);
        var btn = li.querySelector('.submenu-toggle');
        if (hadFocus && btn) btn.focus();
        handled = true;
      }
    });
    if (!handled && toggle && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (!isDesktop()) return;
    parents.forEach(function (li) { if (!li.contains(e.target)) { setExpanded(li, false); } });
  });

  window.matchMedia(DESKTOP).addEventListener('change', function () {
    setMenu(false);
    parents.forEach(function (li) { setExpanded(li, false); li.classList.remove('is-dismissed'); });
  });

  /* Form validation and inline confirmation */
  document.querySelectorAll('form[data-staging-form]').forEach(function (form) {
    form.setAttribute('novalidate', 'novalidate');

    function getStatusBox() {
      var box = form.querySelector('.form-feedback');
      if (!box) {
        box = document.createElement('div');
        box.className = 'form-feedback';
        box.setAttribute('role', 'status');
        box.setAttribute('aria-live', 'polite');
        form.appendChild(box);
      }
      return box;
    }

    function clearFieldErrors() {
      form.querySelectorAll('.is-invalid').forEach(function (el) {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
      });
      form.querySelectorAll('.field-error').forEach(function (el) { el.remove(); });
    }

    function setFieldError(el, msg) {
      if (!el) return;
      el.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
      var err = document.createElement('span');
      err.className = 'field-error';
      err.textContent = msg;
      var parent = el.closest('label') || el.parentElement;
      if (parent) parent.appendChild(err);
    }

    form.addEventListener('input', function (e) {
      var target = e.target;
      if (target && target.classList && target.classList.contains('is-invalid')) {
        target.classList.remove('is-invalid');
        target.removeAttribute('aria-invalid');
        var parent = target.closest('label') || target.parentElement;
        var err = parent ? parent.querySelector('.field-error') : null;
        if (err) err.remove();
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFieldErrors();
      var box = getStatusBox();
      box.className = 'form-feedback';
      box.textContent = '';

      var nameEl = form.querySelector('input[name="name"]');
      var phoneEl = form.querySelector('input[name="phone"]');
      var townEl = form.querySelector('select[name="town"]');
      var serviceEl = form.querySelector('select[name="service"]');
      var detailsEl = form.querySelector('textarea[name="details"]');

      var nameVal = nameEl ? nameEl.value.trim() : '';
      var phoneVal = phoneEl ? phoneEl.value.trim() : '';
      var phoneDigits = phoneVal.replace(/\D/g, '');
      var townVal = townEl ? townEl.value.trim() : '';
      var serviceVal = serviceEl ? serviceEl.value.trim() : '';
      var detailsVal = detailsEl ? detailsEl.value.trim() : '';

      var firstBad = null;
      if (nameEl && (nameVal.length < 2 || !/[a-zA-Z]/.test(nameVal))) {
        setFieldError(nameEl, 'Please enter your name.');
        firstBad = firstBad || nameEl;
      }
      if (!phoneEl || phoneDigits.length < 10 || phoneDigits.length > 15) {
        setFieldError(phoneEl, 'Please enter a valid 10-digit phone number (for example, 781-555-0199).');
        firstBad = firstBad || phoneEl;
      }
      if (townEl && !townVal) {
        setFieldError(townEl, 'Please select your town.');
        firstBad = firstBad || townEl;
      }

      if (firstBad) {
        box.className = 'form-feedback form-error-banner';
        box.textContent = 'Please check the highlighted fields before sending your request.';
        firstBad.focus();
        return;
      }

      var card = form.closest('.form-card') || form.parentElement;
      var confirmBox = card.querySelector('.form-confirm');
      if (!confirmBox) {
        confirmBox = document.createElement('div');
        confirmBox.className = 'form-confirm';
        confirmBox.setAttribute('role', 'status');
        confirmBox.setAttribute('aria-live', 'polite');
        form.insertAdjacentElement('afterend', confirmBox);
      }

      confirmBox.textContent = '';
      var h3 = document.createElement('h3');
      h3.textContent = 'Service request received';
      confirmBox.appendChild(h3);

      var lead = document.createElement('p');
      lead.textContent = 'Thanks, ' + nameVal + '. We have your details and will follow up at ' + phoneVal + ' to confirm timing and walk through upfront pricing.';
      confirmBox.appendChild(lead);

      var ul = document.createElement('ul');
      ul.className = 'form-confirm-summary';
      var rows = [
        ['Name', nameVal],
        ['Phone', phoneVal],
        ['Town', townVal]
      ];
      if (serviceVal) rows.push(['Service', serviceVal]);
      if (detailsVal) rows.push(['Notes', detailsVal]);
      rows.forEach(function (pair) {
        var li = document.createElement('li');
        var st = document.createElement('strong');
        st.textContent = pair[0] + ': ';
        li.appendChild(st);
        li.appendChild(document.createTextNode(pair[1]));
        ul.appendChild(li);
      });
      confirmBox.appendChild(ul);

      var urgent = document.createElement('p');
      urgent.className = 'form-confirm-urgent';
      urgent.appendChild(document.createTextNode('Need help right away? Call '));
      var a = document.createElement('a');
      a.className = 'tel-link';
      a.href = 'tel:+17813087470';
      a.textContent = '(781) 308-7470';
      urgent.appendChild(a);
      urgent.appendChild(document.createTextNode(' directly.'));
      confirmBox.appendChild(urgent);

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'form-reset-btn';
      resetBtn.textContent = 'Send another request';
      resetBtn.addEventListener('click', function () {
        form.reset();
        form.hidden = false;
        confirmBox.hidden = true;
        if (nameEl) nameEl.focus();
      });
      confirmBox.appendChild(resetBtn);

      form.hidden = true;
      confirmBox.hidden = false;
    });
  });

  /* Interactive symptom selector */
  document.querySelectorAll('[data-symptom-selector]').forEach(function (wrap) {
    var cards = wrap.querySelectorAll('.sym-card');
    var panelTitle = wrap.querySelector('[data-sym-title]');
    var panelText = wrap.querySelector('[data-sym-text]');
    var prefillBadge = wrap.querySelector('[data-sym-prefilled]');
    if (!cards.length || !panelText) return;

    function activate(btn, userInitiated) {
      cards.forEach(function (c) {
        var on = c === btn;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (panelTitle) panelTitle.textContent = btn.getAttribute('data-title') || '';
      var diag = btn.getAttribute('data-diag') || '';
      panelText.textContent = '';
      var parts = diag.split('(781) 308-7470');
      parts.forEach(function (part, idx) {
        if (part) panelText.appendChild(document.createTextNode(part));
        if (idx < parts.length - 1) {
          var a = document.createElement('a');
          a.className = 'tel-link';
          a.href = 'tel:+17813087470';
          a.textContent = '(781) 308-7470';
          panelText.appendChild(a);
        }
      });

      var form = document.querySelector('#request-service form, .quote-form');
      if (form && userInitiated) {
        var details = form.querySelector('textarea[name="details"]');
        var service = form.querySelector('select[name="service"]');
        var prefillText = btn.getAttribute('data-prefill') || '';
        var prefillService = btn.getAttribute('data-service') || '';
        if (details && prefillText) {
          details.value = prefillText;
        }
        if (service && prefillService) {
          for (var i = 0; i < service.options.length; i++) {
            if (service.options[i].value === prefillService || service.options[i].text === prefillService) {
              service.selectedIndex = i;
              break;
            }
          }
        }
        if (prefillBadge) {
          prefillBadge.hidden = false;
          prefillBadge.classList.add('is-flash');
          setTimeout(function () { prefillBadge.classList.remove('is-flash'); }, 900);
        }
      }
    }

    cards.forEach(function (btn) {
      btn.addEventListener('click', function () { activate(btn, true); });
    });
  });

  /* Interactive guide checklists */
  document.querySelectorAll('[data-checklist]').forEach(function (list) {
    var items = list.querySelectorAll('.check-item');
    var card = list.closest('.content-card');
    var progress = card ? card.querySelector('[data-check-progress]') : null;
    function update() {
      var done = 0;
      items.forEach(function (b) { if (b.getAttribute('aria-pressed') === 'true') done++; });
      if (progress) progress.textContent = done === items.length ? 'All ' + items.length + ' checked' : done + ' of ' + items.length + ' checked';
    }
    items.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', on ? 'false' : 'true');
        b.classList.toggle('is-checked', !on);
        update();
      });
    });
  });

  /* Mobile rotating carousel for How It Works (<= 900px) */
  document.querySelectorAll('[data-how-carousel]').forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-how-slide]'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-how-dot]'));
    var section = root.closest('.how-it-works') || root;
    var prevBtn = section.querySelector('[data-how-prev]');
    var nextBtn = section.querySelector('[data-how-next]');
    if (slides.length < 2) return;

    var mqMobile = window.matchMedia('(max-width: 900px)');
    var mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var current = 0;
    var timer = null;
    var paused = false;

    function show(idx) {
      current = (idx + slides.length) % slides.length;
      slides.forEach(function (el, i) {
        el.classList.toggle('is-active', i === current);
      });
      dots.forEach(function (d, i) {
        var on = i === current;
        d.classList.toggle('is-active', on);
        d.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function stopTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (!mqMobile.matches || mqReduced.matches || paused) return;
      timer = setInterval(function () {
        show(current + 1);
      }, 4500);
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); startTimer(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); startTimer(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { show(i); startTimer(); });
    });

    section.addEventListener('mouseenter', function () { paused = true; stopTimer(); });
    section.addEventListener('mouseleave', function () { paused = false; startTimer(); });
    section.addEventListener('focusin', function () { paused = true; stopTimer(); });
    section.addEventListener('focusout', function () { paused = false; startTimer(); });

    var touchStartX = null;
    root.addEventListener('touchstart', function (e) {
      paused = true;
      stopTimer();
      if (e.touches && e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (touchStartX !== null && e.changedTouches && e.changedTouches.length) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) >= 40) {
          show(dx < 0 ? current + 1 : current - 1);
        }
      }
      touchStartX = null;
      paused = false;
      startTimer();
    }, { passive: true });

    mqMobile.addEventListener('change', startTimer);
    mqReduced.addEventListener('change', startTimer);

    show(0);
    startTimer();
  });
})();
