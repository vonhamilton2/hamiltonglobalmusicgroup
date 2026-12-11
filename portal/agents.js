// Von's AI Agents: ready-made instructions for Claude, filled with lead or client details.
(() => {
  const VOICE = `You are working for Dr. Von Hamilton II, Founder and CEO of Hamilton Global Music Group (HGMG), a music management and artist development company based in Nashville that works with artists of every background and genre, worldwide.
Voice: warm, confident, professional, encouraging and direct. Elegant, never hype. Do not use religious language. Do not quote prices; if cost comes up, say a range is shared after an inquiry and that Dr. Von will discuss details personally.
Sign anything written for others as: Dr. Von Hamilton II, Founder & CEO, Hamilton Global Music Group.`;

  const AGENTS = [
    { id: 'reply', name: 'Inquiry Responder', desc: 'Writes a personal reply to a new website inquiry and suggests next steps.',
      task: 'Write a short, personal email reply to this inquiry. Thank them, reflect what they asked for, explain the next step (a call with Dr. Von), and ask one or two helpful questions. Give a subject line.' },
    { id: 'update', name: 'Client Update Writer', desc: 'Turns notes into a clear progress update for a client.',
      task: 'Write a clear, encouraging progress update for this client: what was done, what is next, and anything they need to do, with dates if given. Keep it brief and easy to read on a phone.' },
    { id: 'contract', name: 'Contract Red-Flag Reviewer', desc: 'Flags clauses to raise with an attorney. Not legal advice.',
      task: 'Review this agreement or clause from the artist\'s side. List possible red flags (ownership of masters, publishing splits, term and exit, commission base, sunset clause, power of attorney, name and likeness rights, payment and audit rights), explain each in plain words, and list questions to bring to an entertainment attorney. State clearly that this is not legal advice.' },
    { id: 'blog', name: 'Blog and Newsletter Writer', desc: 'Drafts a post or newsletter on music business topics.',
      task: 'Draft a blog post (700 to 1,000 words) or, if asked, a monthly newsletter, on the topic given. Topics HGMG covers: AI in music, the Nashville scene, contracts and what to look for, protecting your rights and royalties, and building a career. Give a title, a one-line description, and helpful headings. End with an invitation to contact HGMG.' },
    { id: 'social', name: 'Social Media Writer', desc: 'Writes Instagram and Facebook captions with hashtags.',
      task: 'Write three caption options for Instagram and Facebook about this. Each should be under 100 words with a clear call to action and five to eight relevant hashtags. Suggest an image or short video idea for each.' },
    { id: 'release', name: 'Release Planner', desc: 'Builds a week-by-week rollout plan for a single or project.',
      task: 'Create a week-by-week release plan (six to eight weeks before release through four weeks after) for this artist and song or project: distribution and metadata, split sheets and registrations, artwork and content, pitching, social rollout, and follow-up. Present it as a checklist with owners and dates.' },
    { id: 'develop', name: 'Artist Development Coach', desc: 'Creates a 90-day development plan for an artist.',
      task: 'Create a 90-day artist development plan from these notes: strengths, growth areas, vocal or performance goals, songwriting goals, brand and content, and measurable milestones for each month.' },
    { id: 'pitch', name: 'Booking and Pitch Writer', desc: 'Writes pitches to venues, playlists, press, or partners.',
      task: 'Write a concise pitch email for this artist or opportunity to the venue, curator, press contact, or partner described. Include a subject line, a two-sentence artist summary, what is being asked, and links placeholders for music and press kit.' },
    { id: 'prep', name: 'Meeting Prep', desc: 'Prepares Dr. Von for a call with a lead or client.',
      task: 'Prepare a one-page briefing for Dr. Von\'s call with this person: who they are, what they want, likely questions, which HGMG services fit, risks or concerns, and a suggested agenda with next steps.' },
  ];

  const $ = (id) => document.getElementById(id);
  let current = null;
  const skip = new Set(['id', 'client_id', 'user_id', 'email', 'phone', 'created_at', 'updated_at', 'notes_private']);
  const describe = (row) => Object.entries(row || {}).filter(([k, v]) => !skip.has(k) && v !== null && v !== '' && typeof v !== 'object')
    .map(([k, v]) => k.replace(/_/g, ' ') + ': ' + v).join('\n');

  function build() {
    if (!current) return '';
    return VOICE + '\n\nTask: ' + current.task + '\n\nDetails:\n' + ($('ain').value.trim() || '(none given; ask me what you need)');
  }

  function fillSources() {
    const get = window.HGMG_AGENT_DATA; if (!get) return;
    const { leads = [], clients = [] } = get();
    const opts = ['<option value="">Type my own details</option>'];
    clients.forEach((c, i) => opts.push('<option value="c' + i + '">Client: ' + String(c.artist_name || c.full_name || 'Client').replace(/</g, '') + '</option>'));
    leads.slice(0, 60).forEach((l, i) => opts.push('<option value="l' + i + '">Lead: ' + String(l.name || l.full_name || 'Lead').replace(/</g, '') + (l.kind ? ' (' + String(l.kind).replace(/</g, '') + ')' : '') + '</option>'));
    $('asrc').innerHTML = opts.join('');
  }

  function init() {
    if (!$('agrid') || $('agrid').dataset.ready) return;
    $('agrid').dataset.ready = '1';
    $('agrid').innerHTML = AGENTS.map((a) => '<button type="button" class="agent" data-a="' + a.id + '" aria-pressed="false"><b>' + a.name + '</b><span>' + a.desc + '</span></button>').join('');
    $('agrid').addEventListener('click', (e) => {
      const b = e.target.closest('.agent'); if (!b) return;
      current = AGENTS.find((a) => a.id === b.dataset.a);
      document.querySelectorAll('.agent').forEach((x) => x.setAttribute('aria-pressed', x === b));
      $('aname').textContent = current.name; $('adesc').textContent = current.desc; $('amsg').textContent = '';
      $('arun').hidden = false; fillSources(); $('arun').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('asrc').addEventListener('change', () => {
      const v = $('asrc').value, get = window.HGMG_AGENT_DATA; if (!v || !get) return;
      const d = get(); const row = v[0] === 'c' ? d.clients[+v.slice(1)] : d.leads[+v.slice(1)];
      $('ain').value = describe(row);
    });
    $('arun').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = build();
      if (text.length > 6000) { navigator.clipboard.writeText(text); $('amsg').textContent = 'Too long for a link, so it was copied. Paste it into Claude.'; window.open('https://claude.ai/new', '_blank', 'noopener'); return; }
      window.open('https://claude.ai/new?q=' + encodeURIComponent(text), '_blank', 'noopener');
    });
    $('acopy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(build()); $('amsg').textContent = 'Copied. Paste it into Claude or any AI assistant.'; }
      catch { $('amsg').textContent = 'Copy did not work in this browser.'; }
    });
  }
  window.HGMG_AGENTS_READY = () => { init(); fillSources(); };
  if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
