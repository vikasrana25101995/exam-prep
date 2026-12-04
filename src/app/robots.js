import { SITE_URL } from '@/constants';

// Only the landing and login pages are public; everything else needs a login.
export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/dashboard', '/tests', '/test/', '/practice', '/attempt/', '/admin', '/account', '/api/', '/auth/', '/reset-password'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
