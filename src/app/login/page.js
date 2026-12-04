import { redirect } from 'next/navigation';
import LoginPage from '@/modules/auth';
import { getCurrentUser, signupOpen } from '@/modules/auth/service';

export const metadata = {
  title: 'Log in',
  description: 'Log in to take mock tests, practise topics and track your scores.',
  alternates: { canonical: '/login' },
};

export default async function Page() {
  if (await getCurrentUser()) redirect('/dashboard');
  // Sign-up only shows on a fresh install, to create the first admin.
  return <LoginPage allowSignup={await signupOpen()} />;
}
