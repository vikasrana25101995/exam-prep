'use server';
import { supabaseAdmin } from '@/lib/supabase';
import { CONTACT } from '../constants';
import { emailContactMessage, turnstileKeys } from '../service';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Landing page contact form: checks the Turnstile captcha, then saves to contact_messages.
export async function sendContactAction(_prev, formData) {
  const name = String(formData.get('name') ?? '').trim().slice(0, 100);
  const email = String(formData.get('email') ?? '').trim().slice(0, 200);
  const message = String(formData.get('message') ?? '').trim().slice(0, 2000);
  const values = { name, email, message };
  if (!name || !EMAIL.test(email) || message.length < 10) {
    return { error: 'Enter your name, a valid email and a message of at least 10 characters.', values };
  }

  const { secret } = turnstileKeys();
  if (!secret) return { error: 'The contact form is not set up yet. Please email us instead.', values };
  const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: String(formData.get('cf-turnstile-response') ?? '') }),
  }).then((r) => r.json()).catch(() => ({ success: false }));
  if (!check.success) return { error: 'Captcha check failed. Please try again.', values };

  const { error } = await supabaseAdmin().from('contact_messages').insert(values);
  if (error) {
    console.error('Contact message failed', error);
    return { error: 'Could not send your message. Please email us instead.', values };
  }
  await emailContactMessage(values, CONTACT.email);
  return { sent: true };
}
