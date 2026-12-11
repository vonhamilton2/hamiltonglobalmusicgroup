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
  supabaseUrl: '',
  supabaseAnonKey: '',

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
  hours: 'Monday to Friday, 9:00 AM to 5:00 PM'
};
