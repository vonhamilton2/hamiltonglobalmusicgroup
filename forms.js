/* Handles every form.lead-form and the booking calendar. Settings come from site-config.js.
   With the Leads Portal connected, a submission is saved there and Von gets an email alert.
   Without it (or if saving fails), the visitor's email app opens with the message ready to send. */
(function () {
  var cfg = window.SITE_CONFIG || {};

  // ---------- Booking calendar ----------
  var slot = document.getElementById('booking-slot');
  if (slot) {
    if (cfg.bookingEmbedUrl) {
      slot.innerHTML = '<iframe src="' + cfg.bookingEmbedUrl + '" title="Book a discovery call with Hamilton Global Music Group" loading="lazy"></iframe>' +
        (cfg.bookingUrl ? '<p class="note">Calendar not loading? <a href="' + cfg.bookingUrl + '" target="_blank" rel="noopener">Open it in a new tab</a>.</p>' : '');
      document.documentElement.classList.add('has-calendar');
    } else if (cfg.bookingUrl) {
      slot.innerHTML = '<p class="note">Pick a time that works for you. Your confirmation email will include the call details.</p>' +
        '<a class="btn b1" href="' + cfg.bookingUrl + '" target="_blank" rel="noopener">See available times</a>';
      document.documentElement.classList.add('has-calendar');
    }
  }

  // ---------- Saving a lead ----------
  function labelFor(form, el) {
    var lab = el.id && form.querySelector('label[for="' + el.id + '"]');
    return lab ? lab.childNodes[0].textContent.replace(/\s*\*\s*$/, '').trim() : el.name;
  }

  // Exposed for chat.js as well.
  var LOADED = Date.now();
  // Spam guard: bots fill the hidden "website" field or submit within two seconds of the page opening.
  // They get a normal "thank you" but nothing is saved.
  window.HGMG_isBot = function (form) {
    var hp = form && form.querySelector('input[name="hp_website"]');
    return (hp && hp.value.trim() !== '') || (Date.now() - LOADED < 2000);
  };
  function addTrap(form) {
    if (!form || form.querySelector('input[name="hp_website"]')) return;
    var w = document.createElement('div');
    w.setAttribute('aria-hidden', 'true');
    w.style.cssText = 'position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden';
    w.innerHTML = '<label>Leave this empty<input type="text" name="hp_website" tabindex="-1" autocomplete="off" data-hp="1"></label>';
    form.appendChild(w);
  }
  document.querySelectorAll('form.lead-form, #nf').forEach(addTrap);

  window.HGMG_saveLead = function (kind, name, email, phone, details) {
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.crypto || !crypto.randomUUID) return Promise.reject(new Error('not connected'));
    var id = crypto.randomUUID();
    var h = { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json' };
    var row = { id: id, kind: kind, name: name || null, email: email, phone: phone || null, details: details || {} };
    return fetch(cfg.supabaseUrl + '/rest/v1/leads', { method: 'POST', headers: Object.assign({ Prefer: 'return=minimal' }, h), body: JSON.stringify(row) })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        fetch(cfg.supabaseUrl + '/functions/v1/notify', { method: 'POST', headers: h, body: JSON.stringify({ id: id }) }).catch(function () {});
        return true;
      });
  };

  function mailto(kind, lines) {
    window.location.href = 'mailto:' + (cfg.contactEmail || '') + '?subject=' + encodeURIComponent(kind + ' from the website') +
      '&body=' + encodeURIComponent(lines.join('\n\n'));
  }

  document.querySelectorAll('form.lead-form').forEach(function (form) {
    var msg = form.querySelector('.done');
    var btn = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll('input,textarea').forEach(function (el) { el.style.borderColor = ''; });
      form.querySelectorAll('[required]').forEach(function (el) {
        var ok = el.value.trim() && (el.type !== 'email' || /^\S+@\S+\.\S+$/.test(el.value.trim()));
        if (!ok) { el.style.borderColor = '#d9774a'; bad = bad || el; }
      });
      if (bad) { bad.focus(); msg.textContent = 'Please fill in the starred fields.'; msg.classList.add('show'); return; }

      var kind = form.dataset.kind, name = '', email = '', phone = '', details = {}, lines = [];
      form.querySelectorAll('input,textarea,select').forEach(function (el) {
        if (el.dataset.hp) return;
        var v = el.value.trim(); if (!v) return;
        var k = labelFor(form, el);
        lines.push(k + ': ' + v);
        if (el.dataset.role === 'name') name = v;
        else if (el.dataset.role === 'email') email = v;
        else if (el.dataset.role === 'phone') phone = v;
        else details[k] = v;
      });

      btn.disabled = true; btn.textContent = 'Sending...';
      (window.HGMG_isBot(form) ? Promise.resolve(true) : window.HGMG_saveLead(kind, name, email, phone, details)).then(function () {
        form.reset();
        var topic = details.Topic || details["What's this about?"] || '';
        var range = (cfg.priceRanges || {})[topic] || '';
        msg.textContent = 'Thank you, ' + (name.split(' ')[0] || 'friend') + '. We received your ' + kind.toLowerCase() + ' and will be in touch.';
        if (topic && cfg.priceRanges && topic in cfg.priceRanges) {
          var r = document.createElement('span'); r.className = 'range';
          r.textContent = range
            ? 'For ' + topic.toLowerCase() + ', investment typically starts in the range of ' + range + '. Every artist is different, so Dr. Von Hamilton will contact you to discuss your goals and confirm your exact quote. You can also reach him at ' + cfg.contactEmail + '.'
            : 'Pricing depends on your goals. Dr. Von Hamilton will contact you to discuss your needs and share a quote. You can also reach him at ' + cfg.contactEmail + '.';
          msg.appendChild(r);
        }
      }, function () {
        msg.textContent = 'Your email app should open with your message ready to send. If it does not, email ' + cfg.contactEmail + ' directly.';
        mailto(kind, lines);
      }).then(function () {
        msg.classList.add('show'); btn.disabled = false; btn.textContent = btn.dataset.label;
      });
    });
    if (btn) btn.dataset.label = btn.textContent;
  });

  // ---------- Privacy-friendly visit counter (no cookies, no IP, no personal details) ----------
  (function () {
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || navigator.webdriver || !/hamiltonglobalmusicgroup\.com$/.test(location.hostname)) return;
    var ref = '';
    try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h && !/hamiltonglobalmusicgroup\.com$/.test(h)) ref = h.slice(0, 120); } } catch (e) {}
    var row = { path: (location.pathname || '/').slice(0, 200), ref: ref || null, device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop' };
    try {
      fetch(cfg.supabaseUrl + '/rest/v1/page_views', { method: 'POST', keepalive: true,
        headers: { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).catch(function () {});
    } catch (e) {}
  })();
})();
