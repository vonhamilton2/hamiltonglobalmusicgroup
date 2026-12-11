/* Hamilton Global Music Group – website FAQ helper.
   Free, no AI service: answers come from the FAQ list below.
   Questions it can't answer are saved in the Leads Portal as a "Chat Question" (and Von gets the usual alert).
   To edit answers: change the FAQ list below. Keep answers short and true. */
(function () {
  if (window.__hgmgChat) return; window.__hgmgChat = 1;
  var cfg = window.SITE_CONFIG || {};
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var PAGES = { talent: 'talent.html', services: 'services.html', contact: 'contact.html', team: 'team.html', about: 'about.html', book: 'contact.html#book', mission: 'about.html#mission', home: './', portal: 'client/', privacy: 'legal/privacy.html' };
  function go(id, text) { var base = (document.querySelector('meta[name=hgmg-root]') || {}).content || ''; return '<a href="' + base + (PAGES[id] || ('#' + id)) + '" data-close>' + text + '</a>'; }

  var FAQ = [

    // ---------- Client help and IT support
    { w: 3, k: ['password', 'reset', 'forgot', 'log in', 'login', 'log-in', 'sign in', 'signin', 'sign-in', 'locked out', "can't get in", 'cant get in', 'access my', 'my account', 'client portal', 'portal'],
      a: 'There is no password to remember. Go to ' + go('portal', 'Client Login') + ', enter the email address Dr. Von has on file for you, and we will email you a secure one-time sign-in link. Open the newest link on the same phone or computer you requested it from. To "reset" your access, simply request a new link.' },
    { w: 3, k: ['link', 'expired', "didn't get", 'didnt get', 'did not get', 'no email', 'not receiv', 'never got', 'spam', 'junk', 'invalid', 'not working link'],
      a: 'If your sign-in email has not arrived: check your Spam, Junk or Promotions folder, then wait a minute and request a new link. Each link works once and expires after about an hour, so always use the newest one. Make sure you typed the same email we have on file. Still nothing? Leave your details below and we will help you personally.', ticket: true },
    { w: 3, k: ['change my email', 'new email', 'different email', 'wrong email', 'update my email', 'update email', 'change email'],
      a: 'Your sign-in email is set by our team for your security. Leave your name, your current email and the new one below, and we will update it for you.', ticket: true },
    { w: 3, k: ['document', 'agreement', 'contract to sign', 'sign online', 'e-sign', 'esign', 'signature', 'sign the', 'sign my'],
      a: 'Sign in to the ' + go('portal', 'client portal') + ' and open Documents. Read each agreement, type your full legal name, check the box, and submit. You can print or save a PDF copy at any time. If the artist is under 18, a parent or guardian signs too. Questions about terms? Ask Dr. Von before signing, and feel free to have your own attorney review it.' },
    { w: 3, k: ['upload', 'attach', 'send my music', 'send music', 'send file', 'file too', 'too large', 'too big'],
      a: 'Sign in to the ' + go('portal', 'client portal') + ' and open Files to upload music, photos or documents. For very large files (such as full session files or video), upload them to Google Drive, Dropbox or WeTransfer and send the link in your message to the team.' },
    { w: 3, k: ['invoice', 'billing', 'bill', 'receipt', 'refund', 'paid', 'payment'],
      a: 'Invoices come directly from Hamilton Global Music Group with the amount, due date and payment instructions. For a copy of an invoice, a receipt, or any billing question, leave your details below and the team will follow up.', ticket: true },
    { w: 3, k: ['not working', 'error', 'broken', 'blank', "won't load", 'wont load', 'not loading', 'bug', 'glitch', 'crash', 'browser', 'safari', 'chrome', 'stuck', 'frozen', 'slow'],
      a: 'Quick fixes that solve most problems: 1) refresh the page, 2) try a private or incognito window, 3) update your browser or try another one (Chrome, Safari, Edge), 4) turn off ad blockers for our site, 5) restart your phone or computer. If it still is not working, tell us your device, browser, and what you see below, and we will fix it.', ticket: true },
    { w: 3, k: ['status', 'next step', 'progress', 'my project', 'update on my', 'where are we'],
      a: 'Sign in to the ' + go('portal', 'client portal') + '. Your Overview shows your current status, your next steps, your to-do list, and a message from Dr. Von.' },
    { w: 3, k: ['privacy', 'my data', 'delete my', 'remove my', 'unsubscribe', 'stop emails'],
      a: 'You can unsubscribe from any newsletter with the link at the bottom of the email. To see, correct or delete your information, read our ' + go('privacy', 'privacy policy') + ' or leave your details below and we will take care of it.', ticket: true },
    { w: 3, k: ['human', 'real person', 'someone', 'agent', 'representative', 'customer service', 'customer support', 'support', 'help desk', 'complaint', 'speak to'],
      a: 'Our team is available ' + esc(cfg.hours || 'Monday to Friday, 9:00 AM to 5:00 PM') + ' (Central). Leave your name, email and question below and a member of the team will reach out to you personally.', ticket: true },
    { k: ['submit', 'join', 'sign', 'talent', 'audition', 'demo', 'artist', 'apply', 'roster'],
      a: 'Artists can apply through our talent pool. Share your music links, social handles, a press photo link and your goals. ' + go('talent', 'Go to the talent pool form') + '.' },
    { k: ['service', 'offer', 'help with', 'management', 'manage'],
      a: 'We offer three things: artist management, music production, and creative development (branding, content, social strategy and performance coaching). ' + go('services', 'See our services') + '.' },
    { k: ['produc', 'studio', 'record', 'mix', 'master', 'beat', 'song'],
      a: 'Our production work covers full studio production, songwriting enhancement, vocal development, mixing and mastering, and creative direction. ' + go('services', 'Read more') + '.' },
    { k: ['cost', 'price', 'fee', 'pay', 'charge', 'rate', 'how much', 'percent'],
      a: 'Every artist\'s plan is different, so we talk through scope and terms one-on-one. ' + go('contact', 'Send us a message') + ' or book a discovery call and we\'ll walk you through it.' },
    { k: ['call', 'book', 'meet', 'schedule', 'appointment', 'talk'],
      a: 'You can request a discovery call through our ' + go('contact', 'contact form') + '. Choose "Request a discovery call" and share your best times.' },
    { k: ['where', 'located', 'location', 'nashville', 'office', 'city', 'remote', 'outside'],
      a: 'We are based in ' + esc(cfg.location || 'Nashville, Tennessee') + ' and work with artists from everywhere, across every genre.' },
    { k: ['genre', 'gospel', 'r&b', 'country', 'house', 'pop', 'style'],
      a: 'We guide artists across every genre. What matters most is vision, discipline, and a desire to grow.' },
    { k: ['who', 'founder', 'owner', 'ceo', 'von', 'karen', 'team', 'leader'],
      a: 'Hamilton Global Music Group was founded by Dr. Von Hamilton II (Founder & CEO) with Dr. Karen Hamilton (Co-Founder & COO). ' + go('team', 'Meet the team') + '.' },
    { k: ['hour', 'open', 'when', 'time'],
      a: 'Our hours are ' + esc(cfg.hours || 'Monday to Friday, 9:00 AM to 5:00 PM') + ' (Central).' },
    { k: ['contact', 'email', 'phone', 'reach', 'instagram', 'social'],
      a: 'Email ' + esc(cfg.contactEmail || '') + (cfg.instagram ? ', find us on Instagram @' + esc(cfg.instagram) : '') + (cfg.facebook ? ' or <a href="' + esc(cfg.facebook) + '" target="_blank" rel="noopener">on Facebook</a>' : '') + '. You can also use our ' + go('contact', 'contact form') + '.' },
    { k: ['how long', 'response', 'hear back', 'reply'],
      a: 'Every submission is reviewed with care. Artists who align with our mission are contacted for the next phase of development.' },
    { k: ['news', 'release', 'event', 'showcase', 'update'],
      a: 'Follow us on Instagram' + (cfg.instagram ? ' @' + esc(cfg.instagram) : '') + ' for signings, releases, events and showcases.' }
  ];

  var css = '.hc-btn{position:fixed;right:20px;bottom:20px;z-index:50;width:60px;height:60px;border-radius:50%;border:1px solid #c2b397;background:#0c0b0a;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,.5)}' +
    '.hc-btn img{width:30px;height:auto}.hc-btn:focus-visible{outline:2px solid #c2b397;outline-offset:3px}' +
    '.hc{position:fixed;right:20px;bottom:92px;z-index:50;width:min(360px,calc(100vw - 32px));max-height:min(560px,calc(100vh - 120px));display:none;flex-direction:column;background:#0c0b0a;border:1px solid #3a3328;box-shadow:0 12px 40px rgba(0,0,0,.6);font:300 15px/1.55 Jost,system-ui,sans-serif;color:#f1ece2}' +
    '.hc.open{display:flex}.hc-h{padding:14px 16px;border-bottom:1px solid #2d2820;display:flex;justify-content:space-between;align-items:center}' +
    '.hc-h b{font:400 11.5px Jost,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#c2b397}.hc-x{background:none;border:0;color:#b3a994;font-size:22px;cursor:pointer;min-width:44px;min-height:44px}' +
    '.hc-log{padding:14px 16px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:10px}.hc-m{padding:10px 12px;max-width:88%}.hc-m a{color:#e9dcc0}' +
    '.hc-bot{background:#16140f;border:1px solid #2d2820;align-self:flex-start}.hc-me{background:linear-gradient(100deg,#f5ecd6,#c2b397 40%,#a18e6f);color:#0c0b0a;align-self:flex-end}' +
    '.hc-chips{display:flex;flex-wrap:wrap;gap:6px}.hc-chips button{font:400 13px Jost,sans-serif;padding:7px 10px;border:1px solid #3a3328;background:none;color:#e9dfcc;cursor:pointer}' +
    '.hc-f{display:flex;border-top:1px solid #2d2820}.hc-f input{flex:1;font:300 16px Jost,sans-serif;padding:12px;background:#100f0d;border:0;color:#f1ece2}.hc-f button{border:0;padding:0 16px;background:#c2b397;color:#0c0b0a;font:500 13px Jost,sans-serif;letter-spacing:.12em;cursor:pointer}' +
    '.hc-ask{display:grid;gap:8px}.hc-ask input,.hc-ask textarea{font:300 16px Jost,sans-serif;padding:9px;background:#100f0d;border:1px solid #3a3328;color:#f1ece2}.hc-ask button{padding:10px;border:0;background:#c2b397;color:#0c0b0a;font:500 13px Jost,sans-serif;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.className = 'hc-btn'; btn.setAttribute('aria-label', 'Chat with the Hamilton Concierge');
  btn.innerHTML = '<img src="' + ((document.querySelector('meta[name=hgmg-root]') || {}).content || '') + 'img/monogram.png" alt="">';
  var box = document.createElement('div');
  box.className = 'hc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Questions about Hamilton Global Music Group');
  box.innerHTML = '<div class="hc-h"><b>Hamilton Concierge</b><button class="hc-x" aria-label="Close">&times;</button></div>' +
    '<div class="hc-log" aria-live="polite"></div>' +
    '<form class="hc-f"><input aria-label="Type your question" placeholder="Ask a question..." maxlength="300"><button>Send</button></form>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var log = box.querySelector('.hc-log'), input = box.querySelector('input');

  function say(html, who) {
    var m = document.createElement('div'); m.className = 'hc-m ' + (who === 'me' ? 'hc-me' : 'hc-bot');
    m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  }
  function chips() {
    var c = say('', 'bot'); c.className = 'hc-chips';
    ['How do I join the talent pool?', 'What services do you offer?', 'Help signing in', 'Talk to customer support'].forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = q;
      b.onclick = function () { ask(q); }; c.appendChild(b);
    });
  }
  function answer(q) {
    var s = q.toLowerCase(), best = null, score = 0;
    FAQ.forEach(function (f) { var n = 0; f.k.forEach(function (k) { if (s.indexOf(k) > -1) n += (f.w || 1); }); if (n > score) { score = n; best = f; } });
    return best;
  }
  function ask(q) {
    say(esc(q), 'me');
    var f = answer(q);
    if (f) { say(f.a); if (!f.ticket) return; }
    var m = say((f ? '' : 'Good question. Leave your name and email and the team will get back to you personally.') + '<div class="hc-ask"><input placeholder="Your name" aria-label="Your name"><input type="email" placeholder="Your email" aria-label="Your email"><button type="button">Send my question</button></div>');
    var ins = m.querySelectorAll('input'), b = m.querySelector('button');
    b.onclick = function () {
      var name = ins[0].value.trim(), email = ins[1].value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) { ins[1].style.borderColor = '#d9774a'; ins[1].focus(); return; }
      b.disabled = true;
      var save = window.HGMG_saveLead ? window.HGMG_saveLead(f ? 'Support Request' : 'Chat Question', name, email, '', { Question: q, Page: location.pathname }) : Promise.reject();
      save.then(function () { m.innerHTML = 'Thank you' + (name ? ', ' + esc(name.split(' ')[0]) : '') + '. Your question is with the team.'; },
        function () { m.innerHTML = 'Please send your question to <a href="mailto:' + esc(cfg.contactEmail) + '">' + esc(cfg.contactEmail) + '</a> and the team will answer you there.'; });
    };
  }
  var started = false;
  function open() {
    box.classList.add('open');
    if (!started) { started = true; say('Welcome to Hamilton Global Music Group. I\'m the Hamilton Concierge. How can I help you today?'); chips(); }
    input.focus();
  }
  btn.onclick = function () { box.classList.contains('open') ? box.classList.remove('open') : open(); };
  box.querySelector('.hc-x').onclick = function () { box.classList.remove('open'); btn.focus(); };
  box.querySelector('form').onsubmit = function (e) { e.preventDefault(); var q = input.value.trim(); if (q) { input.value = ''; ask(q); } };
  log.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) box.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });
})();
