"""Splits tools/site-source.html into a short homepage and separate pages.
Run: python3 tools/build_pages.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'tools/site-source.html')).read()
lines = src.split('\n')

head_end = src.index('</head>')
head = src[:head_end]
body = src[src.index('<body>') + 6:]

# header block (its style + markup)
hs = body.index('<style>'); he = body.index('</header>') + 9
header = body[hs:he]
rest = body[he:]

# sections with the style block right before each
blocks = {}
order = []
for m in re.finditer(r'<style>(.*?)</style>\s*<section class="([^"]*)"[^>]*>', rest, re.S):
    start = m.start()
    cls = m.group(2)
    end = rest.index('</section>', m.end()) + 10
    key = {'band hero': 'hero', 'genres': 'genres', 'band stand': 'stand', 'band mission': 'mission', 'quote has-film': 'quote',
           'band about': 'about', 'band founder': 'founder', 'band team': 'team', 'band': 'services', 'band talent': 'talent',
           'band contact': 'contact'}[cls]
    blocks[key] = rest[start:end]
    order.append(key)
fstart = rest.index('<footer')
fs = rest.rfind('</section>', 0, fstart) + 10
tail_styles = rest[fs:fstart]          # global style blocks (balance pass etc.)
footer_and_scripts = rest[fstart:rest.index('</body>')]

# shared CSS: every section style + tail styles, in original order
css = []
for k in order:
    css.append(re.match(r'<style>(.*?)</style>', blocks[k], re.S).group(1))
css += re.findall(r'<style>(.*?)</style>', tail_styles, re.S)
open(os.path.join(ROOT, 'site.css'), 'w').write('/* Shared page styles for hamiltonglobalmusicgroup.com (built from tools/site-source.html) */\n' + '\n'.join(c.strip() for c in css) + '\n' + open(os.path.join(ROOT, 'tools/extra.css')).read())
section = {k: re.sub(r'^<style>.*?</style>\s*', '', v, flags=re.S) for k, v in blocks.items()}

LINKS = {'#mission': 'about.html#mission', '#about': 'about.html', '#team': 'team.html', '#services': 'services.html',
         '#talent': 'talent.html', '#contact': 'contact.html', '#home': './', '#book': 'contact.html#book', '#founder': 'about.html#founder'}
def relink(h):
    for a, b in LINKS.items():
        h = h.replace(f'href="{a}"', f'href="{b}"')
    return h

NAV = [('about.html', 'About'), ('team.html', 'Team'), ('services.html', 'Services'), ('talent.html', 'Talent Pool'),
       ('contact.html', 'Contact'), ('blog.html', 'Blog'), ('shop/', 'Shop')]
def make_header(cur):
    h = header
    nav = ''.join(f'<a href="{u}"' + (' aria-current="page"' if u == cur else '') + f'>{t}</a>' for u, t in NAV)
    nav += '<a class="login" href="client/">Client Login</a><a class="login" href="portal/">Admin</a>'
    h = re.sub(r'(<nav aria-label="Main" id="mainnav">).*?(</nav>)', lambda m: m.group(1) + '\n      ' + nav + '\n    ' + m.group(2), h, flags=re.S)
    return relink(h)

NOTES = '<div class="notes" aria-hidden="true">' + ''.join(
    f'<i style="--x:{x}%;--d:{d}s;--t:{t}s;--s:{s}">{n}</i>' for x, d, t, s, n in
    [(6, 0, 13, 1.1, '♪'), (18, 3, 16, .8, '♫'), (31, 6, 14, 1.3, '♩'), (47, 1.5, 18, .9, '♬'), (62, 4.5, 15, 1.2, '♪'),
     (74, 7, 17, .85, '♫'), (86, 2, 14, 1.05, '♩'), (94, 5.5, 19, .75, '♬')]) + '</div>'

def banner(kicker, title, em, lede):
    return f'''<section class="pagehero">
  <video class="pfilm" autoplay muted loop playsinline preload="metadata" poster="video/piano.jpg" aria-hidden="true"><source src="video/piano.mp4" type="video/mp4"></video>
  {NOTES}
  <div class="wrap">
    <p class="label">{kicker}</p>
    <h1>{title} <em>{em}</em></h1>
    <div class="rule"></div>
    <p class="plede">{lede}</p>
  </div>
</section>'''

SEAL = '''<svg class="seal" viewBox="0 0 200 200" role="img" aria-label="Hamilton Global Music Group seal">
  <defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3d1"/><stop offset=".35" stop-color="#d8bd83"/><stop offset=".6" stop-color="#a5874f"/><stop offset="1" stop-color="#e9d6a6"/></linearGradient>
  <path id="sc" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"/></defs>
  <circle cx="100" cy="100" r="96" fill="none" stroke="url(#sg)" stroke-width="3"/>
  <circle cx="100" cy="100" r="88" fill="none" stroke="url(#sg)" stroke-width="1" stroke-dasharray="2 4"/>
  <circle cx="100" cy="100" r="58" fill="none" stroke="url(#sg)" stroke-width="1.5"/>
  <text font-family="Jost, sans-serif" font-size="11.5" letter-spacing="3.2" fill="url(#sg)"><textPath href="#sc">HAMILTON GLOBAL MUSIC GROUP • FOUNDER &amp; CEO •</textPath></text>
  <text x="100" y="114" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="40" fill="url(#sg)">VH</text>
  <text x="100" y="138" text-anchor="middle" font-family="Jost, sans-serif" font-size="8" letter-spacing="2.5" fill="url(#sg)">EST. NASHVILLE</text>
</svg>'''
SIGNATURE = f'''<div class="vsig">{SEAL}<div><span class="script">Dr. Von Hamilton <b class="num">II</b></span><small>Founder &amp; CEO, Hamilton Global Music Group</small></div></div>'''

HOME_EXTRA = '''<section class="band explore">
  <div class="wrap">
    <p class="label">Explore HGMG</p>
    <h2>Where would you like <em>to start?</em></h2>
    <div class="tiles">
      <a class="tile" href="about.html"><span class="orn" aria-hidden="true"></span><h3>Our Story</h3><p>Our mission, our values, and the founder behind HGMG.</p><b>Read more</b></a>
      <a class="tile" href="services.html"><span class="orn" aria-hidden="true"></span><h3>Services</h3><p>Management, production, creative development, and more.</p><b>See services</b></a>
      <a class="tile" href="talent.html"><span class="orn" aria-hidden="true"></span><h3>Talent Pool</h3><p>Ready to grow? Submit your music for review.</p><b>Join the talent pool</b></a>
      <a class="tile" href="contact.html"><span class="orn" aria-hidden="true"></span><h3>Contact</h3><p>Questions, partnerships, or a discovery call.</p><b>Get in touch</b></a>
    </div>
  </div>
</section>'''

def page(fname, title, desc, cur, content, home=False):
    h = head
    h = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', h, count=1)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', h, count=1)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="https://hamiltonglobalmusicgroup.com/{"" if home else fname}">', h, count=1)
    h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="https://hamiltonglobalmusicgroup.com/{"" if home else fname}">', h, count=1)
    h = h.replace('</style>\n', '</style>\n<link rel="stylesheet" href="site.css">\n', 1) if 'site.css' not in h else h
    out = h + '</head>\n<body class="' + ('home' if home else 'inner') + '">\n' + make_header(cur) + '\n\n' + relink(content) + '\n\n' + relink(footer_and_scripts) + '</body>\n</html>\n'
    open(os.path.join(ROOT, fname), 'w').write(out)

s = section
hero = s['hero'].replace('<div class="glow" aria-hidden="true"></div>', '<div class="glow" aria-hidden="true"></div>\n  ' + NOTES, 1)
page('index.html', 'Hamilton Global Music Group | Artist Management and Development',
     'Hamilton Global Music Group: Excellence. Integrity. Artistic Vision. Artist management, music production and creative development from Nashville, serving artists worldwide.',
     './', '\n\n'.join([hero, s['genres'], HOME_EXTRA, s['quote']]), home=True)
page('about.html', 'About | Hamilton Global Music Group', 'The story, mission, values and founder of Hamilton Global Music Group, based in Nashville and serving artists worldwide.', 'about.html',
     '\n\n'.join([banner('About HGMG', 'Vision, values,', 'and purpose.', 'Building careers that last a lifetime, with excellence, integrity, and artistic vision.'), s['stand'], s['mission'], s['about'], s['founder']]))
page('team.html', 'Leadership Team | Hamilton Global Music Group', 'Meet the leadership team of Hamilton Global Music Group: Dr. Von Hamilton II and Dr. Karen Hamilton.', 'team.html',
     '\n\n'.join([banner('Our people', 'Meet the', 'leadership team.', 'Executive leadership, musical passion, and a genuine care for every artist we serve.'), s['team']]))
page('services.html', 'Services | Hamilton Global Music Group', 'Artist management, music production, creative development, coaching, release planning, press kits, royalty setup and workshops.', 'services.html',
     '\n\n'.join([banner('What we do', 'Services built for', 'long-term growth.', 'Management, production, and development for artists across genres, from Nashville to the world.'), s['services']]))
page('talent.html', 'Join the Talent Pool | Hamilton Global Music Group', 'Submit your music to the Hamilton Global Music Group talent pool for review.', 'talent.html',
     '\n\n'.join([banner('Become an artist', 'Join our', 'talent pool.', 'Share your music and your goals. Every submission is reviewed with care.'), s['talent']]))
page('contact.html', 'Contact | Hamilton Global Music Group', 'Contact Hamilton Global Music Group in Nashville, Tennessee for inquiries, partnerships and discovery calls.', 'contact.html',
     '\n\n'.join([banner('Contact', "Let's", 'connect.', 'Artists, partners, and press: we would love to hear from you.'), s['contact']]))

# ---------- signature placements
import importlib.util
for fn in ('about.html',):
    fp = os.path.join(ROOT, fn); t = open(fp).read()
    t = t.replace('<ul class="pts">', SIGNATURE + '\n      <ul class="pts">', 1)
    open(fp, 'w').write(t)
fp = os.path.join(ROOT, 'index.html'); t = open(fp).read()
t = t.replace('<section class="quote has-film"', '<section class="quote has-film signed"', 1)
t = re.sub(r'(<section class="quote has-film signed".*?)(\s*</section>)', lambda m: m.group(1) + '\n  ' + SIGNATURE + m.group(2), t, count=1, flags=re.S)
open(fp, 'w').write(t)

# ---------- blog
spec = importlib.util.spec_from_file_location('bp', os.path.join(ROOT, 'tools/blog_posts.py')); bp = importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
import datetime, html as H
def nice(d): return datetime.date.fromisoformat(d).strftime('%B %-d, %Y')
NEWS = '''<section class="band newsletter" id="newsletter">
  <div class="wrap">
    <p class="label">The HGMG Newsletter</p>
    <h2>Industry insight, <em>once a month.</em></h2>
    <p>Contracts, AI, the Nashville scene, and how to protect your music and your name. One thoughtful email a month. No spam.</p>
    <form class="nl lead-form" data-kind="Newsletter Signup" novalidate>
      <label for="nl-name" class="sr">Name<input id="nl-name" name="Name" data-role="name" placeholder="Your name" autocomplete="name"></label>
      <label for="nl-email" class="sr">Email *<input id="nl-email" name="Email" type="email" data-role="email" placeholder="Your email address" required autocomplete="email"></label>
      <button class="btn b1" type="submit">Subscribe</button>
      <p class="done" role="status"></p>
    </form>
  </div>
</section>'''
cards = ''.join(f'''<a class="post" href="blog-{p['slug']}.html"><span class="k">{H.escape(p['k'])}</span><h3>{H.escape(p['title'])}</h3><p>{H.escape(p['teaser'])}</p><small>{nice(p['date'])}</small></a>''' for p in bp.POSTS)
page('blog.html', 'Blog | Hamilton Global Music Group', 'Music industry insight for artists: contracts, AI, the Nashville scene, and how to protect your music, your money and your name.', 'blog.html',
     '\n\n'.join([banner('The HGMG Blog', 'Know the business', 'behind the music.', 'Practical insight on contracts, AI, the industry, and protecting your work. New articles twice a month.'),
                   f'<section class="band bloglist"><div class="wrap"><div class="posts">{cards}</div></div></section>', NEWS]))
for p in bp.POSTS:
    art = f'''<article class="band post-body"><div class="wrap">
  <p class="meta"><span class="k">{H.escape(p['k'])}</span> · {nice(p['date'])} · By Dr. Von Hamilton II</p>
  {p['body']}
  {SIGNATURE}
  <p class="note-legal">This article is general information, not legal or financial advice. Please consult your own attorney or advisor about your situation.</p>
  <p><a class="btn b2" href="blog.html">More articles</a></p>
</div></article>'''
    ld = '<script type="application/ld+json">' + __import__('json').dumps({"@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": p['desc'], "datePublished": p['date'], "author": {"@type": "Person", "name": "Dr. Von Hamilton II"}, "publisher": {"@type": "Organization", "name": "Hamilton Global Music Group"}, "mainEntityOfPage": "https://hamiltonglobalmusicgroup.com/blog-" + p['slug'] + ".html"}) + '</script>'
    page(f"blog-{p['slug']}.html", H.escape(p['title']) + ' | HGMG Blog', H.escape(p['desc']), 'blog.html',
         '\n\n'.join([banner(p['k'], H.escape(p['h1'].split(':')[0]) + (':' if ':' in p['h1'] else ''), H.escape(p['h1'].split(':',1)[1].strip()) if ':' in p['h1'] else '', H.escape(p['desc'])), art, NEWS, ld]))
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extra_pages; extra_pages.build(page, ROOT)
print('built')
