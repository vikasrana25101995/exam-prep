'use server';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/modules/auth/service';
import { BILLING_PLANS } from '../constants';
import {
  applySubscription, billingReady, cancelSubscription, createSubscription, currentSubscriptionId, fetchSubscription, markCancelling, razorpayKeys,
} from '../service';
import { validPaymentSignature } from '../service/signature';

// Step 1: create the Razorpay subscription; the browser then opens Checkout with it.
export async function startSubscriptionAction(planId) {
  const user = await requireUser();
  if (user.pro) return { error: 'This account already has Pro.' };
  if (!billingReady().includes(planId)) return { error: 'Payments are not set up yet. Please try again later.' };
  try {
    const subscriptionId = await createSubscription(user, planId);
    return { subscriptionId, keyId: razorpayKeys().keyId, plan: BILLING_PLANS[planId].name, email: user.email };
  } catch (e) {
    console.error('Razorpay create subscription failed', e);
    return { error: 'Could not start the payment. Please try again.' };
  }
}

// Step 2: Checkout's handler. Verifies the signature against the subscription we created,
// then turns Pro on right away; the webhook keeps it in step after that.
export async function confirmSubscriptionAction({ paymentId, signature }) {
  const user = await requireUser();
  const subscriptionId = await currentSubscriptionId(user.id);
  if (!subscriptionId) return { error: 'No payment in progress.' };
  if (!validPaymentSignature({ paymentId: String(paymentId), subscriptionId, signature: String(signature), secret: razorpayKeys().keySecret })) {
    return { error: 'Payment could not be verified. If you were charged, contact us.' };
  }
  const sub = await fetchSubscription(subscriptionId);
  await applySubscription(sub, { fallbackMonths: BILLING_PLANS[sub.notes?.plan]?.months ?? 1 });
  revalidatePath('/', 'layout');
  return { ok: true };
}

// Stops renewal; Pro stays until the paid period ends.
export async function cancelSubscriptionAction() {
  const user = await requireUser();
  const id = await currentSubscriptionId(user.id);
  if (!id) return { error: 'No subscription to cancel.' };
  try {
    await cancelSubscription(id);
    await markCancelling(user.id);
  } catch (e) {
    console.error('Razorpay cancel failed', e);
    return { error: 'Could not cancel. Please try again or contact us.' };
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}
