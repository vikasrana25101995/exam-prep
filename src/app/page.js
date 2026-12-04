import { redirect } from 'next/navigation';
import { SITE_DESCRIPTION } from '@/constants';
import LandingPage from '@/modules/landing';
import { getCurrentUser } from '@/modules/auth/service';

const TITLE = 'Online Mock Tests for IBPS PO, SBI PO, SSC CGL & RRB NTPC';

export const metadata = {
  title: { absolute: `${TITLE} | ExamPrep` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { title: TITLE, description: SITE_DESCRIPTION, url: '/' },
  twitter: { card: 'summary_large_image', title: TITLE, description: SITE_DESCRIPTION },
};

export default async function Home() {
  if (await getCurrentUser()) redirect('/dashboard');
  return <LandingPage />;
}
