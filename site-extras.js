/* Header tools for the portfolio: "request a project" form + share button.
   Added Dec 13. Kept in its own file so the existing site-v2.js behaviour is untouched. */
(function () {
  'use strict';

  var WA_NUMBER = '201021771120';

  function $(id) { return document.getElementById(id); }
  function digits(v) { return (v || '').replace(/[^0-9]/g, ''); }

  /* ---------- small toast ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }

  /* ---------- share ---------- */
  var shareBtn = $('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var payload = {
        title: 'Islam Osama — Front-End Developer',
        text: 'Islam Osama builds fast, bilingual websites and storefronts.',
        url: url
      };
      if (navigator.share) {
        navigator.share(payload).catch(function (err) {
          if (err && err.name === 'AbortError') return; /* the visitor closed the share sheet */
          copyLink(url);
        });
        return;
      }
      copyLink(url);
    });
  }

  function copyLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () { toast('تم نسخ الرابط'); },
        function () { legacyCopy(url); }
      );
      return;
    }
    legacyCopy(url);
  }

  function legacyCopy(url) {
    var ta = document.createElement('textarea');
    ta.value = url;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    toast(ok ? 'تم نسخ الرابط' : 'الرابط: ' + url);
  }

  /* ---------- request-a-project form ---------- */
  var form = $('request-form');
  if (!form) return;

  var done = $('req-done'),
      waLink = $('req-wa-link'),
      errBox = $('req-error'),
      again = $('req-again'),
      fields = {
        name: $('req-name'),
        phone: $('req-phone'),
        email: $('req-email'),
        project: $('req-project'),
        details: $('req-details')
      };

  if (!fields.name || !fields.phone || !fields.details) return;

  function mark(input, bad) {
    if (!input) return;
    if (bad) {
      input.classList.add('bad');
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.classList.remove('bad');
      input.removeAttribute('aria-invalid');
    }
  }

  function buildMessage(d) {
    var out = ['طلب مشروع جديد من البورتفوليو', ''];
    out.push('الاسم: ' + d.name);
    out.push('التليفون: ' + d.phone);
    if (d.email) out.push('الإيميل: ' + d.email);
    if (d.project) out.push('المشروع: ' + d.project);
    out.push('', 'التفاصيل:', d.details);
    out.push('', 'من الصفحة: ' + location.href.split('#')[0]);
    return out.join('\n');
  }

  /* gentle reveal when the request section comes into view (skipped if the visitor asked for less motion) */
  var wantsLessMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!wantsLessMotion && 'IntersectionObserver' in window) {
    var group = [].slice.call(document.querySelectorAll('#request .sec-head, #request .sub, #request .req-form'));
    group.forEach(function (el, i) {
      el.classList.add('xr');
      el.style.transitionDelay = (i * 70) + 'ms';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    group.forEach(function (el) { io.observe(el); });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (errBox) { errBox.hidden = true; errBox.textContent = ''; }

    var d = {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      email: fields.email.value.trim(),
      project: fields.project.value.trim(),
      details: fields.details.value.trim()
    };

    var problem = '', firstBad = null;
    if (d.name.length < 2) { problem = 'اكتب اسمك الأول.'; firstBad = fields.name; }
    else if (digits(d.phone).length < 8) { problem = 'رقم التليفون مش كامل.'; firstBad = fields.phone; }
    else if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) { problem = 'الإيميل مش مظبوط.'; firstBad = fields.email; }
    else if (d.details.length < 10) { problem = 'اكتب سطرين عن المشروع.'; firstBad = fields.details; }

    [fields.name, fields.phone, fields.email, fields.details].forEach(function (i) { mark(i, false); });

    if (problem) {
      mark(firstBad, true);
      if (errBox) { errBox.textContent = problem; errBox.hidden = false; }
      if (firstBad) firstBad.focus();
      return;
    }

    var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildMessage(d));
    if (waLink) waLink.href = url;
    window.open(url, '_blank', 'noopener');

    form.hidden = true;
    if (done) {
      done.hidden = false;
      done.classList.add('on');
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  if (again) {
    again.addEventListener('click', function () {
      if (done) { done.hidden = true; done.classList.remove('on'); }
      form.hidden = false;
      form.reset();
      [fields.name, fields.phone, fields.email, fields.details].forEach(function (i) { mark(i, false); });
      if (errBox) { errBox.hidden = true; errBox.textContent = ''; }
      var target = $('request');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      fields.name.focus({ preventScroll: true });
    });
  }
})();
