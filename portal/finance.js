// HGMG Back Office: Dashboard, Orders, Invoices, Bookkeeping and Reports.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => (Number(n) || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
  const today = () => new Date().toISOString().slice(0, 10);
  const nice = (d) => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const INCOME = ['Management commission', 'Music production', 'Creative development', 'Coaching and mentorship', 'Strategy sessions', 'Release planning', 'EPK and press kits', 'Royalty and PRO setup', 'Workshops and masterclasses', 'Bookings and performance', 'Merchandise sales', 'Other income'];
  const EXPENSE = ['Advertising and marketing', 'Studio and equipment', 'Musicians and contract labor', 'Software and subscriptions', 'Website and hosting', 'Travel', 'Business meals', 'Office and supplies', 'Legal and professional', 'Licenses, fees and registrations', 'Insurance', 'Merchandise inventory', 'Bank and payment fees', 'Other expense'];
  const METHODS = ['Bank transfer', 'Card', 'Cash', 'Check', 'Zelle', 'Cash App', 'PayPal', 'Venmo', 'Stripe', 'Other'];
  const opt = (list, sel) => list.map((x) => '<option' + (x === sel ? ' selected' : '') + '>' + esc(x) + '</option>').join('');
  const csv = (name, rows) => {
    const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = name; a.click();
  };

  let tx = [], inv = [], ord = [], loaded = false;
  const sb = () => window.HGMG_SB;
  const people = () => (window.HGMG_AGENT_DATA ? window.HGMG_AGENT_DATA() : { leads: [], clients: [] });
  const clientName = (id) => { const c = people().clients.find((x) => x.id === id); return c ? (c.artist_name || c.full_name) : ''; };
  const clientOpts = (sel) => '<option value="">None</option>' + people().clients.map((c) => '<option value="' + esc(c.id) + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.artist_name || c.full_name) + '</option>').join('');

  async function loadAll() {
    const [a, b, c] = await Promise.all([
      sb().from('transactions').select('*').order('tx_date', { ascending: false }),
      sb().from('invoices').select('*').order('created_at', { ascending: false }),
      sb().from('orders').select('*').order('order_date', { ascending: false }),
    ]);
    const err = a.error || b.error || c.error;
    if (err) {
      const m = /relation|does not exist|schema cache/i.test(err.message) ? 'The bookkeeping tables are not set up yet. Run supabase/migrations/0003_finance.sql in Supabase.' : err.message;
      ['dash', 'books', 'invs', 'ords', 'reps'].forEach((v) => { const el = $(v + '-out'); if (el) el.innerHTML = '<p class="empty">' + esc(m) + '</p>'; });
      return false;
    }
    tx = a.data || []; inv = b.data || []; ord = c.data || []; loaded = true; return true;
  }

  // ---------- numbers
  const yr = (d) => Number(String(d).slice(0, 4));
  const mo = (d) => Number(String(d).slice(5, 7)) - 1;
  const sum = (rows) => rows.reduce((s, r) => s + Number(r.amount || 0), 0);
  const isOverdue = (i) => i.status === 'sent' && i.due_date && i.due_date < today();

  // ---------- Dashboard
  function drawDash() {
    const now = new Date(), Y = now.getFullYear(), M = now.getMonth();
    const inMonth = (r) => yr(r.tx_date) === Y && mo(r.tx_date) === M;
    const inYear = (r) => yr(r.tx_date) === Y;
    const incM = sum(tx.filter((r) => r.type === 'income' && inMonth(r))), expM = sum(tx.filter((r) => r.type === 'expense' && inMonth(r)));
    const incY = sum(tx.filter((r) => r.type === 'income' && inYear(r))), expY = sum(tx.filter((r) => r.type === 'expense' && inYear(r)));
    const open = inv.filter((i) => i.status === 'sent'), due = open.reduce((s, i) => s + Number(i.total), 0);
    const { leads, clients } = people();
    const recentLeads = leads.filter((l) => Date.now() - new Date(l.created_at) < 30 * 864e5).length;
    const stats = [
      ['Revenue, ' + MONTHS[M], money(incM)], ['Expenses, ' + MONTHS[M], money(expM)], ['Net profit, ' + MONTHS[M], money(incM - expM)],
      ['Revenue, ' + Y, money(incY)], ['Net profit, ' + Y, money(incY - expY)],
      ['Unpaid invoices', money(due) + ' · ' + open.length], ['Overdue', String(inv.filter(isOverdue).length)],
      ['Open orders', String(ord.filter((o) => ['new', 'in progress'].includes(o.status)).length)],
      ['New leads, 30 days', String(recentLeads)], ['Active clients', String(clients.filter((c) => !/closed|inactive/i.test(c.status || '')).length)],
    ];
    // 12-month chart
    const months = []; for (let k = 11; k >= 0; k--) { const d = new Date(Y, M - k, 1); months.push([d.getFullYear(), d.getMonth()]); }
    const series = months.map(([y, m]) => {
      const rows = tx.filter((r) => yr(r.tx_date) === y && mo(r.tx_date) === m);
      return { label: MONTHS[m], inc: sum(rows.filter((r) => r.type === 'income')), exp: sum(rows.filter((r) => r.type === 'expense')) };
    });
    const max = Math.max(1, ...series.flatMap((s) => [s.inc, s.exp]));
    const W = 720, H = 220, bw = 20, gap = W / 12;
    const bars = series.map((s, i) => {
      const x = i * gap + gap / 2 - bw - 1, hi = (s.inc / max) * (H - 40), he = (s.exp / max) * (H - 40);
      return '<g><title>' + s.label + ': income ' + money(s.inc) + ', expenses ' + money(s.exp) + '</title>' +
        '<rect x="' + x + '" y="' + (H - 24 - hi) + '" width="' + bw + '" height="' + hi + '" fill="url(#gg)" rx="2"/>' +
        '<rect x="' + (x + bw + 2) + '" y="' + (H - 24 - he) + '" width="' + bw + '" height="' + he + '" fill="#5b5245" rx="2"/>' +
        '<text x="' + (i * gap + gap / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + s.label + '</text></g>';
    }).join('');
    const topExp = Object.entries(tx.filter((r) => r.type === 'expense' && inYear(r)).reduce((a, r) => (a[r.category] = (a[r.category] || 0) + Number(r.amount), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topInc = Object.entries(tx.filter((r) => r.type === 'income' && inYear(r)).reduce((a, r) => (a[r.category] = (a[r.category] || 0) + Number(r.amount), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const list = (rows) => rows.length ? '<ul class="plain">' + rows.map(([k, v]) => '<li class="lr"><span>' + esc(k) + '</span><b>' + money(v) + '</b></li>').join('') + '</ul>' : '<p class="msg">Nothing recorded yet.</p>';
    $('dash-out').innerHTML =
      '<div class="stats kpis">' + stats.map(([t, n]) => '<div class="stat"><b>' + esc(n) + '</b><span>' + esc(t) + '</span></div>').join('') + '</div>' +
      '<div class="panel"><div class="row" style="justify-content:space-between"><h2 class="h2">Income and expenses, last 12 months</h2><span class="legend"><i class="li"></i>Income <i class="le"></i>Expenses</span></div>' +
      '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly income and expenses"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5ecd6"/><stop offset="1" stop-color="#a18e6f"/></linearGradient></defs>' +
      '<line x1="0" x2="' + W + '" y1="' + (H - 24) + '" y2="' + (H - 24) + '" stroke="#2d2820"/>' + bars + '</svg></div>' +
      '<div class="g2"><div class="panel"><h2 class="h2">Top income, ' + Y + '</h2>' + list(topInc) + '</div><div class="panel"><h2 class="h2">Top expenses, ' + Y + '</h2>' + list(topExp) + '</div></div>' +
      '<div class="panel"><h2 class="h2">Recent activity</h2>' + txTable(tx.slice(0, 8), false) + '</div>';
  }

  // ---------- Bookkeeping
  function txTable(rows, actions) {
    if (!rows.length) return '<p class="msg">No entries yet.</p>';
    return '<div class="tscroll"><table class="t"><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Client</th><th>Method</th><th class="n">Amount</th>' + (actions ? '<th></th>' : '') + '</tr></thead><tbody>' +
      rows.map((r) => '<tr><td>' + nice(r.tx_date) + '</td><td><span class="tag ' + r.type + '">' + r.type + '</span></td><td>' + esc(r.category) + '</td><td>' + esc(r.description) + '</td><td>' + esc(clientName(r.client_id)) + '</td><td>' + esc(r.method) + '</td><td class="n ' + r.type + '">' + (r.type === 'expense' ? '−' : '') + money(r.amount) + '</td>' +
        (actions ? '<td><button type="button" class="sm del" data-id="' + esc(r.id) + '">Delete</button></td>' : '') + '</tr>').join('') + '</tbody></table></div>';
  }
  function bookRows() {
    const t = $('bt').value, c = $('bc').value, y = $('by').value, q = $('bq').value.toLowerCase();
    return tx.filter((r) => (!t || r.type === t) && (!c || r.category === c) && (!y || String(yr(r.tx_date)) === y) && (!q || JSON.stringify([r.description, r.notes, r.category, clientName(r.client_id)]).toLowerCase().includes(q)));
  }
  function drawBooks() {
    const years = [...new Set(tx.map((r) => yr(r.tx_date)).concat(new Date().getFullYear()))].sort((a, b) => b - a);
    const ySel = $('by').value || String(new Date().getFullYear());
    $('by').innerHTML = '<option value="">All years</option>' + years.map((y) => '<option' + (String(y) === ySel ? ' selected' : '') + '>' + y + '</option>').join('');
    const cSel = $('bc').value; $('bc').innerHTML = '<option value="">All categories</option>' + opt(INCOME.concat(EXPENSE), cSel);
    const rows = bookRows(), inc = sum(rows.filter((r) => r.type === 'income')), exp = sum(rows.filter((r) => r.type === 'expense'));
    $('books-out').innerHTML = '<div class="stats"><div class="stat"><b>' + money(inc) + '</b><span>Income</span></div><div class="stat"><b>' + money(exp) + '</b><span>Expenses</span></div><div class="stat"><b>' + money(inc - exp) + '</b><span>Net</span></div><div class="stat"><b>' + rows.length + '</b><span>Entries</span></div></div>' + txTable(rows, true);
  }
  function setCats() { $('fcat').innerHTML = opt($('ftype').value === 'income' ? INCOME : EXPENSE); }

  // ---------- Invoices
  const invTotal = (items, tax) => { const sub = items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0); return Math.round(sub * (1 + (Number(tax) || 0) / 100) * 100) / 100; };
  function nextNumber() {
    const Y = new Date().getFullYear(), n = inv.filter((i) => String(i.number).startsWith('HGMG-' + Y)).map((i) => Number(String(i.number).split('-')[2]) || 0);
    return 'HGMG-' + Y + '-' + String((n.length ? Math.max(...n) : 0) + 1).padStart(3, '0');
  }
  function itemRow(it = { desc: '', qty: 1, rate: '' }) {
    return '<div class="irow"><input class="idesc" placeholder="Description" value="' + esc(it.desc) + '" aria-label="Description"><input class="iqty" type="number" min="0" step="1" value="' + esc(it.qty) + '" aria-label="Quantity"><input class="irate" type="number" min="0" step="0.01" placeholder="Rate" value="' + esc(it.rate) + '" aria-label="Rate"><button type="button" class="sm irm" aria-label="Remove line">✕</button></div>';
  }
  function readItems() { return [...document.querySelectorAll('#ilines .irow')].map((r) => ({ desc: r.querySelector('.idesc').value.trim(), qty: Number(r.querySelector('.iqty').value) || 0, rate: Number(r.querySelector('.irate').value) || 0 })).filter((i) => i.desc && i.qty); }
  function updTotal() { $('itotal').textContent = money(invTotal(readItems(), $('itax').value)); }
  function resetInvoice(pre = {}) {
    const f = $('invf'); f.reset(); f.dataset.id = '';
    $('inum').value = nextNumber(); $('idate').value = today();
    const d = new Date(); d.setDate(d.getDate() + 14); $('idue').value = d.toISOString().slice(0, 10);
    $('iclient').innerHTML = clientOpts(pre.client_id); $('ibill').value = pre.customer || ''; $('iemail').value = pre.customer_email || '';
    $('ilines').innerHTML = itemRow(pre.item ? { desc: pre.item, qty: pre.qty || 1, rate: pre.qty ? (Number(pre.amount) / pre.qty).toFixed(2) : pre.amount } : undefined);
    $('imsg').textContent = ''; updTotal();
  }
  function drawInvoices() {
    const s = $('ifs').value, rows = inv.filter((i) => !s || (s === 'overdue' ? isOverdue(i) : i.status === s));
    const tot = (st) => inv.filter((i) => i.status === st).reduce((a, i) => a + Number(i.total), 0);
    $('invs-out').innerHTML = '<div class="stats"><div class="stat"><b>' + money(tot('paid')) + '</b><span>Paid</span></div><div class="stat"><b>' + money(tot('sent')) + '</b><span>Awaiting payment</span></div><div class="stat"><b>' + inv.filter(isOverdue).length + '</b><span>Overdue</span></div><div class="stat"><b>' + inv.filter((i) => i.status === 'draft').length + '</b><span>Drafts</span></div></div>' +
      (rows.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Number</th><th>Bill to</th><th>Issued</th><th>Due</th><th>Status</th><th class="n">Total</th><th></th></tr></thead><tbody>' +
        rows.map((i) => '<tr><td>' + esc(i.number) + '</td><td>' + esc(i.bill_to) + '</td><td>' + nice(i.issue_date) + '</td><td>' + nice(i.due_date) + '</td><td><span class="tag ' + (isOverdue(i) ? 'overdue' : i.status) + '">' + (isOverdue(i) ? 'overdue' : i.status) + '</span></td><td class="n">' + money(i.total) + '</td><td class="acts" data-id="' + esc(i.id) + '">' +
          '<button type="button" class="sm iview">View or print</button>' + (i.status === 'draft' ? '<button type="button" class="sm isent">Mark sent</button>' : '') + (['draft', 'sent'].includes(i.status) ? '<button type="button" class="sm ipaid">Mark paid</button><button type="button" class="sm ivoid">Void</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>'
        : '<p class="msg">No invoices here yet.</p>');
  }
  function printInvoice(i) {
    const items = i.items || [], sub = items.reduce((s, x) => s + x.qty * x.rate, 0), tax = sub * Number(i.tax_rate || 0) / 100;
    const base = location.href.replace(/portal\/.*$/, '');
    const w = window.open('', '_blank'); if (!w) return;
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ' + esc(i.number) + '</title><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,500&family=Great+Vibes&family=Jost:wght@300;400;500&display=swap" rel="stylesheet"><style>' +
      'body{margin:0;font:300 14.5px/1.55 Jost,sans-serif;color:#1d1a16}.hd{background:#0c0b0a;color:#f1ece2;padding:28px 44px;display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #c2b397}.hd img{height:64px}.hd h1{font:italic 500 38px "Cormorant Garamond",serif;margin:0;color:#e5d7b8}' +
      '.wrap{padding:32px 44px}.meta{display:flex;justify-content:space-between;gap:24px;margin-bottom:26px}.k{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8a7a5e}table{width:100%;border-collapse:collapse}th{text-align:left;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a7a5e;border-bottom:1px solid #c2b397;padding:8px 6px}td{padding:10px 6px;border-bottom:1px solid #eee5d4}.n{text-align:right}' +
      '.tot{margin-left:auto;width:280px;margin-top:16px}.tot div{display:flex;justify-content:space-between;padding:4px 0}.tot .g{border-top:2px solid #c2b397;font-weight:500;font-size:17px;padding-top:8px}.sig{margin-top:40px;font:46px "Great Vibes",cursive;color:#8a7344}.sig small{display:block;font:300 12px Jost,sans-serif;color:#6b604e;letter-spacing:.06em}.sig .ii{font:600 .5em "Cormorant Garamond",serif}' +
      '.ft{margin-top:30px;font-size:12px;color:#6b604e;border-top:1px solid #eee5d4;padding-top:12px}.pb{position:fixed;top:12px;right:12px}@media print{.pb{display:none}.hd{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>' +
      '<button class="pb" onclick="print()">Print or save PDF</button><div class="hd"><img src="' + base + 'img/logo.png" alt="Hamilton Global Music Group"><h1>Invoice</h1></div><div class="wrap">' +
      '<div class="meta"><div><div class="k">Bill to</div><b>' + esc(i.bill_to) + '</b><br>' + esc(i.bill_email || '') + '</div><div><div class="k">From</div><b>Hamilton Global Music Group</b><br>Nashville, Tennessee<br>hamiltonglobalmusicgroup.com</div>' +
      '<div><div class="k">Invoice</div><b>' + esc(i.number) + '</b><br>Issued ' + nice(i.issue_date) + (i.due_date ? '<br>Due ' + nice(i.due_date) : '') + '<br>Status: ' + esc(i.status) + '</div></div>' +
      '<table><thead><tr><th>Description</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>' + items.map((x) => '<tr><td>' + esc(x.desc) + '</td><td class="n">' + x.qty + '</td><td class="n">' + money(x.rate) + '</td><td class="n">' + money(x.qty * x.rate) + '</td></tr>').join('') + '</tbody></table>' +
      '<div class="tot"><div><span>Subtotal</span><span>' + money(sub) + '</span></div>' + (Number(i.tax_rate) ? '<div><span>Tax (' + Number(i.tax_rate) + '%)</span><span>' + money(tax) + '</span></div>' : '') + '<div class="g"><span>Total due</span><span>' + money(i.total) + '</span></div></div>' +
      (i.notes ? '<p style="margin-top:22px;white-space:pre-wrap">' + esc(i.notes) + '</p>' : '') +
      '<div class="sig">Dr. Von Hamilton <span class="ii">II</span><small>Founder &amp; CEO, Hamilton Global Music Group</small></div>' +
      '<div class="ft">Thank you for your business. Hamilton Global Music Group™ and the HGMG logo are trademarks of Dr. Von Hamilton II. © ' + new Date().getFullYear() + ' Dr. Von Hamilton II.</div></div></body></html>');
    w.document.close();
  }

  // ---------- Orders
  function drawOrders() {
    const k = $('okf').value, s = $('osf').value, rows = ord.filter((o) => (!k || o.kind === k) && (!s || o.status === s));
    const c = (st) => ord.filter((o) => o.status === st).length;
    $('ords-out').innerHTML = '<div class="stats"><div class="stat"><b>' + c('new') + '</b><span>New</span></div><div class="stat"><b>' + c('in progress') + '</b><span>In progress</span></div><div class="stat"><b>' + c('fulfilled') + '</b><span>Fulfilled</span></div><div class="stat"><b>' + money(sum(ord.filter((o) => o.status !== 'cancelled'))) + '</b><span>Order value</span></div></div>' +
      (rows.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Date</th><th>Type</th><th>Customer</th><th>Item</th><th class="n">Qty</th><th class="n">Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
        rows.map((o) => '<tr data-id="' + esc(o.id) + '"><td>' + nice(o.order_date) + '</td><td>' + esc(o.kind) + '</td><td>' + esc(o.customer) + '<small class="sub">' + esc(o.customer_email || '') + '</small></td><td>' + esc(o.item) + (o.notes ? '<small class="sub">' + esc(o.notes) + '</small>' : '') + '</td><td class="n">' + o.qty + '</td><td class="n">' + money(o.amount) + '</td>' +
          '<td><select class="ost" aria-label="Order status">' + opt(['new', 'in progress', 'fulfilled', 'paid', 'cancelled'], o.status) + '</select></td><td class="acts"><button type="button" class="sm oinv">Invoice</button></td></tr>').join('') + '</tbody></table></div>'
        : '<p class="msg">No orders yet. Service bookings, performance bookings and merchandise orders all go here.</p>');
  }

  // ---------- Reports
  function drawReports() {
    const years = [...new Set(tx.map((r) => yr(r.tx_date)).concat(new Date().getFullYear()))].sort((a, b) => b - a);
    const Y = Number($('ry').value) || years[0];
    $('ry').innerHTML = years.map((y) => '<option' + (y === Y ? ' selected' : '') + '>' + y + '</option>').join('');
    const rows = tx.filter((r) => yr(r.tx_date) === Y);
    const pl = MONTHS.map((m, i) => { const r = rows.filter((x) => mo(x.tx_date) === i), a = sum(r.filter((x) => x.type === 'income')), b = sum(r.filter((x) => x.type === 'expense')); return [m, a, b, a - b]; });
    const ti = sum(rows.filter((r) => r.type === 'income')), te = sum(rows.filter((r) => r.type === 'expense'));
    const byCat = (type) => Object.entries(rows.filter((r) => r.type === type).reduce((a, r) => (a[r.category] = (a[r.category] || 0) + Number(r.amount), a), {})).sort((a, b) => b[1] - a[1]);
    const byClient = Object.entries(rows.filter((r) => r.type === 'income' && r.client_id).reduce((a, r) => { const n = clientName(r.client_id) || 'Client'; a[n] = (a[n] || 0) + Number(r.amount); return a; }, {})).sort((a, b) => b[1] - a[1]);
    const q = [[0, 2], [3, 5], [6, 8], [9, 11]].map(([a, b], k) => { const p = pl.slice(a, b + 1); return ['Q' + (k + 1), p.reduce((s, x) => s + x[1], 0), p.reduce((s, x) => s + x[2], 0)]; });
    const catTable = (list, total) => list.length ? '<table class="t"><tbody>' + list.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td class="n">' + money(v) + '</td><td class="n pct">' + (total ? Math.round(v / total * 100) : 0) + '%</td></tr>').join('') + '<tr class="tr"><td>Total</td><td class="n">' + money(total) + '</td><td></td></tr></tbody></table>' : '<p class="msg">None recorded.</p>';
    window.HGMG_REPORT = { Y, pl, ti, te, inc: byCat('income'), exp: byCat('expense') };
    $('reps-out').innerHTML =
      '<div class="stats"><div class="stat"><b>' + money(ti) + '</b><span>Income ' + Y + '</span></div><div class="stat"><b>' + money(te) + '</b><span>Expenses ' + Y + '</span></div><div class="stat"><b>' + money(ti - te) + '</b><span>Net profit ' + Y + '</span></div><div class="stat"><b>' + (ti ? Math.round((ti - te) / ti * 100) : 0) + '%</b><span>Profit margin</span></div></div>' +
      '<div class="panel"><h2 class="h2">Profit and loss by month, ' + Y + '</h2><div class="tscroll"><table class="t"><thead><tr><th>Month</th><th class="n">Income</th><th class="n">Expenses</th><th class="n">Net</th></tr></thead><tbody>' +
      pl.map(([m, a, b, n]) => '<tr><td>' + m + '</td><td class="n">' + money(a) + '</td><td class="n">' + money(b) + '</td><td class="n ' + (n < 0 ? 'expense' : '') + '">' + money(n) + '</td></tr>').join('') +
      '<tr class="tr"><td>Total</td><td class="n">' + money(ti) + '</td><td class="n">' + money(te) + '</td><td class="n">' + money(ti - te) + '</td></tr></tbody></table></div></div>' +
      '<div class="panel"><h2 class="h2">Quarterly summary (for estimated taxes)</h2><table class="t"><thead><tr><th>Quarter</th><th class="n">Income</th><th class="n">Expenses</th><th class="n">Net</th></tr></thead><tbody>' + q.map(([k, a, b]) => '<tr><td>' + k + '</td><td class="n">' + money(a) + '</td><td class="n">' + money(b) + '</td><td class="n">' + money(a - b) + '</td></tr>').join('') + '</tbody></table></div>' +
      '<div class="g2"><div class="panel"><h2 class="h2">Income by category</h2>' + catTable(byCat('income'), ti) + '</div><div class="panel"><h2 class="h2">Expenses by category</h2>' + catTable(byCat('expense'), te) + '</div></div>' +
      '<div class="g2"><div class="panel"><h2 class="h2">Revenue by client</h2>' + catTable(byClient, sum(rows.filter((r) => r.type === 'income' && r.client_id))) + '</div><div class="panel"><h2 class="h2">Invoices and orders, ' + Y + '</h2><ul class="plain">' +
      [['Invoices paid', money(inv.filter((i) => i.status === 'paid' && yr(i.paid_date || i.issue_date) === Y).reduce((s, i) => s + Number(i.total), 0))], ['Awaiting payment', money(inv.filter((i) => i.status === 'sent').reduce((s, i) => s + Number(i.total), 0))], ['Overdue invoices', String(inv.filter(isOverdue).length)], ['Orders placed', String(ord.filter((o) => yr(o.order_date) === Y).length)], ['Order value', money(sum(ord.filter((o) => yr(o.order_date) === Y && o.status !== 'cancelled')))]]
        .map(([k, v]) => '<li class="lr"><span>' + k + '</span><b>' + v + '</b></li>').join('') + '</ul></div></div>' +
      '<p class="msg">These reports are a record for planning and for your accountant or tax preparer. They are not tax advice.</p>';
  }

  // ---------- wiring
  async function show(view) {
    if (!sb()) return;
    if (!loaded && !(await loadAll())) return;
    ({ dashboard: drawDash, books: drawBooks, invoices: drawInvoices, orders: drawOrders, reports: drawReports })[view]?.();
    if (view === 'books') { $('fclient').innerHTML = clientOpts(); }
    if (view === 'orders') { $('oclient').innerHTML = clientOpts(); }
    if (view === 'invoices' && !$('invf').dataset.ready) { $('invf').dataset.ready = '1'; resetInvoice(); }
  }
  async function refresh(view) { loaded = false; await show(view); }

  function init() {
    if (!$('txf')) return;
    $('ftype').innerHTML = '<option value="income">Income</option><option value="expense">Expense</option>'; setCats();
    $('fmethod').innerHTML = opt(METHODS); $('fdate').value = today(); $('odate').value = today();
    $('ftype').onchange = setCats;
    $('txf').onsubmit = async (e) => {
      e.preventDefault();
      const row = { tx_date: $('fdate').value, type: $('ftype').value, category: $('fcat').value, description: $('fdesc').value || null, amount: Number($('famt').value), method: $('fmethod').value, client_id: $('fclient').value || null, notes: $('fnotes').value || null };
      const { error } = await sb().from('transactions').insert(row);
      $('fmsg').textContent = error ? 'Not saved: ' + error.message : 'Saved.';
      if (!error) { $('fdesc').value = ''; $('famt').value = ''; $('fnotes').value = ''; refresh('books'); }
    };
    ['bt', 'bc', 'by', 'bq'].forEach((id) => $(id).addEventListener('input', drawBooks));
    $('books-out').addEventListener('click', async (e) => {
      const b = e.target.closest('.del'); if (!b) return;
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again to delete'; return; }
      const { error } = await sb().from('transactions').delete().eq('id', b.dataset.id);
      if (!error) refresh('books');
    });
    $('bcsv').onclick = () => csv('hgmg-bookkeeping.csv', [['Date', 'Type', 'Category', 'Description', 'Client', 'Method', 'Amount', 'Notes'], ...bookRows().map((r) => [r.tx_date, r.type, r.category, r.description, clientName(r.client_id), r.method, (r.type === 'expense' ? -1 : 1) * r.amount, r.notes])]);

    // invoices
    $('iadd').onclick = () => { $('ilines').insertAdjacentHTML('beforeend', itemRow()); };
    $('ilines').addEventListener('click', (e) => { if (e.target.closest('.irm')) { e.target.closest('.irow').remove(); updTotal(); } });
    $('invf').addEventListener('input', updTotal);
    $('iclient').onchange = () => { const c = people().clients.find((x) => x.id === $('iclient').value); if (c) { $('ibill').value = c.artist_name ? c.full_name + ' (' + c.artist_name + ')' : c.full_name; $('iemail').value = c.email || ''; } };
    $('invf').onsubmit = async (e) => {
      e.preventDefault();
      const items = readItems(); if (!items.length) { $('imsg').textContent = 'Add at least one line.'; return; }
      const row = { number: $('inum').value.trim(), client_id: $('iclient').value || null, bill_to: $('ibill').value.trim(), bill_email: $('iemail').value.trim() || null, issue_date: $('idate').value, due_date: $('idue').value || null, items, tax_rate: Number($('itax').value) || 0, total: invTotal(items, $('itax').value), notes: $('inotes').value || null, status: 'draft' };
      const { data, error } = await sb().from('invoices').insert(row).select().single();
      $('imsg').textContent = error ? 'Not saved: ' + error.message : 'Invoice ' + row.number + ' saved as a draft.';
      if (!error) { await refresh('invoices'); resetInvoice(); printInvoice(data); }
    };
    $('ifs').oninput = drawInvoices;
    $('invs-out').addEventListener('click', async (e) => {
      const td = e.target.closest('.acts'); if (!td) return; const i = inv.find((x) => x.id === td.dataset.id); if (!i) return;
      if (e.target.closest('.iview')) return printInvoice(i);
      let upd = null;
      if (e.target.closest('.isent')) upd = { status: 'sent' };
      if (e.target.closest('.ivoid')) upd = { status: 'void' };
      if (e.target.closest('.ipaid')) {
        upd = { status: 'paid', paid_date: today() };
        await sb().from('transactions').insert({ tx_date: today(), type: 'income', category: (i.items[0] && INCOME.find((c) => i.items[0].desc.toLowerCase().includes(c.split(' ')[0].toLowerCase()))) || 'Other income', description: 'Invoice ' + i.number + ' · ' + i.bill_to, amount: i.total, method: 'Bank transfer', client_id: i.client_id, invoice_id: i.id });
      }
      if (upd) { const { error } = await sb().from('invoices').update(upd).eq('id', i.id); if (!error) refresh('invoices'); }
    });
    $('icsv').onclick = () => csv('hgmg-invoices.csv', [['Number', 'Bill to', 'Email', 'Issued', 'Due', 'Status', 'Paid on', 'Total'], ...inv.map((i) => [i.number, i.bill_to, i.bill_email, i.issue_date, i.due_date, i.status, i.paid_date, i.total])]);

    // orders
    $('orderf').onsubmit = async (e) => {
      e.preventDefault();
      const row = { order_date: $('odate').value, kind: $('okind').value, customer: $('ocust').value.trim(), customer_email: $('oemail').value.trim() || null, client_id: $('oclient').value || null, item: $('oitem').value.trim(), qty: Number($('oqty').value) || 1, amount: Number($('oamt').value) || 0, notes: $('onotes').value || null };
      const { error } = await sb().from('orders').insert(row);
      $('omsg').textContent = error ? 'Not saved: ' + error.message : 'Order saved.';
      if (!error) { ['ocust', 'oemail', 'oitem', 'oamt', 'onotes'].forEach((id) => $(id).value = ''); $('oqty').value = 1; refresh('orders'); }
    };
    ['okf', 'osf'].forEach((id) => $(id).addEventListener('input', drawOrders));
    $('ords-out').addEventListener('change', async (e) => {
      const s = e.target.closest('.ost'); if (!s) return;
      const { error } = await sb().from('orders').update({ status: s.value }).eq('id', s.closest('tr').dataset.id);
      if (!error) { ord.find((o) => o.id === s.closest('tr').dataset.id).status = s.value; drawOrders(); }
    });
    $('ords-out').addEventListener('click', (e) => {
      const b = e.target.closest('.oinv'); if (!b) return;
      const o = ord.find((x) => x.id === b.closest('tr').dataset.id);
      document.querySelector('.vtabs [data-v=invoices]').click();
      setTimeout(() => { resetInvoice(o); $('invf').scrollIntoView({ behavior: 'smooth' }); }, 300);
    });
    $('ocsv').onclick = () => csv('hgmg-orders.csv', [['Date', 'Type', 'Customer', 'Email', 'Item', 'Qty', 'Amount', 'Status', 'Notes'], ...ord.map((o) => [o.order_date, o.kind, o.customer, o.customer_email, o.item, o.qty, o.amount, o.status, o.notes])]);

    $('drefresh').onclick = () => refresh('dashboard');

    // reports
    $('ry').oninput = drawReports;
    $('rcsv').onclick = () => { const r = window.HGMG_REPORT; if (!r) return; csv('hgmg-profit-and-loss-' + r.Y + '.csv', [['Profit and loss ' + r.Y], ['Month', 'Income', 'Expenses', 'Net'], ...r.pl, ['Total', r.ti, r.te, r.ti - r.te], [], ['Income by category'], ...r.inc, [], ['Expenses by category'], ...r.exp]); };
    $('rprint').onclick = () => window.print();
  }

  window.HGMG_FIN = { show, refresh };
  const start = () => { init(); if ($('app') && !$('app').hidden) setTimeout(() => show('dashboard'), 300); };
  if (document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
})();
