import { createHmac, timingSafeEqual } from 'node:crypto';

// Razorpay signs with HMAC-SHA256 (hex). No 'server-only' so scripts/check.mjs can test these.
const hmac = (secret, data) => createHmac('sha256', secret).update(data).digest('hex');
const same = (a, b) => typeof b === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// After Checkout: payment_id|subscription_id, keyed with the API key secret. subscriptionId must be ours, not the browser's.
export const validPaymentSignature = ({ paymentId, subscriptionId, signature, secret }) =>
  same(hmac(secret, `${paymentId}|${subscriptionId}`), signature);

// Webhooks: the raw body, keyed with the webhook secret.
export const validWebhookSignature = ({ body, signature, secret }) => same(hmac(secret, body), signature);

export { hmac };
