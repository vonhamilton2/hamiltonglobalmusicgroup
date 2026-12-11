"""Builds the HGMG legal pages and agreement templates as branded HTML from the text below.
Run: python3 tools/build_docs.py  (writes into legal/ and agreements/)"""
import html, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EFFECTIVE = "December 10, 2026"
OWNER = "Dr. Von Hamilton II"
CO = "Hamilton Global Music Group LLC"
TMLINE = (f"Hamilton Global Music Group<span class=\"tm\">™</span>, HGMG<span class=\"tm\">™</span> and the HGMG logo "
          f"are trademarks of {OWNER}, used by {CO} under license.")
COPY = f"© 2026 {OWNER}. All rights reserved."

def inline(t):
    t = html.escape(t, quote=False)
    t = t.replace("[blank]", '<span class="blank"></span>').replace("[sblank]", '<span class="blank s"></span>')
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = t.replace("(TM)", '<span class="tm">™</span>')
    t = re.sub(r"\[(.+?)\]\((.+?)\)", r'<a href="\2">\1</a>', t)
    return t

def render(body):
    out, lst = [], None
    def close():
        nonlocal lst
        if lst: out.append(f"</{lst}>"); lst = None
    for raw in body.strip().split("\n"):
        line = raw.strip()
        if not line: close(); continue
        if line.startswith("<"): close(); out.append(line); continue
        if line.startswith("## "): close(); out.append(f"<h2>{inline(line[3:])}</h2>"); continue
        if line.startswith("### "): close(); out.append(f"<h3>{inline(line[4:])}</h3>"); continue
        if line.startswith("!note "): close(); out.append(f'<div class="note">{inline(line[6:])}</div>'); continue
        m = re.match(r"^(- |\d+\. )(.*)", line)
        if m:
            kind = "ul" if m.group(1) == "- " else "ol"
            if lst != kind: close(); out.append(f"<{kind}>"); lst = kind
            out.append(f"<li>{inline(m.group(2))}</li>"); continue
        close(); out.append(f"<p>{inline(line)}</p>")
    close()
    return "\n".join(out)

LEGAL_NAV = [("privacy.html", "Privacy"), ("data-cookies.html", "Data &amp; Cookies"), ("terms.html", "Terms of Use"), ("disclaimer.html", "Disclaimer")]

def page(path, title, kicker, body, depth=1, doc=False, key=None, version=None):
    up = "../" * depth
    nav = "".join(f'<a href="{up}legal/{h}">{n}</a>' for h, n in LEGAL_NAV)
    tools = ('<div class="tools noprint"><a href="' + up + '">Website</a><button type="button" onclick="print()">Print or save PDF</button></div>')
    meta = f'<meta name="hgmg-doc" content="{key}"><meta name="hgmg-version" content="{version}">' if doc else ""
    eff = f'<p class="eff">Template version {version} · Prepared {EFFECTIVE}</p>' if doc else f'<p class="eff">Effective {EFFECTIVE}</p>'
    doc_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} | Hamilton Global Music Group</title>
<meta name="description" content="{html.escape(title)} for Hamilton Global Music Group, an artist management and development company based in Nashville, Tennessee.">
{'<meta name="robots" content="noindex">' if doc else ''}{meta}
<link rel="icon" type="image/png" href="{up}img/favicon.png">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}legal/doc.css">
</head>
<body>
<header class="top">
  <a class="brand" href="{up}"><img src="{up}img/monogram.png" alt="" width="50" height="44"><span>Hamilton<span class="tm">™</span><small>Global Music Group</small></span></a>
  {tools}
</header>
<main>
  <p class="kicker">{html.escape(kicker)}</p>
  <h1>{html.escape(title)}</h1>
  {eff}
  <div class="rule"></div>
{render(body)}
</main>
<footer>
  <nav>{nav}</nav>
  <p>{TMLINE}<br>{COPY}</p>
