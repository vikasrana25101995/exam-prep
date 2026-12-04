'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { APP_NAME } from '@/constants';
import d from '@/modules/dashboard/style/index.module.scss';
import l from '@/modules/landing/style/index.module.scss';
import { day } from '@/modules/practice/constants';
import { FREE_MOCKS_PER_EXAM, FREE_PRACTICE_PER_DAY } from '@/modules/test/constants';
import { cancelSubscriptionAction, confirmSubscriptionAction, startSubscriptionAction } from './action';
import { BILLING_PLANS } from './constants';

// ready: plan ids with Razorpay keys set. user: from getCurrentUser (pro, proUntil, subscription).
export default function Upgrade({ user, ready }) {
  const router = useRouter();
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState({});

  async function subscribe(planId) {
    setBusy(planId); setMsg({});
    const res = await startSubscriptionAction(planId);
    if (res.error || !window.Razorpay) { setBusy(''); setMsg({ error: res.error ?? 'Payment page did not load. Refresh and try again.' }); return; }
    const rzp = new window.Razorpay({
      key: res.keyId,
      subscription_id: res.subscriptionId,
      name: APP_NAME,
      description: res.plan,
      prefill: { email: res.email },
      theme: { color: '#1d5fd9' },
      modal: { ondismiss: () => setBusy('') },
      handler: async (r) => {
        const done = await confirmSubscriptionAction({ paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
        setBusy('');
        setMsg(done.error ? { error: done.error } : { ok: 'Payment received. Pro is on, enjoy unlimited mocks and practice!' });
        router.refresh();
      },
    });
    rzp.on('payment.failed', () => setMsg({ error: 'Payment failed. No Pro was added; please try again.' }));
    rzp.open();
  }

  async function cancel() {
    if (!confirm('Stop renewing Pro? You keep Pro until the end of the period you paid for.')) return;
    setBusy('cancel'); setMsg({});
    const res = await cancelSubscriptionAction();
    setBusy('');
    setMsg(res.error ? { error: res.error } : { ok: 'Renewal cancelled. Pro stays on until the end of your paid period.' });
    router.refresh();
  }

  const paid = user.proUntil;
  return (
    <main className={d.page}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <header className={d.head}><div><p className={d.kicker}>Go Pro</p><h1>Your plan</h1></div></header>

      {msg.ok && <p className={l.sent} role="status">{msg.ok}</p>}
      {msg.error && <p className={l.formError} role="alert">{msg.error}</p>}

      {user.pro && !paid && <section className={d.card}><h3>You have Pro</h3><p className={d.info}>Your account has Pro access at no cost. No payment needed.</p></section>}

      {paid && (
        <section className={d.card}>
          <h3>{BILLING_PLANS[user.subscription?.plan]?.name ?? 'Pro'}</h3>
          <p className={d.info}>
            {user.subscription?.status === 'active'
              ? <>Renews on <strong>{day(paid)}</strong>.</>
              : <>Pro until <strong>{day(paid)}</strong>. It will not renew.</>}
          </p>
          {user.subscription?.status === 'active' && (
            <button type="button" className={l.ghost} onClick={cancel} disabled={busy === 'cancel'}>
              {busy === 'cancel' ? 'Cancelling…' : 'Cancel renewal'}
            </button>
          )}
        </section>
      )}

      {!user.pro && (
        <>
          <p className={d.info}>
            Free plan: {FREE_MOCKS_PER_EXAM} mock per exam each month and {FREE_PRACTICE_PER_DAY} practice questions a day.
            Pro removes every limit. Cancel any time.
          </p>
          <ul className={l.plans}>
            {Object.entries(BILLING_PLANS).map(([id, p]) => (
              <li key={id} className={id === 'monthly' ? `${l.plan} ${l.featured}` : l.plan}>
                <h3>{p.name}</h3>
                <p className={l.price}><strong>{p.price}</strong> <span>{p.period}</span></p>
                <ul>
                  <li>All mock tests, every exam</li>
                  <li>Unlimited topic practice</li>
                  <li>Section-wise analysis and answer review</li>
                </ul>
                <button type="button" className={l.cta} onClick={() => subscribe(id)} disabled={!ready.includes(id) || Boolean(busy)}>
                  {busy === id ? 'Opening…' : ready.includes(id) ? `Subscribe ${p.price}` : 'Coming soon'}
                </button>
              </li>
            ))}
          </ul>
          <p className={d.info}>Payments are handled by Razorpay (UPI, cards, net banking). It renews automatically until you cancel.</p>
        </>
      )}
    </main>
  );
}
