"""Extra pages: branded 404 (page not found) and newsletter unsubscribe. Called at the end of build_pages.py."""
import os

NF = """<section class="band explore"><div class="wrap">
  <p class="label">Page not found</p>
  <h2>This page has <em>moved or never existed.</em></h2>
  <p class="plede" style="margin:12px auto 0;max-width:36em">The link may be old or mistyped. Here are the best places to go next.</p>
  <div class="tiles">
    <a class="tile" href="./"><span class="orn" aria-hidden="true"></span><h3>Home</h3><p>Start at the beginning.</p><b>Go home</b></a>
    <a class="tile" href="services.html"><span class="orn" aria-hidden="true"></span><h3>Services</h3><p>Management, production, and creative development.</p><b>See services</b></a>
    <a class="tile" href="blog.html"><span class="orn" aria-hidden="true"></span><h3>Blog</h3><p>Industry insight for artists.</p><b>Read the blog</b></a>
    <a class="tile" href="contact.html"><span class="orn" aria-hidden="true"></span><h3>Contact</h3><p>Questions? We are glad to help.</p><b>Get in touch</b></a>
  </div>
</div></section>"""

UNSUB = """<section class="band explore"><div class="wrap" style="text-align:center">
  <p class="label">The HGMG Newsletter</p>
  <h2>Unsubscribe <em>from our emails</em></h2>
  <p id="u-msg" class="plede" style="margin:12px auto 22px;max-width:34em">Click below and we will stop sending you the newsletter and shop updates. You can rejoin anytime.</p>
  <button class="btn b1" id="u-go" type="button">Unsubscribe me</button>
</div></section>
<script>
document.addEventListener('DOMContentLoaded', function () {
  var cfg = window.SITE_CONFIG || {}, id = new URLSearchParams(location.search).get('id') || '', m = document.getElementById('u-msg'), b = document.getElementById('u-go');
  if (!/^[0-9a-f-]{36}$/i.test(id)) { m.textContent = 'This unsubscribe link is incomplete. Please email ' + (cfg.contactEmail || 'us') + ' and we will remove you right away.'; b.hidden = true; return; }
  b.onclick = function () {
    b.disabled = true; b.textContent = 'One moment...';
    fetch(cfg.supabaseUrl + '/rest/v1/rpc/newsletter_unsubscribe', { method: 'POST', headers: { apikey: cfg.supabaseAnonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: id }) })
      .then(function (r) { if (!r.ok) throw 0; m.textContent = 'You have been unsubscribed. We wish you every success with your music.'; b.hidden = true; })
      .catch(function () { m.textContent = 'Something went wrong. Please email ' + (cfg.contactEmail || 'us') + ' and we will remove you right away.'; b.disabled = false; b.textContent = 'Try again'; });
  };
});
</script>"""


def build(page, root):
    page('404.html', 'Page Not Found | Hamilton Global Music Group', 'This page could not be found.', '', NF)
    p = os.path.join(root, '404.html'); h = open(p).read()
    h = h.replace('<head>', '<head>\n<base href="/">\n<meta name="robots" content="noindex">', 1)
    open(p, 'w').write(h)
    page('unsubscribe.html', 'Unsubscribe | Hamilton Global Music Group', 'Unsubscribe from Hamilton Global Music Group emails.', '', UNSUB)
    p = os.path.join(root, 'unsubscribe.html'); h = open(p).read()
    h = h.replace('</title>', '</title>\n<meta name="robots" content="noindex">', 1)
    open(p, 'w').write(h)
