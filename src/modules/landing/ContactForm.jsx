'use client';
import { useActionState, useEffect, useRef } from 'react';
import Script from 'next/script';
import { sendContactAction } from './action';
import s from './style/index.module.scss';

// siteKey: Turnstile site key from the server; the widget adds a cf-turnstile-response field to the form.
// Rendered explicitly into our own div, so it survives re-renders and client-side navigation.
export default function ContactForm({ siteKey }) {
  const [state, formAction, pending] = useActionState(sendContactAction, {});
  const box = useRef(null);
  const widget = useRef(null);
  const mount = () => {
    if (window.turnstile && box.current && widget.current === null) widget.current = window.turnstile.render(box.current, { sitekey: siteKey });
  };
  useEffect(() => () => {
    if (widget.current !== null) window.turnstile?.remove(widget.current);
    widget.current = null;
  }, []);
  // A Turnstile token works once, so get a fresh one after a failed send.
  useEffect(() => { if (state.error && widget.current !== null) window.turnstile.reset(widget.current); }, [state]);

  if (state.sent) return <p className={s.sent} role="status">Thanks! Your message is on its way. We reply within one working day.</p>;
  const v = state.values ?? {};
  return (
    <form action={formAction} className={s.form}>
      <label>Name<input name="name" required maxLength={100} autoComplete="name" defaultValue={v.name} /></label>
      <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={v.email} /></label>
      <label>Message<textarea name="message" required minLength={10} maxLength={2000} rows={5} defaultValue={v.message} /></label>
      {siteKey
        ? <div ref={box} />
        : <p className={s.formError}>The contact form is not set up yet. Please email us instead.</p>}
      {state.error && <p className={s.formError} role="alert">{state.error}</p>}
      <button className={s.cta} disabled={pending || !siteKey}>{pending ? 'Sending…' : 'Send message'}</button>
      {siteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={mount} />}
    </form>
  );
}
