"""Blog posts for hamiltonglobalmusicgroup.com, newest first.
Each post: slug, k (topic label), title, h1, desc (under 160 characters), teaser, date (YYYY-MM-DD), body (HTML).
Body may use <p>, <h2>, <h3>, <ul>/<ol>, <div class="pq"> pull quote, and <div class="box"> takeaways.
After editing, run: python3 tools/build_pages.py"""

POSTS = [
    {
        "slug": "music-contract-red-flags",
        "k": "Contracts",
        "title": "Music Contract Red Flags: What Every Artist Should Check Before Signing",
        "h1": "Music contract red flags: what to check before you sign",
        "desc": "Eight clauses every independent artist should understand before signing a management, production or label deal, and how to protect yourself.",
        "teaser": "Excitement makes people sign fast. These eight clauses are where artists most often give away more than they meant to.",
        "date": "2026-12-11",
        "body": """
<p>An offer feels like a door finally opening. Someone believes in your music, and they have paperwork ready. That moment is exactly when artists are most likely to sign something they do not fully understand. The good news: most music contract red flags show up in the same handful of places. Learn to spot them, and you can say yes with confidence instead of hope.</p>
<p>This is not legal advice, and it is not a reason to fear every agreement. Good partners want you to understand what you are signing. Use this as a checklist, then review every contract with your own entertainment attorney before you sign.</p>

<h2>1. Who owns your masters</h2>
<p>Your master recordings are the finished recordings of your songs. Some deals transfer ownership of those recordings to the other party, sometimes forever. Look for words like "assign," "work made for hire," "in perpetuity," and "throughout the universe." If you are giving up ownership, you should understand exactly why, what you get in return, and whether ownership ever comes back to you.</p>

<h2>2. Publishing and songwriting splits</h2>
<p>Owning the recording and owning the song are two different things. A deal may ask for a share of your publishing, the rights to the lyrics and melody you wrote. Know your split for every song before it is released, and put it in writing on a split sheet signed by every writer.</p>

<h2>3. The length of the term</h2>
<p>A contract that lasts "until the artist delivers five albums" can last a decade or more. Look for a clear term, clear options to renew, and what happens if the other party does not deliver what they promised. A fair deal gives both sides a way out if the relationship is not working.</p>

<h2>4. How much they take, and from what</h2>
<p>Commission or royalty percentages matter, but so does the base they are calculated from. Is it a percentage of gross income or net? What expenses are deducted first? Are recording costs, tour support or marketing charged back against your earnings? Ask for a simple example with real numbers so you can see what actually reaches your pocket.</p>

<div class="pq">If you cannot explain the deal to a friend in plain language, you are not ready to sign it yet.</div>

<h2>5. The "sunset" after the deal ends</h2>
<p>Many management agreements allow the manager to keep earning commission on deals made during the term, even after the relationship ends. That can be fair. What matters is how long it lasts and whether the percentage steps down over time. An open-ended sunset can follow you for years.</p>

<h2>6. Who can sign for you</h2>
<p>Watch for a "power of attorney" clause that lets someone else sign contracts or accept offers in your name. You should always keep final approval over agreements that bind you, your music or your name.</p>

<h2>7. Your name, image and likeness</h2>
<p>Promotion is part of the business, but you should know how your name, photos, voice and likeness can be used, for how long, and whether you approve each use. This matters even more now that voices and images can be copied with technology. Look for limits, approval rights and an end date.</p>

<h2>8. How you get paid and how you check it</h2>
<p>A good agreement explains when you get paid, how often you receive statements, and your right to review the books. If money flows through someone else first, it should be held for you and paid out on a set schedule with clear reporting.</p>

<h2>How to protect yourself</h2>
<ul>
<li><strong>Slow down.</strong> A real opportunity can wait a few days for you to read and ask questions.</li>
<li><strong>Get your own attorney.</strong> Not the other side's lawyer, and not a friend who "knows contracts." An entertainment attorney who works for you.</li>
<li><strong>Ask for everything in writing.</strong> Promises made in conversation mean little if they are not in the agreement.</li>
<li><strong>Keep copies.</strong> Store every signed version, split sheet and statement in one safe place.</li>
<li><strong>Know your goals.</strong> The right deal for one artist is the wrong deal for another. Decide what you want before someone else decides for you.</li>
</ul>

<div class="box"><b>Before you sign</b><p><strong>Read:</strong> every clause about ownership, term, money and approvals.<br><strong>Ask:</strong> for a real-number example of how you get paid.<br><strong>Protect:</strong> your work with split sheets and your own attorney's review.</p></div>

<p>At Hamilton Global Music Group, we believe artists should understand every agreement they sign, including ours. If you are weighing an offer and want to talk about your goals, <a href="contact.html">reach out to our team</a>.</p>
""",
    },
]
