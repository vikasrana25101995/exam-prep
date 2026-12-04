import 'server-only';
import { supabaseAdmin } from '@/lib/supabase';

// Cloudflare Turnstile keys. Without them, local dev uses Cloudflare's always-pass test keys;
// production gets none, so the form refuses to send rather than skip the captcha.
const TEST = { site: '1x00000000000000000000AA', secret: '1x0000000000000000000000000000000AA' };
export function turnstileKeys() {
  const { TURNSTILE_SITE_KEY: site, TURNSTILE_SECRET_KEY: secret } = process.env;
  if (site && secret) return { site, secret };
  return process.env.NODE_ENV === 'production' ? {} : TEST;
}

// Contact form messages for the admin page, newest first.
// ponytail: newest 200 only; add paging if the inbox grows past that.
export async function listContactMessages() {
  const { data, error } = await supabaseAdmin().from('contact_messages')
    .select('id, name, email, message, created_at').order('created_at', { ascending: false }).limit(200);
  if (error) throw error;
  return data;
}

// Emails a copy of a contact message to the helpdesk via Resend (resend.com, no SDK needed).
// Skipped without RESEND_API_KEY. The message is already saved, so a failed email is only logged.
// Until a domain is verified in Resend, `from` must be onboarding@resend.dev and `to` the Resend sign-up email.
export async function emailContactMessage({ name, email, message }, to) {
  if (!process.env.RESEND_API_KEY) return;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'ExamPrep Contact <onboarding@resend.dev>',
      to: [to],
      reply_to: email, // "Reply" in Gmail answers the visitor
      subject: `New contact message from ${name.replace(/[\r\n]+/g, ' ')}`,
      text: `${message}\n\n— ${name} <${email}>`,
    }),
  }).catch((e) => ({ ok: false, statusText: e.message }));
  if (!res.ok) console.error('Contact email failed', res.status ?? '', res.statusText);
}
