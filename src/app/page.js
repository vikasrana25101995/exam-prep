import { redirect } from 'next/navigation';
import LandingPage from '@/modules/landing';
import { getCurrentUser } from '@/modules/auth/service';

export default async function Home() {
  if (await getCurrentUser()) redirect('/dashboard');
  return <LandingPage />;
}
