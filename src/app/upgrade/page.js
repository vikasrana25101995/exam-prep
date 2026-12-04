import AppShell from '@/components/Sidebar';
import Upgrade from '@/modules/billing';
import { requireUser } from '@/modules/auth/service';
import { billingReady } from '@/modules/billing/service';

export const metadata = { title: 'Go Pro' };

export default async function Page() {
  const user = await requireUser();
  return (
    <AppShell user={user}>
      <Upgrade user={user} ready={billingReady()} />
    </AppShell>
  );
}
