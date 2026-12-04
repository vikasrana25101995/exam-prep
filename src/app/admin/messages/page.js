import AppShell from '@/components/Sidebar';
import Messages from '@/modules/admin/Messages';
import { requireAdmin } from '@/modules/auth/service';
import { listContactMessages } from '@/modules/landing/service';

export const metadata = { title: 'Messages' };

export default async function Page() {
  const user = await requireAdmin();
  return (
    <AppShell user={user}>
      <Messages messages={await listContactMessages()} />
    </AppShell>
  );
}
