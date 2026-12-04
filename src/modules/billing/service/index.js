import 'server-only';
import { supabaseAdmin } from '@/lib/supabase';
import { BILLING_PLANS } from '../constants';

const env = () => ({
  keyId: process.env.RAZORPAY_KEY_ID,
  keySecret: process.env.RAZORPAY_KEY_SECRET,
  webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
});

// Plans whose keys and plan id are all set; the page hides the rest.
export function billingReady() {
  const { keyId, keySecret } = env();
  if (!keyId || !keySecret) return [];
  return Object.keys(BILLING_PLANS).filter((id) => process.env[BILLING_PLANS[id].env]);
}

export const razorpayKeys = env;

async function razorpay(path, body) {
  const { keyId, keySecret } = env();
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`, 'Content-Type': 'application/json' },
    ...(body && { body: JSON.stringify(body) }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Razorpay ${path}: ${data.error?.description ?? res.status}`);
  return data;
}

const profiles = () => supabaseAdmin().from('profiles');
const must = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export async function createSubscription(user, planId) {
  const plan = BILLING_PLANS[planId];
  const sub = await razorpay('/subscriptions', {
    plan_id: process.env[plan.env],
    total_count: plan.totalCount,
    customer_notify: true,
    notes: { user_id: user.id, plan: planId },
  });
  must(await profiles().update({ razorpay_subscription_id: sub.id, subscription_plan: planId, subscription_status: sub.status }).eq('id', user.id));
  return sub.id;
}

export const fetchSubscription = (id) => razorpay(`/subscriptions/${id}`);

export async function cancelSubscription(id) {
  return razorpay(`/subscriptions/${id}/cancel`, { cancel_at_cycle_end: true });
}

// Pro runs until the paid period ends (current_end, unix seconds). Never shortens pro_until,
// so a late or out-of-order webhook can't take away time already paid for.
export async function applySubscription(sub, { fallbackMonths } = {}) {
  const userId = sub.notes?.user_id;
  const query = profiles().select('id, pro_until, subscription_status').eq('razorpay_subscription_id', sub.id);
  let profile = must(await query.maybeSingle());
  if (!profile && userId) profile = must(await profiles().select('id, pro_until, subscription_status').eq('id', userId).maybeSingle());
  if (!profile) return false;

  let until = sub.current_end ? new Date(sub.current_end * 1000) : null;
  if (!until && fallbackMonths) {
    until = new Date();
    until.setMonth(until.getMonth() + fallbackMonths);
  }
  const keep = profile.pro_until && (!until || new Date(profile.pro_until) > until);
  // Keep our 'cancelling' mark until Razorpay reports the real end.
  const status = profile.subscription_status === 'cancelling' && sub.status === 'active' ? 'cancelling' : sub.status;
  must(await profiles().update({
    razorpay_subscription_id: sub.id,
    ...(sub.notes?.plan && { subscription_plan: sub.notes.plan }),
    subscription_status: status,
    ...(!keep && until && { pro_until: until.toISOString() }),
  }).eq('id', profile.id));
  return true;
}

// The subscription we created for this user (never trust an id from the browser).
export async function currentSubscriptionId(userId) {
  return must(await profiles().select('razorpay_subscription_id').eq('id', userId).single()).razorpay_subscription_id;
}

export async function markCancelling(userId) {
  must(await profiles().update({ subscription_status: 'cancelling' }).eq('id', userId));
}
