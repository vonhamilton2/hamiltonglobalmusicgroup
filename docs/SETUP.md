# Hamilton Global Music Group website: setup

Same setup as cutthecrapleadership.com: the website is free on **GitHub Pages**, the domain stays at **GoDaddy**, and form leads are saved in a free **Supabase** project with an email alert to vonhamilton2@gmail.com. Every account is Von's, in Von's name.

What's in this folder:

| Path | What it is |
|---|---|
| `index.html` | The website |
| `site-config.js` | The only settings file: Supabase keys, booking calendar links, contact email |
| `forms.js` | Saves talent pool, contact and call-request forms to the Leads Portal, then emails Von. Opens a pre-filled email if the portal is not connected yet |
| `chat.js` | Free FAQ chat helper. Questions it can't answer are saved as "Chat Question" leads |
| `portal/` | Leads Portal: sign in with an emailed link, see every lead, set status, add private notes, download CSV |
| `supabase/migrations/0001_leads.sql` | Lead table and security rules (the website can only add leads, never read them) |
| `supabase/functions/notify` | Sends the new-lead email alert through Von's Gmail |
| `CNAME`, `robots.txt`, `sitemap.xml`, `img/og-image.jpg` | Custom domain, Google search setup, social share preview |
| `brand/` | Logo files and brand boards |

## 1. GitHub (Von's account): about 10 minutes

1. Sign in at github.com as Von (or create his account with vonhamilton2@gmail.com).
2. New repository named `hamiltonglobalmusicgroup`, Public.
3. Upload every file and folder in this package (Add file > Upload files), then Commit.
4. Settings > Pages: Source "Deploy from a branch", Branch `main`, folder `/ (root)`, Save.
5. Settings > Pages > Custom domain: `hamiltonglobalmusicgroup.com`, Save. Tick **Enforce HTTPS** once it becomes available (can take up to an hour).

## 2. GoDaddy DNS: about 5 minutes

In GoDaddy > My Products > hamiltonglobalmusicgroup.com > DNS, delete the old Wix records (A records and the `www` CNAME pointing to Wix), then add:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<von's-github-username>.github.io` |

Leave any MX (email) records alone. DNS changes usually take effect within an hour.

## 3. Supabase Leads Portal (Von's account): about 15 minutes

1. supabase.com, sign up with vonhamilton2@gmail.com. New project `hgmg-leads`, region US East.
2. SQL Editor: paste and run `supabase/migrations/0001_leads.sql`. It makes Von and Dr. Karen admins.
3. Authentication > URL Configuration: Site URL `https://hamiltonglobalmusicgroup.com`, add `https://hamiltonglobalmusicgroup.com/portal/` to Redirect URLs.
4. Project Settings > API: copy the **Project URL** and the **anon / publishable** key into `site-config.js` (`supabaseUrl`, `supabaseAnonKey`). Never paste a secret or service-role key there.

## 4. Email alerts through Von's Gmail: about 10 minutes

1. Google Account (vonhamilton2@gmail.com) > Security: turn on 2-Step Verification, then App passwords > create one named "HGMG website".
2. Supabase > Edge Functions > Secrets, add:
   - `SMTP_USER` = vonhamilton2@gmail.com
   - `SMTP_PASS` = the 16-letter app password
   - `ALERT_TO` = vonhamilton2@gmail.com (add `,drkarendhamilton@gmail.com` to copy Dr. Karen)
   - `SITE_URL` = https://hamiltonglobalmusicgroup.com
3. Deploy the function (Claude can do this with a Supabase access token, or from the Supabase CLI):
   `supabase functions deploy notify --no-verify-jwt`

## 5. Booking calendar: about 5 minutes

Google Calendar (Von's) > Create > Appointment schedule, 30-minute "Discovery call". Share > copy the booking page link into `bookingUrl`, and Share > Website embed > the `src="..."` link into `bookingEmbedUrl`. Until these are filled in, the Book a call section shows a request form instead.

## 6. Google search: about 10 minutes, once the site is live

1. search.google.com/search-console > Add property > Domain `hamiltonglobalmusicgroup.com`. Copy the TXT record into GoDaddy DNS and verify.
2. Sitemaps > submit `sitemap.xml`.

## Test before announcing

Submit each form once with your own email: the lead should appear in `/portal/` and an alert should arrive in Gmail. Ask the chat helper something it can't answer and leave your email: that becomes a "Chat Question" lead.

## Client portal and back office (agreements, signatures, files)
1. In Supabase > SQL Editor, run `supabase/migrations/0002_clients.sql` (after 0001). It creates clients, signatures and a private file bucket named `client-files`.
2. In Supabase > Authentication > URL Configuration, add these to Redirect URLs:
   `https://hamiltonglobalmusicgroup.com/client/` and `https://hamiltonglobalmusicgroup.com/portal/`
3. Back office: https://hamiltonglobalmusicgroup.com/portal/ (Leads, Clients, Documents). Only emails in the `admins` table can sign in.
4. To onboard an artist: Back office > Clients > Add a client (or "Make client" on a lead), choose the agreements they must sign, then send them https://hamiltonglobalmusicgroup.com/client/
5. Artists sign in with their email, read and e-sign agreements (typed name, date and time are recorded), upload files, see status and next steps, and fill in their profile.
6. Agreement templates live in `agreements/`. Edit the text in `tools/build_docs.py`, then run `python3 tools/build_docs.py`. When terms change, raise `VERSION` so signatures show which version was signed.
7. **Have an entertainment attorney review every agreement before first use.**

## Price ranges after an inquiry
Edit `priceRanges` in `site-config.js`. A range is shown only on the thank-you message after someone sends the contact form for that service, never on the website itself.
