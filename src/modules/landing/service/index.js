import 'server-only';

// Cloudflare Turnstile keys. Without them, local dev uses Cloudflare's always-pass test keys;
// production gets none, so the form refuses to send rather than skip the captcha.
const TEST = { site: '1x00000000000000000000AA', secret: '1x0000000000000000000000000000000AA' };
export function turnstileKeys() {
  const { TURNSTILE_SITE_KEY: site, TURNSTILE_SECRET_KEY: secret } = process.env;
  if (site && secret) return { site, secret };
  return process.env.NODE_ENV === 'production' ? {} : TEST;
}
