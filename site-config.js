/* ============================================================
   SITE SETTINGS for hamiltonglobalmusicgroup.com
   The only file that needs editing to switch on lead saving,
   the booking calendar and the chat helper's contact details.
   ============================================================ */
window.SITE_CONFIG = {
  // Where form messages go if the Leads Portal is not connected yet
  // (opens a pre-filled email to this address).
  contactEmail: 'vonhamilton2@gmail.com',

  // Leads Portal (Supabase). Paste from Supabase > Project Settings > API.
  // These two values are PUBLIC by design: the website can only ADD leads, never read them.
  // Never paste a secret or service-role key here.
  supabaseUrl: 'https://kemnfzkngmwnlxwseyhq.supabase.co',
  supabaseAnonKey: 'sb_publishable_U0s1OnDoa0cZXfBrg-NN9A_mEuFMbcj',

  // Google Calendar appointment page for discovery calls.
  // bookingUrl: the booking page link (opens in a new tab).
  // bookingEmbedUrl: Google Calendar > appointment schedule > Share > Website embed, the src="..." ending in ?gv=true
  // Leave both empty and the booking section shows a "request a call" form instead.
  bookingUrl: '',
  bookingEmbedUrl: '',

  // Shown by the chat helper and footer
  instagram: 'hamiltongmg',
  facebook: 'https://www.facebook.com/share/1EFS4RJnpj/',
  location: 'Nashville, Tennessee',
  hours: 'Monday–Friday, 9:00 AM–5:00 PM',

  // Starting price ranges, shown ONLY after someone sends the contact form for that service.
  // They never appear on the website itself. Leave a range empty ('') and the message says
  // Dr. Von Hamilton will share a quote instead. Example: 'Artist management': '15% to 20% commission'
  priceRanges: {
    'Artist management': '',
    'Music production': '',
    'Creative development': '',
    'Artist coaching and mentorship': '',
    'Career strategy session': '',
    'Release planning and rollout': '',
    'EPK and press kit creation': '',
    'Royalty and PRO setup': '',
    'Workshops and masterclasses': ''
  }
};
