// Hamilton Global Music Group: emails a new-lead alert when a website form or chat question arrives.
// The website calls POST { id } right after saving a lead. Each lead is announced once.
// Deploy with JWT verification OFF:  supabase functions deploy notify --no-verify-jwt
// Secrets (Supabase > Edge Functions > Secrets):
//   SMTP_USER   the Gmail address that sends the alerts, e.g. vonhamilton2@gmail.com
//   SMTP_PASS   a Gmail App Password for that account (Google Account > Security > App passwords)
//   ALERT_TO    where alerts go (comma-separated allowed); defaults to SMTP_USER
//   SITE_URL    https://hamiltonglobalmusicgroup.com
import nodemailer from "npm:nodemailer@6.9.16";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!,
  (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!);
const SITE = Deno.env.get("SITE_URL") ?? "https://hamiltonglobalmusicgroup.com";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { id } = await req.json();
    if (!/^[0-9a-f-]{36}$/i.test(id ?? "")) return json({ error: "bad request" }, 400);

    // Claim the row first (only leads from the last hour), so each one is announced once.
    const since = new Date(Date.now() - 3600_000).toISOString();
    const { data: row } = await db.from("leads").update({ notified_at: new Date().toISOString() })
      .eq("id", id).is("notified_at", null).gte("created_at", since).select("*").maybeSingle();
    if (!row) return json({ ok: true, skipped: true });

    const user = Deno.env.get("SMTP_USER"), pass = Deno.env.get("SMTP_PASS");
    if (!user || !pass) return json({ ok: false, error: "email not connected" });
    const to = Deno.env.get("ALERT_TO") ?? user;

    const fields: Record<string, unknown> = { Name: row.name, Email: row.email, Phone: row.phone, ...(row.details ?? {}) };
    const list = Object.entries(fields).filter(([, v]) => v);
    const rows = list.map(([k, v]) =>
      `<tr><td style="padding:6px 16px 6px 0;color:#a18e6f;font:13px Arial,sans-serif;vertical-align:top;white-space:nowrap">${esc(k)}</td>` +
      `<td style="padding:6px 0;color:#1d1a16;font:15px Arial,sans-serif;white-space:pre-wrap">${esc(v)}</td></tr>`).join("");
    const html = `<div style="background:#f5ecd6;padding:28px"><div style="max-width:560px;margin:0 auto;background:#fff;padding:28px;border-top:4px solid #a18e6f">
<p style="margin:0 0 6px;font:12px Arial,sans-serif;letter-spacing:3px;color:#a18e6f">HAMILTON GLOBAL MUSIC GROUP</p>
<h2 style="margin:0 0 18px;font:24px Georgia,serif;color:#1d1a16">New ${esc(row.kind)}</h2>
<table cellpadding="0" cellspacing="0">${rows}</table>
<p style="margin:22px 0 0"><a href="${SITE}/portal/" style="background:#1d1a16;color:#f5ecd6;padding:12px 20px;text-decoration:none;font:14px Arial,sans-serif">Open the Leads Portal</a></p>
<p style="margin:18px 0 0;font:13px Arial,sans-serif;color:#7c6553">Reply to this email to answer ${esc(row.name || "them")} directly.</p></div></div>`;
    const text = `New ${row.kind}\n\n${list.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${SITE}/portal/`;

    const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
    await t.sendMail({ from: { name: "HGMG Website", address: user }, to, replyTo: row.email,
      subject: `New ${row.kind}: ${row.name || row.email}`, html, text });
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, error: String((e as Error).message).slice(0, 300) }, 500);
  }
});