</footer>
</body>
</html>
"""
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w").write(doc_html)
    return path

# ---------------------------------------------------------------- website legal pages
CONTACT = "Hamilton Global Music Group, Nashville, Tennessee · info@hamiltonglobalmusicgroup.com"

PRIVACY = f"""
This Privacy Policy explains how {CO} ("HGMG", "we", "us") collects, uses and protects information when you visit hamiltonglobalmusicgroup.com (the "Site"), contact us, submit to our talent pool, or use our client portal.
## Information we collect
- **Information you give us:** your name, email address, phone number, city and state, social media handles, music and press links, your artistic goals, messages, and the best times to reach you.
- **Client portal information:** if you become a client, your sign-in email, the documents you review or sign (including your typed name and the date and time you signed), files you upload such as music, photos and press kits, and notes about your project.
- **Questions you ask our chat helper:** if the helper cannot answer, your question may be saved so we can follow up.
- **Basic technical information:** like most websites, our hosting provider may log standard information such as IP address, browser type and pages requested, for security and reliability. Our own visit counter records only the page visited, the referring website's name, and phone or computer, with no cookies and nothing that identifies you.
- **Newsletter:** if you subscribe, your name and email. Every newsletter includes an unsubscribe link, and you can also unsubscribe by emailing us.
## How we use it
- To review talent submissions and respond to inquiries.
- To schedule calls and manage our working relationship with clients.
- To prepare, send and keep records of agreements.
- To protect the Site, prevent misuse and meet legal obligations.
We do not sell your personal information, and we do not share it for other companies' advertising.
## Who we share it with
We share information only with service providers that help us run the Site and our business, and only as needed:
- Website hosting (GitHub Pages).
- Secure database, sign-in and file storage (Supabase).
- Email notifications (Google Gmail).
- Scheduling, if you book a call (Google Calendar).
We may also share information if the law requires it, to protect our rights or safety, or with your permission (for example, with a label, venue or partner you have asked us to approach on your behalf).
## How long we keep it
We keep talent submissions and inquiries for up to two years unless you ask us to delete them sooner. We keep signed agreements and related records for as long as the agreement is active and for at least seven years afterward, as needed for legal, tax and accounting purposes.
## Your choices and rights
You may ask us to see, correct or delete the personal information we hold about you, or to stop contacting you. Email us at info@hamiltonglobalmusicgroup.com. We will respond within a reasonable time and may need to confirm your identity. Some information, such as signed agreements, may need to be kept for legal reasons.
## Security
We use reputable providers, encrypted connections, sign-in links instead of passwords, and access controls that limit who can see your information. No system is perfectly secure, so please do not send information you consider highly sensitive, such as bank or government ID numbers, through our forms.
## Minors
The Site is not directed to children under 13, and we do not knowingly collect information from them. Artists under 18 may only submit with the involvement and consent of a parent or legal guardian, and any agreement with a minor requires a parent or guardian's signature and any court approval the law requires.
## Changes
We may update this policy from time to time. The effective date at the top shows when it last changed.
## Contact
{CONTACT}
"""

DATA = f"""
This Data and Cookie Policy explains what data the Site stores in your browser and how data you send us is handled. It works together with our [Privacy Policy](privacy.html).
## Cookies and browser storage
- **We do not use advertising or tracking cookies,** and we do not use analytics that follow you across websites.
- **Client and admin portals:** when you sign in, our sign-in provider (Supabase) stores a secure session token in your browser so you stay signed in. It is removed when you sign out.
- **Fonts:** the Site loads fonts from Google Fonts. Google may receive your IP address when the fonts load.
- **Booking calendar:** if you open our booking calendar, Google may set its own cookies under Google's privacy policy.
- **Visit counts:** to understand which pages are helpful, the Site records each page visit with only the page name, the website you came from (site name only), and whether you used a phone or a computer. No cookies are used for this, and we do not record your IP address, name, or any other detail that identifies you.
## Data you send us
Forms on the Site send your information over an encrypted connection to our secure database. Each new submission triggers an email notification to our team. Files uploaded in the client portal are stored in private storage that only you and authorized HGMG staff can open.
## Where data is stored
Our providers may store data in the United States or other countries. By using the Site you understand your information may be processed outside your home country, with appropriate safeguards.
## Your choices
You can block or delete cookies and site data in your browser settings. If you do, the portals will ask you to sign in again. To ask us to delete data you have sent us, email info@hamiltonglobalmusicgroup.com.
## Contact
{CONTACT}
"""

TERMS = f"""
These Terms of Use govern your use of hamiltonglobalmusicgroup.com (the "Site"), operated by {CO}. By using the Site you agree to these terms. If you do not agree, please do not use the Site.
## Use of the Site
You may use the Site for lawful purposes only. You agree not to misuse the Site, attempt to break its security, submit false information, upload harmful files, or upload content you do not have the right to share.
## Submissions
When you submit music, links, photos or other material through the Site, you confirm that you own it or have permission to share it. You keep all rights to your work. You give HGMG permission to listen to, review, store and share your submission internally, only for the purpose of evaluating it and responding to you. Submitting does not create a management, agency or business relationship. Any such relationship requires a separate written agreement signed by both parties.
## No guarantees
Reviewing a submission does not guarantee a response, representation, a recording or publishing deal, bookings, placements, streams or income. See our [Disclaimer](disclaimer.html).
## Trademarks
Hamilton Global Music Group(TM), HGMG(TM) and the HGMG logo, including the stylized "H" monogram, are trademarks of {OWNER}, used by {CO} under license. You may not use these marks, or any confusingly similar names or logos, without prior written permission.
## Copyright
All content on the Site, including text, design, graphics, photographs, logos, video selections and code, is owned by {OWNER} or used with permission, and is protected by United States and international copyright laws. © 2026 {OWNER}. All rights reserved. Stock video clips are used under their providers' licenses. You may view and print pages for your personal, non-commercial use. Any other copying, distribution or reuse requires written permission.
## Links to other sites
The Site may link to other websites and services, such as Instagram, Facebook, streaming platforms or file-sharing services. We are not responsible for their content or practices.
## Client portal
Access to the client portal is for invited clients only. Keep your sign-in link private. Documents in the portal are confidential and are provided for your review and signature only.
## Limitation of liability
The Site is provided "as is." To the fullest extent the law allows, HGMG is not liable for indirect, incidental or consequential damages arising from your use of the Site.
## Governing law
These terms are governed by the laws of the State of Tennessee, without regard to conflict of law rules. Any dispute will be handled in the state or federal courts located in Davidson County, Tennessee.
## Changes
We may update these terms from time to time. The effective date at the top shows when they last changed.
## Contact
{CONTACT}
"""

DISCLAIMER = f"""
## General information only
The information on this Site is for general information about {CO} and its services. It is not legal, financial, tax or accounting advice. Before signing any music industry agreement, we encourage every artist to seek advice from their own independent attorney.
## No guaranteed results
The music industry is unpredictable. HGMG does not promise or guarantee any particular result, including signing with a label or publisher, bookings, placements, chart positions, streams, followers or income. Past results of any artist do not predict future results.
## Not a talent agency or law firm
HGMG provides artist management, development and creative services. HGMG is not a law firm or a licensed talent agency and does not procure employment where a license is required by law. Where needed, HGMG will work alongside licensed agents and attorneys chosen with the artist.
## Testimonials and examples
Any examples or stories on the Site describe individual experiences and are not typical or guaranteed outcomes.
## Third-party content
Stock video and links to third-party sites are provided for convenience. HGMG does not endorse and is not responsible for third-party content.
## Contact
{CONTACT}
"""

# ---------------------------------------------------------------- agreements and client documents
REVIEW = ("!note **Template for attorney review.** This document was prepared as a starting template for Hamilton Global Music Group and "
          "is not legal advice. Have a licensed entertainment attorney review and adapt it before use. Blanks marked with a line must be "
          "completed for each artist. Each party is encouraged to obtain independent legal advice before signing.")

def parties(other="Artist"):
    return (f"This agreement (the \"Agreement\") is made on [blank] (the \"Effective Date\") between **{CO}**, a Wyoming limited liability "
            f"company doing business in Nashville, Tennessee (\"HGMG\" or the \"Company\"), and **[blank]** (\"{other}\"), "
            f"professionally known as [blank], residing at [blank]. HGMG and {other} are each a \"Party\" and together the \"Parties.\"")

def sigs(other="Artist", guardian=True):
    g = '<div><b>Parent or legal guardian (if Artist is under 18)</b>Name, signature and date</div>' if guardian else ""
    return (f'<div class="sig"><div><b>{CO}</b>By: Dr. Von Hamilton II, Founder &amp; CEO<br>Signature and date</div>'
            f'<div><b>{other}</b>Printed name, signature and date</div>{g}</div>')

MGMT = f"""
{REVIEW}
{parties()}
## 1. Appointment
Artist appoints HGMG as Artist's exclusive personal manager throughout the world in the music and entertainment industries, including recording, songwriting and publishing, live performance, merchandising, endorsements, brand partnerships, digital and social media, film and television, and related activities (the "Entertainment Industry"). HGMG accepts this appointment.
## 2. Term
- **Initial term:** [blank] months starting on the Effective Date.
- **Renewal:** the term renews for additional [blank]-month periods unless either Party gives written notice at least 30 days before the end of the current period.
- **Performance option:** if Artist's Gross Earnings during the initial term are less than $[blank], Artist may end this Agreement with 30 days' written notice.
## 3. HGMG's services
HGMG will use reasonable efforts to advise, counsel and guide Artist's career, including:
- Career planning, goal setting and strategy.
- Branding, image, visual identity and positioning.
- Selecting and coordinating producers, songwriters, engineers, photographers and other creative partners.
- Introducing Artist to labels, publishers, distributors, agents, promoters, brands and other industry partners.
- Advising on releases, marketing, touring and social media.
- Coordinating with Artist's attorney, accountant and business manager.
HGMG is not required to render services exclusively to Artist and may manage other artists. HGMG does not guarantee any result.
## 4. Artist's responsibilities
- Keep HGMG informed of all offers, inquiries and opportunities in the Entertainment Industry and refer them to HGMG.
- Act professionally and on time, and conduct themselves in a way that protects their reputation and HGMG's.
- Not appoint any other personal manager during the term.
- Keep HGMG informed of contact details and any existing agreements that may affect Artist's career.
## 5. Commission
- **Rate:** Artist will pay HGMG [sblank]% of Artist's Gross Earnings during the term.
- **Gross Earnings** means all money and other value earned by or credited to Artist from the Entertainment Industry, before deductions.
- **Excluded from commission:** recording costs and producer fees actually paid; tour support; sound, lights and opening-act fees on live shows; money paid to Artist's attorney or business manager; and any earnings from agreements made before the Effective Date and listed in Schedule A.
- **After the term:** HGMG will receive [sblank]% of Gross Earnings from agreements made or substantially negotiated during the term, for [blank] months after the term ends, and [sblank]% for the following [blank] months. No commission is due after that.
## 6. Expenses
Artist will reimburse HGMG's reasonable, documented out-of-pocket expenses incurred on Artist's behalf. HGMG must get Artist's written approval (email is enough) before any single expense over $[blank] or total monthly expenses over $[blank]. HGMG's general office costs are not reimbursable.
## 7. Payments and accounting
Where HGMG receives money for Artist, HGMG will hold it in trust, deduct its commission and approved expenses, and pay the balance to Artist within [blank] days, with a written statement. Where Artist receives money, Artist will pay HGMG's commission within [blank] days. Each Party may inspect the other's records related to this Agreement once per year with 30 days' written notice.
## 8. Approvals and authority
HGMG will not sign any agreement for Artist or commit Artist to any engagement without Artist's prior written approval. Artist keeps final approval over all creative and business decisions.
## 9. Ownership of creative work
Artist keeps ownership of Artist's name, likeness, recordings, compositions and other creative work, unless a separate written agreement says otherwise. Nothing in this Agreement transfers ownership of Artist's music to HGMG. HGMG's names, trademarks, logo and materials remain the property of their owner.
## 10. Not an agent, attorney or accountant
HGMG is not a licensed talent agent, attorney, accountant or financial advisor. HGMG will not procure employment where a license is required by law, and will work with licensed professionals where needed. Artist acknowledges they had the opportunity to consult an independent attorney before signing.
## 11. Confidentiality
Each Party will keep the terms of this Agreement and the other Party's non-public business, financial and creative information confidential, except as needed to perform this Agreement or as required by law.
## 12. Termination
Either Party may end this Agreement with written notice if the other Party materially breaches it and does not cure the breach within 30 days after written notice. Commission on Gross Earnings earned before termination, and post-term commission under Section 5, remain payable.
## 13. Key person
If Dr. Von Hamilton II is no longer actively involved in managing Artist, Artist may end this Agreement with 30 days' written notice.
## 14. Indemnity and liability
Each Party will defend and hold the other harmless from third-party claims caused by its own breach of this Agreement or its own negligence or misconduct. Neither Party is liable for indirect or consequential damages.
## 15. Disputes
The Parties will first try to resolve any dispute through good-faith discussion and then mediation in Nashville, Tennessee. If unresolved, the dispute will be decided in the state or federal courts in Davidson County, Tennessee. This Agreement is governed by Tennessee law.
## 16. Minors
If Artist is under 18, a parent or legal guardian must sign this Agreement and the Parent or Guardian Consent, and the Parties will seek any court approval the law requires.
## 17. General
This Agreement is the entire agreement between the Parties about its subject and replaces any earlier discussions. Changes must be in writing and signed by both Parties. If any part is unenforceable, the rest remains in effect. Artist may not assign this Agreement. Electronic signatures are valid and binding. Notices must be in writing to the addresses above or by email to the addresses the Parties provide.
## Schedule A: Pre-existing agreements (not commissionable)
<table><tr><th>Agreement</th><th>Other party</th><th>Date</th></tr><tr><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td></tr></table>
## Signatures
{sigs()}
"""

PROD = f"""
{REVIEW}
{parties()}
## 1. Services
HGMG will provide the following music production services (the "Services") for Artist's project titled [blank] (the "Project"):
- Number of songs: [sblank]
- Services included: [blank] (for example, production, arrangement, recording, vocal production, mixing, mastering)
- Target delivery date: [blank]
- Revisions included: [sblank] rounds per song
## 2. Fees and payment
- **Fee:** $[blank] per song / $[blank] for the Project.
- **Deposit:** [sblank]% due at signing; the balance is due before final masters are delivered.
- **Extra work:** additional revisions, studio time, session musicians or features are billed at $[blank] per hour or as agreed in writing.
## 3. Ownership of the master recordings
Check one:
- ☐ **Artist owns the masters.** When all fees are paid in full, HGMG assigns to Artist all rights in the master recordings created under this Agreement. HGMG's production work is a "work made for hire" for Artist to the extent the law allows; where it is not, HGMG assigns those rights to Artist.
- ☐ **HGMG owns the masters** and grants Artist the license described in Schedule B.
Until fees are paid in full, ownership stays with HGMG and Artist may not release the recordings.
## 4. Songwriting and publishing
Ownership of the compositions (lyrics and music) is separate from the master recordings. Before release, everyone who contributed to writing a song will complete and sign the Split Sheet for that song. Each writer keeps their own publishing share as listed on the Split Sheet.
## 5. Producer royalty and credit
- **Producer royalty:** HGMG will receive [sblank]% of Artist's net master revenue from the recordings, payable [blank]. Enter 0 if none.
- **Credit:** "Produced by Hamilton Global Music Group" (or the individual producer's name) will appear in all credits and metadata where credits are given.
## 6. Samples and third-party material
Artist will tell HGMG about any samples, interpolations, beats or other third-party material. Artist is responsible for clearing them before release unless HGMG agrees in writing to handle clearance. HGMG will not knowingly use uncleared material.
## 7. Promotion
Artist allows HGMG to use short excerpts of the recordings, the Project artwork and Artist's approved name and likeness in HGMG's portfolio and promotion, with credit to Artist.
## 8. Warranties
Each Party confirms that the material it contributes is original or properly licensed and does not infringe anyone's rights.
## 9. Termination
Either Party may end this Agreement with written notice if the other Party materially breaches it and does not cure within 14 days. If Artist ends the Agreement without cause, fees for work completed and the deposit are non-refundable.
## 10. General
This Agreement is governed by Tennessee law. Disputes go first to good-faith discussion, then mediation in Nashville, then the courts of Davidson County, Tennessee. This is the entire agreement about the Project, changes must be in writing, and electronic signatures are valid.
## Schedule B: Master license (only if HGMG owns the masters)
Territory: [blank] · Term: [blank] · Revenue share to Artist: [sblank]% · Other terms: [blank]
## Signatures
{sigs()}
"""

SPLIT = f"""
!note Complete one split sheet for each song, at the session where the song is written. Every writer and producer should sign. Ownership shares for each column must add up to 100%.
### Song information
Song title: [blank] · Date written: [blank] · Studio or location: [blank] · Project: [blank]
### Writers and publishing
<table><tr><th>Writer legal name</th><th>Role</th><th>Songwriting share %</th><th>Publisher and PRO (ASCAP, BMI, SESAC)</th><th>IPI number</th><th>Signature</th></tr><tr><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td></td><td></td><td></td><td></td><td></td><td></td></tr></table>
### Master recording
Master owner: [blank] · Producer: [blank] · Producer points or royalty: [blank]
### Samples or interpolations used
[blank]
By signing, each person confirms the shares above are correct and agreed.
"""

NDA = f"""
{REVIEW}
This Mutual Non-Disclosure Agreement (the "Agreement") is made on [blank] between **{CO}**, a Wyoming limited liability company ("HGMG"), and **[blank]** ("Recipient Party"), each a "Party."
## 1. Purpose
The Parties wish to discuss and evaluate a possible business relationship, which may include unreleased music, creative concepts, business plans, deal terms, contacts and other private information (the "Purpose").
## 2. Confidential information
"Confidential Information" means any non-public information one Party shares with the other, in any form, including unreleased recordings and compositions, lyrics, demos, artwork, release plans, financial information, contract terms, artist and partner contacts, and business strategies.
It does not include information that is or becomes public through no fault of the receiving Party, was already known to it, is independently created by it, or is lawfully received from someone else without a duty of confidentiality.
## 3. Obligations
Each Party will:
- Use the other Party's Confidential Information only for the Purpose.
- Not share it with anyone except its own team members and advisors who need to know it and are bound to keep it confidential.
- Not copy, post, leak, sample, distribute or release unreleased music or materials.
- Protect it with at least reasonable care.
## 4. Required disclosure
If the law or a court requires disclosure, the receiving Party will give prompt notice (where allowed) and disclose only what is required.
## 5. Return of materials
On request, each Party will return or delete the other Party's Confidential Information.
## 6. Term
This Agreement lasts [blank] years from its date. Obligations for unreleased music last until the music is officially released by its owner.
## 7. No other rights
Sharing information does not give any license or ownership rights and does not require either Party to enter into any further agreement.
## 8. Remedies
Unauthorized disclosure may cause harm that money alone cannot fix, so the disclosing Party may seek an injunction in addition to other remedies.
## 9. General
Governed by Tennessee law, with courts in Davidson County, Tennessee. This is the entire agreement about its subject; changes must be in writing; electronic signatures are valid.
## Signatures
{sigs("Recipient Party", guardian=False)}
"""

RELEASE = f"""
{REVIEW}
I, **[blank]** (the "Artist"), professionally known as [blank], grant **{CO}** ("HGMG") the permissions below, effective [blank].
## 1. What I allow
HGMG may use my name, professional name, approved photographs, video footage, voice, likeness, approved biography and approved excerpts of my music (together, "My Materials") to:
- Promote me and my music.
- Promote HGMG's services, including on its website, social media, press kits, pitch decks and presentations.
## 2. Approval
HGMG will use only photos, footage, biography and music I have approved in writing (email or the client portal is enough). I may withdraw approval of any item for future use with written notice; materials already published or printed do not have to be recalled.
## 3. Credit and respect
HGMG will credit me where credits are normally given and will not use My Materials in a way that is false, misleading or harmful to my reputation, or to suggest I endorse a product without my separate written consent.
## 4. Ownership
I keep ownership of My Materials. This release gives HGMG permission only, not ownership. Content HGMG creates, such as photos or video it shoots, is owned as agreed in writing; if nothing is agreed, HGMG owns the content and may use it under this release.
## 5. Payment
I understand this release is given in connection with my working relationship with HGMG, and no additional payment is due for the uses above.
## 6. Term
This release lasts during my working relationship with HGMG and for [blank] months afterward for promotion of work created together.
## 7. Minors
If I am under 18, my parent or legal guardian signs below and agrees to this release on my behalf.
## Signatures
{sigs()}
"""

GUARDIAN = f"""
{REVIEW}
## Parent or legal guardian information
Parent or guardian name: [blank] · Relationship to artist: [blank] · Phone: [blank] · Email: [blank] · Address: [blank]
## Artist information
Artist legal name: [blank] · Professional name: [blank] · Date of birth: [blank]
## Consent
I am the parent or legal guardian of the artist named above, who is under 18. I have read the agreements listed below and I consent to the artist entering into them. I agree to be bound by them on the artist's behalf, and I will cooperate in seeking any court approval the law requires.
<table><tr><th>Agreement</th><th>Date</th><th>Initials</th></tr><tr><td>Artist Management Agreement</td><td></td><td></td></tr><tr><td>Music Production Agreement</td><td></td><td></td></tr><tr><td>Media, Name and Likeness Release</td><td></td><td></td></tr><tr><td>Other: [blank]</td><td></td><td></td></tr></table>
## Safety and supervision
I understand that I or another approved adult must be present at studio sessions, shoots, meetings and travel involving the artist, unless I give written permission otherwise. Approved adults: [blank]
## Earnings
Where state law requires it, a portion of the artist's earnings will be set aside in a protected account for the artist (for example, a court-approved trust account). Account details: [blank]
## Signature
<div class="sig"><div><b>Parent or legal guardian</b>Signature and date</div><div><b>{CO}</b>By: Dr. Von Hamilton II, Founder &amp; CEO</div></div>
"""

WELCOME = f"""
## Welcome to the family
We are honored to walk this road with you. At Hamilton Global Music Group, talent matters, but so do character, discipline and the willingness to grow. This guide explains how we work together, what to expect from us, and what we ask of you.
## How we work together
1. **Discovery call.** We listen first: your story, your sound and your goals.
2. **Agreements.** You review and sign your agreements in your client portal. Take your time, ask questions, and have your own attorney review them.
3. **Onboarding.** Complete your artist profile, upload your music, photos and press kit, and add your social links.
4. **Your plan.** Together we build a 90-day plan with clear goals, priorities and next steps.
5. **Check-ins.** We meet regularly to review progress, adjust the plan and celebrate wins.
## What you can expect from us
- Honest feedback and clear communication.
- A plan built around your goals, not shortcuts.
- Introductions and opportunities that fit your brand and values.
- Respect for your voice, your work and your ownership.
## What we ask of you
- Show up prepared and on time.
- Communicate early, especially about offers, conflicts or changes.
- Protect your reputation and your relationships.
- Keep unreleased music and private business information confidential.
## Your client portal
Your portal is where you will find your documents, sign agreements, upload files, and see your current status and next steps. Sign in with your email address; we will send you a one-time sign-in link. No password needed.
## Checklist for your first two weeks
- ☐ Sign your agreements in the portal.
- ☐ Upload your three strongest songs.
- ☐ Upload at least three professional photos.
- ☐ Add your streaming and social media links.
- ☐ Complete a split sheet for every unreleased song.
- ☐ Schedule your first planning session.
## Contact
Dr. Von Hamilton II, Founder &amp; CEO · info@hamiltonglobalmusicgroup.com · Nashville, Tennessee
"""

DOCS = [
    # key, file, title, kicker, body, signable
    ("management", "agreements/artist-management-agreement.html", "Artist Management Agreement", "Agreement", MGMT, True),
    ("production", "agreements/music-production-agreement.html", "Music Production and Work-for-Hire Agreement", "Agreement", PROD, True),
    ("split-sheet", "agreements/split-sheet.html", "Song Split Sheet", "Form", SPLIT, False),
    ("nda", "agreements/mutual-nda.html", "Mutual Non-Disclosure Agreement", "Agreement", NDA, True),
    ("media-release", "agreements/media-likeness-release.html", "Media, Name and Likeness Release", "Release", RELEASE, True),
    ("guardian-consent", "agreements/parent-guardian-consent.html", "Parent or Guardian Consent", "For artists under 18", GUARDIAN, True),
    ("welcome", "agreements/welcome-guide.html", "Artist Welcome and Onboarding Guide", "Welcome", WELCOME, False),
]
VERSION = "2026.1"

if __name__ == "__main__":
    out = []
    out.append(page("legal/privacy.html", "Privacy Policy", "Legal", PRIVACY))
    out.append(page("legal/data-cookies.html", "Data and Cookie Policy", "Legal", DATA))
    out.append(page("legal/terms.html", "Terms of Use", "Legal", TERMS))
    out.append(page("legal/disclaimer.html", "Disclaimer", "Legal", DISCLAIMER))
    for key, f, title, kicker, body, _ in DOCS:
        out.append(page(f, title, kicker, body, doc=True, key=key, version=VERSION))
    # document list for the portals
    import json
    lst = [{"key": k, "file": f, "title": t, "kind": kk, "sign": s, "version": VERSION} for k, f, t, kk, _, s in DOCS]
    open(os.path.join(ROOT, "agreements/documents.json"), "w").write(json.dumps(lst, indent=1))
    print("\n".join(out))
