import { applySubscription, razorpayKeys } from '@/modules/billing/service';
import { validWebhookSignature } from '@/modules/billing/service/signature';

// Razorpay → Dashboard → Webhooks: point at https://<site>/api/razorpay/webhook with the
// subscription.* events. Every event carries the subscription, so one handler keeps pro_until in step.
export async function POST(request) {
  const { webhookSecret } = razorpayKeys();
  if (!webhookSecret) return new Response('Webhook not configured', { status: 503 });
  const body = await request.text(); // raw body: the signature covers these exact bytes
  if (!validWebhookSignature({ body, signature: request.headers.get('x-razorpay-signature'), secret: webhookSecret })) {
    return new Response('Bad signature', { status: 400 });
  }
  const event = JSON.parse(body);
  const sub = event.payload?.subscription?.entity;
  if (event.event?.startsWith('subscription.') && sub) {
    // A failure here returns 500, so Razorpay retries the event later.
    const found = await applySubscription(sub);
    if (!found) console.warn('Razorpay webhook: no profile for subscription', sub.id);
  }
  return new Response('ok');
}
