/* Big Island SEO — shared contact + form script */
(function () {
  'use strict';

  var AT = String.fromCharCode(64);
  var DEF = ['aW5mbw==', 'ZXlldG9hZA==', 'LmNvbQ=='];

  function d(s) { try { return window.atob(s || ''); } catch (e) { return ''; } }
  function addr(el) {
    var u = el && el.getAttribute('data-u'), h = el && el.getAttribute('data-h'), t = el && el.getAttribute('data-t');
    if (!u || !h || !t) { u = DEF[0]; h = DEF[1]; t = DEF[2]; }
    return d(u) + AT + d(h) + d(t);
  }
  var MAIN = addr(null);

  /* ---------- Email links ---------- */
  function wireEmails() {
    var links = document.querySelectorAll('.js-eml');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], m = addr(a);
      a.setAttribute('href', 'mailto:' + m);
      var t = a.querySelector('.eml-t');
      if (t && !a.hasAttribute('data-keep-text')) t.textContent = m;
    }
  }

  /* ---------- Lead forms: Lead Net ---------- */
  function leadEndpoint() { return ['https://clients', '.eyetoad.com', '/lead/', 'send.php'].join(''); }
  var LEAD_SPAM = ['viagra', 'casino', 'crypto', 'bitcoin', 'payday', 'loan offer', 'click here', 'free money', 'best rates', 'make money', 'earn extra', 'telegram', 'whatsapp group', '.ru', '.cn'];
  function hasSpam(s) {
    s = (s || '').toLowerCase();
    for (var i = 0; i < LEAD_SPAM.length; i++) if (s.indexOf(LEAD_SPAM[i]) !== -1) return true;
    return false;
  }
  function looksAutomated(s) {
    s = s || '';
    if (/[Ѐ-ӿ一-鿿؀-ۿ]/.test(s)) return true;
    if (/\b(?:https?:\/\/|www\.)/i.test(s)) return true;
    return s.length > 1500;
  }
  function addHidden(form, name, value) {
    var el = form.querySelector('input[name="' + name + '"]');
    if (!el) { el = document.createElement('input'); el.type = 'hidden'; el.name = name; form.appendChild(el); }
    el.value = value;
    return el;
  }
  function wireLeadForm(form, sel) {
    var btn = form.querySelector('[type="submit"]');
    var btnLabel = btn ? btn.textContent : '';
    var status = form.querySelector(sel.status);
    var busy = false;
    addHidden(form, '_t', String(Date.now()));
    addHidden(form, 'js_check', 'human-js-ok');
    function say(kind, msg) {
      if (!status) return;
      status.className = sel.cls + ' show ' + kind;
      status.textContent = msg;
      status.setAttribute('role', 'status');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var hp = form.querySelector('[name="_honey"]');
      if (hp && hp.value !== '') return;
      var jc = form.querySelector('[name="js_check"]');
      if (!jc || jc.value !== 'human-js-ok') return;
      if (!form.checkValidity()) { say('warn', 'Please fill in the required fields, then send again.'); if (form.reportValidity) form.reportValidity(); return; }
      var t0 = parseInt((form.querySelector('[name="_t"]') || {}).value || '0', 10);
      if (t0 && Date.now() - t0 < 4000) { say('warn', 'That went a little too fast. Give it a moment, then send again.'); return; }
      var f = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? String(el.value || '').trim() : ''; };
      var name = f('name'), email = f('email'), phone = f('phone'), message = f('message');
      var extras = [];
      for (var i = 0; i < form.elements.length; i++) {
        var el = form.elements[i];
        if (!el.name || el.type === 'submit' || el.type === 'hidden' || /^(name|email|phone|message|_honey)$/.test(el.name)) continue;
        if (el.type === 'checkbox' || el.type === 'radio') { if (!el.checked) continue; }
        var v = String(el.value || '').trim();
        if (v) extras.push(el.name.charAt(0).toUpperCase() + el.name.slice(1) + ': ' + v.slice(0, 300));
      }
      if (hasSpam(name + ' ' + message + ' ' + extras.join(' ')) || looksAutomated(name) || looksAutomated(message)) {
        say('warn', 'We could not send that. Please call 1-800-481-8638 and we will help right away.');
        return;
      }
      var data = new FormData();
      data.append('name', name.slice(0, 160));
      data.append('email', email.slice(0, 160));
      data.append('phone', phone.slice(0, 60));
      data.append('message', (message + (extras.length ? '\n\n' + extras.join('\n') : '')).slice(0, 3000));
      data.append('site', location.hostname.replace(/^www\./, ''));
      data.append('page', location.pathname.slice(0, 300));
      data.append('js_check', 'human-js-ok');
      data.append('_t', String(t0));
      busy = true;
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      fetch(leadEndpoint(), { method: 'POST', body: data, headers: { 'Accept': 'application/json' }, credentials: 'omit' })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (out) { return { ok: res.ok, out: out || {} }; }); })
        .then(function (r) {
          if (!r.ok || !r.out.ok) throw new Error('not confirmed');
          form.reset();
          say('ok', sel.thanks);
          if (btn) { btn.textContent = 'Request sent'; }
          var wrap = form.querySelector('.thanks-inline'); if (wrap) wrap.hidden = false;
        })
        .catch(function () {
          busy = false;
          if (btn) { btn.disabled = false; btn.textContent = btnLabel; }
          say('err', 'We could not confirm that arrived. Please call 1-800-481-8638 so nothing gets lost.');
        });
    });
  }

  function init() {
    wireEmails();
    var forms = document.querySelectorAll('form.bis-form');
    for (var i = 0; i < forms.length; i++) wireLeadForm(forms[i], { status: '.form-status', cls: 'form-status', thanks: 'Thank you. Your request is in and we reply within one business day. If it is urgent, call 1-800-481-8638.' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
